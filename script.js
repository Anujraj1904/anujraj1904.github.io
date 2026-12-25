'use strict';
const siteRoot=new URL('.',document.currentScript.src);
// Use explicit files on local development servers, and clean directory URLs on GitHub Pages.
// Relative source links also work without JavaScript and inside any repository subfolder.
const useCleanRoutes=location.hostname.toLowerCase().endsWith('.github.io');
function pageUrl(path){
 const url=new URL(path,siteRoot);
 if(useCleanRoutes&&url.origin===siteRoot.origin&&url.pathname.startsWith(siteRoot.pathname)&&url.pathname.endsWith('/index.html')){
  url.pathname=url.pathname.slice(0,-'index.html'.length);
 }
 return url.href;
}
if(useCleanRoutes){
 document.querySelectorAll('a[href]').forEach(anchor=>{
  const href=anchor.getAttribute('href');
  if(!href||href.startsWith('#'))return;
  const url=new URL(href,document.baseURI);
  if(url.origin===siteRoot.origin&&url.pathname.startsWith(siteRoot.pathname)&&url.pathname.endsWith('/index.html')){
   anchor.href=pageUrl(url.href);
  }
 });
}
const needsContent=!!document.querySelector('#project-grid,#credential-grid,#media-grid,#live-project-total');
const contentPromise=needsContent?fetch(new URL('content.json',siteRoot)).then(r=>{if(!r.ok)throw new Error('Unable to load portfolio content');return r.json()}).then(r=>r.items):Promise.resolve([]);contentPromise.catch(()=>{});
let projectData=[];
contentPromise.then(items=>{const total=document.getElementById('live-project-total');if(total)total.textContent=items.filter(i=>i.kind==='project').length}).catch(()=>{});
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const grid=$('#project-grid');
function el(tag,cls,text){const element=document.createElement(tag);if(cls)element.className=cls;if(text!==undefined)element.textContent=text;return element;}
function createProject(p,index){
 const card=el('article','project tilt');card.dataset.categories=p.categories.join(' ');
 const art=el('div','project-art');art.setAttribute('aria-hidden','true');art.style.setProperty('--accent',p.accent);art.style.setProperty('--project-color',p.color);
 art.append(el('div','art-label','PROJECT IDENTITY'));
 const window=el('div','mini-window'),bar=el('div','window-bar');[0,1,2].forEach(()=>bar.append(el('i')));
 bar.append(el('span','',new URL(p.url).host));window.append(bar);
 const content=el('div','window-content');content.append(el('div','window-logo',p.initial));const title=el('div','window-text',p.name);title.append(el('small','',p.type));content.append(title);window.append(content);art.append(window);card.append(art);
 const body=el('div','project-body');body.append(el('div','project-type',p.type),el('h3','',p.name),el('p','',p.description));
 const actions=el('div','project-actions');const link=el('a','','Visit website');link.href=p.url;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label','Visit website for '+p.name);
 const detail=el('button','','Details');detail.type='button';detail.dataset.project=index;detail.setAttribute('aria-label','Read details about '+p.name);actions.append(link);if(p.repoUrl){const repoLink=el('a','','Repository');repoLink.href=p.repoUrl;repoLink.target='_blank';repoLink.rel='noopener';repoLink.setAttribute('aria-label','View source repository for '+p.name);actions.append(repoLink)}actions.append(detail);if(p.slug){const caseLink=el('a','','Project page');caseLink.href=pageUrl('projects/'+p.slug+'/index.html');actions.append(caseLink)}body.append(actions);card.append(body);return card;
}
if(grid){
contentPromise.then(items=>{
projectData=items.filter(x=>x.kind==='project');
const fragment=document.createDocumentFragment();
projectData.forEach((p,i)=>{const card=createProject(p,i);fragment.append(card);if(mouse.matches&&!preferReduced.matches)bindTilt(card);});
grid.append(fragment);
const filters=$$('.filter');let activeCategory='all';
const search=$('#project-search'),count=$('#project-count'),empty=$('#project-empty');
function updateProjects(){
 const q=search.value.trim().toLowerCase();let shown=0;
 $$('.project').forEach((card,i)=>{const p=projectData[i];const matches=activeCategory==='all'||p.categories.includes(activeCategory);const haystack=[p.name,p.type,p.description,p.details,p.url,...p.tags,p.repoUrl||''].join(' ').toLowerCase();card.hidden=!matches||!haystack.includes(q);if(!card.hidden)shown++});
 count.textContent=shown+' of '+projectData.length+' projects';empty.hidden=shown!==0;
}
function setFilter(btn){activeCategory=btn.dataset.filter;filters.forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});updateProjects()}
filters.forEach(btn=>btn.addEventListener('click',()=>setFilter(btn)));search.addEventListener('input',updateProjects);$('#clear-project-search').addEventListener('click',()=>{search.value='';setFilter(filters[0]);search.focus({preventScroll:true})});updateProjects();
const dialog=$('#project-dialog');let previousFocus;
function openProject(i,trigger){const p=projectData[i];if(!p)return;previousFocus=trigger;$('#dialog-title').textContent=p.name;$('#dialog-type').textContent=p.type;$('#dialog-desc').textContent=p.details||p.description;$('#dialog-tags').replaceChildren(...p.tags.map(tag=>el('span','',tag)));$('#dialog-highlights').replaceChildren(...(p.highlights||[]).map(item=>el('li','',item)));const link=$('#dialog-link');link.href=p.url;link.textContent='Visit website';const repo=$('#dialog-repo');repo.hidden=!p.repoUrl;if(p.repoUrl)repo.href=p.repoUrl;else repo.removeAttribute('href');dialog.showModal()}
grid.addEventListener('click',e=>{const trigger=e.target.closest('button[data-project]');if(trigger)openProject(Number(trigger.dataset.project),trigger)});
$$('[data-feature]').forEach(trigger=>trigger.addEventListener('click',()=>openProject(Number(trigger.dataset.feature),trigger)));
$('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>previousFocus?.focus());

}).catch(()=>{grid.textContent='Projects could not be loaded. Please refresh.';document.getElementById('project-count').textContent='Unavailable';});
}
const menu=$('.menu'),nav=$('#navlinks');function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open')}
menu.addEventListener('click',()=>{const opened=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(opened));menu.setAttribute('aria-label',opened?'Close navigation':'Open navigation')});$$('a',nav).forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const preferReduced=matchMedia('(prefers-reduced-motion: reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
if(!preferReduced.matches&&'IntersectionObserver' in window){
 document.documentElement.classList.add('js-ready');
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');revealObserver.unobserve(entry.target)}}),{threshold:.08});
 $$('.reveal').forEach(e=>revealObserver.observe(e));
}
function bindTilt(card){
 let frame=0,x=0,y=0;
 card.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect();if(!r.width||!r.height)return;card.style.setProperty('--rx',((r.top+r.height/2-y)/r.height*5)+'deg');card.style.setProperty('--ry',((x-r.left-r.width/2)/r.width*5)+'deg')})},{passive:true});
 card.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);frame=0;card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')});
}
if(mouse.matches&&!preferReduced.matches)$$('.tilt').forEach(bindTilt);
if('IntersectionObserver' in window){const anchors=$$('#navlinks a[href^="#"]');const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){anchors.forEach(a=>a.classList.toggle('current',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-25% 0px -55% 0px'});anchors.forEach(a=>{const section=$(a.getAttribute('href'));if(section)observer.observe(section)})}
const gas=$('#gas'),flame=$('#flame');
function updateLab(){const level=Number(gas.value),fire=flame.checked,high=level>=60,alarm=fire||high;$('#gas-val').textContent=level+'%';$('#sensor-status').classList.toggle('alert',alarm);$('#status-title').textContent=alarm?'Alert activated':'Normal';$('#status-copy').textContent=fire&&high?'Simulated gas and flame detected.':fire?'Simulated flame detected.':high?'Simulated gas level exceeded threshold.':'No simulated hazard detected.'}
if(gas&&flame){gas.addEventListener('input',updateLab);flame.addEventListener('change',updateLab);$('#reset-lab').addEventListener('click',()=>{gas.value='20';flame.checked=false;updateLab()});}
$('#year').textContent=new Date().getFullYear();
$('#copy-email')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('akgupta.anuj@gmail.com');$('#copy-status').textContent='Email address copied.'}catch{$('#copy-status').textContent='Copy the email address shown above.'}});



// Decorative circuit-board traces with flowing, length-based electric pulses.
// One shared animation loop; no dependencies, offscreen sections are skipped.
(function currentFlow(){
 const seedCanvas=document.getElementById('blueprint-motion');
 if(!seedCanvas)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const layers=[];
 let raf=0,lastFrame=0,observer;
 function add(canvas,kind,host){
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const layer={canvas,ctx,kind,host,visible:kind==='margin',w:0,h:0,paths:[],dpr:1,dirty:true};
  layers.push(layer);
  if(host&&observer)observer.observe(host);
 }
 if('IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>{for(const entry of entries){const layer=layers.find(l=>l.host===entry.target);if(layer){layer.visible=entry.isIntersecting;if(layer.visible)layer.dirty=true;}}},{rootMargin:'48px'});
 }
 add(seedCanvas,'margin');
 document.querySelectorAll('.hero,.gallery-hero,.contact-section,.about-grid, #deployment, #project-notebook').forEach(host=>{
  // About uses a surrounding section so the image frame remains untouched.
  if(host.classList.contains('about-grid'))host=host.closest('section');
  if(!host)return;
  host.classList.add('current-flow-host');
  const canvas=document.createElement('canvas');
  canvas.className='section-current-flow';
  canvas.setAttribute('aria-hidden','true');
  host.prepend(canvas);
  add(canvas,host.classList.contains('contact-section')?'dark':'light',host);
 });
 function wire(points,phase,speed,reverse=false){
  if(reverse)points=points.slice().reverse();
  let length=0;
  const distances=[0];
  for(let i=1;i<points.length;i++){length+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);distances.push(length)}
  return {points,distances,length,phase,speed};
 }
 function routes(w,h,kind){
  const result=[];
  if(kind==='margin'){
   // Keep the fixed circuit network outside the reading area.
   const gutter=w>1100?43:w>800?30:13;
   for(let side=0;side<2;side++){
    const flip=x=>side?w-x:x;
    for(let i=0;i<Math.ceil(h/190)+1;i++){
     const y=i*190-35+(side?70:0),a=4+(i%3)*2,b=Math.max(a+3,gutter-4-(i%2)*3),d=Math.min(b-a,15);
     result.push(wire([[flip(a),y],[flip(a),y+56],[flip(a+d),y+56+d],[flip(b),y+56+d],[flip(b),y+142],[flip(a),y+142+b-a],[flip(a),y+180]],i*.37+side*.61,54+(i%3)*15,side===1));
    }
   }
   return result;
  }
  // Long, 45-degree traces enter from each side and fan out near section edges.
  // The lines are deliberately sparse in the text-heavy middle.
  const compact=w<700,n=compact?3:5;
  for(let side=0;side<2;side++){
   const flip=x=>side?w-x:x;
   for(let i=0;i<n;i++){
    const y=24+i*(compact?26:35),reach=Math.min(w*(compact?.34:.42),160+i*(compact?17:38)),bend=Math.min(34,reach*.2),x=reach*.52;
    const y2=Math.min(h*.40,y+bend+(i%2)*20);
    result.push(wire([[flip(-12),y],[flip(x-bend),y],[flip(x),y+bend],[flip(x),y2],[flip(x+bend),y2+bend],[flip(reach),y2+bend]],i*.59+side*.78,82+i*8,side===1));
    const by=h-30-i*(compact?25:30);
    result.push(wire([[flip(-12),by],[flip(reach*.42),by],[flip(reach*.42+bend),by-bend],[flip(reach),by-bend]],i*.48+side*.39,75+i*11,side===0));
   }
   // A vertical branch links current pulses at the outer edge.
   const x=compact?9:Math.min(40,w*.04);
   result.push(wire([[flip(x),h*.21],[flip(x),h*.35],[flip(x+18),h*.35+18],[flip(x+18),h*.63],[flip(x),h*.63+18],[flip(x),h*.84]],side*.58,88,side===1));
  }
  return result;
 }
 function measure(layer){
  const {canvas,ctx,host,kind}=layer;
  const w=host?host.clientWidth:innerWidth,h=host?host.clientHeight:innerHeight;
  const dpr=Math.min(devicePixelRatio||1,innerWidth<700?1.25:1.5);
  layer.dirty=false;if(w===layer.w&&h===layer.h&&dpr===layer.dpr)return;
  layer.w=w;layer.h=h;layer.dpr=dpr;
  canvas.width=Math.max(1,Math.round(w*layer.dpr));canvas.height=Math.max(1,Math.round(h*layer.dpr));
  ctx.setTransform(layer.dpr,0,0,layer.dpr,0,0);
  layer.paths=routes(w,h,kind);
 }
 function pointAt(path,d){
  d=Math.max(0,Math.min(path.length,d));
  let i=1;while(i<path.distances.length-1&&path.distances[i]<d)i++;
  const a=path.points[i-1],b=path.points[i],span=path.distances[i]-path.distances[i-1];
  const q=span?(d-path.distances[i-1])/span:0;
  return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];
 }
 function stroke(ctx,pts,color,width){
  if(pts.length<2)return;
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.stroke();
 }
 function draw(layer,t){
  const {ctx,w,h,paths,kind}=layer,dark=kind==='dark',margin=kind==='margin';
  ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';
  const line=dark?'rgba(174,215,255,.23)':margin?'rgba(41,74,152,.31)':'rgba(42,85,172,.22)';
  const core=dark?'165,240,255':'24,91,215';
  const halo=dark?'83,200,255':'66,147,255';
  for(const path of paths){
   stroke(ctx,path.points,line,margin?1:1.15);
   const end=path.points[path.points.length-1];
   ctx.strokeStyle=line;ctx.lineWidth=1;ctx.beginPath();ctx.arc(end[0],end[1],margin?2:3.2,0,Math.PI*2);ctx.stroke();
   if(path.length<1)continue;
   const trail=Math.min(path.length*.6,margin?52:94),cycle=path.length+trail+35;
   const head=(t*.001*path.speed+path.phase*cycle)%cycle,tail=Math.max(0,head-trail);
   if(head>path.length+trail||head<0)continue;
   const visibleHead=Math.min(head,path.length);
   if(visibleHead<=tail)continue;
   // Separate short trail sections create a fading light behind the charge.
   const count=10,step=trail/count;
   for(let j=0;j<count;j++){
    const d1=Math.max(tail,head-trail+j*step),d2=Math.min(visibleHead,head-trail+(j+1)*step);
    if(d2<=d1)continue;
    const pts=[pointAt(path,d1)];
    for(let k=1;k<path.distances.length-1;k++)if(path.distances[k]>d1&&path.distances[k]<d2)pts.push(path.points[k]);
    pts.push(pointAt(path,d2));
    const a=(j+1)/count;
    stroke(ctx,pts,'rgba('+halo+','+(a*.15)+')',margin?8:12);
    stroke(ctx,pts,'rgba('+halo+','+(a*.28)+')',margin?4.5:6);
    stroke(ctx,pts,'rgba('+core+','+(a*(dark?.92:.83))+')',margin?1.8:2.1);
   }
   if(head<=path.length){
    const [x,y]=pointAt(path,head),r=margin?8:12;
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,dark?'rgba(235,253,255,.95)':'rgba(25,97,225,.92)');
    glow.addColorStop(.22,'rgba('+halo+',.65)');glow.addColorStop(1,'rgba('+halo+',0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=dark?'#efffff':'#1648bb';ctx.beginPath();ctx.arc(x,y,margin?1.9:2.4,0,Math.PI*2);ctx.fill();
   }
  }
 }
 function tick(t){
  raf=0;if(reduced.matches||document.hidden)return;
  if(t-lastFrame>=33){
   lastFrame=t;
   for(const layer of layers){if(layer.visible||!observer){if(layer.dirty)measure(layer);draw(layer,t);}}
  }
  raf=requestAnimationFrame(tick);
 }
 function start(){if(!raf&&!reduced.matches&&!document.hidden){for(const layer of layers)layer.dirty=true;raf=requestAnimationFrame(tick);}}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;for(const layer of layers)layer.ctx.clearRect(0,0,layer.w,layer.h);}
 window.addEventListener('resize',()=>{for(const layer of layers)layer.dirty=true},{passive:true});
 if('ResizeObserver' in window){const resizeObserver=new ResizeObserver(entries=>{for(const entry of entries){const layer=layers.find(l=>l.host===entry.target);if(layer)layer.dirty=true;}});for(const l of layers)if(l.host)resizeObserver.observe(l.host);}
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 reduced.addEventListener('change',()=>reduced.matches?stop():start());
 start();
})();

const credentialGrid=document.getElementById('credential-grid');
if(credentialGrid){contentPromise.then(items=>{
 credentialGrid.replaceChildren();
 const certs=items.filter(x=>x.kind==='certificate');
 if(!certs.length){credentialGrid.append(el('p','','No credentials published yet.'));return;}
 for(const c of certs){
  const card=el('article','credential-card');card.id=c.id;
  const icon=el('div','document-icon certificate-icon');icon.setAttribute('aria-hidden','true');icon.append(el('i'),el('i'),el('i'),el('b'));
  const body=el('div');body.append(el('p','project-type',[c.issuer,c.date].filter(Boolean).join(' · ')),el('h3','',c.title),el('p','',c.description));
  const link=el('a','btn secondary','View document');link.href=c.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);card.append(icon,body);credentialGrid.append(card);
 }
}).catch(()=>{credentialGrid.textContent='Credentials could not be loaded. Please refresh.';});}
