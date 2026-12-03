import { tourScenes } from './immersive.mjs';

export const orbitRoutes=['mission-control','c-26-intelligence','evidence-scanner','secret-files','mission-map'];
const records=[1,4,11,13,16,21,23,28,34,38,44];
const observations=[1,4,9,11,13,18,19];
const topics=[
 ['about-project-c-26','privacyBody'],['ilex','ilex.assignment'],['venn','venn.assignment'],['sorel','sorel.assignment'],
 ['mission-control','fileObjective'],['spacecraft','drive.fiction'],['optical-cloaking-technology','cloakScience4'],
 ['technology-lab','portable.fiction'],['photographic-archive','scannerIntro'],['the-mysterious-cargo','fileCargo'],
 ['the-secret-message','fileSignal'],['about-the-creator','introCreator1'],['behind-the-investigation','introCreator5']
];
export function orbitKeywords(id,t){
 const keys={
  'mission-control':['commandIntro','fileObjective'],'c-26-intelligence':['assistantIntro','unknownAnswer'],
  'evidence-scanner':['scannerIntro','annotations'],'secret-files':['fileCargo','fileSignal','fileCloak','fileObjective'],'mission-map':['mapIntro']
 };
 return (keys[id]||[]).map(t).join(' ');
}
export function orbitPage({entry,t,ui,esc,href,link,image,photos,phases,phaseNotes,phaseLink,num,archivePath,editionCount,visitorCount}){
 const id=entry.id;
 const banner=key=>'<p class="orbit-brief">'+ui(key)+'</p>';
 const links=list=>'<ul class="orbit-links">'+list.map(target=>'<li>'+link(target)+'</li>').join('')+'</ul>';
 const jump=(photo)=>'<a class="action" href="'+archivePath+'#'+photo.id+'">'+ui('viewDetails')+' <bdi>'+photo.id+'</bdi></a>';
 const added=phase=>photos.filter(photo=>photo.phase===phase && photo.number);
 const scenes=new Set(tourScenes.map(([n])=>n));
 const chapter=phase=>scenes.has(phase.id)?'<p><a class="action" href="'+href('virtual-mission-tour')+'#scene-'+phase.id+'">'+ui('tourStart')+'</a></p>':'';
 const row=(phase)=>'<article class="stage-record" data-stage="'+phase.id+'"><h2>'+phaseLink(phase.id)+'</h2><p>'+esc(phase.report)+'</p>'+(phaseNotes[phase.id]&&phase.id!==18?'<p>'+esc(phaseNotes[phase.id])+'</p>':'')+links([phase.related])+chapter(phase)+(added(phase.id).length?'<p>'+added(phase.id).map(jump).join(' ')+'</p>':'')+'</article>';
 if(id==='mission-control'){
  return banner('commandIntro')+'<div class="orbit-console"><div class="orbit-metrics">'+[['statVisitors',visitorCount],['statPhotos',photos.length],['statPhases',phases.length],['statLanguage',editionCount]].map(([label,count])=>'<p><strong>'+num.format(count)+'</strong><span>'+ui(label)+'</span></p>').join('')+
   '</div><div class="tools" id="stage-control" hidden><label>'+ui('sequencePosition')+'<input id="stage-position" type="range" min="1" max="'+phases.length+'" value="1"></label><output id="stage-number" for="stage-position"></output><progress id="stage-progress" max="'+phases.length+'" value="1" aria-label="'+ui('sequencePosition')+'"></progress></div><div>'+phases.map(row).join('')+'</div></div><h2>'+ui('navResearch')+'</h2>'+
   links(['virtual-mission-tour','investigation-timeline','mission-map','ilex','venn','sorel','college-research-activities','spacecraft','photographic-archive','technology-lab','the-signal','secret-files','c-26-intelligence']);
 }
 if(id==='c-26-intelligence'){
  return banner('assistantIntro')+'<div class="orbit-console"><form id="assistant-form" hidden><label for="assistant-query">'+ui('askLabel')+'</label><div class="control-row"><input type="search" id="assistant-query" maxlength="200" required autocomplete="off"><button>'+ui('ask')+'</button></div></form><p>'+ui('assistantSuggestions6')+'</p><div class="assistant-suggestions" id="assistant-suggestions" hidden></div><p id="assistant-status" role="status"></p><h2>'+ui('navResearch')+'</h2>'+
   '<div class="assistant-topics">'+topics.map(([target,key],i)=>'<details data-topic="'+i+'"><summary>'+link(target).replace(/<[^>]+>/g,'')+'</summary><p>'+ui(key)+'</p><p>'+link(target)+'</p></details>').join('')+[27,32,34,38,42,46].map(n=>photos[n-1]).map(photo=>'<details data-topic="'+photo.id+'"><summary><bdi>'+photo.id+'</bdi> · '+esc(photo.name)+'</summary><p>'+esc(photo.report)+'</p><p>'+jump(photo)+'</p></details>').join('')+'</div></div>';
 }
 if(id==='evidence-scanner'){
  const sliders=[['brightness',50,170,100],['contrast',50,170,100],['imageScale',100,185,100]];
  return banner('scannerIntro')+'<div class="tools" id="scanner-tools" hidden><label>'+ui('photoSearch')+'<select id="scan-select">'+records.map(n=>'<option value="'+n+'">'+esc(photos[n-1].name)+'</option>').join('')+'</select></label>'+
   sliders.map(([key,min,max,value])=>'<label>'+ui(key)+'<input type="range" id="scan-'+key+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>').join('')+
   '<button id="scan-previous" type="button">'+ui('previousPhoto')+'</button><button id="scan-next" type="button">'+ui('nextPhoto')+'</button><button id="scan-reset" type="button">'+ui('reset')+'</button></div>'+
   records.map(n=>{
    const photo=photos[n-1];
    return '<section class="scan-record" id="scan-'+photo.id+'" data-scan="'+n+'"><h2><bdi>'+photo.id+'</bdi> · '+esc(photo.name)+'</h2><figure class="scan-figure"><div tabindex="0" role="group" aria-label="'+ui('scannerRegion6')+'">'+image(photo)+'</div><figcaption>'+ui('edited')+' · '+esc(photo.caption)+'</figcaption></figure><details><summary>'+ui('annotations')+'</summary><p>'+esc(photo.report)+'</p><p>'+phaseLink(photo.phase)+'</p></details><p>'+jump(photo)+'</p></section>';
   }).join('');
 }
 if(id==='secret-files'){
  return banner('filesIntro')+[['the-mysterious-cargo','fileCargo'],['the-secret-message','fileSignal'],['optical-cloaking-technology','fileCloak'],['theories-and-unanswered-questions','fileObjective']].map(([target,key])=>
   '<details class="record-sheet secret-document"><summary>'+link(target).replace(/<[^>]+>/g,'')+'</summary><p>'+ui(key)+'</p><p>'+link(target)+'</p></details>').join('')+
   '<section class="orbit-console"><h2>'+ui('fileReveal')+'</h2><p>'+ui('filePuzzle')+'</p><p>'+ui('fileHint')+' '+phaseLink(11)+'</p><form id="file-puzzle" hidden><label for="file-answer">'+ui('reference')+'</label><div class="control-row"><input id="file-answer" maxlength="14" dir="ltr" required><button>'+ui('signalCheck')+'</button></div></form><p id="file-status" role="status"></p><details id="file-solution"><summary>'+ui('fileReveal')+'</summary><p><bdi>'+photos[12].id+'</bdi> · '+ui('fileCargo')+'</p>'+jump(photos[12])+'</details></section>';
 }
 if(id==='mission-map'){
  const path='<svg viewBox="0 0 720 310" aria-hidden="true"><g fill="none" stroke="currentColor"><ellipse cx="360" cy="148" rx="301" ry="117"/><path d="M40 77h640m-640 78h640m-640 78h640M120 25v257m160-257v257m160-257v257m160-257v257" opacity=".32"/><path d="m116 66 242 0 244 0-486 179 242 0 244 0" stroke-dasharray="5 6"/></g></svg>';
  return banner('mapIntro')+'<div class="orbit-map">'+path+'<ol>'+observations.map((phase,i)=>'<li><a href="#map-'+phase+'" data-point="'+phase+'"><bdi>'+num.format(i+1)+'</bdi><span>'+esc(phases[phase-1].name)+'</span></a></li>').join('')+
   '</ol></div><div id="map-records">'+observations.map(phase=>'<section class="record-sheet" id="map-'+phase+'">'+row(phases[phase-1])+photos.filter(photo=>photo.phase===phase && !photo.number).slice(0,2).map(jump).join('')+'</section>').join('')+'</div>';
 }
 return '';
}
export const drawing={
 compass:'<circle cx="12" cy="12" r="8"/><path d="m15 8-2 5-5 2 2-5 5-2Z"/>',
 route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
 visitors:'<path d="M12 20c-3-2-6-6-6-10a6 6 0 1 1 12 0c0 4-3 8-6 10Z"/><path d="m9 10 2 2m4-2-2 2"/>',
 orbit:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="4"/>',
 frames:'<rect x="5" y="6" width="14" height="12" rx="1"/><path d="m6 15 4-4 3 3 2-2 3 3"/><circle cx="15" cy="9" r=".7"/>',
 research:'<path d="M7 4h10v16H7zM9 8h6m-6 4h6m-6 4h4"/>',
 info:'<circle cx="12" cy="12" r="8"/><path d="M12 11v5m0-8v.1"/>',
 music:'<path d="M9 18V6l11-2v11"/><ellipse cx="6.5" cy="18" rx="2.5" ry="2"/><ellipse cx="17.5" cy="15" rx="2.5" ry="2"/>',
 play:'<path d="m8 5 12 7-12 7V5Z"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 speaker:'<path d="M4 10h4l5-4v12l-5-4H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
 mute:'<path d="M4 10h4l5-4v12l-5-4H4zM16 10l4 4m0-4-4 4"/>',
 search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
 language:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.6" ry="8"/><path d="M4 12h16"/>',
 settings:'<path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 3v6m8 0v6m-6 0v6" stroke-width="3"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
};
export function glyphIcon(name){
 return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">'+drawing[name]+'</svg>';
}
