'use strict';

// Original parametric studies in neutral anatomy, based on the stair, display
// case and corridor plates. No texture or geometry is fetched at runtime.
(() => {
  const lab=document.getElementById('visitor-lab');
  if(!lab)return;
  const get=id=>document.getElementById(id);
  const canvas=get('visitor-canvas'), stage=get('visitor-stage'), tools=get('visitor-tools');
  const select=get('visitor-subject'), compare=get('visitor-compare'), glyph=get('visitor-names');
  const ui=JSON.parse(document.body.dataset.ui);
  const subjects=[
    {name:'Ilex',key:'ilex',height:.97,skull:1.10,jaw:1.04,arm:.97,finger:.92,eye:1.02,brow:.03,skin:[.49,.55,.55]},
    {name:'Venn',key:'venn',height:1,skull:.94,jaw:.85,arm:1.04,finger:1.16,eye:1.13,brow:.07,skin:[.45,.54,.57]},
    {name:'Sorel',key:'sorel',height:1.055,skull:.99,jaw:.96,arm:1.03,finger:1.03,eye:.92,brow:.14,skin:[.56,.56,.51]}
  ];
  let gl;
  try{gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'});}catch{return;}
  if(!gl)return;
  const vertex=`
    attribute vec3 point;
    attribute vec3 normal;
    attribute vec3 color;
    uniform vec2 turn;
    uniform vec2 scale;
    uniform float offset;
    uniform float height;
    uniform float breath;
    varying vec3 N;
    varying vec3 base;
    varying vec3 local;
    vec3 tilt(vec3 p){
      float s=sin(turn.x), c=cos(turn.x), sx=sin(turn.y), cx=cos(turn.y);
      p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
      return vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
    }
    void main(){
      vec3 p=point;
      p.z*=1.0+breath*max(0.0,1.0-abs(p.y-1.67)*4.3);
      p.y=p.y*height-1.24;
      p=tilt(p);
      N=normalize(tilt(normal));
      base=color;
      local=point;
      gl_Position=vec4(p.x*scale.x+offset,p.y*scale.y,-p.z*.28,1.0);
    }`;
  const fragment=`
    precision mediump float;
    varying vec3 N;
    varying vec3 base;
    varying vec3 local;
    void main(){
      vec3 n=normalize(N);
      vec3 key=normalize(vec3(-.54,.78,.75));
      vec3 fill=normalize(vec3(.65,.13,-.83));
      float diffuse=max(dot(n,key),0.0);
      float rim=pow(1.0-max(n.z,0.0),2.0)*max(dot(n,fill),.06);
      float reflected=pow(max(dot(n,normalize(key+vec3(0.,0.,1.))),0.0),mix(38.0,13.0,smoothstep(.05,.32,base.r)));
      float mottling=sin(62.0*local.x+5.0*sin(32.0*local.y))*sin(71.0*local.z+53.0*local.y);
      vec3 light=base*(.37+diffuse*.77+mottling*.025)+vec3(.08,.21,.27)*rim;
      light+=reflected*mix(vec3(.39,.58,.64),vec3(.13,.20,.21),smoothstep(.05,.32,base.r));
      gl_FragColor=vec4(light,1.0);
    }`;
  function shader(type,source){
    const output=gl.createShader(type);
    gl.shaderSource(output,source);
    gl.compileShader(output);
    if(!gl.getShaderParameter(output,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(output));
    return output;
  }
  let program;
  try{
    program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  }catch{return;}
  const TAU=Math.PI*2;
  const clamp=(x,low,high)=>Math.min(high,Math.max(low,x));
  const mix=(a,b,k)=>a+(b-a)*k;
  function mesh(subject){
    const values=[];
    const skin=subject.skin, shadow=skin.map(value=>value*.76), eye=[.021,.038,.047];
    const surface=(point,color,steps=18,rows=18)=>{
      const grid=[];
      for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
        const u=i/steps*TAU,v=clamp(j/rows,.0006,.9994);
        const p=point(u,v), a=point(u+.001,v), b=point(u,Math.min(.9999,v+.0005));
        const x=a.map((n,k)=>n-p[k]), y=b.map((n,k)=>n-p[k]);
        const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
        const length=Math.hypot(...n)||1;
        const shade=1-.045*Math.sin(v*41+Math.cos(u*3)*2)*Math.cos(u*5);
        grid.push([...p,...n.map(n=>n/length),...color.map(n=>n*shade)]);
      }
      for(let j=0;j<rows;j++)for(let i=0;i<steps;i++){
        const a=j*(steps+1)+i,b=a+1,c=a+steps+1,d=c+1;
        values.push(...grid[a],...grid[b],...grid[c],...grid[b],...grid[d],...grid[c]);
      }
    };
    function organic(stations,color=skin,res=18,deflect=()=>0){
      const profile=v=>{
        const t=v*(stations.length-1),i=Math.floor(t),fraction=t-i;
        const at=j=>stations[clamp(j,0,stations.length-1)];
        const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
        return b.map((n,k)=>.5*((2*n)+(-a[k]+c[k])*fraction+
          (2*a[k]-5*n+4*c[k]-d[k])*fraction**2+(-a[k]+3*n-3*c[k]+d[k])*fraction**3));
      };
      surface((theta,v)=>{
        const [x,y,z,w,d]=profile(v);
        return [x+Math.sin(theta)*Math.max(.001,w),y,z+Math.cos(theta)*Math.max(.001,d)+deflect(theta,v)];
      },color,res,Math.min(36,stations.length*4));
    }
    function oval(center,axes,color,angle=0,res=16){
      surface((u,v)=>{
        const h=-Math.cos(v*Math.PI),r=Math.sin(v*Math.PI);
        const x=Math.sin(u)*r*axes[0], y=h*axes[1], z=Math.cos(u)*r*axes[2];
        return [center[0]+Math.cos(angle)*x-Math.sin(angle)*y,center[1]+Math.sin(angle)*x+Math.cos(angle)*y,center[2]+z];
      },color,res,13);
    }
    organic([[0,1.015,0,.065,.075],[0,1.09,.003,.146,.094],[0,1.27,.002,.136,.086],[0,1.43,-.024,.101,.081],
      [0,1.56,-.025,.158,.104],[0,1.72,-.018,.205,.120],[0,1.83,-.025,.176,.086],[0,1.89,-.020,.106,.065],[0,1.92,-.015,.042,.037]],
      skin,28,(theta,v)=>Math.max(0,Math.cos(theta))*.011*Math.sin(v*28));
    organic([[0,1.78,-.025,.043,.041],[0,1.86,-.02,.074,.068],[0,1.99,.003,.069,.062],[0,2.05,.016,.049,.052]],skin);
    organic([[0,1.974,.032,.035,.049],[0,2.033,.043,.088*subject.jaw,.071],[0,2.10,.05,.137*subject.jaw,.099],
      [0,2.182,.018,.174*subject.skull,.131],[0,2.27,-.006,.191*subject.skull,.146],
      [0,2.36,-.017,.174*subject.skull,.131],[0,2.43,-.012,.11,.085],[0,2.465,-.017,.001,.001]],
      skin,44,(theta,v)=>Math.max(0,Math.cos(theta))*(.013*Math.sin(theta*3)*Math.sin(v*Math.PI)**2));
    for(const sign of [-1,1]){
      const tilt=sign*(.22+subject.brow);
      oval([sign*.097,2.181,.121],[.081*subject.eye,.042,.067],shadow,tilt,24);
      oval([sign*.096,2.184,.154],[.074*subject.eye,.032,.044],eye,tilt,28);
      oval([sign*.103,2.222,.119],[.088,.017,.054],skin,tilt,20);
      oval([sign*.025,2.11,.163],[.008,.006,.004],[.126,.152,.143],tilt,9);
      organic([[sign*.108,-.002,.034,.036,.079],[sign*.108,.024,.037,.054,.089],
        [sign*.110,.104,-.008,.036,.049],[sign*.131,.24,-.023,.039,.046],[sign*.129,.407,-.024,.057,.057],
        [sign*.109,.612,.006,.063,.060],[sign*.112,.744,.002,.089,.077],[sign*.106,.937,-.016,.102,.094],
        [sign*.087,1.106,-.010,.088,.068],[sign*.072,1.15,-.01,.043,.044]],skin,19);
      const delta=(subject.arm-1)*.37;
      organic([[sign*.293,.98-delta,.048,.033,.023],[sign*.295,1.035-delta,.037,.025,.027],
        [sign*.288,1.138-delta,.028,.033,.035],[sign*.275,1.300,.023,.046,.041],[sign*.247,1.429,.02,.040,.048],
        [sign*.236,1.56,-.001,.055,.055],[sign*.208,1.726,-.012,.078,.076],
        [sign*.179,1.80,-.006,.048,.044]],skin,23);
      oval([sign*.293,1.012-delta,.038],[.039,.053,.023],skin,0);
      for(let j=0;j<4;j++){
        const x=sign*(.266+j*.018),y=.973-delta, l=(.078+.023*Math.sin((j+.7)*Math.PI/4))*subject.finger;
        organic([[x-sign*.009,y-l,.078,.003,.003],[x,y-l+.028,.065,.009,.008],
          [x+sign*.004,y-l*.53,.045,.011,.008],[x,y,.041,.009,.009]],skin,11);
      }
      organic([[sign*.241, .948-delta,.060,.004,.004],[sign*.25,.979-delta,.045,.010,.011],
        [sign*.268,1.023-delta,.037,.014,.014]],skin,11);
    }
    oval([0,2.072,.143],[.048,.007,.007],[.21,.258,.254],0,17);
    oval([0,2.118,.143],[.031,.039,.031],skin,0,16);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STATIC_DRAW);
    return {buffer,count:values.length/9};
  }
  const meshes=subjects.map(mesh);
  const attr=['point','normal','color'].map(name=>gl.getAttribLocation(program,name));
  const uniform=Object.fromEntries(['turn','scale','offset','height','breath'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  attr.forEach(index=>gl.enableVertexAttribArray(index));
  let yaw=.34,pitch=-.045,zoom=1,frame,visible=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(pointer:coarse)');
  let animation=0;
  function draw(now=0){
    frame=undefined;
    const bounds=canvas.getBoundingClientRect();
    if(!bounds.width||!bounds.height||document.hidden||!visible || gl.isContextLost())return;
    const ratio=Math.min(devicePixelRatio||1,1.6);
    const width=Math.round(bounds.width*ratio),height=Math.round(bounds.height*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const idx=subjects.findIndex(item=>item.key===select.value);
    const indices=compare.checked?[0,1,2]:[Math.max(0,idx)];
    const z=zoom*(compare.checked?.65:.72);
    gl.uniform2f(uniform.turn,yaw,pitch);
    gl.uniform2f(uniform.scale,Math.min(z*height/width,compare.checked?.72:1.34),z);
    gl.uniform1f(uniform.breath,motion.matches||touch.matches?0:Math.sin(now/960)*.018);
    indices.forEach((index,i)=>{
      const shape=meshes[index];
      gl.bindBuffer(gl.ARRAY_BUFFER,shape.buffer);
      attr.forEach((attribute,j)=>gl.vertexAttribPointer(attribute,3,gl.FLOAT,false,36,j*12));
      gl.uniform1f(uniform.offset,compare.checked?(i-1)*.64:0);
      gl.uniform1f(uniform.height,subjects[index].height);
      gl.drawArrays(gl.TRIANGLES,0,shape.count);
    });
  }
  function request(){if(!frame)frame=requestAnimationFrame(draw);}
  function animate(){
    clearInterval(animation);
    if(visible&&!document.hidden&&!motion.matches&&!touch.matches)animation=setInterval(request,125);
    request();
  }
  new ResizeObserver(request).observe(stage);
  new IntersectionObserver(([item])=>{visible=item.isIntersecting;animate();}).observe(stage);
  document.addEventListener('visibilitychange',animate);
  motion.addEventListener('change',animate);
  canvas.addEventListener('webglcontextlost',()=>{
    stage.hidden=tools.hidden=true;
    lab.classList.remove('enhanced');
    get('visitor-fallback').hidden=false;
    for(const note of lab.querySelectorAll('[data-subject]'))note.hidden=false;
    clearInterval(animation);
  });
  function update(){
    const active=subjects.filter(subject=>compare.checked||subject.key===select.value);
    glyph.textContent=active.map(item=>item.name).join(' · ');
    for(const note of lab.querySelectorAll('[data-subject]'))note.hidden=!active.some(item=>item.key===note.dataset.subject);
    canvas.dataset.mode=compare.checked?'comparison':select.value;
    canvas.dataset.angle=yaw.toFixed(2);
    canvas.dataset.zoom=zoom.toFixed(2);
    request();
  }
  function zoomBy(multiplier){zoom=clamp(zoom*multiplier,.62,1.7);update();}
  const home=document.createComment('viewer position');
  lab.before(home);
  const modal=document.createElement('dialog');
  modal.className='tour-modal visitor-modal';
  modal.setAttribute('aria-label',document.querySelector('h1').textContent);
  document.body.append(modal);
  const fullscreen=lab.querySelector('[data-model="fullscreen"]');
  function full(){
    if(modal.open){modal.close();return;}
    modal.append(lab);
    modal.showModal();
    document.documentElement.classList.add('tour-open');
    fullscreen.textContent=ui.viewExit6;
    fullscreen.focus();
    request();
  }
  modal.addEventListener('close',()=>{
    home.after(lab);
    document.documentElement.classList.remove('tour-open');
    fullscreen.textContent=ui.viewFullscreen6;
    fullscreen.focus();
    request();
  });
  lab.addEventListener('click',event=>{
    const action=event.target.closest('[data-model]')?.dataset.model;
    if(action==='front') {yaw=0;pitch=0;}
    else if(action==='side') {yaw=Math.PI/2;pitch=0;}
    else if(action==='rear') {yaw=Math.PI;pitch=0;}
    else if(action==='reset') {yaw=.34;pitch=-.045;zoom=1;}
    else if(action==='in') zoomBy(1.18);
    else if(action==='out') zoomBy(1/1.18);
    else if(action==='fullscreen')full();
    else return;
    update();
  });
  canvas.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='ArrowLeft')yaw-=.18;
    if(event.key==='ArrowRight')yaw+=.18;
    if(event.key==='ArrowUp')pitch=clamp(pitch+.12,-.7,.7);
    if(event.key==='ArrowDown')pitch=clamp(pitch-.12,-.7,.7);
    if(event.key==='+')zoomBy(1.18);
    if(event.key==='-')zoomBy(1/1.18);
    if(event.key==='Home'){yaw=.34;pitch=-.045;zoom=1;}
    update();
  });
  const pointers=new Map();
  const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointers.size===2)return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    const old=pointers.get(event.pointerId);
    if(!old)return;
    const before=pointers.size===2?distance():0;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(before>0)zoomBy(distance()/before);
    else {yaw+=(event.clientX-old.x)*.012;pitch=clamp(pitch+(event.clientY-old.y)*.009,-.7,.7);update();}
  });
  canvas.addEventListener('lostpointercapture',event=>pointers.delete(event.pointerId));
  select.addEventListener('change',update);
  compare.addEventListener('change',update);
  lab.classList.add('enhanced');
  stage.hidden=tools.hidden=false;
  get('visitor-fallback').hidden=true;
  update();
})();
