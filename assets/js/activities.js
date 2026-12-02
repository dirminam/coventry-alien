'use strict';

(() => {
  const get = id => document.getElementById(id);
  const ui = JSON.parse(document.body.dataset.ui);
  const lab = get('lab-controls');
  if(lab){
    const select = get('lab-system');
    const level = get('lab-level');
    const cards = [...document.querySelectorAll('[data-lab]')];
    function display(){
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
  encoder.hidden=false;
  input.addEventListener('input',()=>{
    const encoded = [...input.value.normalize('NFC').toLocaleUpperCase(language)].map(letter =>
      lookup.get(letter)?.cloneNode(true) || document.createTextNode(letter));
    output.replaceChildren(...encoded);
  });
})();
