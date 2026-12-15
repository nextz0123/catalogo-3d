(()=>{
 const nav=document.querySelector('#kim-header nav')
 if(!nav)return
 const active=nav.querySelector('[aria-current="page"]')
 if(!active)return
 const pill=document.createElement('span')
 pill.className='nav-pill'
 pill.setAttribute('aria-hidden','true')
 nav.prepend(pill)
 let target=active, direction=0

 function show(link,hover=false){
  const next=hover ? Math.sign(link.offsetLeft-target.offsetLeft) : 0
  const reversing=next*direction<0
  direction=next
  target=link
  const r=link.getBoundingClientRect(),box=nav.getBoundingClientRect()
  const x=r.left-box.left-nav.clientLeft+nav.scrollLeft
  const y=r.top-box.top-nav.clientTop
  // Measure from the moving highlight, not from the last tab's destination.
  // Short hops settle sooner while long sweeps retain the full easing curve.
  const current=pill.getBoundingClientRect()
  const distance=Math.abs(r.left+r.width/2-current.left-current.width/2)
  const span=distance/box.width
  const duration=hover && !reversing ? Math.min(300,Math.max(195,130+span*820)) : 300
  pill.style.setProperty('--travel',duration+'ms')
  pill.style.transform='translate3d('+x+'px,'+y+'px,0)'
  pill.style.width=r.width+'px'
  pill.style.height=r.height+'px'
 }
 show(active)
 const observer=new ResizeObserver(()=>show(target))
 observer.observe(nav)
 nav.querySelectorAll('a').forEach(link=>{
  observer.observe(link)
  link.addEventListener('pointerenter',()=>show(link,true))
  link.addEventListener('focus',()=>{if(target!==link)show(link)})
 })
 nav.addEventListener('pointerleave',()=>show(active))
 nav.addEventListener('focusout',()=>requestAnimationFrame(()=>{
  if(!nav.contains(document.activeElement))show(nav.querySelector('a:hover')||active)
 }))
 window.addEventListener('pageshow',e=>{
  if(e.persisted)show(active)
 })
})()
