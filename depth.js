(()=>{
 const root=document.documentElement
 const cards='.tiles a,.browse .grid a,.catalog-grid .catalog-card,.items .catalog-card,.kcard,.packCard,.reference-card,.vault-collections a,.skill-grid article'
 const toggle=document.createElement('button')
 toggle.type='button'
 toggle.className='depth-toggle'
 toggle.textContent='Efeitos 3D'
 const footer=document.querySelector('.site-footer') || document.querySelector('#interfaces')
 footer?.append(toggle)
 let current,frame,px,py
 function reset(){
  cancelAnimationFrame(frame)
  frame=0
  if(!current)return
  current.classList.remove('tilting')
  for(const key of ['--pitch','--yaw','--spot-x','--spot-y'])current.style.removeProperty(key)
  current=null
 }
 function enable(on){
  reset()
  root.classList.toggle('depth',on)
  toggle.setAttribute('aria-pressed',String(on))
 }
 function restore(){
  let choice
  try{choice=localStorage.getItem('kim-depth')}catch{}
  enable(choice!=='off')
 }
 toggle.addEventListener('click',()=>{
  const on=!root.classList.contains('depth')
  enable(on)
  try{localStorage.setItem('kim-depth',on?'on':'off')}catch{}
 })
 restore()
 window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
 function draw(){
  frame=0
  if(!current)return
  const r=current.getBoundingClientRect()
  if(!r.width||!r.height)return reset()
  const fraction=v=>Math.min(1,Math.max(0,v))
  const x=fraction((px-r.left)/r.width),y=fraction((py-r.top)/r.height)
  const style=current.style
  style.setProperty('--pitch',(0.5-y)*Math.min(10,2600/r.height)+'deg')
  style.setProperty('--yaw',(x-0.5)*Math.min(12,3000/r.width)+'deg')
  style.setProperty('--spot-x',x*100+'%')
  style.setProperty('--spot-y',y*100+'%')
  current.classList.add('tilting')
 }
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!root.classList.contains('depth'))return
  const card=e.target.closest(cards)
  if(current!==card){reset();current=card}
  if(!card)return
  px=e.clientX;py=e.clientY
  if(!frame)frame=requestAnimationFrame(draw)
 },{passive:true})
 document.addEventListener('pointerout',e=>{
  if(current&&!current.contains(e.relatedTarget))reset()
 })
 document.addEventListener('pointercancel',reset)
 document.addEventListener('click',reset,true)
 window.addEventListener('blur',reset)
 window.addEventListener('scroll',reset,{passive:true})
})()

