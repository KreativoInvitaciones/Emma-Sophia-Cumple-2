(() => {
  'use strict';
  const pages = [...document.querySelectorAll('.page')];
  const dots = document.querySelector('#dots');
  const tractor = document.querySelector('#tractor-travel');
  const music = document.querySelector('#music');
  const musicToggle = document.querySelector('#musicToggle');
  const prev = document.querySelector('#prevPage');
  const next = document.querySelector('#nextPage');
  let current = 0;
  let busy = false;
  let touchStartY = null;
  let touchStartX = null;
  let lastWheel = 0;
  const eventTime = new Date('2026-12-28T14:30:00-06:00').getTime();
  function updateNav(){
    [...dots.children].forEach((d,i)=>{ d.classList.toggle('active',i===current);d.setAttribute('aria-current',i===current?'step':'false'); });
    prev.disabled = current === 0;
    next.disabled = current === pages.length-1;
  }
  pages.forEach((_,i)=>{
    const dot = document.createElement('span');dot.className = 'dot';dot.setAttribute('aria-label',`Página ${i+1}`);dots.append(dot);
  });
  updateNav();
  function startAudio(){
    music.volume = .55;
    const promise = music.play();
    musicToggle.hidden = false;
    if(promise && typeof promise.catch === 'function') promise.catch(()=>{musicToggle.classList.add('paused'); musicToggle.setAttribute('aria-label','Reproducir música');});
  }
  function goTo(target){
    if(busy || target<0 || target>=pages.length || target===current)return;
    busy=true;
    if(current===0 && target>0)startAudio();
    const before=pages[current];
    const after=pages[target];
    const forward=target>current;
    tractor.style.transform=forward?'scaleX(1)':'scaleX(-1)';
    tractor.classList.remove('drive');
    void tractor.offsetWidth;
    tractor.classList.add('drive');
    before.classList.add('leaving');
    // Cambia una página completa mientras el tractor cruza.
    setTimeout(()=>{
      before.classList.remove('active','leaving');
      after.classList.add('active');
      current=target;
      updateNav();
    },410);
    setTimeout(()=>{tractor.classList.remove('drive');busy=false;},880);
  }
  document.querySelector('#openInvite').addEventListener('click',()=>goTo(1));
  document.querySelector('#backStart').addEventListener('click',()=>goTo(0));
  prev.addEventListener('click',()=>goTo(current-1));
  next.addEventListener('click',()=>goTo(current+1));
  document.addEventListener('touchstart',event=>{
    if(event.touches.length!==1 || event.target.closest('a,button,input'))return;
    touchStartY=event.touches[0].clientY;
    touchStartX=event.touches[0].clientX;
  },{passive:true});
  document.addEventListener('touchend',event=>{
    if(touchStartY===null || !event.changedTouches.length)return;
    const dy=event.changedTouches[0].clientY-touchStartY;
    const dx=event.changedTouches[0].clientX-touchStartX;
    touchStartY=null;
    if(Math.abs(dy)>58 && Math.abs(dy)>Math.abs(dx)*1.2)goTo(current+(dy<0?1:-1));
  },{passive:true});
  document.addEventListener('wheel',event=>{
    if(Math.abs(event.deltaY)<14 || event.timeStamp-lastWheel<900)return;
    lastWheel=event.timeStamp;
    goTo(current+(event.deltaY>0?1:-1));
  },{passive:true});
  document.addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'||event.key==='PageDown'||event.key==='ArrowRight'){event.preventDefault();goTo(current+1);}
    if(event.key==='ArrowUp'||event.key==='PageUp'||event.key==='ArrowLeft'){event.preventDefault();goTo(current-1);}
  });
  musicToggle.addEventListener('click',()=>{
    if(music.paused){music.play().then(()=>{musicToggle.classList.remove('paused');musicToggle.setAttribute('aria-label','Pausar música');}).catch(()=>{});}
    else{music.pause();musicToggle.classList.add('paused');musicToggle.setAttribute('aria-label','Reproducir música');}
  });
  function countdown(){
    const ms=Math.max(0,eventTime-Date.now());
    const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1000)%60;
    for(const [id,v] of Object.entries({days:d,hours:h,minutes:m,seconds:s})){
      document.getElementById(id).textContent=String(v).padStart(2,'0');
    }
  }
  countdown();setInterval(countdown,1000);
})();
