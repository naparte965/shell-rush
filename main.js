import * as T from 'three'
import {group,arena,bot,hand} from './art.js'
const $=id=>document.getElementById(id), render=new T.WebGLRenderer({antialias:true}), cam=new T.PerspectiveCamera(66,1,.035,180)
$('scene').append(render.domElement)
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?82:66;cam.updateProjectionMatrix()
 render.setPixelRatio(Math.min(devicePixelRatio,1.6));render.setSize(innerWidth,innerHeight)
}
resize();onresize=resize
const face=$('face').getContext('2d')
;['1111111111111111','1111122222221111','1112233333332211','1123344444433321','1223333333333321','5555555555555555','1555111555511155','1155666111166651','1225555555555521','1222377777777772','1222777777777772','1122777111111772','1112277777777721','1555122222222211','1555555555555551','1551111111111555'].forEach((r,y)=>[...r].forEach((p,x)=>{face.fillStyle=['','#17182d','#327744','#6ebd40','#a7de51','#f89721','#fff','#b7d957'][p];face.fillRect(x,y,1,1)}))
$('hearts').innerHTML='<i></i>'.repeat(5)
const hands=[hand(cam,-1),hand(cam,1)], stages=['霓虹天台','月下街区','赤焰之巅'],keys={},stick={x:0,y:0}
let wave,weather,scene,dome,enemies,particles=[],mode='home',level=0,hp,energy,points,checkpoint=0,kills,total,yaw,pitch,vy,time=0,walk,inv,combo,chain,punch,side=0,spin,dash,dashCd,shake,dx,dz,banner=0,holding=false
let audio,silent=false
function tone(from,to,duration=.12,type='square',vol=.045){
 if(silent||!audio)return
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g);g.connect(audio.destination);o.start();o.stop(t+duration)
}
function dispose(){
 if(!scene)return
 scene.remove(cam)
 scene.traverse(m=>{
 if(m.isInstancedMesh){m.dispose();if(m===weather){m.geometry.dispose();m.material.dispose()}}
 else if(m.isMesh||m.isSprite){
 if(!m.isSprite){m.geometry.dispose();m.material.map?.dispose()}
 m.material.dispose()
 }
 })
}
function load(n){
 dispose();level=n;scene=new T.Scene();scene.add(cam);dome=arena(scene,n)
 wave=new T.Mesh(new T.RingGeometry(.92,1,64),new T.MeshBasicMaterial({color:0x49ffff,transparent:true,side:T.DoubleSide}))
 wave.rotation.x=-Math.PI/2;scene.add(wave)
 weather=new T.InstancedMesh(new T.BoxGeometry(.025,n===1?.42:.05,.025),new T.MeshBasicMaterial({color:n===1?0x9cefff:0xff9d32,transparent:true,opacity:n===1?.42:.9}),n===0?0:440)
 weather.frustumCulled=false;scene.add(weather)
 enemies=[];particles=[];hp=5;energy=100;points=checkpoint;kills=yaw=vy=walk=inv=combo=chain=punch=spin=dash=dashCd=shake=banner=0
 cam.position.set(0,1.65,8);pitch=-.108
 const positions=[[0,1],[-3,-1],[3,-1],[-5,-6],[5,-6],[0,-7],[-7,3],[7,3]]
 total=[3,5,8][n]
 positions.slice(0,total).forEach(([x,z],i)=>{
 let boss=n===2&&!i,e=bot(scene,boss)
 e.root.position.set(x,0,z);Object.assign(e,{health:boss?14:3+n,cd:.7+i*.17,wind:0,stun:0,kx:0,kz:0,phase:i*2,speed:boss?1.7:1.38+n*.32+i*.07})
 enemies.push(e)
 })
 hud()
}
function hud(){
 Array.from($('hearts').children).forEach((e,i)=>e.classList.toggle('off',i>=hp))
 $('charge').style.clipPath='inset(0 '+(100-energy)+'% 0 0)'
 $('points').textContent=String(points).padStart(6,'0')
 $('level').textContent='0'+(level+1)+'  '+stages[level]
 $('goal').textContent='击败 '+kills+' / '+total
 $('combo').style.display=combo>1&&mode==='playing'?'block':'none'
 $('combo').textContent=combo+' HIT!'
}
function message(t){$('notice').textContent=t;banner=1.3}
function menu(m){
 mode=m;document.body.className=m==='home'||m==='playing'?m:'overlay'
 holding=false;for(let k in keys)keys[k]=false
 stick.x=stick.y=0;$('pad').firstChild.style.transform=''
 if(m!=='playing')document.exitPointerLock?.()
 $('pause').style.visibility=m==='playing'?'visible':'hidden'
 const [title,sub,button]=({home:['甲影突袭','SHELL RUSH','开始闯关'],pause:['游戏暂停','PAUSED','继续闯关'],dead:['再接再厉','STAGE 0'+(level+1),'重试本关'],next:['关卡通过','下一关 · '+stages[level+1],'下一关'],win:['全关制霸','得分 '+points,'再玩一次']})[m]||[]
 if(title){
 const h=document.querySelector('h1');h.textContent=h.dataset.text=title;$('sub').textContent=sub;$('action').textContent=button
 }
 hud()
}
function lock(){
 if(matchMedia('(pointer:fine)').matches)try{render.domElement.requestPointerLock?.()?.catch(()=>{})}catch{}
}
function start(){
 if(mode==='playing')return
 audio??=new AudioContext();audio.resume()
 if(mode==='win'){checkpoint=0;load(0)}
 if(mode==='dead')load(level)
 if(mode==='next'){checkpoint=points;load(level+1)}
 menu('playing');lock();tone(360,870,.2);message('第 '+(level+1)+' 关 · '+stages[level])
}
$('start').onclick=start
$('sound').onclick=()=>{silent=!silent;$('sound').classList.toggle('mute',silent);tone(420,640)}
$('pause').onclick=()=>menu('pause')
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&mode==='playing')menu('pause')}
window.onblur=()=>{if(mode==='playing')menu('pause')}
function turn(x,y){yaw-=x*.003;pitch=T.MathUtils.clamp(pitch-y*.0025,-1,1)}
document.onmousemove=e=>{if(mode==='playing'&&(document.pointerLockElement||holding||e.buttons===2))turn(e.movementX,e.movementY)}
document.oncontextmenu=e=>e.preventDefault()
render.domElement.onmousedown=e=>{if(mode==='playing'&&e.button===0){lock();holding=true;attack()}}
window.onmouseup=()=>holding=false
function key(k){
 if(mode!=='playing'){if(k==='Enter'||(mode==='pause'&&k==='KeyP'))start();return}
 if(k==='KeyM')$('sound').click()
 if(k==='Escape'||k==='KeyP'){menu('pause');return}
 if(k==='Space'&&cam.position.y<1.66){vy=7.7;tone(155,420)}
 if(k==='KeyQ'&&energy>=99.9){wave.position.copy(cam.position);wave.position.y=.38;spin=.52;energy=0;tone(810,52,.48,'sawtooth');attack(true)}
 if(k.startsWith('Shift')&&dashCd<=0){
 let d=direction();dx=d.x||d.z?d.x:-Math.sin(yaw);dz=d.x||d.z?d.z:-Math.cos(yaw)
 dash=.16;dashCd=1.1;inv=Math.max(inv,.28);tone(330,50,.2,'triangle')
 }
 if(k==='KeyJ')attack()
}
window.onkeydown=e=>{keys[e.code]=true;if(!e.repeat)key(e.code)}
window.onkeyup=e=>keys[e.code]=false
let look
render.domElement.onpointerdown=e=>{if(e.pointerType==='touch')look=e}
render.domElement.onpointermove=e=>{if(look?.pointerId===e.pointerId&&mode==='playing'){turn(2*(e.clientX-look.clientX),2*(e.clientY-look.clientY));look=e}}
for(let b of document.querySelectorAll('[data-key]'))b.onpointerdown=()=>key(b.dataset.key)
$('hit').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);holding=true;attack()}
$('hit').onlostpointercapture=()=>holding=false
const pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 let b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,r=Math.max(b.width*.35,Math.hypot(x,y))
 stick.x=x/r;stick.y=y/r;pad.firstChild.style.transform='translate('+stick.x*85+'%,'+stick.y*85+'%)'
}
pad.onlostpointercapture=()=>{stick.x=stick.y=0;pad.firstChild.style.transform=''}
function direction(){
 let x=Number(!!keys.KeyD)-Number(!!keys.KeyA)+stick.x,z=Number(!!keys.KeyS)-Number(!!keys.KeyW)+stick.y
 return new T.Vector3(x,0,z).clampLength(0,1).applyAxisAngle(new T.Vector3(0,1,0),yaw)
}
const sparkGeo=new T.BoxGeometry(.085,.085,.085),sparkMat=new T.MeshBasicMaterial({color:0xffdb47})
function attack(special=false){
 if(mode!=='playing'||(!special&&(punch>0||spin>0)))return
 punch=.3;side=1-side
 if(!special)tone(130,32,.13,'triangle',.12)
 for(let e of enemies){
 if(e.health<=0)continue
 let p=e.root.position,x=p.x-cam.position.x,z=p.z-cam.position.z,d=Math.hypot(x,z)||.001
 if(d>(special?5:3.05)||(!special&&(-x*Math.sin(yaw)-z*Math.cos(yaw))/d<.63))continue
 e.health-=special?4:1;e.stun=special?.65:.23;e.wind=0;e.cd=.31;e.kx=x/d*(special?12:3);e.kz=z/d*(special?12:3)
 combo++;chain=1.6;points+=100;shake=.09;energy=Math.min(100,energy+(special?0:6));tone(96,26,.18,'sawtooth',.105)
 for(let i=0;i<12;i++){
 let m=new T.Mesh(sparkGeo,sparkMat);scene.add(m);m.position.copy(p);m.position.y=1.45
 particles.push({m,v:new T.Vector3(Math.random()*8-4,Math.random()*7-2,Math.random()*8-4),life:.28})
 }
 if(e.health<=0){kills++;points+=400;e.root.visible=false;tone(630,160,.28)}
 }
 hud()
}
function clamp(p){p.x=T.MathUtils.clamp(p.x,-9.3,9.3);p.z=T.MathUtils.clamp(p.z,-12.25,12.25)}
function update(dt){
 const playing=mode==='playing',p=cam.position
 if(playing){
 for(let k of ['ArrowLeft','ArrowRight'])if(keys[k])yaw+=(k==='ArrowLeft'?1:-1)*dt*2.6
 let dir=direction()
 if(dash>0)p.addScaledVector(new T.Vector3(dx,0,dz),dt*20)
 else p.addScaledVector(dir,dt*5.2)
 walk+=dt*dir.length()*11;vy-=20*dt;p.y=Math.max(1.65,p.y+vy*dt);if(p.y===1.65)vy=0
 clamp(p);dash-=dt;dashCd-=dt;inv-=dt;shake-=dt;punch-=dt;spin-=dt;chain-=dt;banner-=dt
 if(chain<=0)combo=0
 energy=Math.min(100,energy+dt*7)
 if(holding||keys.KeyJ)attack()
 for(let i=particles.length-1;i>=0;i--){
 let a=particles[i];a.life-=dt;a.m.position.addScaledVector(a.v,dt);a.v.y-=16*dt;a.m.scale.setScalar(a.life*4)
 if(a.life<0){scene.remove(a.m);particles.splice(i,1)}
 }
 }
 let left=false,right=false
 for(let e of enemies){
 if(e.health<=0)continue
 let q=e.root.position,x=p.x-q.x,z=p.z-q.z,d=Math.hypot(x,z)||.001,b=e.boss,range=b?2.45:1.78
 e.root.rotation.y=Math.atan2(x,z)
 const angle=e.root.rotation.y-yaw
 if(Math.cos(angle)<1/Math.hypot(1,cam.aspect*Math.tan(cam.fov*Math.PI/360))){
 if(Math.sin(angle)>0)left=true
 else right=true
 }
 if(playing){
 e.cd-=dt;e.stun-=dt
 q.x+=e.kx*dt;q.z+=e.kz*dt;e.kx*=Math.exp(-10*dt);e.kz*=Math.exp(-10*dt)
 if(e.wind>0){
 e.wind-=dt
 if(e.wind<=0){
 e.cd=1.48
 if(d<range+.45&&inv<=0&&p.y<2.49){
 hp--;inv=1.05;combo=0;tone(165,36,.31,'sawtooth');p.x+=x/d*.6;p.z+=z/d*.6;clamp(p)
 }
 }
 }else if(e.stun<=0){
 if(d>range){q.x+=x/d*dt*e.speed;q.z+=z/d*dt*e.speed;e.phase+=dt*8}
 else if(e.cd<=0)e.wind=.58
 }
 for(let other of enemies){
 if(other===e||other.health<=0)continue
 const v=q.clone().sub(other.root.position),len=v.length()
 if(len<1.32)q.addScaledVector(v.normalize(),(1.32-len)*dt*6)
 }
 if(d<1){q.x-=x/d*(1-d);q.z-=z/d*(1-d)}
 clamp(q)
 }
 e.body.position.y=.038*Math.sin(time*3+e.phase)
 e.body.rotation.x=e.stun>0?-.36:e.wind>0?-.18:.06
 e.arms.forEach((a,i)=>{a.rotation.x=e.wind>0?-2.5:e.cd>1.22?-1.64:-.55+.16*Math.sin(time*3+i*3+e.phase);e.legs[i].rotation.x=Math.sin(e.phase+i*Math.PI)*.37})
 }
 $('left').hidden=!left;$('right').hidden=!right
 $('boss').hidden=level!==2||enemies[0].health<=0
 $('boss').firstElementChild.value=enemies[0].health
 wave.visible=spin>0
 if(spin>0){wave.scale.setScalar(5.2*(1-spin/.55));wave.material.opacity=spin*1.9}
 const transform=new T.Matrix4()
 for(let i=0;i<weather.count;i++){
 let y=(i*3.51+time*(level===1?14:1.6))%12
 weather.setMatrixAt(i,transform.makeTranslation(i*2.721%24-12,level===1?12-y:y,i*7.33%28-14))
 }
 weather.instanceMatrix.needsUpdate=true
 cam.rotation.set(pitch+(shake>0?.017:0),yaw,Math.sin(walk)*.009,'YXZ')
 dome.position.copy(p)
 hands.forEach((a,i)=>{
 let s=i*2-1,f=i===side&&punch>0?Math.sin(Math.PI*(punch/.3)**2):0,sw=spin>0?Math.sin(spin*12):0
 a.scale.setScalar(Math.min(.81,cam.aspect*.75))
 a.position.set(s*(Math.min(.625,cam.aspect*.4)*(1-.78*f))+sw*.4,-.455+.015*Math.sin(time*3+i)+.02*Math.sin(walk)+.3*f+Math.abs(sw)*.2,-.78-.46*f)
 a.rotation.set(.24+f*.07,s*(.57-.49*f),s*(.42-f*.4))
 })
 $('flash').style.opacity=Math.max(0,(inv-.65)*2);$('notice').style.display=banner>0&&playing?'block':'none'
 if(playing){
 hud()
 if(hp<=0||kills===total){
 tone(hp<=0?340:400,hp<=0?50:1200,.55);menu(hp<=0?'dead':level===2?'win':'next')
 }
 }
}
load(0);menu('home')
let last=performance.now()
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(mode==='playing'||mode==='home'){time+=dt;update(dt)}
 render.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
