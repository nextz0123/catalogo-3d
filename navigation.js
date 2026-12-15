(()=>{
 const nav=document.querySelector('#kim-header nav')
 if(!nav)return
 const active=nav.querySelector('[aria-current="page"]')
 if(!active)return
 const pill=document.createElement('span')
 pill.className='nav-pill'
 pill.setAttribute('aria-hidden','true')
 nav.prepend(pill)
 let target=active

 function show(link){
  target=link
  const r=link.getBoundingClientRect(),box=nav.getBoundingClientRect()
  const x=r.left-box.left-nav.clientLeft+nav.scrollLeft
  const y=r.top-box.top-nav.clientTop
  pill.style.transform='translate3d('+x+'px,'+y+'px,0)'
  pill.style.width=r.width+'px'
  pill.style.height=r.height+'px'
 }
 show(active)
 const observer=new ResizeObserver(()=>show(target))
 observer.observe(nav)
 nav.querySelectorAll('a').forEach(link=>{
  observer.observe(link)
  link.addEventListener('pointerenter',()=>show(link))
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
