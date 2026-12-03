export const profiles = {
  ilex: {name:'Ilex', code:'C26-I', photos:[4,9,12], phases:[4,8,10]},
  venn: {name:'Venn', code:'C26-V', photos:[5,11,16,17], phases:[5,9,13,14]},
  sorel: {name:'Sorel', code:'C26-S', photos:[6,13,19,21], phases:[6,11,19]}
};
export const systems = ['cloak','drive','energy','hologram','portable','sensors','ai','learning'];
export const email = 'dirminam@hotmail.com';
export const repository = 'https://github.com/dirminam/coventry-alien';

const alphabet = {
  en:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  fa:'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی',
  ar:'اأإآءؤئابتثجحخدذرزسشصضطظعغفقكلمنهويةى',
  ru:'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',
  ro:'AĂÂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ'
};
const letters = [...new Set(Object.values(alphabet).join(''))];
const strokes = ['M 7 20 17 31','M 17 31 29 21','M 10 9 18 17','M 18 17 28 8','M 18 17v13','M 7 20h22','M 10 9h18'];
const variants = {
  cloak:'<path d="M31 77q129-86 258 0M43 100q117-61 234 0M65 128q95-44 190 0"/><ellipse cx="160" cy="96" rx="65" ry="21"/>',
  drive:'<ellipse cx="160" cy="66" rx="97" ry="29"/><ellipse cx="160" cy="69" rx="48" ry="13"/><path d="M94 87l-13 33m50-27-5 51m63-51 5 51m32-57 13 33"/>',
  energy:'<rect x="61" y="56" width="41" height="49" rx="7"/><rect x="139" y="46" width="41" height="66" rx="7"/><rect x="218" y="56" width="41" height="49" rx="7"/><path d="M82 105v27h157v-27m-79 7v20"/>',
  hologram:'<path d="M65 126h190M101 126l23-72m95 72-23-72m-72 0 36-23 36 23v39l-36 21-36-21zm0 0 36 21 36-21m-36 21v39"/>',
  portable:'<rect x="101" y="37" width="118" height="104" rx="12"/><rect x="114" y="50" width="92" height="59" rx="6"/><path d="M121 91h12l9-21 13 26 12-15h28m-61 43h52"/>',
  sensors:'<path d="M42 122h236m-212-24 34-29 57 34 55-50 41 19"/><circle cx="66" cy="98" r="8"/><circle cx="100" cy="69" r="8"/><circle cx="157" cy="103" r="8"/><circle cx="212" cy="53" r="8"/><circle cx="253" cy="72" r="8"/>',
  ai:'<path d="M65 54h48l51 36 49-39h41M65 120h48l51-30 49 31h41"/><circle cx="164" cy="90" r="16"/><circle cx="65" cy="54" r="8"/><circle cx="65" cy="120" r="8"/><circle cx="254" cy="51" r="8"/><circle cx="254" cy="121" r="8"/>',
  learning:'<path d="M59 72q55-23 101 6 47-29 101-6v57q-55-24-101 2-46-26-101-2zm101 6v53M80 87q38-12 66 4m28 0q29-16 66-4m-138-38 58-21 59 21"/>'
};

function glyph(letter, hidden=''){
  const code = letters.indexOf(letter) + 1;
  if(code === 0) return '';
  const paths = strokes.filter((_,bit) => code & (1 << bit)).join('');
  return '<span class="glyph"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 3 33 12v12l-15 9-15-9V12Z"/><path d="' +
    paths + '"/><circle cx="18" cy="17" r="1.3"/></svg>' + (hidden ? '<span class="sr-only">' + hidden + '</span>' : '') + '</span>';
}
function glyphID(letter){ return 'C' + String(letters.indexOf(letter)+1).padStart(2,'0'); }

// Keep the translated institution name intact while retaining the sign's colour order.
const signWords = {
  en:['Coventry','College'], fa:['کاونتری','کالج'], ar:['كوفنتري','كلية'],
  ru:['Ковентри','колледже'], ro:['Coventry','Colegiul']
};
function signTitle(title,locale,esc){
  const [city,college]=signWords[locale.code];
  const words=title.split(new RegExp('('+city+'|'+college+')','u'));
  const segments=new Intl.Segmenter(locale.lang,{granularity:'grapheme'});
  return words.map(word=>{
    if(word===college)return '<span class="sign-college">'+esc(word)+'</span>';
    if(word!==city)return esc(word);
    const letters=[...segments.segment(word)].map(part=>part.segment);
    return '<span class="sign-city">'+letters.map((letter,index)=>
      '<span class="sign-letter sign-'+Math.round(index*7/(letters.length-1))+'">'+esc(letter)+'</span>').join('')+'</span>';
  }).join('');
}

export function extension({ entry,t,ui,esc,asset,href,link,figure,heroImageSizes,strip,phaseLink,locale,table,photoExpansion,photoCount,phaseCount,routeCount,editionCount }){
  const id = entry.id;
  const diagram = (system,label) => '<svg class="lab-diagram" viewBox="0 0 320 166" role="img" aria-label="' + esc(label) +
    '"><path class="diagram-grid" d="M20 42h280m-280 41h280m-280 41h280M80 20v126m80-126v126m80-126v126"/><g class="diagram-system">' +
    variants[system] + '</g><path class="diagram-ticks" d="M24 32V20h12m248 0h12v12M24 134v12h12m248 0h12v-12"/></svg>';
  const profileLink = name => '<a class="crew-link" href="' + href(name) + '"><span class="crew-orbit" aria-hidden="true"></span><span><strong>' +
    esc(profiles[name].name) + '</strong><small>' + ui(name+'.assignment') + '</small></span><bdi>' + profiles[name].code + '</bdi></a>';
  const deck = names => '<div class="crew-register">' + names.map(profileLink).join('') + '</div>';
  const pageLinks = ids => '<ul class="news-register">' + ids.map(id => '<li>' + link(id) + '</li>').join('') + '</ul>';
  if(id === 'home'){
    const stats = [
      ['statPhotos',photoCount,'photographic-archive'],['statPhases',phaseCount,'investigation-timeline'],
      ['statVisitors',Object.keys(profiles).length,'the-three-visitors'],
      ['statLanguage',editionCount,null]
    ];
    return '<section class="mission-hero"><div class="mission-lede"><p class="hero-edition">'+ui('edition61')+'</p><p class="case-label">' + ui('caseMark') + ' <bdi>C-26</bdi></p><h1>' +
      signTitle(t('title'),locale,esc) + '</h1><p class="mission-tagline">' + ui('heroLine') + '</p><div class="mission-actions">' +
      '<a class="action primary" href="' + href('investigation-timeline') + '">' + ui('openChronology') + '</a><a class="action" href="' +
      href('photographic-archive') + '">' + ui('openPhotos') + '</a></div></div>' + figure(1,true,heroImageSizes) +
      '<div class="mission-detail"><p class="mission-summary">' + ui('homeStandfirst') +
      '</p><p class="mission-date"><time datetime="2026-12-02">' + ui('date') + '</time><span>' + ui('place') + '</span></p></div></section><section class="register" aria-label="' +
      ui('featuredLog') + '"><div class="register-stats">' + stats.map(([label,value,destination]) => {
        const text = '<strong>' + new Intl.NumberFormat(locale.lang).format(value) + '</strong><span>' + ui(label) + '</span>';
        return destination ? '<a href="' + href(destination) + '">' + text + '</a>' : '<span class="stat-value">' + text + '</span>';
      }).join('') + '</div></section><section><h2>' + ui('overview') + '</h2><p>' + ui('homeIntro') + '</p><p>' + ui('homeFindings') +
      '</p></section><section class="mission-section"><h2>' + ui('navVisitors') + '</h2>' + deck(Object.keys(profiles)) +
      '</section><section class="mission-section"><h2>' + ui('selectedRecords') + '</h2>' + strip([22,34,38,42]) +
      '</section><div class="research-columns"><section><h2>' + ui('shortTimeline') + '</h2><ul class="news-register">' +
      [[1,'Morning'],[11,'Midday'],[14,'Afternoon']].map(([id,period]) => '<li><strong>' + ui('period'+period) + '</strong><p>' +
      ui('home'+period) + ' ' + phaseLink(id) + '</p></li>').join('') +
      '</ul></section><section><h2>' + ui('techPreview') + '</h2>' + diagram('drive',t('drive.title')) + '<p>' + ui('spaceFiction') +
      '</p>' + pageLinks(['spacecraft','optical-cloaking-technology','technology-lab']) + '</section></div><section class="mission-section"><h2>' +
      ui('latestAdditions') + '</h2>' + pageLinks(['virtual-mission-tour','visitor-reconstruction','mission-control','the-signal','c-26-intelligence','evidence-scanner','secret-files','mission-map','about-the-creator','behind-the-investigation']) + '</section>' + table();
  }
  if(profiles[id]){
    const profile = profiles[id];
    const fields = ['assignment','behaviour','communications','equipment','observation','relationships'];
    return '<section class="profile-sheet"><figure><img src="' + asset('icons/visitor-'+id+'.svg') + '" width="320" height="300" alt="' +
      ui('profileFiction') + ' · ' + esc(profile.name) + '"><figcaption>' + ui('profileFiction') +
      ' · <bdi>' + profile.code + '</bdi></figcaption></figure><dl class="dossier">' +
      fields.map(field => '<div><dt>' + ui(field) + '</dt><dd>' + ui(id+'.'+field) + '</dd></div>').join('') +
      '<div><dt>'+ui('v4Bio')+'</dt><dd>'+ui('v4Body')+'</dd></div></dl></section><section><h2>' + ui('associated') + '</h2><ul class="profile-phases">' + profile.phases.map(value => '<li>' + phaseLink(value) + '</li>').join('') +
      '</ul><p>' + link('visitor-reconstruction') + '</p>' + strip(profile.photos.concat(photoExpansion.filter(photo=>photo.crew.includes(id)).slice(-3).map(photo=>photo.number))) + '</section>';
  }
  if(id === 'spacecraft'){
    const button = (action,label,pressed=false) => '<button type="button" data-ship="' + action + '"' + (pressed ? ' aria-pressed="false"' : '') +
      '>' + ui(label) + '</button>';
    return '<p>' + ui('spaceFiction') + '</p><section class="ship-assembly" aria-label="' + ui('spaceCanvas') +
      '"><div id="ship-controls" class="ship-controls" hidden><p id="ship-instructions">' +
      ui('spaceInstructions') + '</p><div class="control-row">' + button('left','turnLeft') + button('right','turnRight') +
      button('in','zoomIn') + button('out','zoomOut') + button('cloak','toggleCloak',true) + button('cargo','toggleCargo',true) + button('reset','resetModel') + button('fullscreen','viewFullscreen6') +
      '</div><div id="cloak-simulator"><label>'+ui('cloakIntensity')+' <input type="range" id="ship-intensity" min="0" max="100" value="0"> <output id="ship-percent" for="ship-intensity">0%</output></label></div><p id="ship-status" role="status"></p></div><figure class="ship-stage"><img id="ship-fallback" src="' + asset('icons/spacecraft-cutaway.svg') +
      '" width="720" height="400" alt="' + ui('spaceStill') + '"><canvas id="ship-canvas" hidden width="720" height="400" tabindex="0" aria-label="' +
      ui('spaceCanvas') + '" aria-describedby="ship-instructions"></canvas></figure><p>'+ui('cloakScience4')+'</p><nav aria-label="'+ui('modelHotspots')+'" class="control-row">'+
      ['drive','energy','portable','cloak'].map(system=>'<a class="action" href="#ship-'+system+'">'+ui(system+'.title')+'</a>').join('')+'<a class="action" href="'+href('the-mysterious-cargo')+'">'+ui('equipment')+' · '+link('the-mysterious-cargo').replace(/<[^>]+>/g,'')+'</a></nav></section><div class="research-columns">' +
      ['drive','energy','portable','cloak'].map(system => '<section class="record-sheet" id="ship-'+system+'"><h2>' + ui(system+'.title') + '</h2>' +
      diagram(system,t(system+'.title')) + '<p><strong>' + ui('fictionLabel') + '.</strong> ' + ui(system+'.fiction') +
      '</p><p><strong>' + ui('scienceLabel') + '.</strong> ' + ui(system+'.science') + '</p></section>').join('') +
      '</div><section><h2>' + ui('associated') + '</h2><p>' + link('the-mysterious-cargo') + ' · ' + link('technology-lab') +
      '</p>' + strip([1,2,13,21]) + '</section>';
  }
  if(id === 'technology-lab'){
    return '<p>' + ui('labInstruction') + '</p><div id="lab-controls" class="tools" hidden><label>' + ui('labSystem') + '<select id="lab-system">' +
      systems.map(system => '<option value="' + system + '">' + ui(system+'.title') + '</option>').join('') +
      '</select></label><label>' + ui('labLevel') + '<input id="lab-level" type="range" min="0" max="100" value="56"><output id="lab-percent" for="lab-level">56%</output></label></div>' +
      '<div class="lab-register">' + systems.map(system => '<article class="lab-system" id="lab-'+system+'" data-lab="'+system+'"><h2>' +
      ui(system+'.title') + '</h2>' + diagram(system,t(system+'.title')) + '<div><h3>' + ui('fictionLabel') + '</h3><p>' +
      ui(system+'.fiction') + '</p><h3>' + ui('scienceLabel') + '</h3><p>' + ui(system+'.science') + '</p></div></article>').join('') +
      '</div><p>' + link('optical-cloaking-technology') + ' · ' + link('extraterrestrial-technology') + ' · ' + link('spacecraft') +
      '</p><p><a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-thrust-equation/">' + ui('rocketSource') + '</a></p>';
  }
  if(id === 'the-signal'){
    const upper = text => text.normalize('NFC').toLocaleUpperCase(locale.lang);
    const sample = upper(t('signalText'));
    const union = [...new Set(alphabet[locale.code] + [...sample].filter(char => letters.includes(char)).join(''))];
    return '<p>' + ui('signalFiction') + '</p><section class="signal-board"><h2>' + ui('signalGlyphLine') +
      '</h2><p>' + ui('signalInstruction') + '</p><div class="glyph-run" id="signal-glyphs">' + sample.split(' ').map(word =>
      '<span class="glyph-word">' + [...word].map(letter => letters.includes(letter) ? glyph(letter,glyphID(letter)) : '<span>' + esc(letter) + '</span>').join('') + '</span>').join(' ') +
      '</div><details class="signal-key"><summary>' + ui('signalKey') + '</summary><ul>' + union.map(char => '<li data-letter="' + esc(char) + '">' +
      '<button type="button" data-insert="'+glyphID(char)+'">'+glyph(char,'') + '<bdi>' + esc(char) + '</bdi><small dir="ltr">' + glyphID(char) + '</small></button></li>').join('') +
      '</ul></details><form id="signal-quiz" class="control-row" hidden><label>' + ui('signalAnswer') + '<input id="signal-answer" maxlength="36" autocomplete="off" required></label>' +
      '<button type="submit">' + ui('signalCheck') + '</button></form><p id="signal-status" role="status"></p><details id="signal-solution"><summary>' +
      ui('signalReveal') + '</summary><blockquote id="signal-plaintext">' + ui('signalText') +
      '</blockquote></details></section><section id="signal-encoder" hidden><h2>' + ui('signalEncode') + '</h2><label for="signal-input">' +
      ui('signalInput') + '</label><textarea id="signal-input" maxlength="140" rows="3" dir="auto"></textarea><p>' + ui('signalUnsupported') +
      '</p><div class="glyph-run" id="signal-output" role="region" aria-label="' + ui('signalOutput') + '"></div><p id="signal-ids" dir="ltr"></p><div class="control-row">'+
      '<button type="button" id="signal-copy">'+ui('copySymbols')+'</button><button type="button" id="signal-reset">'+ui('signalReset')+'</button></div><p id="signal-copy-status" role="status"></p>'+
      '<h2>'+ui('decode')+'</h2><p id="decode-help">'+ui('decodeHelp')+'</p><label for="signal-codes">'+ui('decode')+'</label><textarea id="signal-codes" rows="2" dir="ltr" aria-describedby="decode-help" maxlength="560"></textarea>'+
      '<output id="signal-decoded" for="signal-codes" aria-live="polite"></output></section>';
  }
  if(id === 'about-the-creator'){
    return '<div class="creator-feature"><div class="monogram"><img src="' + asset('icons/nima-dirmina.svg') + '" width="240" height="220" alt=""><p class="signature" dir="ltr">Nima Dirmina</p></div>' +
      '<div class="creator-intro"><p class="record-label">' + ui('creatorRole') + '</p><p class="standfirst">' + ui('introCreator1') +
      '</p><div class="contact-actions"><a class="action primary" href="mailto:' + email + '">' + ui('contact') +
      '</a><button id="copy-creator-email" type="button" hidden>' + ui('copyEmail') + '</button><a class="action" href="' + repository + '">' +
      ui('repository') + '</a></div><p><bdi id="creator-email">' + email + '</bdi></p><p id="email-status" role="status"></p></div></div><div class="article-body">' +
      '<h2>' + ui('creatorStory') + '</h2><p>' + ui('introCreator2') + '</p><p>' + ui('introCreator3') + '</p><h2>' + ui('creatorHistory') + '</h2><p>' + ui('creatorHistoryText') +
      '</p><h2>' + ui('creatorPhilosophy') + '</h2><p>' + ui('introCreator4') + '</p><p>' + ui('introCreator5') + '</p><p>' + ui('v4Creator7') + '</p><p>' + ui('introCreator6') +
      '</p><h2>' + ui('credits') + '</h2><p>' + ui('creatorCredits') + '</p><p>' + link('behind-the-investigation') + '</p></div>';
  }
  if(id === 'the-three-visitors') return deck(Object.keys(profiles));
  return '';
}
