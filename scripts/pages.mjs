import {strict as assert} from 'node:assert'
import {mkdirSync, copyFileSync, readFileSync, statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {dirname, join} from 'node:path'
import * as game from '../logic.js'

const s=game.setup({},['tester'])
for(const step of game.referenceRoute()){
  assert(game.validateAction(s,'tester',step.action))
  game.applyAction(s,'tester',step.action,{tick:step.fromTick})
}
assert.equal(s.done.length,63)
assert.equal(s.phase,'win')
const previous=game.xp(s)
game.applyAction(s,'tester',{type:'trace',index:0,score:91},{})
game.applyAction(s,'tester',{type:'read'},{})
assert.equal(game.xp(s),previous)
assert.equal(game.rating(95,'memory'),3)
assert.equal(game.rating(95,'step'),1)
assert.equal(game.rating(40,'memory'),0)

const files=[
 'index.html','style.css','client.js','mentor.js','logic.js','Apache-2.0.txt',
 'vendor/three.module.min.js','vendor/LICENSE-three.txt',
 'assets/hand.task','assets/vision.js',
 ...['dm-sans','fraunces','noto-sans-javanese'].flatMap(f=>['assets/'+f+'.woff2','assets/'+f+'-LICENSE.txt']),
 ...['vision_wasm_internal','vision_wasm_nosimd_internal'].flatMap(f=>['assets/wasm/'+f+'.js','assets/wasm/'+f+'.wasm'])
]
const dest=process.argv[2]||'_site'
for(const f of files){
  assert(statSync(f).size>0,f)
  if(f.endsWith('.js'))execFileSync(process.execPath,['--input-type=module','--check'],{input:readFileSync(f)})
  if(f.endsWith('.wasm'))assert(WebAssembly.validate(readFileSync(f)),f)
  if(f.endsWith('.task'))assert(statSync(f).size>1000000)
  mkdirSync(dirname(join(dest,f)),{recursive:true})
  copyFileSync(f,join(dest,f))
}
assert.match(readFileSync('index.html','utf8'),/src="(?:\.\/)?client\.js"/)
console.log('Passed 63 exercises, XP and rating checks. Staged '+files.length+' files.')
