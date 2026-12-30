/* Аналитика. 1) Свой счётчик /t.php: без cookie, без IP и без идентификаторов, считает всех. 2) Яндекс Метрика: только после согласия посетителя. Один файл для express и tochka */
(function(){var ID=115283361,K='tr-metrika',v=null,on=false;try{v=localStorage.getItem(K)}catch(e){}
if(!v)v=(document.cookie.match(/(?:^|; )tr-metrika=(yes|no)/)||[])[1]||null; /* выбор общий для express и tochka */
function keep(x){try{localStorage.setItem(K,x)}catch(_){}document.cookie=K+'='+x+';path=/;max-age=15552000;samesite=lax;secure'+(/southdev\.ru$/.test(location.hostname)?';domain=.southdev.ru':'')}
if(v)keep(v);
var me=document.currentScript,pd=me&&me.getAttribute('data-paid')||'',ps=me&&+me.getAttribute('data-sum')||0,clean=location.origin+location.pathname;
function start(){if(on)return;on=true;window.ym=window.ym||function(){(ym.a=ym.a||[]).push(arguments)};ym.l=+new Date();var s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.appendChild(s);var pay=/\/rk\.php$/.test(location.pathname);
ym(ID,'init',{clickmap:!pay,trackLinks:!pay,accurateTrackBounce:true,webvisor:!pay,defer:pay});
if(pay)ym(ID,'hit',clean,{referer:''}); /* на странице оплаты адрес с подписью заказа в Метрику не отдаём */
flush()}
var late=[];function flush(){late.splice(0).forEach(function(a){ym(ID,'reachGoal',a[0],a[1])})}
var SS='tr-s',first=1,src='';try{first=sessionStorage.getItem(SS)?0:1;sessionStorage.setItem(SS,'1')}catch(e){}
try{src=new URLSearchParams(location.search).get('utm_source')||(document.referrer?new URL(document.referrer).hostname:'');if(src===location.hostname)src=''}catch(e){}
function own(e){try{var d=new URLSearchParams({e:e,p:location.pathname,s:src,n:first,m:innerWidth<861?1:0});if(!(navigator.sendBeacon&&navigator.sendBeacon('/t.php',d)))fetch('/t.php',{method:'POST',body:d,keepalive:true})}catch(_){}}
own('view');
function goal(g,p,wait){own(g);if(on)ym(ID,'reachGoal',g,p);else if(wait)late.push([g,p])}
function bar(){var st=document.createElement('style');st.textContent='.stb{position:fixed;z-index:60;left:24px;bottom:24px;max-width:400px;padding:18px 20px;border-radius:18px;background:#fff;color:#0E0E10;font:400 15px/1.45 "Golos Text",system-ui,sans-serif;box-shadow:0 0 0 1px rgba(14,14,16,.08),0 18px 40px -18px rgba(14,14,16,.45)}.stb p{margin:0}.stb a{color:#2B4BFF}.stb div{display:flex;gap:8px;margin-top:14px}.stb button{border:0;cursor:pointer;min-height:44px;padding:0 20px;border-radius:12px;font:500 15px/1 "Golos Text",system-ui,sans-serif;background:#F4F4F2;color:#0E0E10}.stb button[value=yes]{background:#2B4BFF;color:#fff}.stb button:focus-visible{outline:2px solid #2B4BFF;outline-offset:3px}@media(max-width:860px){.stb{left:12px;right:12px;max-width:none;bottom:calc(84px + env(safe-area-inset-bottom))}}';document.head.appendChild(st);
var b=document.createElement('div');b.className='stb';b.setAttribute('role','region');b.setAttribute('aria-label','Счётчик посещений');b.innerHTML='<p>Можно включить счётчик Яндекс\u00a0Метрики? Он показывает, где сайт непонятен. <a href="'+(location.hostname.indexOf('tochka')===0?'/privacy.html':'/privacy')+'">Подробнее</a></p><div><button type="button" value="yes">Можно</button><button type="button" value="no">Нет</button></div>';
b.addEventListener('click',function(e){var x=e.target.value;if(!x)return;keep(x);b.remove();if(x==='yes')start()});document.body.appendChild(b)}
addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.href,p={page:location.pathname};
if(h.indexOf('tochka_rosta_design_bot')>0)goal('bot_free',p);else if(/\/go\.php/.test(h))goal('bot_free',p);else if(h.indexOf('t.me/southdevdes')>0)goal('ask_mark',p);else if(/\/(buy|pay)\.php/.test(h)){var pl=(h.match(/[?&](?:p|plan)=(eco|biz|vip|premium)\b/)||[])[1];p.plan=pl||'';goal(pl?'buy_'+pl:'pay_click',p);if(pl&&on)ym(ID,'reachGoal','pay_click',p)}else if(/#price$/.test(h))goal('price_click',p);else if(h.indexOf('/case')>0)goal('case_open',p)});
var pr=document.getElementById('price');if(pr&&'IntersectionObserver' in window){var o=new IntersectionObserver(function(q){if(q[0].isIntersecting){o.disconnect();goal('price_seen')}},{rootMargin:'0px 0px -40% 0px'});o.observe(pr)}
if(/^(eco|biz|vip|premium)$/.test(pd)){var ok='tr-paid-'+(new URLSearchParams(location.search).get('InvId')||''),seen=0;try{seen=sessionStorage.getItem(ok);sessionStorage.setItem(ok,'1')}catch(e){}
if(!seen){var pp={plan:pd};if(ps>0){pp.order_price=ps;pp.currency='RUB'}goal('paid_'+pd,pp,1)}}
if(v==='yes')start();else if(v!=='no')setTimeout(bar,4000);
})();
