const frame=document.querySelector('#weather-app');
let prefs={};try{prefs=JSON.parse(localStorage.getItem('jonArcadePrefs'))||{}}catch{}
if(['violet','ocean','light'].includes(prefs.theme))document.body.classList.add('theme-'+prefs.theme);
function notify(text){const el=document.querySelector('#studio-toast');el.textContent=text;el.style.display='block';setTimeout(()=>el.style.display='none',4000)}
document.querySelector('#weather-theme').value=prefs.weatherTheme||'auto';
function changeTheme(){const value=document.querySelector('#weather-theme').value;try{prefs=JSON.parse(localStorage.getItem('jonArcadePrefs'))||{};prefs.weatherTheme=value;localStorage.setItem('jonArcadePrefs',JSON.stringify(prefs))}catch{}frame.contentWindow.wallpaperPropertyListener?.applyUserProperties?.({weathertheme:{value:value==='christmas'?'auto':value},christmastheme:{value:value==='christmas'}});}
document.querySelector('#weather-theme').onchange=changeTheme;frame.addEventListener('load',changeTheme);
document.querySelector('#use-background').onclick=()=>{try{prefs=JSON.parse(localStorage.getItem('jonArcadePrefs'))||{};prefs.background='weather';localStorage.setItem('jonArcadePrefs',JSON.stringify(prefs));notify('Live wallpaper enabled. Head back to games to see it.')}catch{notify('Browser storage is unavailable. Enable it to save this setting.')}};
document.querySelector('#studio-fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else notify('Fullscreen is unavailable in this browser.')}catch{notify('Fullscreen is unavailable in this browser.')}};
