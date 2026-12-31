// Let's talk: click the box and it gets packed. Click again and it opens. Copying the email packs it too.
// talkBox(section) returns a function that stops it (use it as the cleanup in React's useEffect).
function talkBox(root) {
  const COUNT = 56, TIME = 2300;
  const q = (s) => root.querySelector(s), off = new AbortController(), on = (el, ev, fn) => el.addEventListener(ev, fn, { signal: off.signal });
  const cv = q('.lt-box canvas'), cx = cv.getContext('2d'), box = q('.lt-box'), copy = q('button.sb');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let im = [], p = 0, raf = 0, last = -1, dead = false, packed = false, nudge = 0, seen = false;
  const load = () => { if (im.length || calm) return; im = Array.from({ length: COUNT }, (_, i) => { const x = new Image(); x.src = `/talk/frames/${String(i).padStart(2, '0')}.webp`; return x; }); };
  const near = new IntersectionObserver((e) => { if (e[0].isIntersecting) { load(); near.disconnect(); } }, { rootMargin: '1400px' }); near.observe(root);
  const ok = (x) => x && x.complete && x.naturalWidth;
  const draw = () => { let k = Math.round(p * (COUNT - 1)); while (k > 0 && !ok(im[k])) k--; if (k === last || !ok(im[k])) return; last = k; cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(im[k], 0, 0, cv.width, cv.height); };
  const move = (to, time, then) => { cancelAnimationFrame(raf); if (calm) { p = to; then(); return; }
    const from = p, span = Math.abs(to - from) * time; let t0 = 0; last = -1;
    const step = (t) => { if (dead) return; if (!ok(im[0])) { raf = requestAnimationFrame(step); return; } if (!t0) { t0 = t; draw(); root.classList.add('run'); root.classList.remove('done'); }
      const k = span ? Math.min(1, (t - t0) / span) : 1; p = from + (to - from) * k; draw(); if (k < 1) raf = requestAnimationFrame(step); else then(); }; raf = requestAnimationFrame(step); };
  const hit = q('.lt-hit');
  const play = (to) => { if (to === packed) return; packed = to; clearTimeout(nudge); root.classList.remove('dip'); load(); hit.setAttribute('aria-label', to ? 'Open the box again' : 'Pack the box'); move(to ? 1 : 0, to ? TIME : TIME * .62, () => { root.classList.remove('run'); root.classList.toggle('done', to); }); };
  on(hit, 'click', () => play(!packed));
  on(copy, 'click', () => play(true));
  // until someone clicks, the box dips into the carton a little every few seconds, to show it can move
  let used = false; on(hit, 'click', () => { used = true; });
  const dip = (n) => { clearTimeout(nudge); if (used || packed || calm || dead || !seen || n > 5) return; nudge = setTimeout(() => { if (packed) return; if (!ok(im[0])) return dip(n); let t0 = 0;
    const step = (t) => { if (packed || dead) return; if (!t0) { t0 = t; last = -1; p = 0; draw(); root.classList.add('run', 'dip'); } const k = Math.min(1, (t - t0) / 900); p = .115 * Math.sin(Math.PI * k); draw(); if (k < 1) raf = requestAnimationFrame(step); else { p = 0; draw(); root.classList.remove('run', 'dip'); dip(n + 1); } }; raf = requestAnimationFrame(step); }, n ? 4200 : 900); };
  const eye = new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) dip(0); else clearTimeout(nudge); }, { threshold: .45 }); eye.observe(box);
  return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(nudge); near.disconnect(); eye.disconnect(); off.abort(); };
}
