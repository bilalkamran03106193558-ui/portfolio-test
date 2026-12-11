(function(){
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const groups=[
{key:'long-videos',label:'Long videos',title:'Long-form edit',items:['d:10Lvx-ydr8IYSnRd9IsP_l7k7mJ62Xz5M','y:7D4fKCPLExk']},
{key:'shorts',label:'Shorts',title:'Short-form edit',items:['y:eXN0BVGsdQE','d:1JHNLZoSjW-ONlv2ZrHPkGDvWHL2Y3a8j','d:1uw62d3xf9te-LPLRb3ETVBI5gOoq_Jgv','d:1ZsY4NkGy0onlCqBUi5gsLc-8DlJCEDpD','d:19cB7ENPCvWixMKx5MNe32Z9G_wURTHzG','d:1HU1M5wm8VTYSvfz54XhRmQLeFC2I3naN']},
{key:'raw-edit-shorts',label:'Raw vs edit',title:'Raw vs edit',items:['d:1FabEaa0RwPXhr8fTPxl3k8AvykPTkGVE','d:18F6HkAi_T4pqDh3j7FvKo_55wX08VvZh','d:1lWM92yOBlKLbBljrAU0rzOaTWAu-0df-','d:155TjadQmyfxVY6wpiArLekvGve4iKhV6']},
{key:'ai-videos',label:'AI videos',title:'AI video',items:['d:1SSKSe4ExkJfaGHB2hDy2I7KUxuWmXP2m','d:1vic1q8c7c0RLykvrFoA2ByBsp5j6Nu7o']},
{key:'motion-graphics',label:'Motion graphics',title:'Motion design',items:['d:1ZsY4NkGy0onlCqBUi5gsLc-8DlJCEDpD','d:19cB7ENPCvWixMKx5MNe32Z9G_wURTHzG','d:1HU1M5wm8VTYSvfz54XhRmQLeFC2I3naN','d:1Fxh06DTh4E949MlYLzsttR-U3muKKDQX']}];
const all=groups.flatMap(g=>g.items.map((item,i)=>{const [type,id]=item.split(':');return {key:g.key,label:g.label,title:g.title+' '+String(i+1).padStart(2,'0'),type,id,vertical:g.key!=='long-videos'}}));
const gallery=document.getElementById('gallery'),more=document.getElementById('more'),filters=[...document.querySelectorAll('.filter')],status=document.getElementById('gallery-status'),dialog=document.getElementById('player'),framebox=document.getElementById('framebox');
let active='all',expanded=false,lastTrigger=null;
const unique=[...new Map(all.map(p=>[p.type+':'+p.id,p])).values()];
function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let shuffled=[];
function shuffleAll(){let previous='';try{previous=sessionStorage.getItem('bk-last-featured')||''}catch(e){}const old=new Set(previous.split(','));shuffled=shuffle(unique);if(shuffled.length>6&&shuffled.slice(0,6).every(p=>old.has(p.id))){const other=shuffled.findIndex((p,i)=>i>=6&&!old.has(p.id));if(other>=0)[shuffled[0],shuffled[other]]=[shuffled[other],shuffled[0]]}try{sessionStorage.setItem('bk-last-featured',shuffled.slice(0,6).map(p=>p.id).join(','))}catch(e){}}
shuffleAll();

/* Hover player: native MP4 first (where available), then an inline embed. */
let hoverTimer=0,leaveTimer=0,previewCard=null,hoverCard=null,previewTimeout=0,previewToken=0;
const canHover=()=>matchMedia('(hover:hover) and (pointer:fine)').matches;
function stopPreview(){
 clearTimeout(hoverTimer);clearTimeout(leaveTimer);clearTimeout(previewTimeout);previewToken++;hoverCard=null;
 if(previewCard){
   const player=previewCard.querySelector('.preview-frame');
   if(player?.tagName==='VIDEO'){player.pause();player.removeAttribute('src');player.load()}
   player?.remove();previewCard.querySelector('.preview-hint')?.remove();
   previewCard.classList.remove('previewing','preview-loading','inline-controls');previewCard=null;
 }
}
function startPreview(p,b,visual){
 if(hoverCard===b||previewCard===b){clearTimeout(leaveTimer);return}
 stopPreview();if(!canHover()||dialog.open)return;hoverCard=b;const token=previewToken;
 hoverTimer=setTimeout(()=>{
   if(hoverCard!==b||!b.isConnected||document.hidden||token!==previewToken)return;
   previewCard=b;b.classList.add('preview-loading');
   const hint=document.createElement('span');hint.className='preview-hint';hint.textContent='LOADING PREVIEW…';visual.append(hint);
   const alive=()=>previewCard===b&&token===previewToken&&b.isConnected;
   function ready(message){if(!alive())return;b.classList.remove('preview-loading');b.classList.add('previewing');hint.textContent=message}
   function addEmbed(){
     if(!alive())return;clearTimeout(previewTimeout);
     const old=visual.querySelector('.preview-frame');if(old?.tagName==='VIDEO'){old.pause();old.removeAttribute('src');old.load()}old?.remove();
     const frame=document.createElement('iframe');frame.className='preview-frame';frame.title='Inline preview of '+p.title;frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
     if(p.type==='y'){
       frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
       frame.src='https://www.youtube.com/embed/'+p.id+'?autoplay=1&mute=1&playsinline=1&controls=0&rel=0&loop=1&playlist='+p.id+'&origin='+encodeURIComponent(location.origin);
     }else{
       frame.tabIndex=0;b.classList.add('inline-controls');frame.src='https://drive.google.com/file/d/'+p.id+'/preview';
     }
     frame.addEventListener('load',()=>ready(p.type==='y'?'MUTED PREVIEW · CLICK FOR FULL VIDEO':'PLAY HERE · NO NEW WINDOW'),{once:true});
     visual.insertBefore(frame,hint);previewTimeout=setTimeout(()=>ready(p.type==='y'?'CLICK FOR FULL VIDEO':'PLAY HERE IF AVAILABLE'),4500);
   }
   const local=window.BK_PREVIEWS?.[p.id];
   const nativeSource=local||(p.type==='d'?'https://drive.google.com/uc?export=download&id='+encodeURIComponent(p.id):'');
   if(!nativeSource){addEmbed();return}
   const video=document.createElement('video');video.className='preview-frame';video.muted=true;video.defaultMuted=true;video.autoplay=true;video.loop=true;video.playsInline=true;video.preload='metadata';video.tabIndex=-1;video.setAttribute('aria-hidden','true');
   let fallback=false;function fail(){if(fallback||!alive())return;fallback=true;addEmbed()}
   video.addEventListener('playing',()=>{if(!alive()||fallback)return;clearTimeout(previewTimeout);ready('MUTED PREVIEW · CLICK FOR FULL VIDEO')},{once:true});
   video.addEventListener('error',fail,{once:true});visual.insertBefore(video,hint);previewTimeout=setTimeout(fail,4800);video.src=nativeSource;video.play().catch(fail);
 },400);
}
function schedulePreviewStop(b){
 clearTimeout(leaveTimer);leaveTimer=setTimeout(()=>{if((hoverCard===b||previewCard===b)&&!b.matches(':hover'))stopPreview()},200);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
window.addEventListener('scroll',()=>{if(previewCard){const r=previewCard.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)stopPreview()}},{passive:true});
const thumb=p=>p.type==='y'?'https://i.ytimg.com/vi/'+p.id+'/hqdefault.jpg':'https://drive.google.com/thumbnail?id='+p.id+'&sz=w800';
const source=p=>p.type==='y'?'https://www.youtube.com/watch?v='+p.id:'https://drive.google.com/file/d/'+p.id+'/view';
const embed=p=>p.type==='y'?'https://www.youtube-nocookie.com/embed/'+p.id+'?autoplay=1&playsinline=1':'https://drive.google.com/file/d/'+p.id+'/preview';

// Ticker advances in measured pixels; a dedicated pause control is available.
const ticker=document.querySelector('.ticker-inner'),tickerWindow=document.querySelector('.ticker-window'),tickerToggle=document.querySelector('.ticker-toggle');
let tickerPaused=false,tickerDistance=0,tickerOffset=0,tickerLast=0,tickerRAF=0;
function measureTicker(){const first=ticker.firstElementChild;if(!first)return;tickerDistance=first.getBoundingClientRect().width;if(tickerDistance>0){tickerOffset=tickerOffset%tickerDistance;ticker.style.transform='translate3d('+(-tickerDistance+tickerOffset)+'px,0,0)'}}
function tickerStep(now){if(!tickerLast)tickerLast=now;const dt=Math.min(now-tickerLast,50);tickerLast=now;if(!tickerPaused&&!document.hidden&&tickerDistance>0){tickerOffset=(tickerOffset+dt*.075)%tickerDistance;ticker.style.transform='translate3d('+(-tickerDistance+tickerOffset)+'px,0,0)'}tickerRAF=requestAnimationFrame(tickerStep)}
ticker.classList.add('js-motion');measureTicker();tickerRAF=requestAnimationFrame(tickerStep);
if('ResizeObserver'in window)new ResizeObserver(measureTicker).observe(ticker.firstElementChild);
window.addEventListener('resize',measureTicker,{passive:true});if(document.fonts)document.fonts.ready.then(measureTicker);
tickerToggle.addEventListener('click',()=>{tickerPaused=!tickerPaused;tickerToggle.textContent=tickerPaused?'▶':'Ⅱ';tickerToggle.setAttribute('aria-pressed',String(tickerPaused));tickerToggle.setAttribute('aria-label',tickerPaused?'Resume moving text':'Pause moving text');tickerToggle.title=tickerPaused?'Resume moving text':'Pause moving text'});
// Featured playlist uses real source IDs and the existing accessible video dialog.
const reelItems=[all.find(p=>p.id==='7D4fKCPLExk'),all.find(p=>p.id==='eXN0BVGsdQE'),all.find(p=>p.id==='1FabEaa0RwPXhr8fTPxl3k8AvykPTkGVE'),all.find(p=>p.id==='1Fxh06DTh4E949MlYLzsttR-U3muKKDQX')].filter(Boolean);
let reelIndex=0;const reelPoster=document.getElementById('reel-poster'),reelTitle=document.getElementById('reel-title'),reelCount=document.getElementById('reel-count'),reelTabs=document.getElementById('reel-tabs'),reelPlay=document.getElementById('reel-play');
const reelLabels=['Long-form','Shorts','Raw vs edit','Motion'];
reelPoster.addEventListener('error',()=>{if(!reelPoster.dataset.fallback){reelPoster.dataset.fallback='1';reelPoster.src='profile.jpg';reelPoster.classList.add('poster-fallback')}});
function selectReel(i){reelIndex=(i+reelItems.length)%reelItems.length;const p=reelItems[reelIndex];delete reelPoster.dataset.fallback;reelPoster.classList.remove('poster-fallback');reelPoster.src=thumb(p);reelTitle.textContent=p.title;reelCount.textContent=String(reelIndex+1).padStart(2,'0')+' / '+String(reelItems.length).padStart(2,'0');reelTabs.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===reelIndex)))}
reelItems.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='reel-tab';b.textContent=reelLabels[i];b.addEventListener('click',()=>selectReel(i));reelTabs.append(b)});
document.getElementById('reel-prev').addEventListener('click',()=>selectReel(reelIndex-1));document.getElementById('reel-next').addEventListener('click',()=>selectReel(reelIndex+1));reelPlay.addEventListener('click',()=>{stopPreview();openVideo(reelItems[reelIndex],reelPlay)});selectReel(0);
// The comparison is a clearly labelled simulated grade, not an invented client project.
const compareStage=document.getElementById('compare-stage'),compareRange=document.getElementById('compare-range'),compareValue=document.getElementById('compare-value');
compareRange.addEventListener('input',()=>{const n=Number(compareRange.value);compareStage.style.setProperty('--split',n+'%');compareValue.textContent=n+' / '+(100-n)});
const compareImg=new Image();compareImg.onerror=()=>compareStage.style.setProperty('--compare-image',"url('profile.jpg')");compareImg.src='https://i.ytimg.com/vi/7D4fKCPLExk/hqdefault.jpg';
const comparePlay=document.getElementById('compare-play');comparePlay.addEventListener('click',()=>{stopPreview();openVideo(all.find(p=>p.key==='raw-edit-shorts'),comparePlay)});
// Pointer-reactive accents use fine pointers only, with no custom cursor replacement.
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
const glow=document.getElementById('cursor-glow');let px=0,py=0,queued=false;
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;px=e.clientX;py=e.clientY;if(!queued){queued=true;requestAnimationFrame(()=>{glow.style.setProperty('--cursor-x',px+'px');glow.style.setProperty('--cursor-y',py+'px');document.body.classList.add('mouse-active');queued=false})}},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>document.body.classList.remove('mouse-active'));window.addEventListener('blur',()=>document.body.classList.remove('mouse-active'));
document.querySelectorAll('.service,.software-card,.reel-shell').forEach(el=>el.addEventListener('pointermove',e=>{const rect=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-rect.left+'px');el.style.setProperty('--my',e.clientY-rect.top+'px')},{passive:true}));
document.querySelectorAll('.hero .pill,.navin>.pill,.contact .pill').forEach(el=>{el.classList.add('magnetic');el.addEventListener('pointermove',e=>{const rect=el.getBoundingClientRect();el.style.setProperty('--mag-x',(e.clientX-rect.left-rect.width/2)*.10+'px');el.style.setProperty('--mag-y',(e.clientY-rect.top-rect.height/2)*.16+'px')});el.addEventListener('pointerleave',()=>{el.style.setProperty('--mag-x','0px');el.style.setProperty('--mag-y','0px')})});
const orb=document.querySelector('.orb-scene');orb.addEventListener('pointermove',e=>{const rect=orb.getBoundingClientRect();orb.style.setProperty('--tilt-x',((.5-(e.clientY-rect.top)/rect.height)*9)+'deg');orb.style.setProperty('--tilt-y',(((e.clientX-rect.left)/rect.width-.5)*9)+'deg')});orb.addEventListener('pointerleave',()=>{orb.style.setProperty('--tilt-x','0deg');orb.style.setProperty('--tilt-y','0deg')});
}

function render(){
stopPreview();
const list=active==='all'?shuffled:all.filter(p=>p.key===active);
const featured=active==='all'&&!expanded?list.slice(0,6):list;
gallery.classList.toggle('vertical-mode',active!=='all'&&active!=='long-videos');
gallery.replaceChildren();
featured.forEach(p=>{const b=document.createElement('article');b.className='project'+(p.vertical?' vertical':'');const trigger=document.createElement('button');trigger.type='button';trigger.className='project-trigger';trigger.setAttribute('aria-label','Open '+p.title);const visual=document.createElement('div');visual.className='thumb';const ph=document.createElement('span');ph.className='placeholder';ph.textContent='BK.';ph.setAttribute('aria-hidden','true');visual.append(ph);const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{if(p.type==='d'&&!img.dataset.retry){img.dataset.retry='1';img.src='https://lh3.googleusercontent.com/d/'+p.id+'=s800'}else img.classList.add('broken')});img.src=thumb(p);visual.append(img);const badge=document.createElement('span');badge.className='format';badge.textContent=p.vertical?'9:16':'16:9';visual.append(badge);const play=document.createElement('span');play.className='play';play.setAttribute('aria-hidden','true');play.textContent='▶';visual.append(play);const info=document.createElement('div');info.className='project-info';const copy=document.createElement('div');const label=document.createElement('div');label.className='eyebrow';label.textContent=p.label;const h=document.createElement('h3');h.textContent=p.title;copy.append(label,h);const arrow=document.createElement('span');arrow.className='arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');info.append(copy,arrow);b.append(visual,info,trigger);b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')startPreview(p,b,visual)});b.addEventListener('pointerleave',()=>schedulePreviewStop(b));trigger.addEventListener('click',()=>{stopPreview();openVideo(p,trigger)});gallery.append(b)});
filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===active)));
status.textContent='Showing '+featured.length+' of '+list.length+' videos';
more.hidden=active!=='all'||expanded;more.style.display=more.hidden?'none':'inline-flex';
}
let currentProject=null;
function openVideo(p,b){if(!p)return;currentProject=p;if(typeof dialog.showModal!=='function'){window.open(source(p),'_blank','noopener,noreferrer');return}lastTrigger=b;document.getElementById('player-title').textContent=p.title;document.getElementById('original').href=source(p);framebox.classList.toggle('vertical',p.vertical);const frame=document.createElement('iframe');frame.title=p.title;frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src=embed(p);framebox.replaceChildren(frame);if(!dialog.open)dialog.showModal();document.body.classList.add('no-scroll')}
window.BK_PROJECTS=unique.map(p=>({...p,thumbnail:thumb(p)}));window.BK_openProject=(id,trigger)=>{stopPreview();openVideo(unique.find(p=>p.id===id),trigger)};
function navigatePlayer(delta){if(!currentProject)return;const i=unique.findIndex(p=>p.id===currentProject.id);openVideo(unique[(i+delta+unique.length)%unique.length],lastTrigger)}
document.getElementById('player-prev')?.addEventListener('click',()=>navigatePlayer(-1));document.getElementById('player-next')?.addEventListener('click',()=>navigatePlayer(1));
document.getElementById('player-full')?.addEventListener('click',()=>{if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{})}else if(dialog.requestFullscreen){dialog.requestFullscreen().catch(()=>dialog.classList.toggle('expanded-player'))}else dialog.classList.toggle('expanded-player')});
dialog.addEventListener('keydown',e=>{if(e.target.tagName==='IFRAME')return;if(e.key==='ArrowLeft')navigatePlayer(-1);if(e.key==='ArrowRight')navigatePlayer(1)});
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{framebox.replaceChildren();document.body.classList.remove('no-scroll');if(document.fullscreenElement===dialog)document.exitFullscreen?.().catch(()=>{});dialog.classList.remove('expanded-player');if(lastTrigger)lastTrigger.focus()});
filters.forEach(b=>b.addEventListener('click',()=>{active=b.dataset.filter;expanded=false;if(active==='all')shuffleAll();render()}));more.addEventListener('click',()=>{expanded=true;render();gallery.children[6]?.querySelector('.project-trigger')?.focus()});
function hashFilter(){const key=location.hash.slice(1);if(groups.some(g=>g.key===key)){active=key;expanded=false;render();document.getElementById('work').scrollIntoView()}else if(key==='work'&&active!=='all'){active='all';expanded=false;shuffleAll();render()}}
render();window.addEventListener('hashchange',hashFilter);if(location.hash)hashFilter();
const menu=document.querySelector('.menu'),nav=document.querySelector('.navlinks');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

let ticking=false;function scrollUpdate(){const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.progress').style.width=(max>0?scrollY/max*100:0)+'%';const sections=['showreel','work','comparison','services','tools','about','contact'];let current='';sections.forEach(id=>{if(document.getElementById(id).getBoundingClientRect().top<=150)current=id});nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current));ticking=false}window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scrollUpdate)}},{passive:true});scrollUpdate();
})();
