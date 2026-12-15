(()=>{
 const nav=document.querySelector('.top nav')
 if(nav){
  const pill=document.createElement('span');pill.className='nav-pill';nav.prepend(pill)
  const links=[...nav.querySelectorAll('a')],active=links.find(a=>a.classList.contains('on'))||links[0]
  let slide
  function move(a,animate=true){
   if(!a)return
   const r=a.getBoundingClientRect(),n=nav.getBoundingClientRect()
   const target='translate('+(r.left-n.left-nav.clientLeft+nav.scrollLeft)+'px,'+(r.top-n.top-nav.clientTop)+'px)'
   const from=getComputedStyle(pill).transform,oldWidth=getComputedStyle(pill).width
   slide?.cancel()
   pill.style.transform=target;pill.style.width=r.width+'px';pill.style.height=r.height+'px'
   if(animate&&!reduced&&from!=='none'){
    slide=pill.animate([{transform:from,width:oldWidth},{transform:target,width:r.width+'px'}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'})
   }
  }

  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches
  function align(){
   move(active,false)
   if(nav.scrollWidth>nav.clientWidth)
    nav.scrollLeft=active.offsetLeft+(active.offsetWidth-nav.clientWidth)/2
  }
  align()
  // Same-origin navigation keeps the previous page in the referrer.
  const path=url=>new URL(url).pathname.replace(/index\.html$/, '')
  const previous=document.referrer && links.find(a=>path(a.href)===path(document.referrer)
    && new URL(a.href).origin===new URL(document.referrer).origin)
  let arriving=false
  if(previous && previous!==active && !reduced){
   move(previous,false)
   move(active)
   arriving=true
   slide.onfinish=slide.oncancel=()=>{arriving=false}
  }
  let layout=''
  const observer=new ResizeObserver(()=>{
   const next=[nav.clientWidth,...links.map(a=>a.offsetWidth)].join(',')
   if(layout && next!==layout)align()
   layout=next
  })
  observer.observe(nav)
  links.forEach(a=>{
   observer.observe(a)
   a.addEventListener('pointerenter',()=>{if(!arriving || a!==active)move(a)})
   a.addEventListener('focus',()=>move(a))
  })
  nav.addEventListener('pointerleave',()=>{if(!arriving)move(active)})
  nav.addEventListener('focusout',()=>requestAnimationFrame(()=>{
   if(!nav.contains(document.activeElement))move(active)
  }))
  window.addEventListener('pageshow',e=>{if(e.persisted)align()})
 }
})()
