
/* Intro and cursor are independent of the gallery code. */
(function(){
 'use strict';
 const root=document.documentElement,body=document.body,intro=document.getElementById('intro'),toggle=document.getElementById('motion-toggle');
 if(!intro||!toggle)return;
 const motionKey='bk-motion-enabled',introKey='bk-studio-intro-v6';
 let enabled=root.classList.contains('studio-motion'),introDone=false,introTimer=0;
 function remember(){try{localStorage.setItem(introKey,'1')}catch(e){}try{sessionStorage.setItem(introKey,'1')}catch(e){}}
 let seen=false;try{seen=localStorage.getItem(introKey)==='1'}catch(e){}try{seen=seen||sessionStorage.getItem(introKey)==='1'}catch(e){}
 function heroIn(){
   requestAnimationFrame(()=>requestAnimationFrame(()=>{root.classList.add('hero-has-started');body.classList.add('hero-entered');schedule()}));
 }
 function finishIntro(immediate=false){
   if(introDone)return;introDone=true;clearTimeout(introTimer);body.classList.remove('intro-playing');
   if(immediate){intro.hidden=true;heroIn()}else{intro.classList.add('dismissed');setTimeout(()=>{intro.hidden=true;heroIn()},350)}
 }
 let elements=[],scheduled=false;
 const heroItems=[...document.querySelectorAll('.hero-text > *, .hero-art, .hero-foot')];
 function register(){
   const others=[...document.querySelectorAll('.section-head,.reel-shell,.stat-card,.channel-card,.feedback-panel,.faq-item,.compare-demo,.compare-copy,.filters,.gallery-tip,.project,.more-row,.service,.software-card,.about-img,.about > div:last-child,.contact-box > div')];
   elements=[...new Set([...heroItems,...others])];
   elements.forEach((el,i)=>{
     if(el.hasAttribute('data-slide'))return;
     const side=el.matches('.hero-art,.compare-copy,.about > div:last-child,.contact-links')?'right':el.matches('.hero-text > *,.hero-foot,.section-head,.about-img,.compare-demo')?'left':i%2?'right':'left';
     el.dataset.slide=side;
     if(!heroItems.includes(el))el.style.setProperty('--slide-delay',(i%3)*70+'ms');
     if(!heroItems.includes(el))el.dataset.slideState='outside';
   });
   schedule();
 }
 function update(){
   scheduled=false;if(!enabled)return;
   const nav=document.querySelector('.nav'),top=nav?.offsetHeight||0,h=innerHeight;
   for(const el of elements){
     const r=el.getBoundingClientRect();
     // Start as the item enters the viewport; exit as it passes an edge.
     const edge=Math.min(32,Math.max(8,r.height*.12));
     const inside=r.bottom>top+edge&&r.top<h-edge;
     const next=inside?'inside':'outside';
     if(el.dataset.slideState!==next)el.dataset.slideState=next;
   }
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
 function applyMotion(){
   root.classList.toggle('studio-motion',enabled);root.classList.toggle('motion-off',!enabled);
   toggle.textContent=enabled?'Motion: on':'Motion: off';toggle.setAttribute('aria-pressed',String(enabled));
   if(enabled){register();heroIn()}else{finishIntro(true);hideCursor()}
 }
 toggle.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(motionKey,enabled?'1':'0')}catch(e){}applyMotion()});
 register();
 toggle.textContent=enabled?'Motion: on':'Motion: off';toggle.setAttribute('aria-pressed',String(enabled));
 if(!enabled||seen){finishIntro(true)}else{
   remember();body.classList.add('intro-playing');
   intro.querySelector('.intro-skip')?.addEventListener('click',()=>finishIntro(),{once:true});introTimer=setTimeout(()=>finishIntro(),2500);
 }
 if(window.bkReload){
   const reset=()=>{window.scrollTo({top:0,left:0,behavior:'instant'});root.style.removeProperty('scroll-behavior');schedule()};
   window.addEventListener('pageshow',reset,{once:true});requestAnimationFrame(reset);
 }
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 document.addEventListener('focusin',schedule);
 const gallery=document.getElementById('gallery');if(gallery&&'MutationObserver'in window)new MutationObserver(register).observe(gallery,{childList:true});
 const cursor=document.getElementById('studio-cursor'),arrow=cursor?.querySelector('.cursor-arrow'),blob=cursor?.querySelector('.cursor-blob'),satellite=cursor?.querySelector('.cursor-satellite');
 let active=false,raf=0,x=0,y=0,bx=0,by=0,sx=0,sy=0;
 function hideCursor(){active=false;body.classList.remove('custom-cursor');cursor?.classList.remove('is-down');if(raf)cancelAnimationFrame(raf);raf=0}
 function draw(){
   if(!active){raf=0;return}
   bx+=(x-9-bx)*.19;by+=(y+13-by)*.19;
   sx+=(x-7-sx)*.13;sy+=(y-8-sy)*.13;
   blob.style.transform='translate3d('+bx+'px,'+by+'px,0) translate(-50%,-50%)';
   satellite.style.transform='translate3d('+sx+'px,'+sy+'px,0) translate(-50%,-50%)';
   raf=requestAnimationFrame(draw);
 }
 if(cursor&&arrow&&blob&&satellite&&matchMedia('(hover:hover) and (pointer:fine)').matches){
   document.addEventListener('pointermove',e=>{
     if(!enabled||e.pointerType!=='mouse'||e.target.closest('input,textarea,select,iframe,dialog')){hideCursor();return}
     x=e.clientX;y=e.clientY;arrow.style.transform='translate3d('+x+'px,'+y+'px,0)';
     if(!active){active=true;bx=x-9;by=y+13;sx=x-7;sy=y-8;body.classList.add('custom-cursor');if(!raf)raf=requestAnimationFrame(draw)}
     cursor.classList.toggle('is-link',!!e.target.closest('a,button,.project,[tabindex]'));
   },{passive:true});
   document.addEventListener('pointerover',e=>{if(e.target.closest('iframe,input,textarea,select,dialog'))hideCursor()},{passive:true});
   document.addEventListener('pointerdown',()=>cursor.classList.add('is-down'));
   document.addEventListener('pointerup',()=>cursor.classList.remove('is-down'));
   document.documentElement.addEventListener('pointerleave',hideCursor);window.addEventListener('blur',hideCursor);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)hideCursor()});
 }
 window.bkMotionInitialized=true;
})();
