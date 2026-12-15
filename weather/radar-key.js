'use strict';
(()=>{
 if(!document.getElementById('map'))return;
 const button=document.createElement('button');button.type='button';button.id='radarKeyButton';button.textContent='Radar symbols & colors';button.setAttribute('aria-haspopup','dialog');
 document.querySelector('.radar-tools>div').append(button);
 const dialog=document.createElement('dialog');dialog.className='radar-key-dialog';dialog.id='radarKeyDialog';dialog.setAttribute('aria-labelledby','radarKeyTitle');
 dialog.innerHTML=`<button type="button" id="radarKeyClose" class="radar-key-close">Close ×</button><h2 id="radarKeyTitle">Radar symbols & colors</h2>
 <p>This map uses observed NEXRAD reflectivity. The time beside the playback buttons is the selected scan time; <b>Latest</b> pauses on the newest loaded scan.</p>
 <h3>Radar echoes · selected reference colors</h3>
 <div class="radar-key-swatches"><span><i style="--echo:#4568a6"></i>10 dBZ</span><span><i style="--echo:#43d67e"></i>20 dBZ</span><span><i style="--echo:#0b840e"></i>30 dBZ</span><span><i style="--echo:#ffe200"></i>40 dBZ</span><span><i style="--echo:#f80000"></i>50 dBZ</span><span><i style="--echo:#ffeaff"></i>60 dBZ</span><span><i style="--echo:#a400f7"></i>70 dBZ</span></div>
 <p>dBZ measures radar echo strength. Higher numbers mean stronger returns. These colors do not identify rain versus snow, give an exact surface rainfall rate, or confirm a tornado. Opacity and the map underneath affect how colors look. Blank map areas can also reflect missing coverage.</p>
 <h3>Overlays & markers</h3>
 <div class="radar-symbol-key">
 <div class="key-sample"><span class="key-arrow">↑</span></div><div><strong>Pale-yellow arrow · estimated storm motion</strong><small>Points in the estimated direction of travel of an algorithm-tracked radar cell. Hover for radar site, cell ID, speed in mph and report time. This is not a surface-wind arrow or a tornado symbol.</small></div>
 <div class="key-sample"><i class="key-ring" style="--ring:#5bc9ff"></i><i class="key-ring" style="--ring:#e6f4ff"></i><i class="key-ring" style="--ring:#df9dff"></i></div><div><strong>Town rings · blue rain / white snow / purple freezing precipitation</strong><small>Open-Meteo model estimates at selected town points, not radar precipitation classification. Hover for town, type and estimate time. Ring size does not show a storm's size.</small></div>
 <div class="key-sample"><i class="key-location"></i></div><div><strong>Pink dot with a white edge · Belmont town center</strong><small>Public town-center reference point.</small></div>
 <div class="key-sample"><i class="key-county"></i></div><div><strong>Dashed mint outline · Belmont County</strong><small>County boundary, not a weather warning.</small></div>
 <div class="key-sample"><i class="key-warning"></i><i class="key-advisory"></i></div><div><strong>Pink/red area · warning / gold area · other active alert</strong><small>NWS alert geometry is drawn when supplied. Some countywide alerts have no polygon. Read the alert card for event, affected area, expiration and instructions.</small></div>
 <div class="key-sample"><i class="key-town"></i></div><div><strong>Small pale dots and names · local towns</strong><small>The distance scale is in miles; north is at the top. The + / − controls change zoom.</small></div>
 </div>
 <p><b>Timing:</b> storm arrows and town rings refresh independently and show recent estimates, even when the radar loop is displaying an older scan. An absent symbol can mean no matching data, a disabled overlay, or an unavailable feed.</p>
 <p>Color and storm-motion references: <a href="https://mesonet.agron.iastate.edu/GIS/rasters.php?rid=2" target="_blank" rel="noopener">IEM reflectivity palette</a> · <a href="https://mesonet.agron.iastate.edu/request/gis/nexrad_storm_attrs.php" target="_blank" rel="noopener">IEM storm attributes</a></p>
 `;
 document.body.append(dialog);button.onclick=()=>dialog.showModal();document.getElementById('radarKeyClose').onclick=()=>dialog.close();
 const legend=document.querySelector('.legend');if(legend){const labels=legend.querySelectorAll('span');if(labels.length===2){labels[0].textContent='WEAKER';labels[1].textContent='STRONGER';}legend.title='Approximate radar echo strength; open Radar symbols & colors for dBZ references and overlay meanings.';}
})();
