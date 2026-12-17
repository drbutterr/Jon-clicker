import {createRequire} from 'node:module';import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';await mkdir('qa-output',{recursive:true});const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try {
 const {newRace,step,length}=await import('../hosted-games/belmont/physics.js');
 const sim=newRace(),inputs=new Set();
 // Move a single opponent within passing range and cross on a separate lane.
 sim.rivals[0].d=.15;sim.rivals[0].x=sim.rivals[0].lane=4.7;sim.speed=48;
 step(sim,inputs,0,1/90);
 assert.equal(sim.passes,1);
 for(let i=0;i<16000&&sim.d<length;i++)step(sim,inputs,0,1/90);
 assert.ok(sim.d>=length&&sim.passes>=10-sim.place);
 const page=await browser.newPage({viewport:{width:1100,height:730}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  if(!sessionStorage.seeded){
   localStorage.jonArcadePrefs=JSON.stringify({wasdArrows:true,theme:'ocean'});
   localStorage.jonArcadeRecent=JSON.stringify(['eggy-car']);
   sessionStorage.seeded='yes';
  }
 });
 await page.goto(base+'#play-belmont');
 const toggle=page.locator('#player-wasd');
 assert.equal(await toggle.getAttribute('aria-pressed'),'false');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.jonArcadePrefs).theme),'ocean');
 await toggle.click();
 await page.reload();
 await page.waitForSelector('.hosted-game');
 assert.equal(await toggle.getAttribute('aria-pressed'),'true');
 const frame=await page.locator('.hosted-game').elementHandle().then(el=>el.contentFrame());
 await frame.locator('#paint button').nth(2).click();
 assert.equal(await frame.evaluate(()=>localStorage.belmontPaint),'2');
 await frame.locator('#go').click();
 await frame.locator('#pause').waitFor();
 await page.keyboard.down('d');
 await frame.waitForFunction(()=>Number(document.querySelector('#mph').textContent)>25);
 await page.keyboard.up('d');
 await page.keyboard.press('p');
 await frame.locator('#result').waitFor();
 assert.equal(await frame.locator('#headline').innerText(),'PAUSED');
 const time=await frame.locator('#time').textContent();
 await page.waitForTimeout(320);
 assert.equal(await frame.locator('#time').textContent(),time);
 await frame.locator('#go').click();
 await page.keyboard.press('c');
 await page.keyboard.down('Space');
 await frame.waitForFunction(()=>document.querySelector('#message').textContent.includes('BOOST'),null,{timeout:5000});
 await page.keyboard.up('Space');
 await frame.locator('#pause').click();
 await frame.locator('#garage').click();
 await page.setViewportSize({width:390,height:844});
 await frame.locator('#go').click();
 await frame.locator('nav button').first().waitFor();
 assert.equal(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 console.log('PASS 3D garage, saved WASD migration, racing, pause, camera, boost and mobile controls');
} finally {await browser.close()}
