// Buttons for the whole site. Call siteButtons() once. It listens on the document, so it also works for buttons added later.
// It returns a function that stops it. Light on press. Only confirmed clicks trigger actions.
function siteButtons() {
const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)').matches, pass = new WeakSet(), off = new AbortController();
const ring = (b) => { const w = b.offsetWidth, h = b.offsetHeight, o = parseFloat(getComputedStyle(b).getPropertyValue('--o')) || 0, W = w + o * 2 - 1.5, H = h + o * 2 - 1.5, q = Math.min(parseFloat(getComputedStyle(b, ':before').borderTopLeftRadius) || 12, H / 2);
const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'sb-ring'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('aria-hidden', 'true');
[3, 7, 11, 16, 21, 27, 33, 40].forEach((l) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('pathLength', '100'); p.setAttribute('d', `M${q} 0H${W - q}A${q} ${q} 0 0 1 ${W} ${q}V${H - q}A${q} ${q} 0 0 1 ${W - q} ${H}H${q}A${q} ${q} 0 0 1 0 ${H - q}V${q}A${q} ${q} 0 0 1 ${q} 0Z`); p.style.setProperty('--l', l); s.append(p); }); b.append(s); return s; };
// hover: a soft light glides round the line until the mouse leaves
const soft = new Map(), rest = (b) => { const s = soft.get(b); if (!s) return; soft.delete(b); s.style.animation = 'none'; s.classList.add('sb-out'); setTimeout(() => s.remove(), 300); }, glide = (b) => { if (calm || soft.has(b) || b.classList.contains('sb-run')) return; const s = ring(b); s.classList.add('sb-soft'); soft.set(b, s); };
const find = (e) => e.composedPath().find((n) => n.classList && n.classList.contains('sb'));
document.addEventListener('pointerover', (e) => { const b = find(e); if (e.pointerType !== 'mouse') return; soft.forEach((s, o) => { if (o !== b) rest(o); }); if (b) glide(b); }, { signal: off.signal });
document.documentElement.addEventListener('pointerleave', () => soft.forEach((s, o) => rest(o)), { signal: off.signal });

// Show the full glow while the finger is still down. A swipe must never open a dialog.
const capture = { capture: true, signal: off.signal };
const active = new Map();
let pressed;
function clearLight(b) {
  const state = active.get(b);
  if (state) {
    clearTimeout(state.endRing);
    clearTimeout(state.endLight);
    state.ring.remove();
    active.delete(b);
  }
  b.classList.remove('sb-lit', 'sb-run');
}
function release(e) {
  if (!pressed || (e && e.pointerId !== pressed.id)) return;
  pressed.button.classList.remove('sb-lit');
  pressed = null;
}
document.addEventListener('pointerdown', e => {
  if (e.button !== 0 || !e.isPrimary) return;
  release();
  const b = find(e);
  if (!b || b.matches(':disabled')) return;
  rest(b);
  clearLight(b);
  pressed = { button: b, id: e.pointerId };
  b.classList.add('sb-lit');
}, capture);
window.addEventListener('pointerup', release, capture);
window.addEventListener('pointercancel', release, capture);
window.addEventListener('blur', () => release(), { signal: off.signal });

function illuminate(b) {
  rest(b);
  clearLight(b);
  b.classList.add('sb-lit', 'sb-run');
  const streak = ring(b);
  const endRing = setTimeout(() => {
    streak.remove();
    b.classList.remove('sb-run');
  }, 640);
  const endLight = setTimeout(() => {
    clearLight(b);
    if (b.matches(':hover') && matchMedia('(hover:hover)').matches) glide(b);
  }, 1900);
  active.set(b, { ring: streak, endRing, endLight });
}

// Keep the browser's original click for external links, downloads and clipboard actions.
let pending;
document.addEventListener('click', e => {
  const b = find(e);
  if (!b || pass.delete(b) || calm) return;
  illuminate(b);
  const dialog = b.matches('button[data-wait]');
  const section = b.matches('a[href^="#"]') && e.detail > 0 &&
    !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
  clearTimeout(pending);
  if (!dialog && !section) return;
  e.preventDefault();
  e.stopPropagation();
  pending = setTimeout(() => {
    if (!b.isConnected || b.matches(':disabled')) return;
    pass.add(b);
    b.click();
    pass.delete(b);
  }, dialog ? 200 : 900);
}, capture);
return () => {
  off.abort();
  clearTimeout(pending);
  release();
  active.forEach((_, b) => clearLight(b));
  soft.forEach(s => s.remove());
  soft.clear();
};
}
