// Original Deluxe layout backed by the save-compatible V2 progression engine.
export function classicMarkup(saveBlocked){return `
<section id="classic-clicker" class="classic-clicker">
  <header class="classic-heading"><p>THE ORIGINAL, WITH A LITTLE EXTRA</p><h1 id="classic-title">Jon Clicker Deluxe</h1><p>Your old empire. Your familiar Jon.</p></header>
  <div class="classic-stats">
    <div class="classic-stat classic-points"><span>JON POINTS</span><strong id="points">0</strong></div>
    <div class="classic-stat"><span>PER CLICK</span><strong id="per-click">1</strong></div>
    <div class="classic-stat"><span>PER SECOND</span><strong id="rate">0</strong></div>
    <div class="classic-stat"><span>REBIRTHS</span><strong id="rebirths">0</strong></div>
    <div class="classic-stat"><span>JON SOULS</span><strong id="souls">0</strong></div>
  </div>
  <div class="classic-actions">
    <button class="secondary" id="rebirth">Rebirth</button>
    <button class="secondary" id="reset-jon">Restore Original Jon</button><button class="secondary" id="toggle-forrest" aria-pressed="false">Forrest Mode: Off</button>
    <button class="secondary" id="jon-rain" aria-pressed="false">Activate Jon Rain</button>
    <button class="secondary" id="export">Download Save</button>
    <label class="secondary file-label">Upload Save<input id="import" type="file" accept=".json,application/json" hidden></label>
  </div>
  <div class="classic-progress"><div class="progress"><span id="rebirth-progress"></span></div><p id="prestige-info"></p></div>
  <div class="click-stage classic-hero"><button id="jon-button" class="jon-button" aria-label="Click Jon to earn points"><img id="jon-image" src="jon.jpg" alt="Jon"></button><p>Click Jon. Build your machines. Do it all again.</p></div>
  <div class="classic-shops" id="classic-shops">
    <section class="panel"><h2>Jon Upgrades</h2><p>More points with every click.</p><div class="classic-shop-list" data-list="upgrades"></div></section>
    <section class="panel"><h2>Auto Jon Machines</h2><p>Your machines keep the points rolling in.</p><div class="classic-shop-list" data-list="autos"></div></section>
    <section class="panel"><h2>Soul Upgrades (Permanent)</h2><p>These boosts stay through every rebirth.</p><div class="classic-shop-list" data-list="soulUpgrades"></div></section>
  </div>
  <details class="classic-extras"><summary>The improvements · achievements, looks &amp; save protection</summary>
    <div class="classic-improvements">
      <section class="panel"><h2>A little extra progress</h2><p><b id="gems">0</b> gems · <b id="lifetime">0</b> lifetime points</p><div class="save-actions"><button class="secondary" id="daily">Daily gift</button><button class="secondary" id="ascend">Ascend</button></div><p>Ascension spends souls for a permanent +50% production bonus and 25 gems. Keeps your machines and points.</p><div id="classic-achievements" class="classic-achievements"></div></section>
      <section class="panel"><h2>The wardrobe</h2><p>Earn gems for more looks. Choose a Jon look, or turn Forrest Mode on explicitly.</p><div id="skins" class="unlock-grid"></div></section>
      <section class="panel"><h2>Your progress, protected</h2><p>Autosaves every 5 seconds. Offline machines earn at half speed for up to 8 hours. Old Deluxe and V2 saves both work.</p><p id="save-status">${saveBlocked?'Previous save unreadable; autosave paused.':'Your save is ready. Download a backup before switching browsers.'}</p><div class="save-actions"><a class="secondary" href="#settings">Save backups &amp; settings</a></div></section>
    </div>
  </details>
</section>`;}

export function classicShopMarkup(game,fmt){return Object.fromEntries(['upgrades','autos','soulUpgrades'].map(kind=>[kind,game[kind].map((u,i)=>`<div class="classic-item"><div><h3>${u.name} <span>(${u.count})</span></h3><p>${kind==='soulUpgrades'?`+${u.clickBonus}× click · +${u.autoBonus}× auto`:`+${fmt(u.power)} ${kind==='autos'?'points / second':'points / click'}`}</p></div><div class="classic-bulk">${[1,5,10].map(quantity=>{let cost=u.cost,total=0;for(let n=0;n<quantity;n++){total+=cost;cost=kind==='soulUpgrades'?Math.floor(u.baseCost*1.7**(u.count+n+1)):Math.floor(cost*(kind==='autos'?1.35:1.2))}return `<button class="secondary" data-kind="${kind}" data-buy="${i}" data-quantity="${quantity}" aria-label="Buy ${u.name}${quantity===1?'':` ×${quantity}`}" ${game[kind==='soulUpgrades'?'souls':'points']<u.cost?'disabled':''}>${fmt(total)}${kind==='soulUpgrades'?' souls':''}<small>Buy ${quantity}</small></button>`}).join('')}</div></div>`).join('')]));}
