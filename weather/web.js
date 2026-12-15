'use strict';
(()=>{
const background=new URLSearchParams(location.search).has('background');document.documentElement.classList.toggle('background-mode',background);
const apply=()=>{let p={};try{p=JSON.parse(localStorage.getItem('jonArcadePrefs'))||{}}catch{}document.documentElement.classList.toggle('no-motion',p.motion===false);window.wallpaperPropertyListener?.applyUserProperties?.({desktopmargin:{value:24},taskbarmargin:{value:22},weathereffects:{value:p.motion!==false},animation:{value:p.motion!==false},weathertheme:{value:p.weatherTheme==='christmas'?'auto':p.weatherTheme||'auto'},christmastheme:{value:p.weatherTheme==='christmas'}})};apply();window.addEventListener('storage',apply);
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data?.type==='jon-weather-pause')window.wallpaperPropertyListener?.setPaused?.(!!e.data.paused);if(e.data?.type==='jon-weather-options')apply()});
document.addEventListener('visibilitychange',()=>window.wallpaperPropertyListener?.setPaused?.(document.hidden));
})();
