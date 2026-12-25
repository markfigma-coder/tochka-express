(() => {
'use strict';

/* ================= Окружение ================= */
const tg = window.Telegram && window.Telegram.WebApp;
const inTG = !!(tg && tg.initData);
const $app = document.getElementById('app');
const $tabbar = document.getElementById('tabbar');
const $toast = document.getElementById('toast');

if (tg) {
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor && tg.setHeaderColor('#0d0f12');
    tg.setBackgroundColor && tg.setBackgroundColor('#0d0f12');
    tg.setBottomBarColor && tg.setBottomBarColor('#0d0f12');
    tg.disableVerticalSwipes && tg.disableVerticalSwipes();
  } catch (e) {}
}
if (inTG) document.body.classList.add('in-tg');

const haptic = {
  tap: () => { try { tg.HapticFeedback.impactOccurred('light'); } catch (e) {} },
  soft: () => { try { tg.HapticFeedback.selectionChanged(); } catch (e) {} },
  ok: () => { try { tg.HapticFeedback.notificationOccurred('success'); } catch (e) {} },
  err: () => { try { tg.HapticFeedback.notificationOccurred('error'); } catch (e) {} },
};

/* ================= Утилиты ================= */
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rub = (n) => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: 0 }).replace(/,/g, ' ') + ' ₽';
const fmtDate = (ts) => new Date(ts * 1000).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const fmtShort = (ts) => new Date(ts * 1000).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
const initials = (u) => ((u.first_name || '?')[0] + ((u.last_name || '')[0] || '')).toUpperCase();
const KIND = { lesson: 'Урок', material: 'Материал', stream: 'Эфир' };
const TIER = { free: 'Бесплатно', vip: 'Эконом', premium: 'Бизнес' };
const EARLY = Date.now() < Date.parse('2027-01-04T00:00:00+03:00');
const PRICE = { vip: EARLY ? 5900 : 6900, premium: EARLY ? 14900 : 19900, vipLate: 6900, premiumLate: 19900 };
const fmtOpens = (ts) => new Date(ts * 1000).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' });

let toastTimer;
function toast(msg) {
  $toast.textContent = msg;
  $toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.classList.remove('show'), 2600);
}

function confirmBox(text) {
  return new Promise((res) => {
    if (inTG && tg.showConfirm && tg.isVersionAtLeast && tg.isVersionAtLeast('6.2')) tg.showConfirm(text, (ok) => res(!!ok));
    else res(window.confirm(text));
  });
}

function openExternal(url) {
  if (inTG && tg.openLink) tg.openLink(url);
  else window.open(url, '_blank', 'noopener');
}
function openTgLink(url) {
  if (inTG && tg.openTelegramLink) tg.openTelegramLink(url);
  else window.open(url, '_blank', 'noopener');
}

async function api(route, body) {
  const res = await fetch('api/index.php?r=' + encodeURIComponent(route) + (body && body._q ? '&' + body._q : ''), {
    method: body && !body._q ? 'POST' : 'GET',
    headers: { 'X-Init-Data': (tg && tg.initData) || '', 'Content-Type': 'application/json' },
    body: body && !body._q ? JSON.stringify(body) : undefined,
  });
  let data;
  try { data = await res.json(); } catch (e) { throw new Error('Сервер не ответил'); }
  if (!data.ok) throw new Error(ERR[data.error] || data.error || 'Ошибка');
  return data;
}
const ERR = {
  unauthorized: 'Открой приложение из бота в Telegram',
  no_seats: 'Места в потоке закончились',
  payments_off: 'Оплата подключается — напиши Марку в бот',
  already_premium: 'У тебя уже билет «Бизнес»',
  empty_segment: 'В этом сегменте пока никого',
  title_required: 'Нужно название',
  text_required: 'Напиши текст рассылки',
  bad_video_url: 'Ссылка на видео должна начинаться с https://',
  bad_button_url: 'Ссылка кнопки должна начинаться с https://',
  bad_blocks: 'Блоки: нужен JSON-массив',
  not_enough_coins: 'Не хватает монет',
  already_claimed: 'Приз дня уже получен — приходи завтра',
  bad_work_url: 'Нужна ссылка на работу: https://…',
  review_pending: 'Предыдущая заявка ещё в работе',
  bad_amount: 'Неверное количество',
};

/* ================= Иконки ================= */
const I = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ic = {
  home: I('<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>'),
  course: I('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>'),
  plans: I('<path d="M4.5 8.5A2.5 2.5 0 0 1 7 6h10a2.5 2.5 0 0 1 2.5 2.5v1a2 2 0 0 0 0 5v1A2.5 2.5 0 0 1 17 18H7a2.5 2.5 0 0 1-2.5-2.5v-1a2 2 0 0 0 0-5z"/><path d="M14 6.5v11" stroke-dasharray="1.6 2.2"/>'),
  me: I('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.3-3.2 4-4.8 7-4.8s5.7 1.6 7 4.8"/>'),
  admin: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>', 20),
  back: I('<path d="M15 6l-6 6 6 6"/>', 18),
  chev: I('<path d="M10 7l5 5-5 5"/>', 18),
  lock: I('<rect x="5.5" y="10.5" width="13" height="9" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', 18),
  check: I('<path d="M6 12.5l4 4 8-9"/>', 16),
  file: I('<path d="M13.5 4H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 4v4.5H18"/>', 20),
  play: I('<path d="M8 5.5v13l10-6.5z"/>', 14),
  plus: I('<path d="M12 5v14M5 12h14"/>', 18),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>', 18),
  msg: I('<path d="M5 18.5V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8z"/>', 20),
  gift: I('<rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M4 13h16M12 9v11M12 9c-1.5-3.5-5.5-3.5-5.5-1 0 1.4 2.5 1 5.5 1zM12 9c1.5-3.5 5.5-3.5 5.5-1 0 1.4-2.5 1-5.5 1z"/>'),
  coin: I('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2"/>', 16),
  share: I('<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>', 18),
  copy: I('<rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>', 18),
  key: I('<circle cx="8.5" cy="14.5" r="3.5"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>', 18),
};

/* ================= Markdown (безопасный минимум) ================= */
function inline(s) {
  return h(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])_([^_]+)_(?=[\s.,!?)]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" data-ext>$1</a>');
}
function md(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  let out = '', list = null, para = [];
  const flushP = () => { if (para.length) { out += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } };
  const flushL = () => { if (list) { out += `</${list}>`; list = null; } };
  for (const raw of lines) {
    const l = raw.trimEnd();
    let m;
    if (!l.trim()) { flushP(); flushL(); continue; }
    if ((m = l.match(/^(#{1,3})\s+(.*)/))) { flushP(); flushL(); const lv = Math.min(3, m[1].length + 1); out += `<h${lv}>${inline(m[2])}</h${lv}>`; continue; }
    if (/^---+$/.test(l)) { flushP(); flushL(); out += '<hr>'; continue; }
    if ((m = l.match(/^>\s?(.*)/))) { flushP(); flushL(); out += `<blockquote>${inline(m[1])}</blockquote>`; continue; }
    if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { flushP(); if (list !== 'ul') { flushL(); out += '<ul>'; list = 'ul'; } out += `<li>${inline(m[1])}</li>`; continue; }
    if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { flushP(); if (list !== 'ol') { flushL(); out += '<ol>'; list = 'ol'; } out += `<li>${inline(m[1])}</li>`; continue; }
    flushL(); para.push(l);
  }
  flushP(); flushL();
  return out;
}

/* ================= Видео ================= */
function videoEmbed(url) {
  if (!url) return '';
  let m, src = null;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/))) src = 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0';
  else if ((m = url.match(/rutube\.ru\/(?:video|play\/embed|shorts)\/([\w]+)/))) src = 'https://rutube.ru/play/embed/' + m[1];
  else if ((m = url.match(/(?:vk\.com|vkvideo\.ru)\/(?:video|clip)(-?\d+)_(\d+)/))) src = `https://vk.com/video_ext.php?oid=${m[1]}&id=${m[2]}&hd=2`;
  else if ((m = url.match(/kinescope\.io\/(?:embed\/)?([\w]+)/))) src = 'https://kinescope.io/embed/' + m[1];
  else if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) return `<div class="video"><video src="${h(url)}" controls playsinline preload="metadata"></video></div>`;
  if (src) return `<div class="video"><iframe src="${h(src)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  return `<a class="card file" href="${h(url)}" data-ext style="margin-bottom:24px"><span class="file-ic">${ic.play}</span><b>Смотреть видео</b>${ic.chev}</a>`;
}

/* ================= Состояние ================= */
const S = { me: null, lessons: [], secretLessons: [], days: [], tariffs: null, rewards: null, support: '', bot: '', stats: null };

async function loadMe() {
  const d = await api('me');
  const prevTier = S.me && S.me.tier;
  S.me = d.user; S.lessons = d.lessons.filter((l) => !l.secret_id); S.secretLessons = d.lessons.filter((l) => l.secret_id);
  S.rewards = d.rewards; S.days = d.days || []; S.tariffs = d.tariffs; S.support = d.support; S.bot = d.bot;
  return prevTier && prevTier !== d.user.tier;
}

const available = () => S.lessons.filter((l) => !l.locked);
const progressPct = () => {
  const av = S.lessons.filter((l) => l.kind === 'lesson' && !l.locked);
  if (!av.length) return 0;
  return Math.round((av.filter((l) => l.done).length / av.length) * 100);
};
const nextLesson = () => S.lessons.find((l) => l.kind === 'lesson' && !l.locked && !l.done) || null;

/** Группы для списка курса: по дням интенсива, а уроки без дня — по модулю. */
function groups(list) {
  const map = new Map();
  for (const l of list) {
    const key = l.day ? 'd' + l.day : 'm' + (l.module || '');
    if (!map.has(key)) {
      const d = l.day ? S.days.find((x) => +x.day === l.day) : null;
      map.set(key, { label: l.day ? `Вечер ${l.day}${d ? ' · ' + d.title : ''}` : (l.module || 'Курс'), day: l.day, title: d ? d.title : (l.module || 'Курс'), goal: d ? d.goal : '', items: [] });
    }
    map.get(key).items.push(l);
  }
  return [...map.values()];
}
const lessonPlace = (l) => (l.day ? 'Вечер ' + l.day : l.module || 'Курс');

function modules(list) {
  const map = new Map();
  for (const l of list) {
    const k = l.module || 'Без модуля';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(l);
  }
  return [...map.entries()];
}

/* ================= Таббар ================= */
function renderTabbar(active) {
  if (!S.me) { $tabbar.hidden = true; return; }
  const tabs = [['home', 'Главная', '#/'], ['course', 'Курс', '#/course'], ['gift', 'Бонусы', '#/rewards'], ['plans', 'Тарифы', '#/tariffs'], ['me', 'Профиль', '#/profile']];
  $tabbar.hidden = false;
  $tabbar.innerHTML = `<div class="tabbar-in"><span class="tab-pill"></span>${tabs.map(([k, t, href]) => `<a class="tab ${k === active ? 'on' : ''}" href="${href}" data-tab="${k}">${ic[k]}<span>${t}</span>${(k === 'gift' && S.rewards && S.rewards.daily_available) ? '<i class="tab-dot"></i>' : ''}</a>`).join('')}</div>`;
  requestAnimationFrame(() => {
    const on = $tabbar.querySelector('.tab.on'), pill = $tabbar.querySelector('.tab-pill');
    if (!on || !pill) { pill && (pill.style.opacity = 0); return; }
    pill.style.left = on.offsetLeft + 'px';
    pill.style.width = on.offsetWidth + 'px';
  });
}

/* ================= Роутер ================= */
const routes = [];
const route = (re, fn, tab) => routes.push({ re, fn, tab });
let current = '';
let pollTimer = null;

async function go() {
  const hash = location.hash.replace(/^#/, '') || '/';
  current = hash;
  clearInterval(pollTimer);
  closeSheet();
  hideDock();
  for (const r of routes) {
    const m = hash.match(r.re);
    if (!m) continue;
    const root = ['/', '/course', '/rewards', '/tariffs', '/profile'].includes(hash);
    if (tg && tg.BackButton) root ? tg.BackButton.hide() : tg.BackButton.show();
    renderTabbar(r.tab);
    if (!r.tab) $tabbar.hidden = true;
    $app.classList.toggle('no-tabs', !r.tab);
    window.scrollTo(0, 0);
    try { await r.fn(...m.slice(1)); }
    catch (e) { $app.innerHTML = errorView(e.message); }
    bindExternal();
    return;
  }
  location.hash = '#/';
}
function errorView(msg) {
  return `<div class="empty in" style="margin-top:20vh"><i></i><p>${h(msg)}</p><button class="btn ghost sm mt16" onclick="location.reload()">Обновить</button></div>`;
}
function bindExternal() {
  $app.querySelectorAll('a[data-ext]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const url = a.getAttribute('href');
    /^https:\/\/t\.me\//.test(url) ? openTgLink(url) : openExternal(url);
  }));
}
if (tg && tg.BackButton) tg.BackButton.onClick(() => { haptic.tap(); history.length > 1 ? history.back() : (location.hash = '#/'); });
window.addEventListener('hashchange', go);
document.addEventListener('click', (e) => { if (e.target.closest('a.tab, .item, .continue, .row, .user, .seg button, .pick button')) haptic.soft(); });

const backLink = (href, text) => `<a class="back" href="${href}">${ic.back}${h(text)}</a>`;

/* ================= Нижняя панель ================= */
let $dock = null;
function dock(html) {
  hideDock();
  $dock = document.createElement('div');
  $dock.className = 'dock';
  $dock.innerHTML = `<div class="dock-in">${html}</div>`;
  document.body.appendChild($dock);
  return $dock;
}
function hideDock() { if ($dock) { $dock.remove(); $dock = null; } }

/* ================= Шторка ================= */
let $sheet = null, $sheetBg = null;
function sheet(html) {
  closeSheet();
  $sheetBg = document.createElement('div'); $sheetBg.className = 'sheet-bg';
  $sheet = document.createElement('div'); $sheet.className = 'sheet';
  $sheet.innerHTML = '<div class="sheet-grip"></div>' + html;
  document.body.append($sheetBg, $sheet);
  $sheetBg.onclick = closeSheet;
  requestAnimationFrame(() => { $sheetBg.classList.add('show'); $sheet.classList.add('show'); });
  return $sheet;
}
function closeSheet() {
  if (!$sheet) return;
  const a = $sheet, b = $sheetBg; $sheet = $sheetBg = null;
  a.classList.remove('show'); b.classList.remove('show');
  setTimeout(() => { a.remove(); b.remove(); }, 350);
}


/* ================= Блоки урока интенсива ================= */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
};

const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function checkRow(key, text, cls = '') {
  const on = store.get(key) === '1';
  return `<button class="check ${cls} ${on ? 'on' : ''}" data-check="${h(key)}"><i>${ic.check}</i><span>${inline(text)}</span></button>`;
}

function renderBlocks(blocks, lid) {
  return blocks.map((b, bi) => {
    const k = `tr:${lid}:${bi}`;
    const ri = renderInteractive(b, bi, k);
    if (ri !== null) return ri;
    switch (b.type) {
      case 'text':
        return `<section class="blk prose">${b.title ? `<h2>${h(b.title)}</h2>` : ''}${md(b.body)}</section>`;
      case 'case':
        return `<section class="blk b-case"><span class="label">${h(b.title || 'Из моей практики')}</span><div class="prose">${md(b.body)}</div></section>`;
      case 'cards':
        return `<section class="blk">${b.title ? `<h2 class="blk-h">${h(b.title)}</h2>` : ''}
          <div class="b-cards">${(b.items || []).map((c, i) => `<div class="b-card"><span class="label num">${String(i + 1).padStart(2, '0')}</span>${c.title ? `<b>${h(c.title)}</b>` : ''}<p>${inline(c.body)}</p></div>`).join('')}</div></section>`;
      case 'tip':
        return `<section class="blk b-tip"><span class="label">Совет</span><p>${inline(b.body)}</p></section>`;
      case 'prompt':
        return `<section class="blk b-prompt">
          <div class="b-prompt-top"><span class="label">${h(b.label || 'Промпт для Claude')}</span><button class="btn sm ghost" data-copy="${bi}">Скопировать</button></div>
          ${b.title ? `<h3>${h(b.title)}</h3>` : ''}${b.note ? `<p class="muted">${inline(b.note)}</p>` : ''}
          <pre>${h(b.body)}</pre></section>`;
      case 'steps':
        return `<section class="blk">${b.title ? `<h2 class="blk-h">${h(b.title)}</h2>` : ''}
          <div class="list">${(b.items || []).map((t, i) => checkRow(`${k}:${i}`, t, 'num-' + (i + 1))).join('')}</div></section>`;
      case 'exercise':
        return `<section class="blk b-ex"><span class="label">Упражнение</span>${b.title ? `<h3>${h(capFirst(b.title.replace(/^Упражнение:\s*/i, '')))}</h3>` : ''}
          <p>${inline(b.task)}</p>
          ${(b.criteria || []).length ? `<span class="label b-ex-sub">Самопроверка</span><div class="b-ex-list">${b.criteria.map((t, i) => checkRow(`${k}:${i}`, t)).join('')}</div>` : ''}</section>`;
      case 'quiz': {
        return `<section class="blk b-quiz" data-quiz="${bi}"><span class="label">Проверь себя</span><h3>${h(b.question)}</h3>
          <div class="b-opts">${(b.options || []).map((o, i) => `<button class="b-opt" data-opt="${i}">${inline(o)}</button>`).join('')}</div>
          <p class="b-explain" hidden></p></section>`;
      }
      default:
        return b.body ? `<section class="blk prose">${md(b.body)}</section>` : '';
    }
  }).join('');
}

function bindBlocks(root, blocks, lid) {
  root.querySelectorAll('[data-check]').forEach((el) => el.onclick = () => {
    const on = !el.classList.contains('on');
    el.classList.toggle('on', on);
    store.set(el.dataset.check, on ? '1' : null);
    haptic.soft();
  });
  root.querySelectorAll('[data-copy]').forEach((el) => el.onclick = async () => {
    const text = blocks[+el.dataset.copy].body || '';
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove();
    }
    if (ok) { haptic.ok(); el.textContent = 'Скопировано'; setTimeout(() => (el.textContent = 'Скопировать'), 1800); }
    else toast('Не получилось скопировать — выдели текст вручную');
  });
  root.querySelectorAll('[data-quiz]').forEach((q) => {
    const bi = +q.dataset.quiz, b = blocks[bi], key = `tr:${lid}:${bi}`;
    const show = (pick, silent) => {
      q.querySelectorAll('.b-opt').forEach((o) => {
        const i = +o.dataset.opt;
        o.disabled = true;
        o.classList.toggle('right', i === b.correct);
        o.classList.toggle('wrong', i === pick && pick !== b.correct);
      });
      const ex = q.querySelector('.b-explain');
      ex.innerHTML = `<b>${pick === b.correct ? 'Верно.' : 'Не совсем.'}</b> ${inline(b.explain || '')}`;
      ex.hidden = false;
      if (!silent) pick === b.correct ? haptic.ok() : haptic.err();
    };
    const saved = store.get(key);
    if (saved !== null) show(+saved, true);
    q.querySelectorAll('.b-opt').forEach((o) => o.onclick = () => { store.set(key, o.dataset.opt); show(+o.dataset.opt, false); });
  });
  bindInteractive(root, blocks, lid);
}

/* ================= Персонажи курса ================= */
const CAST = {
  tosha: { name: 'Тоша', role: 'твой напарник' },
  karl: { name: 'Карл', role: 'арт-директор' },
  slop: { name: 'Слоп', role: 'нейрослоп' },
  valera: { name: 'Валера', role: 'заказчик' },
  tik: { name: 'Тик', role: 'таймер' },
};

function charSVG(who) {
  if (who === 'tosha') return toshaSVG(S.rewards ? levelOf(S.rewards.xp || 0).n : 1);
  if (who === 'karl') return `<svg class="ch" viewBox="0 0 100 100" aria-hidden="true"><defs>
    <radialGradient id="kB" cx="36%" cy="28%" r="78%"><stop offset="0" stop-color="#6a7180"/><stop offset=".5" stop-color="#363b45"/><stop offset="1" stop-color="#1c1f25"/></radialGradient>
    <linearGradient id="kBk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c27a"/><stop offset="1" stop-color="#d98a3d"/></linearGradient></defs>
    <ellipse cx="50" cy="95" rx="22" ry="3" fill="#000" opacity=".45"/>
    <g class="ch-b">
      <path d="M47 21c1-9 8-12 13-10-4 2-5 6-3 10z" fill="#363b45"/>
      <path d="M50 20c19 0 31 17 31 37 0 21-13 35-31 35S19 78 19 57c0-20 12-37 31-37z" fill="url(#kB)"/>
      <path d="M20 58c-7 8-5 21 5 27 0-10 1-19-5-27zM80 58c7 8 5 21-5 27 0-10-1-19 5-27z" fill="#262a31"/>
      <ellipse cx="50" cy="76" rx="14" ry="11" fill="#fff" opacity=".06"/>
      <ellipse cx="39" cy="49" rx="8" ry="8.5" fill="#f4f1ea"/><ellipse cx="61" cy="49" rx="8" ry="8.5" fill="#f4f1ea"/>
      <g class="ch-pup"><circle cx="40.5" cy="48" r="3.6" fill="#15181c"/><circle cx="62.5" cy="48" r="3.6" fill="#15181c"/></g>
      <g fill="none" stroke="#e8e3d7" stroke-width="1.6"><circle cx="39" cy="49" r="11"/><circle cx="61" cy="49" r="11"/><path d="M48 46q2-2 4 0"/></g>
      <path d="M29 34l14 3M57 38l14-6" stroke="#e8e3d7" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M43 61h14l-7 11z" fill="url(#kBk)"/>
      <path d="M41 92v4M59 92v4" stroke="#d98a3d" stroke-width="3" stroke-linecap="round"/>
    </g></svg>`;
  if (who === 'slop') return `<svg class="ch" viewBox="0 0 100 100" aria-hidden="true"><defs>
    <linearGradient id="sB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6bd6"/><stop offset=".5" stop-color="#b44cff"/><stop offset="1" stop-color="#5b3cff"/></linearGradient></defs>
    <ellipse cx="50" cy="95" rx="26" ry="3" fill="#000" opacity=".45"/>
    <g class="ch-b">
      <path class="ch-ghost" d="M50 16c22 0 33 18 33 38 0 12 3 20 1 28-3 9-9 2-12 8s-8 3-11-1-7 6-12 1-8-3-12 1-10-3-10-12c0-7 3-14 3-25 0-20 10-38 30-38z" fill="#3cf2ff" opacity=".35" transform="translate(-2.5 0)"/>
      <path d="M50 16c22 0 33 18 33 38 0 12 3 20 1 28-3 9-9 2-12 8s-8 3-11-1-7 6-12 1-8-3-12 1-10-3-10-12c0-7 3-14 3-25 0-20 10-38 30-38z" fill="url(#sB)"/>
      <ellipse cx="38" cy="32" rx="9" ry="5" fill="#fff" opacity=".3" transform="rotate(-25 38 32)"/>
      <circle cx="36" cy="48" r="8" fill="#fff"/><circle cx="37" cy="49" r="3.8" fill="#1a0f2e"/>
      <circle cx="61" cy="44" r="5.5" fill="#fff"/><circle cx="62" cy="45" r="2.6" fill="#1a0f2e"/>
      <circle cx="70" cy="56" r="3.6" fill="#fff"/><circle cx="70.5" cy="56.5" r="1.7" fill="#1a0f2e"/>
      <path d="M35 66q15 10 30-2" fill="#1a0f2e"/><path d="M40 67l2 4 2-3 3 4 2-4 3 3 2-4" stroke="#fff" stroke-width="1.4" fill="none" stroke-linejoin="round"/>
      <text x="72" y="30" class="ch-spark">✦</text><text x="22" y="62" class="ch-spark s2">✦</text>
    </g></svg>`;
  if (who === 'valera') return `<svg class="ch" viewBox="0 0 100 100" aria-hidden="true"><defs>
    <radialGradient id="vB" cx="38%" cy="28%" r="78%"><stop offset="0" stop-color="#f1dfc4"/><stop offset=".55" stop-color="#d6b893"/><stop offset="1" stop-color="#a98760"/></radialGradient></defs>
    <ellipse cx="50" cy="95" rx="24" ry="3" fill="#000" opacity=".45"/>
    <g class="ch-b">
      <path d="M50 14c18 0 27 12 27 28 0 9 6 16 6 28 0 15-14 23-33 23S17 85 17 70c0-12 6-19 6-28 0-16 9-28 27-28z" fill="url(#vB)"/>
      <path d="M33 22c6-8 26-8 34 0-8-3-26-3-34 0z" fill="#5a4636"/>
      <path d="M32 38l12 3M68 38l-12 3" stroke="#4a3a2e" stroke-width="3" stroke-linecap="round"/>
      <circle cx="40" cy="47" r="3.4" fill="#1c1a18"/><circle cx="60" cy="47" r="3.4" fill="#1c1a18"/>
      <path d="M36 60c5-5 9-3 14-1 5-2 9-4 14 1-5 2-9 1-14 0-5 1-9 2-14 0z" fill="#4a3a2e"/>
      <path d="M44 66q6-3 12 0" stroke="#7a5a44" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M44 74h12l-3 5 4 14h-14l4-14z" fill="#33507f"/>
      <path d="M22 76c4 5 14 7 22 6M78 76c-4 5-14 7-22 6" stroke="#a98760" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g></svg>`;
  if (who === 'tik') return `<svg class="ch" viewBox="0 0 100 100" aria-hidden="true"><defs>
    <radialGradient id="tkB" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#ffd29b"/><stop offset=".5" stop-color="#f3a05a"/><stop offset="1" stop-color="#c86a30"/></radialGradient></defs>
    <ellipse cx="50" cy="95" rx="22" ry="3" fill="#000" opacity=".45"/>
    <g class="ch-b">
      <rect x="44" y="8" width="12" height="7" rx="2.5" fill="#c86a30"/><rect x="47" y="14" width="6" height="6" fill="#a95a28"/>
      <path d="M74 22l6-6M26 22l-6-6" stroke="#c86a30" stroke-width="4" stroke-linecap="round"/>
      <circle cx="50" cy="56" r="36" fill="url(#tkB)"/>
      <circle cx="50" cy="56" r="27" fill="#fbf6ec"/>
      <circle class="ch-arc" cx="50" cy="56" r="31.5" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-dasharray="40 160" stroke-linecap="round"/>
      <g fill="#d9cfbf">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<rect x="49.2" y="31" width="1.6" height="4" rx=".8" transform="rotate(${a} 50 56)"/>`).join('')}</g>
      <ellipse cx="41" cy="52" rx="3.4" ry="4.4" fill="#1d1a16"/><ellipse cx="59" cy="52" rx="3.4" ry="4.4" fill="#1d1a16"/>
      <circle cx="40" cy="50.5" r="1.2" fill="#fff"/><circle cx="58" cy="50.5" r="1.2" fill="#fff"/>
      <path d="M43 63q7 6 14 0" stroke="#1d1a16" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="34" cy="62" rx="4" ry="2.4" fill="#f2a39c" opacity=".6"/><ellipse cx="66" cy="62" rx="4" ry="2.4" fill="#f2a39c" opacity=".6"/>
    </g></svg>`;
  return '';
}

const castLabel = (who) => CAST[who] ? `${CAST[who].name} · ${CAST[who].role}` : '';
const av = (who, cls = '') => `<span class="ch-av who-${who} ${cls}">${charSVG(who)}</span>`;

/* Детерминированное перемешивание, чтобы порядок не прыгал между заходами */
function seededShuffle(arr, seed) {
  const a = arr.map((v, i) => [v, i]);
  let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.every(([, i], k) => i === k) && a.length > 1) a.push(a.shift());
  return a;
}
const jget = (k, d) => { try { return JSON.parse(store.get(k)) ?? d; } catch (e) { return d; } };
const jset = (k, v) => store.set(k, JSON.stringify(v));
const verdictOf = (list, ratio) => (list && list.length ? list[Math.min(list.length - 1, Math.floor(ratio * list.length - 1e-9))] : '');

function renderInteractive(b, bi, k) {
  const who = b.who || '';
  switch (b.type) {
    case 'say':
      return `<section class="blk b-say ${b.side === 'right' ? 'r' : ''}" data-mood="${h(b.mood || '')}">${av(who)}
        <div class="b-say-bub"><span class="label">${h(castLabel(who))}</span><p>${inline(b.text)}</p></div></section>`;
    case 'flip':
      return `<section class="blk">${b.title ? `<h2 class="blk-h">${h(b.title)}</h2>` : ''}<p class="b-hint">Нажми на карточку, чтобы перевернуть</p>
        <div class="b-flips">${(b.items || []).map((c, i) => `<button class="b-flip" data-int="flip" data-bi="${bi}" data-i="${i}"><span class="f-in">
          <span class="f-face front"><span class="label">${h(b.front || 'Миф')}</span><b>${inline(c.front)}</b></span>
          <span class="f-face back"><span class="label">${h(b.back || 'На деле')}</span><span>${inline(c.back)}</span></span></span></button>`).join('')}</div></section>`;
    case 'swipe':
      return `<section class="blk b-game b-swipe" data-int="swipe" data-bi="${bi}">
        <div class="g-head">${av(who, 'sm')}<div><span class="label">${h(castLabel(who))}</span><h3>${h(b.title || 'Норм или кринж?')}</h3></div><span class="g-count num"></span></div>
        <div class="g-body"></div></section>`;
    case 'boss':
      return `<section class="blk b-game b-boss" data-int="boss" data-bi="${bi}">
        <div class="boss-top">${av(who, 'lg')}<div class="boss-meta"><span class="label">Босс · ${h(CAST[who] ? CAST[who].name : '')}</span><h3>${h(b.title)}</h3>
        <div class="hp"><i></i></div></div></div><div class="g-body"></div></section>`;
    case 'chat':
      return `<section class="blk b-game b-chat" data-int="chat" data-bi="${bi}">
        <div class="g-head">${av(who, 'sm')}<div><span class="label">Переговоры · ${h(CAST[who] ? CAST[who].name : '')}</span><h3>${h(b.title)}</h3></div></div>
        <div class="trust"><span class="label">Доверие</span><div class="trust-bar"><i></i></div></div>
        <div class="chat-log"></div><div class="g-body"></div></section>`;
    case 'timer':
      return `<section class="blk b-game b-timer" data-int="timer" data-bi="${bi}">
        <div class="tm-stage">${av(who || 'tik', 'lg')}<div><span class="label">Спидран · ${b.minutes} мин</span><h3>${h(b.title)}</h3><p class="muted">${inline(b.task)}</p></div></div>
        <div class="tm-clock num">00:00</div><div class="tm-bar"><i></i></div><p class="tm-say muted"></p>
        <div class="tm-btns"><button class="btn acc" data-tm="go">Старт</button><button class="btn ghost" data-tm="done" hidden>Готово</button><button class="btn ghost sm" data-tm="reset" hidden>Сброс</button></div>
        <p class="tm-best label"></p>
        ${(b.criteria || []).length ? `<div class="list tm-list">${b.criteria.map((t, i) => checkRow(`${k}:c${i}`, t)).join('')}</div>` : ''}</section>`;
    case 'order':
      return `<section class="blk b-game b-order" data-int="order" data-bi="${bi}">
        <div class="g-head">${who ? av(who, 'sm') : ''}<div><span class="label">Собери по порядку</span><h3>${h(b.title)}</h3></div></div>
        <p class="b-hint">Нажимай пункты в правильной последовательности</p><div class="g-body"></div></section>`;
    case 'pick':
      return `<section class="blk b-game b-pick" data-int="pick" data-bi="${bi}">
        <div class="g-head">${who ? av(who, 'sm') : ''}<div><span class="label">${h(b.label || 'Охота')}</span><h3>${h(b.title)}</h3></div></div>
        ${b.prompt ? `<p class="b-hint">${inline(b.prompt)}</p>` : ''}<div class="g-body"></div></section>`;
  }
  return null;
}

const INT = {
  flip(el) {
    el.onclick = () => { el.classList.toggle('on'); haptic.soft(); };
  },

  swipe(el, b, key) {
    const body = el.querySelector('.g-body'), cnt = el.querySelector('.g-count');
    const labels = b.labels || ['Кринж', 'Норм'];
    let st = jget(key, { i: 0, score: 0, pick: null });
    const save = () => jset(key, st);
    const paint = () => {
      const n = b.items.length;
      if (st.i >= n) {
        cnt.textContent = '';
        body.innerHTML = `<div class="g-end"><b class="num">${st.score} / ${n}</b><p>${inline(verdictOf(b.verdicts, st.score / n))}</p><button class="btn ghost sm" data-again>Ещё раз</button></div>`;
        body.querySelector('[data-again]').onclick = () => { st = { i: 0, score: 0, pick: null }; save(); paint(); };
        return;
      }
      const it = b.items[st.i];
      cnt.textContent = `${st.i + 1}/${n}`;
      const answered = st.pick !== null;
      const right = answered && st.pick === it.answer;
      body.innerHTML = `<div class="sw-card ${answered ? (right ? 'ok' : 'bad') : ''}">
          ${it.tag ? `<span class="label">${h(it.tag)}</span>` : ''}<p class="sw-t">${inline(it.text)}</p>
          ${answered ? `<p class="sw-why"><b>${right ? 'Карл кивает.' : 'Карл поправляет очки.'}</b> ${inline(it.why || '')}</p>` : ''}
        </div>
        <div class="sw-btns">${answered ? `<button class="btn acc" data-next>Дальше</button>` : `<button class="btn ghost" data-pick="0">← ${h(labels[0])}</button><button class="btn ghost" data-pick="1">${h(labels[1])} →</button>`}</div>`;
      const card = body.querySelector('.sw-card');
      const decide = (p) => { st.pick = p; if (p === it.answer) { st.score++; haptic.ok(); } else haptic.err(); save(); paint(); };
      body.querySelectorAll('[data-pick]').forEach((x) => x.onclick = () => decide(+x.dataset.pick));
      const nx = body.querySelector('[data-next]');
      if (nx) nx.onclick = () => { st.i++; st.pick = null; save(); paint(); };
      if (!answered) {
        let x0 = null, dx = 0;
        card.onpointerdown = (e) => { x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; };
        card.onpointermove = (e) => { if (x0 === null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; card.dataset.lean = dx > 30 ? 'r' : dx < -30 ? 'l' : ''; };
        card.onpointerup = card.onpointercancel = () => {
          if (x0 === null) return; x0 = null; card.style.transition = ''; card.style.transform = ''; card.dataset.lean = '';
          if (Math.abs(dx) > 80) decide(dx > 0 ? 1 : 0);
        };
      }
    };
    paint();
  },

  boss(el, b, key) {
    const body = el.querySelector('.g-body'), avEl = el.querySelector('.ch-av');
    const n = b.rounds.length;
    const fresh = () => ({ r: 0, hits: 0, pick: null, end: false });
    let st = jget(key, fresh());
    if (st.lives !== undefined) st = fresh();
    const save = () => jset(key, st);
    const hit = (cls) => { avEl.classList.remove('hit', 'laugh'); void avEl.offsetWidth; avEl.classList.add(cls); };
    const paint = () => {
      el.querySelector('.hp i').style.width = ((n - st.hits) / n * 100) + '%';
      el.classList.toggle('won', st.end && st.hits === n);
      if (st.end) {
        const all = st.hits === n;
        body.innerHTML = `<div class="g-end"><b class="num">${st.hits} / ${n}</b><p>${inline(all ? b.win : b.lose)}</p><button class="btn ghost sm" data-again>${all ? 'Сразиться снова' : 'Реванш'}</button></div>`;
        body.querySelector('[data-again]').onclick = () => { st = fresh(); save(); paint(); };
        return;
      }
      const rd = b.rounds[st.r];
      const answered = st.pick !== null;
      body.innerHTML = `<span class="label num">Удар ${st.r + 1} из ${n}</span><p class="boss-q">${inline(rd.q)}</p>
        <div class="b-opts">${rd.options.map((o, i) => `<button class="b-opt ${answered ? (i === rd.correct ? 'right' : i === st.pick ? 'wrong' : '') : ''}" data-o="${i}" ${answered ? 'disabled' : ''}>${inline(o)}</button>`).join('')}</div>
        ${answered ? `<p class="b-explain"><b>${st.pick === rd.correct ? 'Удар!' : 'Мимо.'}</b> ${inline(rd.explain || '')}</p><button class="btn acc full" data-next>${st.r + 1 < n ? 'Дальше' : 'Итог'}</button>` : ''}`;
      body.querySelectorAll('[data-o]').forEach((o) => o.onclick = () => {
        st.pick = +o.dataset.o;
        if (st.pick === rd.correct) { st.hits++; hit('hit'); haptic.ok(); } else { hit('laugh'); haptic.soft(); }
        save(); paint();
      });
      const nx = body.querySelector('[data-next]');
      if (nx) nx.onclick = () => { st.pick = null; st.r++; if (st.r >= n) st.end = true; save(); paint(); };
    };
    paint();
  },

  chat(el, b, key) {
    const body = el.querySelector('.g-body'), log = el.querySelector('.chat-log'), who = b.who || 'valera';
    const max = b.rounds.length * 2;
    let st = jget(key, { r: 0, trust: 0, hist: [] });
    const save = () => jset(key, st);
    const msg = (side, t, last = true) => `<div class="msg ${side}">${side === 'l' ? (last ? av(who, 'xs') : '<span class="ch-av xs"></span>') : ''}<p>${inline(t)}</p></div>`;
    const paint = () => {
      el.querySelector('.trust-bar i').style.width = Math.max(4, st.trust / max * 100) + '%';
      const all = st.hist.concat(st.r < b.rounds.length ? [['l', b.rounds[st.r].line]] : []);
      log.innerHTML = all.map(([s, t], i) => msg(s, t, !(all[i + 1] && all[i + 1][0] === 'l' && s === 'l'))).join('');
      if (st.r >= b.rounds.length) {
        body.innerHTML = `<div class="g-end"><b class="num">Доверие ${Math.round(st.trust / max * 100)}%</b><p>${inline(verdictOf(b.verdicts, st.trust / max))}</p><button class="btn ghost sm" data-again>Начать заново</button></div>`;
        body.querySelector('[data-again]').onclick = () => { st = { r: 0, trust: 0, hist: [] }; save(); paint(); };
        return;
      }
      const rd = b.rounds[st.r];
      body.innerHTML = `<span class="label">Твой ответ</span><div class="b-opts">${rd.options.map((o, i) => `<button class="b-opt" data-o="${i}">${inline(o.text)}</button>`).join('')}</div>`;
      body.querySelectorAll('[data-o]').forEach((x) => x.onclick = () => {
        const o = rd.options[+x.dataset.o];
        st.hist.push(['l', rd.line], ['r', o.text], ['l', o.react]);
        st.trust += o.score; st.r++;
        o.score === 2 ? haptic.ok() : o.score === 0 ? haptic.err() : haptic.soft();
        save(); paint();
        log.lastElementChild && log.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    };
    paint();
  },

  timer(el, b, key) {
    const total = (b.minutes || 30) * 60;
    let st = jget(key, { start: 0, acc: 0, run: false, best: 0 });
    const save = () => jset(key, st);
    const clock = el.querySelector('.tm-clock'), bar = el.querySelector('.tm-bar i'), say = el.querySelector('.tm-say');
    const go = el.querySelector('[data-tm=go]'), done = el.querySelector('[data-tm=done]'), reset = el.querySelector('[data-tm=reset]'), best = el.querySelector('.tm-best');
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const spent = () => st.acc + (st.run ? (Date.now() - st.start) / 1000 : 0);
    const lines = b.lines || ['Поехали! Не полируй — собирай.', 'Половина позади. Главное уже должно быть на экране.', 'Последняя минута! Сохраняй как есть.', 'Время! Сдавай как есть — скорость тоже навык.'];
    let tmr;
    const tick = () => {
      if (!el.isConnected) return clearInterval(tmr);
      const s = spent(), left = Math.max(0, total - s);
      clock.textContent = fmt(st.run || s ? left : total);
      clock.classList.toggle('over', s >= total);
      bar.style.width = Math.min(100, s / total * 100) + '%';
      say.textContent = !st.run && !s ? '' : s >= total ? lines[3] : left <= 60 ? lines[2] : s >= total / 2 ? lines[1] : lines[0];
      go.textContent = st.run ? 'Пауза' : s ? 'Продолжить' : 'Старт';
      done.hidden = !s; reset.hidden = !s || st.run;
      best.textContent = st.best ? `Лучшее время: ${fmt(st.best)}` : '';
      el.querySelector('.ch-av').classList.toggle('run', st.run);
    };
    go.onclick = () => { if (st.run) { st.acc = spent(); st.run = false; } else { st.start = Date.now(); st.run = true; } haptic.soft(); save(); tick(); };
    done.onclick = () => {
      const s = Math.round(spent());
      st.best = st.best ? Math.min(st.best, s) : s; st.run = false; st.acc = 0; st.start = 0; save(); tick();
      say.textContent = s <= total ? `${fmt(s)} — уложился! Тик доволен. Отметь чек-лист ниже.` : `${fmt(s)}. Дольше плана, но готово — это главное. В следующий раз режь лишнее.`;
      haptic.ok();
    };
    reset.onclick = () => { st.acc = 0; st.start = 0; st.run = false; save(); tick(); };
    tick(); tmr = setInterval(tick, 500);
  },

  order(el, b, key) {
    const body = el.querySelector('.g-body');
    const sh = seededShuffle(b.items, key);
    let st = jget(key, { seq: [], checked: false });
    const save = () => jset(key, st);
    const paint = () => {
      const all = st.seq.length === b.items.length;
      const ok = st.checked && st.seq.every((v, i) => v === i);
      body.innerHTML = `<div class="ord">${sh.map(([t, i]) => {
        const pos = st.seq.indexOf(i);
        const cls = pos < 0 ? '' : st.checked ? (pos === i ? 'ok' : 'bad') : 'on';
        return `<button class="ord-i ${cls}" data-i="${i}" ${st.checked ? 'disabled' : ''}><span class="num">${pos < 0 ? '' : pos + 1}</span><b>${inline(t)}</b></button>`;
      }).join('')}</div>
      ${st.checked ? `<p class="b-explain"><b>${ok ? 'Идеально.' : 'Почти.'}</b> ${ok ? inline(b.explain || '') : 'Правильно: ' + b.items.map((t, i) => `${i + 1}) ${inline(t)}`).join(' ')}</p><button class="btn ghost sm" data-again>Ещё раз</button>`
        : `<div class="ord-btns"><button class="btn ghost sm" data-reset ${st.seq.length ? '' : 'disabled'}>Сбросить</button><button class="btn acc sm" data-check ${all ? '' : 'disabled'}>Проверить</button></div>`}`;
      body.querySelectorAll('.ord-i').forEach((x) => x.onclick = () => {
        const i = +x.dataset.i, p = st.seq.indexOf(i);
        if (p >= 0) st.seq.splice(p); else st.seq.push(i);
        haptic.soft(); save(); paint();
      });
      const r = body.querySelector('[data-reset]'); if (r) r.onclick = () => { st.seq = []; save(); paint(); };
      const c = body.querySelector('[data-check]'); if (c) c.onclick = () => { st.checked = true; save(); paint(); st.seq.every((v, i) => v === i) ? haptic.ok() : haptic.err(); };
      const a = body.querySelector('[data-again]'); if (a) a.onclick = () => { st = { seq: [], checked: false }; save(); paint(); };
    };
    paint();
  },

  pick(el, b, key) {
    const body = el.querySelector('.g-body');
    let st = jget(key, { sel: [], checked: false });
    const save = () => jset(key, st);
    const paint = () => {
      const bad = b.items.filter((x) => x.bad).length;
      const hits = st.sel.filter((i) => b.items[i].bad).length, wrong = st.sel.length - hits;
      body.innerHTML = `<div class="pk">${b.items.map((it, i) => {
        const on = st.sel.includes(i);
        const cls = st.checked ? (it.bad && on ? 'hit' : it.bad ? 'miss' : on ? 'false' : 'calm') : on ? 'on' : '';
        return `<button class="pk-i ${cls}" data-i="${i}" ${st.checked ? 'disabled' : ''}><i></i><span>${inline(it.text)}${st.checked && it.why ? `<small>${inline(it.why)}</small>` : ''}</span></button>`;
      }).join('')}</div>
      ${st.checked ? `<p class="b-explain"><b class="num">Найдено ${hits} из ${bad}${wrong ? ', ложных ' + wrong : ''}.</b> ${inline(b.explain || '')}</p><button class="btn ghost sm" data-again>Ещё раз</button>`
        : `<button class="btn acc full" data-check ${st.sel.length ? '' : 'disabled'}>Проверить</button>`}`;
      body.querySelectorAll('.pk-i').forEach((x) => x.onclick = () => {
        const i = +x.dataset.i; st.sel = st.sel.includes(i) ? st.sel.filter((v) => v !== i) : [...st.sel, i]; haptic.soft(); save(); paint();
      });
      const c = body.querySelector('[data-check]'); if (c) c.onclick = () => { st.checked = true; save(); paint(); (hits === bad && !wrong) ? haptic.ok() : haptic.err(); };
      const a = body.querySelector('[data-again]'); if (a) a.onclick = () => { st = { sel: [], checked: false }; save(); paint(); };
    };
    paint();
  },
};

function bindInteractive(root, blocks, lid) {
  root.querySelectorAll('[data-int]').forEach((el) => {
    const bi = +el.dataset.bi, t = el.dataset.int;
    if (INT[t]) INT[t](el, blocks[bi], `tr:${lid}:${bi}:${t}`);
  });
}


/* ================= Тоша — персонаж ученика ================= */
const LEVELS = [
  { n: 1, name: 'Точка', xp: 0 },
  { n: 2, name: 'Росток', xp: 60 },
  { n: 3, name: 'Побег', xp: 180 },
  { n: 4, name: 'Деревце', xp: 400 },
  { n: 5, name: 'Сад', xp: 800 },
];
function levelOf(xp) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xp) cur = l;
  const next = LEVELS[cur.n] || null;
  const pct = next ? Math.min(1, (xp - cur.xp) / (next.xp - cur.xp)) : 1;
  return { ...cur, next, pct };
}

/** Росток на макушке растёт с уровнем. */
function sprout(lv) {
  if (lv < 2) return '<ellipse cx="80" cy="47" rx="5" ry="3.2" fill="url(#tLeaf)"/>';
  const stemH = [0, 0, 12, 18, 24, 26][lv];
  const top = 50 - stemH;
  const leaf = (x, y, r, flip) => `<path d="M${x} ${y} c ${flip ? -12 : 12} -3 ${flip ? -16 : 16} -12 ${flip ? -14 : 14} -18 c ${flip ? 8 : -8} 0 ${flip ? 13 : -13} 7 ${flip ? 14 : -14} 18z" fill="url(#tLeaf)" transform="rotate(${r} ${x} ${y})"/>`;
  let g = `<path d="M80 50 C80 ${50 - stemH * .4} ${81 + (lv > 3 ? 2 : 0)} ${top + 4} 80 ${top}" stroke="#5e9e74" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  g += leaf(80, top + 2, -8, false);
  if (lv >= 3) g += leaf(80, top + 8, 10, true);
  if (lv >= 4) g += leaf(80.5, top + 14, -4, false).replace('rotate(-4', 'rotate(18');
  if (lv >= 5) g += `<g transform="translate(80 ${top - 2})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="3.4" ry="5.2" cy="-5" fill="#f1ebdf" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#e9c27d"/></g>`;
  return `<g class="t-sprout">${g}</g>`;
}

function toshaSVG(lv) {
  const sc = [0, .82, .88, .94, 1, 1][lv];
  return `<svg class="tosha" viewBox="0 0 160 160" aria-hidden="true">
  <defs>
    <radialGradient id="tBody" cx="38%" cy="30%" r="75%">
      <stop offset="0" stop-color="#e3f7e9"/><stop offset=".38" stop-color="#ace0bd"/><stop offset=".78" stop-color="#7cc097"/><stop offset="1" stop-color="#5e9e77"/>
    </radialGradient>
    <radialGradient id="tShade" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#2c5c40" stop-opacity=".55"/><stop offset="1" stop-color="#2c5c40" stop-opacity="0"/></radialGradient>
    <linearGradient id="tLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe8c9"/><stop offset="1" stop-color="#6fae86"/></linearGradient>
    <radialGradient id="tEye" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e4e9e3"/></radialGradient>
    <filter id="tSoft"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <ellipse class="t-shadow" cx="80" cy="147" rx="36" ry="5.5" fill="#000" opacity=".45" filter="url(#tSoft)"/>
  <g class="t-body" style="--s:${sc}">
    <g class="t-breathe">
      <ellipse cx="62" cy="140" rx="11" ry="6" fill="#5e9e77"/><ellipse cx="98" cy="140" rx="11" ry="6" fill="#5e9e77"/>
      <path d="M80 48 C113 48 131 74 131 102 C131 128 109 143 80 143 C51 143 29 128 29 102 C29 74 47 48 80 48Z" fill="url(#tBody)"/>
      <path d="M80 48 C113 48 131 74 131 102 C131 128 109 143 80 143 C51 143 29 128 29 102 C29 74 47 48 80 48Z" fill="url(#tShade)"/>
      <ellipse cx="60" cy="68" rx="16" ry="9" fill="#fff" opacity=".32" filter="url(#tSoft)" transform="rotate(-24 60 68)"/>
      <ellipse class="t-arm l" cx="31" cy="108" rx="7" ry="10" fill="#86c6a0"/><ellipse class="t-arm r" cx="129" cy="108" rx="7" ry="10" fill="#86c6a0"/>
      ${sprout(lv)}
      <g class="t-face">
        <g class="t-eyes">
          <g class="t-eye" transform="translate(64 94)"><ellipse rx="9.5" ry="11" fill="url(#tEye)"/><g class="t-pupil"><circle r="5.6" fill="#17211c"/><circle cx="-1.8" cy="-2.2" r="1.8" fill="#fff"/></g></g>
          <g class="t-eye" transform="translate(96 94)"><ellipse rx="9.5" ry="11" fill="url(#tEye)"/><g class="t-pupil"><circle r="5.6" fill="#17211c"/><circle cx="-1.8" cy="-2.2" r="1.8" fill="#fff"/></g></g>
        </g>
        <g class="t-happy-eyes"><path d="M55 96 Q64 86 73 96" /><path d="M87 96 Q96 86 105 96"/></g>
        <g class="t-sleep-eyes"><path d="M56 96 Q64 102 72 96" /><path d="M88 96 Q96 102 104 96"/></g>
        <ellipse cx="52" cy="112" rx="7.5" ry="4.2" fill="#f2a39c" opacity=".5"/><ellipse cx="108" cy="112" rx="7.5" ry="4.2" fill="#f2a39c" opacity=".5"/>
        <path class="t-mouth smile" d="M71 113 Q80 123 89 113" />
        <g class="t-mouth open"><ellipse cx="80" cy="117" rx="6.5" ry="7.5" fill="#1e2a24"/><ellipse cx="80" cy="121.5" rx="4" ry="2.6" fill="#ef8f8a"/></g>
        <path class="t-mouth flat" d="M74 117 Q80 119 86 117" />
      </g>
    </g>
  </g>
  <g class="t-zz"><text x="30" y="58">z</text><text x="18" y="44">z</text></g>
</svg>`;
}

/** Подсказки Тоши по контексту — самое важное первым. */
function toshaTips(ctx) {
  const r = S.rewards, tips = [];
  if (ctx.levelUp) tips.push({ t: `Я вырос — теперь я ${ctx.lv.name}! Спасибо, что учишься.` });
  if (r && r.daily_available) tips.push({ t: 'Приз дня ждёт. Откроем? Там монеты или скидка.', a: ['Забрать', '#/rewards'] });
  if (ctx.blocked) tips.push({ t: `Вечер пройден! Следующие открываются с билетом${S.tariffs.coupon ? ' — у тебя скидка −' + S.tariffs.coupon.pct + '%' : ''}.`, a: ['Смотреть', '#/tariffs'] });
  if (r && r.streak > 1) tips.push({ t: `Серия ${r.streak} ${plural(r.streak, 'день', 'дня', 'дней')}! На 7-й день — 100 монет и −10%.` });
  if (ctx.lv.next) tips.push({ t: `До уровня «${ctx.lv.next.name}» — ${ctx.lv.next.xp - ctx.xp} опыта. Уроки дают больше всего.` });
  if (ctx.next) tips.push({ t: `Урок «${ctx.next.title}» даст мне +${20 + (S.rewards ? S.rewards.lesson_coins : 0)} опыта.${ctx.next.duration_min ? ' Это ' + ctx.next.duration_min + ' минут.' : ''}` });
  if (r) tips.push({ t: `Позови друга: ему −${r.ref.friend_pct}%, тебе −${r.ref.inviter_pct}% и ${r.ref.inviter_coins} монет.`, a: ['Пригласить', '#/rewards'] });
  tips.push({ t: 'Совет: один герой на кадр. Если не можешь назвать главное одним словом — упрощай.' });
  tips.push({ t: 'Застрял? Напиши Марку прямо в бот — он отвечает лично.' });
  return tips;
}

function toshaMood(ctx) {
  const r = S.rewards;
  if (ctx.levelUp) return 'proud';
  if (r && r.daily_available && r.streak === 0 && ctx.doneAny) return 'sleepy';
  if (r && r.daily_available) return 'excited';
  return 'happy';
}

function mountTosha(root, ctx) {
  const stage = root.querySelector('.buddy-stage');
  const bubble = root.querySelector('.buddy-bubble');
  const svg = stage.querySelector('svg');
  const tips = toshaTips(ctx);
  let i = 0, taps = 0, tapTimer;
  const setMood = (m) => { stage.dataset.mood = m; };
  let seq = 0;
  const say = (html) => {
    const my = ++seq;
    bubble.classList.remove('show');
    requestAnimationFrame(() => {
      if (my !== seq) return;
      bubble.innerHTML = html;
      requestAnimationFrame(() => my === seq && bubble.classList.add('show'));
    });
  };
  const showTip = (k) => {
    const tip = tips[k % tips.length];
    say(`<p>${h(tip.t)}</p>${tip.a ? `<a class="buddy-act" href="${tip.a[1]}">${h(tip.a[0])} ${ic.arrow}</a>` : ''}`);
  };
  setMood(toshaMood(ctx));
  showTip(0);

  // моргание
  let blinkT;
  const blink = () => {
    if (!document.body.contains(svg)) return;
    svg.classList.add('blink'); setTimeout(() => svg.classList.remove('blink'), 140);
    blinkT = setTimeout(blink, 2200 + Math.random() * 3200);
  };
  blinkT = setTimeout(blink, 1600);

  // взгляд за пальцем/курсором
  const look = (e) => {
    if (!document.body.contains(svg)) { window.removeEventListener('pointermove', look); return; }
    const b = svg.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * .6);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
    svg.style.setProperty('--px', (dx / d * 3.2 * k).toFixed(2) + 'px');
    svg.style.setProperty('--py', (dy / d * 3 * k).toFixed(2) + 'px');
  };
  window.addEventListener('pointermove', look, { passive: true });

  stage.onclick = () => {
    haptic.tap();
    svg.classList.remove('boing'); void svg.getBoundingClientRect(); svg.classList.add('boing');
    taps++; clearTimeout(tapTimer); tapTimer = setTimeout(() => (taps = 0), 1200);
    if (taps >= 5) {
      taps = 0; setMood('excited'); haptic.ok();
      say('<p>Ай, щекотно! Лучше пройди урок — так я расту быстрее.</p>');
      setTimeout(() => setMood(toshaMood({ ...ctx, levelUp: false })), 2200);
      return;
    }
    if (stage.dataset.mood === 'sleepy') setMood('happy');
    i++; showTip(i);
  };
  if (ctx.levelUp) {
    stage.classList.add('lvlup'); haptic.ok();
    setTimeout(() => { stage.classList.remove('lvlup'); setMood(toshaMood({ ...ctx, levelUp: false })); }, 2600);
  }
}

function buddyBlock() {
  const r = S.rewards;
  const xp = r ? (r.xp || 0) : 0;
  const lv = levelOf(xp);
  const seen = +(store.get('tr:lvl') || 0);
  const levelUp = seen > 0 && lv.n > seen;
  if (lv.n !== seen) store.set('tr:lvl', String(lv.n));
  const html = `
    <section class="buddy in">
      <div class="buddy-stage" role="button" tabindex="0" aria-label="Тоша, твой персонаж. Нажми — он подскажет">${toshaSVG(lv.n)}<span class="buddy-lv num">${lv.n}</span></div>
      <div class="buddy-side">
        <div class="buddy-bubble"></div>
        <div class="buddy-meta"><span class="label">Тоша · ${lv.name}</span><span class="label num">${lv.next ? xp + '/' + lv.next.xp : 'макс.'}</span></div>
        <div class="buddy-bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div>
      </div>
    </section>`;
  return { html, ctx: { xp, lv, levelUp } };
}

/* ================= Экраны ученика ================= */

function itemRow(l, ix) {
  const meta = [l.day ? l.module : '', KIND[l.kind] !== 'Урок' ? KIND[l.kind] : '', l.duration_min ? l.duration_min + ' мин' : '', l.locked && !l.secret_id ? TIER[l.tier] : ''].filter(Boolean).join(' · ');
  return `<a class="item ${l.done ? 'done' : ''} ${l.locked ? 'locked' : ''}" href="#/lesson/${l.id}">
    <span class="item-ix num">${l.done ? ic.check : ix === null ? '•' : String(ix).padStart(2, '0')}</span>
    <span class="item-t"><b>${h(l.title)}</b>${meta ? `<span>${h(meta)}</span>` : ''}</span>
    <span class="item-end">${l.locked ? ic.lock : ic.chev}</span>
  </a>`;
}

/** Уроки программы: дни интенсива, а если их нет — все уроки. */
const programLessons = () => {
  const d = S.lessons.filter((l) => l.kind === 'lesson' && l.day);
  return d.length ? d : S.lessons.filter((l) => l.kind === 'lesson');
};

/** Состояние дней интенсива для пути на главной. */
function dayStates() {
  return S.days.map((d) => {
    const ls = S.lessons.filter((l) => l.day === +d.day);
    const done = ls.filter((l) => l.done).length;
    const locked = ls.length > 0 && ls.every((l) => l.locked);
    return { day: +d.day, title: d.title, goal: d.goal, total: ls.length, done, locked, complete: ls.length > 0 && done === ls.length };
  });
}

function journeyPath(days, current) {
  return `<div class="path" style="--n:${days.length}">${days.map((d) => {
    const cls = d.day === current ? 'n-cur' : d.complete ? 'n-done' : d.locked ? 'n-lock' : d.done ? 'n-part' : '';
    return `<a class="node ${cls}" href="#/course" aria-label="Вечер ${d.day}${d.complete ? ', пройден' : d.locked ? ', закрыт' : ''}"><i></i><span class="num">${d.day}</span></a>`;
  }).join('')}</div>`;
}

route(/^\/$/, async () => {
  const u = S.me, r = S.rewards;
  const lessonsAll = programLessons();
  const doneAll = lessonsAll.filter((l) => l.done).length;
  const next = nextLesson();
  const lockedDays = dayStates().filter((d) => d.locked).length;
  const days = dayStates();
  const firstLockedDay = days.find((d) => d.locked);
  const current = next ? next.day : (firstLockedDay ? firstLockedDay.day : (days.length ? days[days.length - 1].day : 0));
  const cd = days.find((d) => d.day === current);
  const blocked = !next && firstLockedDay; // всё доступное пройдено, дальше VIP
  const firstName = (u.first_name || '').split(' ')[0];

  let hero;
  if (days.length) {
    hero = `
      <section class="journey in" style="animation-delay:.06s">
        <div class="journey-top"><span class="label">Интенсив · ${days.length} ${plural(days.length, 'вечер', 'вечера', 'вечеров')}</span><span class="label num">${doneAll}/${lessonsAll.length}</span></div>
        ${journeyPath(days, current)}
        <div class="journey-day">
          <h1>${current ? 'Вечер ' + current : 'Вечер 0'}</h1>
          <p class="journey-title">${cd ? h(cd.title) : 'Настраиваем Claude'}</p>
          ${cd && cd.goal ? `<p class="journey-goal">${h(cd.goal)}</p>` : ''}
        </div>
        ${next ? `
        <a class="next" href="#/lesson/${next.id}">
          <span class="next-t"><span class="label">${S.lessons.some((l) => l.done) ? 'Дальше' : 'Начни отсюда'}${next.module && next.day ? ' · ' + h(next.module) : ''}</span><b>${h(next.title)}</b>${next.duration_min ? `<span class="num">${next.duration_min} мин</span>` : ''}</span>
          <span class="arrow">${ic.arrow}</span>
        </a>` : blocked && (u.tier !== 'free' || (S.lessons.find((l) => l.day === firstLockedDay.day) || {}).tier === 'free') ? `
        <div class="next"><span class="next-t"><span class="label">Вечер ${firstLockedDay.day - 1} пройден</span><b>Вечер ${firstLockedDay.day} откроется ${(() => { const x = S.lessons.find((l) => l.day === firstLockedDay.day && l.opens_at); return x ? fmtOpens(x.opens_at) : 'в свой день'; })()}</b><span>Бот напишет, когда начнём</span></span></div>` : blocked ? `
        <a class="next" href="#/tariffs">
          <span class="next-t"><span class="label">Вечер ${firstLockedDay.day - 1} пройден</span><b>Открыть вечера ${firstLockedDay.day}–7</b><span>Билет от ${rub(PRICE.vip)}${S.tariffs.coupon ? ' · твоя скидка −' + S.tariffs.coupon.pct + '%' : ''}</span></span>
          <span class="arrow">${ic.arrow}</span>
        </a>` : `<div class="next done"><span class="next-t"><span class="label">Готово</span><b>Все уроки пройдены</b><span>Новые материалы придут в бот</span></span></div>`}
      </section>`;
  } else {
    hero = next ? `<a class="continue in" href="#/lesson/${next.id}"><span class="label">Начать</span><h3>${h(next.title)}</h3><div class="continue-foot"><span></span><span class="arrow">${ic.arrow}</span></div></a>` : '<div class="empty card"><i></i>Уроки скоро появятся</div>';
  }

  const rows = [];
  if (r && r.daily_available) rows.push(`<a class="row-x" href="#/rewards"><span class="row-ic acc"><span class="daily-mini-dot"></span></span><span class="row-t"><b>Приз дня ждёт</b><span>Монеты или скидка${r.streak ? ' · серия ' + r.streak : ''}</span></span>${ic.chev}</a>`);
  if (u.tier === 'free' && !blocked) rows.push(`<a class="row-x" href="#/tariffs"><span class="row-ic">${ic.plans}</span><span class="row-t"><b>Билет на интенсив</b><span>Все 7 вечеров и проверка каждого задания</span></span>${ic.chev}</a>`);
  if (r) rows.push(`<a class="row-x" href="#/rewards"><span class="row-ic">${ic.gift}</span><span class="row-t"><b>Позови друга — −${r.ref.inviter_pct}%</b><span>Другу тоже скидка и ${r.ref.friend_coins} монет</span></span>${ic.chev}</a>`);

  const buddy = buddyBlock();
  $app.innerHTML = `
    <header class="top in">
      <div class="brand"><i></i>${firstName ? 'Привет, ' + h(firstName) : 'Точка роста'}</div>
      <div class="top-r"><a href="#/rewards" class="coins-chip num" aria-label="Монеты">${ic.coin}${r ? r.coins : 0}</a>
      <a href="#/profile" class="ava">${u.photo_url ? `<img src="${h(u.photo_url)}" alt="">` : h(initials(u))}</a></div>
    </header>
    ${buddy.html}
    ${hero}
    ${rows.length ? `<div class="list in" style="animation-delay:.14s;margin-top:12px">${rows.join('')}</div>` : ''}
  `;
  mountTosha($app.querySelector('.buddy'), { ...buddy.ctx, next, blocked, doneAny: S.lessons.some((l) => l.done) });
  maybeOnboarding();
}, 'home');

function maybeOnboarding() {
  if (store.get('tr:onb') || !S.days.length) return;
  store.set('tr:onb', '1');
  const n = S.lessons.filter((l) => l.kind === 'lesson' && l.day).length;
  const freeDays = S.lessons.filter((l) => l.day && l.tier === 'free').length;
  const name = (S.me.first_name || '').split(' ')[0];
  setTimeout(() => {
    const sh = sheet(`<div class="prize onb">
        <div class="prize-orb"><b></b></div>
        <span class="label">Точка роста</span>
        <h2 class="onb-h">${name ? h(name) + ', привет' : 'Привет'}</h2>
        <p class="muted">Интенсив для дизайнеров, 3–9 января. За 7 вечеров с Claude собираешь услугу, цену, живой сайт с записью и 20 сообщений клиентам. Каждый вечер одно задание на твоём проекте, я проверяю.</p>
        <div class="onb-facts"><span><b class="num">7</b>вечеров</span><span><b class="num">${n}</b>${plural(n, 'задание', 'задания', 'заданий')}</span><span><b class="num">2</b>вечера бесплатно</span></div>
      </div>
      <button class="btn main full" id="onbGo">Начать</button>`);
    sh.querySelector('#onbGo').onclick = () => { haptic.ok(); closeSheet(); };
  }, 500);
}

let courseFilter = 'all';
/* ================= Превью курса для тех, у кого нет тарифа ================= */
const isGuest = () => S.me && S.me.tier === 'free' && !S.me.is_admin;
const GAME_NAME = { swipe: 'Норм или кринж', boss: 'Битва с боссом', chat: 'Диалог-симулятор', timer: 'Спидран на время', order: 'Собери по порядку', pick: 'Охота', flip: 'Карточки' };
const vipPrice = () => { const v = S.tariffs && S.tariffs.vip; return v ? rub(v.final || v.amount) : ''; };

function coursePreview() {
  const prog = programLessons();
  const free = prog.filter((l) => !l.locked).length;
  const games = prog.reduce((a, l) => a + (l.games || 0), 0);
  const cast = ['tosha', 'karl', 'slop', 'valera', 'tik'];
  return `<section class="pv in">
    <div class="pv-glow"></div>
    <span class="label">Точка роста · вся программа</span>
    <h2 class="pv-h">От нуля до&nbsp;потока заказов</h2>
    <p class="pv-sub">7 вечеров, 3–9 января. Каждый вечер одно задание на твоём проекте и моя проверка. На выходе услуга, цена, сайт с записью и 20 сообщений клиентам.</p>
    <div class="pv-cast">${cast.map((w, i) => `<span class="pv-ch" style="--i:${i}">${av(w)}<b>${CAST[w].name}</b><small>${CAST[w].role}</small></span>`).join('')}</div>
    <div class="pv-stats"><span><b class="num">${prog.length}</b>модуль</span><span><b class="num">${games}</b>${plural(games, 'игра', 'игры', 'игр')}</span><span><b class="num">${free}</b>${plural(free, 'урок', 'урока', 'уроков')} бесплатно</span></div>
    <ol class="pv-stages">${S.days.map((d) => {
      const ls = prog.filter((l) => l.day === d.day), open = ls.some((l) => !l.locked);
      return `<li class="${open ? 'open' : ''}"><span class="num">${d.day}</span><div><b>${h(d.title)}</b><small>${h(d.goal || '')}</small></div><em>${open ? 'Открыт' : ic.lock}</em></li>`;
    }).join('')}</ol>
    <a class="btn main full" href="#/tariffs">Билет от ${rub(PRICE.vip)}</a>
    <p class="pv-note">${free ? `Первые ${free} ${plural(free, 'урок', 'урока', 'уроков')} — бесплатно. Начни прямо сейчас.` : 'Проверка заданий — с билетом.'}</p>
  </section>`;
}

function lessonPreview(l) {
  const p = l.preview || { games: [], tasks: [], prompts: 0 };
  const need = l.tier === 'premium' ? 'билете «Бизнес»' : 'билете';
  const cast = (l.cast || []).filter((w) => CAST[w]);
  return `<section class="lpv in" style="animation-delay:.08s">
    ${cast.length ? `<div class="lpv-cast">${cast.map((w) => av(w, 'sm')).join('')}<span>${cast.map((w) => CAST[w].name).join(', ')} ${cast.length > 1 ? 'ждут' : 'ждёт'} тебя в уроке</span></div>` : ''}
    <span class="label">Что внутри</span>
    <div class="lpv-list">
      ${p.games.map((g) => `<div class="lpv-i"><i>${g.who && CAST[g.who] ? av(g.who, 'xs') : ''}</i><div><b>${h(g.title || GAME_NAME[g.type] || '')}</b><small>${GAME_NAME[g.type] || ''}</small></div></div>`).join('')}
      ${p.tasks.map((t) => `<div class="lpv-i"><i class="lpv-ic">${ic.check}</i><div><b>${h(capFirst(t.replace(/^(Упражнение|Спринт|Челлендж)[:\s]*/i, '') || t))}</b><small>Практика</small></div></div>`).join('')}
      ${p.prompts ? `<div class="lpv-i"><i class="lpv-ic">✦</i><div><b>${p.prompts} ${plural(p.prompts, 'готовый промпт', 'готовых промпта', 'готовых промптов')} для Claude</b><small>Скопировать и работать</small></div></div>` : ''}
    </div>
    <div class="lpv-teaser" aria-hidden="true"><i></i><i></i><i></i><div class="lpv-lock">${ic.lock}<span>Откроется в ${need}</span></div></div>
  </section>`;
}

route(/^\/course$/, async () => {
  // Фильтры: по модулям, если их несколько; иначе по типу материала
  // Модули — в порядке первого урока каждого модуля внутри дня (дизайн → код → автоматизации → продажи)
  const firstPos = {};
  S.lessons.filter((l) => l.day && l.module).forEach((l) => { const k = l.module; const order = l.module === 'Дизайн' ? 0 : l.module === 'Разработка' ? 1 : l.module === 'Автоматизации' ? 2 : 3; firstPos[k] = firstPos[k] ?? order * 1000 + l.position; });
  const mods = Object.keys(firstPos).sort((a, b) => firstPos[a] - firstPos[b]);
  const byModule = mods.length > 1;
  const kinds = { lesson: 0, material: 0, stream: 0 };
  S.lessons.forEach((l) => kinds[l.kind]++);
  const filters = byModule
    ? [['all', 'Все', S.lessons.length], ...mods.map((m) => ['m:' + m, m, S.lessons.filter((l) => l.module === m).length])]
    : [['all', 'Все', S.lessons.length], ['k:lesson', 'Уроки', kinds.lesson], ['k:material', 'Материалы', kinds.material], ['k:stream', 'Эфиры', kinds.stream]].filter((f) => f[0] === 'all' || f[2]);
  if (!filters.some((f) => f[0] === courseFilter)) courseFilter = 'all';
  const list = S.lessons.filter((l) => courseFilter === 'all'
    || (courseFilter.startsWith('m:') && l.module === courseFilter.slice(2))
    || (courseFilter.startsWith('k:') && l.kind === courseFilter.slice(2)));
  const totalMin = S.lessons.reduce((a, l) => a + (l.duration_min || 0), 0);

  $app.innerHTML = `
    <div class="page-h in"><span class="label num">${programLessons().length} ${plural(programLessons().length, 'урок', 'урока', 'уроков')} · ${available().length} открыто${totalMin ? ' · ' + Math.round(totalMin / 60) + ' ч' : ''}</span><h1 style="margin-top:12px">Курс</h1></div>
    ${isGuest() ? coursePreview() : ''}
    ${filters.length > 2 ? `<div class="seg in">${filters.map(([k, t, n]) => `<button data-f="${h(k)}" class="${k === courseFilter ? 'on' : ''}">${h(t)}<em>${n}</em></button>`).join('')}</div>` : ''}
    <div class="in" style="animation-delay:.08s">
    ${list.length ? groups(list).map((g) => {
      const dn = g.items.filter((l) => l.done).length, lk = g.items.every((l) => l.locked);
      return `
      <div class="mod ${lk ? 'mod-lock' : ''}">
        <div class="mod-h2">
          <div><span class="label">${g.day ? 'Вечер ' + g.day : 'Вечер 0 · до старта'}</span><h3>${h(g.title)}</h3></div>
          <span class="mod-st num">${lk ? ic.lock : dn === g.items.length ? `<i class="ok">${ic.check}</i>` : dn + '/' + g.items.length}</span>
        </div>
        ${g.goal ? `<p class="mod-goal">${h(g.goal)}</p>` : ''}
        <div class="list">${g.items.map((l, i) => itemRow(l, i + 1)).join('')}</div>
      </div>`;
    }).join('') : '<div class="empty card"><i></i>Материалы скоро появятся</div>'}
    </div>`;
  $app.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { courseFilter = b.dataset.f; go(); });
}, 'course');

route(/^\/lesson\/(\d+)$/, async (id) => {
  $app.innerHTML = `<div class="skel" style="height:40px;width:60%;margin-bottom:20px"></div><div class="skel" style="aspect-ratio:16/9"></div>`;
  const { lesson: l } = await api('lesson', { _q: 'id=' + id });
  const pool = l.secret_id ? S.secretLessons.filter((x) => x.secret_id === l.secret_id) : S.lessons;
  const idx = pool.findIndex((x) => x.id === l.id);
  const after = pool.slice(idx + 1).find((x) => !x.locked);
  const backTo = l.secret_id ? '#/secret/' + l.secret_id : '#/course';
  const chips = [
    l.day && `<span class="chip">Вечер ${l.day}</span>`,
    l.module && `<span class="chip">${h(l.module)}</span>`,
    l.kind !== 'lesson' && `<span class="chip">${KIND[l.kind]}</span>`,
    l.duration_min && `<span class="chip num">${l.duration_min} мин</span>`,
    l.tier !== 'free' && `<span class="chip acc">${TIER[l.tier]}</span>`,
  ].filter(Boolean).join('');

  const resultCard = l.result ? `<div class="result in" style="animation-delay:.05s"><span class="label">${l.locked ? 'Что получишь' : 'Результат урока'}</span><p>${h(l.result)}</p></div>` : '';
  if (l.locked && l.secret_id) {
    location.replace('#/secret/' + l.secret_id);
    return;
  }
  if (l.locked && l.date_locked && (l.tier === 'free' || S.me.tier !== 'free')) {
    $app.innerHTML = `
      ${backLink(backTo, 'Курс')}
      <div class="lesson-h in"><div class="meta">${chips}</div><h1>${h(l.title)}</h1>${l.summary ? `<p>${h(l.summary)}</p>` : ''}</div>
      ${resultCard}
      <div class="result in"><span class="label">Откроется</span><p>${fmtOpens(l.opens_at)} по Москве. Бот напишет, когда вечер начнётся.</p></div>`;
    dock(`<a class="btn main" href="${backTo}">К программе</a>`);
    return;
  }
  if (l.locked) {
    $app.innerHTML = `
      ${backLink(backTo, l.secret_id ? 'Секретный курс' : 'Курс')}
      <div class="lesson-h in"><div class="meta">${chips}</div><h1>${h(l.title)}</h1>${l.summary ? `<p>${h(l.summary)}</p>` : ''}</div>
      ${resultCard}
      ${lessonPreview(l)}`;
    dock(`<a class="btn acc" href="#/tariffs">Открыть доступ · от ${rub(PRICE.vip)}</a>`);
    return;
  }

  $app.innerHTML = `
    ${backLink(backTo, l.secret_id ? 'Секретный курс' : 'Курс')}
    <div class="lesson-h in"><div class="meta">${chips}</div><h1>${h(l.title)}</h1>${l.summary ? `<p>${h(l.summary)}</p>` : ''}</div>
    ${resultCard}
    <div class="in" style="animation-delay:.08s">
      ${videoEmbed(l.video_url)}
      ${l.blocks && l.blocks.length ? `<div class="blocks">${renderBlocks(l.blocks, l.id)}</div>` : `<div class="prose">${md(l.body)}</div>`}
      ${l.attachments.length ? `<div class="files"><div class="section-h"><span class="label">Материалы · ${l.attachments.length}</span></div>
        <div class="list">${l.attachments.map((a) => `<a class="file" href="${h(a.url)}" data-ext><span class="file-ic">${ic.file}</span><b>${h(a.title)}</b>${ic.chev}</a>`).join('')}</div></div>` : ''}
    </div>`;

  if (l.blocks && l.blocks.length) bindBlocks($app, l.blocks, l.id);
  let done = l.done;
  const paint = () => {
    const d = dock(done
      ? `<button class="btn ghost" id="undo" aria-label="Снять отметку">${ic.check}</button>
         <a class="btn main" href="${after ? '#/lesson/' + after.id : backTo}">${after ? 'Следующий' : 'К курсу'} ${ic.arrow}</a>`
      : `<button class="btn acc" id="mark">Отметить пройденным</button>`);
    const mark = d.querySelector('#mark'), undo = d.querySelector('#undo');
    if (mark) mark.onclick = () => setDone(true);
    if (undo) undo.onclick = () => setDone(false);
  };
  const setDone = async (v) => {
    try {
      const r = await api('progress', { lesson_id: l.id, done: v });
      done = v;
      const ref = pool.find((x) => x.id === l.id); if (ref) ref.done = v;
      if (r.coins_earned && S.rewards) S.rewards.coins += r.coins_earned;
      if (S.rewards) S.rewards.xp = (S.rewards.xp || 0) + (v ? 20 + (r.coins_earned || 0) : -20);
      if (v) { haptic.ok(); toast(l.secret_id ? `Пройдено${r.coins_earned ? ' · +' + r.coins_earned + ' монет' : ''}` : `Точка выросла: ${progressPct()}%${r.coins_earned ? ' · +' + r.coins_earned + ' монет' : ''}`); } else haptic.tap();
      paint();
    } catch (e) { haptic.err(); toast(e.message); }
  };
  paint();
}, null);

function priceBlock(p, unit, withCoupon) {
  const disc = withCoupon && p.final < p.amount;
  return `<div class="price">${disc ? `<s class="num">${rub(p.amount).replace(' ₽', '')}</s>` : ''}<b class="num">${rub(disc ? p.final : p.amount).replace(' ₽', '')}</b><span>${unit}</span></div>`;
}

route(/^\/tariffs$/, async () => {
  const u = S.me, t = S.tariffs;
  const vipActive = u.tier === 'vip';
  const seats = t.premium.seats_left;
  const withCoupon = t.coupon && u.tier !== 'premium';
  const nLessons = programLessons().length;
  const nDays = S.days.length;
  $app.innerHTML = `
    <div class="page-h in"><span class="label">Тарифы</span><h1 style="margin-top:12px">${u.tier === 'free' ? 'Билет на интенсив' : 'Твой доступ'}</h1>
      <p>${u.tier === 'free' ? `7 вечеров, 3–9 января. Вечер 0 и первый вечер бесплатные.` : 'Доступ к интенсиву открыт.'}</p></div>
    ${withCoupon ? `<a class="coupon-bar in" href="#/rewards"><span class="coupon-pct num">−${t.coupon.pct}%</span><span>${couponName(t.coupon.source)}${t.coupon.expires_at ? ' · до ' + fmtDate(t.coupon.expires_at) : ''}<br><span class="muted">Применится при оплате автоматически</span></span></a>` : ''}

    <div class="in" style="animation-delay:.06s">
    <div class="plan light">
      <div class="plan-top"><div><span class="label">Билет · 3–9 января</span><h3 style="margin-top:10px">Эконом</h3></div>${u.tier === 'vip' ? '<span class="chip acc">У тебя</span>' : EARLY ? '<span class="chip num">−15% до 3 января</span>' : ''}</div>
      <div class="price">${EARLY ? `<s class="num">${rub(PRICE.vipLate).replace(' ₽', '')}</s>` : ''}<b class="num">${rub(PRICE.vip).replace(' ₽', '')}</b><span>₽</span></div>
      <ul class="feat"><li>7 вечеров, уроки остаются у тебя</li><li>Проверка каждого задания, письменно</li><li>Промпты, шаблоны КП, отклика, договора и акта</li><li>Лента заказов и чат участников, демо-день</li></ul>
      ${u.tier !== 'free' ? '<p class="plan-note">Доступ открыт</p>' : `<button class="btn main full" data-pay="vip">Купить Эконом за ${rub(PRICE.vip)}</button>`}
    </div>

    <div class="plan dark">
      <div class="plan-top"><div><span class="label">Билет · 15 мест</span><h3 style="margin-top:10px">Бизнес</h3></div>
        ${u.tier === 'premium' ? '<span class="chip acc">У тебя</span>' : seats !== null ? `<span class="chip ${seats ? 'warn' : ''} num">${seats ? 'Мест: ' + seats : 'Мест нет'}</span>` : ''}</div>
      <div class="price">${EARLY ? `<s class="num">${rub(PRICE.premiumLate).replace(' ₽', '')}</s>` : ''}<b class="num">${rub(PRICE.premium).replace(' ₽', '')}</b><span>₽</span></div>
      <ul class="feat"><li>Всё из Эконома</li><li>Видеоразбор каждой работы: что исправить и почему</li><li>30 минут вдвоём: твоя услуга, цена и кому писать первым</li></ul>
      ${u.tier === 'premium' ? '' : seats === 0 ? `<a class="btn ghost full" href="https://t.me/${h(S.support)}" data-ext>Написать мне</a>`
        : `<button class="btn ghost full" data-pay="premium">Купить Бизнес за ${rub(PRICE.premium)}</button>`}
    </div>

    ${u.tier === 'free' ? `<div class="row card plan-free"><div><b style="font-weight:500">Сейчас без билета</b><br><span>Вечер 0 и первый вечер</span></div><span class="chip">Бесплатно</span></div>` : ''}

    <p class="fine">Карта или СБП через Robokassa, чек на почту. Купил билет на сайте — пришли номер заказа боту, открою доступ. Вопросы — <a href="https://t.me/${h(S.support)}" data-ext>@${h(S.support)}</a>.</p>
    </div>`;

  $app.querySelectorAll('[data-pay]').forEach((b) => b.onclick = async () => {
    haptic.tap();
    b.disabled = true;
    try {
      const { url } = await api('pay', { product: b.dataset.pay });
      openExternal(url);
      toast('После оплаты пришли боту номер заказа — открою доступ');
    } catch (e) { haptic.err(); toast(e.message); }
    b.disabled = false;
  });
}, 'plans');

route(/^\/profile$/, async () => {
  const u = S.me, r = S.rewards;
  const ls = programLessons();
  const done = ls.filter((l) => l.done).length;
  $app.innerHTML = `
    <div class="me in">
      <div class="ava">${u.photo_url ? `<img src="${h(u.photo_url)}" alt="">` : h(initials(u))}</div>
      <div><h1>${h([u.first_name, u.last_name].filter(Boolean).join(' ') || 'Ученик')}</h1>
        <div class="mt8">${u.tier === 'free' ? '<span class="chip">Без билета</span>' : `<span class="chip acc">${TIER[u.tier]}</span>`}</div></div>
    </div>
    <div class="stats in" style="animation-delay:.04s">
      <a href="#/course"><span class="label">Уроки</span><b class="num">${done}<small>/${ls.length}</small></b></a>
      <a href="#/rewards"><span class="label">Монеты</span><b class="num">${r ? r.coins : 0}</b></a>
      <a href="#/rewards"><span class="label">Серия</span><b class="num">${r ? r.streak : 0}<small> ${plural(r ? r.streak : 0, 'день', 'дня', 'дней')}</small></b></a>
      <a href="#/rewards"><span class="label">Друзья</span><b class="num">${r ? r.ref.invited : 0}</b></a>
    </div>
    <div class="list in" style="animation-delay:.08s">
      <button class="row" id="sub"><div><b style="font-weight:500">Рассылки в боте</b><br><span>Новые уроки, эфиры, заказы</span></div><i class="switch ${u.subscribed ? 'on' : ''}"></i></button>
      <a class="row" href="#/tariffs"><b style="font-weight:500">Тарифы и оплата</b>${ic.chev}</a>
      <a class="row" href="https://t.me/${h(S.support)}" data-ext><b style="font-weight:500">Написать Марку</b><span>@${h(S.support)}</span></a>
      ${u.is_admin ? `<a class="row" href="#/admin"><b style="font-weight:500">Админка</b>${ic.chev}</a>` : ''}
    </div>
    <p class="fine in" style="animation-delay:.12s">Точка роста · курс Марка Симонова для дизайнеров</p>`;
  $app.querySelector('#sub').onclick = async (e) => {
    const sw = e.currentTarget.querySelector('.switch');
    const on = !S.me.subscribed;
    sw.classList.toggle('on', on);
    try { await api('subscribe', { on }); S.me.subscribed = on; toast(on ? 'Рассылки включены' : 'Рассылки выключены'); }
    catch (err) { sw.classList.toggle('on', !on); toast(err.message); }
  };
}, 'me');

/* ================= Админка ================= */

const adminNav = (on) => `<div class="seg">${[['', 'Обзор'], ['/lessons', 'Уроки'], ['/secrets', 'Секретные'], ['/reviews', 'Разборы'], ['/broadcast', 'Рассылки'], ['/users', 'Ученики']]
  .map(([p, t]) => `<button class="${on === p ? 'on' : ''}" onclick="location.hash='#/admin${p}'">${t}</button>`).join('')}</div>`;

function guardAdmin() { if (!S.me.is_admin) { location.hash = '#/'; return false; } return true; }

route(/^\/admin$/, async () => {
  if (!guardAdmin()) return;
  $app.innerHTML = `<div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Обзор</h1></div>${adminNav('')}<div class="skel" style="height:300px"></div>`;
  const { stats: s } = await api('admin/stats');
  S.stats = s;
  $app.innerHTML = `
    <div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Обзор</h1></div>
    ${adminNav('')}
    <div class="bento in">
      <div class="tile acc wide"><span class="label">Выручка · 30 дней</span><b class="num">${rub(s.revenue_30d)}</b></div>
      <div class="tile"><span class="label">Учеников</span><div><b class="num">${s.users}</b><br><small>+${s.new_7d} за неделю</small></div></div>
      <div class="tile"><span class="label">Активны · 7 дн</span><b class="num">${s.active_7d}</b></div>
      <div class="tile"><span class="label">Эконом</span><b class="num">${s.vip}</b></div>
      <div class="tile"><span class="label">Бизнес</span><b class="num">${s.premium}</b></div>
      <div class="tile wide"><span class="label">Выручка всего</span><b class="num">${rub(s.revenue_total)}</b></div>
      <div class="tile"><span class="label">Друзья</span><div><b class="num">${s.referrals}</b><br><small>начали учиться: ${s.referrals_active}</small></div></div>
      <div class="tile"><span class="label">Приз дня · сегодня</span><b class="num">${s.daily_today}</b></div>
      <div class="tile"><span class="label">Монет выдано</span><div><b class="num">${s.coins_issued}</b><br><small>потрачено: ${s.coins_spent}</small></div></div>
      <a class="tile" href="#/admin/reviews"><span class="label">Разборы · новые</span><b class="num">${s.reviews_new}</b></a>
    </div>
    ${s.sources.length ? `<div class="section in" style="animation-delay:.08s"><div class="section-h"><h2>Откуда пришли</h2><span class="label">/start-метка</span></div>
      <div class="list">${s.sources.map((r) => `<div class="row"><b style="font-weight:500">${h(r.source)}</b><span class="num">${r.n}</span></div>`).join('')}</div>
      <p class="hint">Ссылка с меткой: t.me/${h(S.bot)}?start=threads</p></div>` : ''}`;
}, 'me');

/* --- Уроки --- */
route(/^\/admin\/lessons$/, async () => {
  if (!guardAdmin()) return;
  const { lessons } = await api('admin/lessons');
  $app.innerHTML = `
    <div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Уроки</h1></div>
    ${adminNav('/lessons')}
    <a class="btn main full in" href="#/admin/lesson/new">${ic.plus} Новый урок</a>
    <div class="in" style="animation-delay:.06s">
    ${lessons.length ? modules(lessons).map(([name, items]) => `
      <div class="mod mt24"><div class="mod-h"><span class="label">${h(name)}</span><span class="bar"></span></div>
      <div class="list">${items.map((l) => `<a class="item ${l.published ? '' : 'locked'}" href="#/admin/lesson/${l.id}">
        <span class="item-ix num">${l.position}</span>
        <span class="item-t"><b>${h(l.title)}</b><span>${[l.day ? 'Вечер ' + l.day : KIND[l.kind], TIER[l.tier], l.published ? `прошли: ${l.completions}` : 'черновик'].join(' · ')}</span></span>
        <span class="item-end">${ic.chev}</span></a>`).join('')}</div></div>`).join('') : '<div class="empty"><i></i>Пока пусто — добавь первый урок</div>'}
    </div>`;
}, 'me');

route(/^\/admin\/lesson\/(new|\d+)$/, async (id) => {
  if (!guardAdmin()) return;
  const [{ lessons }, { secrets: secretsList }] = await Promise.all([api('admin/lessons'), api('admin/secrets')]);
  const l = id === 'new'
    ? { id: 0, kind: 'lesson', module: lessons.length ? lessons[lessons.length - 1].module : 'Старт', position: (lessons.reduce((m, x) => Math.max(m, x.position), 0) + 1), title: '', summary: '', body: '', video_url: '', attachments: [], duration_min: 0, tier: 'free', published: false }
    : lessons.find((x) => x.id === +id);
  if (!l) throw new Error('Урок не найден');
  const mods = [...new Set(lessons.map((x) => x.module).filter(Boolean))];

  const pick = (name, val, opts) => `<div class="pick" data-pick="${name}">${opts.map(([k, t]) => `<button type="button" data-v="${k}" class="${k === val ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  $app.innerHTML = `
    ${backLink('#/admin/lessons', 'Уроки')}
    <div class="page-h"><h1>${l.id ? 'Редактирование' : 'Новый урок'}</h1></div>
    <form id="f" autocomplete="off">
      <div class="field"><span class="label">Тип</span>${pick('kind', l.kind, [['lesson', 'Урок'], ['material', 'Материал'], ['stream', 'Эфир']])}</div>
      <label class="field"><span class="label">Название</span><input class="input" name="title" value="${h(l.title)}" required></label>
      <label class="field"><span class="label">Коротко, о чём</span><input class="input" name="summary" value="${h(l.summary)}"></label>
      <label class="field"><span class="label">Результат урока</span><input class="input" name="result" value="${h(l.result || '')}" placeholder="Что ученик сделает к концу урока"></label>
      <label class="field"><span class="label">Модуль</span><input class="input" name="module" value="${h(l.module)}" list="mods"></label>
      <div class="grid3">
        <label class="field"><span class="label">Порядок</span><input class="input num" name="position" type="number" inputmode="numeric" value="${l.position}"></label>
        <label class="field"><span class="label">Вечер</span><input class="input num" name="day" type="number" inputmode="numeric" value="${l.day || ''}" placeholder="—"></label>
        <label class="field"><span class="label">Минут</span><input class="input num" name="duration_min" type="number" inputmode="numeric" value="${l.duration_min || ''}"></label>
      </div>
      <datalist id="mods">${mods.map((m) => `<option value="${h(m)}">`).join('')}</datalist>
      <div class="field"><span class="label">Доступ</span>${pick('tier', l.tier, [['free', 'Бесплатно'], ['vip', 'Эконом'], ['premium', 'Бизнес']])}</div>
      ${secretsList.length ? `<label class="field"><span class="label">Секретный курс</span><select class="select input" name="secret_id"><option value="0">— обычный урок —</option>${secretsList.map((x) => `<option value="${x.id}" ${x.id === (l.secret_id || 0) ? 'selected' : ''}>${h(x.title)}</option>`).join('')}</select></label>` : ''}
      <label class="field"><span class="label">Видео</span><input class="input" name="video_url" value="${h(l.video_url)}" placeholder="https://"></label>
      <p class="hint" style="margin:-6px 0 14px">Rutube, VK Видео, Kinescope, YouTube или прямая ссылка на .mp4</p>
      <label class="field"><span class="label">Текст урока</span><textarea class="textarea big" name="body" placeholder="## Заголовок&#10;Абзац текста. **жирный**, [ссылка](https://…)&#10;- пункт списка">${h(l.body)}</textarea></label>
      <label class="field"><span class="label">Блоки урока · JSON</span><textarea class="textarea big" name="blocks" spellcheck="false" placeholder='[{"type":"text","title":"…","body":"…"}]'>${h(l.blocks || '')}</textarea></label>
      <p class="hint" style="margin:-6px 0 14px">Если блоки заполнены, ученик видит их вместо текста урока. Типы: text, case, cards, tip, prompt, steps, exercise, quiz.</p>
      <div class="field"><span class="label">Файлы и ссылки</span><div id="atts"></div>
        <button type="button" class="btn ghost sm" id="addAtt">${ic.plus} Добавить</button></div>
      <button type="button" class="row card mt16" id="pub" style="border-radius:var(--r-m)"><div><b style="font-weight:500">Опубликован</b><br><span>Черновик ученики не видят</span></div><i class="switch ${l.published ? 'on' : ''}"></i></button>
      ${l.id ? `<button type="button" class="btn ghost danger full mt24" id="del">Удалить урок</button>` : ''}
    </form>`;

  const state = { kind: l.kind, tier: l.tier, published: l.published, attachments: l.attachments.map((a) => ({ ...a })) };
  $app.querySelectorAll('[data-pick]').forEach((p) => p.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    p.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    state[p.dataset.pick] = b.dataset.v;
  }));
  const $atts = $app.querySelector('#atts');
  const paintAtts = () => {
    $atts.innerHTML = state.attachments.map((a, i) => `<div class="att"><input class="input" data-i="${i}" data-k="title" placeholder="Название" value="${h(a.title)}"><input class="input" data-i="${i}" data-k="url" placeholder="https://" value="${h(a.url)}"><button type="button" class="icon-btn" data-rm="${i}" aria-label="Удалить">${ic.x}</button></div>`).join('');
  };
  $atts.addEventListener('input', (e) => { const t = e.target; if (t.dataset.i) state.attachments[t.dataset.i][t.dataset.k] = t.value; });
  $atts.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { state.attachments.splice(+b.dataset.rm, 1); paintAtts(); } });
  $app.querySelector('#addAtt').onclick = () => { state.attachments.push({ title: '', url: '' }); paintAtts(); $atts.querySelector('.att:last-child input').focus(); };
  paintAtts();
  $app.querySelector('#pub').onclick = (e) => { state.published = !state.published; e.currentTarget.querySelector('.switch').classList.toggle('on', state.published); haptic.soft(); };
  const del = $app.querySelector('#del');
  if (del) del.onclick = async () => {
    if (!(await confirmBox('Удалить урок? Прогресс учеников по нему тоже удалится.'))) return;
    await api('admin/lesson_delete', { id: l.id });
    await loadMe(); toast('Удалено'); location.hash = '#/admin/lessons';
  };

  const d = dock(`<button class="btn main" id="save">Сохранить</button>`);
  d.querySelector('#save').onclick = async () => {
    const f = new FormData($app.querySelector('#f'));
    const blocksRaw = String(f.get('blocks') || '').trim();
    if (blocksRaw) {
      try { const p = JSON.parse(blocksRaw); if (!Array.isArray(p)) throw 0; }
      catch (e) { haptic.err(); toast('Блоки: ошибка в JSON'); return; }
    }
    const payload = { id: l.id, ...Object.fromEntries(f), kind: state.kind, tier: state.tier, published: state.published, attachments: state.attachments };
    try {
      const r = await api('admin/lesson_save', payload);
      haptic.ok(); toast('Сохранено');
      await loadMe();
      if (!l.id) location.replace('#/admin/lesson/' + r.id);
    } catch (e) { haptic.err(); toast(e.message); }
  };
}, null);

/* --- Рассылки --- */
const SEG = [['all', 'Все'], ['free', 'Без билета'], ['vip', 'Эконом'], ['premium', 'Бизнес'], ['paid', 'Платные'], ['expired', 'Доступ истёк']];
const draft = { text: '', button_text: 'Открыть курс', button_url: '', segment: 'all' };

route(/^\/admin\/broadcast$/, async () => {
  if (!guardAdmin()) return;
  const [{ stats }, { broadcasts }] = await Promise.all([api('admin/stats'), api('admin/broadcasts')]);
  const counts = stats.segments;
  const paintList = (list) => list.length ? list.map((b) => {
    const pct = b.total ? Math.round(((b.sent + b.failed) / b.total) * 100) : 0;
    const st = { sending: 'Идёт', done: 'Готово', stopped: 'Остановлена' }[b.status] || b.status;
    return `<div class="bc"><div class="bc-top"><span class="label">${fmtDate(b.created_at)} · ${(SEG.find((s) => s[0] === b.segment) || [, b.segment])[1]}</span>
      <span class="chip ${b.status === 'sending' ? 'acc' : ''} num">${st} · ${b.sent}/${b.total}</span></div>
      <p>${h(b.text.replace(/<[^>]+>/g, ''))}</p>
      ${b.status === 'sending' ? `<div class="progress"><i style="width:${pct}%"></i></div><button class="btn ghost sm mt8" data-stop="${b.id}">Остановить</button>` : b.failed ? `<span class="hint">Не доставлено: ${b.failed} (заблокировали бота)</span>` : ''}
    </div>`;
  }).join('') : '<div class="empty"><i></i>Рассылок пока не было</div>';

  $app.innerHTML = `
    <div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Рассылки</h1></div>
    ${adminNav('/broadcast')}
    <div class="in">
      <div class="field"><span class="label">Кому</span></div>
      <div class="seg" id="segs" style="margin-top:-6px">${SEG.map(([k, t]) => `<button data-s="${k}" class="${k === draft.segment ? 'on' : ''}">${t}<em>${counts[k]}</em></button>`).join('')}</div>
      <label class="field"><span class="label">Текст</span><textarea class="textarea" id="bt" placeholder="Новый урок уже в приложении…">${h(draft.text)}</textarea></label>
      <p class="hint" style="margin:-6px 0 14px">Можно &lt;b&gt;жирный&lt;/b&gt;, &lt;i&gt;курсив&lt;/i&gt;, &lt;a href="https://…"&gt;ссылка&lt;/a&gt;</p>
      <div class="grid2">
        <label class="field"><span class="label">Кнопка</span><input class="input" id="bbt" value="${h(draft.button_text)}" placeholder="Без кнопки"></label>
        <label class="field"><span class="label">Ссылка кнопки</span><input class="input" id="bbu" value="${h(draft.button_url)}" placeholder="Пусто = курс"></label>
      </div>
      <div style="display:flex;gap:10px" class="mt8">
        <button class="btn ghost" id="test">Тест себе</button>
        <button class="btn main" id="send" style="flex:1">Отправить · <span class="num" id="cnt">${counts[draft.segment]}</span></button>
      </div>
    </div>
    <div class="section"><div class="section-h"><h2>История</h2></div><div class="list" id="hist">${paintList(broadcasts)}</div></div>`;

  const $bt = $app.querySelector('#bt'), $bbt = $app.querySelector('#bbt'), $bbu = $app.querySelector('#bbu');
  const sync = () => { draft.text = $bt.value; draft.button_text = $bbt.value; draft.button_url = $bbu.value; };
  [$bt, $bbt, $bbu].forEach((x) => x.addEventListener('input', sync));
  $app.querySelector('#segs').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    draft.segment = b.dataset.s;
    $app.querySelectorAll('#segs button').forEach((x) => x.classList.toggle('on', x === b));
    $app.querySelector('#cnt').textContent = counts[draft.segment];
  };
  $app.querySelector('#test').onclick = async () => {
    sync();
    try { await api('admin/broadcast_create', { ...draft, test: true }); haptic.ok(); toast('Отправил тебе в бот'); }
    catch (e) { haptic.err(); toast(e.message); }
  };
  $app.querySelector('#send').onclick = async () => {
    sync();
    if (!draft.text.trim()) { toast('Напиши текст рассылки'); return; }
    const n = counts[draft.segment];
    if (!(await confirmBox(`Отправить рассылку ${n} ${plural(n, 'ученику', 'ученикам', 'ученикам')}?`))) return;
    try {
      await api('admin/broadcast_create', draft);
      haptic.ok(); toast('Рассылка запущена');
      draft.text = '';
      go();
    } catch (e) { haptic.err(); toast(e.message); }
  };
  const bindStop = () => $app.querySelectorAll('[data-stop]').forEach((b) => b.onclick = async () => {
    if (!(await confirmBox('Остановить рассылку? Оставшиеся сообщения не уйдут.'))) return;
    await api('admin/broadcast_stop', { id: +b.dataset.stop }); go();
  });
  bindStop();

  // Пока открыт экран — сами двигаем очередь (cron делает то же в фоне)
  if (broadcasts.some((b) => b.status === 'sending')) {
    const here = current;
    let busy = false;
    pollTimer = setInterval(async () => {
      if (busy || current !== here) return;
      busy = true;
      try {
        await api('admin/broadcast_tick', {});
        const { broadcasts: list } = await api('admin/broadcasts');
        if (current !== here) return;
        $app.querySelector('#hist').innerHTML = paintList(list);
        bindStop();
        if (!list.some((b) => b.status === 'sending')) { clearInterval(pollTimer); haptic.ok(); toast('Рассылка завершена'); }
      } catch (e) {} finally { busy = false; }
    }, 1500);
  }
}, 'me');

/* --- Ученики --- */
let usersQuery = '', usersSeg = 'all';
route(/^\/admin\/users$/, async () => {
  if (!guardAdmin()) return;
  $app.innerHTML = `
    <div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Ученики</h1></div>
    ${adminNav('/users')}
    <input class="input in" id="q" type="search" placeholder="Имя, @username или ID" value="${h(usersQuery)}">
    <div class="seg mt16" id="us">${SEG.filter((s) => s[0] !== 'paid').map(([k, t]) => `<button data-s="${k}" class="${k === usersSeg ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="list" id="ul"><div class="skel" style="height:240px"></div></div>`;
  const $ul = $app.querySelector('#ul');
  let data = { users: [], lessons_total: 0 };
  const load = async () => {
    data = await api('admin/users', { _q: 'q=' + encodeURIComponent(usersQuery) + '&segment=' + usersSeg });
    $ul.innerHTML = data.users.length ? data.users.map((u, i) => `<button class="user" data-i="${i}">
      <span class="ava">${u.photo_url ? `<img src="${h(u.photo_url)}" alt="">` : h(initials(u))}</span>
      <span class="user-t"><b>${h([u.first_name, u.last_name].filter(Boolean).join(' ') || '—')}${u.username ? ` <span>@${h(u.username)}</span>` : ''}</b>
      <span class="num">${u.done}/${data.lessons_total} уроков · ${u.coins} мон.${u.invited ? ' · друзей ' + u.invited : ''} · ${fmtShort(u.created_at)}${u.is_blocked ? ' · заблокировал бота' : ''}</span></span>
      ${u.tier === 'free' ? '<span class="chip">Free</span>' : `<span class="chip acc">${TIER[u.tier]}</span>`}
    </button>`).join('') : '<div class="empty"><i></i>Никого не нашлось</div>';
  };
  await load();
  let t;
  $app.querySelector('#q').addEventListener('input', (e) => { usersQuery = e.target.value.trim(); clearTimeout(t); t = setTimeout(load, 300); });
  $app.querySelector('#us').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    usersSeg = b.dataset.s;
    $app.querySelectorAll('#us button').forEach((x) => x.classList.toggle('on', x === b));
    load();
  };
  $ul.onclick = (e) => {
    const b = e.target.closest('.user'); if (!b) return;
    const u = data.users[+b.dataset.i];
    const s = sheet(`
      <h3>${h([u.first_name, u.last_name].filter(Boolean).join(' ') || '—')}</h3>
      <p class="sub num">${u.username ? '@' + h(u.username) + ' · ' : ''}ID ${u.id}${u.source ? ' · пришёл: ' + h(u.source) : ''}<br>
        ${u.tier === 'vip' ? 'Эконом до ' + fmtDate(u.vip_until) : TIER[u.tier]} · был ${fmtDate(u.last_seen)}</p>
      <button class="btn main full" data-a="vip30">Выдать Эконом</button>
      <button class="btn ghost full" data-a="premium">Выдать Бизнес</button>
      <button class="btn ghost full" data-a="coins">+100 монет</button>
      ${u.username ? `<a class="btn ghost full" href="https://t.me/${h(u.username)}" data-ext style="margin-top:8px">Написать</a>` : ''}
      ${u.tier !== 'free' ? '<button class="btn ghost danger full" data-a="revoke">Забрать доступ</button>' : ''}`);
    s.querySelectorAll('a[data-ext]').forEach((a) => a.onclick = (ev) => { ev.preventDefault(); openTgLink(a.href); });
    s.onclick = async (ev) => {
      const a = ev.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'revoke' && !(await confirmBox('Забрать платный доступ?'))) return;
      try { await api('admin/user_grant', { tg_id: u.id, action: a.dataset.a, amount: 100 }); haptic.ok(); toast('Готово'); closeSheet(); load(); }
      catch (err) { toast(err.message); }
    };
  };
}, 'me');


/* ================= Бонусы ================= */
const couponName = (src) => ({ ref: 'Скидка за друга', ref_welcome: 'Подарок от друга', daily: 'Приз дня' }[src] || 'Скидка');
const msUntilMidnightMsk = () => {
  const now = Date.now();
  const msk = new Date(now + 3 * 3600e3);
  const next = Date.UTC(msk.getUTCFullYear(), msk.getUTCMonth(), msk.getUTCDate() + 1) - 3 * 3600e3;
  return next - now;
};
const fmtLeft = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(m / 60)} ч ${String(m % 60).padStart(2, '0')} мин`; };

function streakDots(streak, claimedToday) {
  const pos = streak % 7 === 0 && streak > 0 ? 7 : streak % 7;
  return `<div class="streak">${Array.from({ length: 7 }, (_, i) => `<i class="${i < pos ? 'on' : ''} ${i === 6 ? 'big' : ''}"></i>`).join('')}</div>
    <p class="streak-cap">${claimedToday ? `Серия ${streak} ${plural(streak, 'день', 'дня', 'дней')}` : streak ? `Серия ${streak} ${plural(streak, 'день', 'дня', 'дней')} — не прерывай` : 'Заходи каждый день'} · на 7-й день 100 монет и −10%</p>`;
}

function shareRef(link) {
  const text = 'Учусь дизайну и заработку в «Точке роста». По моей ссылке — скидка и монеты на старте:';
  const url = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text);
  openTgLink(url);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove(); return ok;
  }
}

function prizeSheet(p) {
  const big = p.kind === 'coupon' ? `−${p.pct}%` : p.kind === 'jackpot' ? '+100' : `+${p.coins}`;
  const sub = p.kind === 'coupon' ? `Скидка на курс · действует 3 дня` : p.kind === 'jackpot' ? 'монет и скидка −10% на курс' : plural(p.coins, 'монета', 'монеты', 'монет');
  sheet(`<div class="prize">
      <div class="prize-orb"><b></b></div>
      <span class="label">${p.kind === 'jackpot' ? 'Седьмой день' : 'Приз дня'}</span>
      <div class="prize-big num">${big}</div>
      <p class="muted">${sub}</p>
      <p class="prize-streak">Серия: ${p.streak} ${plural(p.streak, 'день', 'дня', 'дней')}</p>
    </div>
    <button class="btn main full" id="prizeOk">Забрать</button>`);
  document.getElementById('prizeOk').onclick = () => { closeSheet(); go(); };
}

route(/^\/rewards$/, async () => {
  const r = S.rewards;
  const ref = r.ref;
  $app.innerHTML = `
    <div class="page-h in"><span class="label">Бонусы</span></div>
    <section class="coins-hero in">
      <div class="coins-num num">${r.coins}</div>
      <p class="muted">${plural(r.coins, 'монета', 'монеты', 'монет')} · ${r.lesson_coins} за каждый урок, призы дня и друзья</p>
    </section>

    <section class="in" style="animation-delay:.06s">
    ${r.daily_available ? `
      <div class="daily on">
        <div class="daily-top"><span class="label">Приз дня</span><span class="chip">Монеты или скидка</span></div>
        <h3>Открой сегодняшний приз</h3>
        ${streakDots(r.streak, false)}
        <button class="btn main full" id="claim">Открыть приз</button>
      </div>` : `
      <div class="daily">
        <div class="daily-top"><span class="label">Приз дня</span><span class="chip num" id="left">через ${fmtLeft(msUntilMidnightMsk())}</span></div>
        <h3>Сегодняшний приз уже твой</h3>
        ${streakDots(r.streak, true)}
      </div>`}
    </section>

    <section class="section in" style="animation-delay:.1s">
      <div class="section-h"><h2>Пригласи друга</h2><span class="label num">${ref.activated}/${ref.invited}</span></div>
      <div class="card ref">
        <div class="ref-grid">
          <div><span class="label">Другу</span><b class="num">−${ref.friend_pct}%</b><span>и ${ref.friend_coins} монет сразу</span></div>
          <div><span class="label">Тебе</span><b class="num">−${ref.inviter_pct}%</b><span>и ${ref.inviter_coins} монет, когда друг пройдёт первый урок</span></div>
        </div>
        <div class="ref-link"><span class="num">${h(ref.link.replace('https://', ''))}</span><button class="icon-btn" id="copyRef" aria-label="Скопировать ссылку">${ic.copy}</button></div>
        <button class="btn acc full" id="shareRef">${ic.share} Поделиться ссылкой</button>
        <p class="hint" style="margin-top:12px">${ref.invited ? `Пришли по ссылке: ${ref.invited}. Начали учиться: ${ref.activated}.` : 'Скидки за друзей копятся: каждый друг — отдельный купон.'}</p>
      </div>
    </section>

    ${r.coupons.length ? `
    <section class="section in" style="animation-delay:.14s">
      <div class="section-h"><h2>Твои скидки</h2></div>
      <div class="list">${r.coupons.map((c, i) => `<div class="row"><div><b style="font-weight:500">${couponName(c.source)}</b><br><span>${c.expires_at ? 'до ' + fmtDate(c.expires_at) : 'без срока'}${i === 0 ? ' · применится первой' : ''}</span></div><span class="coupon-pct num">−${c.pct}%</span></div>`).join('')}</div>
      <p class="hint">При оплате берётся самая большая скидка. Один купон — одна покупка.</p>
    </section>` : ''}

    <section class="section in" style="animation-delay:.18s">
      <div class="section-h"><h2>За монеты</h2></div>
      <div class="review-card">
        <span class="label">Лично от Марка</span>
        <h3>Разбор твоей работы</h3>
        <p>Пришли ссылку на макет или кейс — разберу композицию, сетку, подачу и скажу, что поправить, чтобы работа продавала.</p>
        <div class="shop-foot"><span class="price-coins num">${ic.coin}${r.review_price}</span>
          ${r.reviews.some((x) => x.status === 'new') ? '<span class="chip">Заявка в работе</span>' : (r.coins < r.review_price ? `<span class="muted num" style="font-size:14px">Не хватает ${r.review_price - r.coins}</span>` : `<button class="btn sm main" id="buyReview">Записаться</button>`)}</div>
      </div>
      ${r.secrets.length ? `<div class="list mt16">${r.secrets.map((x) => `<a class="item ${x.unlocked ? '' : 'locked'}" href="#/secret/${x.id}">
          <span class="item-ix">${x.unlocked ? ic.key : ic.lock}</span>
          <span class="item-t"><b>${h(x.title)}</b><span>${x.unlocked ? 'Открыт' : 'Секретный курс'} · ${x.lessons} ${plural(x.lessons, 'урок', 'урока', 'уроков')}</span></span>
          <span class="item-end">${x.unlocked ? ic.chev : `<span class="price-coins sm num">${ic.coin}${x.price}</span>`}</span></a>`).join('')}</div>`
        : '<p class="hint mt16">Секретные курсы скоро появятся — копи монеты.</p>'}
    </section>`;

  const claim = $app.querySelector('#claim');
  if (claim) claim.onclick = async () => {
    claim.disabled = true; haptic.tap();
    try {
      const { prize } = await api('daily', {});
      await loadMe();
      haptic.ok();
      prizeSheet(prize);
    } catch (e) { haptic.err(); toast(e.message); claim.disabled = false; }
  };
  const left = $app.querySelector('#left');
  if (left) { const here = current; pollTimer = setInterval(() => { if (current !== here) return; left.textContent = 'через ' + fmtLeft(msUntilMidnightMsk()); }, 30000); }
  $app.querySelector('#shareRef').onclick = () => { haptic.tap(); shareRef(ref.link); };
  $app.querySelector('#copyRef').onclick = async () => { if (await copyText(ref.link)) { haptic.ok(); toast('Ссылка скопирована'); } };
  const buy = $app.querySelector('#buyReview');
  if (buy) buy.onclick = () => {
    const sh = sheet(`<h3>Разбор от Марка</h3><p class="sub">Спишется ${r.review_price} монет. Я посмотрю работу и отвечу лично в Telegram.</p>
      <label class="field"><span class="label">Ссылка на работу</span><input class="input" id="rvUrl" placeholder="https://figma.com/… или behance.net/…" inputmode="url"></label>
      <label class="field"><span class="label">Что разобрать</span><textarea class="textarea" id="rvNote" style="min-height:96px" placeholder="Например: кейс для портфолио, сомневаюсь в главном экране"></textarea></label>
      <button class="btn main full" id="rvGo">Отправить за ${r.review_price} монет</button>`);
    sh.querySelector('#rvGo').onclick = async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        await api('review', { work_url: sh.querySelector('#rvUrl').value.trim(), note: sh.querySelector('#rvNote').value.trim() });
        haptic.ok(); closeSheet(); await loadMe(); toast('Заявка отправлена Марку'); go();
      } catch (err) { haptic.err(); toast(err.message); btn.disabled = false; }
    };
  };
}, 'gift');

route(/^\/secret\/(\d+)$/, async (id) => {
  const sc = S.rewards.secrets.find((x) => x.id === +id);
  if (!sc) throw new Error('Курс не найден');
  const lessons = S.secretLessons.filter((l) => l.secret_id === sc.id);
  $app.innerHTML = `
    ${backLink('#/rewards', 'Бонусы')}
    <div class="page-h in"><span class="label">Секретный курс</span><h1 style="margin-top:12px;font-size:34px;line-height:1.05">${h(sc.title)}</h1>${sc.summary ? `<p>${h(sc.summary)}</p>` : ''}</div>
    ${sc.unlocked ? '' : `<div class="secret-lock in"><div><span class="label">Открыть за</span><div class="price-coins big num">${ic.coin}${sc.price}</div><span class="muted">У тебя ${S.rewards.coins}</span></div></div>`}
    <div class="list in" style="animation-delay:.06s">${lessons.map((l, i) => itemRow(l, i + 1)).join('') || '<div class="empty"><i></i>Уроки скоро появятся</div>'}</div>`;
  if (!sc.unlocked) {
    const enough = S.rewards.coins >= sc.price;
    const d = dock(`<button class="btn ${enough ? 'acc' : 'ghost'}" id="unlock" ${enough ? '' : 'disabled'}>${enough ? `Открыть за ${sc.price} монет` : `Не хватает ${sc.price - S.rewards.coins} монет`}</button>`);
    const b = d.querySelector('#unlock');
    if (b) b.onclick = async () => {
      if (!(await confirmBox(`Открыть «${sc.title}» за ${sc.price} монет?`))) return;
      b.disabled = true;
      try { await api('unlock', { id: sc.id }); await loadMe(); haptic.ok(); toast('Курс открыт'); go(); }
      catch (e) { haptic.err(); toast(e.message); b.disabled = false; }
    };
  }
}, null);

/* --- Админка: секретные курсы --- */
route(/^\/admin\/secrets$/, async () => {
  if (!guardAdmin()) return;
  const { secrets } = await api('admin/secrets');
  $app.innerHTML = `
    <div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Секретные</h1><p>Курсы, которые открываются за монеты. Уроки привязываются в редакторе урока.</p></div>
    ${adminNav('/secrets')}
    <a class="btn main full in" href="#/admin/secret/new">${ic.plus} Новый секретный курс</a>
    <div class="list mt16 in">${secrets.length ? secrets.map((x) => `<a class="item ${x.published ? '' : 'locked'}" href="#/admin/secret/${x.id}">
      <span class="item-ix">${ic.key}</span>
      <span class="item-t"><b>${h(x.title)}</b><span class="num">${x.price} монет · уроков ${x.lessons} · открыли ${x.buyers}${x.published ? '' : ' · черновик'}</span></span>
      <span class="item-end">${ic.chev}</span></a>`).join('') : '<div class="empty"><i></i>Пока нет секретных курсов</div>'}</div>`;
}, 'me');

route(/^\/admin\/secret\/(new|\d+)$/, async (id) => {
  if (!guardAdmin()) return;
  const { secrets } = await api('admin/secrets');
  const x = id === 'new' ? { id: 0, title: '', summary: '', price: 300, position: secrets.length + 1, published: false } : secrets.find((v) => v.id === +id);
  if (!x) throw new Error('Не найдено');
  $app.innerHTML = `
    ${backLink('#/admin/secrets', 'Секретные')}
    <div class="page-h"><h1>${x.id ? 'Секретный курс' : 'Новый курс'}</h1></div>
    <form id="f">
      <label class="field"><span class="label">Название</span><input class="input" name="title" value="${h(x.title)}"></label>
      <label class="field"><span class="label">Коротко, о чём</span><input class="input" name="summary" value="${h(x.summary)}"></label>
      <div class="grid2">
        <label class="field"><span class="label">Цена, монет</span><input class="input num" name="price" type="number" inputmode="numeric" value="${x.price}"></label>
        <label class="field"><span class="label">Порядок</span><input class="input num" name="position" type="number" inputmode="numeric" value="${x.position}"></label>
      </div>
      <button type="button" class="row card mt8" id="pub" style="border-radius:var(--r-m)"><div><b style="font-weight:500">Опубликован</b><br><span>Виден ученикам в бонусах</span></div><i class="switch ${x.published ? 'on' : ''}"></i></button>
      ${x.id ? `<p class="hint mt16">Чтобы добавить урок в этот курс, открой урок в разделе «Уроки» и выбери курс в поле «Секретный курс».</p><button type="button" class="btn ghost danger full mt24" id="del">Удалить курс</button>` : ''}
    </form>`;
  let pub = x.published;
  $app.querySelector('#pub').onclick = (e) => { pub = !pub; e.currentTarget.querySelector('.switch').classList.toggle('on', pub); };
  const del = $app.querySelector('#del');
  if (del) del.onclick = async () => {
    if (!(await confirmBox('Удалить курс? Его уроки станут черновиками.'))) return;
    await api('admin/secret_delete', { id: x.id }); await loadMe(); location.hash = '#/admin/secrets';
  };
  dock(`<button class="btn main" id="save">Сохранить</button>`).querySelector('#save').onclick = async () => {
    try {
      const r = await api('admin/secret_save', { id: x.id, ...Object.fromEntries(new FormData($app.querySelector('#f'))), published: pub });
      haptic.ok(); toast('Сохранено'); await loadMe();
      if (!x.id) location.replace('#/admin/secret/' + r.id);
    } catch (e) { haptic.err(); toast(e.message); }
  };
}, null);

/* --- Админка: разборы --- */
route(/^\/admin\/reviews$/, async () => {
  if (!guardAdmin()) return;
  const { reviews } = await api('admin/reviews');
  const st = { new: ['Новая', 'acc'], done: ['Готово', ''], refunded: ['Возврат', ''] };
  $app.innerHTML = `
    <div class="page-h"><span class="label">Админка</span><h1 style="margin-top:12px">Разборы</h1><p>Заявки на личный разбор за монеты. Сам разбор отправляй ученику в Telegram.</p></div>
    ${adminNav('/reviews')}
    <div class="list in">${reviews.length ? reviews.map((r, i) => `<div class="bc">
      <div class="bc-top"><span class="label">#${r.id} · ${fmtDate(r.created_at)}</span><span class="chip ${st[r.status][1]}">${st[r.status][0]}</span></div>
      <p style="-webkit-line-clamp:unset;margin-top:10px"><b style="font-weight:500">${h(r.name || '—')}</b>${r.username ? ' @' + h(r.username) : ''}</p>
      <a class="link" href="${h(r.work_url)}" data-ext style="word-break:break-all;color:var(--acc)">${h(r.work_url)}</a>
      ${r.note ? `<p class="muted" style="-webkit-line-clamp:unset">${h(r.note)}</p>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap" class="mt8">
        ${r.username ? `<a class="btn sm ghost" href="https://t.me/${h(r.username)}" data-ext>Написать</a>` : ''}
        ${r.status === 'new' ? `<button class="btn sm main" data-st="done" data-i="${i}">Готово</button><button class="btn sm ghost" data-st="refunded" data-i="${i}">Вернуть монеты</button>` : ''}
      </div></div>`).join('') : '<div class="empty"><i></i>Заявок пока нет</div>'}</div>`;
  $app.querySelectorAll('[data-st]').forEach((b) => b.onclick = async () => {
    const r = reviews[+b.dataset.i];
    if (b.dataset.st === 'refunded' && !(await confirmBox(`Вернуть ${r.price} монет и закрыть заявку?`))) return;
    try { await api('admin/review_status', { id: r.id, status: b.dataset.st }); haptic.ok(); go(); } catch (e) { toast(e.message); }
  });
}, 'me');

/* ================= Старт ================= */
async function boot() {
  try {
    await loadMe();
  } catch (e) {
    $app.innerHTML = errorView(e.message);
    return;
  }
  // Переход из ссылки вида startapp=tariffs
  const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param;
  if (sp && !location.hash && ['tariffs', 'course'].includes(sp)) location.hash = '#/' + sp;
  go();
}

// Вернулся после оплаты — обновляем доступ
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !S.me) return;
  try {
    const changed = await loadMe();
    if (changed) { haptic.ok(); toast('Билет активен, увидимся на интенсиве'); go(); }
  } catch (e) {}
});

boot();
})();
