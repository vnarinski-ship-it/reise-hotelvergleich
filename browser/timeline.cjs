const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {createServer}=require('node:http'),{readFile}=require('node:fs/promises'),{existsSync}=require('node:fs'),{resolve,extname,sep}=require('node:path');
const root=resolve(__dirname,'..'),KEY='reisekompass-hotel-notes-v1';
(async()=>{
 const server=createServer(async(req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),path=resolve(root,'.'+(name==='/'?'/index.html':name));if(!path.startsWith(root+sep))throw Error();res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
 try{const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(`http://127.0.0.1:${server.address().port}`);await p.waitForSelector('[data-hotel-note]');await p.clock.install({time:new Date('2026-11-24T10:00:00Z')});const [a,b]=await p.locator('#hotelList [data-hotel-note]').evaluateAll(nodes=>nodes.map(n=>n.dataset.hotelNote));
 await p.evaluate(({KEY,a,b})=>localStorage.setItem(KEY,JSON.stringify({[a]:{text:'Alt ohne Zeitangabe'},[b]:{text:'Anderes Hotel'}})),{KEY,a,b});await p.reload();await p.locator(`#hotelList [data-hotel-note="${a}"]`).click();assert((await p.innerText('#hotelNoteTimeline')).includes('Datum unbekannt'));await p.fill('#hotelNoteText','Alt ohne Zeitangabe\nErgänzung');const entries=()=>p.evaluate(({KEY,a})=>JSON.parse(localStorage.getItem(KEY))[a]._noteTimeline.text.entries,{KEY,a});let history=await entries();assert.equal(history.length,2);assert.equal(history[0].createdAt,null);const first=history[1];await p.clock.fastForward(61000);await p.fill('#hotelNoteText','Alt ohne Zeitangabe\nErgänzung weiter');history=await entries();assert.equal(history.length,2);assert.equal(history[1].createdAt,first.createdAt);assert.equal(history[1].id,first.id);assert.equal(history[1].text,'Ergänzung weiter');await p.click('#hotelNoteDone');
 await p.clock.fastForward(61000);await p.locator(`#hotelList [data-hotel-note="${a}"]`).click();await p.click('#hotelNoteNext');assert.equal(await p.inputValue('#hotelNoteText'),'');await p.fill('#hotelNoteText','Zweite Ergänzung');await p.click('#hotelNoteDone');history=await entries();assert.deepEqual(history.map(e=>e.text),['Alt ohne Zeitangabe','Ergänzung weiter','Zweite Ergänzung']);assert.notEqual(history[2].createdAt,first.createdAt);assert.equal(history[2].kind,'addition');
 const block=p.locator(`#hotelList [data-hotel-notes-display="${a}"]`);assert.equal(await block.locator('article').count(),3);assert.equal(await block.locator('time[datetime]').count(),2);const preserved=structuredClone(history);await p.locator(`#hotelList [data-hotel-note="${a}"]`).click();await p.fill('#hotelNoteText','');await p.click('#hotelNoteDone');assert.deepEqual(await entries(),preserved);assert(await block.isVisible());await p.reload();assert.equal(await block.locator('article').count(),3);
 await p.locator(`#hotelList [data-detail="${a}"]`).first().click();assert.equal(await p.locator(`#detailDialog [data-hotel-notes-display="${a}"] article`).count(),3);await p.locator('#detailDialog .icon-button').click();await p.selectOption('#sort','price');assert.equal(await block.locator('article').count(),3);assert.equal(await p.locator(`#hotelList [data-hotel-notes-display="${b}"] article`).count(),1);
 const addButtons = p.locator('#hotelList [data-add-note]');
 assert.deepEqual(await addButtons.evaluateAll(nodes=>nodes.map(n=>n.dataset.addNote)),
   await p.locator('#hotelList [data-hotel-note]').evaluateAll(nodes=>nodes.map(n=>n.dataset.hotelNote)));
 const add = p.locator(`#hotelList [data-add-note="${a}"]`);
 const previous = await p.evaluate(key=>localStorage.getItem(key), KEY);
 await add.click();
 assert.equal(await p.inputValue('#hotelNoteText'), '');
 await p.click('#hotelNotesClose');
 assert.equal(await p.evaluate(key=>localStorage.getItem(key), KEY), previous);
 await add.click();
 await p.fill('#hotelNoteText','Zimmer am Riff');
 await p.click('#hotelNoteDone');
 await p.locator(`#hotelList [data-detail="${a}"]`).first().click();
 await p.locator('#detailDialog [data-add-note]').click();
 assert.equal(await p.inputValue('#hotelNoteText'), '');
 await p.fill('#hotelNoteText','Zimmer am Riff');
 await p.click('#hotelNoteDone');
 await p.reload();
 assert.equal(await block.locator('article').count(),5);
 assert.equal(await p.locator(`#hotelList [data-hotel-notes-display="${b}"] article`).count(),1);
 for(const width of [360,390,480]){await p.setViewportSize({width,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}await p.setViewportSize({width:390,height:844});await p.locator(`#hotelList [data-hotel-note="${a}"]`).click();await p.screenshot({path:'/tmp/reise-note-timeline.png'});assert.deepEqual(errors,[]);console.log('PASS: visible hotel note timelines, unknown legacy dates, stable typing timestamps, new additions, clearing retains committed history, reload/details/sort, separate hotels and mobile widths.');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exit(1)});
