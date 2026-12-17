import {createRequire} from 'node:module';import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';await mkdir('qa-output',{recursive:true});const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try {
 const page=await browser.newPage();
 await page.goto(base+'#play-belmont');
 const frame=await (await page.waitForSelector('.hosted-game')).contentFrame();
 await frame.locator('#go').click();
 await page.keyboard.down('ArrowRight');
 await frame.waitForFunction(()=>x>.2,null,{timeout:3000});
 await page.keyboard.up('ArrowRight');
 await page.keyboard.press('p');
 const d=await frame.evaluate(()=>distance);
 await page.waitForTimeout(250);
 assert.equal(await frame.evaluate(()=>distance),d);
 await frame.locator('#go').click();
 await frame.evaluate(()=>{for(let i=0;i<4000&&state==='running';i++)tick(.05)});
 assert.match(await frame.locator('#title').innerText(),/FINISH/);
 await frame.locator('#go').click();
 assert.ok(await frame.evaluate(()=>distance<100&&best>0));
 console.log('PASS steering, pause, finish, best time and restart');
} finally {await browser.close()}
