'use strict';

const get = id => document.getElementById(id);
const doc = document.documentElement;
const settings = document.body.dataset;
const ui = JSON.parse(settings.ui);
const number = new Intl.NumberFormat(doc.lang);
const mount = '/coventry-alien/';
const languageKey = 'c26-language';
const languages = [...document.querySelectorAll('[data-language][hreflang]')];
const languageCodes = languages.map(anchor => anchor.dataset.language);
const direction = doc.dir;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function getPreference() {
  try { return localStorage.getItem(languageKey); } catch { return null; }
}
function savePreference(code) {
  try { localStorage.setItem(languageKey,code); } catch { /* Explicit links still work. */ }
}
function applyLanguagePreference() {
  const {pathname,hash,search} = location;
  if(settings.page === 'home' && settings.language === 'en' && pathname === mount && !search && !hash) {
    const preferred = getPreference();
    if(preferred !== 'en' && languageCodes.includes(preferred)) location.replace(mount + preferred + '/');
  }
}
function updateLanguageLinks() {
  const anchor = /^#(?:phase-\d{2}|C26-\d+|faq-\d+|about-the-creator)$/.test(location.hash) ? location.hash : '';
  for(const link of languages) link.hash = anchor;
}
languages.forEach(link => link.addEventListener('click', event => {
  if(!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) savePreference(link.dataset.language);
}));
addEventListener('hashchange',updateLanguageLinks);
updateLanguageLinks();
applyLanguagePreference();

const mobile = matchMedia('(max-width: 740px)');
const sidebar = get('section-nav');
const navToggle = get('nav-toggle');
function syncNav(){
  navToggle.hidden = !mobile.matches;
  sidebar.hidden = mobile.matches && navToggle.getAttribute('aria-expanded') !== 'true';
}
navToggle.addEventListener('click',() => {
  navToggle.setAttribute('aria-expanded',String(sidebar.hidden));
  syncNav();
});
sidebar.addEventListener('keydown', event => {
  if(event.key === 'Escape' && mobile.matches) {
    navToggle.setAttribute('aria-expanded','false');
    syncNav();
    navToggle.focus();
  }
});
mobile.addEventListener('change',syncNav);
syncNav();

const aliases = {
  fa:[['ilex','ایلکس'],['venn','ون'],['sorel','سورل']],
  ar:[['ilex','ايلكس'],['venn','فين'],['sorel','سوريل']],
  ru:[['ilex','илекс'],['venn','венн'],['sorel','сорель']]
};
function normalise(value) {
  return value.toLocaleLowerCase(doc.lang).normalize('NFKD')
    .replace(/\p{M}|ـ|[\u200c\u200d]/gu,'')
    .replace(/[يى]/g,'ی').replace(/ك/g,'ک')
    .replace(/[٠-٩۰-۹]/g,digit => String((digit.codePointAt(0) & 15)))
    .replace(/\bc[\s\p{Pd}]*26[\s\p{Pd}]+(\d{1,3})\b/gu,(_,id) => 'c26'+id.padStart(2,'0'))
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function queryTerms(value) {
  const lookup = new Map((aliases[settings.language] || []).map(([name,local]) => [name,normalise(local)]));
  return normalise(value).split(' ').filter(Boolean).map(term => lookup.get(term) || term);
}
const matches = (text,terms) => terms.every(term => text.includes(term));
const searchForm = get('site-search');
const searchPanel = get('search-panel');
const searchInput = get('site-query');
let indexRequest;
function loadIndex() {
  if(window.caseSearchIndex) return Promise.resolve(window.caseSearchIndex);
  indexRequest ??= new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = settings.searchIndex;
    script.onload = () => resolve(window.caseSearchIndex);
    script.onerror = () => { indexRequest = undefined; script.remove(); reject(new Error('Search index unavailable')); };
    document.head.append(script);
  });
  return indexRequest;
}
const stat = (label,count) => label + ' · ' + number.format(count);
searchForm.hidden = false;
searchInput.addEventListener('focus',() => loadIndex().catch(() => {}));
let searchRequest = 0;
searchForm.addEventListener('submit', async event => {
  event.preventDefault();
  const request = ++searchRequest;
  const terms = queryTerms(searchInput.value);
  const list = get('search-results');
  const count = get('search-count');
  list.replaceChildren();
  searchPanel.hidden = false;
  get('search-heading').focus();
  count.textContent = terms.length ? '' : ui.enterSearch;
  if(!terms.length) return;
  try {
    const index = await loadIndex();
    if(request !== searchRequest) return;
    const results = index.map(entry => {
      const title = normalise(entry.title);
      const summary = normalise(entry.text);
      return {entry,title,summary,all:title+' '+summary+' '+normalise(entry.keywords)};
    }).filter(result => matches(result.all,terms)).map(({entry,title,summary}) => ({
      entry, score:terms.reduce((sum,term) => sum + (title.includes(term) ? 5 : 0) + (summary.includes(term) ? 2 : 0),0)
    })).sort((left,right) => right.score-left.score);
    count.textContent = results.length ? stat(ui.results,results.length) : ui.noResults;
    list.replaceChildren(...results.map(({entry}) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const kind = document.createElement('span');
      const description = document.createElement('p');
      link.href = settings.base + entry.href;
      link.dir = 'auto';
      link.textContent = entry.title;
      kind.className = 'record-label';
      kind.textContent = entry.kind;
      const term = terms.find(part => normalise(entry.keywords).includes(part));
      const excerpt = !matches(normalise(entry.text),terms) && term
        ? entry.keywords.split(/(?<=[.!؟?])\s+/u).find(sentence => normalise(sentence).includes(term))
        : '';
      description.textContent = excerpt && excerpt.length < 285 ? excerpt.trim() : entry.text;
      item.append(kind,link,description);
      return item;
    }));
  } catch {
    if(request === searchRequest) count.textContent = ui.searchUnavailable;
  }
});
function closeSearch(){
  searchRequest++;
  searchPanel.hidden = true;
  searchInput.focus();
}
get('close-search').addEventListener('click',closeSearch);
searchPanel.addEventListener('keydown',event => { if(event.key === 'Escape') closeSearch(); });
get('search-results').addEventListener('click',event => {
  if(event.target.closest('a')) searchPanel.hidden = true;
});

function targetRecord(rows) {
  return rows.find(row => '#' + row.id === location.hash);
}
function reveal(element){
  requestAnimationFrame(() => element.scrollIntoView());
}
const phaseList = get('phase-list');
if(phaseList){
  const rows = Array.from(phaseList.children);
  const period = get('period');
  const expand = get('expand-phases');
  const visible = () => rows.filter(row => !row.hidden);
  const update = () => {
    expand.textContent = visible().every(row => row.firstElementChild.open) ? ui.collapsePhases : ui.expandPhases;
  };
  function filter(){
    rows.forEach(row => { row.hidden = Boolean(period.value) && row.dataset.period !== period.value; });
    get('phase-count').textContent = stat(ui.phasesShown,visible().length);
    update();
  }
  function revealPhase(){
    const row = targetRecord(rows);
    if(!row) return;
    if(row.hidden){ period.value = ''; filter(); }
    row.firstElementChild.open = true;
    reveal(row);
  }
  get('timeline-controls').hidden = false;
  period.addEventListener('change',filter);
  expand.addEventListener('click',() => {
    const opening = visible().some(row => !row.firstElementChild.open);
    visible().forEach(row => { row.firstElementChild.open = opening; });
    update();
  });
  phaseList.addEventListener('toggle',update,true);
  addEventListener('hashchange',revealPhase);
  filter();
  revealPhase();
}
function revealQuestion(){
  if(!/^#faq-\d+$/.test(location.hash)) return;
  const question = get(location.hash.slice(1));
  if(question?.matches('.faq details')) { question.open = true; reveal(question); }
}
addEventListener('hashchange',revealQuestion);
revealQuestion();

const grid = get('archive-grid');
if(grid){
  const records = Array.from(grid.children).sort((a,b) => Number(a.dataset.phase)-Number(b.dataset.phase));
  const recordText = new Map(records.map(row => [row,normalise(row.id + ' ' + row.textContent + ' ' + row.querySelector('img').alt)]));
  const query = get('photo-query');
  const category = get('category');
  const order = get('photo-order');
  const lightbox = get('lightbox');
  const stage = get('image-stage');
  const zoom = get('zoom');
  const image = new Image();
  image.alt = '';
  let shortlist = [];
  let active = 0;
  let trigger;
  let scale = 1;
  let startTouch;
  let swipe;
  let previousOrder;

  function filter(){
    const terms = queryTerms(query.value);
    const chronological = order.value === 'asc' ? records : [...records].reverse();
    shortlist = chronological.filter(row => (!category.value || row.dataset.category === category.value) && matches(recordText.get(row),terms));
    const included = new Set(shortlist);
    chronological.forEach(row => { row.hidden = !included.has(row); });
    if(previousOrder !== order.value) chronological.forEach(row => grid.append(row));
    previousOrder = order.value;
    get('photo-count').textContent = stat(ui.photosShown,shortlist.length);
    get('photo-empty').hidden = shortlist.length !== 0;
  }
  function setZoom(level,point){
    const oldScale = scale;
    const originX = stage.scrollLeft + (point?.x ?? stage.clientWidth/2);
    const originY = stage.scrollTop + (point?.y ?? stage.clientHeight/2);
    scale = Math.min(4,Math.max(1,level));
    const zoomed = scale > 1.02;
    stage.classList.toggle('zoomed',zoomed);
    zoom.setAttribute('aria-pressed',String(zoomed));
    zoom.textContent = zoomed ? ui.zoomOut : ui.zoomIn;
    if(!zoomed){ image.style.removeProperty('width'); stage.scrollTo(0,0); return; }
    const ratio = image.naturalWidth && image.naturalHeight ? image.naturalWidth/image.naturalHeight : 0.75;
    const fitWidth = Math.min(stage.clientWidth-16,(stage.clientHeight-16) * ratio);
    image.style.width = Math.round(fitWidth * scale) + 'px';
    stage.scrollTo(originX * scale / oldScale - (point?.x ?? stage.clientWidth/2),originY * scale / oldScale - (point?.y ?? stage.clientHeight/2));
  }
  function showPhoto(index,animate=false){
    if(!shortlist.length) return;
    active = (index+shortlist.length)%shortlist.length;
    const record = shortlist[active];
    const full = record.querySelector('.enlarge').href;
    const archiveId = document.createElement('bdi');
    archiveId.dir = 'ltr';
    archiveId.textContent = record.id;
    get('lightbox-title').replaceChildren(archiveId,' · '+record.querySelector('h2').textContent);
    image.alt = record.querySelector('img').alt;
    if(!image.isConnected) stage.append(image);
    image.src = full;
    get('full-link').href = full;
    get('photo-position').textContent = number.format(active+1)+' '+ui.of+' '+number.format(shortlist.length);
    for(const control of ['previous-photo','next-photo']) get(control).disabled = shortlist.length < 2;
    setZoom(1);
    if(animate && !reducedMotion.matches && image.animate) image.animate([{opacity:.45},{opacity:1}],{duration:145});
  }
  function revealPhoto(){
    const record = targetRecord(records);
    if(!record) return;
    if(record.hidden){ query.value = category.value = ''; filter(); }
    reveal(record);
  }
  get('archive-controls').hidden = false;
  query.addEventListener('input',filter);
  category.addEventListener('change',filter);
  order.addEventListener('change',filter);
  get('clear-archive').addEventListener('click',() => {
    query.value = category.value = '';
    order.value = 'asc';
    filter();
    query.focus();
  });
  grid.addEventListener('click',event => {
    const anchor = event.target.closest('.enlarge');
    if(!anchor || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !lightbox.showModal) return;
    const index = shortlist.indexOf(anchor.closest('.archive-item'));
    if(index < 0) return;
    event.preventDefault();
    trigger = anchor;
    showPhoto(index);
    lightbox.showModal();
  });
  get('close-view').addEventListener('click',() => lightbox.close());
  get('previous-photo').addEventListener('click',() => showPhoto(active-1,true));
  get('next-photo').addEventListener('click',() => showPhoto(active+1,true));
  zoom.addEventListener('click',() => setZoom(scale > 1.02 ? 1 : 2.6));
  lightbox.addEventListener('close',() => trigger?.focus());
  lightbox.addEventListener('keydown',event => {
    if(event.altKey || event.ctrlKey || event.metaKey || (event.target === stage && scale > 1.02)) return;
    const step = {ArrowLeft:-1,ArrowRight:1}[event.key];
    if(step && shortlist.length > 1){
      event.preventDefault();
      showPhoto(active+step*(direction === 'rtl' ? -1 : 1),true);
    }
  });
  const distance = touches => Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);
  stage.addEventListener('touchstart',event => {
    if(event.touches.length === 2) {
      const box = stage.getBoundingClientRect();
      const [first,second] = event.touches;
      startTouch = {dist:distance(event.touches),scale,point:{x:(first.clientX+second.clientX)/2-box.left,y:(first.clientY+second.clientY)/2-box.top}};
      swipe = null;
    } else if(event.touches.length === 1 && scale <= 1.02) swipe = {x:event.touches[0].clientX,y:event.touches[0].clientY};
  },{passive:true});
  stage.addEventListener('touchmove',event => {
    if(startTouch && startTouch.dist > 0 && event.touches.length === 2) {
      if(event.cancelable) event.preventDefault();
      setZoom(startTouch.scale*distance(event.touches)/startTouch.dist,startTouch.point);
    }
  },{passive:false});
  stage.addEventListener('touchend',event => {
    if(swipe && !startTouch && event.touches.length === 0 && shortlist.length > 1){
      const dx = event.changedTouches[0].clientX-swipe.x;
      const dy = event.changedTouches[0].clientY-swipe.y;
      if(Math.abs(dx)>60 && Math.abs(dx)>1.6*Math.abs(dy)) showPhoto(active-Math.sign(dx)*(direction === 'rtl' ? -1 : 1),true);
    }
    startTouch = swipe = null;
  },{passive:true});
  stage.addEventListener('touchcancel',() => { startTouch = swipe = null; });
  addEventListener('resize',() => { if(lightbox.open && scale > 1.02) setZoom(scale); });
  addEventListener('hashchange',revealPhoto);
  filter();
  revealPhoto();
}
