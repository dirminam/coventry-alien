'use strict';
const visitorLab=document.getElementById('visitor-lab');
if(visitorLab){
  const load=()=>import('./visitor-lab.js').catch(()=>{ /* The static dossier remains available. */ });
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      observer.disconnect();
      void load();
    },{rootMargin:'200px'});
    observer.observe(visitorLab);
  }else void load();
}
