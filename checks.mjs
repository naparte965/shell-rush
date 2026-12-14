import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1100,height:690}})
p.on('pageerror',console.error)
await p.addInitScript(()=>{
 let callbacks=[]
 window.requestAnimationFrame=f=>callbacks.push(f)
 let t
 window.runFrames=(n,draw=false)=>{
 t??=performance.now()
 const gl=WebGL2RenderingContext.prototype
 const saved=gl.drawElements,inst=saved&&gl.drawElementsInstanced
 if(!draw)gl.drawElements=gl.drawElementsInstanced=()=>{}
 for(let i=0;i<n;i++){t+=50;callbacks.splice(0).forEach(f=>f(t))}
 gl.drawElements=saved;gl.drawElementsInstanced=inst
 }
})
await p.goto(new URL('./ShellRush.html',import.meta.url).href)
await p.waitForSelector('#scene canvas',{state:'attached'})
const frames=(n,draw=false)=>p.evaluate(([n,draw])=>window.runFrames(n,draw),[n,draw])
const click=()=>p.evaluate(()=>document.querySelector('#start').click())
const state=()=>p.evaluate(()=>[document.body.className,document.querySelector('h1').textContent,goal.textContent,points.textContent])
await frames(2,true);await p.screenshot({path:'/tmp/fix.png',timeout:5000})
await click()
await p.keyboard.press('p');console.log(await state())
await click();await frames(320);console.log(await state())
assert.equal((await state())[1],'再接再厉')
await click();await frames(68);await p.keyboard.press('q');await frames(2);console.log(await state())
assert.equal((await state())[1],'关卡通过')
await click();await p.keyboard.down('j');await frames(160);await p.keyboard.press('q');await frames(110);console.log(await state())
if((await state())[1]==='关卡通过'){await click();await p.keyboard.up('j');await p.keyboard.down('j');await frames(115);await p.keyboard.press('q');await frames(38)
for(let n=0;n<100;n++){
 let [mode,turn,full]=await p.evaluate(()=>[document.body.className,!document.querySelector('#left').hidden?'ArrowLeft':!document.querySelector('#right').hidden?'ArrowRight':'',document.querySelector('#charge').style.clipPath])
 if(mode!=='playing')break
 if(turn)await p.keyboard.down(turn)
 await frames(2)
 if(turn)await p.keyboard.up(turn)
 await p.keyboard.press('q')
}
console.log(await state())}
assert.equal((await state())[1],"全关制霸")
}finally{await browser.close()}
