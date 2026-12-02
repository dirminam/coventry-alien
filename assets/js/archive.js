'use strict';

const lookup = id => document.getElementById(id);
const words = value => value.toLocaleLowerCase('en-GB').match(/[\p{L}\p{N}]+/gu) || [];
const matches = (value, terms) => {
  const normalized = words(value).join(' ');
  return terms.every(term => normalized.includes(term));
};

const mobile = window.matchMedia('(max-width: 740px)');
const sidebar = lookup('section-nav');
const navToggle = lookup('nav-toggle');
function syncNav() {
  navToggle.hidden = !mobile.matches;
  sidebar.hidden = mobile.matches && navToggle.getAttribute('aria-expanded') !== 'true';
}
navToggle.addEventListener('click', () => {
  navToggle.setAttribute('aria-expanded', String(sidebar.hidden));
  syncNav();
});
mobile.addEventListener('change', syncNav);
syncNav();

const searchForm = lookup('site-search');
const searchPanel = lookup('search-panel');
const searchInput = lookup('site-query');
if (window.caseSearchIndex) {
  searchForm.hidden = false;
  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    const terms = words(searchInput.value);
    const results = terms.length ? window.caseSearchIndex
      .map(entry => ({entry, score: terms.filter(term => matches(entry.title, [term])).length}))
      .filter(({entry}) => matches(entry.title + ' ' + entry.text + ' ' + entry.keywords, terms))
      .sort((left, right) => right.score - left.score) : [];
    const list = lookup('search-results');
    list.replaceChildren(...results.map(({entry}) => {
      const item = document.createElement('li');
      const anchor = document.createElement('a');
      const description = document.createElement('small');
      anchor.href = document.body.dataset.base + entry.href;
      anchor.textContent = entry.title;
      description.textContent = entry.text;
      item.append(anchor, description);
      return item;
    }));
    lookup('search-count').textContent = results.length
      ? results.length + (results.length === 1 ? ' result' : ' results')
      : terms.length ? 'No matching records.' : 'Enter a word or an archive identifier to search.';
    searchPanel.hidden = false;
    lookup('search-heading').focus();
  });
  lookup('close-search').addEventListener('click', () => {
    searchPanel.hidden = true;
    searchInput.focus();
  });
  lookup('search-results').addEventListener('click', event => {
    if (event.target.closest('a')) searchPanel.hidden = true;
  });
}

const phaseList = lookup('phase-list');
if (phaseList) {
  const phaseRows = Array.from(phaseList.children);
  const period = lookup('period');
  const expand = lookup('expand-phases');
  const visible = () => phaseRows.filter(row => !row.hidden);
  const updateButton = () => {
    expand.textContent = visible().every(row => row.firstElementChild.open)
      ? 'Collapse visible phases' : 'Expand visible phases';
  };
  function filter() {
    phaseRows.forEach(row => { row.hidden = Boolean(period.value) && row.dataset.period !== period.value; });
    lookup('phase-count').textContent = visible().length + ' phases shown';
    updateButton();
  }
  function revealPhase() {
    const row = phaseRows.find(item => '#' + item.id === location.hash);
    if (!row) return;
    if (row.hidden) {
      period.value = '';
      filter();
    }
    row.firstElementChild.open = true;
    requestAnimationFrame(() => row.scrollIntoView());
  }
  lookup('timeline-controls').hidden = false;
  period.addEventListener('change', filter);
  expand.addEventListener('click', () => {
    const opening = visible().some(row => !row.firstElementChild.open);
    visible().forEach(row => { row.firstElementChild.open = opening; });
    updateButton();
  });
  phaseList.addEventListener('toggle', updateButton, true);
  window.addEventListener('hashchange', revealPhase);
  filter();
  revealPhase();
}

const grid = lookup('archive-grid');
if (grid) {
  const records = Array.from(grid.children);
  const query = lookup('photo-query');
  const category = lookup('category');
  const ordering = lookup('photo-order');
  const lightbox = lookup('lightbox');
  const stage = lookup('image-stage');
  const zoom = lookup('zoom');
  let shortlist = [];
  let active = 0;
  let trigger;

  function applyFilters() {
    const terms = words(query.value);
    const chronological = ordering.value === 'asc' ? records : [...records].reverse();
    shortlist = chronological.filter(record =>
      (!category.value || record.dataset.category === category.value) && matches(record.id + ' ' + record.textContent + ' ' + record.querySelector('img').alt, terms));
    const included = new Set(shortlist);
    chronological.forEach(record => {
      record.hidden = !included.has(record);
      grid.append(record);
    });
    lookup('photo-count').textContent = shortlist.length === 1 ? '1 photograph shown' : shortlist.length + ' photographs shown';
  }

  function setZoom(on) {
    stage.classList.toggle('zoomed', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? 'Zoom out' : 'Zoom in';
    stage.scrollTo(0, 0);
  }
  function showPhoto(index) {
    active = (index + shortlist.length) % shortlist.length;
    const record = shortlist[active];
    const full = record.querySelector('.enlarge').href;
    const image = new Image();
    image.src = full;
    image.alt = record.querySelector('img').alt;
    stage.replaceChildren(image);
    lookup('lightbox-title').textContent = record.id + ' · ' + record.querySelector('h2').textContent;
    lookup('full-link').href = full;
    lookup('photo-position').textContent = (active + 1) + ' of ' + shortlist.length;
    lookup('previous-photo').disabled = shortlist.length < 2;
    lookup('next-photo').disabled = shortlist.length < 2;
    setZoom(false);
  }
  function revealRecord() {
    const record = records.find(item => '#' + item.id === location.hash);
    if (!record) return;
    if (record.hidden) {
      query.value = '';
      category.value = '';
      applyFilters();
    }
    requestAnimationFrame(() => record.scrollIntoView());
  }
  lookup('archive-controls').hidden = false;
  query.addEventListener('input', applyFilters);
  category.addEventListener('change', applyFilters);
  ordering.addEventListener('change', applyFilters);
  lookup('clear-archive').addEventListener('click', () => {
    query.value = category.value = '';
    ordering.value = 'asc';
    applyFilters();
    query.focus();
  });
  grid.addEventListener('click', event => {
    const anchor = event.target.closest('.enlarge');
    if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !lightbox.showModal) return;
    event.preventDefault();
    trigger = anchor;
    showPhoto(shortlist.indexOf(anchor.closest('.archive-item')));
    lightbox.showModal();
  });
  lookup('close-view').addEventListener('click', () => lightbox.close());
  lookup('previous-photo').addEventListener('click', () => showPhoto(active - 1));
  lookup('next-photo').addEventListener('click', () => showPhoto(active + 1));
  zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
  lightbox.addEventListener('close', () => trigger?.focus());
  lightbox.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target === stage && stage.classList.contains('zoomed')) return;
    const step = {ArrowLeft:-1, ArrowRight:1}[event.key];
    if (step && shortlist.length > 1) {
      event.preventDefault();
      showPhoto(active + step);
    }
  });
  window.addEventListener('hashchange', revealRecord);
  applyFilters();
  revealRecord();
}
