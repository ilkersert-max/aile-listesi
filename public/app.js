'use strict';

/* ================= Ürün kataloğu ve kategoriler ================= */

const CATS = [
  { id: 'produce', name: 'Meyve & Sebze', emoji: '🥦', color: '#2f8f4f', soft: '#e4f3e8' },
  { id: 'dairy', name: 'Süt Ürünleri', emoji: '🥛', color: '#2f6fb5', soft: '#e4eef9' },
  { id: 'meat', name: 'Et & Balık', emoji: '🍗', color: '#c2554a', soft: '#fbe9e7' },
  { id: 'bakery', name: 'Fırın', emoji: '🥖', color: '#a8742a', soft: '#f7eedf' },
  { id: 'pantry', name: 'Temel Gıda', emoji: '🫙', color: '#8a6d3b', soft: '#f2ecdf' },
  { id: 'drinks', name: 'İçecek', emoji: '🧃', color: '#2f8f8f', soft: '#e2f3f3' },
  { id: 'snacks', name: 'Atıştırmalık', emoji: '🍫', color: '#9a5496', soft: '#f4e7f3' },
  { id: 'cleaning', name: 'Temizlik & Bakım', emoji: '🧽', color: '#4a7fa8', soft: '#e6eff6' },
  { id: 'other', name: 'Diğer', emoji: '🛒', color: '#7a756a', soft: '#efece4' },
];
const CAT_BY_ID = Object.fromEntries(CATS.map((c) => [c.id, c]));

const PRODUCTS = [
  ['Domates', 'produce'], ['Salatalık', 'produce'], ['Patates', 'produce'], ['Kuru soğan', 'produce'],
  ['Sarımsak', 'produce'], ['Elma', 'produce'], ['Muz', 'produce'], ['Portakal', 'produce'],
  ['Mandalina', 'produce'], ['Limon', 'produce'], ['Çilek', 'produce'], ['Üzüm', 'produce'],
  ['Karpuz', 'produce'], ['Kavun', 'produce'], ['Armut', 'produce'], ['Sivri biber', 'produce'],
  ['Patlıcan', 'produce'], ['Kabak', 'produce'], ['Ispanak', 'produce'], ['Marul', 'produce'],
  ['Havuç', 'produce'], ['Brokoli', 'produce'], ['Mantar', 'produce'], ['Maydanoz', 'produce'], ['Dereotu', 'produce'],
  ['Süt', 'dairy'], ['Yoğurt', 'dairy'], ['Peynir', 'dairy'], ['Beyaz peynir', 'dairy'],
  ['Kaşar peyniri', 'dairy'], ['Tereyağı', 'dairy'], ['Yumurta', 'dairy'], ['Ayran', 'dairy'],
  ['Kaymak', 'dairy'], ['Labne', 'dairy'], ['Krema', 'dairy'],
  ['Kıyma', 'meat'], ['Tavuk göğsü', 'meat'], ['Tavuk but', 'meat'], ['Dana et', 'meat'],
  ['Köfte', 'meat'], ['Sucuk', 'meat'], ['Sosis', 'meat'], ['Salam', 'meat'], ['Balık', 'meat'], ['Hamsi', 'meat'],
  ['Ekmek', 'bakery'], ['Tam buğday ekmeği', 'bakery'], ['Simit', 'bakery'], ['Pide', 'bakery'],
  ['Lavaş', 'bakery'], ['Poğaça', 'bakery'], ['Börek', 'bakery'],
  ['Un', 'pantry'], ['Şeker', 'pantry'], ['Tuz', 'pantry'], ['Pirinç', 'pantry'], ['Bulgur', 'pantry'],
  ['Makarna', 'pantry'], ['Spagetti', 'pantry'], ['Zeytinyağı', 'pantry'], ['Ayçiçek yağı', 'pantry'],
  ['Salça', 'pantry'], ['Bal', 'pantry'], ['Reçel', 'pantry'], ['Çay', 'pantry'], ['Kahve', 'pantry'],
  ['Kırmızı mercimek', 'pantry'], ['Nohut', 'pantry'], ['Kuru fasulye', 'pantry'], ['Konserve mısır', 'pantry'],
  ['Ton balığı', 'pantry'], ['Turşu', 'pantry'], ['Sirke', 'pantry'], ['Ketçap', 'pantry'],
  ['Mayonez', 'pantry'], ['Baharat', 'pantry'],
  ['Su', 'drinks'], ['Maden suyu', 'drinks'], ['Kola', 'drinks'], ['Gazoz', 'drinks'],
  ['Meyve suyu', 'drinks'], ['Limonata', 'drinks'], ['Enerji içeceği', 'drinks'], ['Soğuk çay', 'drinks'],
  ['Cips', 'snacks'], ['Çikolata', 'snacks'], ['Gofret', 'snacks'], ['Bisküvi', 'snacks'],
  ['Kurabiye', 'snacks'], ['Kuruyemiş', 'snacks'], ['Fındık', 'snacks'], ['Fıstık', 'snacks'],
  ['Badem', 'snacks'], ['Ceviz', 'snacks'], ['Jelibon', 'snacks'], ['Sakız', 'snacks'], ['Dondurma', 'snacks'],
  ['Deterjan', 'cleaning'], ['Bulaşık deterjanı', 'cleaning'], ['Çamaşır suyu', 'cleaning'], ['Sabun', 'cleaning'],
  ['Şampuan', 'cleaning'], ['Diş macunu', 'cleaning'], ['Tuvalet kağıdı', 'cleaning'], ['Kağıt havlu', 'cleaning'],
  ['Peçete', 'cleaning'], ['Çöp poşeti', 'cleaning'], ['Bulaşık süngeri', 'cleaning'], ['Islak mendil', 'cleaning'],
  ['Yumuşatıcı', 'cleaning'], ['Hijyenik ped', 'cleaning'], ['Deodorant', 'cleaning'],
];

const KEYWORDS = {
  produce: ['meyve', 'sebze', 'yeşillik', 'salata', 'roka', 'taze'],
  dairy: ['süt', 'yoğurt', 'peynir', 'yumurta', 'tereyağ', 'kaymak', 'krema', 'labne', 'kefir'],
  meat: ['kıyma', 'tavuk', 'balık', 'et', 'sucuk', 'sosis', 'salam', 'pastırma', 'köfte', 'hindi', 'dana', 'kuzu'],
  bakery: ['ekmek', 'simit', 'pide', 'lavaş', 'poğaça', 'börek', 'kruvasan', 'hamur'],
  pantry: ['makarna', 'salça', 'yağ', 'bal', 'reçel', 'çay', 'kahve', 'pirinç', 'bulgur', 'mercimek', 'nohut', 'fasulye', 'konserve', 'turşu', 'sirke', 'ketçap', 'mayonez', 'baharat', 'tuz', 'şeker', 'un'],
  drinks: ['kola', 'gazoz', 'soda', 'limonata', 'içecek', 'meyve suyu', 'maden suyu', 'soğuk çay'],
  snacks: ['cips', 'çikolata', 'gofret', 'bisküvi', 'kurabiye', 'kuruyemiş', 'fındık', 'fıstık', 'badem', 'ceviz', 'jelibon', 'sakız', 'dondurma', 'kek'],
  cleaning: ['deterjan', 'sabun', 'şampuan', 'diş', 'tuvalet', 'kağıt', 'peçete', 'çöp', 'sünger', 'bez', 'mendil', 'yumuşatıcı', 'hijyen', 'deodorant', 'çamaşır', 'kolonya'],
};

const MARKETS = ['Migros', 'BİM', 'A101', 'ŞOK', 'File', 'CarrefourSA', 'Hakmar'];

const norm = (s) => s.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();
const CATALOG = PRODUCTS.map(([name, cat]) => ({ name, cat, key: norm(name) }));

function suggest(q, limit = 15) {
  const n = norm(q);
  // Kutu boşsa tüm katalog görünür; yazarak daraltılır.
  if (!n) return CATALOG.slice();
  const starts = [];
  const has = [];
  for (const p of CATALOG) {
    if (p.key.startsWith(n)) starts.push(p);
    else if (p.key.includes(n)) has.push(p);
  }
  return [...starts, ...has].slice(0, limit);
}

function categorize(name) {
  const n = norm(name);
  if (!n) return 'other';
  let best = null;
  for (const p of CATALOG) {
    if (n === p.key || n.startsWith(p.key) || (n.length >= 3 && p.key.startsWith(n))) {
      if (!best || p.key.length > best.key.length) best = p;
    }
  }
  if (best) return best.cat;
  for (const [cat, keys] of Object.entries(KEYWORDS)) {
    for (const k of keys) {
      if (n === k || n.startsWith(k + ' ') || n.includes(' ' + k)) return cat;
    }
  }
  return 'other';
}

/* ================= Durum ve kısayollar ================= */

const $ = (sel) => document.querySelector(sel);

const state = { code: null, list: null, stamp: 0, timer: null };

const els = {
  home: $('#home'),
  listView: $('#list-view'),
  themeBtn: $('#theme-btn'),
  homeLists: $('#home-lists'),
  homeEmpty: $('#home-empty'),
  archiveToggle: $('#archive-toggle'),
  archiveLists: $('#archive-lists'),
  newListBtn: $('#new-list-btn'),
  joinListBtn: $('#join-list-btn'),
  backBtn: $('#back-btn'),
  title: $('#list-title'),
  editTitle: $('#edit-title'),
  privacy: $('#privacy-btn'),
  frequentWrap: $('#frequent-wrap'),
  frequentRow: $('#frequent-row'),
  groupToggle: $('#group-toggle'),
  copyHistory: $('#copy-history'),
  doneToggle: $('#done-toggle'),
  doneChevron: $('#done-chevron'),
  offlineNote: $('#offline-note'),
  priceSummary: $('#price-summary'),
  priceDialog: $('#price-dialog'),
  priceForm: $('#price-form'),
  priceItemName: $('#price-item-name'),
  priceInput: $('#price-input'),
  priceError: $('#price-error'),
  assignDialog: $('#assign-dialog'),
  assignForm: $('#assign-form'),
  assignItemName: $('#assign-item-name'),
  assignInput: $('#assign-input'),
  assignOptions: $('#assign-options'),
  assignClear: $('#assign-clear'),
  shareWa: $('#share-wa'),
  pushBtn: $('#push-btn'),
  pushTestBtn: $('#push-test-btn'),
  historyDialog: $('#history-dialog'),
  historyOptions: $('#history-options'),
  addMarket: $('#add-market'),
  marketDialog: $('#market-dialog'),
  marketOptions: $('#market-options'),
  marketItemName: $('#market-item-name'),
  code: $('#list-code'),
  meBtn: $('#me-btn'),
  meName: $('#me-name'),
  copy: $('#copy-link'),
  progressBar: $('#progress-bar'),
  progressText: $('#progress-text'),
  openEmpty: $('#open-empty'),
  itemsArea: $('#items-area'),
  doneSection: $('#done-section'),
  doneList: $('#done-list'),
  doneCount: $('#done-count'),
  clearDone: $('#clear-done'),
  deleteList: $('#delete-list'),
  addForm: $('#add-form'),
  addName: $('#add-name'),
  addQty: $('#add-qty'),
  suggest: $('#suggest'),
  createDialog: $('#create-dialog'),
  createForm: $('#create-form'),
  createTitle: $('#create-title'),
  createPrivate: $('#create-private'),
  createError: $('#create-error'),
  createSubmit: $('#create-submit'),
  joinDialog: $('#join-dialog'),
  joinForm: $('#join-form'),
  joinCode: $('#join-code'),
  joinError: $('#join-error'),
  joinSubmit: $('#join-submit'),
  nameDialog: $('#name-dialog'),
  nameForm: $('#name-form'),
  nameInput: $('#name-input'),
  nameError: $('#name-error'),
  toast: $('#toast'),
  toastMsg: $('#toast-msg'),
  toastAction: $('#toast-action'),
};

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fmtTL(n) {
  return (Number(n) || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
}

function fmtTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

async function api(path, opts = {}) {
  const headers = {};
  if (opts.body) headers['Content-Type'] = 'application/json';
  // Bildirim gönderilirken bu cihaza ve bu ada bildirim gitmesin diye.
  headers['X-Aile-Device'] = getDevice();
  const ad = getAd();
  if (ad) headers['X-Aile-Name'] = encodeURIComponent(ad);
  const res = await fetch('/api' + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store',
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) throw new Error(data.error || 'Bir şeyler ters gitti.');
  return data;
}

/* ================= Bildirim ================= */

let toastTimer = null;
let toastAct = null;

function hideToast() {
  els.toast.hidden = true;
  toastAct = null;
}

function toast(msg, action) {
  els.toastMsg.textContent = msg;
  toastAct = action || null;
  els.toastAction.hidden = !action;
  if (action) els.toastAction.textContent = action.label;
  els.toast.hidden = false;
  els.toast.style.animation = 'none';
  void els.toast.offsetWidth;
  els.toast.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, action ? 6500 : 2600);
}

els.toastAction.addEventListener('click', () => {
  const act = toastAct;
  hideToast();
  if (act) act.run();
});

/* ================= Ad ================= */

function getAd() {
  return (localStorage.getItem('aile.ad') || '').trim();
}

function updateMe() {
  const ad = getAd();
  els.meName.textContent = ad || 'Adını yaz';
  els.meBtn.classList.toggle('unset', !ad);
}

function askName() {
  return new Promise((resolve) => {
    els.nameInput.value = getAd();
    els.nameError.hidden = true;
    const onClose = () => {
      els.nameDialog.removeEventListener('close', onClose);
      resolve(getAd() || null);
    };
    els.nameDialog.addEventListener('close', onClose);
    els.nameDialog.showModal();
    setTimeout(() => els.nameInput.focus(), 30);
  });
}

els.nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = els.nameInput.value.trim();
  if (!v) {
    els.nameError.textContent = 'Adını yaz.';
    els.nameError.hidden = false;
    els.nameInput.focus();
    return;
  }
  localStorage.setItem('aile.ad', v);
  updateMe();
  els.nameDialog.close('save');
});

/* ================= Cihaz kimliği ================= */

// Özel listeler bu cihaz kimliğine bağlanır. Sunucuya yalnızca kimlik gider.
function getDevice() {
  let d = localStorage.getItem('aile.device');
  if (!d) {
    d = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('aile.device', d);
  }
  return d;
}

function getCodeFromUrl() {
  const c = (new URLSearchParams(location.search).get('liste') || '').trim().toUpperCase();
  return /^[A-Z0-9]{6}$/.test(c) ? c : null;
}

function iconFor(code) {
  const icons = ['🛒', '🧺', '🥕', '🍎', '🥖', '🧴', '🍗', '🧀'];
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return icons[h % icons.length];
}

/* ================= Ana ekran ================= */

function showError(node, msg) {
  node.textContent = msg;
  node.hidden = !msg;
}

function showHome() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
  state.code = null;
  state.list = null;
  els.listView.hidden = true;
  els.addForm.hidden = true;
  els.home.hidden = false;
  if (location.search) history.pushState({}, '', location.pathname);
  window.scrollTo(0, 0);
  renderHome();
  startHomeRefresh();
}

function listCard(l) {
  const open = l.items.filter((i) => !i.done).length;
  const done = l.items.length - open;
  const pct = l.items.length ? Math.round((done / l.items.length) * 100) : 0;

  const card = el('div', 'list-card');
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', l.title + ' listesini aç');

  const icon = el('div', 'list-icon' + (l.private ? ' is-private' : ''), l.private ? '🔒' : (l.code === 'GENEL1' ? '🛒' : iconFor(l.code)));
  const info = el('div', 'list-info');
  info.append(el('div', 'list-name', l.title));
  const byMarket = new Map();
  for (const it of l.items) {
    const m = it.market || l.market;
    if (!it.done && m) byMarket.set(m, (byMarket.get(m) || 0) + 1);
  }
  const marketTxt = byMarket.size
    ? [...byMarket].map(([m, c]) => m + ' ' + c).join(' · ')
    : (l.market || '');
  const meta = (l.private ? '🔒 Özel · ' : '')
    + (marketTxt ? '📍 ' + marketTxt + ' · ' : '')
    + (l.items.length ? `${open} alınacak · ${done} alındı` : 'Liste boş');
  info.append(el('div', 'list-meta', meta));
  const bar = el('div', 'progress');
  const fill = el('span');
  fill.style.width = pct + '%';
  bar.append(fill);
  info.append(bar);

  const openIt = () => openList(l.code, l).catch(() => { toast('Listeye ulaşılamadı.'); renderHome(); });
  card.addEventListener('click', openIt);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openIt();
    }
  });

  card.append(icon, info);
  return card;
}

let homeToken = 0;
let homeSig = '';
let homeTimer = null;
let homeArchiveOpen = false;

// Bütün ürünleri alınmış listeler ana ekranda arşive iner; Genel liste her zaman görünür.
function isArchivedList(l) {
  return l.code !== 'GENEL1' && l.items.length > 0 && l.items.every((i) => i.done);
}

async function renderHome() {
  const token = ++homeToken;
  let lists = [];
  try {
    const data = await api('/lists?device=' + encodeURIComponent(getDevice()));
    lists = Array.isArray(data.lists) ? data.lists : [];
  } catch {
    return;
  }
  if (token !== homeToken) return;
  const sig = JSON.stringify(lists.map((l) => [l.code, l.title, l.updatedAt, l.private, l.market, l.items.filter((i) => !i.done).length, l.items.length]));
  els.homeEmpty.hidden = lists.length > 0;
  if (sig === homeSig) return;
  homeSig = sig;
  const active = [];
  const archived = [];
  for (const l of lists) (isArchivedList(l) ? archived : active).push(l);
  els.homeLists.replaceChildren(...active.map(listCard));
  els.archiveLists.replaceChildren(...archived.map(listCard));
  els.archiveToggle.hidden = archived.length === 0;
  els.archiveToggle.textContent = '🗄 Arşiv (' + archived.length + ')';
  els.archiveToggle.setAttribute('aria-expanded', homeArchiveOpen ? 'true' : 'false');
  els.archiveLists.hidden = !homeArchiveOpen;
}

els.archiveToggle.addEventListener('click', () => {
  homeArchiveOpen = !homeArchiveOpen;
  els.archiveToggle.setAttribute('aria-expanded', homeArchiveOpen ? 'true' : 'false');
  els.archiveLists.hidden = !homeArchiveOpen;
});

function startHomeRefresh() {
  if (homeTimer) clearInterval(homeTimer);
  homeTimer = setInterval(() => {
    if (!els.home.hidden && !document.hidden && !document.querySelector('dialog[open]')) renderHome();
  }, 4000);
}

els.newListBtn.addEventListener('click', () => {
  els.createTitle.value = '';
  els.createPrivate.checked = false;
  els.createError.hidden = true;
  els.createSubmit.disabled = false;
  els.createDialog.showModal();
  setTimeout(() => els.createTitle.focus(), 30);
});

els.joinListBtn.addEventListener('click', () => {
  els.joinCode.value = '';
  els.joinError.hidden = true;
  els.joinSubmit.disabled = false;
  els.joinDialog.showModal();
  setTimeout(() => els.joinCode.focus(), 30);
});

els.createForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  showError(els.createError, '');
  els.createSubmit.disabled = true;
  try {
    const list = await api('/lists', {
      method: 'POST',
      body: { title: els.createTitle.value, private: els.createPrivate.checked, device: getDevice() },
    });
    els.createDialog.close('save');
    location.search = '?liste=' + list.code;
  } catch (err) {
    showError(els.createError, err.message);
    els.createSubmit.disabled = false;
  }
});

els.joinForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  showError(els.joinError, '');
  const code = els.joinCode.value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    showError(els.joinError, 'Kod 6 karakter olmalı. Örn. ABC123');
    els.joinCode.focus();
    return;
  }
  els.joinSubmit.disabled = true;
  try {
    await api('/lists/' + code);
    els.joinDialog.close('save');
    location.search = '?liste=' + code;
  } catch (err) {
    showError(els.joinError, err.message);
    els.joinSubmit.disabled = false;
  }
});

els.joinCode.addEventListener('input', () => {
  els.joinCode.value = els.joinCode.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
});

els.backBtn.addEventListener('click', (e) => {
  e.preventDefault();
  showHome();
});

document.querySelectorAll('.dialog-cancel').forEach((b) => {
  b.addEventListener('click', () => b.closest('dialog').close('cancel'));
});
document.querySelectorAll('dialog').forEach((d) => {
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close('cancel');
  });
});

/* ================= Liste ekranı ================= */

const rowCache = new Map();
const sectionCache = new Map();
const freshIds = new Set();
let pendingCount = 0;
let reqSeq = 0;

let groupMode = 'cat';
try { groupMode = localStorage.getItem('aile.group') === 'market' ? 'market' : 'cat'; } catch { /* yoksay */ }
let doneOpen = false;
try { doneOpen = localStorage.getItem('aile.doneOpen') === '1'; } catch { /* yoksay */ }

function newTempId() {
  return 'tmp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function getItem(id) {
  return state.list ? state.list.items.find((i) => i.id === id) : null;
}

function resetRenderState() {
  rowCache.clear();
  sectionCache.clear();
  freshIds.clear();
  els.itemsArea.replaceChildren();
  els.doneList.replaceChildren();
  els.doneSection.hidden = true;
}

function syncChildren(parent, nodes) {
  for (const child of [...parent.children]) {
    if (!nodes.includes(child)) child.remove();
  }
  let i = 0;
  for (const n of nodes) {
    const cur = parent.children[i];
    if (cur !== n) parent.insertBefore(n, cur || null);
    i++;
  }
}

// Bir satırı yalnız değiştiğinde yeniden kurar; değişmeyen satırlar yerinde kalır.
function rowFor(item, l) {
  const effMarket = item.market || '';
  const sig = [
    item.name, item.qty || '', item.pieces || 1, item.done ? 1 : 0,
    item.market || '', effMarket, item.by || '', item.assignee || '', item.createdAt, item.doneAt || 0, Number(item.price) || 0,
  ].join('|');
  const cached = rowCache.get(item.id);
  if (cached && cached.sig === sig) return cached.node;
  const node = buildRow(item);
  if (freshIds.delete(item.id)) {
    node.classList.add('is-new');
    node.addEventListener('animationend', () => node.classList.remove('is-new'), { once: true });
  }
  rowCache.set(item.id, { node, sig });
  return node;
}

function buildRow(item) {
  const id = item.id;
  const li = el('li', 'item' + (item.done ? ' is-done' : ''));
  const pieces = Math.max(1, Number(item.pieces) || 1);

  const check = el('label', 'check');
  const cb = el('input');
  cb.type = 'checkbox';
  cb.checked = item.done;
  cb.setAttribute('aria-label', item.done ? item.name + ' maddesini geri al' : item.name + ' maddesini alındı olarak işaretle');
  cb.addEventListener('change', () => {
    const cur = getItem(id);
    if (cur) toggleDone(cur, !cur.done);
  });
  check.append(cb, el('span', 'check-mark'));

  const body = el('div', 'item-body');
  const line = el('div', 'item-line');
  line.append(el('span', 'item-name', item.name));
  if (item.qty) line.append(el('span', 'item-qty', item.qty));
  if (item.done && pieces > 1) line.append(el('span', 'item-qty', pieces + ' adet'));
  const meta = el('span', 'item-meta', (item.by ? item.by + ' ekledi · ' : '') + fmtTime(item.done && item.doneAt ? item.doneAt : item.createdAt));
  body.append(line, meta);

  const effMarket = item.market || '';
  const price = Number(item.price) || 0;
  const tags = el('div', 'item-tags');
  if (item.done) {
    if (item.assignee) tags.append(el('span', 'item-assignee', '👤 ' + item.assignee));
    if (effMarket) tags.append(el('span', 'item-market', '📍 ' + effMarket));
    if (price > 0) tags.append(el('span', 'item-price', fmtTL(price)));
    if (tags.children.length) body.append(tags);
  } else {
    const abtn = el('button', 'item-assignee-btn' + (item.assignee ? '' : ' is-empty'), item.assignee ? '👤 ' + item.assignee : '👤 Kime?');
    abtn.type = 'button';
    abtn.setAttribute('aria-label', item.name + ' ürününü birine ata');
    abtn.addEventListener('click', () => {
      const cur = getItem(id);
      if (cur) openAssignDialog(cur);
    });
    tags.append(abtn);
    const mbtn = el('button', 'item-market-btn' + (effMarket ? '' : ' is-empty'), effMarket ? '📍 ' + effMarket : '+ Market');
    mbtn.type = 'button';
    mbtn.setAttribute('aria-label', item.name + ' ürününün marketini seç');
    mbtn.addEventListener('click', () => {
      const cur = getItem(id);
      if (cur) openMarketPicker(cur);
    });
    tags.append(mbtn);
    const pbtn = el('button', 'item-price-btn' + (price > 0 ? '' : ' is-empty'), price > 0 ? fmtTL(price) : '+ ₺');
    pbtn.type = 'button';
    pbtn.setAttribute('aria-label', item.name + ' ürününün fiyatını gir');
    pbtn.addEventListener('click', () => {
      const cur = getItem(id);
      if (cur) openPriceDialog(cur);
    });
    tags.append(pbtn);
    body.append(tags);
  }

  const del = el('button', 'icon-btn', '×');
  del.type = 'button';
  del.title = 'Sil';
  del.setAttribute('aria-label', item.name + ' maddesini sil');
  del.addEventListener('click', () => {
    const cur = getItem(id);
    if (cur) deleteItem(cur);
  });

  // Sola kaydırıp silme (dokunmatik ekran)
  let suppressClick = false;
  let touchX = 0;
  let touchY = 0;
  let swiping = false;
  let moved = false;
  li.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
    swiping = true;
    moved = false;
  }, { passive: true });
  li.addEventListener('touchmove', (e) => {
    if (!swiping) return;
    const dx = e.touches[0].clientX - touchX;
    const dy = e.touches[0].clientY - touchY;
    if (!moved) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { swiping = false; return; }
      moved = true;
      li.classList.add('is-swiping');
    }
    const d = Math.max(-110, Math.min(0, dx));
    li.style.transform = d ? 'translateX(' + d + 'px)' : '';
  }, { passive: true });
  li.addEventListener('touchend', (e) => {
    if (!swiping) return;
    swiping = false;
    if (!moved) return;
    moved = false;
    li.classList.remove('is-swiping');
    const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : touchX;
    li.style.transform = '';
    if (endX - touchX <= -80) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 250);
      const cur = getItem(id);
      if (cur) deleteItem(cur);
    }
  });
  li.addEventListener('touchcancel', () => {
    swiping = false;
    moved = false;
    li.classList.remove('is-swiping');
    li.style.transform = '';
  });

  li.addEventListener('click', (e) => {
    if (suppressClick) return;
    if (e.target.closest('.icon-btn') || e.target.closest('.check') || e.target.closest('.step') || e.target.closest('.item-market-btn') || e.target.closest('.item-price-btn') || e.target.closest('.item-assignee-btn')) return;
    const cur = getItem(id);
    if (cur) toggleDone(cur, !cur.done);
  });

  if (item.done) {
    li.append(check, body, del);
    return li;
  }

  const step = el('div', 'step');
  const minus = el('button', 'step-btn', '−');
  minus.type = 'button';
  minus.disabled = pieces <= 1;
  minus.setAttribute('aria-label', item.name + ' adedini azalt');
  minus.addEventListener('click', () => {
    const cur = getItem(id);
    if (cur) changePieces(cur, (Number(cur.pieces) || 1) - 1);
  });
  const num = el('span', 'step-n', String(pieces));
  const plus = el('button', 'step-btn', '+');
  plus.type = 'button';
  plus.setAttribute('aria-label', item.name + ' adedini artır');
  plus.addEventListener('click', () => {
    const cur = getItem(id);
    if (cur) changePieces(cur, (Number(cur.pieces) || 1) + 1);
  });
  step.append(minus, num, plus);

  li.append(check, body, step, del);
  return li;
}

function renderItems(l) {
  const alive = new Set(l.items.map((i) => i.id));
  for (const id of [...rowCache.keys()]) {
    if (!alive.has(id)) rowCache.delete(id);
  }

  const open = l.items.filter((i) => !i.done).sort((a, b) => b.createdAt - a.createdAt);
  const done = l.items.filter((i) => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));

  const groups = new Map();
  if (groupMode === 'market') {
    for (const item of open) {
      const m = item.market || '';
      if (!groups.has(m)) groups.set(m, []);
      groups.get(m).push(item);
    }
  } else {
    for (const item of open) {
      const cid = CAT_BY_ID[item.category] ? item.category : 'other';
      if (!groups.has(cid)) groups.set(cid, []);
      groups.get(cid).push(item);
    }
  }

  const order = groupMode === 'market'
    ? [...groups.keys()].sort((a, b) => groups.get(b).length - groups.get(a).length || a.localeCompare(b, 'tr'))
    : CATS.map((c) => c.id);

  const sections = [];
  for (const key of order) {
    const items = groups.get(key);
    if (!items || !items.length) continue;
    const mode = groupMode;
    const cacheKey = mode + ':' + key;
    const info = mode === 'market'
      ? { emoji: '📍', name: key || 'Market seçilmedi', color: '#8a5a1f', soft: '#f7efe0' }
      : (CAT_BY_ID[key] || CAT_BY_ID.other);
    let s = sectionCache.get(cacheKey);
    if (!s) {
      const sec = el('section', 'cat');
      const head = el('div', 'cat-head');
      head.style.setProperty('--cat', info.color);
      head.style.setProperty('--cat-soft', info.soft);
      const count = el('span', 'cat-count', '0');
      head.append(el('span', 'cat-emoji', info.emoji), el('span', 'cat-name', info.name), count);
      const ul = el('ul', 'items');
      sec.append(head, ul);
      s = { sec, ul, count };
      sectionCache.set(cacheKey, s);
    }
    s.count.textContent = String(items.length);
    syncChildren(s.ul, items.map((i) => rowFor(i, l)));
    sections.push(s.sec);
  }
  for (const [cid, s] of [...sectionCache]) {
    if (!sections.includes(s.sec)) {
      s.sec.remove();
      sectionCache.delete(cid);
    }
  }
  syncChildren(els.itemsArea, sections);
  els.openEmpty.hidden = open.length > 0;

  els.doneCount.textContent = String(done.length);
  els.doneSection.hidden = done.length === 0;
  els.doneList.hidden = !doneOpen;
  els.doneToggle.setAttribute('aria-expanded', doneOpen ? 'true' : 'false');
  els.doneChevron.textContent = doneOpen ? '▾' : '▸';
  syncChildren(els.doneList, done.map((i) => rowFor(i, l)));
}

function setGroupMode(mode) {
  groupMode = mode === 'market' ? 'market' : 'cat';
  try { localStorage.setItem('aile.group', groupMode); } catch { /* yoksay */ }
  els.groupToggle.textContent = groupMode === 'market' ? '🗂 Markete göre' : '🗂 Kategoriye göre';
  if (state.list) render();
}

function render() {
  const l = state.list;
  if (!l) return;

  document.title = l.title + ' · Aile Listesi';
  els.title.textContent = l.title;
  els.code.textContent = l.code;
  els.privacy.textContent = l.private ? '🔒 Özel' : '👥 Ortak';
  els.privacy.classList.toggle('is-private', !!l.private);
  els.privacy.title = l.private
    ? 'Özel liste. Dokun, aileye aç.'
    : 'Ortak liste. Dokun, sadece sana özel yap.';
  els.privacy.setAttribute('aria-label', l.private ? 'Liste özel. Aileye aç' : 'Liste ortak. Özel yap');
  els.deleteList.hidden = l.code === 'GENEL1';

  const total = l.items.length;
  const doneCount = l.items.filter((i) => i.done).length;
  els.progressBar.style.width = (total ? Math.round((doneCount / total) * 100) : 0) + '%';
  els.progressText.textContent = total ? `${doneCount} / ${total} alındı` : 'Liste boş';

  let doneSum = 0;
  let openSum = 0;
  let hasPrice = false;
  for (const it of l.items) {
    const p = Number(it.price) || 0;
    if (p <= 0) continue;
    hasPrice = true;
    const amt = p * (Number(it.pieces) || 1);
    if (it.done) doneSum += amt; else openSum += amt;
  }
  els.priceSummary.hidden = !hasPrice;
  els.priceSummary.textContent = '🧾 Alınan: ' + fmtTL(doneSum) + (openSum > 0 ? ' · Kalan: ' + fmtTL(openSum) : '');

  renderItems(l);
}

/* ---------- Ekran hemen değişir, sunucu arkadan yetişir ---------- */

function cloneItems(items) {
  return items.map((i) => ({ ...i }));
}

/* ---------- Çevrimdışı kuyruk ---------- */

function isNetworkError(e) {
  return !!e && (e.name === 'TypeError' || /fetch|network/i.test(String(e.message || '')));
}

function loadQueue() {
  try {
    const q = JSON.parse(localStorage.getItem('aile.queue') || '[]');
    return Array.isArray(q) ? q : [];
  } catch {
    return [];
  }
}

function updateOfflineNote() {
  const n = loadQueue().length;
  els.offlineNote.hidden = n === 0;
  if (n) {
    els.offlineNote.textContent = navigator.onLine === false
      ? '📴 İnternet yok · ' + n + ' değişiklik bağlanınca gönderilecek'
      : '⏳ ' + n + ' değişiklik gönderiliyor…';
  }
}

function saveQueue(q) {
  try { localStorage.setItem('aile.queue', JSON.stringify(q)); } catch { /* yoksay */ }
  updateOfflineNote();
}

async function refreshNow() {
  if (!state.code) {
    renderHome();
    return;
  }
  try {
    const list = await api('/lists/' + state.code);
    if (state.code === list.code) {
      state.list = list;
      state.stamp = list.updatedAt;
      render();
    }
  } catch { /* sonraki turda tekrar dene */ }
}

let flushing = false;

async function flushQueue() {
  if (flushing || pendingCount > 0) return;
  const remaining = loadQueue();
  if (!remaining.length) return;
  flushing = true;
  let sent = false;
  try {
    while (remaining.length) {
      const op = remaining[0];
      try {
        await api(op.path, { method: op.method, body: op.body || undefined });
        remaining.shift();
        sent = true;
        saveQueue(remaining);
      } catch (e) {
        if (isNetworkError(e)) break;
        remaining.shift(); // sunucu bu işlemi kabul etmedi; atla
        sent = true;
        saveQueue(remaining);
      }
    }
  } finally {
    flushing = false;
  }
  if (sent && !remaining.length) refreshNow();
}

async function push(path, opts, applyLocal) {
  if (!state.list) return null;
  const seq = ++reqSeq;
  const before = { ...state.list, items: cloneItems(state.list.items) };
  applyLocal(state.list);
  const op = { code: state.code, path, method: (opts && opts.method) || 'POST', body: (opts && opts.body) || null };
  // Bekleyen çevrimdışı işlem varsa sırayı bozmamak için yeni işlemi de kuyruğa ekle.
  if (loadQueue().length) {
    const q = loadQueue();
    q.push(op);
    saveQueue(q);
    render();
    flushQueue();
    return state.list;
  }
  pendingCount++;
  render();
  try {
    const list = await api(path, opts);
    pendingCount--;
    if (seq !== reqSeq) return list; // daha yeni bir işlem var; eski cevabı ekrana yazma
    state.list = list;
    state.stamp = list.updatedAt;
    render();
    return list;
  } catch (e) {
    pendingCount--;
    if (isNetworkError(e)) {
      const q = loadQueue();
      q.push(op);
      saveQueue(q);
      toast('İnternet yok. Değişiklik bağlanınca gönderilecek.');
      return state.list;
    }
    if (seq === reqSeq) {
      state.list = before;
      render();
    }
    const msg = (e && e.message) || 'Bir şeyler ters gitti.';
    toast(msg);
    return null;
  }
}

function toggleDone(item, done) {
  if (!item) return;
  push('/lists/' + state.code + '/items/' + item.id, { method: 'PATCH', body: { done } }, (list) => {
    const it = list.items.find((i) => i.id === item.id);
    if (!it) return;
    it.done = done;
    it.doneAt = done ? Date.now() : null;
  });
}

function changePieces(item, next) {
  if (!item) return;
  const v = Math.max(1, Math.min(99, next));
  if (v === (Number(item.pieces) || 1)) return;
  push('/lists/' + state.code + '/items/' + item.id, { method: 'PATCH', body: { pieces: v } }, (list) => {
    const it = list.items.find((i) => i.id === item.id);
    if (it) it.pieces = v;
  });
}

/* ---------- Sık alınanlar ---------- */

let frequentItems = [];
let freqTimer = null;

function renderFrequent() {
  els.frequentWrap.hidden = frequentItems.length === 0;
  els.frequentRow.replaceChildren(
    ...frequentItems.map((p) => {
      const b = el('button', 'frequent-chip');
      b.type = 'button';
      b.setAttribute('aria-label', p.name + ' ürününü listeye ekle');
      b.append(el('b', '', '+'), el('span', '', p.name));
      b.addEventListener('click', () => quickAddFrequent(p));
      return b;
    })
  );
}

async function fetchFrequent() {
  try {
    const data = await api('/frequent');
    frequentItems = Array.isArray(data.items) ? data.items : [];
    renderFrequent();
  } catch { /* geçici hata; sonraki turda tekrar dene */ }
}

function scheduleFrequentRefresh() {
  clearTimeout(freqTimer);
  freqTimer = setTimeout(fetchFrequent, 800);
}

function quickAddFrequent(p) {
  if (!state.list || !p || !p.name) return;
  const key = norm(p.name);
  const open = state.list.items.find((i) => !i.done && norm(i.name) === key);
  if (open) {
    changePieces(open, (Number(open.pieces) || 1) + 1);
    return;
  }
  addNamedItem(p.name, '', p.cat || categorize(p.name), pickedMarket());
}

/* ---------- Geçmiş listeden kopyalama ---------- */

async function openHistoryDialog() {
  if (!state.list) return;
  els.historyOptions.replaceChildren(el('p', 'history-empty', 'Yükleniyor…'));
  els.historyDialog.showModal();
  let lists = [];
  try {
    const data = await api('/lists?device=' + encodeURIComponent(getDevice()));
    lists = Array.isArray(data.lists) ? data.lists : [];
  } catch {
    els.historyOptions.replaceChildren(el('p', 'history-empty', 'Listeler alınamadı. Tekrar dene.'));
    return;
  }
  const others = lists.filter((l) => l.code !== state.code && l.items.length > 0);
  if (!others.length) {
    els.historyOptions.replaceChildren(el('p', 'history-empty', 'Kopyalanacak başka liste yok.'));
    return;
  }
  els.historyOptions.replaceChildren(
    ...others.map((l) => {
      const openN = l.items.filter((i) => !i.done).length;
      const b = el('button', 'history-item');
      b.type = 'button';
      b.setAttribute('aria-label', l.title + ' listesinden ürünleri kopyala');
      const body = el('span', 'hi-body');
      body.append(
        el('span', 'hi-name', l.title),
        el('span', 'hi-meta', openN ? openN + ' alınacak ürün' : l.items.length + ' ürün · hepsi alındı')
      );
      b.append(
        el('span', 'hi-icon', l.code === 'GENEL1' ? '🛒' : iconFor(l.code)),
        body,
        el('span', 'hi-go', 'Ekle')
      );
      b.addEventListener('click', () => {
        els.historyDialog.close('pick');
        copyFromList(l);
      });
      return b;
    })
  );
}

async function copyFromList(src) {
  if (!state.list || !src) return;
  const saved = await push(
    '/lists/' + state.code + '/copy',
    { method: 'POST', body: { from: src.code, by: getAd() || '', device: getDevice() } },
    () => {}
  );
  if (!saved) return;
  const n = Number(saved.copied) || 0;
  delete saved.copied;
  if (n > 0) {
    toast(n + ' ürün "' + src.title + '" listesinden eklendi.');
    scheduleFrequentRefresh();
  } else {
    toast('Eklenecek yeni ürün yok. Hepsi listede var.');
  }
}

/* ---------- Market seçimi ---------- */

/* ---------- Ürünün marketi ---------- */

function openMarketPicker(item) {
  const cur = item.market || '';
  els.marketItemName.textContent = item.name;
  const opts = [];
  const list = cur && !MARKETS.includes(cur) ? [...MARKETS, cur] : MARKETS;
  for (const m of list) {
    const on = m === cur;
    const b = el('button', 'market-chip' + (on ? ' is-on' : ''), m);
    b.type = 'button';
    b.addEventListener('click', () => {
      els.marketDialog.close('pick');
      setItemMarket(item, m);
    });
    opts.push(b);
  }
  const other = el('button', 'market-chip market-other', 'Başka…');
  other.type = 'button';
  other.addEventListener('click', () => {
    const v = prompt('Market adı', cur);
    if (v === null) return;
    els.marketDialog.close('pick');
    setItemMarket(item, v.trim().slice(0, 30));
  });
  opts.push(other);
  if (item.market) {
    const none = el('button', 'market-chip market-other', 'Market yok');
    none.type = 'button';
    none.addEventListener('click', () => {
      els.marketDialog.close('pick');
      setItemMarket(item, '');
    });
    opts.push(none);
  }
  els.marketOptions.replaceChildren(...opts);
  els.marketDialog.showModal();
}

function setItemMarket(item, market) {
  if (!item || (item.market || '') === market) return;
  push('/lists/' + state.code + '/items/' + item.id, { method: 'PATCH', body: { market } }, (list) => {
    const it = list.items.find((i) => i.id === item.id);
    if (it) it.market = market;
  });
}

/* ---------- Kime alınacak ---------- */

function rememberPerson(name) {
  const n = String(name || '').trim().slice(0, 24);
  if (!n) return;
  try {
    const arr = JSON.parse(localStorage.getItem('aile.people') || '[]');
    const list = Array.isArray(arr) ? arr : [];
    if (!list.includes(n)) {
      list.push(n);
      localStorage.setItem('aile.people', JSON.stringify(list.slice(-12)));
    }
  } catch { /* yoksay */ }
}

function knownPeople() {
  const names = [];
  const add = (n) => {
    const v = String(n || '').trim();
    if (v && !names.includes(v)) names.push(v);
  };
  try {
    const arr = JSON.parse(localStorage.getItem('aile.people') || '[]');
    if (Array.isArray(arr)) arr.forEach(add);
  } catch { /* yoksay */ }
  const me = getAd();
  if (me) add(me);
  if (state.list) {
    for (const it of state.list.items) {
      add(it.by);
      add(it.assignee);
    }
  }
  return names;
}

function openAssignDialog(item) {
  els.assignItemName.textContent = item.name;
  els.assignInput.value = item.assignee || '';
  els.assignDialog.dataset.itemId = item.id;
  els.assignClear.hidden = !item.assignee;
  const cur = item.assignee || '';
  const opts = knownPeople().map((name) => {
    const b = el('button', 'market-chip' + (name === cur ? ' is-on' : ''), name);
    b.type = 'button';
    b.addEventListener('click', () => {
      els.assignDialog.close('save');
      const it = getItem(item.id);
      if (it) setItemAssignee(it, name);
    });
    return b;
  });
  els.assignOptions.replaceChildren(...opts);
  els.assignOptions.hidden = opts.length === 0;
  els.assignDialog.showModal();
  setTimeout(() => els.assignInput.focus(), 30);
}

function setItemAssignee(item, assignee) {
  if (!item) return;
  const next = String(assignee || '').trim().slice(0, 24);
  if ((item.assignee || '') === next) return;
  rememberPerson(next);
  push('/lists/' + state.code + '/items/' + item.id, { method: 'PATCH', body: { assignee: next } }, (list) => {
    const it = list.items.find((i) => i.id === item.id);
    if (it) it.assignee = next;
  });
}

els.assignForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = els.assignInput.value.trim();
  const item = getItem(els.assignDialog.dataset.itemId);
  els.assignDialog.close('save');
  if (item) setItemAssignee(item, v);
});

els.assignClear.addEventListener('click', () => {
  const item = getItem(els.assignDialog.dataset.itemId);
  els.assignDialog.close('save');
  if (item) setItemAssignee(item, '');
});

/* ---------- WhatsApp'a gönder ---------- */

function buildShareText() {
  const l = state.list;
  if (!l) return '';
  const open = l.items.filter((i) => !i.done).sort((a, b) => a.createdAt - b.createdAt);
  const link = location.origin + location.pathname + '?liste=' + l.code;
  const groups = new Map();
  for (const it of open) {
    const key = it.assignee || '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(it);
  }
  const keys = [...groups.keys()].filter(Boolean).sort((a, b) => a.localeCompare(b, 'tr'));
  if (groups.has('')) keys.push('');
  const lines = ['🛒 ' + l.title, link];
  if (!open.length) lines.push('', 'Listede açık ürün yok. 🎉');
  for (const key of keys) {
    const parts = (groups.get(key) || []).map((it) => {
      const pieces = Math.max(1, Number(it.pieces) || 1);
      return it.name + (pieces > 1 ? ' x' + pieces : '') + (it.market ? ' (' + it.market + ')' : '');
    });
    lines.push('', key ? '👤 ' + key + ':' : '📦 Atanmamış:', ...parts.map((p) => '• ' + p));
  }
  return lines.join('\n');
}

async function shareToWhatsApp() {
  if (!state.list) return;
  const open = state.list.items.filter((i) => !i.done);
  if (!open.length) {
    toast('Açık ürün yok. Önce listeye ürün ekle.');
    return;
  }
  const text = buildShareText();
  // Telefonda önce sistem paylaşım menüsü: WhatsApp uygulaması doğrudan seçilir, web sayfası açılmaz.
  if (navigator.share) {
    try {
      await navigator.share({ title: state.list.title, text });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  const encoded = encodeURIComponent(text);
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    location.href = 'whatsapp://send?text=' + encoded;
    return;
  }
  const url = 'https://wa.me/?text=' + encoded;
  const w = window.open(url, '_blank', 'noopener');
  if (!w) location.href = url;
}

/* ---------- Push bildirimleri ---------- */

let pushKey = '';
let pushOn = false;

function isStandalone() {
  try {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
  } catch { /* yoksay */ }
  return navigator.standalone === true;
}

function pushSupported() {
  // iOS'ta Web Push yalnızca ana ekrana eklenmiş standalone uygulamada çalışır.
  if (!isStandalone()) return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

function urlB64ToUint8Array(s) {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function refreshPushButton() {
  if (!els.pushBtn) return;
  if (!pushSupported()) {
    els.pushBtn.hidden = true;
    if (els.pushTestBtn) els.pushTestBtn.hidden = true;
    return;
  }
  els.pushBtn.hidden = false;
  if (els.pushTestBtn) els.pushTestBtn.hidden = false;
  if (Notification.permission === 'denied') {
    pushOn = false;
    els.pushBtn.textContent = '🔕 Bildirim kapalı';
    els.pushBtn.classList.remove('is-on');
    return;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    pushOn = !!sub && Notification.permission === 'granted';
  } catch {
    pushOn = false;
  }
  els.pushBtn.textContent = pushOn ? '🔔 Bildirim açık' : '🔔 Bildirimleri aç';
  els.pushBtn.classList.toggle('is-on', pushOn);
}

async function enablePush() {
  if (!pushSupported()) {
    toast('Bu tarayıcı bildirimi desteklemiyor.');
    return;
  }
  if (Notification.permission === 'denied') {
    toast('Bildirim izni kapalı. Tarayıcı ayarlarından bu siteye izin ver.');
    return;
  }
  let perm = Notification.permission;
  if (perm !== 'granted') perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    toast('Bildirim izni verilmedi.');
    return;
  }
  try {
    if (!pushKey) {
      const data = await api('/push/key');
      pushKey = data.key || '';
    }
    if (!pushKey) {
      toast('Bildirim sunucusu hazır değil. Sonra tekrar dene.');
      return;
    }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToUint8Array(pushKey),
      });
    }
    const j = sub.toJSON();
    await api('/push/subscribe', {
      method: 'POST',
      body: { subscription: { endpoint: j.endpoint, keys: j.keys }, device: getDevice() },
    });
    pushOn = true;
    toast('Bildirimler açıldı. Bu cihaza ürün ve atama bildirimi gelecek.');
  } catch (e) {
    // Sunucuya kaydedilemediyse tarayıcıdaki aboneliği geri al.
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
    } catch { /* yoksay */ }
    toast('Bildirim açılamadı: ' + ((e && e.message) || 'bilinmeyen hata'));
  }
  refreshPushButton();
}

async function disablePush() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await api('/push/unsubscribe', { method: 'POST', body: { endpoint: sub.endpoint } }).catch(() => {});
      await sub.unsubscribe();
    }
    pushOn = false;
    toast('Bildirimler kapatıldı.');
  } catch {
    toast('Bildirim kapatılamadı.');
  }
  refreshPushButton();
}

/* ---------- Ürünün fiyatı ---------- */

function openPriceDialog(item) {
  els.priceItemName.textContent = item.name;
  const p = Number(item.price) || 0;
  els.priceInput.value = p > 0 ? String(p).replace('.', ',') : '';
  els.priceError.hidden = true;
  els.priceDialog.dataset.itemId = item.id;
  els.priceDialog.showModal();
  setTimeout(() => els.priceInput.focus(), 30);
}

function setItemPrice(item, price) {
  if (!item || (Number(item.price) || 0) === price) return;
  push('/lists/' + state.code + '/items/' + item.id, { method: 'PATCH', body: { price } }, (list) => {
    const it = list.items.find((i) => i.id === item.id);
    if (it) it.price = price;
  });
}

els.priceForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = els.priceInput.value.trim();
  let v = 0;
  if (raw) {
    const n = Number(raw.replace(',', '.'));
    if (!Number.isFinite(n) || n < 0) {
      showError(els.priceError, 'Geçerli bir fiyat yaz. Örn. 24,50');
      els.priceInput.focus();
      return;
    }
    v = Math.round(Math.min(99999, n) * 100) / 100;
  }
  els.priceDialog.close('save');
  const item = getItem(els.priceDialog.dataset.itemId);
  if (item) setItemPrice(item, v);
});

function deleteItem(item) {
  if (!item) return;
  push('/lists/' + state.code + '/items/' + item.id, { method: 'DELETE' }, (list) => {
    list.items = list.items.filter((i) => i.id !== item.id);
  }).then((saved) => {
    if (!saved) return;
    toast(item.name + ' silindi.', {
      label: 'Geri al',
      run: () => restoreItem(item),
    });
  });
}

function restoreItem(item) {
  if (!state.list) return;
  const tempId = newTempId();
  const temp = {
    id: tempId,
    name: item.name,
    qty: item.qty || '',
    pieces: item.pieces || 1,
    market: item.market || '',
    price: Number(item.price) || 0,
    assignee: item.assignee || '',
    by: item.by || '',
    category: item.category || categorize(item.name),
    done: false,
    createdAt: Date.now(),
    doneAt: null,
  };
  freshIds.add(tempId);
  push('/lists/' + state.code + '/items', {
    method: 'POST',
    body: { id: temp.id, name: temp.name, qty: temp.qty, pieces: temp.pieces, market: temp.market, price: temp.price, assignee: temp.assignee, by: temp.by, category: temp.category, freq: false },
  }, (list) => { list.items.push(temp); });
}

/* ---------- Ekleme çubuğu ve öneriler ---------- */

function pickedMarket() {
  return els.addMarket ? els.addMarket.value : '';
}

async function addNamedItem(name, qty, category, market) {
  let by = getAd();
  if (!by) {
    by = await askName();
    if (!by) return null;
  }
  const cat = category || categorize(name);
  const tempId = newTempId();
  const temp = {
    id: tempId, name, qty: qty || '', pieces: 1, market: market || '', price: 0,
    by, category: cat, done: false, createdAt: Date.now(), doneAt: null,
  };
  freshIds.add(tempId);
  const saved = await push(
    '/lists/' + state.code + '/items',
    { method: 'POST', body: { id: tempId, name, qty: qty || '', by, category: cat, market: market || '' } },
    (list) => { list.items.push(temp); }
  );
  if (saved) {
    scheduleFrequentRefresh();
    // Yeni satırı görünür alana kaydır (uzun listelerde kaybolmasın).
    const node = rowCache.get(tempId)?.node;
    if (node && node.scrollIntoView) node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  return saved;
}

function hideSuggest() {
  els.suggest.hidden = true;
  els.suggest.replaceChildren();
}

function showSuggest() {
  const matches = suggest(els.addName.value);
  if (!matches.length) {
    hideSuggest();
    return;
  }
  els.suggest.replaceChildren(
    ...matches.map((p) => {
      const c = CAT_BY_ID[p.cat];
      const b = el('button', 'suggest-item');
      b.type = 'button';
      b.append(el('span', 'suggest-emoji', c.emoji), el('span', 'suggest-name', p.name), el('span', 'suggest-cat', c.name));
      b.addEventListener('click', () => {
        els.addName.value = p.name;
        hideSuggest();
        addItem();
      });
      return b;
    })
  );
  els.suggest.hidden = false;
}

els.suggest.addEventListener('pointerdown', (e) => e.preventDefault());

els.addName.addEventListener('input', showSuggest);
els.addName.addEventListener('focus', showSuggest);
els.addName.addEventListener('blur', () => setTimeout(hideSuggest, 120));

async function addItem() {
  const name = els.addName.value.trim();
  const qty = els.addQty.value.trim();
  if (!name) {
    els.addName.focus();
    return;
  }
  hideSuggest();
  const market = pickedMarket();
  els.addName.value = '';
  els.addQty.value = '';
  els.addName.focus();
  const saved = await addNamedItem(name, qty, null, market);
  if (!saved) {
    if (!els.addName.value.trim()) els.addName.value = name;
    if (!els.addQty.value.trim()) els.addQty.value = qty;
  }
}

els.addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addItem();
});

/* ---------- Eşitleme ---------- */

async function poll() {
  if (!state.code || document.hidden || pendingCount > 0) return;
  if (loadQueue().length) {
    flushQueue();
    return;
  }
  try {
    const list = await api('/lists/' + state.code);
    if (pendingCount > 0) return;
    if (list.updatedAt !== state.stamp) {
      state.list = list;
      state.stamp = list.updatedAt;
      render();
    }
  } catch { /* geçici hata; sonraki turda tekrar dene */ }
}

function bindListEvents() {
  updateMe();

  els.meBtn.addEventListener('click', () => askName());

  els.copyHistory.addEventListener('click', openHistoryDialog);
  els.shareWa.addEventListener('click', shareToWhatsApp);
  els.pushBtn.addEventListener('click', () => {
    if (pushOn) disablePush();
    else enablePush();
  });
  if (els.pushTestBtn) {
    els.pushTestBtn.addEventListener('click', async () => {
      // Yalnız sunucu push'u test edilir; telefonu kilitle ve Bildirim Merkezi'ni kontrol et.
      try {
        const data = await api('/push/test', { method: 'POST' });
        if (!data.ok) { toast(data.error || 'Test gönderilemedi.'); return; }
        const msg = (data.results || []).map((r) => (r.host || '') + ': ' + (r.status || r.error)).join(' | ');
        toast('Sunucu: ' + (msg || 'boş') + ' | cihaz: ' + getDevice().slice(0, 8) + ' — telefonu kilitle, bildirimi kontrol et.');
      } catch (e) {
        toast('Gönderilemedi: ' + ((e && e.message) || 'bilinmeyen hata'));
      }
    });
  }
  els.groupToggle.addEventListener('click', () => setGroupMode(groupMode === 'market' ? 'cat' : 'market'));

  const toggleDoneOpen = () => {
    doneOpen = !doneOpen;
    try { localStorage.setItem('aile.doneOpen', doneOpen ? '1' : '0'); } catch { /* yoksay */ }
    if (state.list) render();
  };
  els.doneToggle.addEventListener('click', (e) => {
    if (e.target.closest('#clear-done')) return;
    toggleDoneOpen();
  });
  els.doneToggle.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === els.doneToggle) {
      e.preventDefault();
      toggleDoneOpen();
    }
  });

  els.privacy.addEventListener('click', async () => {
    if (!state.list) return;
    const next = !state.list.private;
    const saved = await push('/lists/' + state.code, {
      method: 'PATCH',
      body: { private: next, device: getDevice() },
    }, (list) => { list.private = next; });
    if (saved) toast(next ? 'Liste özel oldu. Sadece sen görürsün.' : 'Liste ortak oldu. Aile görür.');
  });

  els.editTitle.addEventListener('click', async () => {
    const next = prompt('Listenin adı', state.list.title);
    if (next === null) return;
    const title = next.trim();
    if (!title) { toast('Liste adı boş olamaz.'); return; }
    if (title === state.list.title) return;
    await push('/lists/' + state.code, { method: 'PATCH', body: { title } }, (list) => { list.title = title; });
  });

  els.copy.addEventListener('click', async () => {
    const link = location.origin + location.pathname + '?liste=' + state.code;
    const share = { title: state.list.title, text: 'Aile alışveriş listesi: ' + state.list.title, url: link };
    if (navigator.share) {
      try { await navigator.share(share); return; } catch { /* kullanıcı vazgeçti ya da desteklenmiyor */ }
    }
    try {
      await navigator.clipboard.writeText(link);
      toast('Bağlantı kopyalandı. Ailene gönder.');
    } catch {
      prompt('Bu bağlantıyı ailene gönder:', link);
    }
  });

  els.clearDone.addEventListener('click', async () => {
    if (!confirm('Alınan tüm maddeler listeden silinsin mi?')) return;
    await push('/lists/' + state.code + '/clear-done', { method: 'POST' }, (list) => {
      list.items = list.items.filter((i) => !i.done);
    });
  });

  els.deleteList.addEventListener('click', async () => {
    if (!state.list) return;
    const snapshot = JSON.parse(JSON.stringify(state.list));
    const q = snapshot.private
      ? `"${snapshot.title}" özel listesi silinsin mi?`
      : `"${snapshot.title}" listesi silinsin mi? Aile de göremez.`;
    if (!confirm(q)) return;
    try {
      await api('/lists/' + snapshot.code + '?device=' + encodeURIComponent(getDevice()), { method: 'DELETE' });
    } catch (e) {
      toast(e.message);
      return;
    }
    showHome();
    toast(`"${snapshot.title}" silindi.`, {
      label: 'Geri al',
      run: async () => {
        try {
          await api('/lists/restore', {
            method: 'POST',
            body: {
              code: snapshot.code,
              title: snapshot.title,
              private: !!snapshot.private,
              device: getDevice(),
              market: snapshot.market || '',
              createdAt: snapshot.createdAt,
              items: snapshot.items,
            },
          });
          await openList(snapshot.code);
        } catch (e) {
          toast(e.message);
        }
      },
    });
  });
}

let listEventsBound = false;

function showListView(code) {
  if (!listEventsBound) {
    bindListEvents();
    listEventsBound = true;
  }
  updateMe();
  els.home.hidden = true;
  els.listView.hidden = false;
  els.addForm.hidden = false;
  els.addMarket.value = '';
  els.groupToggle.textContent = groupMode === 'market' ? '🗂 Markete göre' : '🗂 Kategoriye göre';
  updateOfflineNote();
  renderFrequent();
  fetchFrequent();
  refreshPushButton();
  history.pushState({}, '', location.pathname + '?liste=' + code);
  state.code = code;
  resetRenderState();
  render();
  if (state.timer) clearInterval(state.timer);
  state.timer = setInterval(poll, 1500);
  window.scrollTo(0, 0);
}

async function openList(code, seed) {
  // Ana ekrandaki karttan gelindiyse liste verisi zaten elde: ekranı hemen aç.
  if (seed) {
    state.list = seed;
    state.stamp = seed.updatedAt;
    showListView(code);
    poll();
    return;
  }
  const list = await api('/lists/' + code);
  state.list = list;
  state.stamp = list.updatedAt;
  showListView(code);
}

/* ================= Başlangıç ================= */

els.addMarket.replaceChildren(
  new Option('Market', ''),
  ...MARKETS.map((m) => new Option(m, m))
);
els.addMarket.value = '';

/* ================= Tema ================= */

const THEME_KEY = 'aile.theme';

function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(t) {
  const dark = t === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  els.themeBtn.textContent = dark ? '☀️' : '🌙';
  els.themeBtn.setAttribute('aria-label', dark ? 'Açık temaya geç' : 'Karanlık temaya geç');
}

els.themeBtn.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(THEME_KEY, next); } catch { /* yoksay */ }
  applyTheme(next);
});

if (window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onSchemeChange = (e) => {
    let stored = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch { /* yoksay */ }
    if (stored !== 'light' && stored !== 'dark') applyTheme(e.matches ? 'dark' : 'light');
  };
  if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
}

applyTheme(currentTheme());

/* ================= Çevrimdışı ================= */

window.addEventListener('online', () => {
  updateOfflineNote();
  flushQueue();
});
window.addEventListener('offline', updateOfflineNote);
updateOfflineNote();
flushQueue();

window.addEventListener('popstate', () => {
  const c = getCodeFromUrl();
  if (c) openList(c).catch(() => showHome());
  else showHome();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

const urlCode = getCodeFromUrl();

if (urlCode) {
  openList(urlCode).catch(() => showHome());
} else {
  els.home.hidden = false;
  renderHome();
  startHomeRefresh();
}
