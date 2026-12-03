'use strict';

(() => {
  const get = id => document.getElementById(id);
  const ui = JSON.parse(document.body.dataset.ui);
  const lab = get('lab-controls');
  if(lab){
    const select = get('lab-system');
    const level = get('lab-level');
    const cards = [...document.querySelectorAll('[data-lab]')];
    const ratio=new Intl.NumberFormat(document.documentElement.lang,{style:'percent'});
    function display(){
      get('lab-percent').textContent=ratio.format(Number(level.value)/100);
      cards.forEach(card => {
        card.hidden = card.dataset.lab !== select.value;
        card.style.setProperty('--intensity',Number(level.value)/100);
      });
    }
    function reveal(){
      const card = cards.find(item=>'#'+item.id===location.hash);
      if(card) select.value=card.dataset.lab;
      display();
    }
    select.addEventListener('change',display);
    level.addEventListener('input',display);
    addEventListener('hashchange',reveal);
    lab.hidden=false;
    reveal();
  }
  const quiz = get('signal-quiz');
  if(!quiz) return;
  const language = document.documentElement.lang;
  const lookup = new Map([...document.querySelectorAll('[data-letter]')].map(item=>[item.dataset.letter,item.querySelector('.glyph')]));
  const firstWord = get('signal-plaintext').textContent.trim().split(/\s+/u)[0];
  const normalize = text => text.trim().toLocaleLowerCase(language).normalize('NFKD')
    .replace(/[\p{M}\p{P}\u200c\u200d]/gu,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک');
  quiz.hidden=false;
  quiz.addEventListener('submit',event=>{
    event.preventDefault();
    const correct = normalize(get('signal-answer').value)===normalize(firstWord);
    get('signal-status').textContent = correct ? ui.signalCorrect : ui.signalTry;
    if(correct) get('signal-solution').open=true;
  });
  const encoder = get('signal-encoder');
  const input = get('signal-input');
  const output = get('signal-output');
  const ids=new Map([...document.querySelectorAll('[data-letter]')].map(item=>[item.dataset.letter,item.querySelector('small').textContent.trim()]));
  const inverse=new Map([...ids].map(([letter,code])=>[code,letter]));
  const codes=get('signal-codes');
  const plain=get('signal-decoded');
  const idOutput=get('signal-ids');
  function decode(){
    plain.textContent=codes.value.trim().toUpperCase().split(/\s+/).filter(Boolean).map(code=>code==='/'?' ':inverse.get(code)||code).join('');
  }
  codes.addEventListener('input',decode);
  document.querySelector('.signal-key').addEventListener('click',event=>{
    const symbol=event.target.closest('[data-insert]');
    if(!symbol)return;
    const next=[codes.value.trim(),symbol.dataset.insert].filter(Boolean).join(' ');
    if(next.length<=codes.maxLength){codes.value=next;decode();}
  });
  encoder.hidden=false;
  function encode(){
    const letters=[...input.value.normalize('NFC').toLocaleUpperCase(language)];
    const encoded = letters.map(letter =>
      lookup.get(letter)?.cloneNode(true) || document.createTextNode(letter));
    output.replaceChildren(...encoded);
    idOutput.textContent=letters.filter(letter=>!/[\p{M}\u200c\u200d]/u.test(letter)).map(letter=>ids.get(letter)||(/\s/u.test(letter)?'/':letter)).join(' ');
  }
  input.addEventListener('input',encode);
  get('signal-copy').addEventListener('click',async()=>{
    if(!idOutput.textContent)return;
    try{await navigator.clipboard.writeText(idOutput.textContent);get('signal-copy-status').textContent=ui.symbolsCopied;}
    catch{get('signal-copy-status').textContent=ui.symbolsCopyFailed;}
  });
  get('signal-reset').addEventListener('click',()=>{
    codes.value=input.value='';
    get('signal-copy-status').textContent='';
    encode();decode();input.focus();
  });
})();
