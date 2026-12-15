'use strict';
window.weatherIcons = {
 choose(text='',day=true,pop=null,observed=false) {
  const s=String(text).toLowerCase();
  const wet=observed||(Number.isFinite(pop)&&pop>=50);
  if(/snow|flurr|blizzard|sleet|ice pellets/.test(s)) return ['1f328-fe0f','Snow'];
  if(wet&&/thunder/.test(s))return ['26c8-fe0f','Thunderstorms'];
  if(wet&&/rain|drizzle|shower|thunder/.test(s))return [/sun|partly/.test(s)&&day?'1f326-fe0f':'1f327-fe0f','Rain'];
  if(/fog|mist|haze|smoke/.test(s))return ['1f32b-fe0f','Fog'];
  if(/mostly cloudy|overcast|^cloudy/.test(s))return ['2601-fe0f','Cloudy'];
  if(/partly|mostly sunny|mostly clear/.test(s))return day?['26c5','Partly cloudy']:['1f319','Partly cloudy night'];
  if(/rain|drizzle|shower|thunder|cloud/.test(s))return ['2601-fe0f','Cloudy'];
  if(/wind|breezy/.test(s))return ['1f32c-fe0f','Windy'];
  return day?['2600-fe0f','Sunny']:['1f319','Clear night'];
 },
 html(text,day,pop,observed=false) {
  const [file,label]=this.choose(text,day,pop,observed);
  return '<img class="apple-weather-icon" src="vendor/apple-weather/'+file+'.png" alt="'+label+'" draggable="false">';
 }
};
