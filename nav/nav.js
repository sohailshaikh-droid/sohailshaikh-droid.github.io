// Menu. siteNav(header) returns a function that stops it (use it as the cleanup in React's useEffect).
function siteNav(nv) {
const q = (s) => nv.querySelector(s), all = (s) => [...nv.querySelectorAll(s)], off = new AbortController(), on = (el, ev, fn, o = {}) => el.addEventListener(ev, fn, { signal: off.signal, ...o });
const lamp = q('.nv-lamp'), links = q('.nv-links'), tops = all('.nv-links li').map((li) => li.firstElementChild), has = all('.nv-has'), sheet = q('.nv-sheet'), menu = q('.nv-menu'), talk = q('.nv-talk'), root = document.documentElement;
// which link each section belongs to. -1 means no light
const MAP = { top: -1, numbers: -1, work: 0, thinking: 1, workflows: 2, kits: 3, reel: 3, writing: 3, comics: 3, events: 4, partners: 4, stories: 4, hello: -1 };
let here = -1, last = scrollY, raf = 0, shut = 0;
const aim = (el) => { lamp.classList.toggle('on', !!el); if (!el) return; nv.dataset.hour = tops.indexOf(el); const a = el.getBoundingClientRect(), b = links.getBoundingClientRect(); lamp.style.width = a.width + 'px'; lamp.style.transform = `translateX(${a.left - b.left}px)`; };
const dress = (o) => { nv.classList.toggle('go', o); talk.classList.toggle('sb-light', o); talk.classList.toggle('sb-night', o); }; // on the dark bar the button turns light
const open = (li) => has.forEach((x) => { const o = x === li; x.classList.toggle('open', o); x.firstElementChild.setAttribute('aria-expanded', o); });
// Store document positions, not viewport positions. Scroll can now look up
// the active section without asking the browser to lay out the page again.
const sections = Object.keys(MAP).map(id => document.getElementById(id)).filter(Boolean);
const destinations = all('.nv-sheet a:not(.sb)');
let offsets = [], currentId, dirty = true, y = last, height = innerHeight;
const read = () => {
  raf = 0;
  if (dirty) {
    y = scrollY;
    height = innerHeight;
    offsets = sections.map(el => el.getBoundingClientRect().top + y);
    dirty = false;
  }
  const marker = y + height * .4;
  let id = '';
  for (let i = sections.length - 1; i >= 0; i--) {
    if (offsets[i] <= marker) { id = sections[i].id; break; }
  }
  const k = MAP[id] ?? -1;
  const glass = y > 40 || !sheet.hidden;
  if (glass !== nv.classList.contains('go')) dress(glass);
  if (Math.abs(y - last) > 6) { nv.classList.toggle('away', y > last && y > 300); last = y; }
  if (id === currentId && k === here) return;
  currentId = id;
  nv.classList.toggle('night', id === 'hello');
  if (k !== here) { here = k; tops.forEach((t, n) => { t.classList.toggle('here', n === k); if (n === k) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); if (!links.matches(':hover')) aim(tops[k]); }
  destinations.forEach((a) => a.classList.toggle('here', a.getAttribute('href') === '#' + id));
};
const tick = () => { raf = raf || requestAnimationFrame(read); };
// No layout reads in the animation callback while moving through a section.
on(window, 'scroll', () => { y = scrollY; tick(); }, { passive: true });
const invalidate = () => { dirty = true; tick(); };
const sizes = new ResizeObserver(invalidate);
for (const section of sections) sizes.observe(section, { box: 'border-box' });
sizes.observe(document.body);
on(window, 'resize', () => { here = -2; invalidate(); });
q('.nv-bar').addEventListener('transitionend', (e) => { if (e.target === e.currentTarget && e.propertyName === 'width' && !links.matches(':hover')) aim(tops[here]); }, { signal: off.signal });
tops.forEach((t) => on(t, 'pointerenter', (e) => { if (e.pointerType === 'mouse') aim(t); })); on(links, 'pointerleave', () => aim(tops[here]));
has.forEach((li) => { const b = li.firstElementChild; on(li, 'pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(shut); open(li); } }); on(li, 'pointerleave', (e) => { if (e.pointerType === 'mouse') shut = setTimeout(() => open(null), 180); });
on(b, 'click', (e) => { if (e.detail === 0 || !matchMedia('(hover:hover)').matches) open(li.classList.contains('open') ? null : li); else open(li); }); on(li, 'focusout', (e) => { if (!li.contains(e.relatedTarget)) open(null); }); });
const sheetTo = (o) => { sheet.hidden = !o; nv.classList.toggle('menu', o); dress(o || scrollY > 40); root.classList.toggle('nv-lock', o); menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); };
on(menu, 'click', () => sheetTo(sheet.hidden)); on(sheet, 'click', (e) => { const a = e.target.closest('a'); if (a || e.target === sheet) sheetTo(false); }); all('.nv-pop a').forEach((a) => on(a, 'click', () => { open(null); a.blur(); }));
on(document, 'keydown', (e) => { if (e.key !== 'Escape') return; const li = has.find((x) => x.classList.contains('open')); if (li) { open(null); li.firstElementChild.focus(); } else if (!sheet.hidden) { sheetTo(false); menu.focus(); } }); on(document, 'pointerdown', (e) => { if (!nv.contains(e.target)) open(null); });
const wide = matchMedia('(min-width:901px)'); on(wide, 'change', () => { if (wide.matches) sheetTo(false); });
read(); return () => { off.abort(); sizes.disconnect(); cancelAnimationFrame(raf); clearTimeout(shut); root.classList.remove('nv-lock'); };
}
