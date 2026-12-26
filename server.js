const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'lists.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

let db = {};
try {
  db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) || {};
} catch {
  db = {};
}

function save() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAT_IDS = new Set(['produce', 'dairy', 'meat', 'bakery', 'pantry', 'drinks', 'snacks', 'cleaning', 'other']);

function cleanCat(value) {
  const v = String(value ?? '').trim();
  return CAT_IDS.has(v) ? v : 'other';
}

function newCode() {
  for (;;) {
    let code = '';
    for (let i = 0; i < 6; i++) code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    if (!db[code]) return code;
  }
}

function clean(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 20000) {
        reject(new Error('too large'));
        req.destroy();
      } else {
        chunks.push(c);
      }
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) || {});
      } catch {
        reject(new Error('bad json'));
      }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function serveStatic(res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  try {
    rel = decodeURIComponent(rel);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
}

function touch(list) {
  list.updatedAt = Date.now();
}

function findList(code) {
  return db[code] || null;
}

async function handleApi(req, res, pathname) {
  const parts = pathname.split('/').filter(Boolean); // api, lists, :code, items, :id
  const method = req.method;

  // POST /api/lists
  if (method === 'POST' && parts.length === 2 && parts[1] === 'lists') {
    const body = await readBody(req);
    const code = newCode();
    const now = Date.now();
    const list = {
      code,
      title: clean(body.title, 60) || 'Aile Alışveriş Listesi',
      createdAt: now,
      updatedAt: now,
      items: [],
    };
    db[code] = list;
    save();
    return json(res, 201, list);
  }

  const code = parts[2];
  if (parts[1] === 'lists' && code && /^[A-Z0-9]{6}$/.test(code)) {
    const list = findList(code);

    // GET /api/lists/:code
    if (method === 'GET' && parts.length === 3) {
      if (!list) return json(res, 404, { error: 'Liste bulunamadı.' });
      return json(res, 200, list);
    }

    if (!list) return json(res, 404, { error: 'Liste bulunamadı.' });

    // PATCH /api/lists/:code
    if (method === 'PATCH' && parts.length === 3) {
      const body = await readBody(req);
      const title = clean(body.title, 60);
      if (!title) return json(res, 400, { error: 'Liste adı boş olamaz.' });
      list.title = title;
      touch(list);
      save();
      return json(res, 200, list);
    }

    // POST /api/lists/:code/items
    if (method === 'POST' && parts.length === 4 && parts[3] === 'items') {
      const body = await readBody(req);
      const name = clean(body.name, 80);
      if (!name) return json(res, 400, { error: 'Ürün adı boş olamaz.' });
      list.items.push({
        id: crypto.randomUUID(),
        name,
        qty: clean(body.qty, 24),
        by: clean(body.by, 24) || 'Aile üyesi',
        category: cleanCat(body.category),
        done: false,
        createdAt: Date.now(),
        doneAt: null,
      });
      touch(list);
      save();
      return json(res, 201, list);
    }

    // POST /api/lists/:code/clear-done
    if (method === 'POST' && parts.length === 4 && parts[3] === 'clear-done') {
      list.items = list.items.filter((i) => !i.done);
      touch(list);
      save();
      return json(res, 200, list);
    }

    // PATCH or DELETE /api/lists/:code/items/:id
    if (parts.length === 5 && parts[3] === 'items') {
      const idx = list.items.findIndex((i) => i.id === parts[4]);
      if (idx === -1) return json(res, 404, { error: 'Madde bulunamadı.' });

      if (method === 'PATCH') {
        const body = await readBody(req);
        const item = list.items[idx];
        if (typeof body.done === 'boolean') {
          item.done = body.done;
          item.doneAt = body.done ? Date.now() : null;
        }
        if (body.name !== undefined) {
          const name = clean(body.name, 80);
          if (!name) return json(res, 400, { error: 'Ürün adı boş olamaz.' });
          item.name = name;
        }
        if (body.qty !== undefined) item.qty = clean(body.qty, 24);
        if (body.category !== undefined) item.category = cleanCat(body.category);
        touch(list);
        save();
        return json(res, 200, list);
      }

      if (method === 'DELETE') {
        list.items.splice(idx, 1);
        touch(list);
        save();
        return json(res, 200, list);
      }
    }
  }

  return json(res, 404, { error: 'Bulunamadı.' });
}

const server = http.createServer(async (req, res) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  if (pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, pathname);
    } catch (err) {
      if (!res.headersSent) {
        json(res, err.message === 'too large' ? 413 : 400, { error: 'İstek okunamadı.' });
      }
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end('Method not allowed');
    return;
  }
  serveStatic(res, pathname);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Aile Listesi ${PORT} portunda çalışıyor`);
});
