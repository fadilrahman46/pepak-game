export const meta={minPlayers:1,maxPlayers:1,tickRate:30,serverTick:true}
export const config={total:63,threshold:74}
export function setup(ctx,players){let selfId=players[0];return {selfId,players:{[selfId]:{x:0,z:0,connected:true}},phase:'playing',tick:0,score:0,done:[],reading:-1,book:profile(),turn:0,pending:0}}
export function validateAction(s,i,a){return i===s.selfId&&!!a&&(a.type==='trace'&&Number.isInteger(a.index)&&a.index>=0&&a.index<63&&Number.isFinite(a.score)&&a.score>=0&&a.score<=100||a.type==='read'&&s.reading>=0)}
export function applyAction(s,i,a,c){if(!i&&a.type==='tick')s.tick=c.tick
if(!validateAction(s,i,a))return s
if(a.type==='trace'){s.reading=a.score>=config.threshold?a.index:-1;s.pending=rating(a.score,a.mode);s.pendingScore=a.mode==='step'?0:a.score;if(!s.pending)record(s,a.index,0,0,a.reason)}
else{record(s,s.reading,s.pending,s.pendingScore);if(!s.done.includes(s.reading))s.done.push(s.reading);s.score=s.done.length;s.reading=-1;if(s.score===63)s.phase='win'}return s}
export function viewFor(s){return {...s}}
export function isGameOver(s){return {over:s.phase==='win',winners:s.phase==='win'?[s.selfId]:[]}}
export function referenceRoute(){return Array.from({length:126},(_,k)=>({fromTick:k+1,toTick:k+1,action:k%2?{type:'read'}:{type:'trace',index:k/2,score:91}}))}
export function summarize(s){return {phase:s.phase,score:s.score,tick:s.tick}}

export function profile(){return Array.from({length:63},()=>({stars:0,miss:0,reason:'',last:0,streak:0,attempts:0,best:0}))}
export function xp(s){return 10*s.book.reduce((a,b)=>a+b.stars,0)}
export function level(s){return 1+Math.floor(xp(s)/100)}
export function rating(score,mode){
 if(score<74)return 0
 if(mode==='step')return 1
 if(score>=90&&mode==='memory')return 3
 return score>=85?2:1
}
export function queue(s){
 const weight=r=>Math.min(r.miss,6)*5+(3-r.stars)*2+Math.min(8,s.turn-r.last)
 return s.book.map((r,i)=>({i,r})).filter(v=>v.r.miss>0).sort((a,b)=>weight(b.r)-weight(a.r)||a.r.last-b.r.last||a.i-b.i).map(v=>v.i)
}
function record(s,i,stars,score,reason){
 const r=s.book[i]
 r.last=++s.turn;r.attempts++
 if(!stars){r.miss++;r.reason=reason||'Bentuk belum lengkap';r.streak=0;return}
 r.stars=Math.max(stars,r.stars);r.best=Math.max(r.best,score)
 if(r.miss&&++r.streak>=2){r.miss=0;r.streak=0;r.reason=''}
}
