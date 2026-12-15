(function (host) {
 'use strict';
 const finite=Number.isFinite, QUARTER=15*60000;
 function precipitationKind(code){return [56,57,66,67].includes(code)?'ice':[71,73,75,77,85,86].includes(code)?'snow':[51,53,55,61,63,65,80,81,82,95,96,99].includes(code)?'rain':'dry';}
 function minuteRows(m,checked,now=Date.now()){
  if(!m||!finite(checked)||now-checked>40*60000||checked>now+5*60000)return [];
  return (m.time||[]).map((t,i)=>({time:t*1000,amount:m.precipitation?.[i],code:m.weather_code?.[i]})).filter(p=>p.time>now&&finite(p.amount)&&p.amount>=0&&finite(p.code)).sort((a,b)=>a.time-b.time);
 }
 function precipitationWindow(rows,now=Date.now()){
  // Only contiguous quarter-hours beginning at the current interval count as coverage.
  const covered=[];let end=now;
  for(const row of rows){if(row.time<=end)continue;if(row.time-end>QUARTER+1000)break;covered.push(row);end=row.time;}
  if(!covered.length)return {available:false};
  const index=covered.findIndex(p=>p.amount>=.1),first=covered[index];
  if(!first)return {available:true,wet:false,through:end};
  let last=index;while(last+1<covered.length&&covered[last+1].amount>=.1)last++;
  const kind=precipitationKind(first.code);
  return {available:true,wet:true,kind:kind==='dry'?'precipitation':kind,start:Math.max(now,first.time-QUARTER),inProgress:index===0,end:last+1<covered.length?covered[last].time:null,through:end};
 }
 function nextHours(hourly,now=Date.now()){
  return (hourly||[]).filter(p=>Date.parse(p.endTime)>now&&Date.parse(p.startTime)<now+12*3600000).sort((a,b)=>Date.parse(a.startTime)-Date.parse(b.startTime));
 }
 function briefing(hourly,now=Date.now()){
  const periods=nextHours(hourly,now),temps=periods.map(p=>finite(p.temperature)?p.temperatureUnit==='C'?p.temperature*1.8+32:p.temperature:null).filter(finite);
  const pops=periods.map(p=>p.probabilityOfPrecipitation?.value).filter(v=>finite(v)&&v>=0&&v<=100);
  const winds=periods.flatMap(p=>typeof p.windSpeed==='string'&&/mph/.test(p.windSpeed)?(p.windSpeed.match(/\d+(?:\.\d+)?/g)||[]).map(Number):[]);
  const change=periods.find(p=>finite(p.probabilityOfPrecipitation?.value)&&p.probabilityOfPrecipitation.value>=50);
  return {count:periods.length,low:temps.length?Math.min(...temps):null,high:temps.length?Math.max(...temps):null,pop:pops.length?Math.max(...pops):null,wind:winds.length?Math.max(...winds):null,change,complete:periods.length>=12&&Date.parse(periods[0].startTime)<=now&&Date.parse(periods.at(-1).endTime)>=now+12*3600000};
 }
 function freshness(at,limit,now=Date.now()){
  const value=typeof at==='string'?Date.parse(at):at;
  if(!finite(value)||value<=0)return 'unavailable';
  if(value>now+5*60000)return 'unverified';
  return now-value>limit?'stale':'fresh';
 }
 function airF(p){return finite(p?.temperature)?p.temperatureUnit==='C'?p.temperature*1.8+32:p.temperature:null;}
 function planning(hourly,now=Date.now()){
  const periods=(hourly||[]).filter(p=>Date.parse(p.endTime)>now&&Date.parse(p.startTime)<now+48*3600000).sort((a,b)=>Date.parse(a.startTime)-Date.parse(b.startTime));
  const next24=periods.filter(p=>Date.parse(p.startTime)<now+24*3600000);
  let best=null,run=null;
  for(const p of next24){
   const start=Math.max(now,Date.parse(p.startTime)),end=Math.min(now+24*3600000,Date.parse(p.endTime)),pop=p.probabilityOfPrecipitation?.value;
   const lower=finite(pop)&&pop>=0&&pop<=20&&typeof p.shortForecast==='string'&&p.shortForecast.trim().length>0&&!/rain|snow|sleet|drizzle|thunder|freezing|shower|flurr/i.test(p.shortForecast);
   if(!lower||end<=start){run=null;continue;}
   run=run&&Math.abs(start-run.end)<1000?{...run,end,peak:Math.max(run.peak,pop)}:{start,end,peak:pop};
   if(run.end-run.start>=2*3600000&&(!best||run.end-run.start>best.end-best.start))best={...run};
  }
  const current=periods.find(p=>Date.parse(p.startTime)<=now&&Date.parse(p.endTime)>now),later=periods.find(p=>Date.parse(p.startTime)<=now+6*3600000&&Date.parse(p.endTime)>now+6*3600000);
  const change=airF(current)!=null&&airF(later)!=null?airF(later)-airF(current):null;
  const freeze=periods.find(p=>airF(p)!=null&&airF(p)<=32);
  return {window:best,change,freeze:freeze?{time:Math.max(now,Date.parse(freeze.startTime)),temperature:airF(freeze)}:null,next24};
 }
 const api={precipitationKind,minuteRows,precipitationWindow,nextHours,briefing,freshness,airF,planning};
 if(typeof module==='object'&&module.exports)module.exports=api;else host.WeatherFeatureLogic=api;
})(globalThis);
