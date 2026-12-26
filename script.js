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
 const photo=el('img','project-photo');photo.alt='';photo.loading='lazy';photo.decoding='async';photo.width=640;photo.height=440;const imageMap={'myprofunnels':'featured-myprofunnels.webp','tavcorp':'featured-tavcorp.webp','ngo-helper':'featured-ngo-helper.webp'};photo.src=new URL('assets/'+(imageMap[p.slug]||(p.categories.includes('fullstack')?'hosting-infrastructure.webp':'web-development.webp')),siteRoot).href;art.append(photo);
 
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
 card.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||preferReduced.matches)return;x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect();if(!r.width||!r.height)return;card.style.setProperty('--rx',((r.top+r.height/2-y)/r.height*5)+'deg');card.style.setProperty('--ry',((x-r.left-r.width/2)/r.width*5)+'deg')})},{passive:true});
 card.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);frame=0;card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')});
}
if(mouse.matches&&!preferReduced.matches)$$('.tilt,.skill,.deploy-step,.language-card,.lab-notes article,.contact-paper,.lab-card,.lab-aside').forEach(bindTilt);
if('IntersectionObserver' in window){const anchors=$$('#navlinks a[href^="#"]');const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){anchors.forEach(a=>a.classList.toggle('current',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-25% 0px -55% 0px'});anchors.forEach(a=>{const section=$(a.getAttribute('href'));if(section)observer.observe(section)})}
const gas=$('#gas'),flame=$('#flame');
function updateLab(){const level=Number(gas.value),fire=flame.checked,high=level>=60,alarm=fire||high;$('#gas-val').textContent=level+'%';$('#sensor-status').classList.toggle('alert',alarm);$('#status-title').textContent=alarm?'Alert activated':'Normal';$('#status-copy').textContent=fire&&high?'Simulated gas and flame detected.':fire?'Simulated flame detected.':high?'Simulated gas level exceeded threshold.':'No simulated hazard detected.'}
if(gas&&flame){gas.addEventListener('input',updateLab);flame.addEventListener('change',updateLab);$('#reset-lab').addEventListener('click',()=>{gas.value='20';flame.checked=false;updateLab()});}
$('#year').textContent=new Date().getFullYear();
$('#copy-email')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('akgupta.anuj@gmail.com');$('#copy-status').textContent='Email address copied.'}catch{$('#copy-status').textContent='Copy the email address shown above.'}});



if('IntersectionObserver' in window){
 const motionObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>target.classList.toggle('motion-paused',!isIntersecting)));
 $$('.hero-art,.gallery-hero-art,.hero-copy').forEach(node=>motionObserver.observe(node));
}
const credentialGrid=document.getElementById('credential-grid');
if(credentialGrid){contentPromise.then(items=>{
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

// Lightweight visual enhancements. Only reveal content when it enters the viewport.
if(!preferReduced.matches&&'IntersectionObserver' in window){
 const observed=new WeakSet();
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}
 }),{threshold:.07});
 const enrich=()=>{
  $$('.featured-card,.pillar,.project,.deploy-step,.language-card,.credential-card,.lab-notes article,.media-card,.section-head,.skills-photo-strip').forEach(node=>{
   if(observed.has(node))return;
   observed.add(node);
   // Don't hide above-the-fold controls or thumbnails.
   if(node.getBoundingClientRect().top<innerHeight*.88){node.classList.add('in-view');return}
   node.classList.add('reveal');
   const siblingIndex=Array.from(node.parentElement.children).indexOf(node);
   node.style.setProperty('--reveal-delay',Math.min(siblingIndex%3,2)*70+'ms');
   observer.observe(node);
  });
 };
 enrich();contentPromise.then(()=>requestAnimationFrame(enrich)).catch(()=>{});
}
let scrollFrame=0;
function updateScrollProgress(){
 scrollFrame=0;
 const max=document.documentElement.scrollHeight-innerHeight;
 document.documentElement.style.setProperty('--scroll-progress',(max>0?Math.max(0,Math.min(100,scrollY/max*100)):0)+'%');
}
function scheduleProgress(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollProgress)}
window.addEventListener('scroll',scheduleProgress,{passive:true});
window.addEventListener('resize',scheduleProgress,{passive:true});
contentPromise.then(scheduleProgress).catch(()=>{});
scheduleProgress();
