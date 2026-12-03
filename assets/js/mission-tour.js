'use strict';

(() => {
  const tour=document.getElementById('mission-tour');
  if(!tour)return;
  const ui=JSON.parse(document.body.dataset.ui);
  const get=id=>document.getElementById(id);
  const scenes=[...tour.querySelectorAll('.tour-scene')];
  const language=document.documentElement.lang, direction=document.documentElement.dir;
  const number=new Intl.NumberFormat(language);
  const chapter=get('tour-chapter'), previous=get('tour-previous'), next=get('tour-next');
  const guided=get('tour-guide'), expand=get('tour-expand'), progress=get('tour-progress');
  const entry=document.createComment('tour position');
  tour.before(entry);
  const modal=document.createElement('dialog');
  modal.className='tour-modal';
  modal.setAttribute('aria-label',document.querySelector('h1').textContent);
  document.body.append(modal);
  const key='c26-tour-scene';
  let selected=0, timer, guiding=false, swipe;
  function remembered(){
    const target=scenes.findIndex(scene=>'#'+scene.id===location.hash);
    if(target>=0)return target;
    try{return Math.min(scenes.length-1,Math.max(0,Number(localStorage.getItem(key))||0));}catch{return 0;}
  }
  function pause(){
    clearTimeout(timer);
    guiding=false;
    guided.textContent=ui.tourGuide;
    guided.setAttribute('aria-pressed','false');
  }
  function schedule(){
    clearTimeout(timer);
    if(guiding && !document.hidden)timer=setTimeout(()=>{
      if(selected===scenes.length-1)pause();else show(selected+1);
    },9000);
  }
  function show(index,fromHash=false){
    selected=Math.max(0,Math.min(scenes.length-1,index));
    scenes.forEach((scene,i)=>{scene.hidden=i!==selected;});
    const scene=scenes[selected], image=scene.querySelector('img');
    if(modal.open && !navigator.connection?.saveData){
      if(!image.dataset.preview){image.dataset.preview=image.getAttribute('src');image.dataset.set=image.getAttribute('srcset')||'';}
      image.removeAttribute('srcset');
      image.src=scene.dataset.full;
    }
    chapter.value=String(selected);
    previous.disabled=selected===0;
    next.disabled=selected===scenes.length-1;
    get('tour-position').textContent=number.format(selected+1)+' / '+number.format(scenes.length);
    progress.value=selected+1;
    try{localStorage.setItem(key,selected);}catch{}
    if(!fromHash && location.hash!=='#'+scene.id){
      history.replaceState(null,'','#'+scene.id);
      dispatchEvent(new Event('hashchange'));
    }
    schedule();
  }
  previous.addEventListener('click',()=>show(selected-1));
  next.addEventListener('click',()=>show(selected+1));
  chapter.addEventListener('change',()=>{pause();show(Number(chapter.value));});
  guided.addEventListener('click',()=>{
    if(guiding){pause();return;}
    if(selected===scenes.length-1)show(0);
    guiding=true;
    guided.textContent=ui.tourPause;
    guided.setAttribute('aria-pressed','true');
    schedule();
  });
  expand.addEventListener('click',()=>{
    if(modal.open){modal.close();return;}
    modal.append(tour);
    modal.showModal();
    document.documentElement.classList.add('tour-open');
    expand.textContent=ui.tourExit;
    show(selected,true);
    expand.focus();
  });
  modal.addEventListener('close',()=>{
    pause();
    entry.after(tour);
    document.documentElement.classList.remove('tour-open');
    expand.textContent=ui.tourStart;
    expand.focus();
  });
  tour.addEventListener('keydown',event=>{
    if(event.target.matches('select,input')||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();pause();
    const step=event.key==='ArrowRight'?1:-1;
    show(selected+step*(direction==='rtl'?-1:1));
  });
  get('tour-scenes').addEventListener('touchstart',event=>{
    swipe=event.touches.length===1?[event.touches[0].clientX,event.touches[0].clientY]:null;
  },{passive:true});
  get('tour-scenes').addEventListener('touchend',event=>{
    if(!swipe)return;
    const [x,y]=swipe;swipe=null;
    const touch=event.changedTouches[0];
    const dx=touch.clientX-x,dy=touch.clientY-y;
    if(Math.abs(dx)>65&&Math.abs(dx)>1.7*Math.abs(dy)){pause();show(selected-Math.sign(dx)*(direction==='rtl'?-1:1));}
  },{passive:true});
  for(const scene of scenes){
    const hotspot=scene.querySelector('.tour-hotspot');
    const note=scene.querySelector('.tour-note');
    hotspot?.addEventListener('click',()=>{pause();note.open=!note.open;note.querySelector('summary').focus();});
    if(hotspot)hotspot.hidden=false;
    note.addEventListener('toggle',()=>{if(note.open)pause();hotspot?.setAttribute('aria-expanded',String(note.open));});
    scene.querySelector('img').addEventListener('error',event=>{
      const image=event.target;
      if(image.dataset.preview && image.getAttribute('src')!==image.dataset.preview){
        image.src=image.dataset.preview;
        if(image.dataset.set)image.srcset=image.dataset.set;
      }
    });
  }
  const media=get('ambient-track'), music=get('tour-music');
  music.addEventListener('click',()=>get('audio-toggle').click());
  for(const event of ['playing','pause','waiting'])media.addEventListener(event,()=>{music.textContent=media.paused?ui.soundOff:ui.soundOn;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  addEventListener('hashchange',()=>{const i=scenes.findIndex(scene=>'#'+scene.id===location.hash);if(i>=0&&i!==selected)show(i,true);});
  get('tour-controls').hidden=false;
  show(remembered(),true);
})();
