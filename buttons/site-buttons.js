// Buttons for the whole site. Call siteButtons() once. It listens on the document, so it also works for buttons added later.
// It returns a function that stops it. A click on any .sb sends light once round the button, then lights it up.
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
document.addEventListener('click', (e) => { const el = find(e);
if (!el || calm) return; if (pass.has(el)) { pass.delete(el); return; }
// Links to a section on this page wait 0.9s so the light can be seen. Everything else happens straight away
const wait = e.detail > 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && (el.hasAttribute('data-wait') || (el.getAttribute('href') || '').startsWith('#'));
if (wait) { e.preventDefault(); e.stopPropagation(); } if (el.classList.contains('sb-run')) return;
rest(el); el.classList.remove('sb-lit'); el.classList.add('sb-run'); const s = ring(el);
setTimeout(() => el.classList.add('sb-lit'), 420); setTimeout(() => { s.remove(); el.classList.remove('sb-run'); }, 640); if (wait) setTimeout(() => { pass.add(el); el.click(); }, 900); setTimeout(() => { el.classList.remove('sb-lit'); if (el.matches(':hover') && matchMedia('(hover:hover)').matches) glide(el); }, 1900);
}, { capture: true, signal: off.signal });
return () => off.abort();
}
