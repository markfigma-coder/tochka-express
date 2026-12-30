import os,re,shutil,subprocess
H=os.path.expanduser(os.environ.get('SIM','~'));T=H+'/www/tochka.southdev.ru/';K=H+'/backup-stat-1231/'
os.makedirs(K,exist_ok=True);G='<script src="/stat.js" defer></script>'
F=[x+'.html' for x in 'index gpb megafon rko sminhouse offer refund privacy consent thanks'.split()]
for f in F+['rk.php']:
  if not os.path.exists(K+f): shutil.copy2(T+f,K+f)
  s=open(T+f,encoding='utf-8',newline='').read()
  if '/stat.js' in s: print('skip',f); continue
  assert s.count('</body>')==1,f
  t=G if f!='rk.php' else '<script src="/stat.js"<?php if ($paid): ?> data-paid="<?= htmlspecialchars((string)$p) ?>" data-sum="<?= (float)($in[\'OutSum\'] ?? 0) ?>"<?php endif; ?> defer></script>'
  s=s.replace('</body>',t+'</body>')
  if f=='privacy.html':
    p=open(H+'/www/express.southdev.ru/privacy.html',encoding='utf-8').read();i=p.index('11. Cookie');i=p.index('<p>',i);n=p[i:p.index('</p>',i)+4]
    i=s.index('11. Cookie');i=s.index('<p>',i);s=s[:i]+n+s[s.index('</p>',i)+4:]
    s,c=re.subn('23( |&nbsp;)декабря( |&nbsp;)2026',r'31\1декабря\g<2>2026',s);print('dates',c)
  open(T+f,'w',encoding='utf-8',newline='').write(s);print('ok',f)
print(subprocess.run(['php','-l',T+'rk.php'],stdout=-1,stderr=-1).stdout.decode())
