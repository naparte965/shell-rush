import * as T from 'three'
const cube=new T.BoxGeometry(), colors=[]
for(const v of [.72,.57,1.35,.38,1,.65])for(let i=0;i<4;i++)colors.push(v,v,v)
cube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const mat=new T.MeshBasicMaterial({vertexColors:true}), dummy=new T.Object3D()
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.blocks=[];return g
}
function box(g,c,x,y,z,w,h,d,r=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,r);dummy.updateMatrix()
 g.blocks.push([dummy.matrix.clone(),new T.Color(c)])
}
function bake(g){
 const mesh=new T.InstancedMesh(cube,mat,g.blocks.length)
 g.blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 g.add(mesh);g.blocks=[];return g
}
function texture(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const halo=texture(128,128,c=>{
 let a=c.createRadialGradient(64,64,0,64,64,64)
 a.addColorStop(0,'white');a.addColorStop(.28,'#ffffff55');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,128,128)
})
function glow(g,x,y,z,color,size){
 let s=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 s.position.set(x,y,z);s.scale.setScalar(size);g.add(s)
}
export const shadow=()=>{let s=new T.Mesh(new T.PlaneGeometry(2,1.4),new T.MeshBasicMaterial({map:halo,color:0x04031b,transparent:true,opacity:.97,depthWrite:false}));s.rotation.x=-Math.PI/2;return s}
export function arena(scene,n){
 let seed=372+n,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const g=group(scene),accent=['#ff326b','#10ecff','#fd4548'][n],blue='#28efff',dark='#17152f'
 scene.fog=new T.FogExp2(['#c356a2','#436cc4','#da5747'][n],.026)
 const sky=texture(4096,1024,c=>{
 let grad=c.createLinearGradient(0,0,0,600)
 ;[['#100e3d','#302074','#863da4','#ff6184','#ffa671'],['#080933','#151654','#3147a4','#249de0','#70ffff'],['#210b37','#49163d','#b02d52','#ff6036','#ffc946']][n].forEach((v,i)=>grad.addColorStop([0,.38,.65,.81,1][i],v))
 c.fillStyle=grad;c.fillRect(0,0,4096,1024)
 for(let i=0;i<1300;i++){c.fillStyle='#fff9';c.fillRect(rand()*4096,rand()*450,2,2)}
 for(let i=0;i<120;i++){
 let x=rand()*4096,y=280+rand()*240;c.fillStyle='#ff92ab40'
 for(let j=0;j<5;j++)c.fillRect(x+rand()*80,y+j*5,30+rand()*140,5)
 }
 c.fillStyle=n===1?'#d3ffff':'#fff9bb';c.shadowColor='#ffbe55';c.shadowBlur=70
 c.beginPath();c.arc(2048,478,96,0,Math.PI*2);c.fill();c.shadowBlur=0
 if(n!==1){c.clip();c.fillStyle=n?'#ff9056':'#ff8490';for(let i=0;i<8;i++)c.fillRect(1950,454+i*16,200,2+i*1.3)}
 })
 const dome=new T.Mesh(new T.CylinderGeometry(110,110,173,128,1,true),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}))
 dome.scale.x=-1;scene.add(dome)
 for(let j=0;j<100;j++){
 let a=j*2.4,r=26+rand()*29,x=Math.sin(a)*r,z=Math.cos(a)*r
 let h=(rand()*.39-.06)*r*(Math.abs(x)<10?.3:1),w=2+rand()*5
 let col=rand()<.5?'#231948':'#151536'
 box(g,col,x,h-16,z,w,32,4);box(g,col,x,h+.4,z,w*.68,.8,3)
 if(rand()<.5){box(g,dark,x,h+1,z,.09,3,.09);box(g,'#ff5772',x,h+2.52,z,.19,.19,.19)}
 let light=[blue,'#ff72b6','#ffb463','#9487ff'][j%4]
 for(let k=0;k<9;k++)for(let l=-1;l<=1;l++)if(rand()<.56)box(g,light,x+l*w*.28,h-1-k*1.25,z-Math.sign(z)*2.02,w*.16,.36,.06)
 if(j%3===0)box(g,light,x+w*.4,h-4,z, .14,8,4.1)
 }
 box(g,'#120f2d',0,-.35,0,20,.5,26)
 for(let i=-5;i<5;i++)for(let j=-6;j<=6;j++){
 let x=i*2+1,z=j*2
 box(g,[['#33305a','#39335f','#403767','#302d54'],['#172a4a','#273960','#243d5b','#243453'],['#462039','#4d2537','#653141','#542638']][n][Math.floor(rand()*4)],x,-.075,z,1.976,.15,1.973)
 box(g,'#65507c',x,.002,z-.968,1.95,.004,.024)
 for(let k=0;k<5;k++)box(g,rand()<.5?'#4a4070':'#2d2950',x+rand()*1.6-.8,.003,z+rand()*1.8-.9,.09+rand()*.38,.004,.026)
 if(Math.abs(x)===7)box(g,accent,x,.006,z,.08,.01,1.94)
 }
 for(let side of [-1,1]){
 for(let i=-12;i<=12;i+=2){
 box(g,dark,side*9.8,.56,i,.36,1.15,.34)
 box(g,accent,side*9.8,1.16,i,.37,.08,.36)
 if(Math.abs(i)<10)box(g,dark,i,.56,side*12.8,.34,1.15,.34)
 }
 for(let y of [.28,.95]){
 box(g,'#492044',side*9.8,y,0,.27,.22,26)
 box(g,'#492044',0,y,side*12.8,20,.22,.27)
 }
 for(let j=0;j<3;j++){
 let x=side*(12+j*1.8),z=-4-j*8,h=7+j*2
 box(g,dark,x,h/2-4,z,4,h+8,6)
 for(let k=0;k<3;k++){
 let y=h-k*2.6
 box(g,'#512143',x,y-.9,z,4.2,2,6.1)
 for(let l=-2;l<=2;l++)box(g,'#ff9155',x-side*2.14,y-1,z+l,.1,1,.67)
 for(let l=0;l<4;l++)box(g,l===0?'#151433':'#262047',x,y+l*.23,z,6-l*.56,.24,7.8-l*.43)
 box(g,accent,x,y-.13,z,5.96,.1,7.75)
 }
 }
 let x=side*8.5,z=-3
 box(g,dark,x,4,z,.32,8,.32)
 const sign=texture(160,512,c=>{
 c.fillStyle='#191032';c.fillRect(0,0,160,512);c.strokeStyle=c.fillStyle=side===1?blue:accent;c.lineWidth=8;c.shadowBlur=16;c.shadowColor=c.fillStyle;c.strokeRect(8,8,144,496);c.textAlign='center';c.font='bold 116px sans-serif'
 Array.from(side===1?'夜市場':'雷鳴街').forEach((a,i)=>c.fillText(a,80,140+155*i))
 })
 let panel=new T.Mesh(new T.PlaneGeometry(1.5,4.8),new T.MeshBasicMaterial({map:sign}));panel.position.set(x,4.35,z+.25);panel.rotation.y=-side*.42;g.add(panel)
 for(let i=0;i<=24;i++){
 let t=i/24,x=side*(3.6+9*t),y=5.5+6*t*t-1.4*t,z=-9+14*t
 box(g,dark,x,y,z,.1,.1,.72);box(g,dark,x+side*.18,y,z+.29,.45,.103,.11)
 if(i%4===0){
 box(g,dark,x,y-.32,z,.1,.68,.1)
 box(g,'#fd263e',x,y-1,z,.73,.86,.73)
 box(g,'#ff6941',x,y-1,z,.6,1.12,.6)
 box(g,'#ffba55',x,y-1,z,.75,.13,.75)
 box(g,dark,x,y-1.61,z,.4,.13,.4);box(g,'#ff4335',x,y-1.85,z,.1,.4,.1)
 glow(g,x,y-1,z+.43,'#ff4420',3)
 }
 }
 for(let z of [-9,10]){
 box(g,'#8e2343',side*3.6,2.9,z,.48,5.8,.48);box(g,dark,side*3.6,.45,z,.66,.9,.66)
 }
 }
 for(let z of [-9,10]){
 box(g,'#ae2940',0,4.65,z,8.8,.3,.38)
 box(g,'#c6383c',0,5.6,z,9.6,.46,.58)
 box(g,dark,0,5.96,z,10.4,.32,.9)
 box(g,'#ff9d54',0,5.37,z,9.5,.06,.6)
 }
 bake(g);return dome
}
export function bot(scene,boss){
 let root=group(scene),body=group(root),red=boss?'#ffbd16':'#e42851',black='#19152e',steel=boss?'#b22b33':'#494269'
 box(body,black,0,1,0,.74,.73,.55);box(body,steel,0,1.14,.12,.8,.4,.51)
 for(let s of [-1,1]){
 box(body,black,s*.21,1.2,.39,.4,.085,.05,s*.33)
 box(body,red,s*.56,1.38,.28,.36,.06,.08)
 box(body,steel,s*.415,1.72,0,.1,.25,.4)
 }
 box(body,'#fca52e',0,1.12,.43,.12,.12,.04,.785)
 box(body,red,0,.8,0,.81,.15,.61);box(body,'#ffd35c',0,.8,.32,.19,.16,.08)
 box(body,black,0,1.76,0,.82,.68,.76);box(body,steel,0,2.08,0,.64,.13,.65)
 box(body,red,0,1.46,0,.89,.21,.82)
 box(body,red,-.56,1.55,-.4,.9,.17,.14,-.32)
 box(body,black,0,1.8,.38,.77,.24,.05);box(body,steel,0,1.6,.4,.4,.21,.09)
 let legs=[],arms=[]
 for(let s of [-1,1]){
 box(body,'#ff2545',s*.205,1.82,.42,.29,.125,.04,s*.17)
 box(body,'#fff6ba',s*.205,1.82,.45,.2,.055,.02,s*.17);glow(body,s*.205,1.82,.46,'#ff1633',.64)
 if(boss)box(body,red,s*.43,2.19,0,.15,.65,.15,-s*.5)
 let leg=group(root,s*.23,.7,0);legs.push(leg)
 box(leg,black,s*.07,-.31,0,.32,.62,.39);box(leg,steel,s*.12,-.57,.05,.41,.25,.55);bake(leg)
 let arm=group(body,s*.54,1.27,0);arms.push(arm)
 box(arm,steel,0,0,0,.36,.34,.52);box(arm,black,0,-.23,.1,.31,.47,.33)
 box(arm,red,0,-.39,.23,.36,.15,.34);box(arm,black,0,-.49,.42,.39,.38,.45);bake(arm)
 }
 bake(body);let sh=shadow();root.add(sh);sh.position.y=.014;sh.scale.set(1.45,1.55,1)
 if(boss)root.scale.setScalar(1.42)
 return {root,body,arms,legs,boss}
}
export function hand(camera,s){
 let g=group(camera),green='#6ebb48'
 box(g,'#48873b',0,0,.32,.32,.3,.62)
 box(g,'#42243a',0,0,.125,.36,.34,.31)
 for(let z of [.01,.24])box(g,'#d77828',0,0,z,.385,.36,.055)
 for(let x of [-.095,.095])box(g,'#ffe260',x,.184,.125,.065,.036,.065)
 for(let i=0;i<3;i++)box(g,i===1?'#ca9564':'#ffe1a2',0,0,-.065-i*.046,.32,.29,.044)
 box(g,'#448638',0,-.025,-.265,.34,.27,.25)
 for(let i=0;i<3;i++){
 let x=(i-1)*.124
 box(g,green,x,.059,-.328,.115,.258,.255)
 box(g,'#99da55',x,.19,-.345,.108,.018,.158)
 }
 box(g,'#589d37',-s*.173,.024,-.264,.145,.19,.22);box(g,green,-s*.171,.115,-.29,.14,.055,.16)
 return bake(g)
}
