'use strict';

(async () => {
  const primary = document.currentScript.src;
  const match = location.pathname.match(/^\/coventry-alien\/([a-z]+)\//);
  const choice = [...document.querySelectorAll('.languages a')].find(anchor => anchor.dataset.language === match?.[1] && anchor.dataset.language !== 'en');
  if(choice){
    try {
      const response = await fetch(choice.href);
      if(response.ok){
        const translated = new DOMParser().parseFromString(await response.text(),'text/html');
        const localized = translated.documentElement;
        document.documentElement.lang = localized.lang;
        document.documentElement.dir = localized.dir;
        document.title = translated.title;
        document.querySelector('meta[name=description]').content = translated.querySelector('meta[name=description]').content;
        document.body.replaceWith(document.importNode(translated.body,true));
      }
    } catch { /* The English 404 remains usable if the translation cannot load. */ }
  }
  const shared = document.createElement('script');
  shared.src = new URL('archive.js',primary);
  document.head.append(shared);
})();
