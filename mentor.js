import * as T from './vendor/three.module.min.js'
const canvas=document.querySelector('#mentor'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1.9,1.9,1.6,-1.6,.1,30);cam.position.set(0,.25,9);cam.lookAt(0,0,0)
const head=new T.Group();scene.add(head);head.position.y=.27
function mesh(geo,c,x,y,z,parent=head){let o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.87}));o.position.set(x,y,z);parent.add(o);return o}
function ball(c,x,y,z,a,b,d,parent){let o=mesh(new T.SphereGeometry(1,14,10),c,x,y,z,parent);o.scale.set(a,b,d);return o}
let skin=0xed9d5b,hair=0x321f22,gold=0xf6b744
ball(skin,0,0,0,.88,.92,.79);ball(hair,0,.35,-.21,.98,.84,.91)
for(let side of [-1,1]){
ball(skin,side*.85,-.06,0,.18,.23,.16);ball(hair,.78*side,.31,.15,.14,.49,.33)
ball(hair,side*.34,.005,.725,.079,.118,.055);ball(0xfff6ed,.34*side-.013,.051,.78,.023,.03,.021)
ball(0xe98056,.5*side,-.18,.622,.15,.067,.05)
ball(hair,.35*side,.22,.70,.154,.038,.04).rotation.z=-side*.15
ball(0x873c27,side*.36,.67,.48,.64,.29,.4).rotation.z=side*.25
ball(gold,side*.39,.54,.54,.55,.06,.36).rotation.z=side*.22
for(let j=0;j<4;j++)mesh(new T.OctahedronGeometry(.077),0xffd37e,side*(.15+j*.164),.67+j*.04,.89-j*j*.017)}
ball(0x633324,0,.87,0,.95,.37,.8);ball(skin,0,-.1,.785,.084,.082,.07)
mesh(new T.TorusGeometry(.19,.023,6,16,1.85),0x6d3023,0,-.18,.747).rotation.z=-2.49
ball(skin,0,-.91,0,.28,.38,.27,scene);ball(0xd88527,0,-1.59,0,1.05,.76,.54,scene)
for(let s of [-1,1]){ball(0xffcf70,s*.24,-1.17,.43,.12,.38,.08,scene).rotation.z=-s*.72;ball(0x14554c,s*.73,-1.46,.30,.10,.54,.11,scene).rotation.z=s*.24}
ball(0x743916,0,-1.55,.53,.06,.06,.05,scene)
scene.add(new T.HemisphereLight(0xfff4dd,0xf6b799,2));let sun=new T.DirectionalLight(0xffebc8,2.05);sun.position.set(-3,5,4);scene.add(sun)
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=-100;function render(t){if(t-last>55){head.rotation.y=.19+Math.sin(t*.001)*.105;head.rotation.z=.04*Math.cos(t*.0017);renderer.render(scene,cam);last=t}if(!reduced)requestAnimationFrame(render)}render(0)
