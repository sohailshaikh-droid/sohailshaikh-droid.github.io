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
  const sheet = new Image();
  sheet.src = "/hero/mini.webp?v=2";
  let loaded = false, current = 0, previous = -1;
  sheet.decode().then(() => {
    if (!canvas.isConnected) return;
    loaded = true;
    draw(current);
  }).catch(() => canvas.remove());

  function draw(ms) {
    current = ms;
    const n = Math.min(287, Math.floor(ms * .030));
    if (!loaded || n === previous) return;
    previous = n;
    c.clearRect(0,0,frameWidth,frameHeight);
    // Contact with the top face fades as the character loses his seat.
    const contact = Math.min(1, Math.max(0, (1590-ms)/290, (ms-5500)/900));
    c.save();
    c.translate(96,122);
    c.rotate(-.63);
    c.scale(1,.3);
    const shade = c.createRadialGradient(-9,0,2,-9,0,55);
    shade.addColorStop(0,"rgba(49,26,10,.65)");
    shade.addColorStop(1,"rgba(49,26,10,0)");
    c.globalAlpha = contact;
    c.fillStyle = shade;
    c.fillRect(-65,-55,112,110);
    c.restore();
    // The two hands stay on the lip throughout the pull-up.
    if (ms>1540 && ms<6100) {
      for (const [x,y,from,to] of [[134,97,1550,5050],[64,144,2090,4890],[80,115,5280,5670],[150,88,5270,6090]]) {
        if (ms < from || ms > to) continue;
        c.globalAlpha = Math.min(1,(ms-from)/85,(to-ms)/110);
        c.beginPath();
        c.ellipse(x-3,y+3,9,4,-.63,0,Math.PI*2);
        c.fillStyle = "rgba(67,38,26,.27)";
        c.fill();
      }
    }
    c.globalAlpha = 1;
    // Soft cast shadow on the lid only. The legs pass beyond the bevel.
    const paint = () => c.drawImage(sheet, n%12*144, Math.floor(n/12)*264,
      144,264, 0,0,frameWidth,frameHeight);
    c.save();
    c.beginPath();
    c.moveTo(0,62); c.lineTo(192,-75); c.lineTo(192,145); c.lineTo(0,283);
    c.closePath(); c.clip();
    c.shadowColor = "rgba(48,27,14,.39)";
    c.shadowBlur = 7 + 4*(1-contact);
    c.shadowOffsetX = -6 - 4*(1-contact);
    c.shadowOffsetY = 6;
    paint();
    c.restore();
    paint();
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
    else wait=setTimeout(tick,24000-t);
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
      canvas.style.top=(280-61*scale+offset*.9)/9+"%";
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
    stop() { cancel(); canvas.remove(); replay.remove(); }
  };
}
