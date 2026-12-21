const endpoint='https://jon-garden-rankings.tartchair16384.chatgpt.site/garden';
const farmKey='gardenOfJon.v1',rankKey='gardenOfJon.rank.v1';
const button=document.querySelector('#garden-account'),panel=document.querySelector('#garden-login');
const status=panel.querySelector('p'),googleButton=panel.querySelector('div'),logout=panel.querySelector('#garden-logout');
let signing=false,needsLogin=false,account=null,pending=null,writing=null,timer,blocked=false,clientId,script;
async function request(payload){
 const res=await fetch(endpoint,{method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Object.assign(Error(),{status:res.status});
 return res.json();
}
function show(text){
 status.textContent=text;
 if(!panel.open)panel.showModal();
}
function fail(error){
 needsLogin=error.status===401;
 blocked=error.status===409;
 button.textContent='Sync paused';
 show(blocked?'Another device saved first. Reload to use that farm. Unsynced changes here will be lost.':
  error.status===401?'Sign in again with the same account to finish saving.':'Sync interrupted. Keep this tab open and retry when connected.');
 panel.querySelector('#garden-retry').hidden=blocked||error.status===401;
 googleButton.hidden=error.status!==401;
 logout.hidden=true;
}
function schedule(){
 if(!timer&&!blocked&&!needsLogin)timer=setTimeout(()=>void flush().catch(fail),10000);
}
function flush(){
 clearTimeout(timer);timer=null;
 if(writing)return writing;
 if(!account||blocked)return Promise.reject(Error());
 writing=(async()=>{
  while(pending||account.dirty){
   if(!pending){
    pending={action:'save',revision:account.revision,id:crypto.randomUUID(),value:structuredClone(account.value)};
    account.dirty=false;
   }
   const result=await request({...pending,credential:account.credential});
   if(result.revision!==pending.id)throw Error();
   account.revision=result.revision;
   pending=null;
  }
  button.textContent='Synced';
 })().finally(()=>{writing=null});
 return writing;
}
function update(k,v){
 const field=k===farmKey?'farm':'profile';
 if(!account||blocked||account.raw[field]===v)return;
 account.raw[field]=v;
 account.value[field]=JSON.parse(v);
 account.dirty=true;
 button.textContent='Saving…';
 schedule();
}
const storage={
 getItem:k=>account.raw[k===farmKey?'farm':'profile'],
 setItem:update,removeItem:k=>update(k,null),flush
};
export function connectGarden(frame){
 if(!account)return;
 Object.defineProperty(frame,'gardenStorage',{value:storage});
}
async function signIn({credential}){
 if(signing||!panel.open)return;
 signing=true;panel.querySelector("form button").disabled=true;
 googleButton.hidden=true;
 show('Checking your Garden…');
 try{
  const result=await request({action:'load',credential});
  if(account){
   if(account.owner!==result.owner){show('Choose the account you started playing with.');googleButton.hidden=false;return}
   account.credential=credential;needsLogin=false;
   await flush();
  }else{
   const farm=localStorage.getItem(farmKey),profile=localStorage.getItem(rankKey);
   const migrate=!result.revision&&(farm||profile);
   if(migrate){
    const id=crypto.randomUUID();
    const value={farm:JSON.parse(farm),profile:JSON.parse(profile)};
    const confirmed=await request({action:'save',credential,revision:null,id,value});
    if(confirmed.revision!==id)throw Error();
    result.value=value;result.revision=id;
    if(localStorage.getItem(farmKey)===farm&&localStorage.getItem(rankKey)===profile){
     localStorage.removeItem(rankKey);localStorage.removeItem(farmKey);
    }
   }
   const value=result.value??{farm:null,profile:null};
   account={credential,owner:result.owner,revision:result.revision,value,raw:{farm:value.farm?JSON.stringify(value.farm):null,profile:value.profile?JSON.stringify(value.profile):null}};
   account.message=migrate?'Your existing Garden was saved to Google-linked storage.':farm||profile?'Using your cloud Garden. The separate guest save stays on this device.':'Your Garden will sync as you play.';
  }
  logout.hidden=false;
  button.textContent='Synced';
  status.textContent=account.message;
  panel.querySelector('#garden-retry').hidden=true;
 }catch(error){
  if(account)return fail(error);
  show('Couldn’t connect your Garden. Your local progress is unchanged. Try signing in again.');
  googleButton.hidden=false;
 }finally{signing=false;panel.querySelector("form button").disabled=false}
}
panel.addEventListener('cancel',e=>{if(signing)e.preventDefault()});
logout.onclick=async()=>{
 try{
  await flush();
  account=null;
  window.google.accounts.id.disableAutoSelect();
  button.textContent='Sign in';
  panel.close();
 }catch(error){fail(error)}
};
panel.querySelector('#garden-retry').onclick=()=>flush().then(()=>panel.close()).catch(fail);
button.onclick=async()=>{
 if(account){
  if(pending||blocked)return fail({status:blocked?409:needsLogin?401:0});
  logout.hidden=false;googleButton.hidden=true;
  show(account.message);return;
 }
 logout.hidden=true;googleButton.hidden=false;
 show('Sign in with Google to sync Garden of Jon. Your first sign-in moves this browser’s farm and leaderboard profile to your account. Sign out on shared devices.');
 try{
  if(!script){
   script=document.createElement('script');
   script.src='https://accounts.google.com/gsi/client';
   await new Promise((ok,no)=>{script.onload=ok;script.onerror=no;document.head.append(script)});
   window.google.accounts.id.initialize({client_id:clientId,callback:signIn,auto_select:false});
   window.google.accounts.id.renderButton(googleButton,{theme:'outline',size:'large'});
  }
 }catch{script=null;show('Google sign-in couldn’t load. Check your connection and try again.')}
};
window.addEventListener('beforeunload',e=>{
 if(account?.dirty||pending){e.preventDefault();e.returnValue=true}
});
function saveNow(){if(account&&!needsLogin&&!blocked&&(account.dirty||pending))void flush().catch(fail)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
document.querySelector('#player').addEventListener('close',()=>setTimeout(saveNow,0));
fetch(endpoint,{cache:'no-store'}).then(r=>r.json()).then(config=>{
 if(config.clientId){clientId=config.clientId;button.hidden=false}
}).catch(()=>{});
