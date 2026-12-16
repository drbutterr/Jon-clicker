export const ROOM_PROTOCOL=1;
export const MAX_PLAYERS=8;
export const ROUND_MS=25000;
export function cleanName(value){return String(value||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,20)}
export function cleanCode(value){return String(value||'').toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,8)}
export function resolveRound(players,answers,prompt,match,tiers){
 const rows=players.map(player=>{const answer=String(answers[player.id]||'').trim().slice(0,100),found=answer?match(prompt,answer):null,hit=found&&!found.near&&tiers[found.tier]?found:null;return {id:player.id,name:player.name,answer,canonical:hit?.id||null,tier:hit?.tier||null,display:hit?.display||answer,points:hit?tiers[hit.tier].pts:0,reason:hit?'counted':answer?'not-listed':'no-answer'}});
 const counts=new Map();for(const row of rows)if(row.canonical)counts.set(row.canonical,(counts.get(row.canonical)||0)+1);
 for(const row of rows)if(row.canonical&&counts.get(row.canonical)>1){row.points=0;row.reason='duplicate'}
 return rows;
}
export function applyRoundLives(players,results,limit){
 if(!limit)return;
 for(const result of results){const player=players.find(p=>p.id===result.id);if(player&&player.connected&&player.lives>0&&['no-answer','not-listed'].includes(result.reason)){player.lives--;result.lostLife=true}}
}
export function roomRanking(players,lives){return [...players].sort((a,b)=>(lives?Number(b.connected&&b.lives>0)-Number(a.connected&&a.lives>0):0)||b.score-a.score||a.name.localeCompare(b.name))}
