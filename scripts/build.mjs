import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFileSync(path.join(root, name), 'utf8').trim();
const write = (name, data) => {
  const file = path.join(root, name);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, data + '\n');
};
const slug = string => string.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escape = string => String(string).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
const rows = file => read('content/' + file).split(/\r?\n/).map(row => row.split('|'));
const pad = number => String(number).padStart(2, '0');
const title = 'The Coventry College Alien Mystery';
const publicBase = 'https://dirminam.github.io/coventry-alien/';
const entries = [
  ['Home','The case at a glance',[1,13,17]], ['The Discovery','How a familiar street became the setting for an unfamiliar event.',[1,3]],
  ['The Arrival','The approach, the rooftop transfer and the first disappearance.',[2,3]], ['The Three Visitors','Field roles and the work of Ilex, Venn and Sorel.',[15,16]],
  ['Extraterrestrial Biology','Fictional anatomy, communication and one anonymous scan.',[12]], ['Extraterrestrial Technology','Instruments, propulsion, field power and the printer trial.',[6,19]],
  ['Optical Cloaking Technology','Three states of the cloak and the problem of reading reflected light.',[8,13]], ['Investigation Timeline','Twenty reconstructed phases from first approach to unanswered questions.',[]],
  ['College Research Activities','Fieldwork across the grounds, library, corridors and façade.',[4,7,10,11,14,20]], ['Human Behaviour and Culture','The crew read everyday habits and shared spaces.',[5,9,18]],
  ['The Mysterious Cargo','A suspended container and two readings of its role.',[13,15]], ['The Secret Message','A transcription and analysis of the collaboration poster.',[17,19]],
  ['Photographic Archive','Browse and enlarge all 21 AI-edited photographs.',[]], ['The Departure','The return to the roof and the final cloak.',[21,2]],
  ['Theories and Unanswered Questions','Three explanations for why the visitors chose the college.',[16,17]], ['Frequently Asked Questions','Answers about the story, photographs and site.',[]],
  ['Research Notes','A reading method for separating observations and interpretations.',[3,8,13]], ['About Project C-26','The project’s educational purpose, independence and photographic provenance.',[1]]
].map(([name,description,photos], i) => ({name,description,photos, file:i ? 'pages/' + slug(name) + '.html' : 'index.html'}));
const byName = Object.fromEntries(entries.map(entry => [entry.name,entry]));
const photos = rows('photos.tsv').map(([source,phase,file,name,location,category,alt,caption,report,before,beforeAlt], i) =>
  ({source:Number(source),phase:Number(phase),file,name,location,category,alt,caption,report,before,beforeAlt,
    id:'C26-' + pad(i+1), wide:['wide-rooftop-boarding-composite','visitor-led-classroom-briefing'].includes(file)}));
const phases = rows('phases.tsv').map(([name,time,period,related,report],i) => ({name,time,period,related,report,id:i+1}));
const articles = Object.fromEntries(read('content/articles.txt').split(/^# /m).filter(Boolean).map(section => {
  const [heading,...lines] = section.trim().split(/\r?\n/);
  return [heading,lines.map(line => {
    if(line.startsWith('## ')) return '<h2>' + escape(line.slice(3)) + '</h2>';
    if(line.startsWith('<blockquote>')) return line;
    return '<p>' + line + '</p>';
  }).join('\n')];
}));
const related = {
  'The Discovery':['The Arrival','Research Notes','Photographic Archive'], 'The Arrival':['The Three Visitors','Optical Cloaking Technology','The Departure'],
  'The Three Visitors':['Extraterrestrial Biology','College Research Activities','The Secret Message'], 'Extraterrestrial Biology':['The Three Visitors','Human Behaviour and Culture','Research Notes'],
  'Extraterrestrial Technology':['Optical Cloaking Technology','The Mysterious Cargo','The Secret Message'], 'Optical Cloaking Technology':['The Arrival','The Mysterious Cargo','The Departure'],
  'Investigation Timeline':['The Arrival','Photographic Archive','The Departure'], 'College Research Activities':['The Three Visitors','Human Behaviour and Culture','Extraterrestrial Technology'],
  'Human Behaviour and Culture':['College Research Activities','The Secret Message','Theories and Unanswered Questions'], 'The Mysterious Cargo':['Optical Cloaking Technology','Extraterrestrial Technology','The Departure'],
  'The Secret Message':['The Three Visitors','Extraterrestrial Technology','Theories and Unanswered Questions'], 'Photographic Archive':['Investigation Timeline','Research Notes','About Project C-26'],
  'The Departure':['The Arrival','Optical Cloaking Technology','Theories and Unanswered Questions'], 'Theories and Unanswered Questions':['The Mysterious Cargo','The Secret Message','Research Notes'],
  'Frequently Asked Questions':['About Project C-26','Photographic Archive','Research Notes'], 'Research Notes':['The Discovery','Photographic Archive','About Project C-26'],
  'About Project C-26':['Research Notes','Frequently Asked Questions','Photographic Archive']
};
const groups = [
  ['The Case',['Home','The Discovery','The Arrival','The Three Visitors','Investigation Timeline','The Departure']],
  ['Field Studies',['Extraterrestrial Biology','Extraterrestrial Technology','Optical Cloaking Technology','College Research Activities','Human Behaviour and Culture']],
  ['Evidence',['The Mysterious Cargo','The Secret Message','Photographic Archive','Theories and Unanswered Questions']],
  ['Project',['Frequently Asked Questions','Research Notes','About Project C-26']]
];
const faq = [
  ['Did this happen at Coventry College?','The story is fictional. The college is a real location used as a setting for independent educational fiction. The college has no affiliation with the site.'],
  ['Who are the three visitors?','Ilex studies field environments and comparative biology, Venn studies language and teaching, and Sorel manages instruments and flight. They are all fictional.'],
  ['Why does a rooftop frame show more than three silhouettes?','An alternate wide composite contains six visible silhouettes. It is retained for visual analysis. The main account uses the image with three figures and follows the same trio from arrival to departure.'],
  ['Are the photographs authentic records of the visit?','The archive contains AI-edited photographs. Each entry separates visible scene details from the fictional observation report. Archive identifiers and phase times were assigned by the project.'],
  ['Can I compare a photo with its original?','The supplied folder contains no corresponding unedited sources. The archive supports enlargement and zoom of reviewed copies at the supplied image dimensions.'],
  ['How much of the technology is based on science?','The optics article identifies established principles of visible light and reflection. The vehicle, its propulsion, its all-hull cloak and the visitors’ fictional instruments are invented.'],
  ['What is the purpose of the poster?','Within the story it invites communication, knowledge exchange, joint research and a safer planet. Project C-26 contains no real sign-up or contact mechanism for the programme.'],
  ['How does this site use visitor data?','The site has no accounts, tracking scripts or collection forms. Searches and archive filters run within the visitor’s browser.']
];
const imagePath = (photo, prefix, full = false) => prefix + 'assets/images/' + (full ? 'full/' : '') + photo.file + '.webp';
const link = (name,prefix) => '<a href="' + prefix + byName[name].file + '">' + escape(name) + '</a>';
function photoImage(photo, prefix, eager=false){
  const [width,height] = photo.wide ? [1448,1086] : [1086,1448];
  return '<img src="' + imagePath(photo,prefix) + '" width="' + width + '" height="' + height + '" alt="' + escape(photo.alt) + '" ' +
    (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
}
function figure(number,prefix,eager=false){
  const photo = photos[number-1];
  return '<figure class="doc-photo"><a href="' + prefix + 'pages/photographic-archive.html#' + photo.id + '">' + photoImage(photo,prefix,eager) +
    '</a><figcaption><span>' + photo.id + ' · AI-edited photograph</span><br>' + escape(photo.caption) + '</figcaption></figure>';
}
function comparison(photo,prefix){
  if (!photo.before) return '';
  if (!/^[a-z0-9-]+$/.test(photo.before) || !photo.beforeAlt) throw new Error('Incomplete comparison: ' + photo.file);
  const original = prefix + 'assets/images/comparisons/' + photo.before + '.webp';
  return '<details><summary>Compare before and after editing</summary><div class="comparison">' +
    '<figure><a href="' + original + '"><img src="' + original + '" loading="lazy" alt="' + escape(photo.beforeAlt) + '"></a><figcaption>Before AI editing · reviewed publication copy</figcaption></figure>' +
    '<figure><a href="' + imagePath(photo,prefix,true) + '">' + photoImage(photo,prefix) + '</a><figcaption>After AI editing · reviewed publication copy</figcaption></figure>' +
    '</div></details>';
}
function archive(prefix){
  return '<p>All 21 records are AI-edited photographs used for fictional analysis. Open an image for the full-resolution view. The wide rooftop image is an alternate illustration. No corresponding unedited originals were supplied.</p>' +
  '<div class="tools" id="archive-controls" hidden><label>Search photographs<input type="search" id="photo-query" placeholder="Name, location or detail"></label><label>Category<select id="category"><option value="">All categories</option>' +
  [...new Set(photos.map(photo => photo.category))].sort().map(name => '<option>' + name + '</option>').join('') +
  '</select></label><label>Chronological order<select id="photo-order"><option value="asc">Earliest first</option><option value="desc">Latest first</option></select></label><button type="button" id="clear-archive">Reset</button></div>' +
  '<p id="photo-count" class="result-count" role="status"></p><div class="archive-grid" id="archive-grid">' + photos.map(photo => {
    const phase = phases[photo.phase-1];
    return '<article id="' + photo.id + '" class="archive-item" data-category="' + photo.category + '" data-phase="' + photo.phase + '"><a class="enlarge" href="' + imagePath(photo,prefix,true) + '" aria-label="Enlarge ' + escape(photo.name) + '">' + photoImage(photo,prefix) +
      '</a><p class="record-label">' + photo.id + ' · ' + photo.category + ' · AI-edited</p><h2>' + escape(photo.name) + '</h2><p class="location"><a href="investigation-timeline.html#phase-' + pad(phase.id) + '">Phase ' + pad(phase.id) + ' · ' + escape(phase.name) + '</a><br>' + escape(photo.location) + '</p><p>' +
      escape(photo.caption) + '</p><details><summary>Fictional observation report</summary><p>' + escape(photo.report) + '</p></details>' + comparison(photo,prefix) + '</article>';
  }).join('\n') + '</div><dialog id="lightbox" aria-labelledby="lightbox-title"><div class="light-tools"><strong id="lightbox-title"></strong><button type="button" id="close-view" autofocus>Close</button></div><div class="image-stage" id="image-stage" tabindex="0" aria-label="Image viewing area"></div><div class="light-tools"><button type="button" id="previous-photo">Previous</button><button type="button" id="next-photo">Next</button><button type="button" id="zoom" aria-pressed="false">Zoom in</button><a id="full-link" target="_blank" rel="noopener">Open full file (new tab)</a><span id="photo-position" role="status"></span></div></dialog>';
}
function timeline(prefix){
  return '<p>The phase times are fictional local times on 2 December 2026. The labels describe the story sequence. Each phase links to its article and available photographs.</p>' +
  '<div class="tools" id="timeline-controls" hidden><label>Period<select id="period"><option value="">Whole day</option><option>Morning</option><option>Midday</option><option>Afternoon</option></select></label><button type="button" id="expand-phases">Expand visible phases</button><span id="phase-count" role="status"></span></div><ol class="phase-list" id="phase-list">' +
  phases.map(phase => '<li data-period="' + phase.period + '" id="phase-' + pad(phase.id) + '"><details><summary><span class="phase-time">' + phase.time + '</span> <span class="phase-heading">' + pad(phase.id) + ' · ' + escape(phase.name) + '</span></summary><p>' +
    escape(phase.report) + '</p><p>' + link(phase.related,prefix) + '</p><ul class="phase-photos">' + photos.filter(photo => photo.phase === phase.id).map(photo =>
      '<li><a href="photographic-archive.html#' + photo.id + '">' + photoImage(photo,prefix) + '<span>' + photo.id + ' · ' + escape(photo.name) + '</span></a></li>').join('') + '</ul></details></li>').join('\n') + '</ol>';
}
function home(prefix){
  return '<div class="home-intro"><p class="standfirst">It began with a dark shape above a rain-soaked roof. By afternoon, the three visitors were studying books, taking turns in a classroom and drafting a proposal for human collaboration.</p>' + figure(1,prefix,true) +
    '<div class="home-brief"><p>This illustrated case file reconstructs their fictional visit to Coventry College on a winter Wednesday. Follow the day from the rooftop to the library and back, then decide what might have brought a team of researchers to Coventry.</p><table class="case-table"><caption>Case information</caption><tbody>' +
    [['Reference','Project C-26'],['Story date','Wednesday, 2 December 2026'],['Setting','Coventry College, Coventry, England, UK'],['Expedition','Ilex, Venn and Sorel'],['Archive','21 AI-edited photographs'],['Status','Fictional reconstruction']].map(([key,value]) =>
    '<tr><th scope="row">' + key + '</th><td>' + value + '</td></tr>').join('') + '</tbody></table><p class="start-links">' + link('Investigation Timeline',prefix) + ' <span aria-hidden="true">·</span> ' +
    link('Photographic Archive',prefix) + '</p></div></div>' +
    '<section><h2>The investigation at a glance</h2><ol class="overview"><li><strong>Morning.</strong> The crew establish a rooftop reference, then compare the grounds, façade and library. ' + link('The Arrival',prefix) + '.</li><li><strong>Midday.</strong> A partial cloak exposes a transfer point and a suspended load. ' + link('The Mysterious Cargo',prefix) + '.</li><li><strong>Afternoon.</strong> A classroom briefing precedes a noticeboard invitation and the return to the ship. ' + link('The Secret Message',prefix) + '.</li></ol></section>' +
    '<section><h2>Selected records</h2><div class="photo-strip">' + figure(13,prefix) + figure(16,prefix) + figure(17,prefix) + '</div></section>' +
    '<section><h2>Principal findings in the story</h2><p>The classroom and library records suggest that the crew wanted to understand how people pass on a skill. The collaboration notice adds a public purpose. The cargo remains ambiguous, and the archive leaves open whether it carried the teaching apparatus or a separate calibration device.</p><p>' + link('Theories and Unanswered Questions',prefix) + ' · ' + link('Research Notes',prefix) + '</p></section>';
}
function page(entry, index, missing=false) {
  const prefix = index === 0 || missing ? '' : '../';
  // A Pages 404 can be served at an arbitrary depth.
  const base = missing ? '/coventry-alien/' : prefix;
  const nav = groups.map(([heading,names]) => '<section><h2>' + heading + '</h2><ul>' + names.map(name =>
    '<li><a href="' + base + byName[name].file + '"' + (entry.name === name ? ' aria-current="page"' : '') + '>' + escape(name) + '</a></li>').join('') + '</ul></section>').join('');
  const firstPhoto = photos[(entry.photos[0] || 1) - 1];
  const og = missing ? '' : '<link rel="canonical" href="' + publicBase + (index ? entry.file : '') + '"><meta property="og:title" content="' + escape(index ? entry.name + ' | Project C-26' : title) +
    '"><meta property="og:description" content="' + escape(entry.description + ' Independent educational fiction.') + '"><meta property="og:type" content="' + (index ? 'article' : 'website') + '"><meta property="og:url" content="' + publicBase + (index ? entry.file : '') +
    '"><meta property="og:image" content="' + imagePath(firstPhoto,publicBase) + '"><meta property="og:image:alt" content="' + escape(firstPhoto.alt) + '">';
  let body;
  switch(entry.name){
    case 'Home': body = home(base); break;
    case 'Photographic Archive': body = archive(base); break;
    case 'Investigation Timeline': body = timeline(base); break;
    case 'Frequently Asked Questions': body = '<p>Common questions about the visitors, the images and the educational project.</p><div class="faq">' + faq.map(([q,a]) =>
      '<details><summary>' + escape(q) + '</summary><p>' + escape(a) + '</p></details>').join('') + '</div>'; break;
    case 'Page not found': body = '<p>The requested page is outside the case file. Return to the ' + link('Home',base) + ' page or use the index to find an article.</p>'; break;
    default: {
      const sections = articles[entry.name];
      if(!sections) throw new Error('Missing article: ' + entry.name);
      const firstSection = sections.indexOf('<h2>');
      const [first,...rest] = entry.photos;
      body = '<div class="article-lead"><div>' + sections.slice(0,firstSection) + '</div>' + (first ? figure(first,base,true) : '') + '</div>' + sections.slice(firstSection) +
        (rest.length ? '<section><h2>Additional photographic records</h2><div class="photo-strip">' + rest.map(n => figure(n,base)).join('') + '</div></section>' : '');
    }
  }
  const crosslinks = related[entry.name] ? '<section class="related"><h2>Related articles</h2><ul>' + related[entry.name].map(name => '<li>' + link(name,base) + ' · ' + escape(byName[name].description) + '</li>').join('') + '</ul></section>' : '';
  const steps = !missing && index > 0 ? '<nav class="steps" aria-label="Adjacent sections"><div><span>Previous section</span>' + link(entries[index-1].name,base) +
    '</div>' + (entries[index+1] ? '<div><span>Next section</span>' + link(entries[index+1].name,base) + '</div>' : '') + '</nav>' : '';
  const stylesheet = base + 'assets/css/archive.css';
  return '<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
    escape(index || missing ? entry.name + ' | Project C-26' : title + ' | Project C-26') + '</title><meta name="description" content="' + escape(entry.description + ' Independent educational fiction.') +
    '">' + og + '<link rel="icon" href="' + base + 'assets/icons/c26.svg" type="image/svg+xml"><link rel="stylesheet" href="' + stylesheet + '"><script defer src="' + base + 'assets/js/search-index.js"></script><script defer src="' + base +
    'assets/js/archive.js"></script></head><body data-base="' + base + '" id="top"><a class="skip" href="#main">Skip to content</a><div class="site"><header class="masthead"><a class="identity" href="' + base +
    'index.html"><img src="' + base + 'assets/icons/c26.svg" width="58" height="58" alt=""><span><strong>Project C-26</strong><small>An Investigation into Extraterrestrial Visitors</small></span></a><p class="mast-date">Coventry, England<br><time datetime="2026-12-02">Wednesday, 2 December 2026</time></p></header>' +
    '<div class="toolbar"><button type="button" id="nav-toggle" aria-expanded="false" aria-controls="section-nav" hidden>Sections</button><nav aria-label="Quick links">' +
    ['Home','Investigation Timeline','Photographic Archive','About Project C-26'].map((name,i) => '<a href="' + base + byName[name].file + '">' + ['Home','Timeline','Archive','About'][i] + '</a>').join('') +
    '</nav><form id="site-search" role="search" hidden><label class="sr-only" for="site-query">Search the investigation</label><input type="search" id="site-query" required placeholder="Search the case"><button type="submit">Search</button></form></div>' +
    '<section id="search-panel" aria-labelledby="search-heading" hidden><div class="search-head"><h2 id="search-heading" tabindex="-1">Search results</h2><button type="button" id="close-search">Close results</button></div><p id="search-count" role="status"></p><ul id="search-results"></ul></section>' +
    '<div class="layout"><nav id="section-nav" class="sidebar" aria-label="Investigation sections">' + nav + '</nav><main id="main" tabindex="-1"><p class="disclosure"><strong>Educational fiction.</strong> AI-edited photographs. Independent of Coventry College. ' +
    (entry.name === 'About Project C-26' ? '' : '<a href="' + base + byName['About Project C-26'].file + '">About this project</a>.') + '</p><h1>' + escape(entry.name === 'Home' ? title : entry.name) + '</h1>' +
    (index && !missing ? '<p class="deck">' + escape(entry.description) + '</p>' : '') + body + crosslinks + steps +
    '</main></div><footer><p>Project C-26 · Independent educational and creative fiction. No actual extraterrestrial incident is being reported.</p><a href="#top">Back to top</a></footer></div></body></html>';
}
for(const [index,entry] of entries.entries()) write(entry.file,page(entry,index));
write('404.html',page({name:'Page not found',description:'Find your way back to the Project C-26 case file.',photos:[]},0,true));
const searchEntries = [
  ...entries.map(entry => ({title:entry.name === 'Home' ? title : entry.name, text:entry.description,
    keywords:(articles[entry.name] || (entry.name === 'Frequently Asked Questions' ? faq.flat().join(' ') : '')).replace(/<[^>]+>/g,' '), href:entry.file})),
  ...phases.map(phase => ({title:'Phase ' + pad(phase.id) + ' · ' + phase.name,text:phase.report,keywords:phase.period,href:byName['Investigation Timeline'].file + '#phase-' + pad(phase.id)})),
  ...photos.map(photo => ({title:photo.id + ' · ' + photo.name,text:photo.caption,keywords:[photo.alt,photo.location,photo.category,photo.report].join(' '),href:byName['Photographic Archive'].file + '#' + photo.id}))
];
write('assets/js/search-index.js','window.caseSearchIndex = ' + JSON.stringify(searchEntries) + ';');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  entries.map((entry,i) => '  <url><loc>' + publicBase + (i ? entry.file : '') + '</loc></url>').join('\n') + '\n</urlset>');
write('robots.txt','User-agent: *\nAllow: /coventry-alien/\nSitemap: ' + publicBase + 'sitemap.xml');
