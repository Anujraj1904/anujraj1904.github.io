'use strict';
let galleryItems=[];
const mediaGrid=document.getElementById('media-grid');
const mediaDialog=document.getElementById('media-dialog');
const mediaPreview=document.getElementById('media-preview');
const mediaButtons=[...document.querySelectorAll('[data-media]')];
let returnFocus;
function renderMedia(type){
  mediaGrid.replaceChildren();
  const items=galleryItems.filter(item=>type==='all'||item.type===type);
  document.getElementById('media-empty').hidden=items.length>0;
  document.getElementById('media-empty-title').textContent=type==='photo'?'Project photos coming soon.':type==='video'?'Project videos coming soon.':'The gallery is ready for future projects.';
  document.getElementById('media-empty-copy').textContent=type==='photo'?'Photographs of circuits and prototypes will be added here.':type==='video'?'Recordings of experiments and demonstrations will be added here.':'Project photos and demonstration videos will be added here. Until then, explore the documented prototype below.';
  for(const item of items){
    const card=document.createElement('article');card.className='media-card';
    const button=document.createElement('button');button.type='button';button.className='media-thumbnail';button.setAttribute('aria-label','Open '+item.title);
    if(item.type==='photo'||item.poster){const img=document.createElement('img');img.src=new URL(item.type==='photo'?item.src:item.poster,siteRoot).href;img.alt=item.alt||item.title;img.loading='lazy';img.decoding='async';button.append(img)}
    else {const mark=document.createElement('span');mark.textContent='▷';mark.className='video-placeholder';button.append(mark)}
    if(item.type==='video'){const badge=document.createElement('span');badge.textContent='Video';badge.className='media-type';button.append(badge)}
    const body=document.createElement('div');body.className='media-body';const h=document.createElement('h3');h.textContent=item.title;const p=document.createElement('p');p.textContent=item.description||'';body.append(h,p);card.append(button,body);mediaGrid.append(card);
    button.addEventListener('click',()=>{returnFocus=button;document.getElementById('media-title').textContent=item.title;document.getElementById('media-description').textContent=item.description||'';const asset=document.createElement(item.type==='photo'?'img':'video');asset.src=new URL(item.src,siteRoot).href;if(item.type==='photo'){asset.alt=item.alt||item.title}else{asset.controls=true;asset.playsInline=true;asset.preload='metadata';if(item.poster)asset.poster=new URL(item.poster,siteRoot).href;if(item.captions){const track=document.createElement('track');track.kind='captions';track.src=new URL(item.captions,siteRoot).href;track.srclang='en';track.label='English';asset.append(track)}}mediaPreview.replaceChildren(asset);mediaDialog.showModal()});
  }
  observeReveals();scheduleProgress();
}
mediaButtons.forEach(button=>button.addEventListener('click',()=>{mediaButtons.forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});renderMedia(button.dataset.media)}));
mediaDialog.querySelector('.dialog-close').addEventListener('click',()=>mediaDialog.close());
mediaDialog.addEventListener('click',event=>{if(event.target===mediaDialog)mediaDialog.close()});
mediaDialog.addEventListener('close',()=>{mediaPreview.replaceChildren();returnFocus?.focus()});
contentPromise.then(items=>{galleryItems=items.filter(i=>i.kind==='photo'||i.kind==='video').map(i=>({...i,type:i.kind}));const active=mediaButtons.find(b=>b.classList.contains('active'));renderMedia(active?.dataset.media||'all')}).catch(()=>{document.getElementById('media-empty-title').textContent='Gallery unavailable';document.getElementById('media-empty-copy').textContent='Please refresh to load project media.'});
