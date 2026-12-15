import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {catalog} from '../catalog.js';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';
const ids=['edgesurf','pacman','coreball','connect3','evilglitch','adarkroom','towermaster','whacamole','fluids','cupcakes','multitask2048','power2048'];
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
const results=[];await mkdir('qa-output',{recursive:true});
try{
 for(const id of ids.filter(id=>!process.env.ARCADE_GAMES||process.env.ARCADE_GAMES.split(',').includes(id))){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),entry=catalog.find(g=>g.id===id);
  const errors=[],missing=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url());if(!r.url().startsWith(new URL(base).origin)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url())});
  try{
   await page.goto(base+'#play-'+id);const frame=await (await page.waitForSelector('.hosted-game')).contentFrame();await frame.waitForLoadState('load');await page.waitForTimeout(1000);
   if(id==='edgesurf'){await frame.locator('body').click({position:{x:15,y:15}});await page.keyboard.press('Space');await page.waitForTimeout(1200);assert.ok(!((await frame.locator('body').innerText()).includes('to start playing')));await page.keyboard.press('ArrowRight')}
   if(id==='pacman'){const canvas=frame.locator('canvas');await canvas.click();const before=await canvas.evaluate(c=>c.toDataURL());await page.keyboard.press('n');await page.waitForTimeout(1200);assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),before);await page.keyboard.press('ArrowRight')}
   if(id==='coreball'){await frame.locator('#begin .button').click();await frame.locator('#stage').waitFor({state:'visible'});await frame.locator('#stage').click({delay:60});assert.equal(await frame.locator('#begin').isVisible(),false)}
   if(id==='connect3'){await frame.locator('.grid span').first().click();assert.equal(await frame.locator('.grid span.active').count(),1);await frame.locator('.grid span').nth(1).click();await page.waitForTimeout(300);assert.equal(await frame.locator('.grid span').count(),64)}
   if(id==='evilglitch'){const c=frame.locator('#c'),box=await c.boundingBox();await page.mouse.click(box.x+box.width*.5,box.y+box.height*.68,{delay:80});await page.keyboard.press('Space');await page.keyboard.down('w');await page.waitForTimeout(400);await page.keyboard.up('w');assert.ok(await c.isVisible())}
   if(id==='adarkroom'){await frame.locator('#lightButton').click();await frame.waitForFunction(()=>Room.fireState>0||document.body.innerText.includes('stoke fire'));assert.ok((await frame.locator('body').innerText()).includes('fire'))}
   if(id==='towermaster'){await frame.locator('#start').click();await frame.waitForFunction(()=>window.gameStart===true);await page.waitForTimeout(1000);await frame.locator('.content').click({delay:80});assert.ok(await frame.evaluate(()=>typeof game==='object'))}
   if(id==='whacamole'){await frame.locator('.mole').waitFor();await frame.locator('.mole').click({delay:30});assert.ok(Number(await frame.locator('#score').innerText())>0)}
   if(id==='fluids'){const c=frame.locator('canvas'),box=await c.boundingBox();await page.mouse.move(box.x+box.width*.3,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.6,box.y+box.height*.4,{steps:12});assert.ok(await frame.evaluate(()=>pointers.some(p=>p.down)));await page.mouse.up();assert.ok(box.width>0)}
   if(['cupcakes','multitask2048','power2048'].includes(id)){const before=await frame.locator('.tile-container').innerHTML();await frame.locator('.game-container').click();await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowRight');await page.waitForTimeout(150);assert.notEqual(await frame.locator('.tile-container').innerHTML(),before)}
   await page.screenshot({path:'qa-output/expansion-playing-'+id+'.png'});assert.deepEqual(errors,[],entry.name+' runtime errors');assert.deepEqual(missing,[],entry.name+' missing files');assert.deepEqual(external,[],entry.name+' external resource responses');
   await page.locator('#close-player').click();await page.waitForFunction(()=>!document.querySelector('.hosted-game'));results.push({game:entry.name,passed:true});console.log('PASS '+entry.name);
  }catch(e){await page.screenshot({path:'qa-output/expansion-failed-'+id+'.png'}).catch(()=>{});results.push({game:entry?.name||id,passed:false,error:e.message,errors,missing});console.error('FAIL '+id+': '+e.message)}finally{await context.close()}
 }
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
 await page.addInitScript(()=>{if(!sessionStorage.getItem('repair-seed')){localStorage.setItem('jonClickerSave',JSON.stringify({version:2,points:12345,perClick:17,perSecond:0,souls:25,gems:7,skin:'forrest',skins:['classic','forrest'],upgrades:[],autos:[],soulUpgrades:[],lastSeen:Date.now()}));sessionStorage.setItem('repair-seed','1')}});
 await page.goto(base+'#jon');await page.waitForSelector('#classic-title');assert.equal(await page.locator('#classic-title').innerText(),'Jon Clicker Deluxe');assert.equal(await page.locator('#jon-image').getAttribute('src'),'jon.jpg');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('jonClickerBackupBeforeJonRepair')).skin),'forrest');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('jonClickerBackupBeforeJonRepair')).points),12345);
 await page.keyboard.type('forrest');assert.equal(await page.locator('#classic-title').innerText(),'Jon Clicker Deluxe');
 await page.locator('#toggle-forrest').click();assert.equal(await page.locator('#classic-title').innerText(),'Forrest Clicker Deluxe');assert.equal(await page.locator('#jon-image').getAttribute('src'),'IMG_0228-removebg-preview.png');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('jonClickerSave')).points),12345);
 await page.reload();await page.waitForSelector('#classic-title');assert.equal(await page.locator('#classic-title').innerText(),'Forrest Clicker Deluxe');await page.locator('#reset-jon').click();await page.reload();await page.waitForSelector('#classic-title');assert.equal(await page.locator('#classic-title').innerText(),'Jon Clicker Deluxe');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('jonClickerSave')).perClick),17);
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:'qa-output/repaired-jon-mobile.png',fullPage:true});results.push({game:'Jon default, explicit Forrest opt-in, reload, restore, save backup and mobile',passed:true});console.log('PASS Jon / Forrest repair');await page.goto(base+"#settings");await page.locator("#creator-credits").waitFor();assert.ok((await page.locator("#creator-credits").innerText()).includes("Created by drbutterr & ChatGPT."));results.push({game:"Creator credits in Customize settings",passed:true});await context.close();
}finally{await browser.close();await writeFile('qa-output/expansion-results.json',JSON.stringify(results,null,2))}
assert.equal(results.filter(r=>!r.passed).length,0,'Expansion checks failed');
