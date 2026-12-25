/** Reusable isolated web widget. Demo adapter makes no network requests. */
export const SURFACES = Object.freeze({
 dsx:{title:'DSX · клиент',greeting:'Привет! Расскажите, чем могу помочь с вашим проектом.',prompts:['Обсудить проект','Как мы работаем','Стоимость'],scope:'Клиент'},
 student:{title:'DSX · Education',greeting:'Привет! Что хочешь разобрать по обучению в DSX?',prompts:['Курсы DSX','Точка роста','Как связаться'],scope:'Ученик DSX'},
 course:{title:'Сайт курса',greeting:'Привет! Что хочешь разобрать по материалам курса?',prompts:['Программа курса','Кому подойдёт','Стоимость'],scope:'Ученик курса'}
});
export const DEMO_ADAPTER=Object.freeze({
 live:false,
 async send({text,audio,surface}){
  await new Promise(r=>setTimeout(r,350));
  const mode=SURFACES[surface]?.scope || 'Демо';
  const sample=String(text||"").trim().slice(0,200);
  return {text:audio?'Голосовая запись добавлена только в этот локальный сеанс. Распознавание и отправка не подключены.':`[${mode} · ДЕМО] Я получил: «${sample}». Это локальный тестовый ответ; сообщение не отправлялось в ИИ.`,local:true};
 }
});
const CSS=`
.mic[hidden],.usage[hidden]{display:none!important}

:host{all:initial;color-scheme:dark;--base:#242526;--ink:#f4f4f2;--muted:#a6a6a3;--faint:#7d7e7c;--mint:#c6f4ce;--line:rgba(255,255,255,.075);--material:rgba(31,32,33,.98);font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased;position:fixed;right:max(28px,env(safe-area-inset-right));bottom:max(28px,env(safe-area-inset-bottom));z-index:2147480000;color:var(--ink);box-sizing:border-box;width:64px;height:64px;isolation:isolate}
*{box-sizing:border-box}button,input,textarea{font:inherit}button{cursor:pointer;-webkit-tap-highlight-color:transparent}button:disabled{opacity:.38;cursor:not-allowed}button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid var(--mint);outline-offset:3px}button:not(:disabled):active{transform:scale(.94)}button,summary{transition:background .18s ease,transform .15s ease,opacity .18s ease}
.toggle{appearance:none;display:grid;place-items:center;width:64px;height:64px;padding:0;border:1px solid rgba(255,255,255,.12);border-radius:24px;background:linear-gradient(180deg,#38393a,#212223);box-shadow:0 12px 30px -10px #13161466,inset 0 1px 0 #ffffff17;position:absolute;right:0;bottom:0;overflow:hidden}.toggle img{width:45px;height:52px;object-fit:contain;filter:drop-shadow(0 3px 4px #0005);transform:translateY(2px);transition:transform .28s cubic-bezier(.2,.8,.2,1)}.toggle:hover img{transform:translateY(-2px)}.toggle:hover{background:#3a3b3d}.toggle::after{content:'';position:absolute;top:7px;right:7px;width:7px;height:7px;border-radius:50%;background:var(--mint);box-shadow:0 0 0 2px #292b2c}
.panel[hidden]{display:none!important}.panel{position:absolute;bottom:80px;right:0;width:400px;max-width:calc(100vw - 32px);height:min(588px,calc(100dvh - 130px));min-height:300px;display:flex;flex-direction:column;overflow:hidden;border-radius:36px;border:1px solid #ffffff0f;background:var(--material);box-shadow:0 22px 65px -12px #080a0a65,0 1px 4px #16191833,inset 0 1px 0 #ffffff0a;backdrop-filter:blur(24px) saturate(115%);transform-origin:bottom right;opacity:0;transform:translateY(12px) scale(.96);pointer-events:none;transition:opacity .22s ease,transform .28s cubic-bezier(.18,.72,.24,1)}.panel[data-visible=true]{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}

header{height:74px;padding:17px 19px 13px 22px;display:flex;align-items:center;gap:12px;flex-shrink:0;position:relative}.meta{flex:1;min-width:0}.meta h2{margin:0;font-size:20px;line-height:1.15;letter-spacing:-.04em;font-weight:650}.meta .scope{margin:4px 0 0;color:var(--muted);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.status{display:inline-flex;align-items:center;gap:6px;color:#b2b4b1;font-size:10px;font-weight:550;white-space:nowrap;margin-right:2px}.status::before{content:'';width:5px;height:5px;background:#a4a7a4;border-radius:50%}.status[data-live=true]::before{background:var(--mint)}.close{width:38px;height:38px;border:0;border-radius:50%;background:#ffffff09;color:#b7b9b6;display:grid;place-items:center;flex-shrink:0}.close:hover{background:#ffffff15;color:#fff}.svg{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.close .svg{width:18px;height:18px}
.history{flex:1;min-height:0;overflow:auto;scrollbar-color:#555 transparent;display:flex;flex-direction:column;gap:9px;padding:12px 18px 8px;scroll-padding-bottom:12px;overscroll-behavior:contain}
.intro{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;min-height:194px;text-align:center;padding:6px 12px 16px}.intro[hidden]{display:none}.intro img{width:108px;height:132px;object-fit:contain;filter:drop-shadow(0 10px 12px #0003);animation:idle 5.2s ease-in-out infinite;flex-shrink:0}.intro h3{margin:11px 0 5px;max-width:260px;line-height:1.1;letter-spacing:-.05em;font-size:27px;font-weight:630;text-wrap:balance}.intro p{margin:1px 0 0;max-width:250px;line-height:1.45;letter-spacing:-.01em;color:var(--muted);font-size:13px;text-wrap:pretty}@keyframes idle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.message{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;max-width:91%;font-size:14px;letter-spacing:-.012em;line-height:1.5;padding:11px 14px;border-radius:21px;flex-shrink:0}.message.bot{color:#e8e8e7;align-self:flex-start;background:#ffffff0b;border-bottom-left-radius:7px}.message-text{display:block}.tts-action{appearance:none;display:inline-grid;place-items:center;width:34px;height:30px;border:0;border-radius:12px;margin:6px -5px -5px 0;background:transparent;color:#aab1a9}.tts-action .svg{width:17px;height:17px}.tts-action:hover:not(:disabled){background:#ffffff0b;color:var(--mint)}.tts-action:disabled{opacity:.36}.tts-action[data-playing=true]{color:var(--mint)}.tts-consent{border-top:1px solid var(--line);margin-top:7px;padding-top:8px;font-size:11px;color:#aeb3ae}.tts-consent button{background:#ffffff0c;color:#e3e5e1;border:0;border-radius:7px;font-size:11px;padding:8px 10px;margin:7px 5px 0 0}.tts-consent button:first-of-type{background:var(--mint);color:#24382a}.message.user{color:#e6f4e8;align-self:flex-end;background:#4a6650;border-bottom-right-radius:7px}.prompts{display:flex;flex-direction:column;gap:1px;padding:0 23px 10px;flex-shrink:0}.prompts[hidden]{display:none}.prompts button{padding:10px 0;display:flex;align-items:center;justify-content:space-between;gap:14px;border:0;border-bottom:1px solid var(--line);background:transparent;color:#d9dad7;font-size:13px;text-align:left;letter-spacing:-.01em}.prompts button:last-child{border-bottom:0}.prompts button svg{width:16px;height:16px;color:#91958f;flex-shrink:0}.prompts button:hover{color:var(--mint)}.prompts button:hover svg{color:var(--mint)}
.usage{margin:0 19px 8px;border-top:1px solid var(--line);padding:0 3px;flex-shrink:0;color:#a6a7a3}.usage[hidden]{display:none}.usage summary{list-style:none;padding:10px 0;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;cursor:pointer}.usage summary::-webkit-details-marker{display:none}.usage summary span{display:inline-flex;gap:7px;align-items:center}.usage summary .svg{width:16px;height:16px;flex-shrink:0}.usage summary .chev{width:14px;height:14px;transition:transform .2s ease}.usage[open] summary .chev{transform:rotate(180deg)}.usage summary:hover{color:#fff}/* Expanded usage becomes a dedicated in-panel view rather than squeezing the chat. */
.panel[data-usage=true] .history,.panel[data-usage=true] .prompts{display:none!important}.panel[data-usage=true] .usage{display:flex;flex-direction:column;flex:1 1 0;min-height:0;overflow:hidden;padding:0 3px;margin:0 19px 8px}.panel[data-usage=true] .usage summary{flex:0 0 auto;padding:13px 0}.panel[data-usage=true] .usage-content{flex:1 1 0;max-height:none;min-height:0;overflow:auto;overscroll-behavior:contain;padding-bottom:7px}.panel[data-usage=true] .usage-content .agent-row:last-child{padding-bottom:10px}.usage-content{max-height:168px;overflow:auto;scrollbar-width:thin;padding-bottom:7px}.usage-content p{font-size:11px;color:#a7aaa6;margin:0 0 8px}.usage-content dl{display:grid;grid-template-columns:1fr auto;gap:5px 16px;margin:0;padding:0 0 6px;font-size:11px;font-variant-numeric:tabular-nums}.usage-content dt{color:#cfd1ce}.usage-content dd{margin:0;color:#a4a7a3}.agent-row{display:flex;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding:7px 0;font-size:11px}.agent-row b{font-weight:550;color:#d1d2cf}.agent-row small{display:block;color:#9da09c;font-size:10px}.agent-row .agent-value{font-variant-numeric:tabular-nums;text-align:right;color:#b7bbb7;white-space:nowrap}
.notice{color:var(--muted);font-size:10px;line-height:1.35;margin:0 13px 7px;padding:0 9px;min-height:14px;text-wrap:pretty;flex-shrink:0;overflow-wrap:anywhere}.composer{flex-shrink:0;margin:0 12px 13px;padding:5px;display:flex;align-items:flex-end;gap:5px;border-radius:26px;background:#303132;box-shadow:0 0 0 1px #ffffff09,inset 0 1px 1px #0000000c;min-width:0}.composer:focus-within{box-shadow:0 0 0 1px #c6f4ce4a}.composer textarea{background:transparent;color:var(--ink);border:0;border-radius:17px;padding:10px 8px;resize:none;flex:1;min-width:0;height:43px;max-height:106px;line-height:1.4;outline:none!important;letter-spacing:-.02em}.composer textarea::placeholder{color:#a0a19d}.icon-btn{border:0;background:transparent;color:#cbcdc9;border-radius:50%;width:43px;height:43px;display:grid;place-items:center;flex-shrink:0}.icon-btn:hover:not(:disabled){background:#ffffff0d}.send{background:var(--mint);color:#203727}.send:hover:not(:disabled){background:#dcffe0}.send:disabled{background:#484b49;color:#a9aca8;opacity:.7}.mic[data-recording=true]{background:#453132;color:#f0b3b0}.voice-preview{padding:0 17px 9px;display:flex;align-items:center;gap:8px;flex-shrink:0}.voice-preview[hidden]{display:none}.voice-preview audio{max-width:100%;flex:1;min-width:0;width:180px;height:35px}.voice-preview button{height:34px;padding:0 9px;font-size:11px;background:#ffffff0b;color:#e4efe5;border:0;border-radius:10px}.voice-preview button:hover{background:#ffffff15}
@media(max-height:650px){.intro img{height:95px;width:79px}.intro h3{font-size:22px}.intro{min-height:150px;padding:0 8px 6px}.history{padding-top:2px}.panel{border-radius:28px}.prompts button{padding:8px 0}header{height:60px;padding-top:10px}.usage{margin-bottom:5px}}
@media(max-width:480px){:host{right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:60px;height:60px}.toggle{width:60px;height:60px;border-radius:21px}.toggle img{width:42px;height:49px}.panel{position:fixed;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:auto;max-width:none;height:min(630px,calc(100dvh - 20px - env(safe-area-inset-bottom)));border-radius:32px;transform-origin:bottom center;box-shadow:0 18px 60px #080a0a55}.panel::before{content:'';position:absolute;top:6px;left:calc(50% - 15px);width:30px;height:3px;background:#ffffff2c;border-radius:3px;pointer-events:none}:host([data-open=true]) .toggle{display:none}header{height:74px;padding:19px 15px 10px 21px}.composer textarea{font-size:16px}.close,.icon-btn{width:44px;height:44px}.usage summary{min-height:40px}.prompts button{min-height:44px}.intro h3{font-size:29px}}
/* NOX glass material v0.3: optical edge and real backdrop, no native-iOS claims. */
:host{--ink:#f7f9f7;--muted:#e1e7e2;--faint:#bfcac3;--mint:#c8f4d0;--line:rgba(255,255,255,.15);--material:rgba(18,28,30,.73)}
.panel{background:linear-gradient(143deg,rgba(244,255,249,.15),rgba(225,252,239,.018) 37%,rgba(8,18,24,.13) 76%,rgba(188,220,217,.07)),var(--material);border:1px solid rgba(241,255,250,.34);box-shadow:0 24px 70px -18px rgba(13,28,31,.46),0 3px 14px rgba(29,53,53,.13),0 0 0 1px rgba(15,31,31,.13),inset 0 1px 0 rgba(255,255,255,.31),inset -1px -1px 0 rgba(208,239,231,.12);-webkit-backdrop-filter:blur(29px) saturate(138%);backdrop-filter:blur(29px) saturate(138%);isolation:isolate}
.panel::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;border:1px solid transparent;background:linear-gradient(135deg,rgba(255,255,255,.18),transparent 25%,transparent 80%,rgba(212,249,230,.12)) border-box;mask:linear-gradient(#fff 0 0) padding-box,linear-gradient(#fff 0 0);mask-composite:exclude;z-index:5}
.toggle{background:linear-gradient(145deg,#effff728,#f6fff30b 42%,#13252440),rgba(20,35,37,.62);border:1px solid #ecfff18a;box-shadow:0 11px 26px -10px #0f29295e,inset 0 1px 0 #f6fff58a,inset -1px -1px 0 #d9ffec26;-webkit-backdrop-filter:blur(18px) saturate(130%);backdrop-filter:blur(18px) saturate(130%)}
.toggle:hover{background:linear-gradient(145deg,#effff738,#f6fff30c 42%,#13252440),rgba(20,35,37,.63)}
.toggle::after{background:var(--mint);box-shadow:0 0 0 2px #172d3290,0 0 8px #c8f4d07a}
.meta .scope{color:#d2ddd7}.status{color:#e0e7e3}.status::before{background:#d0d7d2}.status[data-live=true]::before,.panel[data-listening=true] .status::before{background:var(--mint);box-shadow:0 0 7px #c8f4d0a6}
.close{background:#d9f3e719;box-shadow:inset 0 1px 0 #edfdf320;color:#edf4ee}.close:hover{background:#ebfff42b;color:#fff}
.mascot{position:relative;width:158px;height:145px;display:grid;place-items:center;flex-shrink:0;isolation:isolate}
.mascot::before{content:'';position:absolute;z-index:-1;inset:8px 7px -5px;border-radius:50%;background:radial-gradient(ellipse at 50% 50%,rgba(174,245,190,.23),rgba(157,226,194,.06) 45%,transparent 68%)}
.mascot::after{content:'';position:absolute;z-index:-1;width:123px;aspect-ratio:1;border:1px solid rgba(218,255,229,.15);border-right-color:rgba(206,255,222,.62);border-radius:50%;transform:rotate(-26deg);animation:orbit 12s linear infinite;box-shadow:inset 0 0 18px #d1ffe60b}
@keyframes orbit{to{transform:rotate(334deg)}}
.panel[data-listening=true] .mascot::after{border-color:rgba(202,249,210,.62);border-bottom-color:rgba(202,249,210,.14);animation:orbit 1.8s linear infinite;box-shadow:0 0 13px #c8f4d033}
.panel[data-listening=true] .mascot::before{background:radial-gradient(ellipse,rgba(174,245,190,.34),rgba(157,226,194,.1) 45%,transparent 68%)}
.intro .mascot img{width:108px;height:132px}.intro h3{margin-top:8px}.intro p{color:#e0e9e3}
.prompts button{color:#edf4ef;border-color:#e4ffec27}.prompts button svg{color:#c8d6cc}.prompts button:hover{color:var(--mint)}
.message.bot{background:#d8ece118;border:1px solid #e8fff20e;color:#f1f8f2}.message.user{background:rgba(116,173,133,.30);border:1px solid #d7ffe01c;color:#f0fff2}
.composer{background:linear-gradient(135deg,#d9f8e71f,#1322261f 85%);box-shadow:0 0 0 1px #e8fff131,inset 0 1px 1px #effff225,inset 0 -1px 1px #152b2d42}
.composer textarea::placeholder{color:#d5e0d8}.icon-btn{color:#eef5ef}.icon-btn:hover:not(:disabled){background:#effff41c}.send{box-shadow:0 3px 9px #080f132d,inset 0 1px 0 #ffffff6e;color:#1c3427}.send:disabled{background:#e2f5e219;color:#c0cec3;box-shadow:inset 0 1px 0 #ffffff13;opacity:1}.mic[data-recording=true]{background:#e4b7b13b;color:#ffe0de}
.notice{color:#dce7df}.usage,.usage summary{color:#d9e3dc}.usage-content p,.usage-content dt,.usage-content dd,.agent-row b,.agent-row small,.agent-row .agent-value{color:#e2ede5}.tts-action,.tts-consent{color:#e1e9e2}
@media(max-height:650px){.mascot{height:105px;width:120px}.mascot::after{width:96px}.intro .mascot img{height:95px;width:79px}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.panel{background:#283533}.toggle{background:#344441}}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.panel{background:#26322f;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#b3beb7}.toggle{background:#293c35}.composer{background:#3a4943}.message.bot{background:#3b4943}.message.user{background:#496650}.mascot::before{display:none}.mascot::after{border-color:#b7d1bd}}
/* Full-viewport hit-test surface avoids iOS clipping children of the small fixed launcher. */
:host{inset:0!important;width:auto!important;height:auto!important;pointer-events:none;isolation:auto}
.toggle{right:max(28px,env(safe-area-inset-right));bottom:max(28px,env(safe-area-inset-bottom));pointer-events:auto;touch-action:manipulation}
.panel{right:max(28px,env(safe-area-inset-right));bottom:max(108px,calc(80px + env(safe-area-inset-bottom)));pointer-events:none}
.panel[data-visible=true]{pointer-events:auto}
.panel::after{display:none}
button,summary{touch-action:manipulation}
.composer textarea{font-size:16px;touch-action:auto;-webkit-user-select:text;user-select:text;pointer-events:auto}
@media(max-width:480px){
 .toggle{right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom))}
 .panel{position:absolute;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));height:min(630px,calc(var(--nox-vh,100dvh) - 16px));max-height:calc(var(--nox-vh,100dvh) - 16px);min-height:0;transform-origin:bottom center}
 :host([data-keyboard=true]) .panel{bottom:calc(var(--nox-keyboard,0px) + 6px);height:calc(var(--nox-vh,100dvh) - 12px);max-height:calc(var(--nox-vh,100dvh) - 12px)}
 :host([data-keyboard=true]) .intro{min-height:0}
 :host([data-keyboard=true]) .mascot{display:none}
 :host([data-keyboard=true]) .prompts{display:none}
 :host([data-keyboard=true]) header{height:56px;padding-top:8px}
 :host([data-keyboard=true]) .usage{margin-bottom:3px}
 :host([data-keyboard=true]) .composer{margin-bottom:6px}
}
/* Low-chroma cool graphite; the artwork stays unchanged. */
:host{--material:rgba(22,28,34,.78);--ink:#f6faf8;--muted:#e3e9e9;--line:rgba(230,246,244,.17)}
.panel{background:linear-gradient(143deg,rgba(244,255,255,.16),rgba(226,245,249,.025) 37%,rgba(7,15,27,.13) 76%,rgba(198,234,232,.08)),var(--material)}
.composer{background:linear-gradient(135deg,#d9f6f31f,#13232c26 85%)}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.panel{background:#263039}.composer{background:#35424a}}
/* Original Nox character, living quietly in the conversation header. */
header{gap:10px}
.header-mascot{width:42px;height:46px;display:grid;place-items:center;flex:0 0 42px;border-radius:15px;position:relative;background:radial-gradient(ellipse at 50% 52%,#c9ffda2e,transparent 72%);overflow:visible}
.header-mascot img{width:35px;height:43px;object-fit:contain;filter:drop-shadow(0 3px 4px #07150d4d);animation:header-breathe 5.6s ease-in-out infinite;transform-origin:50% 85%}
@keyframes header-breathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-1.5px) scale(1.025)}}
@media(max-width:480px){header{gap:8px}.header-mascot{width:36px;height:41px;flex-basis:36px}.header-mascot img{width:31px;height:38px}}
/* Cohesive rounded optical edge: one rim, transparent graphite and clear light. */
:host{--material:rgba(23,29,35,.61)}
.panel{border:1px solid rgba(235,252,250,.33);border-radius:34px;background:linear-gradient(145deg,rgba(244,255,255,.21) 0%,rgba(228,253,250,.025) 35%,rgba(9,20,30,.12) 75%,rgba(189,225,222,.08)),var(--material);box-shadow:0 24px 64px -16px #0d161c66,0 3px 14px #131c2529,inset 0 1px 0 #f6ffff27;-webkit-backdrop-filter:blur(34px) saturate(128%);backdrop-filter:blur(34px) saturate(128%)}
.toggle{border-radius:22px;border:1px solid #e8fafa80;background:linear-gradient(145deg,#f0ffff37,#efffff0c 46%,#14242d2b),rgba(22,29,36,.57);box-shadow:0 9px 23px -10px #0b182c65,inset 0 1px 0 #f6ffff28}
.toggle::after{top:9px;right:9px;width:6px;height:6px;background:#d1f6da;box-shadow:0 0 9px 1px #b7f4cb70}
.close{box-shadow:none;background:#ddefef19}
.composer{box-shadow:0 0 0 1px #e8ffff25;background:linear-gradient(135deg,#d9f6f31f,#13232c26 85%)}
@media(max-width:480px){.panel{border-radius:32px}.toggle{border-radius:21px}}
@supports (corner-shape:squircle){.panel,.toggle,.composer,.close{corner-shape:squircle}.panel{border-radius:46px}.toggle{border-radius:29px}.composer{border-radius:34px}.close{corner-shape:round}@media(max-width:480px){.panel{border-radius:44px}.toggle{border-radius:28px}}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.panel{background:#28343b}.toggle{background:#34424b}}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.panel{background:#263039;border-color:#c4cbd0}.composer{background:#35424a}.toggle{background:#2c3941}}
.header-mascot img{display:none}.header-mascot::after{content:'';display:block;width:40px;height:44px;background-image:var(--idle-sprite);background-size:700% 100%;background-position:0 0;animation:nox-idle-frames 4.2s steps(6,end) infinite alternate}
@keyframes nox-idle-frames{to{background-position:100% 0}}
@media(max-width:480px){.header-mascot::after{width:34px;height:37px}}
/* Native details has anonymous content wrappers: make the disclosure itself the scroll surface. */
.panel[data-usage=true] .usage{display:block;flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain}
.panel[data-usage=true] .usage-content{max-height:none;min-height:0;height:auto;overflow:visible}
.panel[data-usage=true] .usage{scrollbar-width:thin;scrollbar-color:#dce7ed44 transparent}.panel[data-usage=true] .usage summary{position:sticky;top:0;z-index:1;background:rgba(41,47,56,.94);border-radius:0 0 12px 12px;padding-left:4px;padding-right:4px}.panel[data-usage=true] .usage::-webkit-scrollbar{width:3px}.panel[data-usage=true] .usage::-webkit-scrollbar-thumb{background:#dce7ed44;border-radius:4px}
/* Usage: empty state is an empty ring and a striped, unfilled track, not zero spend. */
.usage-overview{display:flex;align-items:center;gap:14px;padding:8px 0 14px}
.usage-donut{width:72px;height:72px;flex-shrink:0;border:6px solid #dfece240;border-radius:50%;display:grid;place-items:center;font-size:23px;color:#d9e8e4}
.usage-donut-copy{font-size:11px;color:#dbe7e4}.usage-donut-copy strong{font-size:15px;display:block;color:#f1faf6;margin-bottom:3px}
.agent-row{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px 0}
.agent-logo{width:32px;height:32px;object-fit:contain;display:grid;place-items:center;background:rgba(246,255,251,.08);border-radius:11px;padding:4px;color:#f0faf6;font-size:11px}
.agent-logo img{width:100%;height:100%;object-fit:contain}
.agent-track{height:5px;border-radius:6px;background:repeating-linear-gradient(120deg,#ffffff15 0 4px,#ffffff08 4px 8px);margin-top:5px}
/* Composer focus: explicit mint glass rim, unchanged dimensions and hit targets. */
.composer{position:relative;outline:1px solid transparent;outline-offset:1px;transition:box-shadow .16s ease,outline-color .16s ease,background-color .16s ease;background-color:rgba(15,35,31,.08)}
.composer:focus-within{outline-color:#cdf9d8;background-color:rgba(98,169,121,.15);box-shadow:0 0 16px 3px #a4f5c13b,inset 0 1px 0 #f3fff226,inset 0 -1px 2px #c6f4ce25}
.composer textarea{caret-color:#d6ffe0}
.composer textarea:focus::placeholder{color:#e2eee5}
@media(prefers-contrast:more){.composer:focus-within{outline-color:#e4ffeb;outline-width:2px;box-shadow:none}}
/* Final visual polish: neutral charcoal glass, warm-free backdrop, enlarged touch controls. */
:host{--material:rgba(23,25,30,.67);--ink:#f9fafb;--muted:#e2e5e9;--line:rgba(243,246,250,.16)}
.panel{width:420px;height:min(650px,calc(100dvh - 130px));border-radius:38px;background:linear-gradient(140deg,rgba(251,253,255,.16),rgba(245,248,255,.025) 39%,rgba(1,8,18,.10) 83%),var(--material);border-color:#f6fbff55;box-shadow:0 24px 70px -18px #13171d66,0 2px 10px #12151b26,inset 0 1px 0 #f7fbff31;-webkit-backdrop-filter:blur(30px) saturate(115%);backdrop-filter:blur(30px) saturate(115%)}
.toggle{background:linear-gradient(140deg,#f7fbff36,#f3f6ff08 42%,#161b221e),rgba(24,28,34,.64);border-color:#f7fbff80}
.toggle::after{top:9px;right:9px;width:6px;height:6px;background:#cdf8d8;box-shadow:0 0 6px #b8f4cd60}
header{height:82px;gap:12px;padding:15px 20px}
.header-mascot{width:49px;height:49px;flex:0 0 49px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#edf6ff21,#e9f4f50a);border:1px solid #f5fcff27;overflow:hidden}
.header-mascot::after{width:34px;height:40px}
.meta h2{font-size:22px;letter-spacing:-.03em}.meta .scope{font-size:13px;color:#e3e7ea}.status{font-size:12px}.status::before{width:6px;height:6px}
.close,.icon-btn{width:48px;height:48px}
.close{background:#e5e9ef20;color:#fff}
.mascot{width:150px;height:148px}
.mascot::after{display:none!important}.mascot::before{inset:23px 15px 9px;background:radial-gradient(ellipse,#dceee927 0%,#d1e5da0a 40%,transparent 68%)}
.intro h3{font-size:29px;font-weight:650}.intro p{font-size:15px;line-height:1.42;max-width:290px;color:#e6e9ed}
.history{padding:10px 20px}
.prompts{padding:0 22px 10px;gap:2px}.prompts button{min-height:48px;font-size:15px;color:#f1f3f5}
.usage summary{min-height:48px;font-size:14px;color:#f0f3f6}.usage-content p,.usage-content dl{font-size:13px}
.usage-donut-copy{font-size:12px}.usage-donut-copy strong{font-size:16px}
.agent-row{grid-template-columns:38px minmax(0,1fr) auto;gap:11px;font-size:14px}.agent-logo{width:36px;height:36px;padding:4px}.agent-row small{font-size:12px}
.notice{font-size:11px;color:#e4e6eb;min-height:15px}
.composer{margin:0 14px 14px;min-height:58px;padding:5px;gap:6px;background:linear-gradient(135deg,#f5f8ff18,#22273022 85%);box-shadow:0 0 0 1px #eff4ff28;border-radius:30px}
.composer:focus-within{outline-color:#cdf9d8;background-color:#62a97925;box-shadow:0 0 15px 2px #a4f5c13b,inset 0 1px 0 #f3fff226}
.composer textarea{font-size:16px;height:48px;line-height:1.35;padding:12px 8px;color:#fafcfd}
.message{font-size:16px;line-height:1.45}
@supports(corner-shape:squircle){.panel{border-radius:54px}.toggle{border-radius:30px}.composer{border-radius:39px}.header-mascot{corner-shape:round}.close{corner-shape:round}}
@media(max-width:480px){.panel{width:auto;height:min(670px,calc(var(--nox-vh,100dvh) - 16px));max-height:calc(var(--nox-vh,100dvh) - 16px);border-radius:36px}.header-mascot{width:45px;height:45px;flex-basis:45px}.header-mascot::after{width:31px;height:37px}header{height:76px;padding:14px 14px;gap:9px}.meta .scope{font-size:12px}.status{font-size:11px}.history{padding:8px 17px}.intro h3{font-size:27px}.intro p{font-size:15px}.prompts{padding:0 19px 8px}.composer{margin:0 11px 11px}.notice{font-size:11px}}
@media(max-height:650px){header{height:64px;padding-top:8px;padding-bottom:8px}.mascot{width:120px;height:105px}.intro .mascot img{width:79px;height:96px}.intro{min-height:140px}.prompts button{min-height:44px;padding:7px 0}.usage summary{min-height:44px}}
@media(max-width:480px) and (max-height:650px){:host([data-keyboard=true]) .panel{height:calc(var(--nox-vh,100dvh) - 12px);max-height:calc(var(--nox-vh,100dvh) - 12px)}:host([data-keyboard=true]) .intro{min-height:0}:host([data-keyboard=true]) .mascot{display:none}:host([data-keyboard=true]) .composer{margin-bottom:6px}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.panel{background:#2c3038}.toggle{background:#343941}}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.panel{background:#272c34;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#c4cbd0}.composer{background:#393f48}.toggle{background:#2e343d}}
/* v0.35 Usage is a deliberate second view, not a chat accordion or fabricated chart. */
.panel[data-usage=true]{height:min(550px,calc(100dvh - 130px))}
@media(max-width:480px){.panel[data-usage=true]{height:min(540px,calc(var(--nox-vh,100dvh) - 16px))}}
@media(max-width:480px) and (max-height:650px){.panel[data-usage=true]{height:min(500px,calc(var(--nox-vh,100dvh) - 16px))}}
.usage-screen-title,.usage-back{display:none!important}
.panel[data-usage=true] .history,.panel[data-usage=true] .prompts,.panel[data-usage=true] .notice,.panel[data-usage=true] .composer,.panel[data-usage=true] .voice-preview{display:none!important}
.panel[data-usage=true] .usage{display:block;flex:1 1 0;min-height:0;margin:0 20px 20px;padding:0;border:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#dbe5e849 transparent;color:#f5f7fa}
.panel[data-usage=true] .usage summary{position:static;background:none;border:0;border-radius:0;min-height:48px;padding:0 0 8px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.panel[data-usage=true] .usage summary .usage-label,.panel[data-usage=true] .usage summary>.chev{display:none!important}
.panel[data-usage=true] .usage-screen-title{display:inline-flex!important;align-items:center;font-size:28px;font-weight:650;letter-spacing:-.045em;line-height:1.15;color:#fafcff}
.panel[data-usage=true] .usage-back{display:inline-flex!important;align-items:center;justify-content:center;gap:5px;height:44px;padding:0 12px;color:#e5edf1;font-size:14px;font-weight:550;border-radius:22px;background:#dce7f015}
.panel[data-usage=true] .usage-back .svg{width:17px;height:17px}
.panel[data-usage=true] .usage-content{height:auto;overflow:visible;max-height:none;padding:0}
.usage-empty{padding:14px 0 18px;display:flex;align-items:flex-start;gap:11px}
.usage-empty .usage-empty-mark{width:32px;height:32px;flex-shrink:0;display:grid;place-items:center;border-radius:12px;color:#dce6ec;background:#dce7f018}
.usage-empty-mark .svg{width:18px;height:18px}
.usage-empty strong{display:block;color:#f9fbfd;font-size:16px;line-height:1.27;font-weight:620;letter-spacing:-.018em}
.usage-empty p{margin:5px 0 0;color:#dbe0e6;font-size:13px;line-height:1.4}
.usage-agents-label{display:flex;align-items:center;justify-content:space-between;margin:1px 3px 8px;color:#f3f5f8;font-size:13px;font-weight:620;letter-spacing:-.01em}
.usage-agents-label small{font-size:12px;font-weight:450;color:#d5dbe2}
.agent-list{margin:0;padding:5px 10px;display:flex;flex-direction:column;list-style:none;border-radius:24px;background:linear-gradient(145deg,#f4f8ff13,#edf0f907);box-shadow:inset 0 1px 0 #f7fbff1b}
.agent-list .agent-row{display:flex;align-items:center;justify-content:flex-start;gap:12px;min-height:53px;padding:5px 4px;border:0;font-size:16px;color:#f6f7fa}
.agent-list .agent-logo{width:38px;height:38px;flex:0 0 38px;display:grid;place-items:center;background:transparent;padding:0;border-radius:12px;overflow:hidden}
.agent-list .agent-logo img{width:100%;height:100%;object-fit:contain}
.agent-list .agent-row b{font-size:16px;color:#f6f7fa;letter-spacing:-.015em;font-weight:550}
@media(max-width:480px){.panel[data-usage=true] .usage{margin:0 17px 17px}.panel[data-usage=true] .usage-screen-title{font-size:27px}.agent-list .agent-row{min-height:50px}.agent-list .agent-logo{width:36px;height:36px;flex-basis:36px}.usage-empty{padding-top:10px;padding-bottom:15px}}
@media(max-height:650px){.panel[data-usage=true] .usage{margin-bottom:13px}.panel[data-usage=true] .usage-screen-title{font-size:25px}.usage-empty{padding:7px 0 12px}.agent-list .agent-row{min-height:48px}.agent-list{padding:4px 8px}}
/* Light frosted Usage: independent material, supporting readable labels and vendor marks. */
.panel[data-usage=true]{color:#20252d;background:linear-gradient(145deg,rgba(255,255,255,.92),rgba(247,249,252,.79) 52%,rgba(228,235,243,.83)),rgba(241,245,250,.60);border-color:#ffffffb8;box-shadow:0 18px 58px -19px #39465f3e,0 2px 9px #46556c18,inset 0 1px 0 #ffffffc0;--ink:#20252d;--muted:#5a6572;--line:#c8d1df4d;-webkit-backdrop-filter:blur(32px) saturate(115%);backdrop-filter:blur(32px) saturate(115%)}
.panel[data-usage=true] .meta h2{color:#20252d}.panel[data-usage=true] .meta .scope,.panel[data-usage=true] .status{color:#626d79}.panel[data-usage=true] .status::before{background:#9daab3;box-shadow:none}
.panel[data-usage=true] .header-mascot{background:radial-gradient(circle,#fff,#e3e9ee70);border-color:#cdd5de50}
.panel[data-usage=true] .close{color:#47515d;background:#cfd9e35c}.panel[data-usage=true] .close:hover{background:#c9d4de91}
.panel[data-usage=true] .usage{margin:0 20px 20px;padding:0;color:#272d35;scrollbar-color:#8491a34d transparent}
.panel[data-usage=true] .usage-screen-title{color:#20252d}
.panel[data-usage=true] .usage-back{background:#dbe4ed88;color:#354454}
.usage-empty .usage-empty-mark{background:#e2e8ee;color:#4f6270}
.usage-empty strong{color:#252a32}.usage-empty p{color:#5d6876}
.usage-agents-label{color:#292f37}.usage-agents-label small{color:#6b7480}
.agent-list{padding:7px 12px;border-radius:22px;background:#ffffffa8;box-shadow:0 4px 14px -10px #75869867,inset 0 0 0 1px #fff8}
.agent-list .agent-row b{color:#20252d}
@media(max-width:480px){.panel[data-usage=true] .usage{margin:0 19px 19px}.agent-list{padding:6px 12px}}
@media(max-height:650px){.panel[data-usage=true] .usage{margin-bottom:14px}.agent-list{padding:4px 11px}}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.panel[data-usage=true]{background:#f8fafc;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#bac4ce}.agent-list{background:#fff;box-shadow:0 0 0 1px #d4dce4}}
/* Private preview defaults to light; dark remains the independently tested v034 chat option. */
:host([data-theme=light]){color-scheme:light;--ink:#232832;--muted:#606b78;--line:#cbd5e04d}
:host([data-theme=light]) .panel{color:#20252d;background:linear-gradient(145deg,rgba(255,255,255,.82),rgba(247,249,252,.70) 52%,rgba(228,235,243,.74)),rgba(241,245,250,.50);border-color:#ffffffce;box-shadow:0 18px 58px -19px #39465f3e,0 2px 9px #46556c18,inset 0 1px 0 #ffffffc0;--ink:#20252d;--muted:#5a6572;--line:#c8d1df4d;-webkit-backdrop-filter:blur(32px) saturate(115%);backdrop-filter:blur(32px) saturate(115%)}
:host([data-theme=light]) .meta h2{color:#20252d}:host([data-theme=light]) .meta .scope,:host([data-theme=light]) .status{color:#606b78}:host([data-theme=light]) .status::before{background:#9daab3;box-shadow:none}
:host([data-theme=light]) .header-mascot{background:radial-gradient(circle,#fff,#e3e9ee70);border-color:#cdd5de50}
:host([data-theme=light]) .close{color:#47515d;background:#cfd9e35c}:host([data-theme=light]) .close:hover{background:#c9d4de91}
:host([data-theme=light]) .intro h3{color:#232832}:host([data-theme=light]) .intro p{color:#5d6876}
:host([data-theme=light]) .mascot::before{background:radial-gradient(ellipse,#d1eee744 0%,#d1e5da14 45%,transparent 69%)}
:host([data-theme=light]) .prompts button{color:#28333d;border-color:#c5cfdb99}:host([data-theme=light]) .prompts button svg{color:#697a88}
:host([data-theme=light]) .usage:not([open]){border-color:#c6d0dc8a}:host([data-theme=light]) .usage:not([open]) summary{color:#3f4f60}
:host([data-theme=light]) .notice{color:#687481}
:host([data-theme=light]) .composer{background:linear-gradient(135deg,#ffffffe0,#edf2f6d4);box-shadow:0 0 0 1px #cad4dca6,inset 0 1px 0 #fff;border-color:transparent}
:host([data-theme=light]) .composer:focus-within{outline-color:#80bf9a;box-shadow:0 0 11px #8cd1a875,inset 0 1px 0 #fff}
:host([data-theme=light]) .composer textarea{color:#20252d;caret-color:#2f7951}:host([data-theme=light]) .composer textarea::placeholder{color:#687582}
:host([data-theme=light]) .icon-btn{color:#5a6c76}:host([data-theme=light]) .icon-btn:hover:not(:disabled){background:#dce7edc2}
:host([data-theme=light]) .send{background:#b3e8b9;color:#204e2e;box-shadow:none}:host([data-theme=light]) .send:disabled{background:#dce6ec;color:#91a0ad;box-shadow:none}
:host([data-theme=light]) .message.bot{color:#242b33;background:#fff9;border-color:#dbe4ec99}:host([data-theme=light]) .message.user{color:#25462d;background:#d6eed9;border-color:#c7e4cbaa}:host([data-theme=light]) .tts-action{color:#596a78}
:host([data-theme=light]) .toggle{background:linear-gradient(140deg,#ffffffda,#edf5f5a8 62%,#dce4ec8e);border-color:#ffffffb8;box-shadow:0 9px 23px -10px #273c5360,inset 0 1px 0 #fff}:host([data-theme=light]) .toggle::after{background:#77ba8c;box-shadow:0 0 5px #84c69880}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){:host([data-theme=light]) .panel{background:#f8fafc;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#bac4ce}:host([data-theme=light]) .composer{background:#fff}}
/* Typographic hierarchy: system/SF where available, readable Cyrillic fallback. */
:host{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Arial,sans-serif}
.intro h3{font-size:30px;font-weight:650;letter-spacing:-.043em;line-height:1.08}.intro p{font-size:16px;line-height:1.44}
.meta h2{font-size:22px;font-weight:650}.prompts button{font-size:16px;letter-spacing:-.015em}.message{font-size:17px;line-height:1.43}
.usage-empty strong{font-size:17px;font-weight:650}.usage-empty p{font-size:14px;line-height:1.4}.usage-agents-label{font-size:14px}
@media(max-height:650px){.intro h3{font-size:27px}.intro p{font-size:15px}.prompts button{font-size:15px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
const MIC='<svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M9 21h6"/></svg>';
const SPEAKER='<svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10v4h4l4 4V6l-4 4zM16 9a4 4 0 010 6M18 6a8 8 0 010 12"/></svg>';
const STOP='<svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>';
const SEND='<svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
export function createNoxWidget({container=document.body,surface='dsx',adapter=DEMO_ADAPTER,avatarURL=new URL('./assets/nox-icon.png',import.meta.url).href}={}){
 const host=document.createElement('nox-assistant');container.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>${CSS}</style><section class="panel" id="panel" aria-labelledby="title" hidden><header><div class="header-mascot" aria-hidden="true"><img alt=""></div><div class="meta"><h2 id="title">Nox</h2><p class="scope"></p></div><span class="status"></span><button class="close" type="button" aria-label="Закрыть чат"><svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="history" role="log" aria-live="polite" aria-label="Переписка"><div class="intro"><div class="mascot"><img alt=""></div><h3></h3><p></p></div></div><div class="prompts"></div><details class="usage" hidden><summary><span><svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18V11M12 18V5M19 18v-9"/></svg>Расходы и лимиты</span><svg class="svg chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></summary><div class="usage-content"></div></details><p class="notice" role="status"></p><div class="voice-preview" hidden><audio controls aria-label="Записанное голосовое"></audio><button type="button" class="discard">Удалить</button></div><form class="composer"><button class="icon-btn mic" type="button" aria-label="Записать голосовое" title="Записать голосовое">${MIC}</button><textarea aria-label="Сообщение Nox" maxlength="2000" enterkeyhint="send" inputmode="text" autocomplete="off" placeholder="Напиши Nox…" rows="1"></textarea><button class="icon-btn send" type="submit" aria-label="Отправить сообщение">${SEND}</button></form></section><button class="toggle" type="button" aria-label="Открыть справочник Nox" aria-expanded="false" aria-controls="panel"><img alt=""></button>`;
 const $=s=>root.querySelector(s), panel=$('.panel'), toggle=$('.toggle'), input=$('textarea'), history=$('.history'), notice=$('.notice'), prompts=$('.prompts'), intro=$('.intro'), usage=$('.usage'), mic=$('.mic'), send=$('.send'), preview=$('.voice-preview'), player=$('audio');
 const headline={owner:'Марк, я рядом.',pult:'Что с задачами?',seo:'Разберём показатели.',dsx:'Чем могу помочь?',student:'Что хочешь понять?',course:'Разберём вместе.'};
 const introText={owner:'Сформулируй вопрос или просто расскажи, что у тебя на уме.',pult:'Вопросы по задачам, заметки и блокеры команды.',seo:'Вопросы по поисковой аналитике и индексации.',dsx:'Расскажите о вашем проекте или задайте вопрос.',student:'Вопросы по материалам DSX Education.',course:'Вопросы по урокам и заданиям курса.'};
 function renderUsage(){const content=$('.usage-content');content.replaceChildren();if(current!=='owner')return;
const overview=document.createElement('div');overview.className='usage-overview';overview.innerHTML='<div class="usage-donut" aria-label="Нет данных">—</div><div class="usage-donut-copy"><strong>Нет данных</strong>Токены и лимиты<br>Источники не подключены</div>';content.append(overview);
const dl=document.createElement('dl');for(const name of ['Токены за период','Расход за период','Остаток квоты']){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent='—';dl.append(dt,dd)}content.append(dl);
for(const [agent,asset] of [['Nox','nox-icon.png'],['Claude · основной','claude.png'],['Claude · CMS','claude.png'],['Hermes','hermes.png'],['Codex','codex.png']]){
const row=document.createElement('div');row.className='agent-row';const icon=document.createElement('div'),image=document.createElement('img');icon.className='agent-logo';if(agent==='Codex')icon.title='Иконка установленного приложения OpenAI, не отдельный логотип Codex';image.alt='';image.src=new URL('./assets/'+asset,import.meta.url).href;image.addEventListener('error',()=>{image.remove();icon.textContent='—';icon.title='Фирменная иконка недоступна'});icon.append(image);
const label=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small'),track=document.createElement('div'),value=document.createElement('div');b.textContent=agent;small.textContent='Источник не подключён';track.className='agent-track';track.setAttribute('aria-label','Нет данных, не ноль');label.append(b,small,track);value.className='agent-value';value.textContent='—';row.append(icon,label,value);content.append(row)}}
 root.querySelectorAll('img').forEach(el=>{el.src=avatarURL;});host.style.setProperty('--idle-sprite',`url("${new URL('./assets/nox-header-idle.png',import.meta.url).href}")`);
 let current, busy=false, recording=null, audio=null, url=null, generation=0, pendingStart=false, destroyed=false, hideTimer=null, speaking=null, speechGen=0;
 function resetSpeech(){speechGen++;const active=speaking;speaking=null;root.querySelectorAll('.tts-consent').forEach(el=>el.remove());if(!active)return;active.audio?.pause();if(active.url)URL.revokeObjectURL(active.url);active.button.innerHTML=SPEAKER;active.button.dataset.playing='false';active.button.setAttribute('aria-label','Воспроизвести ответ');active.button.disabled=false;}
 async function playReady(active){try{await active.audio.play();if(speaking===active){active.phase='playing';active.button.innerHTML=STOP;active.button.setAttribute('aria-label','Остановить голосовой ответ');notice.textContent='Воспроизведение голосового ответа.';}}catch{if(speaking===active){active.phase='ready';active.button.innerHTML=SPEAKER;active.button.setAttribute('aria-label','Начать воспроизведение');notice.textContent='Голос готов. Нажмите ещё раз для воспроизведения.';}}}
 async function speak(text,button){
  if(current!=='owner'||!adapter.voiceAvailable||typeof adapter.speak!=='function')return;
  resetSpeech();const seq=speechGen;const active={button,audio:null,url:null,phase:'loading'};speaking=active;button.innerHTML=STOP;button.dataset.playing='true';button.setAttribute('aria-label','Остановить голосовой ответ');notice.textContent='Подготовка голоса…';
  try{const blob=await adapter.speak(text);if(seq!==speechGen||destroyed||speaking!==active)return;
   active.url=URL.createObjectURL(blob);active.audio=new Audio(active.url);active.phase='ready';active.audio.addEventListener('ended',()=>{if(speaking===active){resetSpeech();notice.textContent='Голосовой ответ завершён.';}},{once:true});
   await playReady(active);
  }catch(error){if(seq===speechGen&&speaking===active){resetSpeech();notice.textContent=['TTS_UNAVAILABLE','VOICE_UNAVAILABLE'].includes(error?.code)?'Голосовой ответ не подключён. Текст доступен.':'Не удалось подготовить голос. Текст доступен.';}}
 }
 function askSpeech(text,button){
  if(current!=='owner'||!adapter.voiceAvailable||typeof adapter.speak!=='function')return;
  if(speaking?.button===button){if(speaking.phase==='ready'){playReady(speaking);return;}resetSpeech();notice.textContent='Воспроизведение остановлено.';return;}
  if(text.length>500){notice.textContent='Для озвучивания доступно не более 500 символов.';return;}
  resetSpeech();const consent=document.createElement('div');consent.className='tts-consent';consent.textContent='Для озвучивания текст ответа будет отправлен внешнему голосовому сервису и может обрабатываться по его настройкам хранения. Не отправляйте приватные данные.';const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.textContent='Озвучить';no.textContent='Отмена';yes.onclick=()=>{consent.remove();speak(text,button)};no.onclick=()=>consent.remove();consent.append(document.createElement('br'),yes,no);button.parentElement.append(consent);history.scrollTop=history.scrollHeight;yes.focus();
 }
 function add(text,kind){const p=document.createElement('div');p.className='message '+kind;const span=document.createElement('span');span.className='message-text';span.textContent=text;p.append(span);if(kind==='bot'&&current==='owner'){const button=document.createElement('button');button.type='button';button.className='tts-action';button.innerHTML=SPEAKER;button.disabled=!adapter.voiceAvailable||typeof adapter.speak!=='function';button.setAttribute('aria-label',button.disabled?'Голосовой ответ недоступен':'Воспроизвести ответ');button.title=button.getAttribute('aria-label');button.addEventListener('click',()=>askSpeech(text,button));p.append(button);}history.append(p);history.scrollTop=history.scrollHeight;}
 mic.hidden=true;host.dataset.theme='light';
 function update(){send.disabled=busy||pendingStart||!!recording||(!input.value.trim()&&!audio);mic.disabled=true;input.disabled=busy;}
 function discard(){audio=null;if(url){URL.revokeObjectURL(url);url=null;}player.removeAttribute('src');preview.hidden=true;update();}
 function stopRecord(keep=true){const active=recording;recording=null;if(!active)return;active.keep=keep;active.recorder.stop();active.stream.getTracks().forEach(t=>t.stop());clearTimeout(active.timer);panel.dataset.listening='false';$('.status').textContent=adapter.mode==='faq'?'Справочник':adapter.live?'Подключён':'Демо';mic.dataset.recording='false';mic.setAttribute('aria-label','Записать голосовое');update();}
 function setSurface(next){if(!SURFACES[next])throw Error('Unknown Nox surface');generation++;busy=false;resetSpeech();stopRecord(false);discard();current=next;input.value='';history.replaceChildren(intro);intro.hidden=false;prompts.hidden=false;prompts.replaceChildren();$('.scope').textContent=SURFACES[next].title;$('.status').textContent=adapter.mode==='faq'?'Справочник':adapter.live?'Подключён':'Демо';$('.status').dataset.live=String(!!adapter.live);notice.textContent=adapter.mode==='faq'?'Ответы по открытому сайту · не ИИ. Nox ничего не отправляет.':adapter.live?'Запросы отправляются настроенному серверу.':'Локально · сообщения никуда не отправляются.';intro.querySelector('h3').textContent=headline[next];intro.querySelector('p').textContent=introText[next];usage.hidden=next!=='owner';usage.open=false;panel.dataset.usage='false';renderUsage();for(const text of SURFACES[next].prompts){const b=document.createElement('button');b.type='button';b.textContent=text;b.insertAdjacentHTML('beforeend','<svg class="svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>');b.addEventListener('click',()=>{input.value=text;update();input.focus();});prompts.append(b)}update();}
 function open(){if(destroyed)return;clearTimeout(hideTimer);panel.hidden=false;panel.inert=false;panel.removeAttribute('aria-hidden');host.dataset.open='true';toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Свернуть чат Nox');void panel.offsetWidth;panel.dataset.visible='true';if(window.matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});else /* No focus stealing on touch devices. */ void 0;}function close(){if(destroyed)return;clearTimeout(hideTimer);host.dataset.open='false';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть справочник Nox');toggle.focus({preventScroll:true});panel.inert=true;panel.setAttribute('aria-hidden','true');panel.dataset.visible='false';resetSpeech();stopRecord(false);hideTimer=setTimeout(()=>{if(host.dataset.open!=='true')panel.hidden=true;},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:280);}
 const viewport=window.visualViewport;
 function syncViewport(){const height=viewport?.height||window.innerHeight;const keyboard=Math.max(0,window.innerHeight-height-(viewport?.offsetTop||0));host.style.setProperty('--nox-vh',height+'px');host.style.setProperty('--nox-keyboard',keyboard+'px');host.dataset.keyboard=String(keyboard>80);}
 viewport?.addEventListener('resize',syncViewport);viewport?.addEventListener('scroll',syncViewport);window.addEventListener('resize',syncViewport);syncViewport();
 usage.addEventListener('toggle',()=>{panel.dataset.usage=String(usage.open&&current==='owner')});
 toggle.addEventListener('click',()=>host.dataset.open==='true'?close():open());$('.close').addEventListener('click',close);root.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.dataset.open==='true')close()});
 input.addEventListener('input',update);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('.composer').requestSubmit()}});
 $('.discard').addEventListener('click',()=>{discard();notice.textContent='Голосовая запись удалена.'});
 mic.addEventListener('click',async()=>{
  if(adapter.mode==='faq')return;
  if(recording){stopRecord();return}if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){notice.textContent='Запись голоса недоступна в этом браузере. Откройте через HTTPS или localhost.';return}
  resetSpeech();discard();pendingStart=true;update();const gen=generation;
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(destroyed||gen!==generation||host.dataset.open!=='true'){stream.getTracks().forEach(t=>t.stop());return}
   const recorder=new MediaRecorder(stream),chunks=[],active={recorder,stream,keep:true,timer:null};recording=active;
   recorder.addEventListener('dataavailable',e=>{if(e.data.size)chunks.push(e.data)});
   recorder.addEventListener('stop',()=>{if(!active.keep||destroyed||gen!==generation)return;audio=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});url=URL.createObjectURL(audio);player.src=url;preview.hidden=false;notice.textContent='Запись готова. Прослушайте и отправьте вручную.';update();});
   recorder.start();panel.dataset.listening='true';$('.status').textContent='Запись…';active.timer=setTimeout(()=>{if(recording===active)stopRecord()},60000);mic.dataset.recording='true';mic.setAttribute('aria-label','Остановить запись');notice.textContent='Запись… максимум 60 сек. Нажмите ещё раз, чтобы остановить.';
  }catch{notice.textContent='Не удалось включить микрофон. Можно написать сообщение.';}finally{pendingStart=false;update()}
 });
 $('.composer').addEventListener('submit',async e=>{e.preventDefault();const text=input.value.trim(),attached=audio;if(busy||recording||pendingStart||(!text&&!attached))return;const gen=generation;busy=true;input.value='';intro.hidden=true;prompts.hidden=true;usage.open=false;panel.dataset.usage='false';add((text||'')+(attached?'\n[Голосовое сообщение]':''),'user');notice.textContent=adapter.mode==='faq'?'Ищу ответ…':adapter.live?'Отправка…':'Обработка локального демо…';update();try{const result=await adapter.send({text,audio:attached,surface:current});if(destroyed||gen!==generation)return;add(String(result?.text??'Ответ недоступен.'),'bot');discard();notice.textContent=adapter.mode==='faq'?'Ответ из справочника · Nox ничего не отправляет.':adapter.live?'Ответ получен.':'Локальный деморежим; ничего не отправлено.'}catch(error){if(gen===generation){notice.textContent=error?.code==='BUDGET_LIMIT'?(current==='owner'?'Не подавись токенами. Бюджет на модель исчерпан; FAQ остаётся доступен.':'Лимит запросов на модель достигнут. Попробуйте позже.'): 'Отправка не завершена. Повторите вручную.';input.value=text}}finally{if(gen===generation){busy=false;update()}}});
 setSurface(surface);
 return {host,open,close,setSurface,showUsage(){if(current==='owner'){open();usage.open=true;panel.dataset.usage='true';}},setDraft(text){input.value=String(text).slice(0,2000);update();},destroy(){destroyed=true;viewport?.removeEventListener("resize",syncViewport);viewport?.removeEventListener("scroll",syncViewport);window.removeEventListener("resize",syncViewport);clearTimeout(hideTimer);generation++;resetSpeech();stopRecord(false);discard();host.remove();}};
}
