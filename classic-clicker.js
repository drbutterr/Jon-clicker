import {lorePhotos,castProfiles} from './jon-lore.js?v=jon-lore-20261216';
// Original Deluxe layout backed by the save-compatible V2 progression engine.
export function classicMarkup(saveBlocked){return `
<section id="classic-clicker" class="classic-clicker">
  <header class="classic-heading"><p>ONE CLICKER. MAXIMUM JON.</p><img id="jon-wordmark" class="jon-wordmark" src="assets/jon-brand/jon-wordmark.svg" alt="Jon Clicker logo"><h1 id="classic-title">Jon Clicker Deluxe</h1><p>Your old empire. Your familiar Jon.</p></header>
  <div class="classic-stats">
    <div class="classic-stat classic-points"><span>JON POINTS</span><strong id="points">0</strong></div>
    <div class="classic-stat"><span>PER CLICK</span><strong id="per-click">1</strong></div>
    <div class="classic-stat"><span>PER SECOND</span><strong id="rate">0</strong></div>
    <div class="classic-stat"><span>REBIRTHS</span><strong id="rebirths">0</strong></div>
    <div class="classic-stat"><span>JON SOULS</span><strong id="souls">0</strong></div>
  </div>
  <div class="classic-actions">
    <button class="secondary" id="rebirth">Rebirth</button>
    <button class="secondary" data-cast-fixed id="reset-jon">Restore Original Jon</button><button class="secondary" data-cast-fixed id="toggle-forrest" aria-pressed="false">Forrest Mode: Off</button>
    <button class="secondary" id="jon-rain" aria-pressed="false">Activate Jon Rain</button>
    <button class="secondary" id="export">Download Save</button>
    <label class="secondary file-label">Upload Save<input id="import" type="file" accept=".json,application/json" hidden></label>
  </div>
  <div class="classic-progress"><div class="progress"><span id="rebirth-progress"></span></div><p id="prestige-info"></p></div>
  <div class="click-stage classic-hero"><button id="jon-button" class="jon-button" aria-label="Click Jon to earn points"><img id="jon-image" src="jon.jpg" alt="Jon"></button><p id="jon-saying">Click Jon. Build your machines. Expense the bumper later.</p></div>
  <div class="classic-shops" id="classic-shops">
    <section class="panel"><h2>Jon Upgrades</h2><p>More points with every click.</p><div class="classic-shop-list" data-list="upgrades"></div></section>
    <section class="panel"><h2>Auto Jon Machines</h2><p>Your machines keep the points rolling in.</p><div class="classic-shop-list" data-list="autos"></div></section>
    <section class="panel"><h2>Soul Upgrades (Permanent)</h2><p>These boosts stay through every rebirth.</p><div class="classic-shop-list" data-list="soulUpgrades"></div></section>
  </div>
  <section class="jon-lore" aria-label="Jon lore"><div class="jon-lore-heading"><p>THE OFFICIAL UNOFFICIAL ARCHIVE</p><h2>Jon lore. Questionable decisions.</h2><p>Three free looks. Absolutely no business qualifications.</p></div><div class="jon-lore-grid">${lorePhotos.map(photo=>`<article class="jon-lore-card"><button class="jon-photo-view" data-jon-lore="${photo.id}" aria-label="View ${photo.name} photo"><img src="${photo.image}" alt="${photo.alt}" data-cast-photo="${photo.id}" loading="lazy" decoding="async" width="640" height="480"></button><div><h3>${photo.name}</h3><p>${photo.caption}</p><button class="secondary" data-skin="${photo.id}">Use this free look</button></div></article>`).join('')}</div><div class="jon-cast">${Object.entries(castProfiles).map(([id,person])=>`<div><img src="${person.image}" alt="${person.name}" data-cast-person="${id}" loading="lazy" decoding="async"><span>${person.name}</span></div>`).join('')}<p>Forrest Mode swaps the cast. Silas remains a board member with no known responsibilities.</p></div></section>
  <dialog id="jon-lore-dialog" class="jon-lore-dialog"><button id="close-jon-lore" class="secondary">Close photo</button><img id="jon-lore-full" alt=""><h2 id="jon-lore-title"></h2><p id="jon-lore-caption"></p></dialog>
  <details class="classic-extras"><summary>The improvements · achievements, looks &amp; save protection</summary>
    <div class="classic-improvements">
      <section class="panel"><h2>A little extra progress</h2><p><b id="gems">0</b> gems · <b id="lifetime">0</b> lifetime points</p><div class="save-actions"><button class="secondary" id="daily">Daily gift</button><button class="secondary" id="ascend">Ascend</button></div><p>Ascension spends souls for a permanent +50% production bonus and 25 gems. Keeps your machines and points.</p><div id="classic-achievements" class="classic-achievements"></div></section>
      <section class="panel"><h2>The wardrobe</h2><p>Earn gems for more looks. Choose a Jon look, or turn Forrest Mode on explicitly.</p><div id="skins" class="unlock-grid"></div></section>
      <section class="panel"><h2>Your progress, protected</h2><p>Autosaves every 5 seconds. Offline machines earn at half speed for up to 8 hours. Old Deluxe and V2 saves both work.</p><p id="save-status">${saveBlocked?'Previous save unreadable; autosave paused.':'Your save is ready. Download a backup before switching browsers.'}</p><div class="save-actions"><a class="secondary" href="#settings">Save backups &amp; settings</a></div></section>
    </div>
  </details>
</section>`;}

export function classicShopMarkup(game,fmt){return Object.fromEntries(['upgrades','autos','soulUpgrades'].map(kind=>[kind,game[kind].map((u,i)=>`<div class="classic-item"><div><h3>${u.name} <span>(${u.count})</span></h3><p>${kind==='soulUpgrades'?`+${u.clickBonus}× click · +${u.autoBonus}× auto`:`+${fmt(u.power)} ${kind==='autos'?'points / second':'points / click'}`}</p></div><div class="classic-bulk">${[1,5,10].map(quantity=>{let cost=u.cost,total=0;for(let n=0;n<quantity;n++){total+=cost;cost=kind==='soulUpgrades'?Math.floor(u.baseCost*1.7**(u.count+n+1)):Math.floor(cost*(kind==='autos'?1.35:1.2))}return `<button class="secondary" data-kind="${kind}" data-buy="${i}" data-quantity="${quantity}" aria-label="Buy ${u.name}${quantity===1?'':` ×${quantity}`}" ${game[kind==='soulUpgrades'?'souls':'points']<u.cost?'disabled':''}>${fmt(total)}${kind==='soulUpgrades'?' souls':''}<small>Buy ${quantity}</small></button>`}).join('')}</div></div>`).join('')]));}
