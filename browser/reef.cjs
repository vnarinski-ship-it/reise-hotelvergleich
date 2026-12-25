const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { existsSync } = require('node:fs');
const { resolve, extname, sep } = require('node:path');
const root = resolve(__dirname, '..');
(async () => {
 const server = createServer(async (req, res) => {
  try { const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); const path = resolve(root, '.' + (name === '/' ? '/index.html' : name)); if (!path.startsWith(root + sep)) throw Error('Path'); const body = await readFile(path); res.setHeader('Content-Type', ({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'})[extname(path)] || 'application/octet-stream'); res.end(body); }
  catch { res.statusCode = 404; res.end('Not found'); }
 });
 await new Promise(r => server.listen(0, '127.0.0.1', r));
 const url = `http://127.0.0.1:${server.address().port}`;
 const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
 const browser = await chromium.launch({ executablePath, args:['--no-sandbox'] });
 try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  for (const width of [390, 1280, 320]) {
    await page.setViewportSize({width, height:800});
    await page.click('#menuButton');
    await page.click('#openReef');
    const cards = page.locator('.reef-card');
    assert.equal(await cards.count(),137);
    await page.evaluate(() => Promise.all([...document.querySelectorAll('.reef-card img')].map(i => { i.loading='eager'; return i.decode(); })));
    assert(await page.locator('#reef').evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.selectOption('#reefLook','Rot');
    assert.equal(await cards.filter({hasText:'Rotmeer-Doktorfisch'}).count(),0);
    await page.selectOption('#reefLook','streifen');
    await page.selectOption('#reefRisk','2');
    assert(await cards.count() > 0);
    assert.equal(await page.locator('.reef-card .risk-2').count(),await cards.count());
    await page.click('#reefClear');
    await page.fill('#reefSearch','Triaenodon obesus');
    await cards.click();
    assert.match(await page.innerText('#speciesTitle'), /Weißspitzen/);
    assert.match(await page.innerText('.reef-facts'), /Tiefe/);
    await page.click('.reef-back');
    await page.click('#reefClear');
    await page.click('#reefFilters button:text-is("Fische")');
    for (const query of ['Suez-Füsilier', 'Rotmeer-Fusilier', 'Caesio suevica']) {
      await page.fill('#reefSearch',query);
      assert.match(await cards.innerText(), /Suez-Füsilier/);
    }
    for (const query of ['Blau-Gold-Füsilier', 'Caesio caerulaurea']) {
      await page.fill('#reefSearch',query);
      assert.match(await cards.innerText(), /Blau-Gold-Füsilier/);
    }
    await page.fill('#reefSearch','Füsiliere');
    assert.equal(await cards.count(),2);
    for (const query of ['langen nadelformige', 'lang und nadelförmig', 'lange dünne Fische']) {
      await page.fill('#reefSearch',query);
      assert.equal(await cards.count(),4);
    }
    for (const query of ['Gestreifte Makrele', 'gestreifte Makrelen', 'MAKRELE gestreift']) {
      await page.fill('#reefSearch',query);
      assert.equal(await cards.count(),3);
    }
    await page.fill('#reefSearch','полосатая макрель');
    assert.match(await cards.first().innerText(), /Schmalstreifen/);
    await page.fill('#reefSearch','Dugong');
    assert.match(await page.innerText('#reefHelp'), /anderen Gruppen/);
    await page.fill('#reefSearch','unbekannt');
    assert.match(await page.getAttribute('#reefHelp a','href'), /search=unbekannt/);
    await page.click('#reefClear');
    await page.fill('#reefSearch','МУРЕНА');
    assert.match((await cards.allInnerTexts()).join(' '),/Riesenmuräne/);
    await page.fill('#reefSearch','blau gepunktet');
    await cards.filter({hasText:'Blaupunktrochen'}).click();
    assert.equal(await page.innerText('#speciesTitle'),'Blaupunktrochen');
    await page.click('.reef-back');
    assert(await cards.count() >= 1);
    await page.click('#reefFilters button:text("Schildkröten")');
    assert.equal(await cards.count(),0);
    await page.click('#reefClear');
    await page.click('#reefFilters button:text("Schildkröten")');
    assert.equal(await cards.count(),2);
    await page.click('#reefClear');
    await page.click('#reef .icon-button');
    await context.setOffline(true);
    await page.reload();
  }
  console.log('PASS: Unterwasserwelt, Suche, Filter, Fotos und Offline-Modus');
 } finally { await browser.close(); server.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
