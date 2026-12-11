/* Progressive motion: no invisible content if JavaScript fails. */
(function(){
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches)return;
  const body=document.body;
  const header=document.querySelector('.nav');
  let elements=[],scheduled=false;
  const heroItems=[...document.querySelectorAll('.hero-text > *, .hero-art, .hero-foot')];
  function register(){
    const all=[...document.querySelectorAll('.section-head,.reel-shell,.compare-demo,.compare-copy,.filters,.gallery-tip,.project,.more-row,.service,.software-card,.about-img,.about > div:last-child,.contact-box > div')];
    const unique=[...new Set([...heroItems,...all])];
    unique.forEach((el,i)=>{
      if(!el.hasAttribute('data-slide')){
        const side=el.matches('.hero-art,.compare-copy,.about > div:last-child,.contact-links')?'right':el.matches('.hero-text > *,.hero-foot,.section-head,.about-img,.compare-demo')?'left':i%2?'right':'left';
        el.dataset.slide=side;
        if(!heroItems.includes(el))el.style.setProperty('--slide-delay',String((i%3)*50)+'ms');
      }
    });
    elements=unique;update();
  }
  function update(){
    scheduled=false;
    const top=(header?.getBoundingClientRect().height||0);
    const height=window.innerHeight;
    for(const el of elements){
      const r=el.getBoundingClientRect();
      const edge=Math.min(55,r.height*.22);
      const visible=r.bottom>top+edge&&r.top<height-edge;
      const next=visible?'inside':'outside';
      if(el.dataset.slideState!==next)el.dataset.slideState=next;
    }
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
  register();
  body.classList.add('motion-ready');
  function revealHero(){requestAnimationFrame(()=>requestAnimationFrame(()=>{body.classList.add('hero-entered');schedule()}))}
  if(body.classList.contains('intro-playing'))document.addEventListener('bk:introfinished',revealHero,{once:true});else revealHero();
  setTimeout(()=>{if(!body.classList.contains('hero-entered'))revealHero()},3600);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  const gallery=document.getElementById('gallery');
  if(gallery&&'MutationObserver'in window)new MutationObserver(register).observe(gallery,{childList:true});
  document.addEventListener('focusin',schedule);
  // A fine pointer gets the ring cursor; native pointer returns for range controls and embedded video.
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const cursor=document.getElementById('studio-cursor'),label=cursor.querySelector('.cursor-label');
  let x=0,y=0,tx=0,ty=0,active=false,raf=0;
  function draw(){
    if(!active){raf=0;return}
    x+=(tx-x)*.23;y+=(ty-y)*.23;
    cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
    raf=requestAnimationFrame(draw);
  }
  function hide(){active=false;body.classList.remove('custom-cursor');cursor.classList.remove('is-down');if(raf)cancelAnimationFrame(raf);raf=0}
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches||e.target.closest('input,textarea,select,iframe')){hide();return}
    tx=e.clientX;ty=e.clientY;
    if(!active){x=tx;y=ty;active=true;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';body.classList.add('custom-cursor');if(!raf)raf=requestAnimationFrame(draw)}
    const video=e.target.closest('.project,.reel-play');cursor.classList.toggle('is-video',!!video);cursor.classList.toggle('is-link',!video&&!!e.target.closest('a,button,[tabindex]'));label.textContent=video?'PLAY':'';
  },{passive:true});
  document.addEventListener('pointerover',e=>{if(e.target.closest('iframe,input,textarea,select'))hide()},{passive:true});
  document.addEventListener('pointerdown',()=>cursor.classList.add('is-down'));
  document.addEventListener('pointerup',()=>cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave',hide);window.addEventListener('blur',hide);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
})();
