/* The four numbers count once, when they come into view, and each one opens its company's story.
   Call once with the section. It returns a function that stops everything.
   Without this script the finished numbers simply show. */
function countNumbers(root){
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches,raf=0,start=0,off=[];
  var items=[].slice.call(root.querySelectorAll('b')).map(function(b,n){var end=b.textContent,c=b.dataset.count&&b.dataset.count.split('|'),s=b.dataset.steps&&b.dataset.steps.split('|'),dp=c&&(c[1].split('.')[1]||'').length;
    return{b:b,end:end,wait:(b.hasAttribute('data-hold')?900:150)+n*140,ms:s?1700:1300,at:function(p){if(p>=1)return end;if(s)return s[Math.min(s.length-1,Math.floor(p*s.length))];return c[2]+(+c[0]+(c[1]-c[0])*p).toFixed(dp)+c[3]}}});
  if(!still)items.forEach(function(o){o.b.setAttribute('role','img');o.b.setAttribute('aria-label',o.end);o.b.textContent=o.at(0)});
  function tick(t){start=start||t;var busy=false;items.forEach(function(o){var p=Math.min(1,Math.max(0,(t-start-o.wait)/o.ms)),e=1-Math.pow(1-p,3),v=o.at(p<1?Math.min(e,.9999):1);if(o.b.textContent!=v)o.b.textContent=v;if(p<1)busy=true});if(busy)raf=requestAnimationFrame(tick)}
  var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();raf=requestAnimationFrame(tick)}},{threshold:1});if(!still)io.observe(items[0].b);
  // Opens the same story as the company's logo on the wall below. If it can't be found, the link goes to that section
  root.querySelectorAll('a[data-story]').forEach(function(a){function f(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;var name=a.dataset.story,all=[].slice.call(document.querySelectorAll('#work .ws-hit')),caps=[].slice.call(document.querySelectorAll('#work .ws-captions .ws-caption strong')).map(function(x){return x.textContent.trim()}),i=caps.indexOf(name),hit=all[i];if(!hit)return;e.preventDefault();hit.click()}a.addEventListener('click',f);off.push(function(){a.removeEventListener('click',f)})});
  return function(){io.disconnect();cancelAnimationFrame(raf);items.forEach(function(o){o.b.textContent=o.end});off.forEach(function(f){f()})}
}
if(typeof module!='undefined')module.exports=countNumbers;
