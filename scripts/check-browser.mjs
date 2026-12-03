import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.C26_PLAYWRIGHT || 'playwright');
const expectedPhotos = 47;
const base = process.argv[2] || 'http://127.0.0.1:8126/coventry-alien/';
const screenshotMode = process.argv[2] ? 'live' : 'local';
const output = fileURLToPath(new URL('../qa-output/version-6-' + screenshotMode + '/',import.meta.url));
await mkdir(output,{recursive:true});
let server;
let browser;
const editions = {
  en:{lang:'en-GB',dir:'ltr',query:'Ilex',hit:'the-three-visitors'},
  fa:{lang:'fa',dir:'rtl',query:'ايلكس',hit:'the-three-visitors'},
  ar:{lang:'ar',dir:'rtl',query:'ايلكس',hit:'the-three-visitors'},
  ru:{lang:'ru',dir:'ltr',query:'Илекс',hit:'the-three-visitors'},
  ro:{lang:'ro',dir:'ltr',query:'incarcatura',hit:'the-mysterious-cargo'}
};
const localeOf = relative => Object.keys(editions).find(code => code !== 'en' && relative.startsWith(code + '/')) || 'en';
const deployBase = 'https://dirminam.github.io/coventry-alien/';
const asLocal = url => base + url.slice(deployBase.length);
const widths = [[1440,1000,'desktop'],[768,1024,'tablet'],[390,844,'mobile']];
const fail = [];
const files = new Set(['sitemap.xml','robots.txt','assets/images/c26-social.png'].map(file => base + file));
const fragments = new Set();
const external = new Set();
const allIds = new Map();
const metrics = [];
const themes = ['extraterrestrial','dark','archive'];
let navigations = 0;
let themeChecks = 0;
let breakpointChecks = 0;
const breakpoints=[320,375,390,430,768,1024,1440,1920];

function monitor(page){
  page.on('pageerror',error => fail.push(error.message + ' — ' + page.url()));
  page.on('console',message => { if(message.type() === 'error') fail.push(message.text() + ' — ' + page.url()); });
}
function wrapHref(url){
  const parsed = new URL(url);
  const fragment = parsed.hash;
  parsed.hash = '';
  files.add(parsed.href);
  if(fragment) fragments.add(url);
}
function numbers(value){
  return [...value.matchAll(/[\p{Nd}]+/gu)].map(match => Number(match[0].replace(/[٠-٩۰-۹]/g,digit => String(digit.codePointAt(0)&15))));
}
async function inspect(page,url,label){
  const code = localeOf(url.slice(base.length));
  const edition = editions[code];
  const response = await page.goto(url,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200,url);
  await page.locator('#search-open').waitFor({state:'visible'});
  navigations++;
  const relative = url.slice(base.length);
  const home = relative === '' || relative === code + '/';
  const layout = await page.evaluate(() => {
    const sidebar = document.querySelector('#section-nav');
    const main = document.querySelector('main');
    return {
      width:innerWidth, scroll:document.documentElement.scrollWidth, lang:document.documentElement.lang, dir:document.documentElement.dir,
      menu:!sidebar.hidden, mainX:main.getBoundingClientRect().x, sideX:sidebar.getBoundingClientRect().x,
      heading:document.querySelector('main h1')?.innerText || ''
    };
  });
  assert.equal(layout.lang,edition.lang,url);
  assert.equal(layout.dir,edition.dir,url);
  assert.ok(layout.heading,url);
  assert.ok(layout.scroll<=layout.width,label+' horizontal overflow '+url);
  if (label !== 'mobile') {
    assert.ok(layout.menu,url);
    if(!home) assert.equal(layout.sideX > layout.mainX,edition.dir === 'rtl',url);
  } else assert.equal(layout.menu,false,url);
  const checks = await page.evaluate((choices) => {
    const select = document.getElementById('theme-select');
    const root = document.documentElement;
    const styles = [];
    for(const theme of choices){
      select.value = theme;
      select.dispatchEvent(new Event('change',{bubbles:true}));
      styles.push([root.dataset.theme,root.scrollWidth,innerWidth,getComputedStyle(document.querySelector('main h1')).color]);
    }
    select.value = choices[0];
    select.dispatchEvent(new Event('change',{bubbles:true}));
    return styles;
  },themes);
  assert.deepEqual(checks.map(check=>check[0]),themes,url);
  assert.ok(checks.every(([,extent,viewport])=>extent<=viewport),label+' theme overflow '+url);
  assert.ok(new Set(checks.map(check=>check[3])).size>=2,url);
  themeChecks += checks.length;
  if(home || relative.endsWith('photographic-archive.html')){
    if (label === 'mobile' || label === 'desktop') {
      const archive = relative.endsWith('.html');
      await page.evaluate(async () => {
        const image = document.querySelector('main img');
        if(image){ image.loading = 'eager'; await image.decode(); }
      });
      await page.screenshot({path:output + code + '-' + label + (archive ? '-archive.png' : '-home.png')});
      if(!archive && label === 'mobile') metrics.push(await page.evaluate(() => {
        const image = document.querySelector('.mission-hero img');
        const assets = performance.getEntriesByType('resource');
        const navigation = performance.getEntriesByType('navigation')[0];
        return {locale:document.documentElement.lang, requests:assets.length,
          assetKB:Math.round(assets.reduce((total,entry) => total + entry.encodedBodySize,0)/1024),
          hero:new URL(image.currentSrc).pathname.split('/').slice(-2).join('/'),
          heroKB:Math.round((assets.find(entry => entry.name === image.currentSrc)?.encodedBodySize || 0)/1024),
          domReadyMs:Math.round(navigation.domContentLoadedEventEnd)};
      }));
    }
  }
  if(label!=='desktop') return;
  if(process.env.C26_BREAKPOINT_MATRIX){
    const original=page.viewportSize();
    for(const width of breakpoints){
      await page.setViewportSize({width,height:width<=430?844:1000});
      const extent=await page.evaluate(()=>document.documentElement.scrollWidth);
      assert.ok(extent<=width, 'Horizontal overflow at '+width+' ('+extent+') on '+url);
      breakpointChecks++;
    }
    await page.setViewportSize(original);
  }
  const data = await page.evaluate(() => {
    const ims = [...document.querySelectorAll('img')];
    return {
      canonical:document.querySelector('[rel=canonical]')?.href,
      alternates:[...document.querySelectorAll('[rel=alternate][hreflang]')].map(item => [item.hreflang,item.href]),
      refs:[...document.querySelectorAll('a[href],link[href],script[src],img[src]')].filter(item => !item.matches('[rel=canonical],[rel=alternate]')).map(item => item.href || item.src),
      ids:[...document.querySelectorAll('[id]')].map(item => item.id),
      switches:[...document.querySelectorAll('.languages a')].map(item => [item.dataset.language,item.href,item.getAttribute('aria-current')]),
      meta:document.querySelector('meta[name=description]')?.content || '',
      emptyAlts:ims.filter(item => !item.hasAttribute('alt') || (!item.closest('.identity,.header-brand,footer,.monogram') && !item.alt.trim() && !item.classList.contains('brand-emblem') && !item.src.endsWith('/c26.svg'))).length,
      social:document.querySelector('meta[property="og:image"]')?.content,
      structured:JSON.parse(document.querySelector('[type="application/ld+json"]').textContent),
      shipEngine:!!document.querySelector('script[src$="spacecraft.js"]'),
      captions:document.querySelectorAll('main figcaption').length,
      images:ims.length,
      text:document.querySelector('main').innerText
    };
  });
  assert.equal(asLocal(data.canonical),url);
  assert.equal(data.alternates.length,6,url);
  assert.deepEqual(data.alternates.map(item => item[0]),[...Object.values(editions).map(value=>value.lang),'x-default'],url);
  assert.equal(data.switches.length,5,url);
  assert.equal(data.switches.filter(item => item[2] === 'true')[0][0],code,url);
  assert.ok(data.meta.length>26,url);
  assert.equal(data.structured.inLanguage,edition.lang,url);
  assert.equal(data.structured.author.name,'Nima Dirmina',url);
  assert.equal(data.social,deployBase+'assets/images/c26-social.png',url);
  assert.equal(data.shipEngine,relative.endsWith('/spacecraft.html'),url);
  assert.equal(data.emptyAlts,0,url);
  assert.equal(data.ids.length,new Set(data.ids).size,url);
  if(code==='fa' || code==='ar') assert.match(data.text,/\p{Script=Arabic}/u,url);
  if(code==='ru') assert.match(data.text,/\p{Script=Cyrillic}/u,url);
  if(code!=='en') assert.doesNotMatch(data.text,/Educational fiction|Additional photographic records|Related articles|Photographic Archive/,url);
  allIds.set(url,data.ids);
  if(url.endsWith('/')) allIds.set(url+'index.html',data.ids);
  for(const value of data.refs){
    if(value.startsWith(base)) wrapHref(value);
    else if(/^https?:/.test(value)) external.add(value);
  }
  if(relative.endsWith('photographic-archive.html')){
    const count = await page.locator('.archive-item').count();
    assert.equal(count,expectedPhotos,url);
    if(code === 'en') await page.locator('.archive-item img').evaluateAll(async images => {
      images.forEach(image => { image.loading = 'eager'; });
      await Promise.all(images.map(image => image.decode()));
    });
  }
}
async function search(page,query){
  if(!(await page.locator('#search-overlay').isVisible())) await page.locator('#search-open').click();
  const input = page.locator('#site-query');
  await input.fill(query);
  await input.press('Enter');
  await page.waitForFunction(() => document.querySelector('#search-count').textContent.trim().length>0);
}
async function testFeatures(code,edition){
  const locale = base + (code === 'en' ? '' : code+'/');
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  monitor(page);
  await page.goto(locale);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')),'#main');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash,'#main');
  await page.locator('#nav-toggle').click();
  const drawer=page.locator('#mobile-drawer');
  await drawer.waitFor();
  const firstGroup=drawer.locator('#drawer-nav details').first();
  if(!await firstGroup.evaluate(node=>node.open))await firstGroup.locator('summary').click();
  assert.ok(await drawer.locator('#drawer-nav a').first().isVisible(),code);
  await drawer.locator('#drawer-nav a').first().focus();
  await page.keyboard.press('Escape');
  await drawer.waitFor({state:'hidden'});
  assert.ok(await page.locator('#section-nav').isHidden(),code);
  assert.equal(await page.evaluate(() => document.activeElement.id),'nav-toggle',code);
  await search(page,edition.query);
  assert.ok(await page.locator('#search-results a[href*='+edition.hit+']').count() > 0,code);
  const filter = page.locator('#search-category');
  assert.ok(await filter.locator('option').count()>4,code);
  const kinds = await filter.locator('option').evaluateAll(options=>options.map(option=>option.value));
  await filter.selectOption(kinds[1]);
  assert.ok((await page.locator('#search-results li .record-label').allTextContents()).every(kind=>kind===kinds[1]),code);
  await filter.selectOption('');
  await page.locator('#site-query').fill(edition.query);
  await page.locator('#search-suggestions option').first().waitFor({state:'attached'});
  await page.locator('#close-search').click();
  await search(page,'xyzzy999');
  assert.equal(await page.locator('#search-results li').count(),0,code);
  await page.locator('#close-search').click();
  await search(page,'C26-47');
  assert.ok(await page.locator('#search-results a[href$="#C26-47"]').count(),code);
  await page.locator('#close-search').click();
  await search(page,'C26-17');
  assert.ok(await page.locator('#search-results mark').count(),code);
  await page.locator('#search-results a[href$="#C26-17"]').first().click();
  assert.ok(page.url().endsWith('/photographic-archive.html#C26-17'),code);
  await page.locator('#category').selectOption('Spacecraft');
  assert.equal(await page.locator('.archive-item:visible').count(),10,code);
  assert.deepEqual(numbers(await page.locator('#photo-count').textContent()),[10],code);
  await page.locator('#photo-order').selectOption('desc');
  await page.locator('#photo-view').selectOption('index');
  assert.equal(await page.locator('#archive-grid').getAttribute('data-view'),'index',code);
  const imageLink = page.locator('.archive-item:visible .enlarge').first();
  assert.equal(await page.locator('.archive-item:visible').first().getAttribute('id'),'C26-21');
  await imageLink.focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('#lightbox').isVisible(),code);
  await page.keyboard.press(edition.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
  assert.deepEqual(numbers(await page.locator('#photo-position').textContent()),[2,10],code);
  await page.locator('#previous-photo').click();
  assert.deepEqual(numbers(await page.locator('#photo-position').textContent()),[1,10],code);
  assert.ok(await page.locator('#image-stage img').evaluate(image => image.decode().then(() => image.naturalWidth >= 1086)),code);
  await page.locator('#zoom').click();
  assert.equal(await page.locator('#zoom').getAttribute('aria-pressed'),'true',code);
  await page.locator('#zoom').click();
  await page.locator('#image-stage').evaluate(stage => {
    const bounds = stage.getBoundingClientRect();
    const touch = (identifier,x) => new Touch({identifier,target:stage,clientX:bounds.left+x,clientY:bounds.top+120});
    const dispatch = (type,touches) => stage.dispatchEvent(new TouchEvent(type,{touches,bubbles:true,cancelable:true}));
    dispatch('touchstart',[touch(1,90),touch(2,160)]);
    dispatch('touchmove',[touch(1,65),touch(2,185)]);
    dispatch('touchend',[]);
  });
  assert.equal(await page.locator('#zoom').getAttribute('aria-pressed'),'true',code);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.matches('.enlarge'));
  await page.locator('#clear-archive').click();
  await page.locator('#photo-query').fill('xyzzy999');
  assert.ok(await page.locator('#photo-empty').isVisible(),code);
  await page.locator('#photo-query').fill('C26-17');
  assert.equal(await page.locator('.archive-item:visible').count(),1,code);
  await page.locator('.archive-item:visible summary').click();
  await page.locator('.archive-item:visible .location a').click();
  assert.ok(page.url().endsWith('#phase-14'),code);
  assert.ok(await page.locator('#phase-14 details').evaluate(element=>element.open),code);
  await page.locator('#phase-14 .phase-adjacent a').last().click();
  assert.ok(page.url().endsWith('#phase-15'),code);
  await page.waitForFunction(()=>document.querySelector('#phase-15 details').open);
  await page.locator('#period').selectOption('Midday');
  assert.equal(await page.locator('.phase-list > li:visible').count(),2,code);
  await page.locator('#expand-phases').click();
  assert.equal(await page.locator('.phase-list > li:visible details[open]').count(),2,code);
  await page.goto(locale+'pages/frequently-asked-questions.html#faq-2');
  await page.waitForFunction(() => document.querySelector('#faq-2').open);
  await page.locator('footer a[href$="about-the-creator.html"]').first().click();
  assert.ok(await page.locator('#creator-email').isVisible(),code);
  const next = Object.keys(editions)[(Object.keys(editions).indexOf(code)+1)%5];
  await page.locator('.header-pop:not(.settings-pop) summary').click();
  await page.locator('.languages [data-language='+next+']').click();
  assert.ok(page.url().endsWith('about-the-creator.html'),code);
  assert.equal(await page.locator('html').getAttribute('lang'),editions[next].lang,code);
  assert.equal(await page.evaluate(()=>localStorage.getItem('c26-language')),next,code);
  await page.goto(base);
  if(next!=='en') await page.waitForURL(base+next+'/');
  await page.goto(locale+'index.html');
  assert.equal(await page.locator('html').getAttribute('lang'),edition.lang,code);
  await page.close();
}
async function testExperience(code,edition){
  const locale = base+(code==='en'?'':code+'/');
  const page = await browser.newPage({viewport:{width:1230,height:850}});
  monitor(page);
  const context = page.context();
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin});
  await page.goto(locale+'index.html');
  await page.locator('.settings-pop > summary').click();
  await page.locator('#theme-select').selectOption('archive');
  assert.equal(await page.locator('html').getAttribute('data-theme'),'archive',code);
  await page.reload();
  assert.equal(await page.locator('#theme-select').inputValue(),'archive',code);
  const firstMenu = page.locator('.mission-nav summary').first();
  await firstMenu.focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('.mission-nav details').first().evaluate(item=>item.open),code);
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('.mission-nav details').first().evaluate(item=>!item.open),code);
  if(code==='en') await page.screenshot({path:output+'en-desktop-archive-theme.png'});
  await page.locator('.settings-pop > summary').click();
  await page.locator('#theme-select').selectOption('dark');
  if(code==='en') await page.screenshot({path:output+'en-desktop-dark-theme.png'});
  await page.locator('#theme-select').selectOption('extraterrestrial');
  await page.locator('#music-player summary').click();
  const audio = page.locator('#audio-toggle');
  assert.equal(await audio.getAttribute('aria-pressed'),'false',code);
  await audio.click();
  await page.locator('#audio-toggle[aria-pressed="true"]').waitFor();
  const media=page.locator('#ambient-track');
  await page.waitForFunction(()=>document.getElementById('ambient-track').currentTime>.2);
  assert.ok(await media.evaluate(track=>!track.paused&&track.loop&&track.duration>130),code);
  await page.locator('#music-mute').click();
  assert.ok(await media.evaluate(track=>track.muted),code);
  await page.locator('#music-mute').click();
  await page.locator('#audio-volume').fill('23');
  await page.waitForFunction(()=>Math.abs(document.getElementById('ambient-track').volume-.23)<.015);
  await media.evaluate(track=>{track.currentTime=track.duration-.25;});
  await page.waitForFunction(()=>{const track=document.getElementById('ambient-track');return track.currentTime>.1&&track.currentTime<1&&!track.paused;});
  assert.equal(await page.locator('#ambient-track').count(),1,code);
  await page.locator('#music-next').click();
  await page.waitForFunction(()=>{const a=document.getElementById('ambient-track');return a.currentSrc.endsWith('unknown-frequency.mp3')&&!a.paused&&a.currentTime>.1;});
  await audio.click();
  await page.locator('#audio-toggle[aria-pressed="false"]').waitFor();
  await page.waitForFunction(()=>document.getElementById('ambient-track').paused);
  await page.locator('.settings-pop > summary').click();
  await page.goto(locale+'pages/spacecraft.html');
  const ship=page.locator('#ship-canvas');
  await ship.waitFor();
  const start=await ship.getAttribute('data-pose');
  await ship.focus();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await ship.getAttribute('data-pose'),start,code);
  const pose=await ship.getAttribute('data-pose');
  const bounds=await ship.boundingBox();
  await page.mouse.move(bounds.x+bounds.width*.49,bounds.y+bounds.height*.47);
  await page.mouse.down();
  await page.mouse.move(bounds.x+bounds.width*.66,bounds.y+bounds.height*.48,{steps:4});
  await page.mouse.up();
  assert.notEqual(await ship.getAttribute('data-pose'),pose,code);
  const zoomBefore=await ship.getAttribute('data-pose');
  await page.locator('[data-ship="in"]').click();
  assert.notEqual(await ship.getAttribute('data-pose'),zoomBefore,code);
  await page.locator('[data-ship="cargo"]').click();
  assert.equal(await page.locator('[data-ship="cargo"]').getAttribute('aria-pressed'),'true',code);
  await page.locator('[data-ship="cloak"]').click();
  await page.waitForFunction(()=>document.getElementById('ship-canvas').dataset.opacity==='0.18');
  await page.emulateMedia({reducedMotion:'reduce'});
  const motion = await page.evaluate(()=>getComputedStyle(document.body,'::before').animationName);
  assert.equal(motion,'none',code);
  await page.locator('[data-ship="reset"]').click();
  assert.equal(await ship.getAttribute('data-opacity'),'1.00',code);
  await page.locator('[data-ship="cloak"]').click();
  assert.equal(await ship.getAttribute('data-opacity'),'0.18',code);
  await page.locator('[data-ship="reset"]').click();
  if(code==='en') await page.screenshot({path:output+'en-desktop-spacecraft.png'});
  await page.goto(locale+'pages/technology-lab.html#lab-drive');
  assert.equal(await page.locator('#lab-system').inputValue(),'drive',code);
  assert.equal(await page.locator('.lab-system:visible').count(),1,code);
  assert.equal(await page.locator('.lab-system').count(),8,code);
  await page.locator('#lab-system').selectOption('energy');
  await page.locator('#lab-level').fill('89');
  assert.equal(await page.locator('#lab-energy').evaluate(section=>section.style.getPropertyValue('--intensity')),'0.89',code);
  await page.goto(locale+'pages/the-signal.html');
  assert.ok(await page.locator('#signal-glyphs svg').count()>=25,code);
  await page.locator('#signal-answer').fill('xyzzy99');
  await page.locator('#signal-answer').press('Enter');
  assert.ok(await page.locator('#signal-status').textContent(),code);
  assert.equal(await page.locator('#signal-solution').evaluate(item=>item.open),false,code);
  const text=await page.locator('#signal-plaintext').textContent();
  await page.locator('#signal-answer').fill(text.trim().split(/\s+/u)[0]);
  await page.locator('#signal-answer').press('Enter');
  assert.ok(await page.locator('#signal-solution').evaluate(item=>item.open),code);
  await page.locator('#signal-input').fill(text.slice(0,14));
  assert.ok(await page.locator('#signal-output svg').count()>=5,code);
  await page.goto(locale+'pages/about-the-creator.html');
  assert.equal(await page.locator('main a[href^="mailto:"]').getAttribute('href'),'mailto:dirminam@hotmail.com',code);
  await page.locator('#copy-creator-email').click();
  await page.waitForFunction(()=>document.getElementById('email-status').textContent.length>0);
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'dirminam@hotmail.com',code);
  await page.goto(locale+'pages/about-project-c-26.html#about-the-creator');
  assert.ok(await page.locator('#about-the-creator').isVisible(),code);
  await page.goto(locale+'pages/photographic-archive.html');
  const access=await context.newCDPSession(page);
  const {nodes}=await access.send('Accessibility.getFullAXTree');
  assert.ok(nodes.some(node=>!node.ignored&&node.role?.value==='main'),code);
  assert.ok(nodes.filter(node=>!node.ignored&&['searchbox','combobox'].includes(node.role?.value)).every(node=>node.name?.value),code);
  assert.equal(await page.locator('html').getAttribute('dir'),edition.dir,code);
  await page.close();
}
async function testOrbit(code){
  const locale=base+(code==='en'?'':code+'/');
  const page=await browser.newPage({viewport:{width:320,height:720},isMobile:true,hasTouch:true});
  monitor(page);
  const visit=slug=>page.goto(locale+'pages/'+slug+'.html');
  await visit('mission-control');
  await page.locator('#stage-position').fill('18');
  assert.ok(await page.locator('[data-stage="18"] a[href$="#C26-34"]').isVisible(),code);
  await page.locator('#stage-position').fill('20');
  assert.equal(await page.locator('[data-stage]:visible').getAttribute('data-stage'),'20',code);
  await visit('c-26-intelligence');
  await page.locator('#assistant-query').fill(await page.locator('[data-topic] summary').first().textContent());
  await page.locator('#assistant-query').press('Enter');
  assert.equal(await page.locator('#assistant-status a').count(),1,code);
  await page.locator('#assistant-query').fill('xyzzy999');
  await page.locator('#assistant-query').press('Enter');
  assert.equal(await page.locator('#assistant-status a').count(),0,code);
  await page.locator('#assistant-query').fill('C26-34');
  await page.locator('#assistant-query').press('Enter');
  assert.ok(await page.locator('#assistant-status a[href$="#C26-34"]').isVisible(),code);
  await page.goto(locale+'pages/investigation-timeline.html#phase-18');
  assert.ok(await page.locator('#phase-18 a[href$="#C26-34"]').isVisible(),code);
  await visit('evidence-scanner');
  await page.locator('#scan-select').selectOption('34');
  assert.ok(await page.locator('#scan-C26-34').isVisible(),code);
  await page.locator('#scan-brightness').fill('125');
  assert.match(await page.locator('[data-scan]:visible img').getAttribute('style'),/1.25/);
  await page.locator('#scan-reset').click();
  assert.equal(await page.locator('#scan-brightness').inputValue(),'100');
  await visit('secret-files');
  const documentFile=page.locator('.secret-document').first();
  await documentFile.locator('summary').click();
  assert.ok(await documentFile.locator('a').isVisible(),code);
  await page.locator('#file-answer').fill('C26-13');
  await page.locator('#file-answer').press('Enter');
  assert.ok(await page.locator('#file-solution').evaluate(node=>node.open),code);
  await visit('mission-map');
  await page.locator('[data-point]').last().click();
  assert.equal(await page.locator('[data-point]').last().getAttribute('aria-current'),'location');
  await visit('spacecraft');
  await page.locator('#ship-intensity').fill('100');
  await page.waitForFunction(()=>document.querySelector('#ship-canvas').dataset.opacity==='0.03');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.locator('#ship-intensity').inputValue(),'100',code);
  assert.equal(await page.locator('#ship-canvas').getAttribute('data-opacity'),'0.03',code);
  await visit('the-signal');
  await page.locator('#signal-input').fill('abc');
  const encoded=await page.locator('#signal-ids').textContent();
  await page.locator('#signal-codes').fill(encoded);
  assert.equal((await page.locator('#signal-decoded').textContent()).toLowerCase(),'abc',code);
  for(const width of [320,375,390,430,768,1024,1440]){
    await page.setViewportSize({width,height:800});
    for(const slug of ['mission-control','evidence-scanner','mission-map','about-the-creator']){
      await visit(slug);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),code+' '+width+' '+slug);
    }
  }
  await page.close();
}
async function testImmersive(code,edition){
  const locale=base+(code==='en'?'':code+'/');
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  monitor(page);
  await page.goto(locale+'pages/virtual-mission-tour.html');
  assert.equal(await page.locator('.tour-scene').count(),19,code);
  await page.locator('#tour-next').click();
  assert.equal(await page.locator('.tour-scene:visible').getAttribute('id'),'scene-2',code);
  await page.locator('.tour-hotspot:visible').click();
  assert.ok(await page.locator('.tour-note:visible').evaluate(note=>note.open),code);
  await page.locator('#tour-chapter').selectOption('18');
  assert.equal(await page.locator('.tour-scene:visible').getAttribute('id'),'scene-19',code);
  await page.locator('#tour-expand').click();
  assert.ok(await page.locator('.tour-modal[open]').isVisible(),code);
  if(code==='en'||code==='fa') await page.screenshot({path:output+code+'-tour-mobile.png'});
  await page.keyboard.press('Escape');
  await page.locator('.tour-modal').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement.id),'tour-expand',code);
  await page.goto(locale+'pages/virtual-mission-tour.html');
  assert.equal(await page.locator('#tour-chapter').inputValue(),'18',code);
  await page.goto(locale+'pages/visitor-reconstruction.html');
  const canvas=page.locator('#visitor-canvas');
  await canvas.waitFor();
  await page.locator('#visitor-subject').selectOption('venn');
  assert.equal(await canvas.getAttribute('data-mode'),'venn');
  await page.locator('[data-model="side"]').click();
  assert.equal(await canvas.getAttribute('data-angle'),'1.57');
  await page.locator('[data-model="rear"]').click();
  assert.equal(await canvas.getAttribute('data-angle'),'3.14');
  await page.locator('#visitor-compare').check();
  assert.equal(await canvas.getAttribute('data-mode'),'comparison');
  const pixel=await canvas.evaluate(node=>{
    const gl=node.getContext('webgl');
    const buffer=new Uint8Array(4);
    gl.readPixels(Math.round(node.width*.5),Math.round(node.height*.78),1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
    return gl.getError();
  });
  assert.equal(pixel,0,code);
  await page.locator('[data-model="fullscreen"]').click();
  assert.ok(await page.locator('.visitor-modal[open]').isVisible());
  if(code==='en'||code==='fa')await page.screenshot({path:output+code+'-viewer-mobile.png'});
  await page.keyboard.press('Escape');
  await page.locator('.visitor-modal').waitFor({state:'hidden'});
  await page.close();
}
async function testSoundOwnership(){
  const context=await browser.newContext({reducedMotion:'reduce'});
  const pages=[await context.newPage(),await context.newPage()];
  for(const page of pages){
    monitor(page);
    await page.goto(base+'index.html');
    await page.locator('.settings-pop > summary').click();
    await page.locator('#music-player summary').click();
    await page.locator('#audio-toggle').click();
    await page.waitForFunction(()=>document.querySelector('audio').currentTime>.15);
  }
  await pages[0].waitForFunction(()=>document.querySelector('audio').paused);
  assert.ok(await pages[1].locator('audio').evaluate(audio=>!audio.paused));
  await context.close();
}
async function testLandscape(){
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  monitor(page);
  let count=0;
  for(const code of Object.keys(editions)){
    const locale=base+(code==='en'?'':code+'/');
    for(const target of ['index.html','pages/photographic-archive.html','pages/spacecraft.html','pages/the-signal.html','pages/about-the-creator.html']){
      await page.goto(locale+target,{waitUntil:'domcontentloaded'});
      assert.ok(await page.locator('#nav-toggle').isVisible(),code+' '+target);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),code+' '+target);
      count++;
    }
    if(code==='ar') await page.screenshot({path:output+'ar-mobile-landscape-creator.png'});
  }
  await page.close();
  return count;
}
async function testComparison(){
  const archive=base+'pages/photographic-archive.html';
  const page=await browser.newPage();
  const fixture='<details id="comparison-fixture"><summary>Comparison test fixture</summary><div class="comparison"><p>Static fixture</p></div><div class="slider-compare" hidden><div class="slider-frames"></div><label>Comparison<input type="range" min="0" max="100" value="50"></label></div></details>';
  await page.route(archive,async route=>{
    const response=await route.fetch();
    const html=await response.text();
    await route.fulfill({response,body:html.replace('</article>',fixture+'</article>')});
  });
  await page.goto(archive);
  const panel=page.locator('#comparison-fixture');
  await panel.locator('summary').click();
  assert.ok(await panel.locator('.comparison').isHidden());
  assert.ok(await panel.locator('.slider-compare').isVisible());
  await panel.locator('input').focus();
  await page.keyboard.press('End');
  assert.equal(await panel.locator('.slider-compare').evaluate(node=>node.style.getPropertyValue('--split')),'100%');
  await page.keyboard.press('Home');
  assert.equal(await panel.locator('.slider-compare').evaluate(node=>node.style.getPropertyValue('--split')),'0%');
  await page.close();
}
async function testOfflineAndFallback(){
  const page=await browser.newPage();
  await page.goto(base+'index.html');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  const record=base+'fa/pages/ilex.html';
  assert.ok(await page.evaluate(async()=> (await caches.keys()).includes('c26-pages-6.0.0')));
  await page.goto(record);
  await page.waitForFunction(async url=>!!await caches.match(url),record);
  await page.context().setOffline(true);
  await page.goto(record);
  assert.equal(await page.locator('html').getAttribute('lang'),'fa');
  assert.ok(await page.locator('.dossier').isVisible());
  await page.close();
  const staticPage=await browser.newPage({javaScriptEnabled:false});
  await staticPage.goto(base+'pages/spacecraft.html');
  assert.ok(await staticPage.locator('#ship-fallback').isVisible());
  assert.ok(await staticPage.locator('#ship-canvas').isHidden());
  await staticPage.goto(base+'pages/visitor-reconstruction.html');
  assert.ok(await staticPage.locator('#visitor-fallback').isVisible());
  await staticPage.goto(base+'pages/the-signal.html');
  await staticPage.locator('#signal-solution summary').click();
  assert.ok(await staticPage.locator('#signal-plaintext').isVisible());
  await staticPage.close();
}
try {
  if(!process.argv[2]){
    process.env.C26_PORT = '8126';
    ({server} = await import('./serve.mjs'));
    if(!server.listening) await new Promise((resolve,reject)=>server.once('listening',resolve).once('error',reject));
  }
  const sitemap = await (await fetch(base+'sitemap.xml')).text();
  const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>asLocal(match[1]));
  assert.equal(routes.length,165);
  assert.equal(routes.length,new Set(routes).size);
  assert.equal((sitemap.match(/<xhtml:link /g)||[]).length,165*6);
  browser = await chromium.launch({executablePath:process.env.C26_BROWSER || undefined});
  if(process.env.C26_QUICK_QA){
    for(const [code,edition] of Object.entries(editions)){
      if(process.env.C26_QUICK_QA !== 'all' && code !== process.env.C26_QUICK_QA) continue;
      await testFeatures(code,edition);
      await testExperience(code,edition);
      await testOrbit(code);
      await testImmersive(code,edition);
      console.log('Feature checks passed: '+code);
    }
    assert.deepEqual(fail,[]);
  } else {
  for(const [width,height,label] of widths){
    const page = await browser.newPage({viewport:{width,height},hasTouch:label==='mobile',isMobile:label==='mobile'});
    monitor(page);
    for(const url of routes) await inspect(page,url,label);
    await page.close();
  }
  for(const href of fragments){
    const url = new URL(href);
    const id = url.hash.slice(1);
    url.hash = '';
    assert.ok(allIds.get(url.href)?.includes(id),'Broken fragment: '+href);
  }
  const archiveSizes = ['full/','','thumbs/'];
  const englishArchive = await (await fetch(base+'pages/photographic-archive.html')).text();
  const fullPhotoFiles = [...englishArchive.matchAll(/href="\.\.\/assets\/images\/full\/([^"]+)"/g)].map(match=>match[1]);
  assert.equal(fullPhotoFiles.length,expectedPhotos);
  for(const prefix of archiveSizes) for(const filename of fullPhotoFiles) files.add(base+'assets/images/'+prefix+filename);
  for(const code of Object.keys(editions)) files.add(code==='en' ? base+'assets/js/search-index.js' : base+code+'/search-index.js');
  files.add(base+'sw.js');
  for(const track of ['beyond-the-signal','unknown-frequency','return-to-the-stars'])files.add(base+'assets/audio/'+track+'.mp3');
  files.add(base+'assets/images/c26-arrival-900.webp');
  files.add(base+'assets/images/c26-arrival-540.webp');
  files.add(base+'assets/icons/mobile-512.png');
  const fileList = [...files];
  for(let i=0;i<fileList.length;i+=8) await Promise.all(fileList.slice(i,i+8).map(async url => {
    assert.equal((await fetch(url,{method:'HEAD'})).status,200,url);
  }));
  await Promise.all([...external].map(async url => {
    const response = await fetch(url,{signal:AbortSignal.timeout(20000)});
    assert.ok(response.ok,url+' returned '+response.status);
  }));
  for(const [code,edition] of Object.entries(editions)) {
    await testFeatures(code,edition);
    await testExperience(code,edition);
    await testOrbit(code);
      await testImmersive(code,edition);
  }
  const landscapeChecks=await testLandscape();
  await testSoundOwnership();
  await testComparison();
  await testOfflineAndFallback();
  assert.deepEqual(fail,[]);
  const page = await browser.newPage();
  assert.equal((await page.goto(base+'no-such/page.html')).status(),404);
  for(const [code,edition] of Object.entries(editions)){
    const exact = base+(code==='en'?'':code+'/')+'404.html';
    assert.equal((await page.goto(exact)).status(),200);
    assert.equal(await page.locator('html').getAttribute('lang'),edition.lang);
  }
  for(const [code,edition] of Object.entries(editions).filter(([code]) => code!=='en')){
    const missing = base+code+'/no-such/page.html';
    assert.equal((await page.goto(missing)).status(),404);
    await page.locator('html[lang="'+edition.lang+'"]').waitFor();
    assert.equal(page.url(),missing);
  }
  console.log(JSON.stringify({routes:routes.length,viewportChecks:navigations,themeChecks,breakpointChecks,landscapeChecks,internalResources:files.size,fragmentLinks:fragments.size,externalLinks:[...external],photos:fullPhotoFiles.length,metrics},null,2));
  console.log('Passed navigation, all themes, localized search and suggestions, locale persistence, timeline, gallery modes and zoom, model and cloak, decoder, lab, clipboard, opt-in audio, reduced motion, static fallbacks and offline content.');
  }
} finally {
  await browser?.close();
  server?.close();
}
