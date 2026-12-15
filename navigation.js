(()=>{
 const nav=document.querySelector('#kim-header nav')
 if(!nav)return
 const links=[...nav.querySelectorAll('a')]
 const active=nav.querySelector('[aria-current="page"]') || links[0]
 if(!active)return
 const pill=document.createElement('span')
 pill.className='nav-pill'
 pill.setAttribute('aria-hidden','true')
 pill.style.backdropFilter='none'
 pill.style.willChange='transform'
 nav.prepend(pill)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let target,slide,pending

 function move(link,instant=false){
  if(!instant && (target===link || pending))return
  const r=link.getBoundingClientRect(),n=nav.getBoundingClientRect()
  const x=r.left-n.left-nav.clientLeft+nav.scrollLeft
  const y=r.top-n.top-nav.clientTop
  const transform='translate3d('+x+'px,'+y+'px,0)'
  const width=r.width+'px'
  // Retarget from the visible position, even during rapid pointer movement.
  const current=pill.getBoundingClientRect()
  const fromX=current.left-n.left-nav.clientLeft+nav.scrollLeft
  const fromY=current.top-n.top-nav.clientTop
  slide?.cancel()
  slide=null
  target=link
  Object.assign(pill.style,{transform,width,height:r.height+'px'})
  if(instant || reduced.matches || !pill.animate)return
  slide=pill.animate([
   {transform:'translate3d('+fromX+'px,'+fromY+'px,0)',width:current.width+'px'},
   {transform,width}
  ],{duration:260,easing:'cubic-bezier(.25,.65,.3,1)'})
 }

 function align(){
  move(pending||active,true)
  if(nav.scrollWidth>nav.clientWidth)
   nav.scrollLeft=target.offsetLeft+(target.offsetWidth-nav.clientWidth)/2
 }
 align()
 const observer=new ResizeObserver(()=>{
  if(!pending)move(target,true)
 })
 observer.observe(nav)
 links.forEach(link=>{
  observer.observe(link)
  link.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='touch')move(link)
  })
  link.addEventListener('focus',()=>move(link))
  link.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||link.target||link.hasAttribute('download'))return
   if(pending){e.preventDefault();return}
   move(link)
   // Only finish the remaining movement. A settled hover navigates immediately.
   if(!slide || slide.playState==='finished' || reduced.matches)return
   e.preventDefault()
   pending=link
   const go=()=>{
    if(pending!==link)return
    pending=null
    location.assign(link.href)
   }
   slide.finished.then(go,go)
  })
 })
 nav.addEventListener('pointerleave',()=>move(active))
 nav.addEventListener('focusout',()=>requestAnimationFrame(()=>{
  if(!nav.contains(document.activeElement))move(active)
 }))
 window.addEventListener('pageshow',e=>{
  if(e.persisted){pending=null;align()}
 })
})()
