'use strict';

(() => {
  const canvas = document.getElementById('ship-canvas');
  let context;
  try { context = canvas?.getContext('2d'); } catch { return; }
  if(!context) return;
  const controlPanel = document.getElementById('ship-controls');
  const status = document.getElementById('ship-status');
  const intensity=document.getElementById('ship-intensity');
  const percent=document.getElementById('ship-percent');
  const fmt=new Intl.NumberFormat(document.documentElement.lang,{style:'percent'});
  const ui = JSON.parse(document.body.dataset.ui);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initial = {yaw:.48,pitch:-.40,zoom:1,cloak:false,cargo:false,alpha:1};
  const state = {...initial};
  const width = 720;
  const height = 400;
  const dpr = Math.min(2,devicePixelRatio || 1);
  const faces = [];
  const sectors = 36;
  const rims = [[24,68],[61,52],[112,30],[191,20],[218,5],[211,-15],[165,-32],[92,-37],[18,-39]];
  const metal = [[55,90,109],[44,72,89],[53,85,105],[73,106,123],[37,62,81],[22,43,61],[30,57,72],[21,39,52]];
  const lamps = [1,3,8,9,14,17,22,25,27,32,34];
  const deg = Math.PI*2/sectors;
  const point = ([radius,y],angle) => [radius*Math.cos(angle),y,radius*Math.sin(angle)];
  for(let band=0;band<rims.length-1;band++){
    for(let i=0;i<sectors;i++){
      const angle = i*deg;
      faces.push({
        vertices:[point(rims[band],angle),point(rims[band],angle+deg),point(rims[band+1],angle+deg),point(rims[band+1],angle)],
        rgb:metal[band], angle, lamp:band===4 && lamps.includes(i), cargo:band > 4 && i>=3 && i<=6
      });
    }
  }
  canvas.width = width*dpr;
  canvas.height = height*dpr;
  context.setTransform(dpr,0,0,dpr,0,0);

  function projection([a,b,c]){
    const cy = Math.cos(state.yaw);
    const sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch);
    const sp = Math.sin(state.pitch);
    const x = a*cy+c*sy;
    const z = -a*sy+c*cy;
    const y = b*cp-z*sp;
    const depth = b*sp+z*cp;
    const scale = state.zoom*680/(680+depth);
    return [width/2+x*scale,height*.51-y*scale,depth];
  }
  function line(points){
    context.beginPath();
    points.forEach(([x,y],i) => i ? context.lineTo(x,y) : context.moveTo(x,y));
  }
  function draw(){
    context.clearRect(0,0,width,height);
    context.fillStyle = '#091725';
    context.fillRect(0,0,width,height);
    context.strokeStyle = '#223a50';
    context.lineWidth = 1;
    for(let i=22;i<width;i+=34){line([[i,15],[i,height-15]]);context.stroke();}
    const refraction=Math.max(0,1-state.alpha)*16;
    for(let i=22;i<height;i+=34){
      context.beginPath();
      context.moveTo(18,i);
      context.quadraticCurveTo(width*.53,i+Math.sin(i*.078)*refraction,width-18,i);
      context.stroke();
    }
    context.strokeStyle = '#456d82';
    context.setLineDash([4,6]);
    context.beginPath();
    context.ellipse(width/2,height*.53,279,107,0,0,Math.PI*2);
    context.stroke();
    context.setLineDash([]);
    const projected = faces.map(face => {
      const vertices = face.vertices.map(vertex => projection(face.cargo && state.cargo ? [vertex[0],vertex[1]-33,vertex[2]] : vertex));
      return {...face,vertices,z:vertices.reduce((sum,vertex) => sum+vertex[2],0)/vertices.length};
    }).sort((left,right) => right.z-left.z);
    context.globalAlpha = state.alpha;
    for(const face of projected){
      const light = Math.cos(face.angle+state.yaw+.65)*.22+.77;
      context.fillStyle = face.lamp ? '#9be9f0' : face.cargo && state.cargo ? '#b98a5a' :
        'rgb('+face.rgb.map(value=>Math.round(value*light)).join(',')+')';
      context.strokeStyle = face.lamp ? '#99e9eb' : '#476073';
      line(face.vertices);
      context.closePath();
      context.fill();
      context.stroke();
    }
    if(state.cargo){
      const [x,y] = projection(point([143,-51],4.7*deg));
      context.globalAlpha = 1;
      context.strokeStyle = '#f0c68d';
      context.lineWidth = 1.7;
      line([[x-13,y-10],[x+13,y-10],[x+13,y+10],[x-13,y+10],[x-13,y-10]]);
      context.stroke();
    }
    context.globalAlpha = 1;
    canvas.dataset.pose = [state.yaw,state.pitch,state.zoom].map(n=>n.toFixed(2)).join(',');
    canvas.dataset.opacity = state.alpha.toFixed(2);
  }
  let transition;
  function cloak(target){
    cancelAnimationFrame(transition);
    const to = target ? .18 : 1;
    if(reduced.matches){ state.alpha=to; draw(); return; }
    const from = state.alpha;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min(1,(now-start)/620);
      state.alpha = from+(to-from)*(progress*progress*(3-2*progress));
      draw();
      if(progress<1) transition=requestAnimationFrame(tick);
    };
    transition=requestAnimationFrame(tick);
  }
  intensity.addEventListener('input',()=>{
    cancelAnimationFrame(transition);
    const amount=Number(intensity.value)/100;
    state.cloak=amount>0;
    state.alpha=1-amount*.97;
    percent.textContent=fmt.format(amount);
    setStatus(state.cloak?'cloakPartial':'cloakClear');
    draw();
  });
  function setStatus(label){
    status.textContent = ui[label];
    controlPanel.querySelector('[data-ship="cloak"]').setAttribute('aria-pressed',String(state.cloak));
    controlPanel.querySelector('[data-ship="cargo"]').setAttribute('aria-pressed',String(state.cargo));
  }
  function act(action){
    switch(action){
      case 'left': state.yaw -= .26; break;
      case 'right': state.yaw += .26; break;
      case 'in': state.zoom = Math.min(1.58,state.zoom+.15); break;
      case 'out': state.zoom = Math.max(.60,state.zoom-.15); break;
      case 'up': state.pitch = Math.min(1.14,state.pitch+.12); break;
      case 'down': state.pitch = Math.max(-1.14,state.pitch-.12); break;
      case 'cargo': state.cargo = !state.cargo; setStatus(state.cargo?'cargoShown':'cargoClosed'); break;
      case 'cloak': state.cloak = !state.cloak; intensity.value=state.cloak?85:0; percent.textContent=fmt.format(Number(intensity.value)/100); cloak(state.cloak); setStatus(state.cloak?'cloakPartial':'cloakClear'); break;
      case 'reset': cancelAnimationFrame(transition); Object.assign(state,initial); intensity.value=0;percent.textContent=fmt.format(0);setStatus('cloakClear'); break;
    }
    draw();
  }
  reduced.addEventListener('change',() => { if(reduced.matches) cloak(state.cloak); });
  controlPanel.addEventListener('click',event => {
    const action = event.target.closest('[data-ship]')?.dataset.ship;
    if(action) act(action);
  });
  canvas.addEventListener('keydown',event => {
    const action = {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','-':'out',Home:'reset'}[event.key];
    if(action){event.preventDefault();act(action);}
  });
  let drag;
  canvas.addEventListener('pointerdown',event => {
    if(!event.isPrimary || event.button!==0) return;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event => {
    if(!drag || drag.id!==event.pointerId) return;
    state.yaw += (event.clientX-drag.x)*.012;
    state.pitch = Math.min(1.14,Math.max(-1.14,state.pitch+(event.clientY-drag.y)*.01));
    drag.x = event.clientX;
    drag.y = event.clientY;
    draw();
  });
  canvas.addEventListener('lostpointercapture',() => {drag=undefined;});
  canvas.hidden = controlPanel.hidden = false;
  document.getElementById('ship-fallback').hidden = true;
  setStatus('cloakClear');
  draw();
})();
