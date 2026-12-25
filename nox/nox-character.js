/** The original Nox, played from its own rendered frames. Rows of nox-full.webp: 0 idle, 1 wave, 2 work, 3 failed, 4-5 look (16 directions clockwise from up). */
const FULL = new URL('./assets/nox-full.webp', import.meta.url).href, IDLE = new URL('./assets/nox-idle.webp', import.meta.url).href;
const MOBILE_ROWS = Array.from({length:6}, (_, i) => new URL('./assets/nox-mobile-row'+i+'.webp', import.meta.url).href), MOBILE_FALLBACK = new URL('./assets/nox-mobile-fallback.png', import.meta.url).href;
const CLIPS = {                                  // [column, ms]
  idle: [0, [[6, 2600], [1, 160], [2, 1100], [1, 180], [6, 1700], [3, 70], [4, 90], [3, 70], [5, 420]]],
  wave: [1, [[0, 150], [1, 150], [2, 150], [1, 150], [2, 150], [1, 150], [3, 520], [0, 160]]],
  work: [2, [[0, 130], [1, 130], [2, 130], [3, 130], [2, 130], [1, 130], [4, 420]]],
  failed: [3, [[0, 260], [1, 200], [2, 200], [3, 700], [4, 600], [5, 500], [6, 1300], [7, 500]]]
};
export function createCharacter(el, { full = true } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), rows = full ? 6 : 1;
  el.classList.add('nox'); el.setAttribute('aria-hidden', 'true');
  el.style.backgroundSize = `800% ${rows * 100}%`;
  let timer = 0, clip = 'idle', on = false, looking = null, loaded = false;
  // iPhone: keep a visible exact neutral PNG until a small independent sprite row decodes.
  // No 12MP sprite decoder or container-unit dependency on the mobile path.
  const mobile = matchMedia('(max-width:480px)').matches;
  const cache = new Map(); let desired = [0,6];
  function mobileFrame() {
    if (!loaded || !mobile) return;
    const [r,c] = desired, url = full ? MOBILE_ROWS[r] : IDLE;
    let entry = cache.get(url);
    if (!entry) {
      entry = {state:'loading'}; cache.set(url,entry);
      const img = new Image(); img.onload = () => { entry.state='ready'; mobileFrame(); }; img.onerror = () => { entry.state='failed'; };
      img.src = url;
    }
    if (entry.state !== 'ready') return; // the last rendered frame / PNG remains visible
    el.style.backgroundSize='800% 100%'; el.style.backgroundPosition=`${c/7*100}% 0%`;
    el.style.backgroundImage=`url("${url}")`;
  }
  const cell = (r, c) => { if (mobile) { desired=[r,c]; mobileFrame(); } else el.style.backgroundPosition = `${c / 7 * 100}% ${rows > 1 ? r / (rows - 1) * 100 : 0}%`; };
  function step(i) {
    clearTimeout(timer);
    if (!on) return;
    if (looking !== null) return cell(4 + (looking >> 3), looking & 7);
    const [r, f] = CLIPS[clip];
    if (calm.matches) return cell(r, clip === 'idle' ? 6 : f[clip === 'wave' ? 2 : 0][0]);
    cell(r, f[i][0]);
    timer = setTimeout(() => { if (i + 1 === f.length && clip === 'wave') clip = 'idle', step(0); else step((i + 1) % f.length); }, f[i][1]);
  }
  cell(0, 6);
  return {
    load() { if (!loaded) { loaded = true; if (mobile) { el.style.backgroundSize='contain'; el.style.backgroundPosition='center'; el.style.backgroundImage=`url("${MOBILE_FALLBACK}")`; mobileFrame(); } else el.style.backgroundImage = `url("${full ? FULL : IDLE}")`; } },
    start() { this.load(); if (!on) { on = true; step(0); } },
    stop() { on = false; clearTimeout(timer); },
    play(name) { if (!full && name !== 'idle') return; looking = null; clip = name; step(0); },
    look(dir) { if (!full || calm.matches || dir === looking || !['idle'].includes(clip)) return; looking = dir; step(0); }
  };
}
