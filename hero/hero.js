// Hero object: the box opens once, then a blue light catches each layer. Hover or tap a layer for its line.
// heroObject(section) returns a function that stops it (use it as the cleanup in React's useEffect).
const heroTravel = 30;
const heroLid = [604,604,603,603,601,598,595,591,586,581,575,569,562,554,544,533,520,507,493,479,465,451,436,422,408,394,382,371,361,353,345,338,331,325,319,315,312,311,310,310];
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
      if (active() && !calm) timer = setTimeout(next, 600);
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
  const paint = heroRenderer(cv);
  const mini = !calm && typeof miniSohail === "function" ? miniSohail(stage) : null;
  mini?.ride(0, heroLid[0] - heroLid[39] - heroTravel);
  for (const element of [...lights, ...zones]) {
    if (+element.dataset.n > 2) element.style.marginTop = (heroTravel / 9).toFixed(3) + "%";
  }
  const frames = [], pulses = [];
  const step = 46, duration = 40 * step;
  let ready = false, requested = false, started = false, running = false;
  let introObserver, reveal, raf, startedAt, elapsed = 0, shown = -1;
  let cursor = 0, decoding = 0, failed = false;
  const active = () => seen && !document.hidden && !dead;
  // The same file runs in the page and a short-lived worker. A blocked or
  // unsupported worker falls back to drawing the original frames locally.
  let worker, still, display, presenter;
  // Hand off worker frames directly. Keep the original 2D canvas for the
  // closed pose, high-resolution still and browsers without bitmaprenderer.
  function removeDisplay() {
    display?.remove();
    display = presenter = null;
    cv.style.visibility = "";
  }
  function present(image, i, composed) {
    if (composed && presenter) {
      try {
        presenter.transferFromImageBitmap(image);
        cv.style.visibility = "hidden";
        return;
      } catch { /* Switch to the normal canvas for the rest of the lift. */ }
    }
    if (display) removeDisplay();
    paint(image, i, composed);
  }
  const jobs = new Map();
  function stopWorker() {
    worker?.terminate();
    worker = null;
    for (const resolve of jobs.values()) resolve(null);
    jobs.clear();
  }
  function startWorker() {
    if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) return;
    try {
      worker = new Worker(dir + "hero.js?v=6");
      display = document.createElement("canvas");
      display.width = display.height = 900;
      display.style.background = "none";
      display.setAttribute("aria-hidden", "true");
      presenter = display.getContext("bitmaprenderer");
      if (presenter) cv.after(display);
      worker.onerror = stopWorker;
      worker.onmessageerror = stopWorker;
      worker.onmessage = ({ data: { index, bitmap } }) => {
        jobs.get(index)?.(bitmap);
        jobs.delete(index);
        if (!bitmap) stopWorker();
      };
    } catch { stopWorker(); }
  }
  // Prepare the full-resolution resting pose during playback so the last
  // frame only has to copy it. The original image remains the fallback.
  async function prepareStill() {
    try {
      await last.decode();
      if (!worker || !active()) return;
      const source = await createImageBitmap(last);
      if (!worker || !active()) {
        source.close();
        return;
      }
      jobs.set(40, bitmap => { still = bitmap; });
      try { worker.postMessage({ index: 40, source }, [source]); }
      catch {
        source.close();
        jobs.delete(40);
      }
    } catch { /* The native image may still load before done(). */ }
  }
  async function prepareFrame(frame, index) {
    if (worker) {
      const bitmap = await new Promise(resolve => {
        jobs.set(index, resolve);
        try { worker.postMessage({ index, blob: frame.blob }); }
        catch { stopWorker(); }
      });
      if (bitmap) {
        frame.composed = true;
        return bitmap;
      }
      if (open || dead) return null;
    }
    return decode(frame.blob);
  }
  function release() {
    removeDisplay();
    stopWorker();
    clearTimeout(reveal);
    cancelAnimationFrame(raf);
    introObserver?.disconnect();
    for (const pulse of pulses) pulse.cancel();
    pulses.length = 0;
    cv.classList.remove("hs-opening");
    for (const frame of frames) frame?.image?.close?.();
    frames.length = 0;
  }
  function showStill() {
    if (last.complete) done();
    else {
      last.addEventListener("load", done, { once: true, signal: off.signal });
      last.addEventListener("error", done, { once: true, signal: off.signal });
    }
  }
  function done() {
    if (dead || open) return;
    running = false;
    open = true;
    mini?.settle(active());
    release();
    cv.style.backgroundImage = "none";
    if (paint && last.naturalWidth) paint(still || last, 39, !!still);
    else if (!paint || shown < 0) last.style.opacity = "1";
    still?.close();
    still = null;
    if (!calm && active()) timer = setTimeout(next, 700);
  }
  function stop() {
    dead = true;
    mini?.stop();
    still?.close();
    off.abort();
    eye.disconnect();
    clearTimeout(timer);
    release();
    cv.style.backgroundImage = "";
    last.style.opacity = "";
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
  // Two decoders, at most six frames ahead. Close each bitmap after use.
  async function decode(blob) {
    if (typeof createImageBitmap === "function") {
      try { return await createImageBitmap(blob); } catch { /* Try the native image loader. */ }
    }
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    try { await img.decode(); return img; }
    finally { URL.revokeObjectURL(img.src); }
  }
  function fill() {
    if (!active() || failed || open) return;
    while (decoding < 2 && cursor < frames.length && cursor <= shown + 6) {
      const index = cursor++, frame = frames[index];
      decoding++;
      prepareFrame(frame, index).then(image => {
        if (!image) return;
        decoding--;
        if (frames[index] !== frame || index <= shown) image.close?.();
        else frame.image = image;
        fill();
        play();
      }, () => {
        decoding--;
        failed = true;
        play();
      });
    }
  }
  function tick() {
    if (!running) return;
    const time = performance.now() - startedAt;
    const target = Math.min(39, Math.floor(time / step));
    if (target !== shown) {
      // If the main thread was busy, display the newest ready frame.
      for (let i = Math.min(target, cursor - 1); i > shown; i--) {
        if (!frames[i].image) continue;
        present(frames[i].image, i, frames[i].composed);
        mini?.ride(i, heroLid[i] - heroLid[39] - heroTravel + heroLayerShift(i));
        while (shown < i) {
          const n = ++shown;
          frames[n].image?.close?.();
          frames[n] = null;
        }
        break;
      }
      fill();
    }
    if (time >= duration + 120 || failed) {
      showStill();
    } else raf = requestAnimationFrame(tick);
  }
  function play() {
    if (!ready || !active() || open || running) return;
    if (failed || !paint) {
      showStill();
      return;
    }
    if (!started) {
      if (!frames[0]?.image || !frames[1]?.image || !frames[2]?.image) return;
      started = true;
      // Prepare the still only after the opening buffer is established.
      if (worker) void prepareStill();
      cv.style.backgroundImage = "none";
      cv.classList.add("hs-opening");
      lights.forEach((el, i) => {
        const at = [0.5, 0.64, 0.78, 0.93][i];
        pulses.push(el.animate(
          [{ opacity: 0 }, { opacity: i === 3 ? 0.85 : 1, offset: 0.42 }, { opacity: 0 }],
          { delay: duration * at, duration: 440, easing: "ease-in-out" },
        ));
      });
    } else {
      for (const pulse of pulses) if (pulse.playState === "paused") pulse.play();
    }
    running = true;
    startedAt = performance.now() - elapsed;
    tick();
  }
  async function prepare() {
    try {
      startWorker();
      const response = await fetch(dir + "opening.webp", { signal: off.signal });
      if (!response.ok) throw new Error("Missing hero animation");
      const bytes = await response.arrayBuffer();
      if (dead || open) return;
      unpack(bytes);
      fill();
    } catch {
      failed = true;
      play();
    }
  }
  function visibility() {
    if (dead || calm) return;
    mini?.visible(active());
    if (!active()) {
      clearTimeout(timer);
      if (running) {
        running = false;
        elapsed = performance.now() - startedAt;
        cancelAnimationFrame(raf);
        for (const pulse of pulses) if (pulse.playState === "running") pulse.pause();
      }
    } else if (open) {
      clearTimeout(timer);
      if (!held) timer = setTimeout(next, 700);
    } else if (!requested) {
      requested = true;
      if (paint) void prepare();
      else play();
    } else {
      fill();
      play();
    }
  }
  const eye = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    visibility();
  });
  eye.observe(stage);
  if (calm) {
    showStill();
    return stop;
  }
  // Preserve the centred, closed pose during the opening film.
  if (paint) {
    const closed = new Image();
    closed.src = dir + "frames/00.webp";
    closed.decode().then(() => {
      if (started || dead || open) return;
      paint(closed, 0);
      cv.style.backgroundImage = "none";
    }, () => {});
  }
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

// Buyer offsets for frames 18–28.
const buyerY = [94, 80, 67, 54, 41, 30, 20, 12, 6, 3, 1];
const heroLayerShift = index => index < 18 ? 0 : Math.round(heroTravel * (1 - (buyerY[index - 18] || 0) / 104));

function heroRenderer(cv) {
  // The original frames contain the entire device. Position two views of the
  // same frame along Buyer's lower edge, keeping Product and Market anchored.
  // Coordinates use the opening's 900-unit square, also for the 1600px still.
  const edge = [
    [0, 403], [264, 403], [280, 407], [356, 429], [450, 457],
    [530, 481], [553, 486], [576, 488], [600, 488], [622, 485],
    [642, 480], [658, 472], [710, 428], [790, 363], [900, 363],
  ];


  // The four engravings are part of each frame. Slide a narrow view of the
  // same render along each sloped face. Coordinates are in the 900px opening,
  // including the movement of the lid, lens and board before they settle.
  const lid = heroLid;
  const lens = [645,645,644,643,641,639,636,632,627,622,616,610,603,596,586,575,563,550,536,522,509,495,483,472,463,455,449,445,442];
  const board = [669,669,668,667,666,663,660,656,651,646,641,636,631,626,621,618,615,613,612];
  const faceCentre = 416;

  // Composite only when a new frame arrives. All coordinates are in the
  // original 900-unit artboard, even for the full-resolution 1600px still.
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  function paint(image, index, composed = false) {
    const size = image.naturalWidth || image.width;
    if (cv.width !== size) cv.width = cv.height = size;
    if (composed) {
      // Each worker bitmap covers the complete canvas. Replace its pixels,
      // including transparency, in one native-size draw without a prior clear.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(image, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      return;
    }
    ctx.setTransform(size / 900, 0, 0, size / 900, 0, 0);
    ctx.clearRect(0, 0, 900, 900);
    const lift = heroLayerShift(index);
    if (lift) {
      const offset = buyerY[index - 18] || 0;
      for (const bottom of [true, false]) {
        ctx.save();
        if (!bottom) ctx.translate(0, lift);
        ctx.beginPath();
        ctx.moveTo(0, bottom ? 900 : 0);
        for (const [x, y] of edge) ctx.lineTo(x, y + offset * (1 + (x - 430) * 0.00016));
        ctx.lineTo(900, bottom ? 900 : 0);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(image, 0, 0, 900, 900);
        ctx.restore();
      }
    } else {
      ctx.drawImage(image, 0, 0, 900, 900);
    }

    // Reuse the same decoded surface for the four original engravings.
    function align(x, y, slope, halfWidth, halfHeight, shift = 0) {
      const dx = faceCentre - x;
      ctx.save();
      ctx.translate(dx, dx * slope + shift);
      ctx.beginPath();
      const dy = halfWidth * slope;
      ctx.moveTo(x - halfWidth, y - dy - halfHeight);
      ctx.lineTo(x + halfWidth, y + dy - halfHeight);
      ctx.lineTo(x + halfWidth, y + dy + halfHeight);
      ctx.lineTo(x - halfWidth, y - dy + halfHeight);
      ctx.closePath();
      ctx.clip();
      const left = x - halfWidth - 2, top = y - dy - halfHeight - 2;
      const w = 2 * halfWidth + 4, h = 2 * (dy + halfHeight) + 4, k = size / 900;
      ctx.drawImage(image, left*k, top*k, w*k, h*k, left, top, w, h);
      ctx.restore();
    }
    const rise = (604 - lid[index]) / 294;
    align(430 - 2 * rise, lid[index], .365 - .105 * rise, 66, 16, lift);
    const lensY = lens[index] ?? 441, lensRise = (645 - lensY) / 204;
    align(430 - 2 * lensRise, lensY, .36 - .065 * lensRise, 43, 10.5, lift);
    align(430, board[index] ?? 611, .348, 47, 10);
    align(431, 727, .37, 58, 17);
  }
  return paint;
}

// Use the same clipping paths for the opening, the still and the fallback.
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  const surface = new OffscreenCanvas(900, 900);
  const paint = heroRenderer(surface);
  self.onmessage = async ({ data: { index, blob, source } }) => {
    let image;
    try {
      image = source || await createImageBitmap(blob);
      const target = source ? new OffscreenCanvas(source.width, source.height) : surface;
      if (source) heroRenderer(target)(source, 39);
      else paint(image, index);
      const bitmap = target.transferToImageBitmap();
      self.postMessage({ index, bitmap }, [bitmap]);
    } catch {
      self.postMessage({ index, bitmap: null });
    } finally {
      image?.close();
    }
  };
}
