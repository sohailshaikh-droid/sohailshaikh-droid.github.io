// Hero object: the box opens once, then a blue light catches each layer. Hover or tap a layer for its line.
// heroObject(section) returns a function that stops it (use it as the cleanup in React's useEffect).
function heroObject(root) {
  const dir = root.dataset.hero || "/hero/",
    q = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)];
  const stage = q(".hs-stage"),
    cv = q(".hs-obj canvas"),
    last = q(".hs-final"),
    lights = all(".hs-light"),
    zones = all(".hs-obj b"),
    lines = all(".hs-say p");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    off = new AbortController(),
    on = (el, ev, fn) => el.addEventListener(ev, fn, { signal: off.signal });
  let turn = -1,
    timer = 0,
    held = false,
    open = false,
    dead = false,
    seen = false;
  const light = (k) => lights.forEach((x, n) => x.classList.toggle("on", n === k)),
    line = (k) => lines.forEach((x, n) => x.classList.toggle("on", n === k));
  const next = () => {
    clearTimeout(timer);
    if (held || calm || dead) return;
    if (!seen || document.hidden) return;
    turn = (turn + 1) % 5;
    light(turn === 4 ? -1 : turn);
    timer = setTimeout(next, turn === 4 ? 3200 : 1600);
  };
  const pick = (k) => {
      held = true;
      clearTimeout(timer);
      light(k);
      line(k);
      turn = k;
    },
    drop = () => {
      held = false;
      line(-1);
      light(-1);
      clearTimeout(timer);
      timer = setTimeout(next, 600);
    };
  zones.forEach((b, k) => {
    on(b, "pointerenter", (e) => {
      if (open && e.pointerType === "mouse") pick(k);
    });
    on(b, "pointerleave", (e) => {
      if (open && e.pointerType === "mouse") drop();
    });
    on(b, "click", () => {
      if (open) pick(k);
    });
  });
  on(document, "pointerdown", (e) => {
    if (open && held && e.pointerType !== "mouse" && !stage.contains(e.target)) drop();
  });
  // The original frames contain the entire device. Position two views of the
  // same frame along Buyer's lower edge, keeping Product and Market anchored.
  // Coordinates use the opening's 900-unit square, also for the 1600px still.
  const edge = [
    [0, 403], [264, 403], [280, 407], [356, 429], [450, 457],
    [530, 481], [553, 486], [576, 488], [600, 488], [622, 485],
    [642, 480], [658, 472], [710, 428], [790, 363], [900, 363],
  ];
  const buyerY = [94, 80, 67, 54, 41, 30, 20, 12, 6, 3, 1]; // frames 18–28
  const travel = 30;
  const percent = n => (n / 9).toFixed(3) + "%";
  // The four engravings are part of each frame. Slide a narrow view of the
  // same render along each sloped face. Coordinates are in the 900px opening,
  // including the movement of the lid, lens and board before they settle.
  const lid = [604,604,603,603,601,598,595,591,586,581,575,569,562,554,544,533,520,507,493,479,465,451,436,422,408,394,382,371,361,353,345,338,331,325,319,315,312,311,310,310];
  const lens = [645,645,644,643,641,639,636,632,627,622,616,610,603,596,586,575,563,550,536,522,509,495,483,472,463,455,449,445,442];
  const board = [669,669,668,667,666,663,660,656,651,646,641,636,631,626,621,618,615,613,612];
  const faceCentre = 416;
  const layerShift = index => index < 18 ? 0 : Math.round(travel * (1 - (buyerY[index - 18] || 0) / 104));
  const names = Array.from({ length: 4 }, () => {
    const view = document.createElement("span");
    view.className = "hs-engraving";
    view.setAttribute("aria-hidden", "true");
    return view;
  });
  function centreNames(src, index) {
    const lift = layerShift(index);
    let slot = 0;
    function align(x, y, slope, halfWidth, halfHeight, shift = 0) {
      const view = names[slot++];
      view.style.backgroundImage = 'url("' + src + '")';
      const point = (dx, dy) => percent(x + dx) + " " + percent(y + dx * slope + dy);
      view.style.clipPath = "polygon(" + [
        point(-halfWidth, -halfHeight), point(halfWidth, -halfHeight),
        point(halfWidth, halfHeight), point(-halfWidth, halfHeight),
      ].join(",") + ")";
      const dx = faceCentre - x;
      view.style.transform = "translate(" + percent(dx) + "," + percent(dx * slope + shift) + ")";
    }
    const rise = (604 - lid[index]) / 294;
    align(430 - 2 * rise, lid[index], .365 - .105 * rise, 66, 16, lift);
    const lensY = lens[index] ?? 441, lensRise = (645 - lensY) / 204;
    align(430 - 2 * lensRise, lensY, .36 - .065 * lensRise, 43, 10.5, lift);
    align(430, board[index] ?? 611, .348, 47, 10);
    align(431, 727, .37, 58, 17);
  }
  function positionLayers(base, index) {
    if (index < 18) return null;
    const offset = buyerY[index - 18] || 0;
    const shift = layerShift(index);
    const seam = edge.map(([x, y]) => {
      // The camera's perspective makes the nearer corner move slightly more.
      const dy = offset * (1 + (x - 430) * 0.00016);
      return percent(x) + " " + percent(y + dy);
    }).join(",");
    const top = base.cloneNode(false);
    top.alt = "";
    top.removeAttribute("class");
    top.style.clipPath = "polygon(0 0," + seam + ",100% 0)";
    top.style.transform = "translateY(" + percent(shift) + ")";
    base.style.clipPath = "polygon(0 100%," + seam + ",100% 100%)";
    return top;
  }
  const upper = positionLayers(last, 39);
  upper.className = "hs-final";
  last.after(upper);
  upper.after(...names);
  if (!calm) centreNames(dir + "frames/00.webp", 0);
  for (const element of [...lights, ...zones]) {
    if (+element.dataset.n > 2) element.style.marginTop = percent(travel);
  }
  let ready = false, pending = false, animation, introObserver;
  let reveal = 0, finish = 0, raf = 0;
  const pulses = [];
  const frames = [];
  const step = 46; // same 40 frames and clock as scripts/pack-hero.mjs
  const duration = 40 * step;
  function release() {
    clearTimeout(reveal);
    clearTimeout(finish);
    cancelAnimationFrame(raf);
    introObserver?.disconnect();
    for (const pulse of pulses) pulse.cancel();
    pulses.length = 0;
    animation?.remove();
    animation = null;
    for (const frame of frames) if (frame.src) URL.revokeObjectURL(frame.src);
    frames.length = 0;
  }
  function done() {
    if (dead || open) return;
    open = true;
    centreNames(last.src, 39);
    upper.style.opacity = last.style.opacity = 1;
    cv.style.opacity = 0;
    release();
    if (!calm && seen && !document.hidden) timer = setTimeout(next, 700);
  }
  function stop() {
    dead = true;
    off.abort();
    eye.disconnect();
    release();
    names.forEach(view => view.remove());
    upper.remove();
    last.style.clipPath = "";
  }
  // Reuse the one network request. pack-hero stores each complete WebP's
  // ALPH and VP8 chunks verbatim. Restore its still header without re-encoding.
  function unpack(bytes) {
    const view = new DataView(bytes);
    const header = new Uint8Array(bytes.slice(0, 30));
    header[20] = 0x10;
    for (let p = 12; p + 8 <= bytes.byteLength;) {
      const size = view.getUint32(p + 4, true);
      if (view.getUint32(p) === 0x414e4d46) { // ANMF
        const payload = new Uint8Array(bytes, p + 24, size - 16);
        new DataView(header.buffer).setUint32(4, 22 + payload.length, true);
        frames.push({ blob: new Blob([header, payload], { type: "image/webp" }) });
      }
      p += 8 + size + (size % 2);
    }
    if (frames.length !== 40) throw new Error("Unexpected opening frame count");
  }
  function queueFrame(i) {
    const frame = frames[i];
    if (!frame || frame.src) return;
    const base = new Image();
    base.alt = "";
    frame.src = base.src = URL.createObjectURL(frame.blob);
    const top = positionLayers(base, i);
    frame.images = top ? [base, top] : [base];
    Promise.all(frame.images.map(img => img.decode())).then(() => {
      frame.ready = true;
      if (i === 0) play();
    }, () => { if (frames[i] === frame) done(); });
  }
  function play() {
    if (!ready || open || dead || !seen || document.hidden || animation) return;
    if (!frames.length) {
      if (!pending) done();
      return;
    }
    if (!frames[0].ready) return;
    animation = document.createElement("div");
    animation.className = "hs-opening";
    last.before(animation);
    cv.style.opacity = 0;
    lights.forEach((el, i) => {
      const at = [0.5, 0.64, 0.78, 0.93][i];
      pulses.push(el.animate(
        [{ opacity: 0 }, { opacity: i === 3 ? 0.85 : 1, offset: 0.42 }, { opacity: 0 }],
        { delay: duration * at, duration: 440, easing: "ease-in-out" },
      ));
    });
    let shown = -1;
    const start = performance.now();
    function tick() {
      const i = Math.min(39, Math.floor((performance.now() - start) / step));
      if (i !== shown) {
        for (let n = i; n <= i + 3; n++) queueFrame(n);
        if (frames[i].ready) {
          animation.replaceChildren(...frames[i].images);
          centreNames(frames[i].src, i);
          for (let n = Math.max(0, shown); n < i; n++) {
            if (frames[n].src) URL.revokeObjectURL(frames[n].src);
            frames[n] = {};
          }
          shown = i;
        }
      }
      if (shown < 39) raf = requestAnimationFrame(tick);
    }
    tick();
    finish = setTimeout(() => last.decode().then(done, done), duration + 120);
  }
  async function prepare() {
    pending = true;
    try {
      const response = await fetch(dir + "opening.webp", { signal: off.signal });
      if (!response.ok) throw new Error("Missing hero animation");
      const bytes = await response.arrayBuffer();
      if (dead || open) return;
      unpack(bytes);
      for (let i = 0; i < 4; i++) queueFrame(i);
    } catch {
      frames.length = 0;
    } finally {
      pending = false;
      play();
    }
  }
  let requested = false;
  function visibility() {
    if (dead || calm) return;
    if (!seen || document.hidden) {
      clearTimeout(timer);
      if (animation) done();
      return;
    }
    if (open) {
      clearTimeout(timer);
      if (!held) timer = setTimeout(next, 700);
    } else if (!requested) {
      requested = true;
      void prepare();
    } else play();
  }
  const eye = new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting;
      visibility();
    },
    { rootMargin: "350px 0px" },
  );
  eye.observe(stage);
  if (calm) {
    done();
    return stop;
  }
  cv.style.opacity = "";
  last.style.opacity = "";
  on(document, "visibilitychange", visibility);
  function afterIntro() {
    introObserver?.disconnect();
    reveal = setTimeout(() => {
      ready = true;
      play();
    }, 160);
  }
  const intro = document.querySelector(".headphone-intro");
  if (intro) {
    introObserver = new MutationObserver(() => {
      if (!intro.isConnected) afterIntro();
    });
    introObserver.observe(intro.parentNode, { childList: true });
  } else afterIntro();
  return stop;
}
