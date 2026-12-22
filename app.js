const $=s=>document.querySelector(s)
const menu=$('#menu'),nav=$('#nav')
const ja=document.documentElement.lang==='ja'
{
 const link=$('.outline').cloneNode(true)
 link.className='mobileContact'
 nav.append(link)
}
function expand(on){
 menu.setAttribute('aria-expanded',on)
 nav.classList.toggle('open',on)
}
menu.onclick=()=>{
 const open=!nav.classList.contains('open')
 expand(open)
 if(open)nav.querySelector('a').focus({preventScroll:true})
}
nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget)&&e.relatedTarget!==menu)expand(false)})
matchMedia('(max-width:900px)').addEventListener('change',()=>expand(false))
document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){expand(false);menu.focus()}})
function syncLanguageLinks(){
 document.querySelectorAll('.langs a').forEach(a=>{a.hash=location.hash})
}
syncLanguageLinks()
addEventListener('hashchange',syncLanguageLinks)
$('.copyMail').onclick=async()=>{
 const a=$('.mail a')
 try{
  await navigator.clipboard.writeText(a.textContent.trim())
  $('[role=status]').textContent=ja?'メールアドレスをコピーしました。':'Email address copied.'
 }catch{
  const r=document.createRange();r.selectNodeContents(a)
  const s=getSelection();s.removeAllRanges();s.addRange(r)
  $('[role=status]').textContent=ja?'選択したアドレスをコピーしてください。':'Copy the selected address.'
 }
}
const canvas=$('canvas'),ctx=canvas.getContext('2d'),motion=$('.motion')
const {sin,cos,PI}=Math
const tau=PI*2
const stopLabel=motion.ariaLabel
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let playing=!reduce.matches,visible=true,raf,last=0,clock=0
let seed=53
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
const stars=Array.from({length:780},()=>[random()*800,random()*800,random()**3])
function center(t){
 const x=cos(t)+2*cos(2*t),y=sin(t)-2*sin(2*t),z=-sin(3*t)
 return [(x*.91+y*.42)*86,(-y*.91+x*.42)*86,z*100]
}
const N=420
const curve=Array.from({length:N},(_,i)=>{
 const t=i*tau/N,[x,y,z]=center(t),[a,b,c]=center(t+.0001)
 const dx=a-x,dy=b-y,dz=c-z,l=Math.hypot(dx,dy),m=Math.hypot(l,dz)
 return {t,x,y,z,nx:dy/l,ny:-dx/l,bx:dx*dz/l/m,by:dy*dz/l/m,bz:-l/m}
})
function draw(time){
 const scale=canvas.width/800
 ctx.setTransform(scale,0,0,scale,0,0)
 ctx.clearRect(0,0,800,800)
 ctx.globalCompositeOperation='lighter'
 ctx.fillStyle='#96ccff'
 for(let [x,y,a] of stars){
  ctx.globalAlpha=a*Math.max(0,1-Math.hypot(x-400,y-400)/392)*.9
  ctx.fillRect(x,y,1.25,1.25)
 }
 ctx.save();ctx.translate(385,424);ctx.rotate(-.1+.055*sin(time*.32))
 const points=curve.map(v=>{
  let {t,x,y,z,nx,ny,bx,by,bz}=v
  const ang=t*3+.46*sin(2*t+time*.48)+time*.16
  const r=63+14*sin(4*t+time*.42)+7*cos(7*t-time*.32)
  const ca=cos(ang),sa=sin(ang)
  return [x+8*sin(3*t+.4*time),y+7*cos(t*4+time*.46),z,r*(ca*nx+sa*bx),r*(ca*ny+sa*by),r*(sa*bz),r*.57*(-sa*nx+ca*bx),r*.57*(-sa*ny+ca*by),-r*.57*ca*bz]
 })
 const grad=ctx.createLinearGradient(-205,-245,208,207)
 grad.addColorStop(0,'#2c77ff');grad.addColorStop(.32,'#249aff');grad.addColorStop(.51,'#42cdee');grad.addColorStop(.72,'#4062ff');grad.addColorStop(1,'#9c55ff')
 ctx.strokeStyle=ctx.fillStyle=grad
 for(let j=0;j<136;j++){
  const a=j*tau/136,s=sin(a),c=cos(a)
  ctx.beginPath()
  for(let i=0;i<N;i++){
   const p=points[i]
   const x=p[0]+c*p[3]+s*p[6],y=p[1]+c*p[4]+s*p[7],z=p[2]+c*p[5]+s*p[8]
   ctx.lineTo(x,y)
   if((i%4===0)&&(j%2===0)){
    ctx.globalAlpha=.48+z*.002
    const w=1.5+z*.003
    ctx.fillRect(x-w/2,y-w/2,w,w)
   }
  }
  ctx.closePath()
  ctx.globalAlpha=j%10===0?.48:.22
  ctx.lineWidth=j%10===0?1:.65
  ctx.stroke()
 }
 for(let i=0;i<12;i++){
  const p=points[Math.floor((time*11+i*35)%N)]
  const c=cos(i*13),s=sin(i*13)
  const x=p[0]+c*p[3]+s*p[6],y=p[1]+c*p[4]+s*p[7]
  const flare=ctx.createRadialGradient(x,y,0,x,y,27)
  flare.addColorStop(0,'#ceecff')
  flare.addColorStop(.075,'#8ed7ff')
  flare.addColorStop(.24,'#2588ff66')
  flare.addColorStop(1,'#227aff00')
  ctx.globalAlpha=.62+.25*sin(i+time)
  ctx.fillStyle=flare
  ctx.fillRect(x-27,y-27,54,54)
 }
 ctx.restore();ctx.globalAlpha=1
}
function frame(now){
 if(now-last>46){
  clock+=Math.min(80,now-last)*.001
  draw(clock);last=now
 }
 raf=requestAnimationFrame(frame)
}
function sync(){
 cancelAnimationFrame(raf)
 motion.classList.toggle('paused',!playing)
 motion.ariaLabel=playing?stopLabel:motion.dataset.start
 if(visible&&playing&&!document.hidden)raf=requestAnimationFrame(frame)
}
function size(){
 const w=Math.min(1600,Math.round(canvas.clientWidth*devicePixelRatio))
 if(canvas.width!==w)canvas.height=canvas.width=w
 draw(clock)
}
motion.onclick=()=>{playing=!playing;sync()}
reduce.onchange=()=>{playing=!reduce.matches;sync()}
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
new ResizeObserver(size).observe(canvas)
size();sync()
