import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.C26_PLAYWRIGHT || 'playwright');
const base = process.argv[2] || 'http://127.0.0.1:8126/coventry-alien/';
const output = fileURLToPath(new URL('../qa-output/', import.meta.url));
await mkdir(output, { recursive:true });
let server;
if (!process.argv[2]) {
  process.env.C26_PORT = '8126';
  ({ server } = await import('./serve.mjs'));
  if (!server.listening) await new Promise((resolve, reject) => server.once('listening',resolve).once('error',reject));
}
const errors = [];
let browser;
try {
  browser = await chromium.launch({ executablePath:process.env.C26_BROWSER || undefined });
  const pages = [...(await (await fetch(base + 'sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(match => base + new URL(match[1]).pathname.split('/coventry-alien/')[1]);
  assert.equal(pages.length,18);
  const anchors = new Map();
  const urls = new Set();
  const observe = page => {
    page.on('pageerror',error => errors.push(error.message));
    page.on('console',message => { if(message.type() === 'error') errors.push(message.text()); });
  };
  for (const [width,height,label] of [[1440,1000,'desktop'],[820,1180,'tablet'],[390,844,'mobile']]) {
    const page = await browser.newPage({ viewport:{width,height} });
    observe(page);
    for (const url of pages) {
      assert.equal((await page.goto(url)).status(),200,url);
      assert.equal(await page.locator('main h1').count(),1,url);
      assert.equal(await page.locator('html').getAttribute('lang'),'en-GB');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),label + ' overflow: ' + url);
      if (url === base || url.endsWith('photographic-archive.html')) {
        await page.screenshot({ path:output + label + (url === base ? '-home.png' : '-archive.png') });
      }
      if (label !== 'desktop') continue;
      const data = await page.evaluate(async () => {
        const images = [...document.images];
        for(const image of images) image.loading = 'eager';
        await Promise.all(images.map(image => image.decode()));
        return {
          ids:[...document.querySelectorAll('[id]')].map(item => item.id),
          urls:[...document.querySelectorAll('a[href],link[href],script[src],img[src]')]
            .filter(item => !item.matches('[rel=canonical]')).map(item => item.href || item.src),
          missingAlt:images.filter(image => !image.hasAttribute('alt')).length
        };
      });
      assert.equal(data.missingAlt,0,url);
      assert.equal(new Set(data.ids).size,data.ids.length,url);
      anchors.set(url,data.ids);
      data.urls.filter(url => url.startsWith(base)).forEach(url => urls.add(url));
    }
    await page.close();
  }
  const files = new Set();
  let fragments = 0;
  for(const url of urls){
    const reference = new URL(url);
    const id = reference.hash.slice(1);
    reference.hash = '';
    if (id) {
      fragments++;
      assert.ok(anchors.get(reference.href)?.includes(id),'Broken anchor: ' + url);
    }
    files.add(reference.href);
  }
  for (const url of files) assert.equal((await fetch(url,{method:'HEAD'})).status,200,url);
  const page = await browser.newPage({ viewport:{width:390,height:844} });
  observe(page);
  await page.goto(base);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent),'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash,'#main');
  await page.locator('#nav-toggle').click();
  assert.ok(await page.locator('#section-nav').isVisible());
  await page.locator('#nav-toggle').click();
  assert.ok(await page.locator('#section-nav').isHidden());
  await page.locator('#site-query').fill('xyzzy999');
  await page.locator('#site-query').press('Enter');
  assert.equal(await page.locator('#search-count').textContent(),'No matching records.');
  await page.locator('#close-search').click();
  assert.equal(await page.evaluate(() => document.activeElement.id),'site-query');
  await page.locator('#site-query').fill('C26-17');
  await page.locator('#site-query').press('Enter');
  await page.locator('#search-results a').first().click();
  assert.equal(new URL(page.url()).hash,'#C26-17');
  await page.locator('#category').selectOption('Spacecraft');
  assert.equal(await page.locator('#photo-count').textContent(),'5 photographs shown');
  await page.locator('#photo-order').selectOption('desc');
  assert.equal(await page.locator('.archive-item:visible').first().getAttribute('id'),'C26-21');
  const first = page.locator('.archive-item:visible .enlarge').first();
  await first.focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('dialog').isVisible());
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#photo-position').textContent(),'2 of 5');
  await page.locator('#previous-photo').click();
  assert.equal(await page.locator('#photo-position').textContent(),'1 of 5');
  assert.ok(await page.locator('#full-link').getAttribute('href'));
  assert.ok(await page.locator('#image-stage img').evaluate(image => image.decode().then(() => image.naturalWidth >= 1086)));
  await page.locator('#zoom').click();
  assert.equal(await page.locator('#zoom').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Escape');
  assert.ok(await first.evaluate(item => item === document.activeElement));
  await page.locator('#clear-archive').click();
  await page.locator('#photo-query').fill('collaboration');
  assert.equal(await page.locator('#photo-count').textContent(),'1 photograph shown');
  await page.locator('.archive-item:visible summary').click();
  assert.ok(await page.locator('.archive-item:visible details').evaluate(item => item.open));
  await page.locator('.archive-item:visible .location a').click();
  assert.equal(new URL(page.url()).hash,'#phase-14');
  assert.ok(await page.locator('#phase-14 details').evaluate(item => item.open));
  await page.locator('#period').selectOption('Midday');
  assert.equal(await page.locator('#phase-count').textContent(),'2 phases shown');
  await page.locator('#expand-phases').click();
  assert.equal(await page.locator('.phase-list > li:visible details[open]').count(),2);
  await page.locator('#expand-phases').click();
  assert.equal(await page.locator('.phase-list > li:visible details[open]').count(),0);
  await page.goto(base + 'pages/frequently-asked-questions.html');
  await page.locator('.faq summary').first().focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('.faq details').first().evaluate(item => item.open));
  await page.getByRole('link',{name:'Back to top'}).click();
  assert.equal(new URL(page.url()).hash,'#top');
  await page.locator('.steps a').last().click();
  assert.ok(page.url().endsWith('research-notes.html'));
  assert.deepEqual(errors,[]);
  assert.equal((await page.goto(base + 'missing/deeper/page.html')).status(),404);
  assert.equal(await page.locator('main h1').textContent(),'Page not found');
  await page.locator('main').getByRole('link',{name:'Home'}).click();
  assert.ok(page.url() === base || page.url() === base + 'index.html');
  console.log('Passed 18 pages at 3 viewports, ' + files.size + ' internal resources and ' + fragments + ' fragment links.');
  console.log('Passed search, navigation, archive controls and full-resolution zoom, timeline, FAQ, adjacent links, back-to-top and custom 404.');
} finally {
  await browser?.close();
  server?.close();
}
