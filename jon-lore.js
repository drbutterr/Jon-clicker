export const lorePhotos=[
 {id:'trio',name:'The Board Meeting',role:'group',image:'assets/jon-lore/trio.png',alt:'Forrest, Silas and Jon hanging out',caption:'Forrest called a board meeting. Jon brought Silas. Nobody brought a business plan.'},
 {id:'band',name:'Saxophone CEO',role:'jon',image:'assets/jon-lore/jon-band.png',alt:'Jon with his saxophone',caption:'Jon has acquired a saxophone. The economy has acquired a problem.'},
 {id:'bodyshop',name:'Bluetooth Bumper',role:'prop',image:'assets/jon-lore/bodyshop.png',alt:'The car from the photo supplied by Jon',caption:'Jon ordered the premium airflow package. The front bumper is now wireless.'}
];
export const castProfiles={jon:{name:'Jon',image:'assets/jon-lore/jon-band.png'},forrest:{name:'Forrest',image:'IMG_0228-removebg-preview.png'}};
export const isForrestMode=game=>game.forrestMode===true||(game.skin==='forrest'&&game.forrestOptIn===true);
export function castText(text,mode){return mode?String(text).replace(/\b(Jon|Forrest)\b/gi,word=>{const replacement=word.toLowerCase()==='jon'?'Forrest':'Jon';return word===word.toUpperCase()?replacement.toUpperCase():word===word.toLowerCase()?replacement.toLowerCase():replacement}):String(text)}
export function castPhoto(photo,mode){if(!mode)return photo.image;return photo.role==='jon'?castProfiles.forrest.image:photo.role==='forrest'?castProfiles.jon.image:photo.image}
const textSources=new WeakMap(),attributeSources=new WeakMap();
export function projectCast(root,mode){
 if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while(node=walker.nextNode()){if(node.parentElement?.closest('[data-cast-fixed],script,style'))continue;const old=textSources.get(node),source=old&&node.nodeValue===old.rendered?old.source:node.nodeValue,rendered=castText(source,mode);if(node.nodeValue!==rendered)node.nodeValue=rendered;textSources.set(node,{source,rendered})}
 for(const el of root.querySelectorAll('[alt],[title],[aria-label]')){if(el.closest('[data-cast-fixed]'))continue;let originals=attributeSources.get(el);if(!originals){originals={};attributeSources.set(el,originals)}for(const name of ['alt','title','aria-label']){if(!el.hasAttribute(name))continue;const value=el.getAttribute(name),old=originals[name],source=old&&old.rendered===value?old.source:value,rendered=castText(source,mode);if(value!==rendered)el.setAttribute(name,rendered);originals[name]={source,rendered}}}
}
