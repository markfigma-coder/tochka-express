/* После 23:59 3 января (МСК) buy.php берёт обычную цену. Этот файл в ту же минуту меняет цену на страницах, чтобы сайт и счёт не расходились. До этого момента ничего не делает */
(function(){var END=new Date('2027-01-04T00:00:00+03:00').getTime(),done=false;
function swap(){if(done)return;done=true;
document.querySelectorAll('.h-promo,.htk-ev,.timer,.fin-note,.tf-p em,.tf-p s,.htk-seat s,.prs s').forEach(function(e){e.style.display='none'});
var f=function(t){return t.replace(/(\d*)(\d)([ \u00a0])900(?!\d)/g,function(m,h,d,sp){var v=h+d;return v==='5'?'6'+sp+'900':v==='14'?'19'+sp+'900':m})},w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode())if(!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)&&/900/.test(n.data)){var x=f(n.data);if(x!==n.data)n.data=x}
document.querySelectorAll('[aria-label*="900"]').forEach(function(e){e.setAttribute('aria-label',f(e.getAttribute('aria-label')))})}
function tick(){var left=END-Date.now();if(left<=0)swap();else setTimeout(tick,Math.min(left+200,3600000))}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()>=END)swap()});
tick()})();
