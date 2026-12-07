import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aboutPage, aboutRoutes } from './about.mjs';
import { email, extension, profiles, repository, systems } from './experience.mjs';
import { immersivePage, immersiveRoutes } from './immersive.mjs';
import { glyphIcon, orbitKeywords, orbitPage, orbitRoutes } from './orbit.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const aboutOnly = process.argv.includes('--about');
const publicBase = 'https://dirminam.github.io/coventry-alien/';
const read = name => readFileSync(path.join(root, name), 'utf8').trim();
const write = (name, data) => {
  const file = path.join(root, name);
  mkdirSync(path.dirname(file), { recursive:true });
  writeFileSync(file, data + '\n');
};
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const rows = name => read('content/' + name).split(/\r?\n/).map(row => row.split('|'));
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pad = value => String(value).padStart(2,'0');
const isoDate = '2026-12-02';
const locales = [
  { code:'en', lang:'en-GB', og:'en_GB', name:'English', dir:'ltr' },
  { code:'fa', lang:'fa', og:'fa_IR', name:'فارسی', dir:'rtl' },
  { code:'ar', lang:'ar', og:'ar_SA', name:'العربية', dir:'rtl' },
  { code:'ru', lang:'ru', og:'ru_RU', name:'Русский', dir:'ltr' },
  { code:'ro', lang:'ro', og:'ro_RO', name:'Română', dir:'ltr' }
];
const definitions = [
  ['Home',[1,13,17]], ['The Discovery',[1,3]], ['The Arrival',[2,3]], ['The Three Visitors',[15,16]],
  ['Extraterrestrial Biology',[12]], ['Extraterrestrial Technology',[6,19]], ['Optical Cloaking Technology',[8,13]],
  ['Investigation Timeline',[]], ['College Research Activities',[4,7,10,11,14,20]], ['Human Behaviour and Culture',[5,9,18]],
  ['The Mysterious Cargo',[13,15]], ['The Secret Message',[17,19]], ['Photographic Archive',[]], ['The Departure',[21,2]],
  ['Theories and Unanswered Questions',[16,17]], ['Frequently Asked Questions',[]], ['Research Notes',[3,8,13]],
  ['About Project C-26',[1]], ['Behind the Investigation',[13,2,3]],
  ['Ilex',[]], ['Venn',[]], ['Sorel',[]], ['Spacecraft',[]],
  ['The Signal',[]], ['Technology Lab',[]], ['About the Creator',[]],
  ['Mission Control',[]], ['C-26 Intelligence',[]], ['Evidence Scanner',[]], ['Secret Files',[]], ['Mission Map',[]], ['Virtual Mission Tour',[]], ['Visitor Reconstruction',[]]
].map(([legacy,photos], index) => ({legacy, photos, id:slug(legacy), file:index ? 'pages/' + slug(legacy) + '.html' : 'index.html'}));
const byId = Object.fromEntries(definitions.map(entry => [entry.id,entry]));
const groups = [
  ['navOverview',[0,26,1]], ['navInvestigation',[7,30,2,8,9,10,11,13,14,31]], ['navVisitors',[3,19,20,21,4,32]],
  ['navTechnology',[22,24,5,6]], ['navPhotography',[12,28]], ['navResearch',[23,27,29,16,18,15]], ['navAbout',[17,25]]
];
const related = [[31,32,7,12,18],[2,16,12],[3,6,13],[4,8,11],[3,9,16],[6,10,11],[2,10,13],[2,12,13],
  [3,9,5],[8,11,14],[22,6,13],[23,3,14],[7,16,18],[2,22,14],[10,11,16],[17,12,18],[1,12,18],[25,18,15],[16,12,25],
  [3,4,20],[3,23,21],[3,22,19],[24,10,6],[11,20,18],[22,5,6],[17,18,16],
  [7,30,27],[26,23,29],[12,18,7],[10,11,27],[7,26,12],[7,30,12],[3,19,20,21]];
const sourcePhases = rows('phases.tsv');
const sourcePhotos = rows('photos.tsv');
const photoExpansion = read('content/ref2.psv').split(/^@/m).filter(Boolean).map((block,index) => {
  const [header,...lines] = block.trim().split(/\r?\n/);
  const [source,phase,file,category,location,crew,topics] = header.split('|');
  const translations = lines.map(line => line.split('|'));
  matrix(translations,3,'Expansion '+file);
  if(translations.length !== locales.length) throw Error('Incomplete photo expansion: '+file);
  if(!source || !sourcePhases[Number(phase)-1] || !/^[a-z0-9-]+$/.test(file) ||
    !sourcePhotos.some(row=>row[5]===category)) throw Error('Invalid photo metadata: '+file);
  return {number:sourcePhotos.length+index+1,phase:Number(phase),file,category,location,
    crew:crew.split(','),topics:topics.split(','),translations};
});
const sourcePhaseNotes = rows('ref2-notes.psv');
matrix(sourcePhaseNotes,1+locales.length,'Expanded timeline notes');
const labels = ['interface.psv','experience.psv','dossiers.psv','technology.psv','orbit.psv','immersive.psv'].flatMap(rows);
const aboutCopy = rows('about.psv');
const pageSummaries = ['page-text.psv','orbit-pages.psv','immersive-pages.psv'].flatMap(rows);
const faqTexts = rows('faq.psv');
const fieldNotes = rows('field-notes.psv');
const assets = 'assets/';
const localPath = (locale, file) => (locale.code === 'en' ? '' : locale.code + '/') + file;
const canonical = (locale,entry) => publicBase + localPath(locale,entry.id === 'home' ? '' : entry.file);
const phaseAnchor = phase => '#phase-' + pad(phase.id);
const bdi = value => '<bdi dir="ltr">' + esc(value) + '</bdi>';
const runtimeKeys = ['results','noResultsV3','enterSearch','searchUnavailable','photosShown','zoomIn','zoomOut','phasesShown','expandPhases','collapsePhases','of',
  'resultAll','soundLabel','soundOff','soundOn','soundUnavailable','emailCopied','emailCopyFailed','cloakClear','cloakPartial','cargoShown','cargoClosed','signalCorrect','signalTry',
  'unknownAnswer','symbolsCopied','symbolsCopyFailed',...labels.filter(row=>/^(music|tour|viewFullscreen6|viewExit6)/.test(row[0])).map(row=>row[0])];
function matrix(rows, width, name){
  for(const [index,row] of rows.entries()) if(row.length !== width || row.some(cell => !cell.trim())) throw Error(name + ' row ' + (index + 1) + ' is incomplete');
}
matrix(labels,1+locales.length,'Interface');
matrix(aboutCopy,1+locales.length,'About copy');
matrix(pageSummaries,1+locales.length*2,'Page copy');
matrix(faqTexts,locales.length*2,'FAQ');
matrix(fieldNotes,1+locales.length,'Field notes');
const validatedExpansion = JSON.parse(read('content/ref2-sources.json'));
if(validatedExpansion.length!==photoExpansion.length ||
    !photoExpansion.every((item,i)=>validatedExpansion[i].slug===item.file &&
      item.crew.every(key=>profiles[key]) && item.topics.every(key=>byId[key]))) {
  throw Error('The reviewed photo expansion manifest does not match the release');
}
if(pageSummaries.length !== definitions.length) throw Error('Page copies do not match the route list');
if(new Set(labels.map(row => row[0])).size !== labels.length) throw Error('Duplicate interface key');
function bodyCopy(locale){
  const file = locale.code === 'en' ? 'content/articles.txt' : 'content/locales/' + locale.code + '/articles.txt';
  return Object.fromEntries(read(file).split(/^# /m).filter(Boolean).map(section => {
    const [heading,...lines] = section.trim().split(/\r?\n/);
    const key = locale.code === 'en' ? slug(heading) : heading;
    return [key,lines.filter(Boolean).map(line => {
      const match = line.match(/^## (?:\[([a-z-]+)\] )?(.+)$/);
      if(match) return '<h2' + (match[1] ? ' id="' + match[1] + '"' : '') + '>' + esc(match[2]) + '</h2>';
      if(line.startsWith('<blockquote') || line.startsWith('<ol>')) return line;
      return '<p>' + line + '</p>';
    }).join('\n')];
  }));
}
const originalArticles = bodyCopy(locales[0]);
function build(locale, column){
  const tValues = Object.fromEntries(labels.map(row => [row[0],row[column+1]]));
  const t = key => {
    if(!Object.hasOwn(tValues,key)) throw Error('Missing interface key ' + key);
    return tValues[key];
  };
  const ui = key => esc(t(key));
  const aboutText = Object.fromEntries(aboutCopy.map(row => [row[0],row[column+1]]));
  const e = (i) => entries[i];
  const entries = definitions.map((entry,i) => {
    const row = pageSummaries[i];
    if(row[0] !== entry.id) throw Error('Mismatched page row ' + entry.id);
    return {...entry, name:row[1+column*2], description:row[2+column*2]};
  });
  const indexFor = Object.fromEntries(entries.map((entry,i) => [entry.id,i]));
  const article = column ? bodyCopy(locale) : originalArticles;
  for(const [id,copy] of Object.entries(originalArticles)){
    if ((article[id]?.match(/<h2/g) || []).length !== (copy.match(/<h2/g) || []).length) {
      throw Error('Section coverage differs from English for ' + locale.code + '/' + id);
    }
  }
  const translatedPhotos = column ? rows('locales/' + locale.code + '/photos.psv') : null;
  const translatedPhases = column ? rows('locales/' + locale.code + '/phases.psv') : null;
  if(column){
    matrix(translatedPhotos.filter((_,i) => !sourcePhotos[i]?.[9]),6,locale.code + ' photographs');
    matrix(translatedPhotos.filter((_,i) => sourcePhotos[i]?.[9]),7,locale.code + ' comparisons');
    matrix(translatedPhases,3,locale.code + ' phases');
    if(translatedPhotos.length !== sourcePhotos.length || translatedPhases.length !== sourcePhases.length) throw Error('Incomplete records for ' + locale.code);
  }
  const phases = sourcePhases.map(([name,time,period,related,report],i) => {
    const id = i+1;
    if(column){
      const translated = translatedPhases[i];
      if(Number(translated[0]) !== id) throw Error('Phase ID mismatch ' + id);
      [,name,report] = translated;
    }
    return {id,name,time,period,related:slug(related),report};
  });
  const phaseNotes = Object.fromEntries(sourcePhaseNotes.map(row=>[row[0],row[column+1]]));
  const photos = sourcePhotos.map(([source,phase,file,name,location,category,alt,caption,report,before,beforeAlt],i) => {
    const id = 'C26-' + pad(i+1);
    if(column){
      const translated = translatedPhotos[i];
      if(translated[0] !== id) throw Error('Photograph ID mismatch ' + id);
      [,name,location,alt,caption,report,beforeAlt] = translated;
    }
    const wide = ['wide-rooftop-boarding-composite','visitor-led-classroom-briefing'].includes(file);
    const dimensions = wide ? [800,600,1448,1086] : [570,760,1086,1448];
    return {id,phase:Number(phase),file,name,location,category,alt,caption,report,before,beforeAlt,dimensions};
  });
  for(const item of photoExpansion){
    const [name,caption,report] = item.translations[column];
    photos.push({...item,id:'C26-'+pad(item.number), name, caption, report,
      alt:name+' · '+t('ref2.'+item.location), location:t('ref2.'+item.location), dimensions:[800,600,1448,1086]});
  }
  // Archive IDs stay fixed, while the order within a phase can follow the story.
  const ordering = new Map([33,30,43,32,47,18,42,44,25,21].map((id,i)=>[id,i+1]));
  const position = photo => ordering.get(Number(photo.id.slice(4))) ?? Number(photo.id.slice(4))+100;
  const chronologicalPhotos = [...photos].sort((a,b)=>a.phase-b.phase || position(a)-position(b));
  const faq = faqTexts.map(row => [row[column*2],row[column*2+1]]);
  const notes = Object.fromEntries(fieldNotes.map(row => [row[0],row[column+1]]));
  const title = t('title');
  const num = new Intl.NumberFormat(locale.lang);
  const label = (kind, key) => t(kind + key);
  const archiveEntry = e(12);
  const timelineEntry = e(7);
  const homeEntry = e(0);
  const aboutEntry = e(17);
  const creatorEntry = e(25);
  const renderer = (entry, missing=false) => {
    const index = indexFor[entry.id];
    const isHome = entry.id === 'home';
    const isAbout = entry.id === aboutEntry.id;
    const isCreator = entry.id === creatorEntry.id;
    const isAboutSection = isAbout || isCreator;
    const depth = Number(!isHome && !missing) + Number(locale.code !== 'en');
    const rootPath = missing ? '/coventry-alien/' : '../'.repeat(depth);
    const languagePath = missing ? rootPath + localPath(locale,'') : (isHome ? '' : '../');
    const asset = name => rootPath + assets + name;
    const route = (target, other=locale) => other.code === locale.code ? languagePath + target.file : rootPath + localPath(other,target.file);
    const link = (target, text=target.name, hash='') => '<a href="' + route(target) + hash + '">' + esc(text) + '</a>';
    const imagePath = (photo,full=false) => asset('images/' + (full ? 'full/' : '') + photo.file + '.webp');
    const mainImageSizes = '(max-width: 525px) 83vw, (max-width: 940px) 42vw, 400px';
    const heroImageSizes = '(max-width: 740px) 100vw, (max-width: 1440px) 53vw, 840px';
    const heroThumb = asset('images/thumbs/' + photos[0].file + '.webp');
    const heroCompact = asset('images/c26-arrival-540.webp');
    const heroWide = asset('images/c26-arrival-900.webp');
    const heroMobileSet = heroThumb + ' 360w, ' + heroCompact + ' 540w';
    const heroWideSet = heroMobileSet + ', ' + heroWide + ' 900w';
    const stripImageSizes = '(max-width: 525px) 37vw, (max-width: 940px) 28vw, 300px';
    const image = (photo,eager=false,sizes=mainImageSizes) => {
      const hero = eager && photo.id === photos[0].id;
      const [width,height] = photo.dimensions;
      const preview = asset('images/thumbs/' + photo.file + '.webp');
      const thumb = existsSync(path.join(root,'assets/images/thumbs',photo.file + '.webp'));
      const srcset = hero ? heroWideSet : preview + ' 360w, ' + imagePath(photo) + ' ' + width + 'w';
      const rendered = '<img src="' + imagePath(photo) + '"' + (thumb ? ' srcset="' + srcset + '" sizes="' + sizes + '"' : '') +
        ' width="' + width + '" height="' + height + '" alt="' + esc(photo.alt) + '" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
      return hero ? '<picture><source media="(max-width: 430px)" srcset="' + heroMobileSet + '" sizes="100vw">' + rendered + '</picture>' : rendered;
    };
    const figure = (number,eager=false,sizes=mainImageSizes) => {
      const photo = photos[number-1];
      return '<figure class="doc-photo"><a href="' + route(archiveEntry) + '#' + photo.id + '">' + image(photo,eager,sizes) +
        '</a><figcaption><span class="record-label">' + bdi(photo.id) + ' · ' + ui('edited') + '</span><br>' + esc(photo.caption) + '</figcaption></figure>';
    };
    const photoStrip = list => '<div class="photo-strip">' + list.map(i => figure(i,false,stripImageSizes)).join('') + '</div>';
    const comparison = photo => {
      if(!photo.before) return '';
      if(!/^[a-z0-9-]+$/.test(photo.before) || !photo.beforeAlt) throw Error('Invalid comparison for ' + photo.id);
      const original = asset('images/comparisons/' + photo.before + '.webp');
      return '<details><summary>' + ui('compare') + '</summary><div class="comparison"><figure><a href="' + original + '"><img src="' + original +
        '" loading="lazy" alt="' + esc(photo.beforeAlt) + '"></a><figcaption>' + ui('before') + '</figcaption></figure><figure><a href="' + imagePath(photo,true) + '">' +
        image(photo) + '</a><figcaption>' + ui('after') + '</figcaption></figure></div><div class="slider-compare" hidden><div class="slider-frames"><img src="' +
        original + '" loading="lazy" alt="' + esc(photo.beforeAlt) + '">' + image(photo) + '</div><label>' + ui('compare') +
        '<input type="range" min="0" max="100" value="50"></label></div></details>';
    };
    const controls = (id, options) => '<select id="' + id + '">' + options.map(([value,text]) =>
      '<option value="' + value + '">' + esc(text) + '</option>').join('') + '</select>';
    const archive = () => '<p>' + ui('archiveIntro') + '</p>' + (photos.some(photo => photo.before) ? '' : '<p>' + ui('noPairs') + '</p>') +
      '<div class="tools" id="archive-controls" hidden><label>' + ui('photoSearch') + '<input type="search" id="photo-query" placeholder="' + ui('photoPlaceholder') + '"></label><label>' +
      ui('category') + controls('category',[['',t('allCategories')],...[...new Set(photos.map(photo => photo.category))].sort((a,b) => label('cat',a).localeCompare(label('cat',b),locale.lang)).map(category => [category,label('cat',category)])]) +
      '</label><label>' + ui('sort') + controls('photo-order',[['asc',t('earliest')],['desc',t('latest')]]) +
      '</label><label>' + ui('photoView') + controls('photo-view',[['grid',t('photoGrid')],['index',t('photoIndex')]]) +
      '</label><button type="button" id="clear-archive">' + ui('reset') + '</button></div><p id="photo-count" class="result-count" role="status"></p><p id="photo-empty" hidden>' + ui('emptyArchive') +
      '</p><div class="archive-grid" id="archive-grid">' + chronologicalPhotos.map(photo => {
        const phase = phases[photo.phase-1];
        return '<article id="' + photo.id + '" class="archive-item" data-category="' + photo.category + '" data-phase="' + photo.phase + '"><a class="enlarge" href="' + imagePath(photo,true) + '" aria-label="' +
          ui('enlarge') + ' · ' + esc(photo.name) + '">' + image(photo) + '</a><p class="record-label">' + bdi(photo.id) + ' · ' + esc(label('cat',photo.category)) +
          ' · ' + ui('editedShort') + '</p><h2>' + esc(photo.name) + '</h2><p class="location"><a href="' + route(timelineEntry) + phaseAnchor(phase) + '">' +
          ui('phase') + ' ' + num.format(phase.id) + ' · ' + esc(phase.name) + '</a><br>' + esc(photo.location) + '</p><p>' + esc(photo.caption) +
          '</p><details><summary>' + ui('photoReport') + '</summary><p>' + esc(photo.report) + '</p><p>' +
          [...new Set([phase.related,...(photo.topics||[]),...(photo.crew||[])])].map(id=>link(entries[indexFor[id]])).join(' · ') + '</p></details>' + comparison(photo) + '</article>';
      }).join('\n') + '</div><dialog id="lightbox" aria-labelledby="lightbox-title"><div class="light-tools"><strong id="lightbox-title"></strong><button type="button" id="close-view" autofocus>' +
      ui('close') + '</button></div><div class="image-stage" id="image-stage" tabindex="0" aria-label="' + ui('imageStage') + '"></div><div class="light-tools"><button type="button" id="previous-photo">' +
      ui('previousPhoto') + '</button><button type="button" id="next-photo">' + ui('nextPhoto') + '</button><button type="button" id="zoom" aria-pressed="false">' + ui('zoomIn') +
      '</button><a id="full-link" target="_blank" rel="noopener">' + ui('fullFile') + '</a><a id="download-photo" download>' + ui('downloadPhoto') +
      '</a><span id="photo-position" role="status"></span></div></dialog>';
    const timeline = () => '<p>' + ui('sequenceIntro') + '</p><p>' + link(e(26)) + ' · ' + link(e(30)) + '</p><div class="tools" id="timeline-controls" hidden><label>' + ui('period') + controls('period',[
      ['',t('wholeDay')],...['Morning','Midday','Afternoon'].map(period => [period,label('period',period)])]) + '</label><button type="button" id="expand-phases">' +
      ui('expandPhases') + '</button><span id="phase-count" role="status"></span></div><ol class="phase-list" id="phase-list">' + phases.map(phase =>
      '<li data-period="' + phase.period + '" id="' + phaseAnchor(phase).slice(1) + '"><details><summary><span class="phase-time">' +
      esc(label('period',phase.period)) + '</span> <span class="phase-heading">' + num.format(phase.id) + ' · ' + esc(phase.name) + '</span></summary><p>' + esc(phase.report) + '</p>' + (phaseNotes[phase.id] && phase.id!==18 ? '<p>'+esc(phaseNotes[phase.id])+'</p>' : '') + '<p>' +
      link(entries[indexFor[phase.related]]) + ' · ' + link(e([19,20,21].find(i=>profiles[e(i).id].phases.includes(phase.id)) ?? 3)) + '</p><ul class="phase-photos">' + chronologicalPhotos.filter(photo => photo.phase === phase.id).map(photo => '<li><a href="' + route(archiveEntry) + '#' +
      photo.id + '">' + image(photo) + '<span>' + bdi(photo.id) + ' · ' + esc(photo.name) + '</span></a></li>').join('') + '</ul><nav class="phase-adjacent" aria-label="' +
      ui('adjacent') + '">' + [phases[phase.id-2],phases[phase.id]].map((other,i) => other ?
        '<a href="' + phaseAnchor(other) + '">' + ui(i ? 'nextPhase' : 'previousPhase') + ' · ' + esc(other.name) + '</a>' : '').join('') +
      '</nav></details></li>').join('\n') + '</ol>';
    const table = () => '<table class="case-table case-summary"><caption>' + ui('caseDetails') + '</caption><tbody>' + [
        ['reference',bdi('C-26')],['storyDate','<time datetime="' + isoDate + '">' + ui('date') + '</time>'],['setting',ui('location')],
        ['expedition',ui('crew')],['archive',num.format(photos.length) + ' · ' + ui('editedPlural')],['status',ui('reconstruction')]
      ].map(([key,value]) => '<tr><th scope="row">' + ui(key) + '</th><td>' + value + '</td></tr>').join('') +
      '</tbody></table>';
    const entryById = id => entries[indexFor[id]];
    const phaseLink = id => link(timelineEntry, phases[id-1].name, phaseAnchor(phases[id-1]));
    const extended = missing ? '' : immersiveRoutes.includes(entry.id) ? immersivePage({entry,ui,esc,asset,href:id=>route(entryById(id)),link:id=>link(entryById(id)),photos,phases,phaseLink,image,imagePath,archivePath:route(archiveEntry),profiles}) : (orbitRoutes.includes(entry.id) ? orbitPage({
      entry,t,ui,esc,href:id => route(entryById(id)),link:id => link(entryById(id)),
      image,photos,phases,phaseNotes,phaseLink,num,archivePath:route(archiveEntry),editionCount:locales.length,visitorCount:Object.keys(profiles).length
    }) : extension({
      entry,t,ui,esc,asset,href:id => route(entryById(id)),link:id => link(entryById(id)),
      figure,heroImageSizes,strip:photoStrip,phaseLink,locale,table,photoExpansion,photoCount:photos.length,phaseCount:phases.length,
      routeCount:entries.length,editionCount:locales.length
    }));
    let main;
    if(missing) main = '<p>' + ui('missingText') + ' ' + link(homeEntry) + '.</p>';
    else if(isAboutSection) main = aboutPage({id:entry.id,ui:key=>esc(aboutText[key]??t(key)),asset,href:id=>route(entryById(id))});
    else if(isHome || index >= 19) main = extended;
    else if(entry.id === archiveEntry.id) main = archive();
    else if(entry.id === timelineEntry.id) main = timeline();
    else if(entry.id === 'frequently-asked-questions') main = '<div class="faq">' + faq.map(([question,answer],i) => '<details id="faq-' + (i+1) + '"><summary>' + esc(question) + '</summary><p>' + esc(answer) + '</p></details>').join('') + '</div>';
    else {
      const sections = article[entry.id];
      if(!sections || sections.split('<h2').length < 3) throw Error('Incomplete article ' + locale.code + '/' + entry.id);
      const firstSection = sections.indexOf('<h2');
      const [first,...rest] = entry.photos;
      const added = entry.id==='research-notes' ? [23,25,34,44] :
        photoExpansion.filter(photo=>photo.topics.includes(entry.id)).slice(0,4).map(photo=>photo.number);
      main = '<div class="article-lead"><div>' + sections.slice(0,firstSection) + '</div>' + (first ? figure(first,true) : '') +
        '</div><div class="article-body">' + sections.slice(firstSection) + (notes[entry.id] ?
          '<section class="field-note"><h2>' + ui('fieldNote') + '</h2><p>' + esc(notes[entry.id]) + '</p></section>' : '') + '</div>' +
        extended +
        (rest.length ? '<section><h2>' + ui('additionalPhotos') + '</h2>' + photoStrip(rest) + '</section>' : '') +
        (added.length ? '<section><h2>' + ui('ref2.newRecords') + '</h2>' + photoStrip(added) + '</section>' : '');
    }
    const sidebar = groups.map(([heading,indices]) => '<section><h2>' + ui(heading) + '</h2><ul>' + indices.map(i => '<li><a href="' + route(e(i)) +
      '"' + (entry.id === e(i).id ? ' aria-current="page"' : '') + '>' + esc(e(i).name) + '</a></li>').join('') + '</ul></section>').join('');
    const drawer = '<dialog id="mobile-drawer" aria-labelledby="drawer-title"><header class="drawer-title"><strong id="drawer-title">'+ui('navDrawer')+'</strong><button type="button" id="drawer-close" autofocus>'+ui('close')+'</button></header><div id="drawer-settings"></div><nav id="drawer-nav" aria-label="'+ui('navDrawer')+'">'+groups.map(([heading,indices],i)=>'<details name="c26-drawer-group"'+(indices.includes(index)?' open':'')+'><summary>'+glyphIcon(['menu','settings','language','settings','search','search','language'][i])+'<span>'+ui(heading)+'</span></summary><ul>'+indices.map(n=>'<li><a href="'+route(e(n))+'"'+(index===n?' aria-current="page"':'')+'>'+esc(e(n).name)+'</a></li>').join('')+'</ul></details>').join('')+'</nav></dialog>';
    const navigation = '<nav class="mission-nav" aria-label="' + ui('mainNav') + '"><ul>' + groups.map(([heading,indices],groupIndex) => {
      if(indices.length === 1) return '<li><a href="' + route(e(indices[0])) + '"' + (index === indices[0] ? ' aria-current="page"' : '') +
        '>' + ui(heading) + '</a></li>';
      return '<li><details' + (indices.includes(index) ? ' class="current-group"' : '') + '><summary>' + glyphIcon(['compass','route','visitors','orbit','frames','research','info'][groupIndex]) + '<span>' + ui(heading) + '</span>' +
        '</summary><ul>' + indices.map(i => '<li><a href="' + route(e(i)) + '"' +
        (index === i ? ' aria-current="page"' : '') + '>' + esc(e(i).name) + '</a></li>').join('') + '</ul></details></li>';
    }).join('') + '</ul></nav>';
    const crumb = !isHome ? '<nav class="breadcrumbs" aria-label="' + ui('breadcrumbs') + '"><ol><li>' + link(homeEntry) + '</li><li aria-current="page">' + esc(entry.name) + '</li></ol></nav>' : '';
    const crosslinks = !missing && !isHome ? '<section class="related"><h2>' + ui('related') + '</h2><ul>' + related[index].map(i => '<li>' + link(e(i)) +
      '<span>' + esc(e(i).description) + '</span></li>').join('') + '</ul></section>' : '';
    const steps = !missing && !isHome ? '<nav class="steps" aria-label="' + ui('adjacent') + '">' +
      [index-1,index+1].filter(i => e(i)).map(i => '<div><span>' + ui(i < index ? 'previousSection' : 'nextSection') + '</span>' + link(e(i)) + '</div>').join('') + '</nav>' : '';
    const alternatives = locales.map(other => '<link rel="alternate" hreflang="' + other.lang + '" href="' + canonical(other,entry) + '">').join('') +
      '<link rel="alternate" hreflang="x-default" href="' + canonical(locales[0],entry) + '">';
    const heading = isHome ? title : entry.name;
    const description = (isAboutSection ? aboutText[isAbout ? 'projectMeta' : 'creatorMeta'] : entry.description) + ' ' + t('fiction');
    const ogLocales = '<meta property="og:locale" content="' + locale.og + '">' + locales.filter(other => other !== locale).map(other =>
      '<meta property="og:locale:alternate" content="' + other.og + '">').join('');
    const structured = {
      '@context':'https://schema.org', '@type':isHome ? 'WebSite' : 'CreativeWork', name:heading, description,
      url:canonical(locale,entry), inLanguage:locale.lang, genre:t('fiction'), image:publicBase+'assets/images/c26-social.png',
      copyrightYear:2026, author:{'@type':'Person',name:'Nima Dirmina',url:canonical(locale,creatorEntry)}
    };
    const meta = missing ? '<meta name="robots" content="noindex">' :
      '<link rel="canonical" href="' + canonical(locale,entry) + '">' + alternatives + '<meta property="og:title" content="' + esc(heading + ' | C-26') +
      '"><meta property="og:description" content="' + esc(description) + '"><meta property="og:type" content="' + (isHome ? 'website' : 'article') +
      '"><meta property="og:url" content="' + canonical(locale,entry) + '"><meta property="og:image" content="' + publicBase + 'assets/images/c26-social.png">' +
      '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="' + ui('socialAlt') +
      '"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(heading) +
      '"><meta name="twitter:description" content="' + esc(description) + '"><meta name="twitter:image" content="' + publicBase +
      'assets/images/c26-social.png">' + ogLocales + '<script type="application/ld+json">' +
      JSON.stringify(structured).replace(/</g,'\\u003c') + '</script>';
    const selector = '<nav class="languages" aria-label="' + ui('languages') + '"><ul>' + locales.map(other => '<li><a href="' + route(entry,other) +
      '" lang="' + other.lang + '" hreflang="' + other.lang + '" dir="' + other.dir + '" data-language="' + other.code + '"' +
      (other.code === locale.code ? ' aria-current="true"' : '') + '>' + other.name + '</a></li>').join('') + '</ul></nav>';
    const searchIndex = locale.code === 'en' ? asset('js/search-index.js') : languagePath + 'search-index.js';
    const runtime = esc(JSON.stringify(Object.fromEntries(runtimeKeys.map(key => [key,t(key)]))));
    const ambient = '<audio id="ambient-track" preload="none" loop data-src="'+asset('audio/coventry-alien-silent-orbit.mp3')+'"></audio>';
    const music = '<details class="music-player" id="music-player" hidden><summary class="icon-button" aria-label="'+ui('musicPlayer')+'">'+glyphIcon('music')+'<span>'+ui('musicPlayer')+'</span></summary><div class="music-controls">'+
      '<button type="button" id="audio-toggle" aria-pressed="false">'+glyphIcon('play')+glyphIcon('pause')+'<span>'+ui('soundOff')+'</span></button>'+
      '<button type="button" id="music-mute" aria-pressed="false">'+glyphIcon('speaker')+glyphIcon('mute')+'<span>'+ui('musicMute')+'</span></button>'+
      '<label>'+ui('volume')+'<input type="range" min="0" max="100" value="40" id="audio-volume"></label><p id="audio-status" role="status"></p></div></details>';
    const preferences = '<div class="preferences" id="preferences"><label for="theme-select">' + ui('themeLabel') + '</label>' +
      controls('theme-select',[['extraterrestrial',t('themeExtraterrestrial')],['dark',t('themeDark')],['archive',t('themeArchive')]]) + '</div>';
    const featureScript = isCreator ? 'creator-portrait.js' : entry.id === 'virtual-mission-tour' ? 'mission-tour.js' : entry.id === 'visitor-reconstruction' ? 'visitor-entry.js' : entry.id === 'spacecraft' ? 'spacecraft.js' : ['the-signal','technology-lab'].includes(entry.id) ? 'activities.js' : orbitRoutes.includes(entry.id) ? 'orbit-tools.js' : '';
    const searchOverlay = '<dialog id="search-overlay" aria-labelledby="search-heading"><div class="search-head"><h2 id="search-heading" tabindex="-1">'+ui('searchResults')+
      '</h2><button type="button" id="close-search">'+ui('closeSearch')+'</button></div><form id="site-search" role="search"><label class="sr-only" for="site-query">'+
      ui('searchLabel')+'</label><input type="search" id="site-query" list="search-suggestions" autocomplete="off" required placeholder="'+ui('searchPlaceholder')+
      '"><button type="submit">'+ui('search')+'</button></form><section id="search-panel" hidden><label class="search-filter">'+ui('searchCategory')+
      controls('search-category',[['',t('resultAll')]])+'</label><p id="search-count" role="status"></p><ul id="search-results"></ul></section><datalist id="search-suggestions"></datalist></dialog>';
    const fictionNotice = isHome ? '<p class="disclosure disclosure-compact"><strong>' + ui('compactFiction') + '</strong> ' + link(aboutEntry,t('aboutLink')) + '</p>' :
      '<p class="disclosure"><strong>' + ui('fiction') + '</strong> ' + ui('disclosure') +
      (isAbout ? '' : ' ' + link(aboutEntry,t('aboutLink')) + '.') + '</p>';
    return '<!doctype html>\n<html lang="' + locale.lang + '" dir="' + locale.dir + '" data-theme="extraterrestrial"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>' +
      esc(heading + ' | C-26') + '</title><meta name="description" content="' + esc(description) + '">' + meta + '<link rel="icon" href="' + asset('icons/favicon.svg') +
      '" type="image/svg+xml"><link rel="apple-touch-icon" href="' + asset('icons/mobile-192.png') + '"><link rel="manifest" href="' + rootPath +
      'manifest.webmanifest"><meta name="theme-color" content="#080e15"><script>document.documentElement.classList.add("js");try{const v=localStorage.getItem("c26-theme");if(["archive","dark","extraterrestrial"].includes(v))document.documentElement.dataset.theme=v}catch{}</script>' +
      (isHome ? '<link rel="preload" as="image" media="(max-width: 430px)" href="' + heroCompact + '" imagesrcset="' + heroMobileSet +
        '" imagesizes="100vw" fetchpriority="high"><link rel="preload" as="image" media="(min-width: 431px)" href="' + heroWide + '" imagesrcset="' + heroWideSet +
        '" imagesizes="' + heroImageSizes + '" fetchpriority="high">' : '') +
      '<link rel="stylesheet" href="' + asset('fonts/fonts.css') + '"><link rel="stylesheet" href="' + asset('css/archive.css') + '"><link rel="stylesheet" href="' + asset('css/experience.css') +
      '"><link rel="stylesheet" href="' + asset('css/orbit.css') + '"><link rel="stylesheet" href="' + asset('css/immersive.css') + '"><link rel="stylesheet" href="' + asset('css/desktop.css') + '">' +
      (isAboutSection ? '<link rel="stylesheet" href="' + asset('css/about.css') + '">' : '') + '<script defer src="' +
      asset(missing && locale.code === 'en' ? 'js/error-page.js' : 'js/archive.js') + '"></script>' +
      (!missing || locale.code !== 'en' ? '<script defer src="' + asset('js/music.js') + '"></script>' : '') + (featureScript ? '<script defer src="' + asset('js/'+featureScript) + '"></script>' : '') + '</head><body id="top" data-base="' + languagePath + '" data-language="' + locale.code + '" data-page="' + entry.id + '" data-search-index="' + searchIndex + '" data-worker="' + rootPath + 'sw.js" data-ui="' + runtime +
      '"><a class="skip" href="#main">' + ui('skip') + '</a><div class="site"><header class="masthead"><div class="mast-line"><a class="identity" href="' + route(homeEntry) + '"><img src="' +
      asset('icons/c26.svg') + '" width="60" height="60" alt=""><span><strong>' + ui('identity') + ' ' + bdi('C-26') +
      '</strong></span></a><div class="header-tools"><button type="button" class="icon-button" id="search-open" aria-label="'+ui('searchLabel')+'" aria-haspopup="dialog">'+glyphIcon('search')+
      '</button><details class="header-pop"><summary class="icon-button" aria-label="'+locale.code.toUpperCase()+' · '+ui('languages')+'">'+glyphIcon('language')+'<bdi>'+locale.code.toUpperCase()+'</bdi></summary>'+selector+
      '</details><details class="header-pop settings-pop"><summary class="icon-button" aria-label="'+ui('settings')+'">'+glyphIcon('settings')+'</summary><div class="settings-inner">'+preferences+music+
      '<div class="extra-settings"><label><input type="checkbox" checked id="intro-setting"> '+ui('introSetting')+
      '</label>'+(isHome?'<button id="intro-replay" type="button">'+ui('replayIntro')+'</button>':'')+'</div></div></details>'+
      '<button type="button" class="icon-button" id="nav-toggle" aria-label="'+ui('sections')+'" aria-expanded="false" aria-controls="mobile-drawer" aria-haspopup="dialog">'+glyphIcon('menu')+
      '</button></div></div>'+navigation+'</header>'+searchOverlay+drawer+ambient+
      (isHome?'<aside id="archive-intro" hidden><img width="84" height="84" src="'+asset('icons/c26.svg')+'" alt=""><strong><bdi>C-26</bdi> · '+ui('introAccess')+
        '</strong><button type="button" id="intro-skip">'+ui('skipIntro')+'</button></aside>':'')+
      '<div class="layout"><nav id="section-nav" class="sidebar" aria-label="' + ui('investigationSections') + '">' + sidebar + '</nav><main id="main" tabindex="-1">' + crumb +
      fictionNotice + (isHome ? '' : '<h1>' + esc(heading) + '</h1>') + (!isHome && !missing && !isCreator ? '<p class="deck">' + (isAbout ? esc(aboutText.projectSubtitle) : esc(entry.description)) + '</p>' : '') +
      main + crosslinks + steps + '</main></div><footer><div class="footer-main"><img src="' + asset('icons/c26.svg') +
      '" width="52" height="52" alt=""><div><p class="footer-edition"><bdi>' + ui('identity') + ' C-26</bdi><span>' + ui('edition6') + '</span></p><p>' + ui('creatorBy') + ' ' + link(creatorEntry,'Nima Dirmina') + '</p><p>'+ui('creatorRole')+'</p><p dir="ltr" class="copyright">© 2026 Nima Dirmina — <bdi>' +
      ui('identity') + ' C-26</bdi></p></div></div><p>' + ui('footer') + ' ' + ui('disclosure') + '</p><nav aria-label="' +
      ui('quick') + '">' + link(creatorEntry,t('creatorLabel')) + link(aboutEntry) + link(e(12)) + link(e(18)) + '<a href="mailto:' + email + '">' + ui('contact') + ' · <bdi>' + email + '</bdi>' +
      '</a><a href="' + repository + '">' + ui('repository') + '</a>' + link(aboutEntry,t('privacy'),'#privacy') + '<a href="#top">' +
      ui('backTop') + '</a></nav></footer></div></body></html>';
  };
  for(const entry of entries){
    if(!aboutOnly || aboutRoutes.includes(entry.id))write(localPath(locale,entry.file),renderer(entry));
  }
  if(aboutOnly)return;
  write(localPath(locale,'404.html'),renderer({id:'missing',file:'404.html',name:t('missingTitle'),description:t('missingText')},true));
  const removeMarkup = html => html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  const keywords = id => {
    if(orbitRoutes.includes(id)) return orbitKeywords(id,t);
    if(immersiveRoutes.includes(id))return [t('tourIntro'),t('labIntro6'),t('labIlex6'),t('labVenn6'),t('labSorel6')].join(' ');
    if(profiles[id]) return ['assignment','behaviour','communications','equipment','observation','relationships'].map(field => t(id+'.'+field)).join(' ');
    if(id === 'technology-lab' || id === 'spacecraft') return systems.flatMap(system => ['title','fiction','science'].map(field => t(system+'.'+field))).join(' ');
    if(id === 'the-signal') return [t('signalFiction'), t('signalInstruction'), t('signalText')].join(' ');
    if(id === 'about-the-creator') return [...Array.from({length:6},(_,i) => t('introCreator'+(i+1))),t('creatorRole'),email].join(' ');
    if(id === 'home') return [t('homeStandfirst'), t('homeIntro'), t('homeFindings')].join(' ');
    return article[id] || '';
  };
  const headings = entries.map(entry => ({title:entry.id === 'home' ? title : entry.name,text:entry.description,
    kind:t(profiles[entry.id] ? 'resultProfile' : ['spacecraft','the-signal','technology-lab',...orbitRoutes,...immersiveRoutes].includes(entry.id) ? 'resultExperience' : 'resultArticle'),
    href:entry.file, keywords:removeMarkup(keywords(entry.id) + ' ' + (notes[entry.id] || ''))}));
  const searchEntries = [
    ...headings,
    ...phases.map(phase => ({title:t('phase') + ' ' + num.format(phase.id) + ' · ' + phase.name,text:phase.report,keywords:[label('period',phase.period),phaseNotes[phase.id]||''].join(' '),kind:t('resultPhase'),href:timelineEntry.file + phaseAnchor(phase)})),
    ...photos.map(photo => ({title:photo.id + ' · ' + photo.name,text:photo.caption,keywords:[photo.alt,photo.location,label('cat',photo.category),photo.report,...(photo.crew||[]).map(id=>profiles[id].name)].join(' '),
      kind:t('resultPhoto'),href:archiveEntry.file + '#' + photo.id})),
    ...faq.map(([question,answer],i) => ({title:question,text:answer,keywords:'',kind:t('resultFaq'),href:byId['frequently-asked-questions'].file + '#faq-' + (i+1)}))
  ];
  write(locale.code === 'en' ? 'assets/js/search-index.js' : locale.code + '/search-index.js','window.caseSearchIndex = ' + JSON.stringify(searchEntries) + ';');
}
for(const [column,locale] of locales.entries()) build(locale,column);
if(!aboutOnly){
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  locales.flatMap(locale => definitions.map(entry => '  <url><loc>' + canonical(locale,entry) + '</loc>' + locales.map(other =>
    '<xhtml:link rel="alternate" hreflang="' + other.lang + '" href="' + canonical(other,entry) + '"/>').join('') +
    '<xhtml:link rel="alternate" hreflang="x-default" href="' + canonical(locales[0],entry) + '"/></url>')).join('\n') + '\n</urlset>');
write('robots.txt','User-agent: *\nAllow: /coventry-alien/\nSitemap: ' + publicBase + 'sitemap.xml');
}
