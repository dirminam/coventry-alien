'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const media = byId('ambient-track');
  if (!media) return;
  const ui = JSON.parse(document.body.dataset.ui);
  const player = byId('music-player');
  const playButton = byId('audio-toggle');
  const muteButton = byId('music-mute');
  const volume = byId('audio-volume');
  const seek = byId('music-progress');
  const clock = byId('music-clock');
  const status = byId('audio-status');
  const names = ['musicBeyond','musicUnknown','musicReturn'];
  const preferred = Number(media.dataset.default);
  const sessionKey = 'c26-music-session';
  const prefKey = 'c26-music-preferences';
  const prefixes = ['beyond-the-signal','unknown-frequency','return-to-the-stars'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const agent=navigator.userAgent;
  const touchWebKit=/iPhone|iPad|iPod/.test(agent) ||
    (navigator.maxTouchPoints>0 && /AppleWebKit/.test(agent) && !/Chrome|Chromium|Edg|OPR/.test(agent));
  const format = new Intl.NumberFormat(document.documentElement.lang, {minimumIntegerDigits:2});
  function read(storage, key) {
    try { return JSON.parse(window[storage].getItem(key)) || {}; } catch { return {}; }
  }
  function write(storage, key, value) {
    try { window[storage].setItem(key,JSON.stringify(value)); } catch { /* Optional storage. */ }
  }
  const prefs = read('localStorage',prefKey);
  let previousVolume;
  try { previousVolume=localStorage.getItem('c26-volume'); } catch { /* Optional storage. */ }
  volume.value = prefs.volume ?? previousVolume ?? 35;
  let muted = prefs.muted === true;
  let session = read('sessionStorage',sessionKey);
  let index = Number.isInteger(session.track) && names[session.track] ? session.track : preferred;
  let position = Number.isFinite(session.position) ? Math.max(0, session.position) : 0;
  let intended = session.play === true;
  let nativeVolume;
  media.volume=.5;
  nativeVolume=media.volume===.5;
  let context, gain, connection;
  let token=0, fade=0, ready=false, leaving=false, switching=false, pending=false, fallback=false;
  let channel;
  try { if ('BroadcastChannel' in window) channel = new BroadcastChannel('c26-music-owner'); } catch { /* Same-document ownership still applies. */ }
  function remember(play=intended) {
    const time=media.readyState && Number.isFinite(media.currentTime) ? media.currentTime : position;
    write('sessionStorage',sessionKey,{track:index,position:time,play});
  }
  function savePreferences() {
    write('localStorage',prefKey,{volume:Number(volume.value),muted});
  }
  function seconds(value) {
    return format.format(Math.floor(value/60))+':'+format.format(Math.floor(value%60));
  }
  function sync() {
    byId('music-title').textContent=ui[names[index]];
    playButton.textContent=intended&&!media.paused ? ui.soundOn : ui.soundOff;
    playButton.setAttribute('aria-pressed',String(ready&&!media.paused&&(!context||context.state==='running')));
    muteButton.textContent=muted ? ui.musicUnmute : ui.musicMute;
    muteButton.setAttribute('aria-pressed',String(muted));
    const known=Number.isFinite(media.duration)&&media.duration>0;
    seek.disabled=!known;
    seek.max=known?media.duration:1;
    seek.value=known?media.currentTime:0;
    clock.textContent=seconds(Number(seek.value))+' / '+seconds(known?media.duration:0);
  }
  function level(value) {
    const safe=Math.max(0,Math.min(1,value));
    if (gain) gain.gain.setValueAtTime(safe,context.currentTime);
    else if(nativeVolume) media.volume=safe;
  }
  function currentLevel() { return gain ? gain.gain.value : media.volume; }
  function fadeTo(amount, done) {
    cancelAnimationFrame(fade);
    if ((!nativeVolume&&!gain)||motion.matches||document.hidden) {
      level(amount);done?.();return;
    }
    const from=currentLevel(), start=performance.now();
    const tick=now=>{
      const at=Math.max(0,Math.min(1,(now-start)/170));
      level(from+(amount-from)*at);
      if(at<1)fade=requestAnimationFrame(tick);
      else done?.();
    };
    fade=requestAnimationFrame(tick);
  }
  function desiredLevel() {return muted ? 0 : Number(volume.value)/100;}
  function setVolume() {
    media.muted=muted||Number(volume.value)===0;
    if(intended)fadeTo(desiredLevel());
    savePreferences();
    sync();
  }
  function selectSource() {
    if(media.getAttribute('src'))return;
    fallback=!media.canPlayType('audio/mpeg');
    const path=fallback?'c26-ambient.wav':prefixes[index]+'.mp3';
    media.src=new URL(path,new URL(media.dataset.base,document.baseURI)).href;
  }
  function pause(immediate=false) {
    token++;
    intended=ready=pending=false;
    remember(false);
    const stop=()=>{if(!intended)media.pause();sync();};
    if(immediate){cancelAnimationFrame(fade);stop();}
    else fadeTo(0,stop);
    sync();
  }
  channel?.addEventListener('message',()=>{if(intended||!media.paused)pause(true);});
  async function play(gesture=false,handoff=false) {
    const stamp=++token;
    if(!gesture && ((handoff&&touchWebKit)||(!nativeVolume&&!context))){
      intended=false;remember(false);status.textContent=ui.musicResume;sync();return;
    }
    cancelAnimationFrame(fade);
    intended=true;
    pending=true;
    status.textContent=ui.musicLoading;
    let deadline;
    try {
      if(!nativeVolume&&!context){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(Context){
          context=new Context();
          gain=context.createGain();
          connection=context.createMediaElementSource(media);
          connection.connect(gain).connect(context.destination);
          context.addEventListener('statechange',sync);
        }
      }
      selectSource();
      media.muted=muted||Number(volume.value)===0;
      if(media.paused) level(0);
      const resume=context&&context.state!=='running'?context.resume():undefined;
      await Promise.race([Promise.all([media.play(),resume]),new Promise((_,reject)=>{
        deadline=setTimeout(()=>reject(new Error('Playback did not start')),gesture?16000:8000);
      })]);
      if(stamp!==token)return;
      pending=false;
      ready=!media.paused&&media.readyState>=2;
      if(ready)fadeTo(desiredLevel());
      status.textContent='';
      sync();
    } catch(error) {
      if(stamp!==token)return;
      pending=ready=intended=false;
      media.pause();
      remember(false);
      status.textContent=error.name==='NotAllowedError'?ui.musicResume:ui.soundUnavailable;
      if(media.error||media.readyState<2){media.removeAttribute('src');media.load();}
      sync();
    } finally {clearTimeout(deadline);}
  }
  media.addEventListener('loadedmetadata',()=>{
    if(position>0&&position<media.duration)media.currentTime=position;
    position=0;
    sync();
  });
  media.addEventListener('playing',()=>{
    ready=true;
    pending=false;
    status.textContent='';
    fadeTo(desiredLevel());
    remember(true);
    channel?.postMessage('playing');
    sync();
  });
  media.addEventListener('waiting',()=>{ready=false;sync();});
  media.addEventListener('pause',()=>{ready=false;sync();});
  media.addEventListener('timeupdate',sync);
  media.addEventListener('error',()=>{
    if(!switching && !pending){ready=false;status.textContent=ui.soundUnavailable;sync();}
  });
  function restoreLoop() {
    if(leaving||switching||pending||!intended||!media.paused)return;
    if(media.ended)media.currentTime=0;
    if(media.currentTime<.1)void play();
  }
  media.addEventListener('seeked',restoreLoop);
  media.addEventListener('ended',restoreLoop);
  playButton.addEventListener('click',()=>{
    if(intended&&!media.paused || pending)pause();
    else void play(true);
  });
  muteButton.addEventListener('click',()=>{muted=!muted;setVolume();});
  volume.addEventListener('input',()=>setVolume());
  seek.addEventListener('input',()=>{
    if(seek.disabled)return;
    media.currentTime=Number(seek.value);
    remember();
  });
  function changeTrack(next) {
    const keepPlaying=intended&&!media.paused||pending;
    switching=true;
    pause(true);
    index=(next+names.length)%names.length;
    position=0;
    media.removeAttribute('src');
    media.load();
    switching=false;
    status.textContent='';
    remember(keepPlaying);
    sync();
    if(keepPlaying)void play(true);
  }
  byId('music-previous').addEventListener('click',()=>changeTrack(index-1));
  byId('music-next').addEventListener('click',()=>changeTrack(index+1));
  addEventListener('pagehide',()=>{
    leaving=true;
    remember(intended&&!media.paused);
    cancelAnimationFrame(fade);
    media.pause();
  });
  addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    leaving=false;
    session=read('sessionStorage',sessionKey);
    if(names[session.track] && session.track!==index){
      index=session.track;
      media.removeAttribute('src');
      media.load();
    }
    position=Number.isFinite(session.position)?session.position:0;
    if(position<media.duration && Number.isFinite(media.duration)){media.currentTime=position;position=0;}
    intended=session.play===true;
    if(intended)void play(false,true);
    else sync();
  });
  player.hidden=false;
  sync();
  if(intended)void play(false,true);
})();
