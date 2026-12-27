/* Numbers flicker and count up every time they scroll into view. */
(function(){
try{
if(!('IntersectionObserver' in window)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
var home=!!document.getElementById('heroStage');
var SEL=home?'.latest2 .stat-n,#work .case .big,#work .case .pts li b,.sh-stats .chip,.hero-copy .scale b':'main .big,main .big + .m,main td:nth-child(3)';
var DUR=1600,seen=new WeakSet(),ready=!home,waiting=[];
var st=document.createElement('style');
st.textContent=SEL+'{font-variant-numeric:tabular-nums}.cu-run{animation:cuflick .2s steps(1) 7}@keyframes cuflick{0%{opacity:1;text-shadow:-3px 0 #ff2bd6,3px 0 #00e5ff}25%{opacity:.25;text-shadow:none}50%{opacity:1;text-shadow:3px 0 #ffe600,-3px 0 #3b4bff}75%{opacity:.6;text-shadow:none}}';
document.head.appendChild(st);
/* on the home page, wait for the 3D scenes so their setup does not freeze the count */
function go(){if(ready)return;ready=true;waiting.splice(0).forEach(function(el){if(el.__cu.inView)run(el)})}
addEventListener('sam-3d-ready',function(){setTimeout(go,250)});
setTimeout(go,5000);
function fmt(v,dec,comma){return v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec,useGrouping:!!comma})}
var io=new IntersectionObserver(function(es){es.forEach(function(e){
  var el=e.target,c=el.__cu;
  if(e.intersectionRatio>=.4){if(!c.inView){c.inView=true;if(ready)run(el);else waiting.push(el)}}
  else if(!e.isIntersecting){c.inView=false;c.run++;el.classList.remove('cu-run');draw(el,0)}
})},{threshold:[0,.4]});
function init(el){
 if(seen.has(el))return;seen.add(el);
 try{
  var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n,items=[];
  while((n=w.nextNode())){
   if(n.parentElement&&n.parentElement.closest('small'))continue;
   var parts=n.nodeValue.split(/(\d[\d,]*(?:\.\d+)?)/);if(parts.length<2)continue;
   var nums=[];
   for(var i=1;i<parts.length;i+=2){var raw=parts[i],dec=(raw.split('.')[1]||'').length,v=parseFloat(raw.replace(/,/g,''));var year=dec===0&&raw.indexOf(',')<0&&v>=1900&&v<=2100;nums.push({i:i,v:v,dec:dec,comma:raw.indexOf(',')>=0,skip:year})}
   items.push({n:n,parts:parts,nums:nums,orig:n.nodeValue});
  }
  if(!items.length)return;
  el.__cu={items:items,run:0,inView:false};
  el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());
  draw(el,0);io.observe(el);
 }catch(err){restore(el)}
}
function draw(el,p){var e=1-Math.pow(1-p,3);el.__cu.items.forEach(function(it){var a=it.parts.slice();it.nums.forEach(function(k){a[k.i]=(k.skip||p>=1)?it.parts[k.i]:fmt(k.v*e,k.dec,k.comma)});it.n.nodeValue=a.join('')})}
function restore(el){if(el.__cu)el.__cu.items.forEach(function(it){it.n.nodeValue=it.orig})}
function run(el){var id=++el.__cu.run,s=performance.now();el.classList.add('cu-run');(function tick(t){if(id!==el.__cu.run)return;var p=Math.max(0,Math.min(1,(t-s)/DUR));draw(el,p);if(p<1)requestAnimationFrame(tick);else{restore(el);el.classList.remove('cu-run')}})(s)}
function scan(root){if(root.matches&&root.matches(SEL))init(root);if(root.querySelectorAll)root.querySelectorAll(SEL).forEach(init)}
scan(document);
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(x){if(x.nodeType===1)scan(x)})})}).observe(document.body,{childList:true,subtree:true});
}catch(e){}
})();
