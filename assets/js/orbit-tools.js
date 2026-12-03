'use strict';
(() => {
 const get=id=>document.getElementById(id);
 const ui=JSON.parse(document.body.dataset.ui);
 const normalise=value=>value.toLocaleLowerCase(document.documentElement.lang).normalize('NFKD')
   .replace(/[\p{M}\u200c\u200d]/gu,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const stage=get('stage-position');
 if(stage){
  const cards=[...document.querySelectorAll('[data-stage]')];
  const label=new Intl.NumberFormat(document.documentElement.lang);
  const update=()=>{
   cards.forEach(card=>{card.hidden=card.dataset.stage!==stage.value;});
   get('stage-number').textContent=label.format(stage.value)+' / '+label.format(cards.length);
   stage.setAttribute('aria-valuetext',cards[Number(stage.value)-1].querySelector('h2').textContent);
  };
  stage.addEventListener('input',update);
  get('stage-control').hidden=false;
  update();
 }
 const assistant=get('assistant-form');
 if(assistant){
  const topics=[...document.querySelectorAll('[data-topic]')];
  const index=topics.map(card=>{
   const title=normalise(card.querySelector('summary').textContent);
   const url=card.querySelector('a').getAttribute('href').split('/').pop().replace('.html','');
   return {card,title,aliases:normalise(url),body:normalise(card.querySelector('p').textContent)};
  });
  assistant.hidden=false;
  assistant.addEventListener('submit',event=>{
   event.preventDefault();
   const input=normalise(get('assistant-query').value);
   const terms=input.split(' ').filter(term=>term.length>2 && !['the','and','what','how','who','about','project'].includes(term));
   const best=index.map(entry=>{
    const points=terms.reduce((score,term)=>score+(entry.title.includes(term)||entry.aliases.includes(term)?4:entry.body.includes(term)?1:0),0);
    return {...entry,points:points+(input&&entry.title.includes(input)?10:0)};
   }).sort((a,b)=>b.points-a.points)[0];
   const result=get('assistant-status');
   if(!best?.points){result.textContent=ui.unknownAnswer;return;}
   result.replaceChildren(...[...best.card.querySelectorAll('p')].map(node=>node.cloneNode(true)));
  });
 }
 const selector=get('scan-select');
 if(selector){
  const cards=[...document.querySelectorAll('[data-scan]')];
  const sliders=['brightness','contrast','imageScale'].map(key=>get('scan-'+key));
  function update(){
   cards.forEach(card=>{
    card.hidden=card.dataset.scan!==selector.value;
    if(!card.hidden){
     const [light,contrast,scale]=sliders.map(slider=>Number(slider.value)/100);
     const image=card.querySelector('img');
     image.style.filter='brightness('+light+') contrast('+contrast+')';
     image.style.transform='scale('+scale+')';
    }
   });
  }
  function reveal(){
   const card=cards.find(item=>'#'+item.id===location.hash);
   if(card)selector.value=card.dataset.scan;
   update();
  }
  selector.addEventListener('change',update);
  sliders.forEach(slider=>slider.addEventListener('input',update));
  get('scan-reset').addEventListener('click',()=>{sliders.forEach(slider=>slider.value=100);update();});
  addEventListener('hashchange',reveal);
  get('scanner-tools').hidden=false;
  reveal();
 }
 const puzzle=get('file-puzzle');
 if(puzzle){
  puzzle.hidden=false;
  puzzle.addEventListener('submit',event=>{
   event.preventDefault();
   const answer=normalise(get('file-answer').value).replace(/\s+/g,'').replace(/[٠-٩۰-۹]/g,d=>String(d.codePointAt(0)&15));
   const correct=answer==='c2613';
   get('file-status').textContent=correct?ui.signalCorrect:ui.signalTry;
   if(correct)get('file-solution').open=true;
  });
 }
 if(get('map-records')){
  const links=[...document.querySelectorAll('[data-point]')];
  const update=()=>{
   const elected=links.find(link=>link.hash===location.hash)||links[0];
   links.forEach(link=>{
    const current=link===elected;
    if(current)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
    document.getElementById(link.hash.slice(1)).hidden=!current;
   });
  };
  addEventListener('hashchange',update);
  update();
 }
})();
