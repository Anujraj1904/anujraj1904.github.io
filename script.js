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
// Every project and credential has a static HTML card; embedded project data
// makes search and detail popups work even with a stale or unavailable JSON request.
const embeddedContent=document.getElementById('portfolio-content');
const needsContent=!!document.querySelector('#media-grid,#project-grid')||!!(document.querySelector('#credential-grid')&&!document.querySelector('#credential-grid .credential-card'));
let seedItems=[];
if(embeddedContent){try{seedItems=JSON.parse(embeddedContent.textContent).items||[]}catch{}}
const contentPromise=embeddedContent?Promise.resolve(seedItems):needsContent?fetch(new URL('content.json',siteRoot)).then(r=>{if(!r.ok)throw new Error('Unable to load portfolio content');return r.json()}).then(r=>r.items):Promise.resolve([]);
contentPromise.catch(()=>{});
let projectData=[];
contentPromise.then(items=>{const total=document.getElementById('live-project-total');if(total&&items.some(i=>i.kind==='project'))total.textContent=items.filter(i=>i.kind==='project').length}).catch(()=>{});
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const grid=$('#project-grid');
function el(tag,cls,text){const element=document.createElement(tag);if(cls)element.className=cls;if(text!==undefined)element.textContent=text;return element;}
function createProject(p,index){
 const card=el('article','project tilt');card.dataset.categories=p.categories.join(' ');card.dataset.slug=p.slug;
 const art=el('div','project-art');art.setAttribute('aria-hidden','true');art.style.setProperty('--accent',p.accent);art.style.setProperty('--project-color',p.color);
 const photo=el('img','project-photo');photo.alt='';photo.loading='lazy';photo.decoding='async';photo.width=640;photo.height=440;photo.src=new URL(p.image,siteRoot).href;photo.srcset=new URL(p.imageSmall,siteRoot).href+' 400w, '+photo.src+' 640w';photo.sizes='(max-width:600px) calc(100vw - 32px), (max-width:1020px) 47vw, (max-width:1500px) 31vw, 470px';art.append(photo);
 
 const window=el('div','mini-window'),bar=el('div','window-bar');[0,1,2].forEach(()=>bar.append(el('i')));
 const address=new URL(p.url);const addressLabel=el('span','',address.host+(address.pathname==='/'?'':address.pathname));addressLabel.setAttribute('title',address.href);bar.append(addressLabel);window.append(bar);
 const content=el('div','window-content');content.append(el('div','window-logo',p.initial));const title=el('div','window-text',p.name);title.append(el('small','',p.type));content.append(title);window.append(content);art.append(window);card.append(art);
 const body=el('div','project-body');body.append(el('div','project-type',p.type),el('h3','',p.name),el('p','',p.description));
 const actions=el('div','project-actions');const link=el('a','','Visit website');link.href=p.url;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label','Visit website for '+p.name);
 const detail=el('button','','Details');detail.type='button';detail.dataset.project=index;detail.setAttribute('aria-label','Read details about '+p.name);actions.append(link);if(p.repoUrl){const repoLink=el('a','','Repository');repoLink.href=p.repoUrl;repoLink.target='_blank';repoLink.rel='noopener';repoLink.setAttribute('aria-label','View source repository for '+p.name);actions.append(repoLink)}actions.append(detail);if(p.slug){const caseLink=el('a','','Project page');caseLink.href=pageUrl('projects/'+p.slug+'/index.html');actions.append(caseLink)}body.append(actions);card.append(body);return card;
}
if(grid){
contentPromise.then(items=>{
projectData=items.filter(x=>x.kind==='project');
if(!projectData.length)return;
const existingCards=Array.from(grid.children);
if(existingCards.length!==projectData.length||existingCards.some((card,i)=>card.dataset.slug!==projectData[i].slug)){
 const fragment=document.createDocumentFragment();
 projectData.forEach((p,i)=>{const card=createProject(p,i);fragment.append(card);if(mouse.matches&&!preferReduced.matches)bindTilt(card);});
 grid.replaceChildren(fragment);
}
grid.querySelectorAll('[data-project]').forEach(button=>button.hidden=false);
const projectCards=Array.from(grid.children);
const searchIndex=projectData.map(p=>[p.name,p.type,p.description,p.details,p.url,...p.tags,p.repoUrl||''].join(' ').toLowerCase());
const filters=$$('.filter');let activeCategory='all';
const search=$('#project-search'),count=$('#project-count'),empty=$('#project-empty');
// Prevent persisted search text from silently hiding all other projects on a fresh load.
search.value='';
function updateProjects(){
 const q=search.value.trim().toLowerCase();let shown=0;
 projectCards.forEach((card,i)=>{const p=projectData[i];const matches=activeCategory==='all'||p.categories.includes(activeCategory);const hidden=!matches||!searchIndex[i].includes(q);if(card.hidden!==hidden)card.hidden=hidden;if(!hidden)shown++});
 scheduleProgress();
 count.textContent=shown+' of '+projectData.length+' projects';empty.hidden=shown!==0;
}
function setFilter(btn){activeCategory=btn.dataset.filter;filters.forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});updateProjects()}
filters.forEach(btn=>btn.addEventListener('click',()=>setFilter(btn)));search.addEventListener('input',updateProjects);$('#clear-project-search').addEventListener('click',()=>{search.value='';setFilter(filters[0]);search.focus({preventScroll:true})});setFilter(filters[0]);
window.addEventListener('pageshow',event=>{if(event.persisted){search.value='';setFilter(filters[0])}});
const dialog=$('#project-dialog');let previousFocus;
function openProject(i,trigger){const p=projectData[i];if(!p)return;previousFocus=trigger;$('#dialog-title').textContent=p.name;$('#dialog-type').textContent=p.type;$('#dialog-desc').textContent=p.details||p.description;$('#dialog-tags').replaceChildren(...p.tags.map(tag=>el('span','',tag)));$('#dialog-highlights').replaceChildren(...(p.highlights||[]).map(item=>el('li','',item)));const link=$('#dialog-link');link.href=p.url;link.textContent='Visit website';const repo=$('#dialog-repo');repo.hidden=!p.repoUrl;if(p.repoUrl)repo.href=p.repoUrl;else repo.removeAttribute('href');dialog.showModal()}
grid.addEventListener('click',e=>{const trigger=e.target.closest('button[data-project]');if(trigger)openProject(Number(trigger.dataset.project),trigger)});
$$('[data-feature]').forEach(trigger=>trigger.addEventListener('click',()=>openProject(Number(trigger.dataset.feature),trigger)));
$('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>previousFocus?.focus());

}).catch(()=>{document.getElementById('project-count').textContent=grid.children.length+' projects';});
}
const menu=$('.menu'),nav=$('#navlinks');
function closeMenu(){if(!menu||!nav)return;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open')}
if(menu&&nav){
 menu.addEventListener('click',()=>{const opened=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(opened));menu.setAttribute('aria-label',opened?'Close navigation':'Open navigation')});
 $$('a',nav).forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
 document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()});
 const desktop=matchMedia('(min-width:1021px)');desktop.addEventListener?.('change',()=>{if(desktop.matches)closeMenu()});
}
const preferReduced=matchMedia('(prefers-reduced-motion: reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
function bindTilt(card){
 let frame=0,x=0,y=0;
 card.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||preferReduced.matches)return;x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect();if(!r.width||!r.height)return;card.style.setProperty('--rx',((r.top+r.height/2-y)/r.height*5)+'deg');card.style.setProperty('--ry',((x-r.left-r.width/2)/r.width*5)+'deg')})},{passive:true});
 const resetTilt=()=>{if(frame)cancelAnimationFrame(frame);frame=0;card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')};
 card.addEventListener('pointerleave',resetTilt);card.addEventListener('pointercancel',resetTilt);
}
if(mouse.matches&&!preferReduced.matches)$$('.tilt,.skill,.deploy-step,.language-card,.lab-notes article,.contact-paper,.lab-card,.lab-aside').forEach(bindTilt);
if('IntersectionObserver' in window){const anchors=$$('#navlinks a[href^="#"]');const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){anchors.forEach(a=>a.classList.toggle('current',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-25% 0px -55% 0px'});anchors.forEach(a=>{const section=$(a.getAttribute('href'));if(section)observer.observe(section)})}
const gas=$('#gas'),flame=$('#flame');
function updateLab(){const level=Number(gas.value),fire=flame.checked,high=level>=60,alarm=fire||high;$('#gas-val').textContent=level+'%';$('#sensor-status').classList.toggle('alert',alarm);$('#status-title').textContent=alarm?'Alert activated':'Normal';$('#status-copy').textContent=fire&&high?'Simulated gas and flame detected.':fire?'Simulated flame detected.':high?'Simulated gas level exceeded threshold.':'No simulated hazard detected.'}
if(gas&&flame){gas.addEventListener('input',updateLab);flame.addEventListener('change',updateLab);$('#reset-lab').addEventListener('click',()=>{gas.value='20';flame.checked=false;updateLab()});}
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
$('#copy-email')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('akgupta.anuj@gmail.com');$('#copy-status').textContent='Email address copied.'}catch{$('#copy-status').textContent='Copy the email address shown above.'}});



if('IntersectionObserver' in window){
 const motionObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>target.classList.toggle('motion-paused',!isIntersecting)));
 $$('.hero-art,.gallery-hero-art,.hero-copy').forEach(node=>motionObserver.observe(node));
}
const credentialGrid=document.getElementById('credential-grid');
if(credentialGrid&&!credentialGrid.querySelector('.credential-card')){contentPromise.then(items=>{
 credentialGrid.replaceChildren();
 const certs=items.filter(x=>x.kind==='certificate');
 if(!certs.length){credentialGrid.append(el('p','','No credentials published yet.'));return;}
 for(const c of certs){
  const card=el('article','credential-card tilt');card.id=c.id;
  const icon=el('div','document-icon certificate-icon');icon.setAttribute('aria-hidden','true');icon.append(el('i'),el('i'),el('i'),el('b'));
  const body=el('div');body.append(el('p','project-type',[c.issuer,c.date].filter(Boolean).join(' · ')),el('h3','',c.title),el('p','',c.description));
  const link=el('a','btn secondary','View document');link.href=c.url;link.target='_blank';link.rel='noopener noreferrer';body.append(link);card.append(icon,body);credentialGrid.append(card);if(mouse.matches&&!preferReduced.matches)bindTilt(card);
 }
}).catch(()=>{credentialGrid.textContent='Credentials could not be loaded. Please refresh.';});}

// One viewport observer for existing and dynamically created reveal cards.
// Measure in one pass, then update classes to avoid repeated style/layout work.
const revealTargets='.reveal,.featured-card,.pillar,.project,.deploy-step,.language-card,.credential-card,.lab-notes article,.media-card,.section-head,.skills-photo-strip';
const observedReveals=new WeakSet();
let revealObserver;
function observeReveals(){
 if(!revealObserver||preferReduced.matches)return;
 const nodes=$$(revealTargets).filter(node=>!observedReveals.has(node));
 const measurements=nodes.map(node=>({node,visible:node.getBoundingClientRect().top<innerHeight*.88&&!node.hidden,index:Array.from(node.parentElement.children).indexOf(node)}));
 for(const {node,visible,index} of measurements){
  observedReveals.add(node);
  if(visible){node.classList.add('in-view');continue}
  // Project cards must remain visible regardless of observer support or filters.
  if(node.classList.contains('project')){revealObserver.observe(node);continue}
  const wasReveal=node.classList.contains('reveal');node.classList.add('reveal');
  if(!wasReveal)node.style.setProperty('--reveal-delay',Math.min(index%3,2)*70+'ms');
  revealObserver.observe(node);
 }
}
if(!preferReduced.matches&&'IntersectionObserver' in window){
 document.documentElement.classList.add('js-ready');
 revealObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('in-view');if(target.classList.contains('project'))target.classList.add('project-in-view');revealObserver.unobserve(target)}
 }),{threshold:.07});
 observeReveals();contentPromise.then(()=>requestAnimationFrame(observeReveals)).catch(()=>{});
 document.addEventListener('focusin',e=>{const target=e.target.closest?.('.reveal');if(target){target.classList.add('in-view');revealObserver.unobserve(target)}});
 preferReduced.addEventListener?.('change',()=>{if(preferReduced.matches){$$('.reveal').forEach(node=>node.classList.add('in-view'));revealObserver.disconnect()}});
}
const progressHeader=$('.header');
let scrollFrame=0;
function updateScrollProgress(){
 scrollFrame=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 progressHeader?.style.setProperty('--scroll-progress',String(max>0?Math.max(0,Math.min(1,scrollY/max)):0));
}
function scheduleProgress(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollProgress)}
window.addEventListener('scroll',scheduleProgress,{passive:true});
window.addEventListener('resize',scheduleProgress,{passive:true});
if('ResizeObserver' in window){const pageResize=new ResizeObserver(scheduleProgress);pageResize.observe(document.body)}
contentPromise.then(scheduleProgress).catch(()=>{});
scheduleProgress();
