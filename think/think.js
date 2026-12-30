/* How I think: brings the four instruments to life and runs the two decisions.
   Call once with the section. It returns a function that stops everything. */
function howIThink(root){
  var base=root.dataset.think||'/think/',src=window.THINK_SRC||function(n){return base+n},still=matchMedia('(prefers-reduced-motion:reduce)').matches,dead=false,off=[];
  function on(e,t,f){e.addEventListener(t,f);off.push(function(){e.removeEventListener(t,f)})}
  // ---- where each screen sits inside its 1 x 1 picture: top left, top right, bottom right, bottom left
  var S=560,Q={radar:[[.29498,.26329],[.79788,.32955],[.73136,.75361],[.17583,.67224]],radio:[[.31839,.41598],[.57328,.36014],[.61572,.46742],[.35436,.52638]]};
  function warp(q){var a=q[0],b=q[1],c=q[2],d=q[3],dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D;
    return function(u,v){var w=g*u+h*v+1;return[((b[0]-a[0]+g*b[0])*u+(d[0]-a[0]+h*d[0])*v+a[0])/w*S,((b[1]-a[1]+g*b[1])*u+(d[1]-a[1]+h*d[1])*v+a[1])/w*S]}}
  // ---- the two that move as pictures. Only the part that moves is stored: x, y, width, height
  var F={loupe:{n:40,box:[0.171429, 0.251786, 0.694643, 0.675],ms:4600},compass:{n:40,box:[0.192857, 0.192857, 0.614286, 0.564286],ms:3000}};
  // each "-move" picture holds its 40 steps in a grid, 8 across and 5 down
  function load(k){var f=F[k];if(f.p)return f.p;function get(n){return new Promise(function(ok,no){var m=new Image;m.onload=function(){(m.decode?m.decode():Promise.resolve()).then(function(){ok(m)},function(){ok(m)})};m.onerror=no;m.src=src(n)})}
    return f.p=Promise.all([get(k+'.webp'),get(k+'-move.webp')]).then(function(r){f.base=r[0];f.f=r[1];f.w=r[1].naturalWidth/8;f.h=r[1].naturalHeight/5;f.ready=1})}
  function cell(x,f,i,b){x.drawImage(f.f,i%8*f.w,Math.floor(i/8)*f.h,f.w,f.h,Math.round(b[0]*S),Math.round(b[1]*S),Math.round(b[2]*S),Math.round(b[3]*S))}
  var it=[].slice.call(root.querySelectorAll('[data-k]')).map(function(el){var k=el.dataset.k,cv=el.querySelector('canvas'),o={k:k,el:el,cv:cv,x:cv.getContext('2d'),img:el.querySelector('img'),hot:0,t0:0,step:el.tagName=='LI',map:Q[k]&&warp(Q[k])};cv.width=cv.height=S;
    on(el,'pointerenter',function(){o.hover=true;play(o)});on(el,'pointerleave',function(){o.hover=false});return o});
  var draw={
    radar:function(o,dt){var x=o.x,m=o.map,i,p,R=.475,n=26,T=1.2,c=m(.5,.5);o.a=(o.a===undefined?-.3:o.a)+dt*.0011*(1+o.hot);var A=o.a;x.clearRect(0,0,S,S);x.save();x.beginPath();for(i=0;i<60;i++){p=m(.5+.482*Math.cos(i*.10472),.5+.482*Math.sin(i*.10472));x.lineTo(p[0],p[1]-.03*S)}x.clip(); // the raised rim hides the near edge
      for(i=0;i<n;i++){x.fillStyle='rgba(58,132,255,'+(Math.pow(1-i/n,1.7)*.6).toFixed(3)+')';x.beginPath();x.moveTo(c[0],c[1]);p=m(.5+R*Math.cos(A-i/n*T),.5+R*Math.sin(A-i/n*T));x.lineTo(p[0],p[1]);p=m(.5+R*Math.cos(A-(i+1.06)/n*T),.5+R*Math.sin(A-(i+1.06)/n*T));x.lineTo(p[0],p[1]);x.fill()}
      p=m(.5+R*Math.cos(A),.5+R*Math.sin(A));x.strokeStyle='rgba(170,212,255,.95)';x.lineWidth=1.8;x.beginPath();x.moveTo(c[0],c[1]);x.lineTo(p[0],p[1]);x.stroke();x.restore();
      var g=m(.5+.46/2.6,.5-.42/2.6),d=((A-Math.atan2(-.42,.46))%6.2832+6.2832)%6.2832;x.strokeStyle='rgba(255,170,70,'+Math.exp(-d*1.1).toFixed(3)+')';x.lineWidth=2;x.beginPath();x.ellipse(g[0],g[1],13+d*10.4,10.4+d*8.4,.13,0,7);x.stroke()},
    radio:function(o,dt,t){var x=o.x,m=o.map,i,w,loud=t<o.loud?1:o.hot;o.v=(o.v||0)+(loud-(o.v||0))*.12;x.clearRect(0,0,S,S);x.lineCap='round';x.beginPath();
      for(i=0;i<25;i++){var u=.1+i/24*.8,h=.04+(.25+.16*o.v)*Math.abs(Math.sin(i*.9+t*.0041)*Math.cos(i*.37-t*.0027))*(.72+.28*Math.sin(t*.0009))*Math.exp(-Math.pow((i-12)/9,2)),a=m(u,.5-h),b=m(u,.5+h);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}
      x.strokeStyle='rgba(70,150,255,.28)';x.lineWidth=7;x.stroke();x.strokeStyle='#a9d4ff';x.lineWidth=2.5;x.stroke()}
  };
  // two neighbouring pictures are mixed, so the movement follows the screen and not the number of pictures
  function film(o,t){var f=F[o.k],p=(t-o.t0)/f.ms,x=o.x,b=f.box,s;if(p>=1){o.t0=0;o.img.style.opacity='';x.clearRect(0,0,S,S);if(o.hover)play(o);return}p=Math.max(0,p);
    if(o.k=='compass')s=(78*Math.sin(12.566*p)*Math.exp(-2.6*p)*Math.min(1,(1-p)*5)+35)/2.5;else s=(p*p*(3-2*p)*.35+p*.65)*f.n;
    s=Math.max(0,s);var i=Math.floor(s),m=s-i,A=o.k=='loupe'?i%f.n:Math.min(i,f.n-1),B=o.k=='loupe'?(i+1)%f.n:Math.min(i+1,f.n-1);
    x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,S,S);x.drawImage(f.base,0,0,S,S);x.clearRect(Math.round(b[0]*S),Math.round(b[1]*S),Math.round(b[2]*S),Math.round(b[3]*S));x.globalCompositeOperation='lighter';x.globalAlpha=1-m;cell(x,f,A,b);x.globalAlpha=m;cell(x,f,B,b);x.globalAlpha=1;o.img.style.opacity=0}
  function play(o){if(still||o.map||o.t0||o.wait)return;if(!F[o.k].ready){o.wait=1;load(o.k).then(function(){o.wait=0;if(!dead&&(o.see||o.hover))play(o)},function(){});return}o.t0=performance.now();run()}
  // ---- one loop, only for what is on screen. The screens redraw 30 times a second, the pictures every frame
  var raf=0,last=0,next=0,turn=0,io=new IntersectionObserver(function(es){es.forEach(function(e){it.forEach(function(o){if(o.cv.parentNode==e.target){o.see=e.isIntersecting;if(o.see&&!o.map&&!still)load(o.k).catch(function(){})}})});run()},{rootMargin:'60px'});it.forEach(function(o){io.observe(o.cv.parentNode)});
  function run(){if(!raf&&!still&&!dead)raf=requestAnimationFrame(tick)}
  function tick(t){raf=0;if(dead)return;var busy=false,dt=t-last,slow=dt>30;it.forEach(function(o){if(!o.see){if(o.t0){o.t0=0;o.img.style.opacity='';o.x.clearRect(0,0,S,S)}return}busy=true;if(o.map){if(slow){o.hot+=((o.hover?1:0)-o.hot)*.14;draw[o.k](o,Math.min(dt,60),t)}}else if(o.t0)film(o,t)});
    if(slow)last=t;if(!busy)return;if(!next)next=t+600;if(t>next){next=t+6000;var c=it.filter(function(o){return o.step&&!o.map&&o.see});if(c.length)play(c[turn++%c.length])}run()}
  if(still)it.forEach(function(o){if(o.map)draw[o.k](o,0,900)});
  // ---- the two decisions
  var tabs=[].slice.call(root.querySelectorAll('[role=tab]')),calls=[].slice.call(root.querySelectorAll('.ht-call'));
  function react(i){var o=it.filter(function(o){return o.el==tabs[i]})[0];if(o.map){o.loud=performance.now()+2600}else play(o)}
  function show(i,go){tabs.forEach(function(t,k){t.setAttribute('aria-selected',k==i);t.tabIndex=k==i?0:-1;calls[k].hidden=k!=i});if(go)react(i)}
  tabs.forEach(function(t,i){on(t,'click',function(){show(i,1)});on(t,'keydown',function(e){if(e.key=='ArrowRight'||e.key=='ArrowLeft'){var k=(i+1)%tabs.length;show(k,1);tabs[k].focus()}})});show(0);
  calls.forEach(function(c,n){var opts=[].slice.call(c.querySelectorAll('.ht-a button:not(.ht-show)')),right=+c.dataset.right,ask=c.querySelector('.ht-ask');
    function pick(i){if(c.classList.contains('done'))return;opts.forEach(function(o,k){o.classList.add(k==right?'yes':'no')});c.classList.add('done');ask.textContent=i==right?'Same one I picked.':'Here’s the one I went with.';react(n)}
    opts.forEach(function(o,i){on(o,'click',function(){pick(i)})});on(c.querySelector('.ht-show'),'click',function(){pick(-1)})});
  return function(){dead=true;io.disconnect();cancelAnimationFrame(raf);off.forEach(function(f){f()})}
}
if(typeof module!='undefined')module.exports=howIThink;
