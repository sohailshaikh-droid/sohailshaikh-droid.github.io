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
  // The browser decodes and presents one transparent, single-play WebP.
  // Fetch the bytes early, but attach the image only after the film leaves.
  let ready = false,
    pending = false,
    source,
    animation,
    introObserver;
  let reveal = 0,
    finish = 0;
  const duration = 40 * 46; // scripts/pack-hero.mjs
  const pulses = [];
  function release() {
    clearTimeout(reveal);
    clearTimeout(finish);
    introObserver?.disconnect();
    for (const pulse of pulses) pulse.cancel();
    pulses.length = 0;
    animation?.remove();
    animation = null;
    if (source) URL.revokeObjectURL(source);
    source = null;
  }
  function done() {
    if (dead || open) return;
    open = true;
    last.style.opacity = 1;
    cv.style.opacity = 0;
    release();
    if (!calm && seen && !document.hidden) timer = setTimeout(next, 700);
  }
  function stop() {
    dead = true;
    off.abort();
    eye.disconnect();
    clearTimeout(timer);
    release();
  }
  function play() {
    if (!ready || open || dead || !seen || document.hidden || animation) return;
    if (!source) {
      if (!pending) done();
      return;
    }
    animation = new Image();
    animation.alt = "";
    animation.className = "hs-opening";
    on(animation, "error", done);
    on(animation, "load", () => {
      if (dead || open) return;
      cv.style.opacity = 0;
      // Let the compositor time the edge highlights without repainting a
      // moving mask across four large translucent surfaces on every frame.
      lights.forEach((el, i) => {
        const at = [0.5, 0.64, 0.78, 0.93][i];
        const pulse = el.animate(
          [{ opacity: 0 }, { opacity: i === 3 ? 0.85 : 1, offset: 0.42 }, { opacity: 0 }],
          { delay: duration * at, duration: 440, easing: "ease-in-out" },
        );
        pulses.push(pulse);
      });
      // The animation holds its last frame until the full-size image is ready.
      finish = setTimeout(() => {
        if (!dead && !open) last.decode().then(done, done);
      }, duration + 120);
    });
    animation.src = source;
    last.before(animation);
  }
  async function prepare() {
    pending = true;
    try {
      const response = await fetch(dir + "opening.webp", { signal: off.signal });
      if (!response.ok) throw new Error("Missing hero animation");
      const bytes = await response.blob();
      if (!dead && !open) source = URL.createObjectURL(bytes);
    } catch {
      // A failed download falls back to the interactive final render.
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
