import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {catalog} from '../catalog.js';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';
await mkdir('qa-output',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];
try{
 for(const entry of catalog.filter(g=>g.src&&(!process.env.ARCADE_GAMES||process.env.ARCADE_GAMES.split(',').includes(g.id)))){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
  const errors=[],missing=[],remoteResponses=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))missing.push(r.url());if(!r.url().startsWith(new URL(base).origin)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))remoteResponses.push(r.url())});
  try{
   await page.goto(base+'#play-'+entry.id);const frame=await (await page.waitForSelector('.hosted-game')).contentFrame();
   await frame.waitForLoadState('load');
   await page.waitForTimeout(600);
   if(entry.id==='getaway'){
    await frame.waitForFunction(()=>window.gameInstance?.Module?.calledRun,{},{timeout:60000});
    await page.waitForTimeout(12000);
    assert.equal(await frame.locator('#status').isVisible(),false);
    const canvas=frame.locator('canvas');const box=await canvas.boundingBox();
    await page.mouse.click(box.x+box.width*.5,box.y+box.height*.88);await page.waitForTimeout(3000);
    await page.mouse.click(box.x+box.width*.5,box.y+box.height*.42);await page.waitForTimeout(2000);
    await page.mouse.click(box.x+box.width*.5,box.y+box.height*.90);await page.waitForTimeout(12000);await page.keyboard.press("r");await page.waitForTimeout(1000);
    await page.keyboard.down('e');await page.waitForTimeout(700);await page.keyboard.up('e');
    assert.ok(await frame.evaluate(()=>gameInstance.Module.calledRun));
   }else if(entry.id==='racer'){
    await frame.locator('canvas').click();await page.keyboard.down('ArrowUp');await page.waitForTimeout(1100);await page.keyboard.up('ArrowUp');assert.ok(Number(await frame.locator('#speed_value').innerText())>0);
   }else if(entry.id==='hextris'){
    await frame.locator('#startBtn').click();await frame.waitForFunction(()=>gameState===1);await page.waitForTimeout(250);const angle=await frame.evaluate(()=>MainHex.position);await page.keyboard.press('ArrowRight');assert.notEqual(await frame.evaluate(()=>MainHex.position),angle);
   }else if(entry.id==='spaceinvaders'){
    await frame.waitForFunction(()=>window.Phaser?.GAMES?.[0]?.state?.current==='Start');await frame.locator('canvas').click();await page.keyboard.press('Space');await frame.waitForFunction(()=>Phaser.GAMES[0].state.current==='Play');
   }else if(entry.id==='dino'){
    await frame.locator('canvas').click();await page.keyboard.press('Space');await frame.waitForFunction(()=>Runner.instance_.distanceRan>0);
   }else if(entry.id==='flappy'){
    await frame.locator('canvas').click();assert.equal(await frame.evaluate(()=>state.curr),await frame.evaluate(()=>state.Play));
   }else if(entry.id==='breaklock'){
    await frame.getByRole('button',{name:'START_',exact:true}).click();await frame.locator('.status-bar-cancel').waitFor({state:'visible'});
   }else if(entry.id==='tictactoe'){
    await frame.locator('td').nth(0).click();await frame.locator('td').nth(1).click();assert.equal(await frame.locator('td').nth(0).innerText(),'X');assert.equal(await frame.locator('td').nth(1).innerText(),'O');
   }else if(entry.id==='radiusraid'){
    await frame.waitForFunction(()=>window.$?.state==='menu');await frame.locator('#cfg').click({position:{x:401,y:276},delay:100});await frame.waitForFunction(()=>$.state==='play');await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');
   }else if(entry.id==='stack'){
    await frame.locator('#start-button').click();await frame.waitForFunction(()=>game.state==='playing');const before=await frame.evaluate(()=>game.blocks.length);await page.keyboard.press('Space');await frame.waitForFunction(n=>game.blocks.length>n||game.state==='ended',before);
   }else if(entry.id==='tetris'){
    const canvas=frame.locator('#scene');await canvas.click();const before=await canvas.evaluate(c=>c.toDataURL());await page.keyboard.press('ArrowRight');await page.waitForTimeout(60);assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),before);
   }
   await page.screenshot({path:'qa-output/playing-'+entry.id+'.png'});
   assert.deepEqual(errors,[],entry.name+' JavaScript errors');assert.deepEqual(missing,[],entry.name+' missing assets');assert.deepEqual(remoteResponses,[],entry.name+' external resources');
   await page.locator('#close-player').click();assert.equal(await page.locator('.hosted-game').count(),0);
   results.push({game:entry.name,passed:true});console.log('PASS '+entry.name);
  }catch(error){await page.screenshot({path:'qa-output/failed-'+entry.id+'.png'}).catch(()=>{});results.push({game:entry.name,passed:false,error:error.message,errors,missing});console.error('FAIL '+entry.name+': '+error.message)}finally{await context.close()}
 }
 // Layout restoration, rain cleanup, V2 backup, and simultaneous shop purchases.
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>localStorage.setItem('jonClickerSave',JSON.stringify({version:2,points:5000,perClick:3,perSecond:4,souls:50,gems:20,rebirthCount:2,upgrades:[],autos:[],soulUpgrades:[]})));
 await page.goto(base+'#jon');await page.waitForSelector('#classic-shops');
 assert.equal(await page.locator('.classic-shop-list').count(),3);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('jonClickerBackupBeforeClassic')).points),5000);
 await page.getByRole('button',{name:'Buy Mini Jon Clone',exact:true}).click();await page.getByRole('button',{name:'Buy Kyle’s Questionable Boost',exact:true}).click();assert.ok(Number(await page.locator('#souls').innerText())<50);
 await page.locator('#jon-rain').click();assert.ok(await page.locator('.classic-rain').count()>0);await page.locator('a[data-nav="library"]').click();await page.waitForFunction(()=>document.querySelectorAll(".classic-rain").length===0);assert.equal(await page.locator('.classic-rain').count(),0);
 await page.locator('a[data-nav="jon"]').click();await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:'qa-output/classic-mobile.png',fullPage:true});
 results.push({game:'Deluxe layout, save backup, all shops, rain cleanup, mobile',passed:true});await page.close();
}finally{await browser.close();await writeFile('qa-output/hosted-results.json',JSON.stringify(results,null,2))}
assert.equal(results.filter(r=>!r.passed).length,0,'Some hosted game checks failed');
