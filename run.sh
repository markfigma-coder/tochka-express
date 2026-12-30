set -e
U=https://raw.githubusercontent.com/markfigma-coder/tochka-express/1b3942b21471fc700140c3d9b9de76e512d71db0
E=~/www/express.southdev.ru; T=~/www/tochka.southdev.ru; B=~/backup-stat-1231
rm -f ~/p2.py ~/patch-stat.py
cd "$(dirname "$0")"; mkdir -p $B/express
for f in stat.js t.php privacy.html; do curl -sS -m 25 -O $U/$f; done
sha256sum -c <<'S'
7a2e0bcdc58ad263baf58bc7f6840034a002ceded844327bb3446a0dc0bb535a  stat.js
3e71377aa6b0d9279ca5b36def21d151b81fbf0a4effcae2e7566904e4c7a859  t.php
29fb1daffd2e02c771a6c61d4fc297c5a2dfbd7d5cdfa5d683da3138e6568d3c  privacy.html
S
for f in stat.js t.php privacy.html; do [ -e $B/express/$f ] || cp -p $E/$f $B/express/; done
cp stat.js t.php privacy.html $E/; cp stat.js t.php $T/
/opt/python/python-3.8.8/bin/python patch.py
