/* Nox UI 1.0. One light field, white cards, one graphite action colour. No glass, no outlines. */
export const CSS = `
:host{
  /* colour: taken from the character (eyes, shell) */
  --field:#e6f6dc; --card:#fff; --ink:#23211f; --soft:#566050; --shell:#2b2825; --eye:#c9f7b0; --press:#d6edc9; --bad:#a8321f;
  /* geometry: every inner radius = outer radius - inset */
  --r-panel:36px; --gap:8px; --r-dock:28px; --r-card:24px; --r-small:22px;
  --ease:cubic-bezier(.22,.8,.3,1);
  all:initial;position:fixed;inset:0;z-index:2147480000;pointer-events:none;color-scheme:light;color:var(--ink);
  font:400 17px/1.42 "Nox Golos",-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,textarea{font:inherit;color:inherit;letter-spacing:inherit}
button{appearance:none;border:0;margin:0;padding:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:disabled{cursor:default}
svg{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
:focus{outline:0}
:host([data-keys=true]) :is(button,a):focus-visible{outline:3px solid var(--shell);outline-offset:3px}
.nox{background-repeat:no-repeat;display:block}

/* collapsed */
.launch{position:absolute;right:max(24px,env(safe-area-inset-right));bottom:max(var(--nox-bottom,24px),env(safe-area-inset-bottom));pointer-events:auto;height:60px;padding:0 24px 0 78px;border-radius:30px;background:var(--field);font-weight:600;font-size:17px;box-shadow:0 1px 2px rgba(30,38,24,.10),0 12px 32px -10px rgba(30,38,24,.38);translate:0 calc(var(--nox-lift,0px)*-1);transition:translate .3s var(--ease),transform .25s var(--ease),opacity .18s,background .15s}
.peek{position:absolute;left:0;bottom:0;width:78px;height:84px;overflow:hidden;border-radius:0 0 0 30px;pointer-events:none}
.peek .nox{width:108px;height:117px;margin:-9px 0 0 -13px;transition:transform .3s var(--ease)}
@media(hover:hover){.launch:hover{background:#dcf2cf}.launch:hover .nox{transform:translateY(-3px)}}
.launch:active{transform:scale(.96)}
:host([data-open=true]) .launch{opacity:0;transform:scale(.9);pointer-events:none}

/* panel */
.scrim{display:none}
.panel{position:absolute;right:max(24px,env(safe-area-inset-right));bottom:max(var(--nox-bottom,24px),env(safe-area-inset-bottom));width:420px;height:min(680px,calc(var(--nox-vh,100dvh) - 24px - var(--nox-bottom,24px)));display:flex;flex-direction:column;overflow:hidden;border-radius:var(--r-panel);background:var(--field);box-shadow:0 2px 6px rgba(30,38,24,.08),0 32px 80px -20px rgba(30,38,24,.42);transform-origin:calc(100% - 60px) 100%;opacity:0;transform:translateY(16px) scale(.94);transition:opacity .18s,transform .34s var(--ease),height .3s var(--ease)}
.panel[data-view=usage]{height:min(600px,calc(var(--nox-vh,100dvh) - 24px - var(--nox-bottom,24px)))}
.panel[data-visible=true]{opacity:1;transform:none;pointer-events:auto}
header{flex:none;height:72px;padding:0 12px 0 20px;display:flex;align-items:center;gap:12px;position:relative;z-index:2}
.face{flex:none;width:48px;height:48px;margin-left:-6px;border-radius:50%;background:var(--card);overflow:hidden;transition:width .3s var(--ease),margin .3s var(--ease),opacity .2s,transform .3s var(--ease)}
.face .nox{width:84px;height:91px;margin:-18px 0 0 -18px}
.panel[data-view=home] .face,.panel[data-view=usage] .face{width:0;margin-left:0;margin-right:-12px;opacity:0;transform:scale(.6)}
.back{flex:none;margin-left:-10px}
.id{flex:1;min-width:0}
.id h2{margin:0;font-size:20px;line-height:24px;font-weight:600;letter-spacing:-.02em}
.id p{margin:0;font-size:14px;line-height:18px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.panel[data-view=usage] .id p{display:none}
.panel[data-view=usage] .id h2{font-size:22px}
.tap{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;transition:background .15s,transform .15s,opacity .15s}
@media(hover:hover){.tap:hover:not(:disabled){background:var(--press)}}.tap:active:not(:disabled){background:var(--press);transform:scale(.92)}
.tap+.tap{margin-left:-12px}

/* home: headline left, Nox right, standing on the dock */
.stage{flex:1;min-height:0;position:relative;overflow:hidden}
.home{position:absolute;inset:0;container-type:size;transition:opacity .2s}
.home h3{position:absolute;left:20px;top:4px;margin:0;font-size:40px;line-height:1.02;font-weight:600;letter-spacing:-.04em;white-space:pre-line}
.home p{position:absolute;left:20px;top:100px;margin:0;width:190px;font-size:17px;line-height:1.35;color:var(--soft);text-wrap:pretty}
.home .nox{position:absolute;right:-16px;bottom:0;height:min(92cqh,340px);aspect-ratio:480/520;}
.home::after{content:'';position:absolute;right:58px;bottom:5px;width:min(44cqh,164px);height:14px;border-radius:50%;background:rgba(43,40,37,.13);z-index:-1}
@container (max-height:300px){.home h3{font-size:34px}.home p{top:82px;width:176px;font-size:16px}}
@container (max-height:170px){.home p{display:none}.home .nox{right:-10px}}
.panel:not([data-view=home]) .home{opacity:0;visibility:hidden}

/* chat */
.log{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;padding:4px 12px 20px;-webkit-mask-image:linear-gradient(#000 calc(100% - 20px),transparent);mask-image:linear-gradient(#000 calc(100% - 20px),transparent);display:flex;flex-direction:column;gap:8px;scrollbar-width:none}
.log::-webkit-scrollbar{display:none}
.panel:not([data-view=chat]) .log{visibility:hidden}
.msg{flex:none;max-width:88%;border-radius:var(--r-card);padding:13px 18px 14px;overflow-wrap:anywhere;animation:rise .32s var(--ease) both}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}
.msg p{margin:0;white-space:pre-wrap;text-wrap:pretty}.msg p+p{margin-top:8px}
.msg a{color:inherit;text-underline-offset:3px;text-decoration-thickness:1px}
.bot{align-self:flex-start;background:var(--card);border-bottom-left-radius:8px}
.user{align-self:flex-end;background:var(--shell);color:#fff;border-bottom-right-radius:8px;margin-top:8px;scroll-margin-top:4px}
.log>.user:first-of-type{margin-top:0}
.bot.wide{align-self:stretch;max-width:none}
.bot h4{margin:0 0 10px;font-size:20px;line-height:1.2;font-weight:600;letter-spacing:-.02em}
.step{display:flex;gap:4px;margin:4px 0 12px}.step i{height:4px;flex:1;border-radius:2px;background:var(--field)}.step i.on{background:var(--shell)}
.rows{margin:0 0 4px}.rows div{padding:8px 0}.rows dt{font-size:14px;line-height:18px;color:var(--soft)}.rows dd{margin:2px 0 0;font-weight:500}
.cta{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% + 20px);margin:14px -10px -6px;min-height:48px;padding:8px 16px;border-radius:18px;background:var(--field);font-weight:600;text-align:center;text-decoration:none!important;transition:background .15s,transform .15s}
@media(hover:hover){.cta:hover{background:var(--press)}}.cta:active{background:var(--press);transform:scale(.98)}
.cta svg{width:20px;height:20px}
.wait{display:flex;gap:6px;padding:19px 20px}.wait i{width:9px;height:9px;border-radius:50%;background:var(--shell);animation:dot 1s infinite ease-in-out}.wait i:nth-child(2){animation-delay:.14s}.wait i:nth-child(3){animation-delay:.28s}
@keyframes dot{0%,60%,100%{opacity:.22;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.fail{color:var(--bad)}
.fail .cta{color:var(--ink)}
.tts{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:4px 0 -10px -2px;font-size:15px;font-weight:500;color:var(--soft)}.tts:hover:not(:disabled){color:var(--ink)}
.consent{margin-top:10px;font-size:15px;line-height:1.4;color:var(--soft)}.consent div{display:flex;gap:8px;margin-top:10px}.consent button{flex:1;min-height:44px;border-radius:16px;background:var(--field);color:var(--ink);font-weight:600}.consent button:first-child{background:var(--shell);color:#fff}

/* dock: topics + capsule */
.dock{flex:none;position:relative;z-index:1;padding:0 var(--gap) var(--gap)}
.panel[data-view=usage] .dock{display:none}
.topics{display:flex;gap:6px;overflow-x:auto;margin:0 calc(var(--gap)*-1) 8px;padding:0 var(--gap);scroll-padding:var(--gap);scrollbar-width:none;overscroll-behavior-x:contain}
.topics::-webkit-scrollbar{display:none}
.topics .quick-link{display:flex;align-items:center;justify-content:center;text-decoration:none;color:inherit;text-align:center;line-height:1.15;cursor:pointer}
.course-actions{display:grid;gap:6px;margin:12px -10px -6px}.course-actions .cta{width:100%;margin:0;color:var(--ink)}
.topics :is(button,a){flex:none;min-height:48px;padding:0 18px;border-radius:var(--r-small);background:var(--card);font-weight:500;font-size:16px;white-space:nowrap;transition:background .15s,transform .15s,opacity .15s}
@media(hover:hover){.topics :is(button,a):hover:not(:disabled){background:#f3faee}}.topics :is(button,a):active:not(:disabled){transform:scale(.96);background:var(--press)}.topics :is(button,a):disabled{opacity:.5}
:host([data-keys=true]) .topics :is(button,a):focus-visible{outline-offset:-3px}
.capsule{display:flex;align-items:flex-end;gap:2px;padding:6px;border-radius:var(--r-dock);background:var(--card);box-shadow:0 1px 2px rgba(30,38,24,.05),0 8px 24px -12px rgba(30,38,24,.28);transition:box-shadow .2s;cursor:text}
.capsule:focus-within{box-shadow:0 1px 2px rgba(30,38,24,.08),0 12px 30px -10px rgba(30,38,24,.42)}
:host([data-keys=true]) .capsule:has(textarea:focus){outline:3px solid var(--shell);outline-offset:-3px}
textarea{display:block;flex:1;min-width:0;height:44px;max-height:106px;padding:10px 6px 10px 14px;border:0;background:none;resize:none;outline:0;font-size:17px;line-height:24px;caret-color:var(--shell);scrollbar-width:none;user-select:text;-webkit-user-select:text}
textarea::placeholder{color:#69725f;opacity:1}
.capsule .tap{width:44px;height:44px}
.send{background:var(--shell);color:var(--eye)}.capsule .send:is(:hover,:active):not(:disabled){background:#403b37}
.send:disabled{background:var(--field);color:#7c8a72}
.mic[data-recording=true]{background:#fbe3dd;color:var(--bad)}
.voice{display:flex;align-items:center;gap:8px;margin-bottom:8px;padding:6px 6px 6px 12px;border-radius:var(--r-dock);background:var(--card)}.voice audio{flex:1;min-width:0;height:40px}.voice button{min-height:44px;padding:0 16px;border-radius:22px;font-weight:600;font-size:15px;background:var(--field)}
.note{margin:0;padding:8px 12px 2px;font-size:13px;line-height:17px;color:var(--soft);text-align:center;text-wrap:balance}
.note:empty{display:none}

/* usage, owner only */
.usage{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;padding:0 var(--gap) var(--gap);display:flex;flex-direction:column;gap:8px;scrollbar-width:none;transform:translateX(24px);opacity:0;visibility:hidden;transition:transform .3s var(--ease),opacity .18s}
.usage::-webkit-scrollbar{display:none}
.panel[data-view=usage] .usage{transform:none;opacity:1;visibility:visible}
.usage .lead{margin:0;padding:0 12px 10px;color:var(--soft);font-size:17px;line-height:1.35;text-wrap:pretty}
.agents{flex:1 0 auto;list-style:none;margin:0;padding:6px 16px;border-radius:var(--r-dock);background:var(--card);display:flex;flex-direction:column}
.agents li{flex:1 0 auto;display:grid;grid-template-columns:52px minmax(0,1fr) auto;column-gap:14px;align-items:center;align-content:center;min-height:80px;padding:10px 0}
.agents .logo{grid-row:span 2;width:52px;height:60px;display:grid;place-items:center}.agents .logo img{display:block;width:42px;height:42px}
.agents .logo .nox{width:76px;height:82px;margin:-13px -12px}
.agents b{font-size:20px;line-height:25px;font-weight:600;letter-spacing:-.02em;align-self:end}
.agents .sub{grid-column:2;font-size:15px;line-height:20px;color:var(--soft);align-self:start}
.agents .val{font-size:28px;line-height:32px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.agents .val small{display:block;font-size:14px;line-height:18px;font-weight:400;letter-spacing:0;color:var(--soft)}
.agents li[data-empty=true]{grid-template-columns:52px minmax(0,1fr)}
.agents .val{grid-column:3;grid-row:1/span 2}

@media(max-width:480px){
  .scrim{display:block;position:absolute;inset:0;background:rgba(35,33,31,.34);opacity:0;transition:opacity .25s}
  :host([data-open=true]) .scrim{opacity:1;pointer-events:auto}
  .launch{right:max(16px,env(safe-area-inset-right));bottom:max(var(--nox-bottom,16px),env(safe-area-inset-bottom));width:64px;height:64px;padding:0;border-radius:32px}
  .launch .label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .peek{width:64px;height:84px;border-radius:0 0 32px 32px}.peek .nox{margin-left:-22px}
  .panel{left:8px;right:8px;width:auto;bottom:max(var(--nox-bottom,8px),env(safe-area-inset-bottom));height:min(720px,calc(var(--nox-vh,100dvh) - 8px - var(--nox-bottom,8px) - env(safe-area-inset-bottom)));transform:translateY(48px);transform-origin:50% 100%}
  .panel[data-view=usage]{height:min(620px,calc(var(--nox-vh,100dvh) - 8px - var(--nox-bottom,8px) - env(safe-area-inset-bottom)))}
  :host([data-keyboard=true]) .panel{bottom:calc(var(--nox-keyboard,0px) + 6px);height:calc(var(--nox-vh,100dvh) - 12px)}
  :host([data-keyboard=true]) .note{display:none}
}
@media(max-height:640px){header{height:64px}.agents li{min-height:68px;padding:4px 0}.agents .logo{height:52px}.agents .logo .nox{width:66px;height:71px;margin:-10px -7px}.note{padding-top:6px}}
@media(prefers-contrast:more){:host{--soft:#333a2f}.bot,.topics :is(button,a),.capsule,.agents{box-shadow:0 0 0 1px #566050}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}

/* Mobile-only iPhone repair: explicit mascot box, compact welcome, no clipped topic buttons. */
@media(max-width:480px){
  .panel[data-view=home]{height:min(636px,calc(var(--nox-vh,100dvh) - 8px - var(--nox-bottom,8px) - env(safe-area-inset-bottom)))}
  header{height:64px;padding-left:18px}
  .home{container-type:normal;padding:4px 18px 0}
  .home h3{position:static;font-size:34px;line-height:1.04;white-space:normal;max-width:100%;margin:0}
  .home p{position:static;display:block;width:auto;max-width:310px;font-size:16px;line-height:1.35;margin:8px 0 0;text-wrap:pretty}
  .home .nox{position:absolute;left:50%;right:auto;bottom:0;transform:translateX(-50%);width:216px;height:234px;aspect-ratio:auto;background-repeat:no-repeat}
  .home::after{right:auto;left:50%;bottom:4px;width:124px;transform:translateX(-50%)}
  .topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;overflow:visible;margin:0 0 8px;padding:0;scroll-padding:0}
  .topics :is(button,a){width:100%;min-width:0;min-height:44px;padding:7px 10px;font-size:14px;line-height:1.15;white-space:normal;text-align:center}
  .topics :is(button,a):last-child:nth-child(odd){grid-column:1/-1}
  :host([data-keyboard=true]) .panel[data-view=home]{height:calc(var(--nox-vh,100dvh) - 12px)}
  :host([data-keyboard=true]) .home .nox,:host([data-keyboard=true]) .home::after{display:none}
  :host([data-keyboard=true]) .topics{display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scroll-snap-type:x proximity;padding:0 2px 3px}
  :host([data-keyboard=true]) .topics::-webkit-scrollbar{display:block;height:4px}
  :host([data-keyboard=true]) .topics::-webkit-scrollbar-thumb{background:#a4b797;border-radius:4px}
  :host([data-keyboard=true]) .topics :is(button,a){width:auto;flex:none;white-space:nowrap;scroll-snap-align:start}
}
@media(max-width:360px){.home h3{font-size:30px}.home .nox{width:190px;height:206px}.topics :is(button,a){font-size:13px;padding:7px 8px}}
@media(max-width:480px) and (max-height:690px){.home .nox{width:180px;height:195px}.panel[data-view=home]{height:min(610px,calc(var(--nox-vh,100dvh) - 8px - var(--nox-bottom,8px) - env(safe-area-inset-bottom)))}}
@media(max-width:480px) and (max-height:600px){.home h3{font-size:30px}.home p{font-size:15px;margin-top:6px}.home .nox{width:142px;height:154px}.topics :is(button,a){min-height:44px;padding:5px 8px;font-size:13px}}
`;
