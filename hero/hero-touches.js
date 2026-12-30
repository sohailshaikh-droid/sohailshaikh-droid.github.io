// Hero touches. heroTouches(section) returns a function that stops it (use it as the cleanup in React's useEffect).
function heroTouches(root) {
const all = (s) => [...root.querySelectorAll(s)], tags = all('.hs-tags li'), sw = root.querySelector('.hs-open'), lights = all('.hs-light'), lines = all('.hs-say p');
const off = new AbortController(); let timers = [], back = 0, say = 0, shown = -1;
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
// the two icons wake up, then the switch turns on
const start = () => { if (document.querySelector('.intro-frame')) { later(start, 200); return; } // not while the headphones opening is still up
tags.forEach((li, n) => later(() => li.classList.add('on'), [350, 650, 1100][n])); };
start();
// it can be switched off, but it always turns itself back on
sw.addEventListener('click', () => { clearTimeout(back); if (!sw.classList.toggle('on')) back = later(() => sw.classList.add('on'), 1300); }, { signal: off.signal });
// the line under the box follows the blue light by itself
const follow = () => { const k = lights.findIndex((x) => x.classList.contains('on')); if (k === shown) return; shown = k; clearTimeout(say); const show = () => lines.forEach((x, n) => x.classList.toggle('on', n === k)); if (k < 0) show(); else say = later(show, 420); };
const eye = new MutationObserver(follow); lights.forEach((x) => eye.observe(x, { attributes: true, attributeFilter: ['class'] }));
return () => { off.abort(); eye.disconnect(); timers.forEach(clearTimeout); };
}
