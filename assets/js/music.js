'use strict';

(() => {
  const get=id=>document.getElementById(id);
  const media=get('ambient-track');
  if(!media)return;
  const ui=JSON.parse(document.body.dataset.ui);
  const player=get('music-player'),button=get('audio-toggle'),mute=get('music-mute');
  const volume=get('audio-volume'),status=get('audio-status'),tourMusic=get('tour-music');
  const preferenceKey='c26-exclusive-music';
  const positionKey='c26-exclusive-position';
  const ownerKey='c26-exclusive-owner';
  const owner=globalThis.crypto?.randomUUID?.() || String(Math.random());
  function read(storage,key) {
    try{return JSON.parse(window[storage].getItem(key))||{};}catch{return {};}
  }
  function save(storage,key,value) {
    try{window[storage].setItem(key,JSON.stringify(value));}catch{}
  }
  let prefs=read('localStorage',preferenceKey);
  const legacy=read('localStorage','c26-music-preferences');
  volume.value=prefs.volume??legacy.volume??40;
  let muted=prefs.muted??legacy.muted??false;
  let optedOut=prefs.paused===true;
  let savedPosition=Number(read('sessionStorage',positionKey).time)||0;
  let token=0,pending=false,playing=false,armed=!optedOut,leaving=false;
  let context,gain;
  media.volume=.4;
  const nativeVolume=media.volume===.4;
  let channel,claim;
  try {if('BroadcastChannel' in window)channel=new BroadcastChannel(ownerKey);}catch{}
  const setLabel=(node,label) => {
    node.querySelector('span').textContent=label;
    node.setAttribute('aria-label',label);
  };
  function render(){
    const active=playing&&!media.paused&&(!context||context.state==='running');
    button.setAttribute('aria-pressed',String(active));
    button.dataset.pending=String(pending);
    setLabel(button,active||pending?ui.soundOn:ui.soundOff);
    if(tourMusic){
      tourMusic.textContent=active||pending?ui.soundOn:ui.soundOff;
      tourMusic.setAttribute('aria-pressed',String(active));
    }
    mute.setAttribute('aria-pressed',String(muted));
    setLabel(mute,muted?ui.musicUnmute:ui.musicMute);
    player.dataset.playing=String(active);
  }
  function storePosition(){
    if(media.readyState>0&&Number.isFinite(media.currentTime))savedPosition=media.currentTime;
    save('sessionStorage',positionKey,{time:savedPosition});
  }
  function storePreference(){
    prefs={paused:optedOut,volume:Number(volume.value),muted};
    save('localStorage',preferenceKey,prefs);
  }
  function applyVolume(){
    const value=Number(volume.value)/100;
    if(nativeVolume)media.volume=value;
    if(gain)gain.gain.setValueAtTime(value,context.currentTime);
    media.muted=muted||value===0;
  }
  function stop(){
    token++;
    pending=playing=armed=false;
    storePosition();
    media.pause();
    status.textContent='';
    render();
  }
  function acceptClaim(next){
    if(!next||next.owner===owner)return;
    if(!claim||next.time>claim.time||(next.time===claim.time&&next.owner>claim.owner)){
      claim=next;
      if(pending||!media.paused||armed)stop();
    }
  }
  channel?.addEventListener('message',event=>acceptClaim(event.data));
  addEventListener('storage',event=>{
    if(event.key===ownerKey){try{acceptClaim(JSON.parse(event.newValue));}catch{}}
    if(event.key===preferenceKey){
      const next=read('localStorage',preferenceKey);
      if(!Object.hasOwn(next,'paused'))return;
      const wasOff=optedOut;
      optedOut=next.paused===true;
      muted=next.muted===true;
      volume.value=next.volume??40;
      applyVolume();
      if(optedOut&&!wasOff)stop();
      else render();
    }
  });
  function showActivation(){
    armed=!optedOut;
    status.textContent=ui.musicResume;
    render();
  }
  async function start(gesture=false){
    if(optedOut||leaving||playing)return;
    if(!gesture&&!nativeVolume&&!context){showActivation();return;}
    const stamp=++token;
    pending=true;
    status.textContent=ui.musicLoading;
    render();
    let timeout;
    try{
      if(!nativeVolume&&!context){
        const AudioContextType=window.AudioContext||window.webkitAudioContext;
        if(AudioContextType){
          context=new AudioContextType();
          gain=context.createGain();
          context.createMediaElementSource(media).connect(gain).connect(context.destination);
          context.addEventListener('statechange',render);
        }
      }
      applyVolume();
      if(!media.getAttribute('src'))media.src=media.dataset.src;
      const resumed=context&&context.state!=='running'?context.resume():undefined;
      await Promise.race([Promise.all([media.play(),resumed]),new Promise((_,reject)=>{
        timeout=setTimeout(()=>reject(Error('Playback start timed out')),gesture?16000:8000);
      })]);
      if(stamp!==token)return;
      if(!media.paused&&media.readyState>=2)markPlaying();
      else pending=false;
      render();
    } catch(error){
      if(stamp!==token)return;
      pending=playing=false;
      media.pause();
      if(error.name==='NotAllowedError'||!gesture)showActivation();
      else {armed=!optedOut;status.textContent=ui.soundUnavailable;render();}
      if(media.error||media.readyState===0){media.removeAttribute('src');media.load();}
    } finally {clearTimeout(timeout);}
  }
  function markPlaying(){
    if(leaving||optedOut || (claim && claim.owner!==owner && !pending)){media.pause();return;}
    if(!playing){
      claim={owner,time:Date.now()};
      channel?.postMessage(claim);
      save('localStorage',ownerKey,claim);
    }
    playing=true;
    pending=armed=false;
    status.textContent='';
    render();
  }
  function firstGesture(event){
    if(!armed||optedOut||playing||!event.isTrusted||event.defaultPrevented||
      event.target.closest?.('#audio-toggle,#tour-music')||
      (event.type==='keydown'&&(event.repeat||event.ctrlKey||event.altKey||event.metaKey||['Shift','Control','Alt','Meta','Escape'].includes(event.key))))return;
    armed=false;
    void start(true);
  }
  document.addEventListener('click',firstGesture,true);
  document.addEventListener('keydown',firstGesture,true);
  media.addEventListener('loadedmetadata',()=>{
    if(savedPosition>0 && Number.isFinite(media.duration) && savedPosition<media.duration)media.currentTime=savedPosition;
  });
  media.addEventListener('playing',markPlaying);
  media.addEventListener('pause',()=>{playing=false;render();});
  media.addEventListener('waiting',()=>{playing=false;render();});
  function loop(){
    if(leaving||optedOut||armed||pending||!claim||claim.owner!==owner||!media.paused)return;
    if(media.ended)media.currentTime=0;
    if(media.currentTime<.1)void start();
  }
  media.addEventListener('ended',loop);
  media.addEventListener('seeked',loop);
  button.addEventListener('click',()=>{
    if(pending||!media.paused){
      optedOut=true;
      storePreference();
      stop();
    } else {
      optedOut=false;
      storePreference();
      void start(true);
    }
  });
  mute.addEventListener('click',()=>{muted=!muted;applyVolume();storePreference();render();});
  volume.addEventListener('input',()=>{applyVolume();storePreference();});
  addEventListener('pagehide',()=>{
    leaving=true;
    storePosition();
    token++;
    media.pause();
  });
  addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    leaving=false;
    optedOut=read('localStorage',preferenceKey).paused===true;
    savedPosition=Number(read('sessionStorage',positionKey).time)||0;
    if(media.readyState && Number.isFinite(media.duration)&&savedPosition<media.duration)media.currentTime=savedPosition;
    playing=false;
    armed=!optedOut;
    if(!optedOut)void start();
    else render();
  });
  player.hidden=false;
  applyVolume();
  render();
  if(!optedOut)void start();
})();
