'use strict';
(function(){
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const hw=window.holidayWeather={christmas:read('belmont-christmas',false),y2k:false,feelsLike:read('belmont-feelslike',false)};
 function value(q){return q&&Number.isFinite(q.value)?q.value:null}
 function c(q){const v=value(q);return v==null?null:q.unitCode?.endsWith('degF')?(v-32)/1.8:v}
 hw.feelsC=function(p){const t=c(p.temperature);if(t==null)return null;const f=t*1.8+32;const wind=value(p.windSpeed);let mph=null;if(wind!=null){const u=p.windSpeed.unitCode||'';mph=u.endsWith('km_h-1')?wind/1.609344:u.endsWith('m_s-1')?wind*2.236936:u.endsWith('mi_h-1')?wind:null;}
  if(f<=50){const wc=c(p.windChill);if(wc!=null)return wc;if(mph==null)return null;if(mph>3)return(35.74+.6215*f-35.75*Math.pow(mph,.16)+.4275*f*Math.pow(mph,.16)-32)/1.8;return t;}
  if(f>=80){const hi=c(p.heatIndex);if(hi!=null)return hi;const rh=value(p.relativeHumidity);if(rh==null)return null;let h=.5*(f+61+(f-68)*1.2+rh*.094);h=(h+f)/2;if(h>=80){h=-42.379+2.04901523*f+10.14333127*rh-.22475541*f*rh-.00683783*f*f-.05481717*rh*rh+.00122874*f*f*rh+.00085282*f*rh*rh-.00000199*f*f*rh*rh;if(rh<13&&f<=112)h-=(13-rh)/4*Math.sqrt((17-Math.abs(f-95))/17);else if(rh>85&&f<=87)h+=(rh-85)/10*(87-f)/5;}return(h-32)/1.8;}
  return t;
 };
 hw.countdown=function(now=new Date()) {const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));if(parts.month===12&&parts.day===25)return'Merry Christmas, Belmont!';const year=parts.year+(parts.month===12&&parts.day>25?1:0);const target=Date.parse(year+'-12-25T00:00:00-05:00');const total=Math.max(0,Math.floor((target-now.getTime())/1000));return Math.floor(total/86400)+'d '+String(Math.floor(total/3600)%24).padStart(2,'0')+'h '+String(Math.floor(total/60)%60).padStart(2,'0')+'m '+String(total%60).padStart(2,'0')+'s until Christmas';};
 hw.paint=function(){const theme=hw.christmas?'christmas':hw.y2k?'y2k':'classic';document.documentElement.dataset.theme=theme;document.querySelector('.eyebrow').textContent=hw.christmas?'OHIO VALLEY / CHRISTMAS WEATHER':hw.y2k?'OHIO VALLEY / WEATHER.NET 2000':'OHIO VALLEY / WEATHER STATION';document.getElementById('christmasToggle').textContent='Christmas: '+(hw.christmas?'ON':'OFF');document.getElementById('christmasToggle').setAttribute('aria-pressed',String(hw.christmas));const el=document.getElementById('christmasCountdown');el.hidden=!hw.christmas;el.textContent=hw.countdown();};
 hw.toggleChristmas=()=>{hw.christmas=!hw.christmas;save('belmont-christmas',hw.christmas);hw.paint()};
 hw.toggleFeels=()=>{hw.feelsLike=!hw.feelsLike;save('belmont-feelslike',hw.feelsLike)};
 hw.apply=p=>{if(p.y2ktheme)hw.y2k=!!p.y2ktheme.value;if(p.christmastheme)hw.christmas=!!p.christmastheme.value;if(p.feelslike){hw.feelsLike=!!p.feelslike.value;hw.renderMode()}hw.paint()};

 function interval(row){const parts=(row.validTime||'').split('/');const m=/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(parts[1]||'');if(!m)return null;const start=Date.parse(parts[0]),end=start+((+m[1]||0)*86400+(+m[2]||0)*3600+(+m[3]||0)*60+(+m[4]||0))*1000;return Number.isFinite(start)&&end>start?[start,end]:null}
 hw.forecastF=function(p){if(!Number.isFinite(p?.temperature))return null;return p.temperatureUnit==='C'?p.temperature*1.8+32:p.temperature};
 hw.renderMode=function(){if(typeof renderObservation==='function')renderObservation();if(typeof renderHourly==='function')renderHourly();if(typeof renderDaily==='function')renderDaily();const h=document.getElementById('hourlyModeLabel'),d=document.getElementById('dailyModeLabel');if(h)h.textContent='THE NEXT 12 HOURS · AIR TEMP';if(d)d.textContent='7-DAY OUTLOOK · AIR TEMP';const b=document.getElementById('temperatureToggle');if(b){b.textContent='Feels like: '+(hw.feelsLike?'ON':'OFF');b.setAttribute('aria-pressed',String(hw.feelsLike));}};
 hw.paint();setInterval(()=>{if(hw.christmas)document.getElementById('christmasCountdown').textContent=hw.countdown()},1000);
})();
