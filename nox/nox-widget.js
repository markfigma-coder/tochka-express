/** Nox UI 1.0. Same public API and adapter contract as v0.35; new interface. No network requests of its own. */
import { CSS } from './nox-styles.js';
import { createCharacter } from './nox-character.js';
import { createBrowserReader, publicSpeechText } from './nox-speech.js';
import { fixedClipFor } from './nox-recorded.js';

const T = (label, ask) => ({ label, ask: ask || label });        // ask: wording the FAQ matcher understands
export const SURFACES = Object.freeze({
  owner: { title: 'Личное пространство', headline: 'Марк,\nя рядом', intro: 'Задай вопрос или расскажи, что на уме', prompts: ['Утренний отчёт', 'Записать идею', 'Проверить приоритеты'], scope: 'Личный' },
  pult: { title: 'Пульт', headline: 'Что\nс задачами?', intro: 'Сводки, блокеры и заметки команды', prompts: ['Сводка задач', 'Проверить блокер', 'Передать заметку'], scope: 'Команда' },
  seo: { title: 'SEO-панель', headline: 'Разберём\nцифры', intro: 'Индексация и поисковая аналитика', prompts: ['Состояние индексации', 'Чек-лист SEO', 'Объяснить показатель'], scope: 'Команда' },
  dsx: { title: 'Помощник DSX', headline: 'Чем могу\nпомочь?', intro: 'Расскажу об услугах или соберу черновик брифа', prompts: ['Обсудить проект', 'Как мы работаем', 'Стоимость', T('Что делает DSX', 'услуги'), T('Есть ли гарантии', 'гарантии')], scope: 'Клиент' },
  student: { title: 'Помощник DSX Education', headline: 'Что хочешь\nузнать?', intro: 'Отвечу про курсы и интенсив', prompts: ['Курсы DSX', 'Точка роста', T('Когда занятия', 'Точка роста: когда занятия'), T('Кому подойдёт', 'Точка роста: кому подойдёт')], scope: 'Ученик DSX' },
  course: { title: 'Помощник по курсу', headline: 'Спроси\nо курсе', intro: 'Отвечу про программу, даты и оплату', prompts: [T('Что в программе', 'что в программе'), 'Кому подойдёт', 'Стоимость'], scope: 'Ученик курса' }
});
export const DEMO_ADAPTER = Object.freeze({
  live: false,
  async send({ text, audio, surface }) {
    await new Promise(r => setTimeout(r, 900));
    const mode = SURFACES[surface]?.scope || 'Демо', sample = String(text || '').trim().slice(0, 200);
    return { text: audio ? 'Голосовая запись добавлена только в этот локальный сеанс. Распознавание и отправка не подключены.' : `Демо, режим «${mode}». Я получил: «${sample}». Это локальный тестовый ответ, в ИИ ничего не отправлялось.`, local: true };
  }
});

const FONT_RANGE = { cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+20BD,U+2122,U+2191,U+2193,U+2212' };
let fontsAdded = false;
function addFonts() {
  if (fontsAdded || !globalThis.FontFace) return; fontsAdded = true;
  for (const w of [400, 500, 600]) for (const s of ['cyrillic', 'latin'])
    document.fonts.add(new FontFace('Nox Golos', `url("${new URL(`./fonts/golos-text-${s}-${w}-normal.woff2`, import.meta.url).href}") format("woff2")`, { weight: String(w), unicodeRange: FONT_RANGE[s], display: 'swap' }));
}
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  close: svg('<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>'), back: svg('<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'), stats: svg('<path d="M5.5 18.5v-5M12 18.5v-13M18.5 18.5V10"/>'),
  send: svg('<path d="M12 19V5.5M5.8 11.7 12 5.5l6.2 6.2"/>'), mic: svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
  speaker: svg('<path d="M4.5 10v4h3.7l4.3 3.8V6.2L8.2 10zM16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.6 7.6 0 0 1 0 10.8"/>'), stop: svg('<rect x="7" y="7" width="10" height="10" rx="2"/>'),
  out: svg('<path d="M8 16 16.5 7.5M9 7.5h7.5V15"/>'), copy: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="3"/><path d="M15.5 5.5a2 2 0 0 0-2-1h-6a3 3 0 0 0-3 3v6a2 2 0 0 0 1 2"/>'), done: svg('<path d="m5.5 12.5 4.3 4.3 8.7-9.3"/>')
};
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

/** Text with safe links: everything goes through text nodes. */
function rich(node, text) {
  let at = 0;
  for (const m of text.matchAll(/https?:\/\/[^\s<>"«»]+[^\s<>"«».,;:!?)]/g)) {
    node.append(text.slice(at, m.index)); const a = el('a', '', m[0].replace(/^https?:\/\//, '').replace(/\/$/, '')); a.href = m[0]; a.target = '_blank'; a.rel = 'noopener noreferrer'; node.append(a); at = m.index + m[0].length;
  }
  node.append(text.slice(at)); return node;
}
/** Course action allow-list, fixed links only; user input never enters a Telegram URL. */
function courseLink(action, cssClass) {
  const label = String(action?.label || ''), href = String(action?.href || '');
  const bot = 'https://t.me/tochka_rosta_design_bot?start=free';
  const mark = 'https://t.me/futuristicmarko?text='+encodeURIComponent('Марк, привет! Хочу уточнить вопрос по интенсиву «Точка роста».');
  if (!((href===bot&&label==='Бесплатный урок в боте')||(href===mark&&label==='Задать вопрос Марку'))) return null;
  const link=el('a',cssClass,label); link.href=href; link.target='_blank';link.rel='noopener noreferrer'; link.referrerPolicy='no-referrer';
  link.title = href===mark ? 'Откроется черновик в Telegram, вы отправите его сами' : 'Открыть официальный бот «Точка роста»';
  if(cssClass==='cta') link.insertAdjacentHTML('beforeend',I.out);
  return link;
}
/** Turns a plain adapter reply into a card: source button, step of the brief, finished brief, or approved course actions. */
function answerCard(raw, actions = []) {
  const card = el('div', 'msg bot'); let text = raw, source = null;
  const s = text.match(/\n+Источник:\s*(https?:\/\/\S+)\s*$/); if (s) { source = s[1]; text = text.slice(0, s.index); }
  const step = text.match(/(?:^|\n)(\d)\/(\d)\.\s+([\s\S]+)$/);
  if (step && +step[1] <= +step[2]) {
    card.classList.add('wide'); const before = text.slice(0, step.index).trim(); if (before) card.append(rich(el('p'), before));
    const bar = el('div', 'step'); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `Вопрос ${step[1]} из ${step[2]}`); for (let i = 1; i <= +step[2]; i++) bar.append(el('i', i <= +step[1] ? 'on' : ''));
    if (before) bar.style.marginTop = '14px';
    const q = step[3].match(/^([\s\S]*?\?)\s*([\s\S]*)$/); card.append(bar, el('h4', '', q ? q[1] : step[3])); if (q?.[2]) card.append(rich(el('p'), q[2]));
    if (card.lastChild.tagName === 'H4') card.lastChild.style.marginBottom = '2px';
    return { card, step: true };
  }
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n'), pairs = lines.map(l => l.match(/^([^:]{2,28}):\s+(\S[\s\S]*)$/));
    if (lines.length > 1 && pairs.every(Boolean)) {
      card.classList.add('wide'); const first = card.querySelector('p'); if (first) { const h = el('h4', '', first.textContent.replace(/:$/, '')); first.replaceWith(h); }
      const dl = el('dl', 'rows'); for (const p of pairs) { const d = el('div'); d.append(el('dt', '', p[1]), rich(el('dd'), p[2])); dl.append(d); }
      card.append(dl); card.dataset.copy = block;
    } else card.append(rich(el('p'), block));
  }
  if (card.dataset.copy) {
    const b = el('button', 'cta'); b.type = 'button'; b.innerHTML = I.copy; b.append('Скопировать бриф');
    b.onclick = async () => { try { await navigator.clipboard.writeText(card.dataset.copy); b.innerHTML = I.done; b.append('Скопировано'); } catch { b.textContent = 'Не удалось скопировать, выделите текст'; } };
    card.append(b);
  }
  const links = Array.isArray(actions) ? actions.slice(0,2).map(a=>courseLink(a,'cta')).filter(Boolean) : [];
  if(links.length){card.classList.add('wide');const group=el('div','course-actions');group.setAttribute('aria-label','Перейти в Telegram');group.append(...links);card.append(group);}
  if (source && !links.length) {
    let same = false; try { const u = new URL(source); same = u.origin === location.origin && u.pathname === location.pathname; } catch { source = null; }
    if (source && !same) { card.classList.add('wide'); const a = el('a', 'cta', 'Открыть на сайте'); a.href = source; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.insertAdjacentHTML('beforeend', I.out); card.append(a); }
  }
  return { card, step: false };
}

export function createNoxWidget({ container = document.body, surface = 'dsx', adapter = DEMO_ADAPTER, usage = null, avoid = [] } = {}) {
  addFonts();
  const host = document.createElement('nox-assistant'); host.dataset.theme = 'light'; host.dataset.keys = 'false'; container.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style><div class="scrim"></div>
<button class="launch" type="button" aria-expanded="false" aria-controls="panel"><span class="peek"><span></span></span><span class="label">Спросить Nox</span></button>
<section class="panel" id="panel" role="dialog" aria-labelledby="title" data-view="home" hidden>
<header><button class="tap back" type="button" aria-label="Назад к диалогу" hidden>${I.back}</button><div class="face"><span></span></div><div class="id"><h2 id="title">Nox</h2><p class="scope"></p></div><button class="tap stats" type="button" aria-label="Расход агентов" hidden>${I.stats}</button><button class="tap auto-read" type="button" aria-label="Включить автоозвучку" title="Автоозвучка выключена" aria-pressed="false" hidden>${I.speaker}</button><button class="tap close" type="button" aria-label="Закрыть чат">${I.close}</button></header>
<div class="stage"><div class="home"><h3></h3><p></p><span class="hero"></span></div><div class="log" role="log" aria-live="polite" aria-label="Переписка" tabindex="-1"></div></div>
<div class="dock"><div class="topics" role="group" aria-label="Темы"></div><div class="voice" hidden><audio controls aria-label="Записанное голосовое"></audio><button type="button">Удалить</button></div>
<form class="capsule"><button class="tap mic" type="button" aria-label="Записать голосовое" hidden>${I.mic}</button><textarea rows="1" maxlength="2000" enterkeyhint="send" autocomplete="off" aria-label="Сообщение Nox"></textarea><button class="tap send" type="submit" aria-label="Отправить сообщение">${I.send}</button></form><p class="note" role="status"></p></div></section>`;
  const $ = s => root.querySelector(s), panel = $('.panel'), launch = $('.launch'), input = $('textarea'), log = $('.log'), topics = $('.topics'), note = $('.note'), mic = $('.mic'), send = $('.send'), voice = $('.voice'), player = $('audio'), stats = $('.stats'), back = $('.back');
  const peek = createCharacter($('.peek span'), { full: false }), face = createCharacter($('.face span')), hero = createCharacter($('.hero'));
  const faq = adapter.mode === 'faq', browserSTT = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition, nativeDictation = faq && typeof browserSTT === 'function', canRecord = adapter.recording === true || nativeDictation, reader = createBrowserReader(), localTTS = faq && (reader.available || adapter.homeActions?.length > 0), fine = matchMedia('(pointer:fine)');
  let current, view = 'home', beforeUsage = 'home', busy = false, generation = 0, destroyed = false, hideTimer = 0, gazeTimer = 0, waitTimer = 0;
  const autoReadButton = $('.auto-read'); autoReadButton.hidden = !localTTS;
  let autoRead = false, remoteSpeechAllowed = false, lastPublicAnswer = null;
  let dictation = null, recording = null, pendingStart = false, audio = null, audioURL = null, speaking = null, speechGen = 0, usageNode = null, used = new Set();

  /* views */
  const live = () => { const open = host.dataset.open === 'true' && !document.hidden; open ? peek.stop() : document.hidden ? peek.stop() : peek.start(); open && view === 'home' ? hero.start() : hero.stop(); open && view === 'chat' ? face.start() : face.stop(); };
  function show(next) {
    view = next; panel.dataset.view = next; const u = next === 'usage';
    back.hidden = !u; stats.hidden = u || !canUsage(); $('#title').textContent = u ? 'Расход' : 'Nox'; $('.home').inert = next !== 'home'; log.inert = next !== 'chat'; if (usageNode) usageNode.inert = !u; live();
  }
  const canUsage = () => current === 'owner' && !!usage;
  function openUsage() {
    if (!canUsage()) return;
    if (!usageNode) { usageNode = el('div', 'usage'); usageNode.setAttribute('aria-label', 'Расход агентов'); $('.stage').append(usageNode); }
    if (view !== 'usage') beforeUsage = view; usage.render(usageNode, null); void usageNode.offsetWidth; show('usage'); back.focus({ preventScroll: true });
    const gen = generation; usage.load?.(adapter).then(d => { if (d && gen === generation && !destroyed) usage.render(usageNode, d); }).catch(() => { if (gen === generation && usageNode) usageNode.querySelector('.lead').textContent = 'Не удалось получить данные. Откройте раздел ещё раз.'; });
  }
  function closeUsage() { show(beforeUsage); stats.focus({ preventScroll: true }); }

  /* messages */
  const toEnd = () => { const last = [...log.querySelectorAll('.user')].pop(); requestAnimationFrame(() => { const top = last ? last.offsetTop - 4 : 0; log.scrollTo({ top: Math.min(top, log.scrollHeight), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); };
  function add(node) { log.append(node); toEnd(); return node; }
  function setTopics(brief = false) {
    topics.replaceChildren(); topics.scrollLeft = 0;
    const list = brief ? [T('Отменить бриф', 'отмена')] : SURFACES[current].prompts.map(p => typeof p === 'string' ? T(p) : p).filter(p => !used.has(p.label));
    for (const p of list) { const b = el('button', '', p.label); b.type = 'button'; b.disabled = busy; b.onclick = () => { if (!brief) used.add(p.label); if (faq) submit(p.label, p.ask); else { input.value = p.label; grow(); update(); input.focus(); } }; topics.append(b); }
    if (!brief && current==='course' && faq && Array.isArray(adapter.homeActions)) for(const a of adapter.homeActions.slice(0,2)){const link=courseLink(a,'quick-link');if(link)topics.append(link);}
    topics.hidden = !topics.children.length;
  }
  function update() { send.disabled = busy || pendingStart || !!dictation || !!recording || (!input.value.trim() && !audio); mic.disabled = busy || pendingStart; topics.querySelectorAll('button').forEach(b => { b.disabled = busy; }); }
  function grow() { input.style.height = '44px'; if (input.value) input.style.height = Math.min(106, input.scrollHeight) + 'px'; }
  const idleNote = () => faq ? (nativeDictation ? 'Справочник, не ИИ. Записанный голос; диктовка браузера.' : 'Справочник, не ИИ. Можно озвучить ответ или диктовать с клавиатуры.') : adapter.live ? '' : 'Демо: сообщения никуда не отправляются.';
  const scopeText = () => SURFACES[current].title;

  async function submit(text, ask = text) {
    const attached = audio; if (busy || dictation || recording || pendingStart || (!text && !attached)) return;
    const gen = generation; busy = true; resetSpeech(); if (view !== 'chat') show('chat');
    log.querySelectorAll('.fail').forEach(n => n.remove());
    const bubble = el('div', 'msg user'); bubble.append(el('p', '', (text || '') + (attached ? (text ? '\n' : '') + 'Голосовое сообщение' : ''))); add(bubble);
    note.textContent = idleNote(); $('.scope').textContent = faq ? 'Ищу ответ' : 'Готовлю ответ'; face.play('work'); update();
    let wait = null; clearTimeout(waitTimer); waitTimer = setTimeout(() => { wait = el('div', 'msg bot wait'); wait.setAttribute('aria-label', 'Nox готовит ответ'); wait.append(el('i'), el('i'), el('i')); add(wait); }, 220);
    const end = () => { clearTimeout(waitTimer); wait?.remove(); };
    try {
      const result = await adapter.send({ text: ask, audio: attached, surface: current });
      if (destroyed || gen !== generation) return; end();
      const raw = String(result?.text ?? 'Ответ недоступен.'), { card, step } = answerCard(raw,current==='course'?result?.actions:[]); speechButton(card, raw, result); add(card); discard(); face.play('idle'); busy = false; setTopics(step);
    } catch (error) {
      if (destroyed || gen !== generation) return; end(); busy = false; face.play('failed');
      const limit = error?.code === 'BUDGET_LIMIT', card = el('div', 'msg bot fail'); card.setAttribute('role', 'alert');
      card.append(el('p', '', limit ? (current === 'owner' ? 'Не подавись токенами. Бюджет на модель исчерпан, FAQ остаётся доступен.' : 'Лимит запросов исчерпан, нужно подождать.') : 'Ответ не пришёл. Похоже, связь прервалась.'));
      if (!limit) { card.classList.add('wide'); const b = el('button', 'cta', 'Повторить'); b.type = 'button'; b.onclick = () => { bubble.remove(); submit(text, ask); }; card.append(b); }
      add(card); setTopics();
    } finally { if (gen === generation && !destroyed) { $('.scope').textContent = scopeText(); update(); } }
  }

  /* Spoken answers: public browser synthesis; private provider keeps its own explicit consent. */
  function resetSpeech() {
    speechGen++; const a = speaking; speaking = null;
    root.querySelectorAll('.consent').forEach(n => n.remove());
    if (!a) return;
    if (a.browser) reader.stop();
    a.audio?.pause(); if (a.recorded) { a.audio.removeAttribute('src'); a.audio.load(); a.audio.remove(); } if (a.url) URL.revokeObjectURL(a.url);
    label(a.button, 'speaker', 'Озвучить');
  }
  function label(b, icon, text) {
    b.innerHTML = I[icon]; b.append(text); b.setAttribute('aria-label', text);
  }
  async function playReady(a) { try { await a.audio.play(); if (speaking === a) { a.phase = 'playing'; label(a.button, 'stop', 'Остановить'); } } catch { if (speaking === a) { a.phase = 'ready'; label(a.button, 'speaker', 'Голос готов, включить'); } } }
  async function speak(text, button) {
    resetSpeech(); const seq = speechGen, a = { button, phase: 'loading' }; speaking = a; label(button, 'stop', 'Готовлю голос');
    try { const blob = await adapter.speak(text); if (seq !== speechGen || destroyed) return; a.url = URL.createObjectURL(blob); a.audio = new Audio(a.url); a.phase = 'ready'; a.audio.addEventListener('ended', () => { if (speaking === a) resetSpeech(); }, { once: true }); await playReady(a); }
    catch (e) { if (seq === speechGen && speaking === a) { resetSpeech(); label(button, 'speaker', ['TTS_UNAVAILABLE', 'VOICE_UNAVAILABLE'].includes(e?.code) ? 'Голос не подключён' : 'Не удалось озвучить, повторить'); } }
  }
  function recordedSpeak(answer) {
    resetSpeech(); const { card, button, clip } = answer;
    const audio = el('audio'); audio.hidden = true; audio.preload = 'none'; audio.src = String(clip);
    card.append(audio); const a = { button, audio, phase: 'loading', recorded: true }; speaking = a;
    button.title = 'Записанный русский голос'; label(button, 'stop', 'Остановить');
    audio.addEventListener('ended', () => { if (speaking === a) resetSpeech(); }, { once: true });
    audio.addEventListener('error', () => { if (speaking === a) { resetSpeech(); answer.clip = null; note.textContent = 'Запись не загрузилась. Нажмите «Озвучить» ещё раз для голоса браузера.'; } }, { once: true });
    // play() called synchronously from the user's tap; no external service or fetch before it.
    playReady(a);
  }
  function browserSpeak(text, button, allowRemote) {
    resetSpeech(); const a = { button, phase: 'loading', browser: true }; speaking = a; label(button, 'stop', 'Остановить');
    const status = reader.start(text, {
      allowRemote,
      onStart() { if (speaking === a) { a.phase = 'playing'; label(button, 'stop', 'Остановить'); } },
      onEnd() { if (speaking === a) resetSpeech(); },
      onError() { if (speaking === a) { resetSpeech(); note.textContent = 'Голос не запустился. Нажмите «Озвучить» или продолжите текстом.'; } }
    });
    if (status !== 'started' && speaking === a) { resetSpeech(); return status; }
    return status;
  }
  function askBrowserConsent(card, message, button) {
    resetSpeech(); const c = el('div', 'consent', 'Локальный русский голос недоступен. Голосовой сервис браузера может получить и обработать текст ответа. Ваши сообщения, контакты и заполненный бриф не передаются. Разрешить озвучивание ответов до закрытия страницы?'), row = el('div'), yes = el('button', '', 'Разрешить озвучку'), no = el('button', '', 'Только текст'); yes.type = no.type = 'button';
    yes.onclick = () => { c.remove(); remoteSpeechAllowed = true; browserSpeak(message, button, true); };
    no.onclick = () => { c.remove(); button.focus(); }; row.append(yes, no); c.append(row); card.append(c); c.scrollIntoView({ block: 'nearest' }); yes.focus({ preventScroll: true });
  }
  function requestBrowserSpeech(answer, automatic = false) {
    const { card, message, button } = answer;
    if (destroyed || host.dataset.open !== 'true' || !card.isConnected) return;
    if (speaking?.button === button) { if (!automatic) { if (speaking.phase === 'ready') playReady(speaking); else resetSpeech(); } return; }
    if (answer.clip) { recordedSpeak(answer); return; }
    if (!reader.available || !message) { if (!automatic) note.textContent = 'Для этого ответа голос недоступен. Ответ доступен текстом.'; return; }
    if (reader.hasLocal() || remoteSpeechAllowed) {
      const status = browserSpeak(message, button, remoteSpeechAllowed);
      if (status === 'consent-required' && !automatic) askBrowserConsent(card, message, button);
      else if (status === 'unavailable' && !automatic) note.textContent = 'Голос недоступен в этом браузере.';
      return;
    }
    if (!automatic) askBrowserConsent(card, message, button);
  }
  function updateAutoRead() {
    autoReadButton.setAttribute('aria-pressed', String(autoRead));
    const text = autoRead ? 'Выключить автоозвучку' : 'Включить автоозвучку';
    autoReadButton.setAttribute('aria-label', text); autoReadButton.title = autoRead ? 'Автоозвучка включена' : 'Автоозвучка выключена';
    autoReadButton.style.opacity = autoRead ? '1' : '.55';
    autoReadButton.style.background = autoRead ? 'var(--press)' : '';
  }
  autoReadButton.addEventListener('click', () => {
    autoRead = !autoRead; updateAutoRead();
    if (!autoRead) { resetSpeech(); note.textContent = idleNote(); return; }
    if (lastPublicAnswer?.card.isConnected && speaking?.button !== lastPublicAnswer.button) requestBrowserSpeech(lastPublicAnswer);
    else note.textContent = 'Автоозвучка включена. Если браузер блокирует автовоспроизведение, нажмите «Озвучить» в ответе.';
  });
  function speechButton(card, text, result) {
    if (faq) {
      const message = publicSpeechText(result, !!card.dataset.copy), button = el('button', 'tts');
      button.type = 'button'; label(button, 'speaker', 'Озвучить'); card.append(button);
      const clip = current === 'course' && message ? fixedClipFor(message) : null;
      const answer = { card, message, button, clip };
      if (clip) button.title = 'Записанный русский голос'; lastPublicAnswer = answer;
      button.onclick = () => requestBrowserSpeech(answer);
      if (!clip && (!reader.available || !message)) { button.title = 'Голос недоступен для этого ответа'; }
      if (autoRead && message) queueMicrotask(() => requestBrowserSpeech(answer, true));
      return;
    }
    if (current !== 'owner' || !adapter.voiceAvailable || typeof adapter.speak !== 'function' || text.length > 500) return;
    const b = el('button', 'tts'); b.type = 'button'; label(b, 'speaker', 'Озвучить'); card.append(b);
    b.onclick = () => {
      if (speaking?.button === b) return speaking.phase === 'ready' ? playReady(speaking) : resetSpeech();
      resetSpeech(); const c = el('div', 'consent', 'Текст ответа уйдёт внешнему голосовому сервису и может храниться по его правилам. Не озвучивай личное.'), row = el('div'), yes = el('button', '', 'Озвучить'), no = el('button', '', 'Отмена'); yes.type = no.type = 'button';
      yes.onclick = () => { c.remove(); speak(text, b); }; no.onclick = () => { c.remove(); b.focus(); }; row.append(yes, no); c.append(row); card.append(c); c.scrollIntoView({ block: 'nearest' }); yes.focus({ preventScroll: true });
    };
  }
  /* voice input: local recording, only when the adapter sets recording:true */
  function discard() { audio = null; if (audioURL) { URL.revokeObjectURL(audioURL); audioURL = null; } player.removeAttribute('src'); voice.hidden = true; update(); }
  function stopRecord(keep = true) { const a = recording; recording = null; if (!a) return; a.keep = keep; a.recorder.stop(); a.stream.getTracks().forEach(t => t.stop()); clearTimeout(a.timer); mic.dataset.recording = 'false'; mic.innerHTML = I.mic; mic.setAttribute('aria-label', 'Записать голосовое'); note.textContent = idleNote(); update(); }
  function stopDictation() { const a = dictation; dictation = null; if (!a) return; clearTimeout(a.timer); try { a.recognition.abort(); } catch {} mic.dataset.recording = 'false'; mic.innerHTML = I.mic; mic.setAttribute('aria-label', 'Диктовать сообщение'); note.textContent = idleNote(); update(); }
  function startDictation() {
    if (dictation) { stopDictation(); return; }
    if (!nativeDictation) { note.textContent = 'Диктовка недоступна. Используйте микрофон клавиатуры или напишите.'; return; }
    // Native browser recognition may use its vendor's cloud. Explicit consent precedes every start.
    if (!globalThis.confirm('Распознавание голоса выполняет браузер; запись может обрабатываться его голосовым сервисом. Не диктуйте личные данные. Продолжить?')) return;
    resetSpeech(); const base = input.value.trim(), gen = generation; let recognition;
    try { recognition = new browserSTT(); recognition.lang = 'ru-RU'; recognition.interimResults = false; recognition.continuous = false; } catch { note.textContent = 'Диктовка недоступна. Используйте микрофон клавиатуры.'; return; }
    const a = { recognition, timer: null, got: false, error: false }; dictation = a;
    recognition.onresult = e => { if (dictation !== a || gen !== generation || host.dataset.open !== 'true') return; const text = [...e.results].map(r => r[0]?.transcript || '').join(' ').trim(); if (text) { a.got = true; input.value = [base, text].filter(Boolean).join(' ').slice(0,2000); grow(); } };
    recognition.onerror = e => { if (dictation !== a) return; a.error = true; note.textContent = ['not-allowed','service-not-allowed'].includes(e.error) ? 'Микрофон не разрешён. Используйте диктовку клавиатуры или напишите.' : 'Не распознано. Можно написать или использовать диктовку клавиатуры.'; };
    recognition.onend = () => { if (dictation !== a) return; clearTimeout(a.timer); dictation = null; mic.dataset.recording = 'false'; mic.innerHTML = I.mic; mic.setAttribute('aria-label', 'Диктовать сообщение'); if (!a.error) note.textContent = a.got ? 'Проверьте текст и отправьте.' : 'Речь не распознана. Попробуйте ещё раз или напишите.'; update(); };
    try { recognition.start(); mic.dataset.recording = 'true'; mic.innerHTML = I.stop; mic.setAttribute('aria-label', 'Остановить диктовку'); note.textContent = 'Слушаю. Текст появится в поле, ничего не отправится автоматически.'; a.timer = setTimeout(() => { if (dictation === a) try { recognition.stop(); } catch { stopDictation(); } }, 25000); update(); } catch { stopDictation(); note.textContent = 'Микрофон недоступен. Используйте диктовку клавиатуры.'; }
  }
  mic.addEventListener('click', async () => {
    if (faq) return startDictation();
    if (!canRecord) return; if (recording) return stopRecord();
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) { note.textContent = 'Запись голоса недоступна в этом браузере.'; return; }
    resetSpeech(); discard(); pendingStart = true; update(); const gen = generation;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); if (destroyed || gen !== generation || host.dataset.open !== 'true') { stream.getTracks().forEach(t => t.stop()); return; }
      const recorder = new MediaRecorder(stream), chunks = [], a = { recorder, stream, keep: true }; recording = a;
      recorder.addEventListener('dataavailable', e => { if (e.data.size) chunks.push(e.data); });
      recorder.addEventListener('stop', () => { if (!a.keep || destroyed || gen !== generation) return; audio = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }); audioURL = URL.createObjectURL(audio); player.src = audioURL; voice.hidden = false; note.textContent = 'Запись готова. Прослушай и отправь.'; update(); });
      recorder.start(); a.timer = setTimeout(() => { if (recording === a) stopRecord(); }, 60000); mic.dataset.recording = 'true'; mic.innerHTML = I.stop; mic.setAttribute('aria-label', 'Остановить запись'); note.textContent = 'Идёт запись, до 60 секунд.';
    } catch { note.textContent = 'Микрофон не включился. Можно написать сообщение.'; } finally { pendingStart = false; update(); }
  });
  $('.voice button').addEventListener('click', () => { discard(); note.textContent = idleNote(); });

  /* open, close, surface */
  function open() {
    if (destroyed || host.dataset.open === 'true') return; clearTimeout(hideTimer); panel.hidden = false; panel.inert = false; host.dataset.open = 'true'; launch.setAttribute('aria-expanded', 'true'); launch.inert = true; void panel.offsetWidth; panel.dataset.visible = 'true'; live(); if (view === 'home') hero.play('wave');
    if (fine.matches) input.focus({ preventScroll: true });
  }
  function close() {
    if (destroyed || host.dataset.open !== 'true') return; host.dataset.open = 'false'; launch.inert = false; launch.setAttribute('aria-expanded', 'false'); panel.inert = true; panel.dataset.visible = 'false'; launch.focus({ preventScroll: true }); resetSpeech(); stopDictation(); stopRecord(false); live();
    hideTimer = setTimeout(() => { if (host.dataset.open !== 'true') { panel.hidden = true; if (view === 'usage') show(beforeUsage); } }, 340);
  }
  function setSurface(next) {
    if (!SURFACES[next]) throw Error('Unknown Nox surface');
    generation++; busy = false; clearTimeout(waitTimer); resetSpeech(); stopDictation(); stopRecord(false); discard(); current = next; autoRead = false; remoteSpeechAllowed = false; lastPublicAnswer = null; updateAutoRead(); used = new Set(); input.value = ''; grow(); log.replaceChildren(); usageNode?.remove(); usageNode = null; beforeUsage = 'home';
    const s = SURFACES[next]; $('.scope').textContent = s.title; $('.home h3').textContent = s.headline; $('.home p').textContent = s.intro; input.placeholder = 'Напиши Nox'; note.textContent = idleNote(); mic.hidden = !canRecord; if (nativeDictation) mic.setAttribute('aria-label', 'Диктовать сообщение'); face.play('idle'); show('home'); setTopics(); update();
  }

  /* Nox follows the cursor on the first screen and looks at the text being typed */
  const settle = ms => { clearTimeout(gazeTimer); gazeTimer = setTimeout(() => { hero.play('idle'); if (!busy) face.play('idle'); }, ms); };
  function gaze(e) { if (host.dataset.open !== 'true' || view !== 'home') return; const r = $('.hero').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .4; if (Math.hypot(x, y) < r.width * .16) return; hero.look(Math.round(((Math.atan2(x, -y) * 180 / Math.PI + 360) % 360) / 22.5) % 16); settle(1800); }
  if (fine.matches) window.addEventListener('pointermove', gaze, { passive: true });

  /* the launcher climbs above sticky page elements listed in `avoid` (CSS selectors) */
  let lift = 0, liftFrame = 0; const liftTimers = new Set();
  function measureLift() {
    liftFrame = 0; if (destroyed || !avoid.length) return;
    const w = launch.offsetWidth, h = launch.offsetHeight, cs = getComputedStyle(launch), right = innerWidth - parseFloat(cs.right), base = innerHeight - parseFloat(cs.bottom);
    const rects = avoid.flatMap(s => [...document.querySelectorAll(s)]).filter(n => { const c = getComputedStyle(n); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && c.pointerEvents !== 'none'; }).map(n => n.getBoundingClientRect()).filter(r => r.width && r.top < innerHeight && r.bottom > 0 && r.right > right - w - 8 && r.left < right + 8).sort((a, b) => b.top - a.top);
    let next = 0; for (const r of rects) if (r.bottom > base - next - h - 24 && r.top < base - next + 8) next = Math.max(next, base - r.top + 12);
    next = Math.min(next, Math.max(0, innerHeight - h - 100)); if (Math.abs(next - lift) > 1) { lift = next; host.style.setProperty('--nox-lift', lift + 'px'); }
  }
  const queueLift = () => { if (!liftFrame) liftFrame = requestAnimationFrame(measureLift); };
  const settleLift = () => { queueLift(); liftTimers.forEach(clearTimeout); liftTimers.clear(); const t = setTimeout(() => { liftTimers.delete(t); queueLift(); }, 420); liftTimers.add(t); };
  const liftWatch = avoid.length ? new MutationObserver(settleLift) : null;
  if (avoid.length) { liftWatch.observe(document.body, { childList: true }); document.addEventListener('transitionend', queueLift, true); window.addEventListener('scroll', settleLift, { passive: true }); window.addEventListener('resize', settleLift); settleLift(); }

  const viewport = window.visualViewport;
  function syncViewport() { const h = viewport?.height || innerHeight, k = Math.max(0, innerHeight - h - (viewport?.offsetTop || 0)); host.style.setProperty('--nox-vh', h + 'px'); host.style.setProperty('--nox-keyboard', k + 'px'); host.dataset.keyboard = String(k > 80); }
  viewport?.addEventListener('resize', syncViewport); viewport?.addEventListener('scroll', syncViewport); window.addEventListener('resize', syncViewport); syncViewport();
  const keys = e => { host.dataset.keys = String(e.type === 'keydown' && (e.key === 'Tab' || host.dataset.keys === 'true')); };
  window.addEventListener('keydown', keys, true); window.addEventListener('pointerdown', keys, true); document.addEventListener('visibilitychange', live);
  launch.addEventListener('click', open); $('.close').addEventListener('click', close); $('.scrim').addEventListener('click', close); stats.addEventListener('click', openUsage); back.addEventListener('click', closeUsage);
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && host.dataset.open === 'true') { e.stopPropagation(); view === 'usage' ? closeUsage() : close(); } });
  $('.capsule').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) { e.preventDefault(); input.focus(); } });
  input.addEventListener('input', () => { grow(); update(); hero.look(9); if (!busy) face.look(8); settle(1400); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('.capsule').requestSubmit(); } });
  topics.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && topics.scrollWidth > topics.clientWidth) { e.preventDefault(); topics.scrollLeft += e.deltaY; } }, { passive: false });
  $('.capsule').addEventListener('submit', e => { e.preventDefault(); if (send.disabled) return; const text = input.value.trim(); input.value = ''; grow(); submit(text); });
  peek.load(); setSurface(surface);
  return {
    host, open, close, setSurface,
    showUsage() { if (canUsage()) { open(); openUsage(); } },
    setDraft(text) { input.value = String(text).slice(0, 2000); grow(); update(); },
    destroy() { destroyed = true; reader.dispose(); liftWatch?.disconnect(); cancelAnimationFrame(liftFrame); liftTimers.forEach(clearTimeout); document.removeEventListener('transitionend', queueLift, true); window.removeEventListener('scroll', settleLift); window.removeEventListener('resize', settleLift); viewport?.removeEventListener('resize', syncViewport); viewport?.removeEventListener('scroll', syncViewport); window.removeEventListener('resize', syncViewport); window.removeEventListener('pointermove', gaze); window.removeEventListener('keydown', keys, true); window.removeEventListener('pointerdown', keys, true); document.removeEventListener('visibilitychange', live); [hideTimer, gazeTimer, waitTimer].forEach(clearTimeout); [peek, face, hero].forEach(c => c.stop()); generation++; resetSpeech(); stopDictation(); stopRecord(false); discard(); host.remove(); }
  };
}
