import * as L from './logic.js'
const $=s=>document.querySelector(s),el=id=>$('#'+id),on=(id,f)=>el(id).onclick=f
const groups=['Carakan','Pasangan','Sandhangan','Aksara swara','Maca tembung']
const names='Ha Na Ca Ra Ka Da Ta Sa Wa La Pa Dha Ja Ya Nya Ma Ga Ba Tha Nga'.split(' ')
const base=Array.from('ꦲꦤꦕꦫꦏꦢꦠꦱꦮꦭꦥꦝꦗꦪꦚꦩꦒꦧꦛꦔ')
const items=[]
function add(group,glyph,name,hint,say=name){items.push({group,glyph,name,hint,say})}
base.forEach((g,i)=>add(0,g,names[i],'Aksara dasar'))
base.forEach((g,i)=>add(1,'ꦏ꧀'+g,names[i],'Ka + pasangan '+names[i].toLowerCase(),'k + '+names[i].toLowerCase()))
for(const [ending,name,sound] of [['ꦶ','Wulu','ki'],['ꦸ','Suku','ku'],['ꦺ','Taling','ké'],['ꦼ','Pepet','kê'],['ꦺꦴ','Taling tarung','ko'],['ꦃ','Wignyan','kah'],['ꦂ','Layar','kar'],['ꦁ','Cecak','kang'],['꧀','Pangkon','k'],['ꦿ','Cakra','kra'],['ꦽ','Keret','krê'],['ꦾ','Pengkal','kya'],['꧀ꦭ','Panjing la','kla'],['꧀ꦮ','Panjing wa','kwa'],['꦳','Cecak telu','kha']]) add(2,'ꦏ'+ending,name,(items.length<45?'Swara':items.length<49?'Panyigeg':items.length<54?'Wyanjana':'Rekan')+' · '+sound,sound)
Array.from('ꦄꦆꦈꦌꦎ').forEach((g,i)=>add(3,g,'AIUEO'[i],'Vokal mandiri'))
add(4,'ꦧꦏ꧀ꦠꦶ','Bakti','Pasangan ta','bak · ti')
add(4,'ꦩꦠ','Mata','Mata','ma · ta')
add(4,'ꦧꦠ','Bata','Batu bata','ba · ta')
const oldIndex=[0,1,2,3,4,15,6,17,40,41,60,55,61,62]


let state=L.setup({},['aku']),idx=0,paths=[],line=null,ready=false
const key='pepak-aksara-03',ink=el('ink'),ctx=ink.getContext('2d'),msg=t=>el('msg').textContent=t,dlg=$('dialog')
try{let data=JSON.parse(localStorage.getItem(key)||localStorage.getItem("pepak-aksara-02"));if(!data){let old=JSON.parse(localStorage.getItem('pepak-aksara-01'));if(old)data={done:old.done.map(i=>oldIndex[i]),idx:oldIndex[old.idx]}}
if(data){state.done=items.map((_,i)=>i).filter(i=>data.done.includes(i));state.score=state.done.length;idx=items[data.idx]?data.idx:0;state.turn=Number(data.turn)||0
state.book.forEach((r,i)=>{let x=data.book?.[i];if(x){for(let k of ['miss','last','attempts','streak','best','stars'])if(Number.isInteger(x[k])&&x[k]>=0)r[k]=x[k];r.reason=String(x.reason||'').replace(/[<>]/g,'').slice(0,150)}
r.stars=state.done.includes(i)?Math.min(3,r.stars||1):0})}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({done:state.done,idx,book:state.book,turn:state.turn}))}catch{msg('Progres hanya berlaku selama sesi ini.')}}
let stepMode=false,steps=[],stage=0,completed=[],adaptive=false,remaining=[],memory=false,noticeTimer
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n)
function notice(s){
 clearTimeout(noticeTimer);el('notice').textContent=s;el('notice').hidden=false
 noticeTimer=setTimeout(()=>el('notice').hidden=true,3900)
}
function hud(){
 let xp=L.xp(state),lv=L.level(state),q=L.queue(state)
 el('level').textContent='Lv. '+lv
 el('xp').textContent=xp+' XP'
 el('meter').style.width=(lv===19?100:xp%100)+'%'
 el('review').textContent=adaptive?'Akhiri sesi':'Latihan adaptif'+(q.length?' · '+q.length:'')
 el('review').classList.toggle('inSession',adaptive)
 el('focus').hidden=!adaptive
 if(adaptive)el('focus').textContent='Sesi adaptif · '+(remaining.length+1)+' tersisa   /   '+(state.book[idx].reason||'Perkuat ingatan tanpa pola')
 el('earned').textContent=stars(state.book[idx].stars)
 el('earned').ariaLabel=state.book[idx].stars+' dari 3 bintang'
}
on('rank',()=>{
 stopCam()
 let xp=L.xp(state),lv=L.level(state)
 popup('<small>PROGRES BAB III</small><h2>Level '+lv+'</h2><p>'+xp+' XP · '+(xp/10)+' / 189 bintang · '+(lv===19?'Level tertinggi':(100-xp%100)+' XP ke level berikutnya')+'</p>'+groups.map((g,j)=>{let ids=items.map((t,i)=>t.group===j?i:-1).filter(i=>i>=0);return '<div class="stat">'+g+'<b>★ '+ids.reduce((a,i)=>a+state.book[i].stars,0)+' / '+ids.length*3+'</b></div>'}).join('')+'<p>Setiap bintang baru memberi 10 XP setelah membaca. Hasil terbaik tersimpan.</p><p>★ Tuntaskan langkah atau raih 74%<br>★★ Minimal 85% pada tulisan utuh<br>★★★ Minimal 90% tanpa pola saat menulis</p><p>Latihan lama yang selesai mendapat satu bintang awal.</p>')
})
function normal(){adaptive=false;remaining=[];hud()}
on('review',()=>{
 if(adaptive){normal();return}
 stopCam()
 let q=L.queue(state),mistakes=q.length>0
 if(!mistakes)q=items.map((_,i)=>i).filter(i=>state.book[i].stars>0&&state.book[i].stars<3).sort((a,b)=>state.book[a].stars-state.book[b].stars)
 if(!q.length){popup('<h2>Latihan adaptif</h2><p>Belum ada bagian yang perlu diulang. Coba tulis tanpa pola. Jika kamu keliru, latihan itu akan muncul di sini.</p>');return}
 q=q.slice(0,3)
 popup('<small>LATIHAN ADAPTIF</small><h2>'+(mistakes?'Ayo perbaiki':'Kejar tiga bintang')+'</h2><p>'+(mistakes?'Prioritas mengikuti frekuensi kesalahan, bintang, dan waktu sejak latihan terakhir. Selesaikan dua kali berturut-turut untuk keluar dari daftar.':'Coba latihan ini tanpa pola.')+'</p>'+q.map(i=>'<div class="stat"><div>'+groups[items[i].group]+' · '+items[i].name+'<p>'+(state.book[i].reason||'Latihan ingatan')+'</p></div><b>'+(mistakes?state.book[i].streak+'/2':stars(state.book[i].stars))+'</b></div>').join('')+'<button class="main" id="begin">Mulai sesi →</button>')
 on('begin',()=>{dlg.close();adaptive=true;remaining=q;reviewNext()})
})
function reviewNext(){
 let i=remaining.shift(),r=state.book[i]
 stepMode=r.miss>0&&!r.streak
 el('guide').checked=stepMode
 choose(i)
}
function setMode(){
 el('trace').setAttribute('aria-pressed',String(stepMode))
 el('trace').textContent=stepMode?'✓ Bertahap':'Bertahap'
 el('guide').disabled=stepMode
 if(stepMode)el('guide').checked=true
 steps=stepMode?strokes():[]
 stage=0;completed=[];memory=!el('guide').checked
 el('check').textContent=stepMode?'Cek langkah →':'Periksa tulisan　→'
}
on('trace',()=>{stopDemo();stepMode=!stepMode;setMode();clear()})
function stageHint(){
 if(!stepMode)return
 msg('Langkah '+(stage+1)+' / '+steps.length+' · '+(steps[stage].length<4?'Ketuk titik jingga.':'Dari titik jingga, ikuti garis ke ujung putih.'))
}
function overlay(){
 if(!stepMode)return
 ctx.save();ctx.lineJoin=ctx.lineCap='round'
 function segment(a,color,w){
 ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...a[0]);for(let p of a)ctx.lineTo(...p);ctx.lineTo(a.at(-1)[0]+.1,a.at(-1)[1]);ctx.stroke()
 }
 for(let a of completed)for(let path of a)segment(path,'#278472',18)
 let path=steps[stage]
 segment(path,'#e99c32',19)
 for(let [p,c] of [[path.at(-1),'#fff'],[path[0],'#ffa42c']]){
 ctx.beginPath();ctx.arc(...p,13,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#763910';ctx.lineWidth=3;ctx.stroke()}
 ctx.restore()
}
function mistake(why){
 act({type:'trace',index:idx,score:0,reason:why});save();hud()
}
function checkStep(){
 if(!paths.length){stageHint();return}
 line=null
 let target=steps[stage],samples=[]
 for(let a of paths){
 samples.push(a[0])
 for(let j=1;j<a.length;j++){
 let [x,y]=a[j-1],dx=a[j][0]-x,dy=a[j][1]-y,n=Math.ceil(Math.hypot(dx,dy)/5)
 for(let k=1;k<=n;k++)samples.push([x+dx*k/n,y+dy*k/n])}}
 const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=29
 const fraction=(a,b)=>a.filter(p=>b.some(q=>close(p,q))).length/a.length
 let error=!close(samples[0],target[0])?'Mulai dari titik jingga.':fraction(samples,target)<.83?'Jaga garis tetap di jalur.':fraction(target,samples)<.88||!close(samples.at(-1),target.at(-1))?'Lengkapi jalur sampai ujung.':''
 if(error){
 mistake('Langkah '+(stage+1)+' · '+error);paths=[];draw();msg('Ulangi langkah '+(stage+1)+' · '+error);return
 }
 if(stage+1===steps.length){act({type:'trace',index:idx,score:100,mode:'step'});stopCam();read(100);return}
 completed.push(paths);stage++;paths=[];draw();stageHint()
}

function act(a){L.applyAction(state,'aku',a,{})}
function popup(html){stopDemo();el('content').innerHTML=html;dlg.showModal()}
on('close',()=>dlg.close())
on('help',()=>{stopCam();popup('<h2>Cara bermain</h2><ol><li>Di desa, ketuk nama pos atau berjalan dengan WASD dan tekan E di dekat mentor. Selesaikan lima misi untuk membuka tantangan kalimat. Kembali ke desa menyimpan bagian yang sudah dibaca.</li><li>Tombol Musik memainkan melodi sintetis terinspirasi gamelan. Dialog suara memakai sintesis lokal dan bisa memakai pendekatan fonetik Indonesia. Gunakan teks untuk belajar.</li><li>Pilih Bertahap. Mulai dari titik jingga, ikuti garis ke ujung putih, lalu tekan Cek langkah. Ulangi langkah yang belum tepat. Untuk menulis utuh, matikan Bertahap.</li><li>Buka level di atas untuk melihat aturan XP. Latihan adaptif memilih hingga tiga latihan untuk diulang.</li><li>Tekan Contoh. Titik jingga memperagakan jalur berdasarkan bentuk font, bukan urutan baku. Pilih kecepatan atau jeda. Urutan tidak dinilai.</li><li>Pilih kelompok dan aksara. Ikuti garis tipis dengan jari atau mouse. Matikan Pola untuk latihan ingatan.</li><li>Webcam opsional. Hadapkan telapak tangan ke kamera. Arahkan telunjuk, jepit dengan ibu jari untuk menulis, lalu lepaskan. Alternatifnya, tahan Spasi.</li><li>Periksa tulisan membandingkan jejak dengan bentuk contoh. Ukuran dan posisi tulisan disesuaikan sebelum diperiksa. Skor merupakan perkiraan, bukan nilai sekolah.</li><li>Baca nyaring, dengarkan rekaman sendiri atau berlatih bersama teman. Tanda centang berarti latihan selesai.</li></ol><p>Gambar kamera dan suara diproses di perangkat ini. Hanya progres yang disimpan. Jika izin diblokir, buka permainan langsung di tab browser.</p><button id="reset">Ulang progres</button>');on('reset',()=>{if(confirm('Hapus progres Bab III di perangkat ini?')){state=L.setup({},['aku']);journey={badges:[],daily:'',days:0,work:{}};saveTown();mission=null;el('quest').hidden=true;townHud();normal();stepMode=false;dlg.close();choose(0)}})})
el('group').innerHTML=groups.map((g,i)=>'<option value="'+i+'">0'+(i+1)+'　'+g+'</option>').join('')
el('group').onchange=e=>{normal();choose(items.findIndex(v=>v.group==e.target.value))}
const layer=()=>Object.assign(document.createElement('canvas'),{width:900,height:460}).getContext('2d',{willReadFrequently:true})
let ref=layer(),paint=layer()
function choose(i){stopDemo();idx=i;let t=items[i];el('group').value=t.group;el('badge').textContent=groups[t.group].toUpperCase()+'   •   '+String(i+1).padStart(2,'0');el('sample').textContent=t.glyph;el('sample').style.fontSize=t.group===1||t.group===4||t.group===2?'clamp(36px,7vw,73px)':'';el('latin').textContent=t.name;el('desc').textContent=t.hint
el('count').textContent=state.done.length+' / 63 selesai';$('progress').value=state.done.length;el('step').textContent='Latihan '+(i+1)+' dari 63'
el('cards').replaceChildren();items.forEach((v,k)=>{if(v.group!==t.group)return;let b=document.createElement('button');b.innerHTML='<span>'+v.glyph+'</span>'+v.name;b.className=(k===i?'selected ':'')+(state.done.includes(k)?'done':'');b.innerHTML+='<em>'+stars(state.book[k].stars)+'</em>';b.onclick=()=>{normal();choose(k)};el('cards').append(b)})
el('listTitle').textContent=groups[t.group]+' · '+items.filter(a=>a.group===t.group).length;el('note').textContent=i===28||i===29?'Bentuk ini juga dipelajari sebagai panjing '+t.name.toLowerCase()+'.':i===52||i===53?t.name+' · '+t.say+' · sama dengan pasangan '+(i===52?'La':'Wa'):t.group===1?'Latihan gabungan, bukan kata. Bunyi k + '+t.name.toLowerCase()+'.':t.group===2?t.name+' · '+t.hint:'Contoh gerak mengikuti bentuk huruf.';template(t);setMode();clear();save();hud()}
function template(t){ref.clearRect(0,0,900,460);ref.font='300px jawa';let m=ref.measureText(t.glyph),s=Math.min(1,740/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),325/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
ref.save();ref.translate(450,230);ref.scale(s,s);ref.fillStyle='#174d40';ref.fillText(t.glyph,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);ref.restore()}
function draw(){ctx.clearRect(0,0,900,460);if(el('guide').checked){ctx.globalAlpha=.16;ctx.drawImage(ref.canvas,0,0);ctx.globalAlpha=1}
paint.clearRect(0,0,900,460);paint.lineWidth=22;paint.lineJoin=paint.lineCap='round';paint.strokeStyle='#126556'
for(let path of paths){paint.beginPath();paint.moveTo(...path[0]);paint.lineTo(path[0][0]+.01,path[0][1]);for(let q of path)paint.lineTo(...q);paint.stroke()}overlay();ctx.drawImage(paint.canvas,0,0)}
function clear(){stopDemo();paths=[];line=null;stage=0;completed=[];memory=!el('guide').checked;draw();if(stepMode){stageHint();return}msg(el('guide').checked?'Ikuti pola dengan mouse atau jari.':'Tulis dari ingatan, lalu periksa hasilnya.')}
function mark(x,y,down){if(animation||dlg.open)return;if(!down){line=null;return}if(!line){paths.push(line=[])}line.push([x,y]);draw()}
ink.onpointerdown=e=>{ink.setPointerCapture(e.pointerId);line=null;ink.onpointermove(e)}
ink.onpointermove=e=>{if(!ink.hasPointerCapture(e.pointerId))return;let r=ink.getBoundingClientRect();mark(900*(e.clientX-r.left)/r.width,460*(e.clientY-r.top)/r.height,true)}
ink.onpointercancel=ink.onpointerup=()=>line=null
on('clear',clear);on('undo',()=>{stopDemo();if(stepMode&&!paths.length&&stage>0){completed.pop();stage--}else paths.pop();line=null;draw();if(stepMode){stageHint();return}msg('Goresan terakhir dihapus.')});el('guide').onchange=()=>{stopDemo();memory=!el('guide').checked&&!paths.length;draw();msg(memory?'Tulis dari ingatan untuk meraih tiga bintang.':'Mulai dari bidang kosong tanpa pola untuk tiga bintang.')}
// Read alpha masks at 3px resolution. Preserve relative offsets of all signs.
function pixels(c){
 const d=c.getImageData(0,0,900,460).data,points=[]
 for(let y=1;y<460;y+=3)for(let x=1;x<900;x+=3)if(d[4*(900*y+x)+3]>90)points.push([x,y])
 return points
}
const side=80,neighbors=[-1,1,-80,80,-81,81,-79,79]
function shape(points){
 let left=900,top=460,right=0,bottom=0
 for(let [x,y] of points){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}
 const span=Math.max(right-left,bottom-top,1),bits=new Uint8Array(side*side),list=[]
 for(let [x,y] of points){
  let p=Math.round(40+(x-(left+right)/2)*64/span)+side*Math.round(40+(y-(top+bottom)/2)*64/span)
  if(!bits[p])list.push(p);bits[p]=1
 }
 const dist=new Float32Array(bits.length).fill(100)
 for(let p of list)dist[p]=0
 for(let i=81;i<6319;i++)dist[i]=Math.min(dist[i],dist[i-1]+1,dist[i-80]+1,dist[i-81]+1.414,dist[i-79]+1.414)
 for(let i=6318;i>=81;i--)dist[i]=Math.min(dist[i],dist[i+1]+1,dist[i+80]+1,dist[i+81]+1.414,dist[i+79]+1.414)
 const seen=bits.slice(),parts=[]
 for(let p of list)if(seen[p]){let part=[p];seen[p]=0;for(let u of part)for(let delta of neighbors)if(seen[u+delta]){seen[u+delta]=0;part.push(u+delta)}if(part.length>=4)parts.push(part)}
 return {span,list,dist,parts,ratio:(right-left+1)/(bottom-top+1)}
}
function coverage(points,dist){
 let sum=0
 for(let p of points)sum+=Math.max(0,1-Math.max(0,dist[p]-1.6)/5)
 return sum/Math.max(1,points.length)
}
function fit(a,b){
 const recall=coverage(a.list,b.dist),precision=coverage(b.list,a.dist)
 const part=Math.min(1,...a.parts.map(arr=>coverage(arr,b.dist)))
 const raw=.49*recall+.41*precision+.1*part
 return {recall,precision,part,raw}
}
let bank=[]
function buildBank(){
 for(let t of items){template(t);bank.push(shape(pixels(ref)))}
}
function assess(pts,i){
 const b=shape(pts),a=bank[i]
 if(b.span<75||b.list.length<85)return [0,'Buat tulisan lebih besar dan lengkap.']
 const {recall,precision,part,raw}=fit(a,b)
 let near=0,other
 for(let k=0;k<bank.length;k++)if(items[k].glyph!==items[i].glyph){let f=fit(bank[k],b).raw;if(f>near){near=f;other=k}}
 let score=Math.round(100*raw)
 if(i>=60&&Math.abs(Math.log(a.ratio/b.ratio))>.15)return [65,'Periksa panjang kata dan bagian yang belum ditulis.']
 if(near>.995&&near>raw+.001)return [67,'Periksa lagi bentuk '+items[i].name+'.']
 if(near>raw+.013&&near>.82)return [Math.min(score,68),'Lebih mirip '+groups[items[other].group]+' '+items[other].name+'. Cek lagi contoh.']
 if(part<.59)return [Math.min(score,67),'Ada bagian terpisah yang belum lengkap. Periksa tanda di sekitar aksara.']
 let missed=0
 for(let p of a.list)if(b.dist[p]>5)missed++
 if(missed/a.list.length>.083||precision<.78||recall<.81||b.list.length>a.list.length*2.15)score=Math.min(69,score)
 return [score,precision<recall?'Periksa garis tambahan di luar bentuk.':'Lengkapi bagian yang masih samar.']
}
function check(){
 stopDemo()
 if(mission===5&&stepIndex===4)return checkSentence();if(stepMode)return checkStep()
 if(!paths.length&&!pixels(paint).length){msg('Tulis dulu di bidang latihan.');return}
 let [score,why]=assess(pixels(paint),idx)
 act({type:'trace',index:idx,score,mode:memory?'memory':'guide',reason:why})
 if(state.reading<0){memory=false;save();hud();msg(paths.length?score+'% cocok · '+why:'Tulis dulu di bidang latihan.');el('guide').checked=true;draw();return}
 stopCam();read(score)
}

// Thin the rendered glyph, then follow connected centerlines with continuous tangents.
function strokes(){
 const W=304,grid=new Uint8Array(W*160),dirs=[-W,-W+1,1,W+1,W,W-1,-1,-W-1]
 for(let [x,y] of pixels(ref))grid[(y-1)/3*W+(x-1)/3+W*2+2]=1
 let active=Array.from(grid.keys()).filter(i=>grid[i])
 for(let step=0;step<40;step++){
  let changed=false
  for(let odd of [false,true]){
   let drop=[]
   for(let p of active){
    let a=dirs.map(d=>grid[p+d]),count=0,runs=0
    for(let j=0;j<8;j++){count+=a[j];if(a[j]&&!a[(j+1)%8])runs++}
    if(count<2||count>6||runs!==1)continue
    let [n,,e,,s,,w]=a
    if(odd?n*w*(e+s)===0&&n*s*w===0:n*e*s===0&&e*s*w===0)drop.push(p)
   }
   if(drop.length){changed=true;for(let p of drop)grid[p]=0;active=active.filter(i=>grid[i])}
  }
  if(!changed)break
 }
 const xy=p=>[(p%W-2)*3+1,(Math.floor(p/W)-2)*3+1]
 let edges=new Map(active.map(p=>[p,new Set(dirs.filter((d,i)=>grid[p+d]&&(!(i%2)||!(grid[p+dirs[i-1]]||grid[p+dirs[(i+1)%8]]))).map(d=>p+d))]))
 const order=p=>p%W+Math.floor(p/W)*.32
 let lines=[]
 while(true){
  let starts=active.filter(i=>edges.get(i).size===1)
  if(!starts.length)starts=active.filter(i=>edges.get(i).size)
  if(!starts.length)break
  let p=starts.sort((a,b)=>order(a)-order(b))[0],seq=[xy(p)]
  while(edges.get(p).size){
   let [x,y]=xy(p),[a,b]=seq[Math.max(0,seq.length-5)]
   let weight=q=>{let [u,v]=xy(q);return ((u-x)*(x-a)+(v-y)*(y-b))/Math.hypot(u-x,v-y)}
   let next=[...edges.get(p)].sort((a,b)=>weight(b)-weight(a))[0]
   edges.get(p).delete(next);edges.get(next).delete(p);p=next;seq.push(xy(p))
  }
  if(seq.length>=3)lines.push(seq)
 }
 for(let p of active)if(!dirs.some(d=>grid[p+d]))lines.push([xy(p),xy(p)])
 // Restore dot centers that thinning reduced to two pixels.
 for(let p of active)if(dirs.filter(d=>grid[p+d]).length===1){
  let q=p+dirs.find(d=>grid[p+d])
  if(q>p&&dirs.filter(d=>grid[q+d]).length===1)lines.push([xy(p),xy(q)])
 }
 return lines.sort((a,b)=>Number(b.length>23)-Number(a.length>23))
}
let animation=0,demoLines=[],paused=false,elapsed=0,clock=0
function stopDemo(){
 if(!animation)return
 cancelAnimationFrame(animation);animation=0;paused=false;el('demo').textContent='▶ Contoh';el('endDemo').hidden=true;draw()
}
function playDemo(){
 if(animation){paused=!paused;el('demo').textContent=paused?'▶ Lanjut':'Ⅱ Jeda';clock=performance.now();return}
 if(!ready)return
 line=null;demoLines=strokes();elapsed=0;clock=performance.now();el('endDemo').hidden=false;el('demo').textContent='Ⅱ Jeda'
 function frame(t){
  animation=requestAnimationFrame(frame)
  if(paused)return
  elapsed+=Math.max(0,t-clock)*Number(el('speed').value);clock=t
  ctx.clearRect(0,0,900,460);ctx.globalAlpha=.16;ctx.drawImage(ref.canvas,0,0);ctx.globalAlpha=1
  ctx.lineWidth=17;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#156855'
  let left=elapsed
  for(let [i,path] of demoLines.entries()){
   let duration=Math.max(330,path.length*10),k=Math.min(path.length-1,Math.floor(left/duration*path.length))
   ctx.beginPath();ctx.moveTo(...path[0]);ctx.lineTo(path[0][0]+.1,path[0][1]);for(let j=1;j<=k;j++)ctx.lineTo(...path[j]);ctx.stroke()
   if(left<duration+390){
    ctx.beginPath();ctx.arc(...path[k],14,0,Math.PI*2);ctx.fillStyle='#e89629';ctx.fill()
    msg('Goresan '+(i+1)+' / '+demoLines.length+' · '+(left<duration?'Ikuti titik jingga.':'Angkat pena.'));return
   }
   left-=duration+390
  }
  stopDemo();msg('Giliranmu. Coba ikuti bentuknya.')
 }
 animation=requestAnimationFrame(frame)
}
on('demo',playDemo);on('endDemo',()=>{stopDemo();msg('Lanjutkan tulisanmu.')})


on('check',check)
let audioStream,rec,url,serial=0,timer
function release(){clearTimeout(timer);if(rec?.state==='recording')rec.stop();audioStream?.getTracks().forEach(t=>t.stop());audioStream=null}
function cleanup(){if(window.speechSynthesis?.speaking)speechSynthesis.cancel();serial++;release();if(url)URL.revokeObjectURL(url);url=null}
dlg.onclose=cleanup
function read(score){let v=items[idx],gain=Math.max(0,state.pending-state.book[idx].stars)*10;popup('<small>'+(stepMode?'LANGKAH TUNTAS':score+'% COCOK')+'　 /　 LATIHAN LISAN</small><div class="reward">'+stars(state.pending)+' · '+(gain?'+'+gain+' XP setelah membaca':'Rekor tersimpan')+'</div><h2>Wacanen!</h2><div class="word">'+v.glyph+'</div><details><summary>Lihat bacaan Latin</summary>'+v.name+' · '+v.hint+'</details><p id="say">Baca nyaring. Rekam hingga 5 detik atau baca bersama pendamping.</p><button id="record">● Rekam suara</button><audio hidden controls></audio><p>Nilai sendiri kejelasan tiap suku kata. Rekaman dihapus saat panel ditutup.</p><button id="next" class="main">Sudah membaca　→</button>')
let voice=window.speechSynthesis?.getVoices().find(a=>a.localService&&/^(jv|jw)(-|$)/i.test(a.lang))
let detail=$('details')
detail.append(document.createElement('br'), 'Ucapkan perlahan: '+v.say)
if(voice&&v.group!==1){let btn=document.createElement('button');btn.textContent='Dengar contoh sintetis';btn.onclick=()=>{let u=new SpeechSynthesisUtterance(v.group===2?v.say:v.name.toLowerCase());u.voice=voice;u.lang=voice.lang;u.rate=.8;speechSynthesis.speak(u)};detail.append(btn)}
on('record',async()=>{if(rec?.state==='recording'){release();return}
let ticket=++serial;el('record').disabled=true
try{if(!window.MediaRecorder)throw Error();let stream=await navigator.mediaDevices.getUserMedia({audio:true});if(ticket!==serial){stream.getTracks().forEach(t=>t.stop());return}audioStream=stream
let chunks=[],r=rec=new MediaRecorder(stream);r.ondataavailable=e=>chunks.push(e.data);r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(ticket!==serial)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));$('dialog audio').src=url;$('dialog audio').hidden=false;el('say').textContent='Putar dan dengarkan kembali.';el('record').textContent='Rekam ulang'}
r.start();el('say').textContent='Merekam…';el('record').textContent='■ Berhenti';timer=setTimeout(release,5000)
}catch{release();if(ticket===serial)el('say').textContent='Mikrofon tidak tersedia. Baca nyaring tanpa rekaman.'}finally{if(ticket===serial)el('record').disabled=false}})
on('next',()=>{let before=state.done.length,lv=L.level(state);act({type:'read'});cleanup();dlg.close();save();hud()
notice((L.level(state)>lv?'Naik ke level '+L.level(state)+'!  ':'')+(gain?'+'+gain+' XP':'Latihan selesai')+' · '+stars(state.book[idx].stars))
if(L.level(state)>lv)celebrate();if(finishPart())return; if(adaptive&&remaining.length){reviewNext();return}
let end=adaptive
if(end){normal();stepMode=false;el('guide').checked=true}
let n=items.findIndex((_,i)=>i>idx&&!state.done.includes(i));if(n<0)n=items.findIndex((_,i)=>!state.done.includes(i));choose(n<0?(idx+1)%63:n);if(end&&!(before===62&&n<0))popup('<h2>Sesi selesai</h2><p>'+L.queue(state).length+' latihan masih perlu diperkuat. Ulangi lewat Latihan adaptif.</p>');else if(before===62&&n<0)popup('<h2>Sugeng!</h2><p>63 latihan tuntas. Papan pentasmu siap.</p><div class="word">ꦧꦏ꧀ꦠꦶ</div><p>Bakti · Coba tulis lagi tanpa pola.</p>')})}
let camera,detector,loading,epoch=0,space=false
const vid=$('video'),cursor=el('cursor'),track=el('tracking')
function stopCam(){epoch++;camera?.getTracks().forEach(t=>t.stop());camera=null;vid.srcObject=null;cursor.style.display='none';track.textContent='';space=false;line=null;el('cam').className='';el('manual').className='active'}
on('manual',stopCam)
window.addEventListener('keydown',e=>{if(camera&&e.code==='Space'){e.preventDefault();space=true}})
window.addEventListener('keyup',e=>{if(e.code==='Space')space=false})
function suspend(){stopDemo();stopCam();if(dlg.open)dlg.close();cleanup()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});window.addEventListener('pagehide',suspend)
async function init(){const {HandLandmarker,FilesetResolver}=await import('./assets/vision.js');let files=await FilesetResolver.forVisionTasks(new URL('./assets/wasm',location.href).href)
return HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('./assets/hand.task',location.href).href},runningMode:'VIDEO',numHands:1})}
on('cam',async()=>{stopDemo();stopCam();let k=epoch;el('manual').className='';el('cam').className='active';msg('Izinkan kamera untuk menulis dengan telunjuk…')
try{let stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:360},audio:false});if(k!==epoch){stream.getTracks().forEach(t=>t.stop());return}camera=stream;vid.srcObject=stream;await vid.play();if(k!==epoch)return;msg('Memuat pelacak tangan…');detector=await (loading??=init());if(k!==epoch)return
msg('Jepit ibu jari dan telunjuk atau tahan Spasi untuk menulis.');let last=-100,hold=false,x,y,frames=0
function frame(t){if(k!==epoch)return;if(!stream.active){stopCam();msg('Kamera terputus. Lanjutkan secara manual.');return}
if(t-last>65&&vid.readyState>=2){last=t;try{let hand=detector.detectForVideo(vid,t).landmarks[0]
if(!hand){line=null;hold=false;x=null;cursor.style.display='none';track.textContent='Tunjukkan satu tangan'}else{
let dist=(i,j)=>Math.hypot(hand[i].x-hand[j].x,(hand[i].y-hand[j].y)*vid.videoHeight/vid.videoWidth),ratio=dist(4,8)/Math.max(.001,dist(5,17));if((hold&&ratio>.45)||(!hold&&ratio<.28)){if(++frames>=3){hold=!hold;frames=0}}else frames=0
let u=(1-hand[8].x)*900,v=hand[8].y*460;if(x==null||Math.hypot(u-x,v-y)>200){x=u;y=v;line=null}x+=.69*(u-x);y+=.69*(v-y)
let down=space||hold;Object.assign(cursor.style,{display:'block',left:x/9+'%',top:y/4.6+'%',background:down?'orange':'transparent'});track.textContent=down?'Menulis':'Siap';mark(x,y,down)}
}catch(e){console.warn(e);stopCam();msg('Pelacakan berhenti. Gunakan mode manual.');return}}requestAnimationFrame(frame)}requestAnimationFrame(frame)
}catch(e){if(k!==epoch)return;console.warn(e);if(camera)loading=null;let failed=!!camera;stopCam();msg(failed?'Model tangan gagal dimuat. Gunakan peluncur lokal.':'Kamera tidak tersedia. Cek izin atau gunakan mode manual.') }})
const visits=[
 {name:'Carakan',who:'Mas Bayu',line:'Ayo sinau nulis ha lan na.',goal:'Tulis Ha dan Na untuk membuka buku panduan desa.',goals:[0,1],badge:'Pena Desa'},
 {name:'Pasangan',who:'Bu Ratri',line:'Ayo sinau pasangan.',goal:'Satukan Ka dengan pasangan Ta, lalu Pa. Perhatikan letak bentuk kedua.',goals:[26,30],badge:'Perangkai'},
 {name:'Sandhangan',who:'Pak Damar',line:'Tulis ki lan ku.',goal:'Ubah bunyi Ka menjadi Ki dan Ku dengan wulu dan suku.',goals:[40,41],badge:'Pengubah Bunyi'},
 {name:'Swara',who:'Mbak Sekar',line:'Ayo maca aksara swara.',goal:'Tulis vokal mandiri A dan I untuk kartu pengunjung.',goals:[55,56],badge:'Juru Swara'},
 {name:'Tembung',who:'Nara',line:'Wacanen mata lan bata.',goal:'Tulis dua kata untuk kartu pameran. Lalu baca tiap kata dengan lantang.',goals:[61,62],badge:'Ahli Tembung'},
 {name:'Pendhapa',who:'Ki Sura',line:'Nara maca. Ayo tulisen ukara iki.',goal:'Tulis “Nara maca” (Nara membaca) dalam empat bagian, lalu tulis kalimat lengkap. Baca seluruh kalimat di akhir.',goals:[1,3,15,2,-1],badge:'Juru Tulis'}
]
let world,inTown=true,mission=null,stepIndex=0,localDay='',music=false,sound,tune,beat=0,voiceAudio
let journey={badges:[],daily:'',days:0,work:{}}
const journeyKey='pepak-desa-04'
try{Object.assign(journey,JSON.parse(localStorage.getItem(journeyKey))||{})}catch{}
function saveTown(){try{localStorage.setItem(journeyKey,JSON.stringify(journey))}catch{notice('Progres desa hanya tersimpan selama sesi.')}}
function dateKey(){let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function dailyQuest(){
 let d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
 return {name:'Tantangan harian',goal:'Tulis dan baca tiga bentuk hari ini.',goals:[day%20,20+day%20,40+day%15],badge:'Tekun'}
}
function info(){return mission===6?dailyQuest():visits[mission]}
function won(i){return i===6?journey.daily===dateKey():journey.badges.includes(i)}
function unlocked(){return visits.slice(0,5).every((v,i)=>won(i))}
function strike(f,delay=0,volume=.06){
 if(!sound||sound.state!=='running')return
 for(let [ratio,gain,duration] of [[1,1,1.8],[2.73,.24,.55],[4.17,.12,.24]]){
 let osc=sound.createOscillator(),amp=sound.createGain(),t=sound.currentTime+delay
 osc.frequency.value=f*ratio;osc.connect(amp);amp.connect(sound.destination)
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume*gain,t+.007);amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.start(t);osc.stop(t+duration+.03)
 }}
function activate(){if(!window.AudioContext)return;sound??=new AudioContext();sound.resume().catch(()=>{})}
function tuneStep(){if(document.hidden||!music||!inTown||dlg.open)return
 let note=[294,330,392,440,392,330,294,0,494,440,392,330,392,0,294,0][beat%16]
 if(note)strike(note,0,.042);if(beat%8===0)strike(98,0,.068);beat++}
function quiet(){voiceAudio?.pause();if(window.speechSynthesis?.speaking)speechSynthesis.cancel()}
function voice(i){
 quiet();let local=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^(jv|jw)(-|$)/i.test(v.lang))
 if(local&&i<6){let utter=new SpeechSynthesisUtterance(visits[i].line);utter.voice=local;utter.lang=local.lang;speechSynthesis.speak(utter);return}
 voiceAudio=el('vo'+i);voiceAudio.currentTime=0;voiceAudio.play().catch(()=>notice('Audio tidak tersedia. Ikuti teks dialog.'))
}
function celebrate(){
 if(music){strike(392);strike(494,.13);strike(588,.26)}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let parent=dlg.open?dlg:document.body
 for(let i=0;i<22;i++){let s=document.createElement('i');s.className='spark';s.textContent=i%2?'✦':'◆';parent.append(s);let t=i*2.4
 s.animate([{transform:'translate(0,0) scale(.4)'},{transform:'translate('+Math.round(180*Math.sin(t))+'px,'+Math.round(160*Math.cos(t))+'px) rotate(180deg)',opacity:0}],{duration:970,easing:'ease-out'}).onfinish=()=>s.remove()}
}
function townHud(){
 visits.forEach((v,i)=>{let b=el('spot'+i);b.textContent=(won(i)?'✓ ':i===5&&!unlocked()?'◇ ':i===5?'★ ':i+1+' · ')+v.name;b.classList.toggle('won',won(i))})
 el('badgeBook').textContent='✦ Lencana '+(journey.badges.length+Number(journey.days>0))+'/7'
 el('today').textContent=won(6)?'✓ Harian':'☀ Harian'
 el('objective').textContent=won(5)?'Pentas siap! Ulangi misi atau kejar bintang.':unlocked()?'Papan pentas siap ditulis. Temui Ki Sura di Pendhapa.':'Kunjungi lima pos untuk membuka Pendhapa. '+journey.badges.filter(i=>i<5).length+'/5'
}
function showTown(open){
 stopDemo();stopCam();cleanup();normal();world?.reset()
 inTown=open;mission=null;document.body.classList.remove('finale');document.body.classList.toggle('exploring',open)
 el('quest').hidden=true;el('home').hidden=open;el('town').hidden=!open
 townHud();window.scrollTo(0,0)
}
function freePlay(){showTown(false);stepMode=false;choose(idx)}
on('free',freePlay);on('home',()=>showTown(true))
on('music',()=>{activate();music=!music;el('music').textContent=music?'♫ Aktif':'♫ Musik';clearInterval(tune);if(music){tuneStep();tune=setInterval(tuneStep,520)}})
on('today',()=>speakTo(6))
on('badgeBook',()=>popup('<small>KOLEKSI DESA</small><h2>Lencana</h2>'+[...visits,dailyQuest()].map((v,i)=>'<div class="stat"><div>'+v.badge+'<p>'+v.name+'</p></div><b>'+(i===6?journey.days+' hari':won(i)?'★ Diraih':'Belum')+'</b></div>').join('')))
function speakTo(i){
 if(!inTown||dlg.open)return
 let v=i===6?dailyQuest():visits[i],locked=i===5&&!unlocked()
 let body=locked?'Kumpulkan lencana dari '+visits.slice(0,5).filter((a,k)=>!won(k)).map(a=>a.name).join(', ')+'.':v.goal
 let saved=i===6&&journey.day!==dateKey()?0:journey.work[i]||0
 popup('<small>'+v.name.toUpperCase()+'　 /　'+(locked?'TERKUNCI':won(i)?'TUNTAS':'MISI')+'</small><h2>'+(v.who||'Latihan hari ini')+'</h2>'+(i<6&&!locked?'<p class="quote">“'+v.line+'”</p><button id="listen">▷ Dengar suara sintetis</button>':'')+'<p>'+body+'</p>'+(!locked?'<p class="route">'+v.goals.map((k,j)=>(j<saved?'✓ ':'')+(k<0?'Kalimat':items[k].name)).join('　·　')+'</p><button class="main" id="beginQuest">'+(saved?'Lanjutkan':won(i)?'Main lagi':'Mulai misi')+' →</button>':'<button class="main" id="backTown">Kembali ke desa</button>'))
 if(locked){on('backTown',()=>dlg.close());return}
 if(i<6)on('listen',()=>voice(i))
 on('beginQuest',()=>{quiet();dlg.close();showTown(false);mission=i;stepIndex=saved;localDay=dateKey();if(i===6)journey.day=localDay;beginPart()})
}
function beginPart(){
 stepMode=false;el('guide').checked=mission!==5
 let v=info()
 if(v.goals[stepIndex]===-1){
  document.body.classList.add('finale');choose(2)
  el('badge').textContent='PENDHAPA   •   5 / 5';el('latin').textContent='Nara maca.'
  el('sample').textContent='ꦤꦫꦩꦕ꧉';el('desc').textContent='Nara membaca.';el('earned').textContent='';el('quest').hidden=false
  el('quest').textContent='Tantangan akhir · Tulis kalimat lengkap beserta tanda akhir. Nyalakan Pola jika perlu.'
  template({glyph:'ꦤꦫꦩꦕ꧉'});clear();return
 }
 choose(v.goals[stepIndex]);el('quest').hidden=false
 el('quest').textContent=v.name+'  ·  '+(stepIndex+1)+' / '+v.goals.length+'   —   '+(mission===5?'Nara maca   /   ':'')+'Tulis '+items[idx].name+', lalu baca nyaring.'
}
function finishPart(){
 if(mission===null)return false
 if(mission===6&&localDay!==dateKey()){journey.work[6]=0;saveTown();showTown(true);notice('Hari berganti. Misi baru sudah tersedia.');return true}
 let v=info(),i=mission
 if(++stepIndex<v.goals.length){journey.work[i]=stepIndex;saveTown();beginPart();return true}
 journey.work[i]=0
 let first=!won(i)
 if(i===6){if(first)journey.days++;journey.daily=localDay}
 else if(first)journey.badges.push(i)
 saveTown();showTown(true)
 popup('<small>'+v.name.toUpperCase()+'　 /　SELESAI</small><h2>'+(first?'Lencana diraih!':'Apik tenan!')+'</h2><div class="medal">✦</div><h2>'+v.badge+'</h2>'+(i===5?'<div class="word">ꦤꦫꦩꦕ꧉</div><p>Baca nyaring “Nara maca.” Nara membaca. Papan pentasmu selesai!</p>':'<p>'+(i===6?'Tantangan harian selesai. Sampai besok!':el('objective').textContent)+'</p>')+'<button class="main" id="returnMap">Jelajahi desa</button> <button id="cheer">▷ Apik tenan!</button>')
 on('returnMap',()=>dlg.close());on('cheer',()=>voice(7));celebrate();return true
}
dlg.addEventListener('close',quiet)
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();else townHud()})
for(let i=0;i<6;i++)on('spot'+i,()=>speakTo(i))
function initTown(){
 showTown(true)
 import('./vendor/three.module.min.js').then(T=>{world=buildVillage(T);el('village').classList.add('built')}).catch(()=>{el('objective').textContent='Pilih pos melalui daftar. Tampilan 3D tidak tersedia.'})
}
function checkSentence(){
 let a=shape(pixels(ref)),b=shape(pixels(paint)),f=fit(a,b)
 let groups=Array.from({length:10},(_,j)=>a.list.filter(p=>Math.floor((p%80-8)/7)===j)).filter(x=>x.length>=4)
 if(b.span<220||f.raw<.86||f.part<.67||f.precision<.84||groups.some(g=>coverage(g,b.dist)<.72)||Math.abs(Math.log(a.ratio/b.ratio))>.26){
 el('guide').checked=true;draw();msg('Periksa tiap suku kata dan tanda akhir di sebelah kanan.');return}
 stopCam();popup('<small>PAPAN PENTAS</small><h2>Wacanen!</h2><div class="word">ꦤꦫꦩꦕ꧉</div><p>Baca kalimat lengkap dengan lantang.</p><button id="next" class="main">Sudah membaca →</button>')
 on('next',()=>{dlg.close();finishPart()})
}


// Desa Aksara, an orthographic stage with walkable paths between six stops.
function buildVillage(T){
const view=el('village'),canvas=el('world'),scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
const camera=new T.OrthographicCamera(-16,16,9,-9,.1,120)
camera.position.set(0,35,35);camera.lookAt(0,0,0);camera.updateMatrixWorld()
scene.background=new T.Color(0x9bcfba)
const staticGroup=new T.Group();scene.add(staticGroup)
let seed=222;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const stash=new Map(),mat=new Map()
function geo(key,fn){if(!stash.has(key))stash.set(key,fn());return stash.get(key)}
function put(g,c,x,y,z,w,h,d,parent=staticGroup){
 if(!mat.has(c))mat.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:1}))
 let a=new T.Mesh(g,mat.get(c));a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a
}
function box(c,x,y,z,w,h,d,o){return put(geo('cube',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,o)}
function ball(c,x,y,z,w,h,d,o){return put(geo('ball',()=>new T.DodecahedronGeometry(1)),c,x,y,z,w,h,d,o)}
function cone(c,x,y,z,r,h,n=8,b=0,o){return put(geo(n+':'+b,()=>new T.CylinderGeometry(b,1,1,n)),c,x,y,z,r,h,r,o)}
function shade(x,z,w,d){ball(0x749443,x,.012,z,w,.028,d)}
const wood=0x814425, tile=0xb44629, dark=0x462e24, cream=0xffdb91
box(0xa0bf55,0,-.55,0,44,1.1,36)
for(let i=0;i<150;i++){let x=rnd()*36-18,z=rnd()*30-15;ball(i%2?0xb0cb61:0x96b951,x,0,z,rnd()*2,.019,rnd()*1.4)}
for(let z of [-4.8,4.9])box(0xeec47a,0,.04,z,24,.06,2.15)
for(let x of [-12.25,12.25])box(0xeec47a,x,.041,0,1.65,.06,12)
for(let x of [-5,5])for(let z of [-.04]){
 box(0x618e44,x,.13,z,6.8,.24,4.45)
 for(let k=0;k<5;k++){box(0x97b941,x,.26,z-1.8+.9*k,6.55,.14,.78)
 for(let l=0;l<15;l++)cone(k%2?0xffcd4d:0xf1b73a,x-3+.42*l,.57+.05*rnd(),z-1.8+.9*k,.21,.7,5)}
}
for(let i=-4;i<=4;i++){
 cone(i%2?0x518368:0x6f9e75,i*5.5,2,-14,6,5+rnd()*6,7)
}
function tree(x,z,s){
 shade(x,z,s,.8*s);box(wood,x,s,z,.28*s,s*2,.29*s)
 for(let j=0;j<3;j++)ball([0x27755a,0x45924d,0x78aa48][j],x+(j-1)*s*.49,(2.35+j*.3)*s,z+Math.cos(j)*.27,s*.93,s*1.1,s*.96)
}
for(let i=0;i<25;i++)tree(-18+i*1.5,-10-rnd()*3,1+rnd()*.9)
for(let s of [-1,1]){
 for(let k=0;k<10;k++)tree(s*(14.1+rnd()*2),-8+k*2,.82+rnd()*.65)
 for(let z of [-6,3.4,10.5])tree(s*5.1,z,.89)
}
box(0x439da1,0,.03,10.2,36,.12,3.4)
for(let i=0;i<75;i++)box(0x95dee1,rnd()*32-16,.12,8.7+rnd()*3,.12+rnd()*.73,.015,.044)
for(let x of [-10,0,10]){
 for(let j=0;j<12;j++)box(j%2?0xc17b40:0xd39757,x,.2,8.3+j*.36,2.8,.23,.32)
 for(let d of [-1,1]){box(wood,x+d*1.3,.86,10.25,.12,.16,4.34);for(let z of [8.2,10.4,12.3])box(wood,x+d*1.3,.54,z,.16,1,.16)}
}
function house(x,z,i){
 let royal=i===5,roof=[tile,0x286461,0xd16b29,0x964333,0x24666b,0x92342a][i]
 shade(x,z,3.8,2.4)
 box(0x926448,x,.24,z,5,.41,3.25)
 box(0xf0c78a,x,.48,z,4.9,.11,3.23)
 box(royal?0x672e2a:cream,x,1.32,z-.65,4.48,1.65,1.73)
 box(dark,x,1.15,z+.25,1.02,1.6,.12)
 for(let j of [-2,-.84,.84,2]){box(wood,x+j,1.28,z+1.3,.18,1.7,.2);box(cream,x+j,1.82,z+1.3,.24,.15,.25)}
 for(let j of [-1,1]){
 box(wood,x+1.54*j,1.27,z+.24,.8,.85,.12)
 for(let k=-1;k<2;k++)box(0xf4ae4e,x+1.54*j+k*.2,1.28,z+.32,.12,.59,.1)
 ball(0xffad2d,x+1.4*j,1.62,z+1.6,.24,.35,.24)
 }
 for(let j=0;j<3;j++){
 let r=[4.05,4.03,2.45][j]
 let g=geo('roof'+j,()=>new T.CylinderGeometry([1,.60,.21][j],1,1,4).rotateY(Math.PI/4))
 put(g,[dark,roof,roof][j],x,[2.05,2.48,3.34][j],z,r,[.18,.73,1.04][j],r*.62)
 if(j===1)for(let k=-4;k<=4;k++){let rib=box(i%2?0x20504b:0x923d29,x+k*.57,2.49,z+1.42,.055,.072,1.02);rib.rotation.x=.8;rib.rotation.y=k*.165}
 if(j===2)box(0xffb850,x,2.85,z+1.02,3.6,.12,.14)
 }
 box(dark,x,3.92,z,1.2,.15,.26)
 for(let s of [-1,1])box(cream,x+s*.64,4.02,z,.18,.38,.22).rotation.z=-s*.47
 if(royal){ball(0xffc44a,x,2.04,z+1.69,.65,.65,.21);ball(wood,x,2.04,z+1.88,.21,.21,.08)}
}
const spots=[[-10,-4.8],[0,-4.8],[10,-4.8],[10,4.9],[-10,4.9],[0,4.9]]
for(let [i,[x,z]] of spots.entries()){
 house(x,z-3.1,i)
 for(let s of [-1,1]){
 for(let j=0;j<6;j++)ball(j%3?0x478244:0x639939,x+s*(2.7+rnd()),.39,z-1.2-rnd()*2,.6,.52,.61)
 for(let j=0;j<7;j++)ball(j%2?0xff734d:0xffde64,x+s*(2.4+rnd()),.78,z-1.1-rnd(),.13,.13,.14)
 }
}
for(let i=0;i<90;i++){let x=rnd()*30-15,z=7+rnd()*1.3;if(Math.abs(x%10)<1.6)continue;ball(i%4?0x579142:0xffda69,x,.22,z,.32,.33,.28)}
// Batch static scenery by material and geometry.
let batches=new Map()
for(let a of staticGroup.children){let key=a.material.id+'/'+a.geometry.id;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(a)}
for(let batch of batches.values()){let m=new T.InstancedMesh(batch[0].geometry,batch[0].material,batch.length);batch.forEach((a,i)=>{a.updateMatrix();m.setMatrixAt(i,a.matrix)});scene.add(m)}
scene.remove(staticGroup)
function person(x,z,c,hero=false){
 let o=new T.Group();scene.add(o);o.position.set(x,.09,z)
 const skin=0xf6aa65
 let legs=[],arms=[]
 for(let d of [-1,1]){
 legs.push(box(0x392925,d*.17,.27,0,.26,.54,.32,o))
 arms.push(box(c,d*.39,.84,0,.22,.57,.35,o))
 ball(skin,d*.39,.53,0,.14,.15,.15,o)
 }
 cone(c,0,.82,0,.43,.73,8,.75,o)
 box(0xffbe49,0,.68,.345,.69,.15,.08,o)
 ball(skin,0,1.53,0,.56,.56,.52,o)
 ball(dark,0,1.81,-.06,.61,.42,.55,o)
 for(let d of [-1,1]){ball(dark,d*.2,1.53,.455,.058,.088,.05,o);box(hero?0xd84a29:wood,d*.23,1.986,0,.68,.22,1.01,o).rotation.z=d*.26}
 box(0xffdc83,0,2,.49,.19,.19,.065,o).rotation.z=.78
 return {o,arms,legs}
}
let villagers=spots.map(([x,z],i)=>person(x,z-.72,[0x14846e,0xc05245,0x376191,0x993653,0x2b7661,0xbb572a][i]))
let hero=person(-4,5.45,0xffbd21,true);hero.o.scale.setScalar(1.16)
let shadow=new T.Mesh(new T.CircleGeometry(.74,20),new T.MeshBasicMaterial({color:0x76402c,transparent:true,opacity:.26}));shadow.rotation.x=-Math.PI/2;scene.add(shadow)
let ring=new T.Mesh(new T.RingGeometry(.73,.86,36),new T.MeshBasicMaterial({color:0xffffe3}));ring.rotation.x=-Math.PI/2;scene.add(ring)
scene.add(new T.HemisphereLight(0xfff5de,0xffdbad,1.82))
let sun=new T.DirectionalLight(0xffefd3,2.18);sun.position.set(-8,14,7);scene.add(sun)
let keys=new Set(),route=[],destination=-1,near=-1,last=0,walk=0
const pos=hero.o.position
let labels=spots.map(([x,z],i)=>{let b=el('spot'+i),point=new T.Vector3(x,3.86,z-3.35).project(camera);b.style.left=(point.x+1)*50+'%';b.style.top=(1-point.y)*50+'%';b.onclick=()=>go(i);return b})
function go(i){
 destination=i;let [x,z]=spots[i],lane=pos.z<0?-4.8:5.45
 let exit=pos.x<0?-12.25:12.25,entry=z<0?-4.8:5.45
 if(Math.abs(pos.x)>11.5)lane=entry
 route=[[pos.x,lane]]
 if(entry!==lane)route.push([exit,lane],[exit,entry])
 route.push([x,entry],[x,z+.55])
}
function reset(){keys.clear();route=[];destination=-1}
window.addEventListener('blur',reset)
window.addEventListener('keydown',e=>{
 if(!inTown||dlg.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='KeyE'&&near>=0&&!e.repeat){reset();speakTo(near)}
 if(/^(Key[WASD]|Arrow(Up|Left|Right|Down))$/.test(e.code)){e.preventDefault();route=[];destination=-1;keys.add(e.code)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
on('talk',()=>{if(near>=0){reset();speakTo(near)}})
function hit(x,z){return Math.abs(x)>12.9||z< -5.25||z>7.6||z> -3.8&&z<4.46&&Math.abs(x)<11.65||spots.some(([a,b])=>Math.hypot(x-a,z-b+.72)<.85)}
function drawWorld(t){
 requestAnimationFrame(drawWorld)
 if(!inTown||document.hidden){reset();last=t;return}
 if(t-last<31)return
 let dt=Math.min(.05,(t-last)/1000);last=t
 let w=canvas.clientWidth,h=canvas.clientHeight
 if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
 if(dlg.open)reset()
 let dx=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))
 let dz=+(keys.has('KeyS')||keys.has('ArrowDown'))- +(keys.has('KeyW')||keys.has('ArrowUp'))
 if(route.length){dx=route[0][0]-pos.x;dz=route[0][1]-pos.z;if(Math.hypot(dx,dz)<.18){route.shift();dx=dz=0;if(!route.length&&destination>=0){let i=destination;reset();speakTo(i)}}}
 let len=Math.hypot(dx,dz)
 if(len){
 let speed=dt*(route.length?10:6)
 dx*=speed/len;dz*=speed/len
 if(!route.length){if(!hit(pos.x+dx,pos.z))pos.x+=dx;if(!hit(pos.x,pos.z+dz))pos.z+=dz}
 else{pos.x+=dx;pos.z+=dz}
 hero.o.rotation.y=Math.atan2(dx,dz);walk+=dt*13
 }
 hero.legs.forEach((a,j)=>{a.rotation.x=len?.62*Math.sin(walk+j*Math.PI):0;hero.arms[j].rotation.x=-a.rotation.x*.65})
 hero.o.position.y=.12+(len?Math.abs(Math.cos(walk))*.08:Math.sin(t*.003)*.022)
 ring.position.set(pos.x,.1,pos.z);shadow.position.set(pos.x,.085,pos.z)
 villagers.forEach(({o},j)=>o.rotation.y=.17*Math.sin(t*.0015+j))
 near=spots.findIndex(([x,z])=>Math.hypot(pos.x-x,pos.z-z+.72)<2.55)
 el('talk').hidden=near<0||!!route.length
 if(near>=0)el('talk').textContent='E · Sapa '+visits[near].who
 renderer.render(scene,camera)
}
requestAnimationFrame(drawWorld)
return {go,reset,pos}
}

await document.fonts.load('300px jawa','ꦲꦏꦶꦧꦏ꧀ꦠꦶ');buildBank();choose(idx);ready=true;initTown()
const startedAt=performance.now();function tick(now){state.tick=Math.floor((now-startedAt)*L.meta.tickRate/1000);requestAnimationFrame(tick)}requestAnimationFrame(tick);window.__omGame={start:()=>ready,getState:()=>({...state,phase:ready?state.phase:'loading',players:{aku:{x:world?.pos.x||0,z:world?.pos.z||0,connected:true}},idx,xp:L.xp(state),level:L.level(state),inTown,mission,stepIndex,awards:journey.badges.length,stage,stepMode}),getStats:()=>({score:state.score,strokes:paths.length}),sendAction:a=>{if(a.type==='choose'&&items[a.index])choose(a.index)}}
import('./mentor.js').catch(console.warn)



