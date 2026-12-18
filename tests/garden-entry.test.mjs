import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.ARCADE_BASE_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({
  executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless:true
});
try {
  for(const touch of [false,true]){
    const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:390,height:844}:{width:1200,height:800}});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(base+'#settings');
    const credit=page.locator('#chatgpt-credit'),player=page.locator('#player');
    const activate=()=>touch?credit.tap():credit.click();
    await activate();
    assert.equal(await player.isVisible(),false);
    await page.waitForTimeout(700);
    await activate();
    assert.equal(await player.isVisible(),false);
    await page.waitForTimeout(700);
    if(touch){await activate();await activate()}else await credit.dblclick();
    await player.waitFor({timeout:5000});
    const gate=page.frameLocator('#game-mount iframe');
    await gate.locator('#key').fill('incorrect-test-code');
    await gate.locator('#unlock').click();
    await gate.getByText(/password didn/).waitFor({timeout:8000});
    assert.equal(await gate.locator('#world').count(),0);
    await page.locator('#close-player').click();
    assert.equal(new URL(page.url()).hash,'#settings');
    await activate();
    assert.equal(await player.isVisible(),false);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS Settings credit, password gate and close on '+(touch?'touch':'desktop'));
  }
} finally {await browser.close()}
