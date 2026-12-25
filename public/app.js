'use strict';

const $ = (sel) => document.querySelector(sel);

const state = { code: null, list: null, stamp: 0, busy: false, timer: null };

const els = {
  home: $('#home'),
  listView: $('#list-view'),
  createTitle: $('#create-title'),
  createBtn: $('#create-btn'),
  createError: $('#create-error'),
  joinCode: $('#join-code'),
  joinBtn: $('#join-btn'),
  joinError: $('#join-error'),
  title: $('#list-title'),
  editTitle: $('#edit-title'),
  code: $('#list-code'),
  copy: $('#copy-link'),
  me: $('#me'),
  addForm: $('#add-form'),
  addName: $('#add-name'),
  addQty: $('#add-qty'),
  openList: $('#open-list'),
  openCount: $('#open-count'),
  openEmpty: $('#open-empty'),
  doneSection: $('#done-section'),
  doneList: $('#done-list'),
  doneCount: $('#done-count'),
  clearDone: $('#clear-done'),
  toast: $('#toast'),
};

let toastTimer = null;
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  els.toast.style.animation = 'none';
  void els.toast.offsetWidth;
  els.toast.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2600);
}

async function api(path, opts = {}) {
  const res = await fetch('/api' + path, {
    method: opts.method || 'GET',
    headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store',
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) throw new Error(data.error || 'Bir şeyler ters gitti.');
  return data;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fmtTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

/* ---------- Home ---------- */

function showError(node, msg) {
  node.textContent = msg;
  node.hidden = !msg;
}

async function createList() {
  showError(els.createError, '');
  els.createBtn.disabled = true;
  try {
    const list = await api('/lists', { method: 'POST', body: { title: els.createTitle.value } });
    location.search = '?liste=' + list.code;
  } catch (e) {
    showError(els.createError, e.message);
    els.createBtn.disabled = false;
  }
}

async function joinList() {
  showError(els.joinError, '');
  const code = els.joinCode.value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    showError(els.joinError, 'Kod 6 karakter olmalı. Örn. ABC123');
    els.joinCode.focus();
    return;
  }
  els.joinBtn.disabled = true;
  try {
    await api('/lists/' + code);
    location.search = '?liste=' + code;
  } catch (e) {
    showError(els.joinError, e.message);
    els.joinBtn.disabled = false;
  }
}

/* ---------- List view ---------- */

function itemRow(item) {
  const li = el('li', 'item' + (item.done ? ' is-done' : ''));

  const check = el('label', 'check');
  const cb = el('input');
  cb.type = 'checkbox';
  cb.checked = item.done;
  cb.setAttribute('aria-label', item.done ? item.name + ' maddesini geri al' : item.name + ' maddesini alındı olarak işaretle');
  cb.addEventListener('change', () => {
    mutate('/lists/' + state.code + '/items/' + item.id, { method: 'PATCH', body: { done: cb.checked } });
  });
  check.append(cb, el('span', 'check-mark'));

  const body = el('div', 'item-body');
  const line = el('div', 'item-line');
  line.append(el('span', 'item-name', item.name));
  if (item.qty) line.append(el('span', 'item-qty', item.qty));
  const meta = el('span', 'item-meta', (item.by ? item.by + ' ekledi · ' : '') + fmtTime(item.done && item.doneAt ? item.doneAt : item.createdAt));
  body.append(line, meta);

  const del = el('button', 'icon-btn', '×');
  del.type = 'button';
  del.title = 'Sil';
  del.setAttribute('aria-label', item.name + ' maddesini sil');
  del.addEventListener('click', () => {
    mutate('/lists/' + state.code + '/items/' + item.id, { method: 'DELETE' });
  });

  li.append(check, body, del);
  return li;
}

function render() {
  const l = state.list;
  if (!l) return;

  document.title = l.title + ' · Aile Listesi';
  els.title.textContent = l.title;
  els.code.textContent = l.code;

  const open = l.items.filter((i) => !i.done).sort((a, b) => a.createdAt - b.createdAt);
  const done = l.items.filter((i) => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));

  els.openCount.textContent = open.length;
  els.openEmpty.hidden = open.length > 0;
  els.openList.replaceChildren(...open.map(itemRow));

  els.doneCount.textContent = done.length;
  els.doneSection.hidden = done.length === 0;
  els.doneList.replaceChildren(...done.map(itemRow));
}

async function mutate(path, opts, after) {
  state.busy = true;
  try {
    const list = await api(path, opts);
    state.list = list;
    state.stamp = list.updatedAt;
    render();
    if (after) after();
  } catch (e) {
    toast(e.message);
  } finally {
    state.busy = false;
  }
}

async function poll() {
  if (!state.code || document.hidden || state.busy) return;
  try {
    const list = await api('/lists/' + state.code);
    if (list.updatedAt !== state.stamp) {
      state.list = list;
      state.stamp = list.updatedAt;
      render();
    }
  } catch { /* sunucu geçici olarak yanıt vermiyor; bir sonraki turda tekrar dene */ }
}

function bindListEvents() {
  els.me.value = localStorage.getItem('aile.ad') || '';
  els.me.addEventListener('input', () => localStorage.setItem('aile.ad', els.me.value.trim()));

  els.addForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = els.addName.value.trim();
    const by = els.me.value.trim();
    if (!name) { els.addName.focus(); return; }
    if (!by) {
      toast('Önce adını yaz.');
      els.me.focus();
      els.me.classList.add('need');
      setTimeout(() => els.me.classList.remove('need'), 1400);
      return;
    }
    await mutate(
      '/lists/' + state.code + '/items',
      { method: 'POST', body: { name, qty: els.addQty.value.trim(), by } },
      () => { els.addName.value = ''; els.addQty.value = ''; els.addName.focus(); }
    );
  });

  els.editTitle.addEventListener('click', async () => {
    const next = prompt('Listenin adı', state.list.title);
    if (next === null) return;
    const title = next.trim();
    if (!title) { toast('Liste adı boş olamaz.'); return; }
    if (title === state.list.title) return;
    await mutate('/lists/' + state.code, { method: 'PATCH', body: { title } });
  });

  els.copy.addEventListener('click', async () => {
    const link = location.origin + location.pathname + '?liste=' + state.code;
    try {
      await navigator.clipboard.writeText(link);
      toast('Bağlantı kopyalandı. Ailene gönder.');
    } catch {
      prompt('Bu bağlantıyı ailene gönder:', link);
    }
  });

  els.clearDone.addEventListener('click', async () => {
    if (!confirm('Alınan tüm maddeler listeden silinsin mi?')) return;
    await mutate('/lists/' + state.code + '/clear-done', { method: 'POST' });
  });
}

async function start(code) {
  state.code = code;
  try {
    const list = await api('/lists/' + code);
    state.list = list;
    state.stamp = list.updatedAt;
  } catch {
    location.href = location.pathname;
    return;
  }
  els.home.hidden = true;
  els.listView.hidden = false;
  render();
  state.timer = setInterval(poll, 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
}

/* ---------- Boot ---------- */

els.createBtn.addEventListener('click', createList);
els.createTitle.addEventListener('keydown', (e) => { if (e.key === 'Enter') createList(); });
els.joinBtn.addEventListener('click', joinList);
els.joinCode.addEventListener('keydown', (e) => { if (e.key === 'Enter') joinList(); });
els.joinCode.addEventListener('input', () => { els.joinCode.value = els.joinCode.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });

const initialCode = (new URLSearchParams(location.search).get('liste') || '').trim().toUpperCase();
if (/^[A-Z0-9]{6}$/.test(initialCode)) {
  bindListEvents();
  start(initialCode);
} else {
  els.home.hidden = false;
}
