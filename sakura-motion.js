export function attachEffect(card,item){
 const effects=item.particles
 if(!effects?.length)return
 const canvas=document.createElement('canvas')
 canvas.width=480;canvas.height=300;canvas.className='sakura-motion'
 canvas.setAttribute('aria-hidden','true')
 card.append(canvas)
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let frame,started
 function paint(now){
  if(!canvas.isConnected||reduced.matches){stop();return}
  const elapsed=(now-started)/1000
  ctx.clearRect(0,0,480,300)
  ctx.globalCompositeOperation='lighter'
  for(const [index,[kind,color,rate,lifetime]] of effects.entries()){
   const rgb=color.join(',')
   const count=Math.max(4,Math.min(18,Math.round(rate/4)))
   if(kind==='Beam'||kind==='Trail'){
    const y=145+Math.sin(elapsed*3+index)*24
    for(let i=0;i<3;i++){
     ctx.strokeStyle='rgba('+rgb+','+(.32-i*.09)+')'
     ctx.lineWidth=2+i*4
     ctx.beginPath();ctx.moveTo(70,y);ctx.quadraticCurveTo(240,55+Math.sin(elapsed*4)*100,410,y+35);ctx.stroke()
    }
    continue
   }
   for(let i=0;i<count;i++){
    const phase=(elapsed/lifetime+i/count+index*.17)%1
    const a=i*2.399+index*.86+elapsed*.45
    const distance=22+phase*(75+i%5*7)
    const x=240+Math.cos(a)*distance*1.22
    const y=150+Math.sin(a)*distance*.64-phase*30
    const radius=5+(1-phase)*9
    const glow=ctx.createRadialGradient(x,y,0,x,y,radius)
    glow.addColorStop(0,'rgba('+rgb+','+(.76*(1-phase))+')')
    glow.addColorStop(1,'rgba('+rgb+',0)')
    ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
   }
  }
  frame=requestAnimationFrame(paint)
 }
 function start(){
  if(frame||reduced.matches)return
  canvas.classList.add('playing');started=performance.now()
  frame=requestAnimationFrame(paint)
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;canvas.classList.remove('playing')
 }
 card.addEventListener('pointerenter',start)
 card.addEventListener('pointerleave',stop)
 card.addEventListener('focus',start)
 card.addEventListener('blur',stop)
}
