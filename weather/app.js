'use strict';
const $ = id => document.getElementById(id);
const TZ = 'America/New_York';
const CENTER = [40.035, -80.99];
const API = 'https://api.weather.gov';
const state = {point:null, hourly:[], daily:[], grid:null, observation:null, alerts:[], alertChecked:0, paused:false, playing:true, frame:6, frames:[], radarValid:0, radarError:false, issues:new Set()};
const localTime = (value, options={}) => new Date(value).toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',...options});
const dateKey = value => new Date(value).toLocaleDateString('en-CA',{timeZone:TZ});
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = (value, suffix='', digits=0) => Number.isFinite(value) ? value.toFixed(digits)+suffix : '—';
function symbol(text='',day=true,pop=null,observed=false){return window.weatherIcons.html(text,day,pop,observed);}
function cachePut(key,value){try{localStorage.setItem('belmont-'+key,JSON.stringify({at:Date.now(),value}));}catch{}}
function cacheGet(key,maxAge){try{const data=JSON.parse(localStorage.getItem('belmont-'+key));return data&&Date.now()-data.at<maxAge?data:null;}catch{return null;}}
async function json(url){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);try{const r=await fetch(url,{headers:{Accept:'application/geo+json, application/json'},signal:controller.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}finally{clearTimeout(timer);}}
async function task(name,work){try{await work();state.issues.delete(name);}catch(error){state.issues.add(name);if(name==='forecast'){$('forecastUpdated').textContent='FORECAST UPDATE UNAVAILABLE';if(!state.daily.length)$('daily').innerHTML='<div class="notice bad">Forecast unavailable. Retrying automatically.</div>';if(!state.hourly.length)$('hourly').innerHTML='<div class="notice bad">Hourly forecast unavailable.</div>';}if(name==='alerts')renderAlerts();if(name==='observations'&&!state.observation)$('condition').textContent='Current conditions unavailable';if(name==='radar'){$('radarStatus').textContent='RADAR UPDATE FAILED';$('radarStatus').classList.add('bad');}console.warn(name,error.message);}health();}
function health(){const issues=[...state.issues],now=Date.now();if(!navigator.onLine)issues.unshift('offline');if(!state.observation)issues.push('station awaiting data');else if(window.WeatherFeatureLogic.freshness(state.observation.timestamp,90*60000)!=='fresh')issues.push('station stale / unverified');if(window.WeatherFeatureLogic.freshness(state.hourlyChecked,30*60000)!=='fresh')issues.push('forecast awaiting fresh data');if(window.WeatherFeatureLogic.freshness(state.alertChecked,150000)!=='fresh')issues.push('alerts unverified');$('health').textContent=issues.length?'Feed status: '+[...new Set(issues)].join(' · '):'Station / forecast / alerts fresh · feed status for details';$('health').classList.toggle('bad',issues.length>0);window.weatherStationFeatures?.render();}

function tick(){if(window.WeatherFeatureLogic)health();const now=Date.now();$('clock').textContent=localTime(now);$('date').textContent=new Date(now).toLocaleDateString('en-US',{timeZone:TZ,weekday:'long',month:'long',day:'numeric'})+' · Eastern';if(state.alertChecked&&now-state.alertChecked>150000){$('alertCount').textContent='STALE / UNVERIFIED';$('alertsUpdated').textContent='Alert feed overdue · last checked '+localTime(state.alertChecked);$('alertCount').classList.add('bad');if(!state.alerts.length)$('alertList').innerHTML='<div class="notice bad">Alert feed is out of date. Current warning status is unknown.</div>';}
 if(state.observation){const minutes=Math.floor((now-new Date(state.observation.timestamp))/60000);$('observationAge').textContent=minutes<0?'TIMESTAMP UNVERIFIED':minutes+' MIN AGO';$('observationAge').classList.toggle('bad',minutes>90||minutes<0);}
 if(state.radarValid&&now-state.radarValid>20*60000){$('radarStatus').textContent='RADAR STALE';$('radarStatus').classList.add('bad');}}
const map=L.map('map',{zoomControl:true,attributionControl:true,minZoom:5,maxZoom:11}).setView(CENTER,9);
// Esri's public canvas service accepts embedded wallpaper requests without an OSM tile-server dependency.
const baseMap=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{className:'radar-basemap',maxNativeZoom:10,maxZoom:11,attribution:'Esri, HERE, Garmin, © OpenStreetMap contributors, GIS user community'}).addTo(map);
baseMap.on('tileerror',()=>{state.issues.add('base map');health();}).on('load',()=>{state.issues.delete('base map');health();});
map.createPane('county');map.getPane('county').style.zIndex=450;
map.createPane('towns');map.getPane('towns').style.zIndex=460;
// Public town-center reference for the web edition.
const HERE = [40.0292, -81.0393];
map.createPane('youAreHere');map.getPane('youAreHere').style.zIndex=650;
L.circleMarker(HERE,{pane:'youAreHere',radius:7,color:'#ffffff',weight:3,fillColor:'#ff3b77',fillOpacity:1,interactive:false})
 .addTo(map).bindTooltip('Belmont town center',{permanent:true,direction:'top',offset:[0,-11],className:'you-are-here-label',opacity:1});
const alertShapes=L.layerGroup().addTo(map);
Promise.resolve(window.BELMONT_COUNTY).then(county=>L.geoJSON(county,{pane:'county',interactive:false,style:{color:'#8bf1e0',weight:2,fillColor:'#74dac5',fillOpacity:.04,dashArray:'5 5'}}).addTo(map)).catch(()=>{state.issues.add('county outline');health();});
for(const [name,lat,lon] of [['St. Clairsville',40.0803,-80.9001],['Belmont',40.0292,-81.0393],['Barnesville',39.9881,-81.1765],['Bellaire',40.0162,-80.7423],['Wheeling',40.064,-80.721],['Bridgeport',40.0698,-80.7401]]){
 L.circleMarker([lat,lon],{pane:'towns',radius:2,color:'#b3d7d6',weight:1,fillOpacity:1,interactive:false}).addTo(map);
 L.marker([lat,lon],{pane:'towns',interactive:false,icon:L.divIcon({className:'town-label'+(name==='Bridgeport'?' town-detail':''),html:esc(name),iconSize:null,iconAnchor:name==='St. Clairsville'?[87,24]:name==='Bridgeport'?[69,7]:name==='Wheeling'?[-8,16]:name==='Bellaire'?[-5,-2]:[-5,8]})}).addTo(map);
}
L.marker([39.96,-81.07],{pane:'towns',interactive:false,icon:L.divIcon({className:'county-label',html:'BELMONT COUNTY',iconSize:[160,20]})}).addTo(map);
function radarTownDetail(){document.getElementById('map').classList.toggle('radar-detail',map.getZoom()>=10);}
map.on('zoomend',radarTownDetail);radarTownDetail();
const resizeObserver=new ResizeObserver(()=>map.invalidateSize());resizeObserver.observe($('map'));
// Timestamped IEM mosaic tiles, preloaded before becoming part of the loop.
state.radarOpacity = .8;
state.radarSpeed = 700;
let radarUpdating = false;
let radarRetry = false;
let radarNext = 0;
function radarStatus() {
 const stale = state.radarValid && Date.now() - state.radarValid > 20*60000;
 const unavailable = state.frames.some(f => !f.ready);
 $('radarStatus').textContent = stale ? 'RADAR STALE' : radarUpdating ? 'LOADING SCANS…' : radarRetry ? 'UPDATE INCOMPLETE · RETRYING' : unavailable ? 'TILES UNAVAILABLE · RETRYING' : state.frames.length ? state.frames.length+' SCANS / '+Math.round((state.frames.at(-1).time-state.frames[0].time)/60000)+' MIN' : 'CONNECTING';
 $('radarStatus').classList.toggle('bad', !!(stale || radarRetry || unavailable));
}
function radarPlayback() {
 $('play').textContent = state.playing ? '❚❚' : '▶';
 $('play').setAttribute('aria-label', state.playing ? 'Pause radar' : 'Play radar');
 $('play').setAttribute('aria-pressed', String(state.playing));
 radarNext = performance.now() + state.radarSpeed;
}
function radarFrame(index) {
 const f = state.frames[index];
 if (!f) return;
 if (!f.ready) { radarStatus(); return; }
 state.frame = index;
 state.frames.forEach((frame,i) => frame.layer.setOpacity(i===index ? state.radarOpacity : 0));
 const age = Math.max(0,Math.round((Date.now()-f.time)/60000));
 $('radarTime').textContent = localTime(f.time)+' ET · '+(index===state.frames.length-1 ? 'latest scan' : 'history')+' · '+age+' min ago';
 $('timeline').value = index;
 $('timeline').setAttribute('aria-valuetext', localTime(f.time)+' Eastern, '+age+' minutes ago');
 $('radarLatest').classList.toggle('selected', index===state.frames.length-1);
}
function loadRadarScan(time) {
 return new Promise(resolve => {
  const stamp = new Date(time).toISOString().replace(/[-:T]/g,'').slice(0,12);
  const layer = L.tileLayer('https://mesonet.agron.iastate.edu/c/tile.py/1.0.0/ridge::USCOMP-N0Q-'+stamp+'/{z}/{x}/{y}.png', {opacity:0,maxNativeZoom:9,maxZoom:11,keepBuffer:1,updateWhenIdle:true,attribution:'Radar: Iowa Environmental Mesonet / NWS'});
  const frame = {time,layer,ready:false,failed:false};
  let settled = false;
  const finish = () => { if (settled) return; settled=true; clearTimeout(timer); resolve(frame); };
  const timer = setTimeout(() => { frame.failed=true; frame.ready=false; finish(); },20000);
  layer.on('loading', () => { frame.failed=false; frame.ready=false; });
  layer.on('tileerror', () => { frame.failed=true; frame.ready=false; if(state.frames.includes(frame)){state.issues.add('radar tiles');radarStatus();health();} });
  layer.on('load', () => {
   frame.ready = !frame.failed;
   finish();
   if(state.frames.includes(frame)) {
    if(state.frames.every(f=>f.ready)) state.issues.delete('radar tiles');
    radarStatus(); health();
   }
  });
  layer.addTo(map);
 });
}
async function updateRadar() {
 if(radarUpdating) return;
 radarUpdating=true; radarStatus();
 const pending=[];
 try {
  const metadata=await json('https://mesonet.agron.iastate.edu/json/tms.json');
  const service=metadata.services?.find(s=>s.id==='ridge_uscomp_n0q');
  const valid=Date.parse(service?.utc_valid);
  if(!Number.isFinite(valid) || valid>Date.now()+10*60000) throw new Error('Invalid radar timestamp');
  if(valid===state.radarValid && !radarRetry && state.frames.length && state.frames.every(f=>f.ready)) return;
  // Fetch newest first so a broken history request cannot displace usable radar.
  for(let offset=0;offset<=12;offset+=3) {
   const batch=await Promise.all(Array.from({length:Math.min(3,13-offset)},(_,i)=>loadRadarScan(valid-(offset+i)*5*60000)));
   pending.push(...batch);
   if(offset===0 && !batch[0].ready) throw new Error('Latest radar tiles unavailable');
  }
  const ready=pending.filter(f=>f.ready).sort((a,b)=>a.time-b.time);
  const old=state.frames;
  const selectedTime=old[state.frame]?.time;
  state.frames=ready; state.radarValid=valid;
  radarRetry=ready.length!==13;
  pending.filter(f=>!f.ready).forEach(f=>map.removeLayer(f.layer));
  $('timeline').max=ready.length-1; $('timeline').disabled=false;
  const previous=ready.findIndex(f=>f.time===selectedTime);
  radarFrame(!state.playing && previous>=0 ? previous : ready.length-1);
  old.forEach(f=>map.removeLayer(f.layer));
  state.issues.delete('radar tiles');
  if(radarRetry)state.issues.add('radar tiles');
 } catch(error) {
  pending.forEach(f=>map.removeLayer(f.layer)); radarRetry=true;
  throw error;
 } finally { radarUpdating=false; radarStatus(); health(); }
}
function radarStep(delta) {
 state.playing=false; radarPlayback();
 if(!state.frames.length)return;
 for(let n=1;n<=state.frames.length;n++) {
  const index=(state.frame+delta*n+state.frames.length*2)%state.frames.length;
  if(state.frames[index].ready){radarFrame(index);break;}
 }
}
$('play').onclick=()=>{state.playing=!state.playing;radarPlayback();};
$('radarPrev').onclick=()=>radarStep(-1);
$('radarNext').onclick=()=>radarStep(1);
$('radarLatest').onclick=()=>{state.playing=false;radarPlayback();radarFrame(state.frames.length-1);};
$('home').onclick=()=>map.setView(CENTER,9);
$('radarRegion').onclick=()=>map.setView(CENTER,7);
$('timeline').disabled=true;
$('timeline').oninput=e=>{state.playing=false;radarPlayback();radarFrame(Number(e.target.value));};
$('radarSpeed').onchange=e=>{state.radarSpeed=Number(e.target.value);radarPlayback();};
$('radarOpacity').oninput=e=>setRadarOpacity(Number(e.target.value)/100);
function setRadarOpacity(value){if(!Number.isFinite(value))return;state.radarOpacity=Math.max(.1,Math.min(1,value));$('radarOpacity').value=Math.round(state.radarOpacity*100);radarFrame(state.frame);}
function expandRadar(expanded){document.querySelector('.radar-panel').classList.toggle('radar-expanded',expanded);$('radarExpand').textContent=expanded?'Close large map':'Larger map';$('radarExpand').setAttribute('aria-expanded',String(expanded));map.invalidateSize();}
$('radarExpand').onclick=()=>expandRadar(!document.querySelector('.radar-panel').classList.contains('radar-expanded'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')expandRadar(false);});
L.control.scale({imperial:true,metric:false,maxWidth:100}).addTo(map);
map.on('moveend',()=>{radarStatus();});
setInterval(()=>{
 if(!state.paused && state.playing && state.frames.length && performance.now()>=radarNext){
  const count=state.frames.length;
  for(let n=1;n<=count;n++){const i=(state.frame+n)%count;if(state.frames[i].ready){radarFrame(i);break;}}
  radarNext=performance.now()+state.radarSpeed*(state.frame===count-1?3:1);
 }
},100);
setInterval(()=>{radarStatus();if(state.frames.length)radarFrame(state.frame);},15000);
setInterval(()=>{if(!state.paused)task('radar',updateRadar);},120000);
radarPlayback();

async function getPoint(){const data=await json(API+'/points/40.0803,-80.9001');state.point=data.properties;cachePut('point',state.point);}
async function forecast(){if(!state.point)await getPoint();const results=await Promise.allSettled([json(state.point.forecast),json(state.point.forecastHourly),json(state.point.forecastGridData)]);if(results[2].status==='fulfilled'){state.grid=results[2].value.properties;cachePut('grid',state.grid);}else state.grid=null;let failed=results[2].status!=='fulfilled';if(results[0].status==='fulfilled'){state.daily=results[0].value.properties.periods;cachePut('daily',state.daily);$('forecastUpdated').textContent='UPDATED '+localTime(results[0].value.properties.updateTime||results[0].value.properties.generatedAt||Date.now());renderDaily();}else failed=true;if(results[1].status==='fulfilled'){state.hourly=results[1].value.properties.periods;state.hourlyChecked=Date.now();cachePut('hourly',state.hourly);renderHourly();}else failed=true;if(failed)throw new Error('One or more forecast feeds failed');}
function renderHourly(){const periods=state.hourly.filter(p=>new Date(p.endTime)>Date.now()).slice(0,12);$('hourly').innerHTML=periods.length?periods.map((p,i)=>'<div class="hour" title="'+esc(p.shortForecast+' · Wind '+p.windSpeed+' '+p.windDirection)+'"><div class="time">'+(i===0?'Now':esc(localTime(p.startTime,{minute:undefined})))+'</div><div class="symbol">'+symbol(p.shortForecast,p.isDaytime,p.probabilityOfPrecipitation?.value)+'</div><strong>'+num(window.holidayWeather.forecastF(p,state.grid))+'°</strong><div class="rain">'+num(p.probabilityOfPrecipitation?.value,'%')+'</div></div>').join(''):'<div class="notice bad">Hourly forecast is out of date.</div>';}
function renderDaily(){const groups=new Map();for(const p of state.daily){if(new Date(p.endTime)<=Date.now())continue;const key=dateKey(p.startTime);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}const days=[...groups.entries()].slice(0,7);$('daily').innerHTML=days.length?days.map(([key,periods],i)=>{const day=periods.find(p=>p.isDaytime);const night=periods.find(p=>!p.isDaytime);const primary=day||night;const pops=periods.map(p=>p.probabilityOfPrecipitation?.value).filter(Number.isFinite);const label=key===dateKey(Date.now())?'Today':new Date(primary.startTime).toLocaleDateString('en-US',{timeZone:TZ,weekday:'short'});return '<div class="day" title="'+esc(periods.map(p=>p.name+': '+p.detailedForecast).join('\n\n'))+'"><div class="dayname">'+label+'</div><div class="symbol">'+symbol(primary.shortForecast,primary.isDaytime,primary.probabilityOfPrecipitation?.value)+'</div><div class="temps">'+(day?num(window.holidayWeather.forecastF(day,state.grid))+'°':'—')+'<span>'+(night?num(window.holidayWeather.forecastF(night,state.grid))+'°':'—')+'</span></div><div class="desc">'+esc(primary.shortForecast)+'</div><div class="rain">'+(pops.length?Math.max(...pops)+'% precip':'— precip')+'</div></div>';}).join(''):'<div class="notice bad">Seven-day forecast is out of date.</div>';}
function celsius(q){if(q?.value==null)return null;if(q.unitCode?.endsWith('degF'))return(q.value-32)*5/9;return q.value;}
function mph(q){if(q?.value==null)return null;if(q.unitCode?.endsWith('km_h-1'))return q.value*.621371;if(q.unitCode?.endsWith('m_s-1'))return q.value*2.236936;return q.unitCode?.endsWith('mi_h-1')?q.value:null;}
async function observations(){const data=await json(API+'/stations/KHLG/observations/latest');const p=data.properties;if(!p.timestamp)throw new Error('Observation has no timestamp');state.observation=p;cachePut('observation',p);renderObservation();}
function renderObservation(){const p=state.observation;if(!p)return;const c=celsius(p.temperature),f=c==null?null:c*1.8+32;const chill=celsius(p.windChill),heat=celsius(p.heatIndex);const apparent=chill??heat??c;const speed=mph(p.windSpeed);const direction=p.windDirection?.value;const dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];const display=c;$('temperature').textContent=num(display==null?null:display*1.8+32);$('temperatureToggle').textContent=window.holidayWeather.feelsLike?'Feels like: ON':'Feels like: OFF';$('temperatureToggle').setAttribute('aria-pressed',String(window.holidayWeather.feelsLike));$('temperatureToggle').title=window.holidayWeather.feelsLike?'Click to show actual air temperature':'Click to show NOAA wind chill or heat index (calculated from NOAA observations when needed)';$('secondaryTempLabel').textContent='FEELS LIKE';$('condition').textContent=p.textDescription||'Condition unavailable';$('conditionIcon').innerHTML=symbol(p.textDescription,new Date().getHours()>6&&new Date().getHours()<19,null,true);$('station').textContent='Wheeling Ohio County Airport (KHLG) · nearby station';const secondary=window.holidayWeather.feelsC(p);$('feels').textContent=num(secondary==null?null:secondary*1.8+32,'°F');$('humidity').textContent=num(p.relativeHumidity?.value,'%');$('wind').textContent=(speed==null?'—':num(speed,' mph'))+(direction==null?'':' '+dirs[Math.round(direction/22.5)%16]);$('gust').textContent=num(mph(p.windGust),' mph');$('pressure').textContent=num((p.barometricPressure?.value??p.seaLevelPressure?.value)==null?null:(p.barometricPressure?.value??p.seaLevelPressure?.value)/3386.389,' inHg',2);$('visibility').textContent=num(p.visibility?.value==null?null:p.visibility.value/1609.344,' mi',1);tick();}
const alertKind=p=>/warning/i.test(p.event)?'warning':/watch/i.test(p.event)?'watch':'advisory';
const rank=p=>({Extreme:0,Severe:1,Moderate:2,Minor:3,Unknown:4}[p.severity]??5);
async function alerts(){const zones=['OHC013','OHZ059'];const responses=await Promise.all(zones.map(zone=>json(API+'/alerts/active?zone='+zone)));const unique=new Map();for(const response of responses)for(const f of response.features||[])unique.set(f.id,f);state.alerts=[...unique.values()].filter(f=>f.properties.status==='Actual'&&new Date(f.properties.expires)>Date.now()&&f.properties.messageType!=='Cancel').sort((a,b)=>rank(a.properties)-rank(b.properties));state.alertChecked=Date.now();cachePut('alerts',{features:state.alerts,checked:state.alertChecked});renderAlerts();}
function renderAlerts(){alertShapes.clearLayers();const current=state.alerts.filter(f=>new Date(f.properties.expires)>Date.now());const fresh=state.alertChecked&&Date.now()-state.alertChecked<150000&&navigator.onLine;$('alertCount').textContent=fresh?(current.length?current.length+' ACTIVE':'NO ACTIVE ALERTS'):'UNVERIFIED';$('alertCount').classList.toggle('bad',!fresh);$('alertsUpdated').textContent=state.alertChecked?'Last checked '+localTime(state.alertChecked)+' ET · checks every 60 sec':'Awaiting first update';if(!current.length){$('alertList').innerHTML=fresh?'<div class="clear-status"><strong>✓ No active alerts</strong><p>No NWS warnings, watches, or advisories returned for Belmont County.</p></div>':'<div class="notice bad">Current warning status unknown. Waiting for a successful alert update.</div>';return;}
 $('alertList').innerHTML=current.map((f,i)=>{const p=f.properties;return '<article class="alert-card '+alertKind(p)+'" tabindex="0" role="button" data-alert="'+i+'"><h3>'+esc(p.event)+'</h3><p>'+esc(p.headline||p.areaDesc)+'</p><small>'+esc(p.severity)+' · expires '+esc(localTime(p.expires))+' ET · click for details</small></article>';}).join('');
 for(const element of $('alertList').querySelectorAll('[data-alert]')){const show=()=>{const p=current[Number(element.dataset.alert)].properties;$('dialogTitle').textContent=p.event;$('dialogMeta').textContent=p.areaDesc+' · expires '+localTime(p.expires)+' ET';$('dialogText').textContent=[p.description,p.instruction].filter(Boolean).join('\n\n');$('alertDialog').showModal();};element.onclick=show;element.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')show();};}
 for(const f of current)if(f.geometry)L.geoJSON(f,{style:{color:alertKind(f.properties)==='warning'?'#ff657e':'#f5c567',weight:2,fillOpacity:.08}}).addTo(alertShapes);
}
$('closeDialog').onclick=()=>$('alertDialog').close();
function restore(){const grid=cacheGet('grid',6*3600000);if(grid)state.grid=grid.value;const point=cacheGet('point',86400000);if(point)state.point=point.value;const daily=cacheGet('daily',6*3600000);if(daily){state.daily=daily.value;renderDaily();$('forecastUpdated').textContent='CACHED · '+localTime(daily.at);}const hourly=cacheGet('hourly',3*3600000);if(hourly){state.hourly=hourly.value;state.hourlyChecked=hourly.at;renderHourly();}const observation=cacheGet('observation',6*3600000);if(observation){state.observation=observation.value;renderObservation();}const a=cacheGet('alerts',24*3600000);if(a){state.alerts=a.value.features;state.alertChecked=a.value.checked;renderAlerts();}}
async function initial(){restore();await Promise.allSettled([task('forecast',forecast),task('observations',observations),task('alerts',alerts),task('radar',updateRadar)]);tick();}
window.wallpaperPropertyListener={applyUserProperties(properties){window.holidayWeather.apply(properties);if(properties.desktopmargin)document.documentElement.style.setProperty('--desktop-left',Math.max(0,Math.min(600,Number(properties.desktopmargin.value)))+'px');if(properties.taskbarmargin)document.documentElement.style.setProperty('--taskbar-space',Math.max(30,Math.min(160,Number(properties.taskbarmargin.value)))+'px');if(properties.radaropacity){setRadarOpacity(Number(properties.radaropacity.value)/100);}if(properties.radarzoom)map.setZoom(Number(properties.radarzoom.value));if(properties.animation){state.playing=!!properties.animation.value;radarPlayback();}},setPaused(paused){state.paused=paused;if(!paused){task('alerts',alerts);task('radar',updateRadar);radarNext=0;tick();}}};
setInterval(tick,1000);setInterval(()=>{if(!state.paused)task('alerts',alerts);renderAlerts();},60000);setInterval(()=>{if(!state.paused){task('forecast',forecast);task('observations',observations);}},300000);setInterval(()=>{if(!state.paused)task('point lookup',getPoint);},86400000);window.addEventListener('online',()=>{task('alerts',alerts);task('forecast',forecast);task('observations',observations);task('radar',updateRadar);});tick();initial();


function renderSky(){const times=SunCalc.getTimes(new Date(),40.0803,-80.9001);const moon=SunCalc.getMoonIllumination(new Date());$('sunrise').textContent=localTime(times.sunrise);$('sunset').textContent=localTime(times.sunset);$('moon').textContent=Math.round(moon.fraction*100)+'% lit';$('moon').title=(moon.phase<.5?'Waxing':'Waning')+' · approximate illumination';}
renderSky();setInterval(renderSky,60000);




$('temperatureToggle').onclick=()=>{window.holidayWeather.toggleFeels();window.holidayWeather.renderMode();};
$('christmasToggle').onclick=()=>window.holidayWeather.toggleChristmas();

window.holidayWeather.renderMode();
