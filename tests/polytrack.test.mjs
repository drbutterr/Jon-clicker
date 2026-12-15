import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';
await mkdir('qa-output',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[],missing=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push({url:r.url(),status:r.status()})});
try{
 await page.goto(base+'#play-polytrack');const frame=await (await page.waitForSelector('.hosted-game')).contentFrame();
 await frame.locator('#screen').waitFor();await page.waitForTimeout(12000);
 await page.screenshot({path:'qa-output/polytrack-loaded.png'});
 assert.ok((await frame.locator('body').innerText()).includes('Summer 1'));
 const canvas=frame.locator('#screen'),before=await canvas.screenshot();await canvas.click();await page.keyboard.down('ArrowUp');await page.waitForTimeout(2500);await page.keyboard.up('ArrowUp');
 const driven=await frame.locator('body').innerText();console.log('After driving:',driven);assert.ok(!before.equals(await canvas.screenshot()),'Driving must change the rendered race');assert.ok(!driven.includes('00:00.000'),'Race timer must advance');
 await page.screenshot({path:'qa-output/polytrack-driving.png'});await page.keyboard.press('r');await page.waitForTimeout(500);
 await frame.getByText('Exit',{exact:true}).click();await page.waitForTimeout(500);await frame.getByText('Back',{exact:true}).click();await page.waitForTimeout(700);const menu=await frame.locator('body').innerText();console.log('Menu:',menu);
 assert.ok(menu.toLowerCase().includes('unofficial'),'Original automatic unofficial notice remains visible');assert.ok(await frame.locator('a[href="https://www.crazygames.com/game/polytrack"]').count());
 await page.screenshot({path:'qa-output/polytrack-menu.png'});
 assert.ok((await page.locator('#game-mount').innerText()).includes('PolyTrack by Kodub'));
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 await page.locator('#fullscreen').click();await page.waitForFunction(()=>!!document.fullscreenElement);await page.locator('#fullscreen').click();await page.waitForFunction(()=>!document.fullscreenElement);
 await page.locator('#close-player').click();assert.equal(await page.locator('.hosted-game').count(),0);
 await page.goto(base+'#library');await page.locator('#search').fill('PolyTrack');assert.equal(await page.locator('#catalog-grid .game-card').count(),1);const cover=page.locator('#catalog-grid img');await cover.evaluate(i=>i.loading='eager');await cover.evaluate(i=>i.decode());assert.ok(await cover.evaluate(i=>i.naturalWidth>0));
 console.log('PASS PolyTrack driving, reset, unofficial menu notice, original links, fullscreen, cleanup and online cover');
 await writeFile('qa-output/polytrack-initial.json',JSON.stringify({errors,missing},null,2));
}finally{await browser.close()}
