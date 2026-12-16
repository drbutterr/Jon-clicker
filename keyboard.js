const scopes=new Set();
const arrows={w:['ArrowUp',38],a:['ArrowLeft',37],s:['ArrowDown',40],d:['ArrowRight',39]};
function editable(target){return !!target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.closest?.('[contenteditable]:not([contenteditable="false"])'))}
export function releaseMappedKeys(){for(const scope of scopes)scope.release()}
export function attachWasdMapping(win,{enabled,active=()=>true,frames=true}){
 let doc;try{doc=win.document}catch{return ()=>{}}const held=new Map(),children=new Map();let observer=null;
 function emit(type,arrow,target,original={}){try{const event=new win.KeyboardEvent(type,{key:arrow[0],code:arrow[0],keyCode:arrow[1],which:arrow[1],bubbles:true,cancelable:true,composed:true,repeat:!!original.repeat,shiftKey:!!original.shiftKey});for(const field of ['keyCode','which'])if(event[field]!==arrow[1])Object.defineProperty(event,field,{get:()=>arrow[1]});(target?.isConnected?target:doc.body||win).dispatchEvent(event)}catch{}}
 function release(){for(const {arrow,target} of held.values())emit('keyup',arrow,target);held.clear()}
 function handle(event){const target=event.composedPath?.()[0]||event.target,key=String(event.key||'').toLowerCase(),arrow=arrows[key];if(!arrow)return;if(event.type==='keyup'&&held.has(key)){const down=held.get(key);held.delete(key);event.preventDefault();event.stopImmediatePropagation();emit('keyup',down.arrow,down.target,event);return}if(!enabled()||!active()||event.ctrlKey||event.metaKey||event.altKey||event.isComposing||editable(target))return;event.preventDefault();event.stopImmediatePropagation();if(event.type==='keydown')held.set(key,{arrow,target});emit(event.type,arrow,target,event)}
 function focus(event){if(editable(event.composedPath?.()[0]||event.target))release()}
 win.addEventListener('keydown',handle,true);win.addEventListener('keyup',handle,true);win.addEventListener('blur',release);doc.addEventListener('focusin',focus,true);
 function watch(frame){if(children.has(frame))return;let unbind=()=>{};const load=()=>{unbind();try{unbind=attachWasdMapping(frame.contentWindow,{enabled,active,frames:true})}catch{unbind=()=>{}}};frame.addEventListener('load',load);load();children.set(frame,()=>{frame.removeEventListener('load',load);unbind()})}
 if(frames){const scan=()=>{for(const frame of doc.querySelectorAll('iframe'))watch(frame);for(const [frame,dispose] of children)if(!frame.isConnected){dispose();children.delete(frame)}};scan();observer=new win.MutationObserver(scan);observer.observe(doc,{childList:true,subtree:true})}
 const scope={release};scopes.add(scope);return ()=>{release();try{win.removeEventListener('keydown',handle,true);win.removeEventListener('keyup',handle,true);win.removeEventListener('blur',release)}catch{}doc.removeEventListener('focusin',focus,true);observer?.disconnect();for(const dispose of children.values())dispose();children.clear();scopes.delete(scope)};
}
