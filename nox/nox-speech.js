/** Browser TTS only. Never fetches, handles raw user input, or chooses a paid model. */
const RU = /^ru(?:[-_]|$)/i;
const maxChars = 1200;
const briefQuestions = [
  'Что хотите получить: сайт, дизайн, рекламу, продажи или другое?',
  'Какой у вас продукт или ниша, какой результат сейчас нужен?',
  'Что уже есть и что мешает достижению цели?',
  'Какой желаемый срок и ограничения проекта? Если не знаете, так и напишите.'
];
function clean(text) {
  return String(text || '').replace(/\n+Источник:\s*https?:\/\/\S+\s*$/u, '')
    .replace(/https?:\/\/[^\s]+/gu, 'ссылка в ответе')
    .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/giu, 'контакт в ответе')
    .replace(/(^|\s)@[a-z\d_]{4,}/giu, '$1контакт в ответе')
    .replace(/(?:\+\d[\s().-]*){1}(?:\d[\s().-]*){9,}/gu, 'контакт в ответе')
    .replace(/\s+/gu, ' ').trim().slice(0, maxChars);
}
/** Only the deterministic public adapter is eligible. A brief is replaced by a fixed prompt, not quoted. */
export function publicSpeechText(result, renderedCopy = false) {
  if (result?.local !== true) return null;
  const raw = String(result.text || '');
  if (result.source === 'dsx-brief') {
    if (result.copyText || result.telegram || renderedCopy) return 'Бриф готов. Проверьте текст в чате.';
    const step = raw.match(/(?:^|\n)([1-4])\/4\./u);
    if (step) return briefQuestions[Number(step[1]) - 1];
    if (/^Бриф отменён\./u.test(raw)) return 'Бриф отменён. Ничего не отправлялось.';
    return 'Продолжите в чате. Ответы остаются в этой вкладке.';
  }
  if (result.source !== 'public-faq') return null;
  if (result.copyText || result.telegram || renderedCopy || /(?:Черновик брифа готов|Проверьте бриф):/u.test(raw)) return 'Бриф готов. Проверьте текст в чате.';
  return clean(raw) || null;
}
export function splitSpeech(text) {
  const words = text.match(/\S+/gu) || []; const chunks = []; let part = '';
  for (const word of words) {
    if (part && part.length + word.length + 1 > 190) { chunks.push(part); part = ''; }
    if (word.length > 190) { if (part) { chunks.push(part); part = ''; } for (let i=0;i<word.length;i+=190) chunks.push(word.slice(i,i+190)); }
    else part += (part ? ' ' : '') + word;
  }
  if (part) chunks.push(part); return chunks;
}
export function createBrowserReader({
  synth=globalThis.speechSynthesis, Utterance=globalThis.SpeechSynthesisUtterance,
  setTimer=globalThis.setTimeout, clearTimer=globalThis.clearTimeout
} = {}) {
  const available = !!synth && typeof synth.speak === 'function' && typeof synth.getVoices === 'function' && typeof Utterance === 'function';
  let voices = [], active = null;
  const refresh = () => { if (!available) return []; try { voices = [...synth.getVoices()]; } catch { voices = []; } return voices; };
  const select = () => {
    const list = refresh().filter(v => RU.test(v.lang || ''));
    const local = list.find(v => v.localService === true);
    return local ? { voice:local, local:true } : { voice:list[0] || null, local:false };
  };
  if (available) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }
  function stop() {
    const job=active; active=null;
    if (!job) return;
    if (job.timer !== undefined) clearTimer(job.timer);
    try { synth.cancel(); } catch {}
  }
  function start(text,{allowRemote=false, onStart=()=>{}, onEnd=()=>{}, onError=()=>{}}={}) {
    if (!available) return 'unavailable';
    const chosen=select(); if(!chosen.local&&!allowRemote) return 'consent-required';
    const chunks=splitSpeech(text); if (!chunks.length) return 'unavailable';
    stop(); const job={ started:false, finished:0, units:[], timer:undefined }; active=job;
    function fail() { if (active!==job) return; stop(); onError(); }
    try {
      job.units=chunks.map(chunk=>{
        const u=new Utterance(chunk); u.lang='ru-RU'; if(chosen.voice)u.voice=chosen.voice; u.rate=1;
        u.onstart=()=>{ if(active!==job||job.started)return; job.started=true; if(job.timer!==undefined)clearTimer(job.timer); onStart(); };
        u.onerror=fail;
        u.onend=()=>{ if(active!==job)return; if(++job.finished===job.units.length){ if(job.timer!==undefined)clearTimer(job.timer); active=null; onEnd(); } };
        return u;
      });
      // Queue all chunks synchronously during the user's click (important on iOS Safari).
      // A missing voice may use browser default according to its provider policy; consent is required.
      if(synth.paused) synth.resume?.();
      for(const unit of job.units) { if(active!==job)break; synth.speak(unit); }
      if(active===job&&!job.started) job.timer=setTimer(()=>{ if(active===job&&!job.started)fail(); },6000);
      return 'started';
    } catch { fail(); return 'error'; }
  }
  return {available,refresh,hasLocal:()=>available&&select().local,start,stop,dispose(){stop();synth?.removeEventListener?.('voiceschanged',refresh);}};
}
