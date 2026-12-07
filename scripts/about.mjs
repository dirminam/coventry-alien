import { email, repository } from './experience.mjs';

export const aboutRoutes = ['about-project-c-26','about-the-creator'];
const inspirationUrl = 'https://zapatopi.net/treeoctopus/';
const portraitFile = 'images/creator/nima-dirmina-selfie.webp';

export function aboutPage({id,ui,asset,href}){
  const paragraphs = (...keys) => keys.map(key => '<p>' + ui(key) + '</p>').join('');
  const sequence = (prefix,length) => Array.from({length},(_,i) => prefix+(i+1));
  const section = (heading,body,anchor='',className='') => '<section' +
    (anchor ? ' id="'+anchor+'"' : '') + (className ? ' class="'+className+'"' : '') +
    '><h2'+(heading==='creatorHeading' ? ' id="about-the-creator"' : '')+'>' + ui(heading) + '</h2>' + body + '</section>';
  const source = '<a href="'+inspirationUrl+'" target="_blank" rel="noopener noreferrer" aria-describedby="source-tab"><span lang="en" dir="ltr">Save the Pacific Northwest Tree Octopus</span></a> <small id="source-tab">('+ui('sourceNewTab')+')</small>';
  if(id === 'about-project-c-26'){
    const featureList = ['Photos','Languages','Timeline','Visitors','Tools','Tour','Craft','Technology','Music','Devices'];
    return '<div class="article-body about-story">' +
      section('projectOverview',paragraphs('projectOverview1','projectOverview2')) +
      section('projectOrigin',paragraphs(...sequence('projectOrigin',4))) +
      section('education',paragraphs(...sequence('education',4))) +
      section('development',paragraphs('development1','development2','currentIncludes') + '<ul>' +
        featureList.map(feature=>'<li>'+ui('feature'+feature)+'</li>').join('') + '</ul>') +
      section('inspiration','<p>'+source+'</p>'+paragraphs('inspiration1','inspiration2')) +
      section('privacyTitle',paragraphs('privacyFiction','privacyArchive','privacyMetadata','privacyCollege','privacyLocal','privacyPortrait'),'privacy') +
      section('creatorHeading',paragraphs('creatorOverview1','creatorOverview2') +
        '<p><a class="action primary" href="'+href('about-the-creator')+'">'+ui('meetCreator')+'</a></p>') + '</div>';
  }

  const portrait = asset(portraitFile);
  const image = '<img src="'+portrait+'" width="1086" height="1448" alt="'+ui('portraitAlt')+'">';
  return '<div class="creator-feature"><figure class="creator-portrait">' +
    '<a id="creator-portrait-link" href="'+portrait+'" aria-label="'+ui('portraitOpen')+'" aria-describedby="creator-caption">'+image+'</a>' +
    '<figcaption id="creator-caption">'+ui('portraitCaption')+'</figcaption></figure>' +
    '<div class="creator-intro"><p class="record-label">'+ui('creatorRole')+'</p><p class="standfirst">'+ui('creatorIntro')+'</p>' +
    '<div class="contact-actions"><a class="action primary" href="mailto:'+email+'">'+ui('contact')+'</a>' +
    '<button id="copy-creator-email" type="button" hidden>'+ui('copyEmail')+'</button>' +
    '<a class="action" href="'+repository+'">'+ui('repository')+'</a></div>' +
    '<p><bdi id="creator-email">'+email+'</bdi></p><p id="email-status" role="status"></p></div></div>' +
    '<dialog id="creator-lightbox" aria-labelledby="creator-lightbox-title"><div class="creator-lightbox-bar"><strong id="creator-lightbox-title">'+
    ui('portraitTitle')+'</strong><form method="dialog"><button type="submit" autofocus>'+ui('close')+'</button></form></div>'+
    '<div class="creator-lightbox-image"></div></dialog><div class="article-body about-story">' +
    section('journey',paragraphs(...sequence('journey',3))) +
    section('idea',paragraphs(...sequence('idea',3))) +
    section('philosophy',paragraphs(...sequence('philosophy',4))) +
    section('thanksHeading',paragraphs(...sequence('thanks',9)) +
      '<figure class="creator-quotation"><blockquote><p>'+ui('quote')+'</p></blockquote>' +
      '<figcaption><bdi class="signature" lang="en" dir="ltr">— Nima Dirmina</bdi></figcaption></figure>','acknowledgement','creator-acknowledgement') +
    section('credits',paragraphs('credits1')+'<p>'+ui('sourceCredit')+'<br>'+source+'</p>'+
      paragraphs('credits2','credits3','closing')+'<p class="signature"><bdi lang="en" dir="ltr">Nima Dirmina</bdi></p>') + '</div>';
}
