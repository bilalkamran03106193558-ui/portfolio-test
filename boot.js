
(function(){
 const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
 const reload=nav?nav.type==='reload':performance.navigation&&performance.navigation.type===1;
 window.bkReload=!!reload;if('scrollRestoration'in history)history.scrollRestoration='manual';
 if(reload&&location.hash)history.replaceState(history.state,'',location.pathname+location.search);
 if(reload){document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0)}
 let enabled=true;try{enabled=localStorage.getItem('bk-motion-enabled')!=='0'}catch(e){}
 document.documentElement.classList.add(enabled?'studio-motion':'motion-off');
 // Fail open if motion.js does not initialize.
 setTimeout(()=>{if(!window.bkMotionInitialized){document.documentElement.classList.remove('studio-motion');document.body?.classList.add('hero-entered')}},4200);
})();
