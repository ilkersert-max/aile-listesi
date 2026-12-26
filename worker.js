// Aile Listesi — Cloudflare Workers sürümü (D1 veritabanı + statik arayüz)

import { vapidKeys, isValidSubscription, sendPush } from './push.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAT_IDS = new Set(['produce', 'dairy', 'meat', 'bakery', 'pantry', 'drinks', 'snacks', 'cleaning', 'other']);

function cleanCat(value) {
  const v = String(value ?? '').trim();
  return CAT_IDS.has(v) ? v : 'other';
}

let schemaReady = null;
function ensureSchema(env) {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS lists (
          code TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        )`
      ),
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS items (
          id TEXT PRIMARY KEY,
          code TEXT NOT NULL,
          name TEXT NOT NULL,
          qty TEXT NOT NULL DEFAULT '',
          by_name TEXT NOT NULL DEFAULT '',
          done INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL,
          done_at INTEGER
        )`
      ),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_items_code ON items (code)'),
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS frequent (
          key TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          cat TEXT NOT NULL DEFAULT 'other',
          count INTEGER NOT NULL DEFAULT 0,
          last_at INTEGER NOT NULL DEFAULT 0
        )`
      ),
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS push_subscriptions (
          endpoint TEXT PRIMARY KEY,
          p256dh TEXT NOT NULL,
          auth TEXT NOT NULL,
          device TEXT NOT NULL DEFAULT '',
          created_at INTEGER NOT NULL
        )`
      ),
    ]).then(async () => {
      // Eski tablolarda eksik sütunları ekle.
      const alters = [
        "ALTER TABLE items ADD COLUMN category TEXT NOT NULL DEFAULT ''",
        'ALTER TABLE items ADD COLUMN pieces INTEGER NOT NULL DEFAULT 1',
        "ALTER TABLE items ADD COLUMN market TEXT NOT NULL DEFAULT ''",
        'ALTER TABLE lists ADD COLUMN is_private INTEGER NOT NULL DEFAULT 0',
        "ALTER TABLE lists ADD COLUMN owner TEXT NOT NULL DEFAULT ''",
        "ALTER TABLE lists ADD COLUMN market TEXT NOT NULL DEFAULT ''",
        'ALTER TABLE items ADD COLUMN price REAL NOT NULL DEFAULT 0',
        "ALTER TABLE items ADD COLUMN assignee TEXT NOT NULL DEFAULT ''",
      ];
      for (const sql of alters) {
        try {
          await env.DB.prepare(sql).run();
        } catch {
          // Sütun zaten var.
        }
      }
      // Aynı cihazın eski duplicate aboneliklerini temizle (en yenisi kalır).
      try {
        await env.DB.prepare(
          'DELETE FROM push_subscriptions WHERE rowid NOT IN (SELECT MAX(rowid) FROM push_subscriptions GROUP BY CASE WHEN device = "" THEN endpoint ELSE device END)'
        ).run();
      } catch { /* yoksay */ }
    }).catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

function clean(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
    },
  });
}

async function readBody(request) {
  const text = await request.text();
  if (!text) return {};
  try {
    return JSON.parse(text) || {};
  } catch {
    throw new Error('bad json');
  }
}

function cleanPieces(value) {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(99, n));
}

// Fiyat: 0 ile 99999 TL arası, kuruş hassasiyetinde.
function cleanPrice(value) {
  const s = String(value ?? '').replace(',', '.').trim();
  if (!s) return 0;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(Math.min(99999, n) * 100) / 100;
}

// Sık alınan ürünler: ortak listelere eklenen ürünler sayılır (özel listeler sayılmaz).
function freqKey(name) {
  return clean(name, 80).toLocaleLowerCase('tr-TR');
}
function freqStmt(env, name, cat, now) {
  return env.DB.prepare(
    "INSERT INTO frequent (key, name, cat, count, last_at) VALUES (?, ?, ?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1, name = excluded.name, cat = excluded.cat, last_at = excluded.last_at"
  ).bind(freqKey(name), clean(name, 80), cleanCat(cat), now);
}

// Ailenin ortak "Genel liste"si her zaman vardır (kod: GENEL1).
const GENERAL_CODE = 'GENEL1';
async function ensureGeneralList(env) {
  const now = Date.now();
  await env.DB.prepare(
    "INSERT OR IGNORE INTO lists (code, title, created_at, updated_at, is_private, owner, market) VALUES (?, 'Genel liste', ?, ?, 0, '', '')"
  )
    .bind(GENERAL_CODE, now, now)
    .run();
}

function newCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < 6; i++) code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  return code;
}

async function loadList(env, code) {
  const row = await env.DB.prepare('SELECT code, title, is_private, market, created_at, updated_at FROM lists WHERE code = ?').bind(code).first();
  if (!row) return null;
  const { results } = await env.DB.prepare(
    'SELECT id, name, qty, pieces, market, price, assignee, by_name, category, done, created_at, done_at FROM items WHERE code = ? ORDER BY created_at ASC'
  ).bind(code).all();
  return {
    code: row.code,
    title: row.title,
    private: !!row.is_private,
    market: row.market || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: (results || []).map((r) => ({
      id: r.id,
      name: r.name,
      qty: r.qty,
      pieces: r.pieces || 1,
      market: r.market || '',
      price: r.price || 0,
      assignee: r.assignee || '',
      by: r.by_name,
      category: r.category || 'other',
      done: !!r.done,
      createdAt: r.created_at,
      doneAt: r.done_at,
    })),
  };
}

// İsteği yapan cihaz ve ad (bildirimi yapan cihaza bildirim gitmesin diye).
function actor(request) {
  let name = '';
  try {
    name = decodeURIComponent(request.headers.get('X-Aile-Name') || '');
  } catch {
    name = '';
  }
  return {
    device: clean(request.headers.get('X-Aile-Device'), 64),
    name: clean(name, 24) || 'Aile üyesi',
  };
}

async function notifyOthers(env, excludeDevice, payload) {
  const out = [];
  const keys = vapidKeys(env);
  if (!keys) return [{ error: 'no-key' }];
  let rows = [];
  try {
    const r = await env.DB.prepare('SELECT endpoint, p256dh, auth, device, created_at FROM push_subscriptions LIMIT 100').all();
    rows = r.results || [];
  } catch (e) {
    return [{ error: 'db: ' + String(e && e.message || e) }];
  }
  // Aynı cihazın birden fazla eski aboneliği varsa sadece en yenisini kullan (spam önle).
  const byDevice = new Map();
  const deduped = [];
  for (const s of rows) {
    const key = s.device || s.endpoint;
    const prev = byDevice.get(key);
    if (!prev || (s.created_at || 0) > (prev.created_at || 0)) {
      byDevice.set(key, s);
    }
  }
  for (const s of byDevice.values()) deduped.push(s);
  for (const s of deduped) {
    if (excludeDevice && s.device === excludeDevice) continue;
    let host = '';
    try { host = new URL(s.endpoint).hostname; } catch { /* yoksay */ }
    let status = 0;
    try {
      status = await sendPush(keys, { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
      out.push({ host, status });
    } catch (e) {
      out.push({ host, error: String(e && e.message || e) });
    }
    if (status === 404 || status === 410) {
      try {
        await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(s.endpoint).run();
      } catch { /* yoksay */ }
    }
  }
  return out;
}

async function handleApi(request, env, pathname, ctx) {
  await ensureSchema(env);
  const parts = pathname.split('/').filter(Boolean); // api, lists, :code, items, :id
  const method = request.method;

  // GET /api/push/key — tarayıcının abone olurken kullanacağı genel anahtar
  if (method === 'GET' && parts.length === 3 && parts[1] === 'push' && parts[2] === 'key') {
    const keys = vapidKeys(env);
    return json({ key: keys ? keys.publicKey : '' });
  }

  // GET /api/push/cleanup-apple — geçici: tüm Apple aboneliklerini sil (yeniden kayıt için)
  if (method === 'GET' && parts.length === 3 && parts[1] === 'push' && parts[2] === 'cleanup-apple') {
    await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint LIKE '%web.push.apple.com%'").run();
    return json({ ok: true });
  }

  // GET /api/push/debug — geçici tanı: kayıtlı abonelikleri listele
  if (method === 'GET' && parts.length === 3 && parts[1] === 'push' && parts[2] === 'debug') {
    const r = await env.DB.prepare('SELECT endpoint, device, created_at FROM push_subscriptions ORDER BY created_at DESC').all();
    const rows = (r.results || []).map((s) => {
      let host = '';
      try { host = new URL(s.endpoint).hostname; } catch { /* yoksay */ }
      return { host, device: s.device, created_at: s.created_at };
    });
    return json({ count: rows.length, rows });
  }

  // POST /api/push/subscribe — cihazın bildirim aboneliğini kaydet
  if (method === 'POST' && parts.length === 3 && parts[1] === 'push' && parts[2] === 'subscribe') {
    const body = await readBody(request);
    const sub = body.subscription || {};
    if (!isValidSubscription(sub)) return json({ error: 'Bildirim aboneliği geçersiz.' }, 400);
    const device = clean(body.device, 64);
    if (device) await env.DB.prepare('DELETE FROM push_subscriptions WHERE device = ?').bind(device).run();
    await env.DB.prepare(
      'INSERT INTO push_subscriptions (endpoint, p256dh, auth, device, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, device = excluded.device, created_at = excluded.created_at'
    )
      .bind(sub.endpoint, sub.keys.p256dh, sub.keys.auth, device, Date.now())
      .run();
    return json({ subscribed: true });
  }

  // POST /api/push/unsubscribe — bildirimi kapat
  if (method === 'POST' && parts.length === 3 && parts[1] === 'push' && parts[2] === 'unsubscribe') {
    const body = await readBody(request);
    const endpoint = typeof body.endpoint === 'string' ? body.endpoint.slice(0, 1024) : '';
    if (endpoint) await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(endpoint).run();
    return json({ subscribed: false });
  }

  // POST /api/push/test — bu cihaza test bildirimi gönder (tanı için)
  if (method === 'POST' && parts.length === 3 && parts[1] === 'push' && parts[2] === 'test') {
    const who = actor(request);
    const keys = vapidKeys(env);
    if (!keys) return json({ ok: false, error: 'Bildirim anahtarı yok.' }, 500);
    let rows = [];
    try {
      const r = await env.DB.prepare('SELECT endpoint, p256dh, auth, device, created_at FROM push_subscriptions WHERE device = ?').bind(who.device).all();
      rows = r.results || [];
      // Aynı cihazın birden fazla eski aboneliği varsa sadece en yenisini test et.
      const byDevice = new Map();
      for (const s of rows) {
        const prev = byDevice.get(s.device || s.endpoint);
        if (!prev || (s.created_at || 0) > (prev.created_at || 0)) byDevice.set(s.device || s.endpoint, s);
      }
      rows = [...byDevice.values()];
    } catch (e) {
      return json({ ok: false, error: 'db: ' + String(e && e.message || e) }, 500);
    }
    if (!rows.length) return json({ ok: false, error: 'Bu cihaza kayıtlı abonelik yok. Önce 🔔 Bildirimleri aç.' }, 404);
    const out = [];
    for (const s of rows) {
      let host = '';
      try { host = new URL(s.endpoint).hostname; } catch { /* yoksay */ }
      try {
        const status = await sendPush(keys, { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, { title: '🛒 Genel liste', body: 'Ilker ekledi: TestNotify', url: '/?liste=GENEL1', tag: 'GENEL1:testnotify' });
        out.push({ host, status });
        if (status === 404 || status === 410) {
          try { await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(s.endpoint).run(); } catch { /* yoksay */ }
        }
      } catch (e) {
        out.push({ host, error: String(e && e.message || e) });
      }
    }
    return json({ ok: true, results: out });
  }

  // GET /api/frequent — en sık eklenen ürünler
  if (method === 'GET' && parts.length === 2 && parts[1] === 'frequent') {
    const { results } = await env.DB.prepare(
      'SELECT name, cat, count FROM frequent ORDER BY count DESC, last_at DESC LIMIT 10'
    ).all();
    return json({ items: (results || []).map((r) => ({ name: r.name, cat: r.cat, count: r.count })) });
  }

  // GET /api/lists?device=...
  // Ortak listeler herkese; özel listeler yalnız sahibi olan cihaza görünür.
  if (method === 'GET' && parts.length === 2 && parts[1] === 'lists') {
    const device = clean(new URL(request.url).searchParams.get('device'), 64);
    await ensureGeneralList(env);
    const { results: rows } = await env.DB.prepare(
      "SELECT code, title, is_private, market, created_at, updated_at FROM lists WHERE is_private = 0 OR (owner <> '' AND owner = ?) ORDER BY CASE WHEN code = 'GENEL1' THEN 0 ELSE 1 END, updated_at DESC LIMIT 50"
    ).bind(device).all();
    if (!rows || !rows.length) return json({ lists: [] });
    const codes = rows.map((r) => r.code);
    const placeholders = codes.map(() => '?').join(',');
    const { results: itemRows } = await env.DB.prepare(
      `SELECT id, code, name, qty, pieces, market, price, assignee, by_name, category, done, created_at, done_at FROM items WHERE code IN (${placeholders}) ORDER BY created_at ASC`
    ).bind(...codes).all();
    const byCode = new Map();
    for (const r of itemRows || []) {
      if (!byCode.has(r.code)) byCode.set(r.code, []);
      byCode.get(r.code).push({
        id: r.id,
        name: r.name,
        qty: r.qty,
        pieces: r.pieces || 1,
        market: r.market || '',
        price: r.price || 0,
        assignee: r.assignee || '',
        by: r.by_name,
        category: r.category || 'other',
        done: !!r.done,
        createdAt: r.created_at,
        doneAt: r.done_at,
      });
    }
    const lists = rows.map((r) => ({
      code: r.code,
      title: r.title,
      private: !!r.is_private,
      market: r.market || '',
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      items: byCode.get(r.code) || [],
    }));
    return json({ lists });
  }

  // POST /api/lists
  if (method === 'POST' && parts.length === 2 && parts[1] === 'lists') {
    const body = await readBody(request);
    const title = clean(body.title, 60) || 'Aile Alışveriş Listesi';
    const wantPrivate = body.private === true;
    const device = clean(body.device, 64);
    if (wantPrivate && !device) return json({ error: 'Cihaz kimliği gerekli.' }, 400);
    const now = Date.now();
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = newCode();
      const exists = await env.DB.prepare('SELECT 1 AS x FROM lists WHERE code = ?').bind(code).first();
      if (exists) continue;
      await env.DB.prepare(
        'INSERT INTO lists (code, title, created_at, updated_at, is_private, owner) VALUES (?, ?, ?, ?, ?, ?)'
      )
        .bind(code, title, now, now, wantPrivate ? 1 : 0, wantPrivate ? device : '')
        .run();
      return json(await loadList(env, code), 201);
    }
    return json({ error: 'Kod üretilemedi. Tekrar dene.' }, 500);
  }

  // POST /api/lists/restore — yanlışlıkla silinen listeyi geri al
  if (method === 'POST' && parts.length === 3 && parts[2] === 'restore') {
    const body = await readBody(request);
    const rcode = String(body.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(rcode) || rcode === GENERAL_CODE) {
      return json({ error: 'Liste geri alınamadı.' }, 400);
    }
    const exists = await env.DB.prepare('SELECT 1 AS x FROM lists WHERE code = ?').bind(rcode).first();
    if (exists) return json({ error: 'Bu kod artık kullanılıyor.' }, 409);
    const title = clean(body.title, 60) || 'Aile Alışveriş Listesi';
    const wantPrivate = body.private === true;
    const device = clean(body.device, 64);
    if (wantPrivate && !device) return json({ error: 'Cihaz kimliği gerekli.' }, 400);
    const now = Date.now();
    const created = Number.isFinite(body.createdAt) ? Math.floor(body.createdAt) : now;
    const stmts = [
      env.DB.prepare(
        'INSERT INTO lists (code, title, created_at, updated_at, is_private, owner, market) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(rcode, title, Math.max(0, created), now, wantPrivate ? 1 : 0, wantPrivate ? device : '', clean(body.market, 30)),
    ];
    const items = Array.isArray(body.items) ? body.items.slice(0, 300) : [];
    for (const it of items) {
      const name = clean(it && it.name, 80);
      if (!name) continue;
      const id = String((it && it.id) || crypto.randomUUID()).slice(0, 64);
      const doneAt = it.done && Number.isFinite(it.doneAt) ? Math.floor(it.doneAt) : null;
      const createdAt = Number.isFinite(it.createdAt) ? Math.floor(it.createdAt) : now;
      stmts.push(
        env.DB.prepare(
          'INSERT OR IGNORE INTO items (id, code, name, qty, pieces, market, price, assignee, by_name, category, done, created_at, done_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(id, rcode, name, clean(it.qty, 24), cleanPieces(it.pieces), clean(it.market, 30), cleanPrice(it.price), clean(it.assignee, 24), clean(it.by, 24) || 'Aile üyesi', cleanCat(it.category), it.done ? 1 : 0, createdAt, doneAt)
      );
    }
    await env.DB.batch(stmts);
    return json(await loadList(env, rcode), 201);
  }

  const code = parts[2];
  if (parts[1] === 'lists' && code && /^[A-Z0-9]{6}$/.test(code)) {
    if (method === 'GET' && code === GENERAL_CODE) await ensureGeneralList(env);
    const list = await loadList(env, code);

    // GET /api/lists/:code
    if (method === 'GET' && parts.length === 3) {
      if (!list) return json({ error: 'Liste bulunamadı.' }, 404);
      return json(list);
    }

    if (!list) return json({ error: 'Liste bulunamadı.' }, 404);

    // PATCH /api/lists/:code — ad ve/veya ortak/özel durumu
    if (method === 'PATCH' && parts.length === 3) {
      const body = await readBody(request);
      const sets = [];
      const vals = [];
      if (body.title !== undefined) {
        const title = clean(body.title, 60);
        if (!title) return json({ error: 'Liste adı boş olamaz.' }, 400);
        sets.push('title = ?');
        vals.push(title);
      }
      if (typeof body.private === 'boolean') {
        if (body.private) {
          const device = clean(body.device, 64);
          if (!device) return json({ error: 'Cihaz kimliği gerekli.' }, 400);
          sets.push('is_private = 1', 'owner = ?');
          vals.push(device);
        } else {
          sets.push('is_private = 0', "owner = ''");
        }
      }
      if (body.market !== undefined) {
        sets.push('market = ?');
        vals.push(clean(body.market, 30));
      }
      if (!sets.length) return json(list);
      sets.push('updated_at = ?');
      vals.push(Date.now());
      await env.DB.prepare(`UPDATE lists SET ${sets.join(', ')} WHERE code = ?`).bind(...vals, code).run();
      return json(await loadList(env, code));
    }

    // DELETE /api/lists/:code — listeyi ve maddelerini sil
    if (method === 'DELETE' && parts.length === 3) {
      if (code === GENERAL_CODE) {
        return json({ error: 'Genel liste silinemez. Maddeleri tek tek silebilirsin.' }, 400);
      }
      if (list.private) {
        const device = clean(new URL(request.url).searchParams.get('device'), 64);
        const own = await env.DB.prepare('SELECT owner FROM lists WHERE code = ?').bind(code).first();
        if (!own || !device || own.owner !== device) {
          return json({ error: 'Bu liste özel. Sadece sahibi silebilir.' }, 403);
        }
      }
      await env.DB.batch([
        env.DB.prepare('DELETE FROM items WHERE code = ?').bind(code),
        env.DB.prepare('DELETE FROM lists WHERE code = ?').bind(code),
      ]);
      return json({ deleted: true, code });
    }

    // POST /api/lists/:code/items
    if (method === 'POST' && parts.length === 4 && parts[3] === 'items') {
      const body = await readBody(request);
      const name = clean(body.name, 80);
      if (!name) return json({ error: 'Ürün adı boş olamaz.' }, 400);
      const now = Date.now();
      // İstemci kendi geçici kimliğini gönderebilir (çevrimdışı eklenen ürünler için).
      const rawId = String(body.id || '').trim();
      const id = /^[A-Za-z0-9_-]{8,64}$/.test(rawId) ? rawId : crypto.randomUUID();
      await env.DB.prepare(
        'INSERT OR IGNORE INTO items (id, code, name, qty, pieces, market, price, assignee, by_name, category, done, created_at, done_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL)'
      )
        .bind(id, code, name, clean(body.qty, 24), cleanPieces(body.pieces), clean(body.market, 30), cleanPrice(body.price), clean(body.assignee, 24), clean(body.by, 24) || 'Aile üyesi', cleanCat(body.category), now)
        .run();
      const stmts = [env.DB.prepare('UPDATE lists SET updated_at = ? WHERE code = ?').bind(now, code)];
      if (!list.private && body.freq !== false) stmts.push(freqStmt(env, name, body.category, now));
      await env.DB.batch(stmts);
      let notifyResult = [];
      if (ctx) {
        const who = actor(request);
        notifyResult = await notifyOthers(env, who.device, {
          title: '🛒 ' + list.title,
          body: (who.name === 'Aile üyesi' ? 'Yeni ürün' : who.name + ' ekledi') + ': ' + name,
          url: '/?liste=' + code,
          tag: code + ':' + id,
        });
      }
      const saved = await loadList(env, code);
      saved._notify = notifyResult;
      return json(saved, 201);
    }

    // POST /api/lists/:code/copy — başka listedeki ürünleri bu listeye kopyala
    if (method === 'POST' && parts.length === 4 && parts[3] === 'copy') {
      const body = await readBody(request);
      const from = String(body.from || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(from)) return json({ error: 'Kaynak liste bulunamadı.' }, 404);
      const src = await loadList(env, from);
      if (!src) return json({ error: 'Kaynak liste bulunamadı.' }, 404);
      if (src.private) {
        const device = clean(body.device, 64);
        const own = await env.DB.prepare('SELECT owner FROM lists WHERE code = ?').bind(from).first();
        if (!own || !device || own.owner !== device) return json({ error: 'Bu liste özel. Sadece sahibi kopyalayabilir.' }, 403);
      }
      let cand = src.items.filter((i) => !i.done);
      if (!cand.length) cand = src.items;
      const openKeys = new Set(list.items.filter((i) => !i.done).map((i) => freqKey(i.name)));
      const now = Date.now();
      const by = clean(body.by, 24) || 'Aile üyesi';
      const stmts = [];
      let added = 0;
      for (const it of cand) {
        const key = freqKey(it.name);
        if (!key || openKeys.has(key)) continue;
        openKeys.add(key);
        stmts.push(
          env.DB.prepare(
            'INSERT INTO items (id, code, name, qty, pieces, market, price, by_name, category, done, created_at, done_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL)'
          ).bind(crypto.randomUUID(), code, clean(it.name, 80), clean(it.qty, 24), cleanPieces(it.pieces), clean(it.market, 30), cleanPrice(it.price), by, cleanCat(it.category), now)
        );
        if (!list.private) stmts.push(freqStmt(env, it.name, it.category, now));
        added++;
      }
      if (!added) return json({ ...list, copied: 0 });
      stmts.push(env.DB.prepare('UPDATE lists SET updated_at = ? WHERE code = ?').bind(now, code));
      await env.DB.batch(stmts);
      return json({ ...(await loadList(env, code)), copied: added }, 201);
    }

    // POST /api/lists/:code/clear-done
    if (method === 'POST' && parts.length === 4 && parts[3] === 'clear-done') {
      const now = Date.now();
      await env.DB.batch([
        env.DB.prepare('DELETE FROM items WHERE code = ? AND done = 1').bind(code),
        env.DB.prepare('UPDATE lists SET updated_at = ? WHERE code = ?').bind(now, code),
      ]);
      return json(await loadList(env, code));
    }

    // PATCH or DELETE /api/lists/:code/items/:id
    if (parts.length === 5 && parts[3] === 'items') {
      const id = parts[4];
      const existing = await env.DB.prepare('SELECT id, name, assignee, done FROM items WHERE id = ? AND code = ?').bind(id, code).first();
      if (!existing) return json({ error: 'Madde bulunamadı.' }, 404);

      if (method === 'PATCH') {
        const body = await readBody(request);
        const now = Date.now();
        const sets = [];
        const vals = [];
        if (typeof body.done === 'boolean') {
          sets.push('done = ?', 'done_at = ?');
          vals.push(body.done ? 1 : 0, body.done ? now : null);
        }
        if (body.name !== undefined) {
          const name = clean(body.name, 80);
          if (!name) return json({ error: 'Ürün adı boş olamaz.' }, 400);
          sets.push('name = ?');
          vals.push(name);
        }
        if (body.qty !== undefined) {
          sets.push('qty = ?');
          vals.push(clean(body.qty, 24));
        }
        if (body.pieces !== undefined) {
          sets.push('pieces = ?');
          vals.push(cleanPieces(body.pieces));
        }
        if (body.market !== undefined) {
          sets.push('market = ?');
          vals.push(clean(body.market, 30));
        }
        if (body.category !== undefined) {
          sets.push('category = ?');
          vals.push(cleanCat(body.category));
        }
        if (body.price !== undefined) {
          sets.push('price = ?');
          vals.push(cleanPrice(body.price));
        }
        if (body.assignee !== undefined) {
          sets.push('assignee = ?');
          vals.push(clean(body.assignee, 24));
        }
        if (sets.length) {
          await env.DB.batch([
            env.DB.prepare(`UPDATE items SET ${sets.join(', ')} WHERE id = ? AND code = ?`).bind(...vals, id, code),
            env.DB.prepare('UPDATE lists SET updated_at = ? WHERE code = ?').bind(now, code),
          ]);
          if (ctx) {
            const who = actor(request);
            const base = { url: '/?liste=' + code, tag: code + ':' + id };
            if (body.assignee !== undefined) {
              const nextA = clean(body.assignee, 24);
              if (nextA && nextA !== (existing.assignee || '')) {
                ctx.waitUntil(notifyOthers(env, who.device, { ...base, title: '🛒 ' + list.title, body: nextA + ' alacak: ' + existing.name }));
              }
            }
            if (body.done === true && !existing.done) {
              ctx.waitUntil(notifyOthers(env, who.device, { ...base, title: '🛒 ' + list.title, body: who.name + ' aldı: ' + existing.name }));
            }
          }
        }
        return json(await loadList(env, code));
      }

      if (method === 'DELETE') {
        const now = Date.now();
        await env.DB.batch([
          env.DB.prepare('DELETE FROM items WHERE id = ? AND code = ?').bind(id, code),
          env.DB.prepare('UPDATE lists SET updated_at = ? WHERE code = ?').bind(now, code),
        ]);
        return json(await loadList(env, code));
      }
    }
  }

  return json({ error: 'Bulunamadı.' }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url.pathname, ctx);
      } catch (err) {
        return json({ error: 'İstek okunamadı.' }, 400);
      }
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'same-origin');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  },
};
