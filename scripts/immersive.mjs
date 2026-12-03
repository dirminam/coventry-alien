export const immersiveRoutes = ['virtual-mission-tour','visitor-reconstruction'];
export const tourScenes = [
  [1,1],[2,23],[3,2],[4,4],[5,27],[6,28],[7,36],[8,9],[9,10],[10,12],
  [11,24],[12,35],[13,38],[14,17],[15,42],[16,39],[17,20],[18,34],[19,21]
];

export function immersivePage({entry,ui,esc,asset,href,link,photos,phases,phaseLink,image,imagePath,archivePath,profiles}) {
  const button=(id,label)=>'<button type="button" id="'+id+'">'+ui(label)+'</button>';
  if(entry.id==='virtual-mission-tour'){
    const scenes=tourScenes.map(([phase,record],i)=>{
      const photo=photos[record-1];
      const crew=photo.crew?.length?photo.crew:Object.keys(profiles).filter(key=>profiles[key].phases.includes(phase));
      const details='<details class="tour-note" id="tour-note-'+phase+'"><summary>'+ui('tourNote')+'</summary><p>'+esc(phases[phase-1].report)+'</p><p>'+esc(photo.report)+'</p></details>';
      return '<article class="tour-scene" id="scene-'+phase+'" data-scene="'+i+'" data-full="'+imagePath(photo,true)+'"><h2>'+esc(phases[phase-1].name)+'</h2><figure>'+
        image(photo,i===0,'(max-width: 740px) 94vw, 60vw')+'<figcaption><bdi>'+photo.id+'</bdi> · '+ui('edited')+' · '+esc(photo.caption)+'</figcaption><button hidden type="button" class="tour-hotspot" aria-controls="tour-note-'+phase+'">'+ui('tourNote')+'</button></figure>'+
        details+'<p class="tour-links">'+phaseLink(phase)+' · <a href="'+archivePath+'#'+photo.id+'">'+ui('viewDetails')+'</a>'+
        crew.map(key=>' · '+link(key)).join('')+'</p></article>';
    });
    return '<p>'+ui('tourIntro')+'</p><section id="mission-tour" class="tour"><div class="tour-controls" id="tour-controls" hidden>'+
      '<label>'+ui('tourChapter')+' <select id="tour-chapter">'+tourScenes.map(([phase],i)=>'<option value="'+i+'">'+esc(phases[phase-1].name)+'</option>').join('')+'</select></label>'+
      '<div class="control-row">'+button('tour-previous','tourPrevious')+button('tour-next','tourNext')+button('tour-guide','tourGuide')+button('tour-expand','tourStart')+button('tour-music','soundOff')+
      '</div><progress id="tour-progress" aria-label="'+ui('sequencePosition')+'" max="'+scenes.length+'" value="1"></progress><output id="tour-position" aria-live="polite"></output></div>'+
      '<div id="tour-scenes">'+scenes.join('')+'</div></section>';
  }
  const names=Object.keys(profiles);
  const options=names.map(key=>'<option value="'+key+'">'+profiles[key].name+'</option>').join('');
  const staticCards=names.map((key,i)=>'<article data-subject="'+key+'"><img src="'+asset('icons/visitor-'+key+'.svg')+'" width="320" height="300" alt="'+ui('profileFiction')+' · '+profiles[key].name+'">'+
    '<h3>'+profiles[key].name+'</h3><p>'+ui(['labIlex6','labVenn6','labSorel6'][i])+'</p><p>'+link(key)+' · <a href="'+archivePath+'#'+photos[[37,38,45][i]-1].id+'">'+ui('viewDetails')+'</a></p></article>').join('');
  return '<p>'+ui('labIntro6')+'</p><section id="visitor-lab" class="visitor-lab"><div id="visitor-tools" hidden>'+
    '<label>'+ui('labSubject6')+' <select id="visitor-subject">'+options+'</select></label> <label><input type="checkbox" id="visitor-compare"> '+ui('labCompare6')+'</label>'+
    '<p id="visitor-instructions">'+ui('labControls6')+'</p><div class="control-row">'+
    [['front','labFront6'],['side','labSide6'],['rear','labRear6'],['in','zoomIn'],['out','zoomOut'],['reset','reset'],['fullscreen','viewFullscreen6']].map(([mode,key])=>
      '<button type="button" data-model="'+mode+'">'+ui(key)+'</button>').join('')+'</div></div><p id="visitor-fallback">'+ui('labFallback6')+'</p>'+
    '<div class="visitor-stage" id="visitor-stage" hidden><canvas id="visitor-canvas" tabindex="0" aria-label="'+ui('labSubject6')+'" aria-describedby="visitor-instructions" width="800" height="535"></canvas><p id="visitor-names" aria-live="polite"></p></div>'+
    '<h2>'+ui('labAnatomy6')+'</h2><div class="visitor-notes">'+staticCards+'</div></section>';
}
