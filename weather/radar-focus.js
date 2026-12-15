'use strict';
(()=>{
 document.documentElement.classList.add('radar-focus');
 const tools=document.querySelector('.radar-tools>div');
 const commute=document.getElementById('commuteDetails');if(commute)tools.append(commute);
 const labels=document.createElement('button');labels.type='button';labels.textContent='Map labels: OFF';labels.setAttribute('aria-pressed','false');tools.append(labels);
 const locationMarkers=[];map.eachLayer(layer=>{if(layer.getTooltip?.()&&(layer.options.pane==='youAreHere'||layer.options.pane==='commuteStops')){layer.getTooltip().options.permanent=false;layer.closeTooltip();locationMarkers.push(layer);}});
 labels.onclick=()=>{const on=labels.getAttribute('aria-pressed')!=='true';labels.setAttribute('aria-pressed',String(on));labels.textContent='Map labels: '+(on?'ON':'OFF');document.getElementById('map').classList.toggle('show-map-labels',on);for(const marker of locationMarkers){marker.getTooltip().options.permanent=on;if(on)marker.openTooltip();else marker.closeTooltip();}};
 // Give every town dot its own name, including when permanent labels are off.
 const townNames=[];map.eachLayer(layer=>{if(layer.options.pane==='towns'&&layer.options.icon?.options.className?.includes('town-label'))townNames.push({point:layer.getLatLng(),name:layer.options.icon.options.html});});
 const hoverMarkers=[...locationMarkers];map.eachLayer(layer=>{if(layer.options.pane==='towns'&&layer instanceof L.CircleMarker){const town=townNames.find(t=>t.point.equals(layer.getLatLng()));if(town){layer.bindTooltip(town.name,{direction:'top',offset:[0,-9],className:'commute-map-label'});layer.setRadius(4);hoverMarkers.push(layer);}}});
 for(const marker of hoverMarkers){marker.options.interactive=true;const el=marker.getElement();if(el){el.classList.add('leaflet-interactive');marker.addInteractiveTarget(el);el.setAttribute('aria-label',marker.getTooltip().getContent());}marker.on('mouseover',()=>marker.openTooltip());marker.on('mouseout',()=>{if(labels.getAttribute('aria-pressed')!=='true'||!locationMarkers.includes(marker))marker.closeTooltip();});}
 setTimeout(()=>map.invalidateSize(),100);
})();
