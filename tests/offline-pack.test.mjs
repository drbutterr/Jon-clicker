import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {catalog} from '../catalog.js';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';
const entries=catalog.filter(g=>g.src?.startsWith('hosted-games/offline-pack/')&&(!process.env.ARCADE_GAMES||process.env.ARCADE_GAMES.split(',').includes(g.id)));
await mkdir('qa-output',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];let next=0;
try{
 await Promise.all(Array.from({length:3},async()=>{while(next<entries.length){const game=entries[next++],ctx=await browser.newContext({viewport:{width:1440,height:1000}}),p=await ctx.newPage(),errors=[],missing=[],external=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url());if(!r.url().startsWith(new URL(base).origin)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url())});
  try{await p.goto(base+'#play-'+game.id);const frame=await (await p.waitForSelector('.hosted-game')).contentFrame();await frame.waitForLoadState('domcontentloaded');await p.waitForTimeout(5500);
   const host=frame.locator('ruffle-player,ruffle-object,ruffle-embed').first();let canvas=frame.locator('canvas').first();
   if(await host.count()){await host.click({delay:100});await p.waitForTimeout(3500);canvas=frame.locator('canvas').first()}
   await canvas.waitFor({state:'visible'});const box=await canvas.boundingBox();assert.ok(box.width>100&&box.height>100);const shotBefore=await canvas.screenshot();
   if(game.id==='onesoccer'){await p.mouse.click(box.x+box.width*.16,box.y+box.height*.43,{delay:80});await p.waitForTimeout(600);await p.mouse.click(box.x+box.width*.50,box.y+box.height*.80,{delay:80});await p.keyboard.press('ArrowRight')}
   else if(game.id==='onetennis'){await p.mouse.click(box.x+box.width*.5,box.y+box.height*.58,{delay:80});await p.keyboard.press('Space');await p.keyboard.press('ArrowRight')}
   else if(['basketrandom','boxingrandom','soccerrandom','volleyrandom'].includes(game.id)){await p.mouse.click(box.x+box.width*.5,box.y+box.height*.5,{delay:80});await p.keyboard.press('Space');await p.keyboard.down('ArrowUp');await p.waitForTimeout(250);await p.keyboard.up('ArrowUp')}
   else if(game.id==='bloxorz'){await p.mouse.click(box.x+box.width*.91,box.y+box.height*.91,{delay:80});await p.waitForTimeout(500);await p.mouse.click(box.x+box.width*.5,box.y+box.height*.5,{delay:80});await p.keyboard.press('ArrowRight')}
   else if(game.id==='bubbleshooter'){await p.mouse.click(box.x+box.width*.5,box.y+box.height*.5,{delay:80});await p.mouse.click(box.x+box.width*.3,box.y+box.height*.3,{delay:80})}
   else if(game.id==='chess'){await p.mouse.click(box.x+box.width*.5,box.y+box.height*.42,{delay:80});await p.waitForTimeout(500);await p.mouse.click(box.x+box.width*.4,box.y+box.height*.7,{delay:80})}
   else if(['bigtower','ovo2'].includes(game.id)){await p.mouse.click(box.x+box.width*.5,box.y+box.height*.5,{delay:80});await p.keyboard.press('Space');await p.keyboard.down('ArrowRight');await p.waitForTimeout(350);await p.keyboard.up('ArrowRight');await p.keyboard.press('ArrowUp')}
   else if(game.id==='retropingpong'){await p.mouse.click(box.x+box.width*.5,box.y+box.height*.83,{delay:80});await p.keyboard.press('Space');await p.keyboard.press('ArrowUp')}
   await p.waitForTimeout(1100);const after=await canvas.screenshot();assert.ok(!shotBefore.equals(after),game.name+' did not draw a changed frame after input');
   await p.screenshot({path:'qa-output/offline-playing-'+game.id+'.png'});
   assert.deepEqual(errors,[],game.name+' runtime errors');assert.deepEqual(missing,[],game.name+' missing files');assert.deepEqual(external,[],game.name+' external resources');assert.ok(frame.url().startsWith(base));
   if(await p.evaluate(()=>!!document.fullscreenElement)){await p.evaluate(()=>document.exitFullscreen());await p.waitForTimeout(100)}await p.locator('#close-player').click();await p.waitForFunction(()=>!document.querySelector('.hosted-game'));results.push({game:game.name,passed:true});console.log('PASS '+game.name);
  }catch(e){await p.screenshot({path:'qa-output/offline-failed-'+game.id+'.png'}).catch(()=>{});results.push({game:game.name,passed:false,error:e.message,errors,missing,external});console.error('FAIL '+game.name+': '+e.message)}finally{await ctx.close()}
 }}));
 const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'#library');await page.waitForSelector('#catalog-grid .game-card');assert.equal(await page.locator('#catalog-grid .game-card').count(),catalog.length);await page.locator('#catalog-grid img').evaluateAll(images=>images.forEach(i=>i.loading='eager'));await page.waitForFunction(()=>[...document.querySelectorAll('#catalog-grid img')].every(i=>i.complete&&i.naturalWidth>0));
 assert.equal(await page.locator('#catalog-grid img[src^="assets/covers/"]').count(),catalog.length-1);assert.equal(await page.locator('[data-play="jon"] img').getAttribute('src'),'assets/jon.svg');await page.screenshot({path:'qa-output/online-covers-library.png',fullPage:true});assert.deepEqual(errors,[]);results.push({game:'Full catalog and all online-sourced cover images; Jon cover preserved',passed:true});await page.close();
}finally{await browser.close();await writeFile('qa-output/offline-pack-results.json',JSON.stringify(results,null,2))}
assert.equal(results.filter(r=>!r.passed).length,0,'Offline pack checks failed');
