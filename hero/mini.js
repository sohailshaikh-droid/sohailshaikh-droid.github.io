// Rendered by scripts/render-mini.cjs. Keep all drawing in the hero's 900-unit space.
function miniSohail(stage) {
  const canvas = document.createElement("canvas");
  const frameWidth = 192, frameHeight = 352, scale = 1.18;
  canvas.width = frameWidth;
  canvas.height = frameHeight;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;height:auto;z-index:2;pointer-events:none";
  canvas.style.left = (730 - frameWidth * scale / 4) / 9 + "%";
  canvas.style.width = frameWidth * scale / 18 + "%";
  const c = canvas.getContext("2d");
  if (!c) return;
  stage.append(canvas);
  // [left, top, width, height] in the original 192 x 352 frame.
  const bounds = [[42,4,123,205],[8,4,164,229],[0,43,148,282],[10,92,149,232],[14,75,151,238],[14,55,155,257],[25,19,155,244],[0,7,192,211],[37,5,132,205],[42,8,115,202],[42,4,118,207],[42,5,119,205]];
  const sheets = new Map();
  let current = 0, previous = -1, disposed = false;
  function prepare(batch) {
    if (disposed || batch >= bounds.length || sheets.has(batch)) return;
    const image = new Image();
    const entry = { image, ready: false };
    sheets.set(batch, entry);
    image.src = "/hero/sequence/" + batch + ".webp";
    image.decode().then(() => {
      if (disposed || sheets.get(batch) !== entry) return;
      entry.ready = true;
      if (batch === Math.min(11, Math.floor(current/800))) draw(current);
    }).catch(() => {
      if (sheets.get(batch) === entry) sheets.delete(batch);
    });
  }
  function draw(ms) {
    current = ms;
    const n = Math.min(287, Math.floor(ms * .030));
    const batch = Math.floor(n / 24);
    for (const id of sheets.keys()) {
      if (id < batch || id > batch + 1) sheets.delete(id);
    }
    prepare(batch);
    const entry = sheets.get(batch);
    if (!entry?.ready) return;
    prepare(batch+1);
    if (previous === n) return;
    previous = n;
    const [x,y,w,h] = bounds[batch];
    c.clearRect(0,0,frameWidth,frameHeight);
    c.drawImage(entry.image, n%4*w, Math.floor(n%24/4)*h, w,h, x,y,w,h);
  }
  let start, frame, wait, pausedAt, enabled=false;
  const preview = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("mini");
  const replay = document.createElement("button");
  if (preview) {
    replay.textContent = "↻  Replay Mini Sohail";
    replay.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:80;border:0;border-radius:40px;background:#14201d;color:white;padding:10px 17px;font:500 14px system-ui;cursor:pointer";
    if (matchMedia("(max-width: 700px)").matches) {
      replay.style.cssText += ";bottom:auto;top:68px;right:10px;padding:6px 11px;font-size:12px";
    }
    replay.onclick = () => { if (enabled) run(0); };
  }
  function cancel() { clearTimeout(wait); cancelAnimationFrame(frame); }
  function tick() {
    if (!enabled) return;
    const t=performance.now()-start;
    if (t>=24000) {run(0);return;}
    draw(t);
    if (t<9600) frame=requestAnimationFrame(tick);
    else {
      // Keep the resting pose in the canvas. Warm the next loop before it starts.
      if (t >= 22500) {
        prepare(0);
        wait = setTimeout(tick, 24000-t);
      } else wait = setTimeout(tick, 22500-t);
    }
  }
  function run(offset) {
    cancel();
    start=performance.now()-offset;
    pausedAt=performance.now();
    tick();
  }
  return {
    ride(index,offset) {
      // The right bevel changes slope as the lid lifts.
      canvas.style.top=(280-61*scale)/9+"%";
      canvas.style.transform = offset ? "translateY(" + offset*.9*200/(frameHeight*scale) + "%)" : "";
      draw(index*46);
    },
    settle(active) {
      this.ride(39,0);
      enabled=active;
      if (preview && canvas.isConnected) document.body.append(replay);
      run(39*46);
    },
    visible(active) {
      if (active===enabled || start===undefined) return;
      enabled=active;
      if (active) { start+=performance.now()-pausedAt; tick(); }
      else { pausedAt=performance.now(); cancel(); }
    },
    stop() { disposed = true; sheets.clear(); cancel(); canvas.remove(); replay.remove(); }
  };
}
