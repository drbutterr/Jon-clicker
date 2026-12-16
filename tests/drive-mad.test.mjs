import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';await mkdir('qa-output',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[],missing=[],external=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url());if(!r.url().startsWith(new URL(base).origin))external.push(r.url())});
try{
 await p.goto(base+'#play-drivemad');const frame=await(await p.waitForSelector('.hosted-game')).contentFrame();await p.waitForTimeout(5000);console.log('Initial UI:',await frame.locator('body').innerText());console.log('Buttons:',await frame.locator('button').allTextContents());await p.screenshot({path:'qa-output/drive-mad-loaded.png'});
 const canvas=frame.locator('#canvas');await canvas.waitFor({state:'visible'});await canvas.click();await p.keyboard.press('Space');await p.waitForTimeout(1000);const before=await canvas.screenshot();await p.keyboard.down('ArrowRight');await p.waitForTimeout(2000);await p.keyboard.up('ArrowRight');assert.ok(!before.equals(await canvas.screenshot()),'Driving must change the canvas');await p.screenshot({path:'qa-output/drive-mad-driving.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);assert.deepEqual(external,[]);await p.locator('#close-player').click();assert.equal(await p.locator('.hosted-game').count(),0);console.log('PASS Drive Mad loads, accepts input, draws changed frames, stays local, and closes');
}finally{await browser.close()}
