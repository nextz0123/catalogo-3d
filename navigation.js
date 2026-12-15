(()=>{
 const nav=document.querySelector('.top nav')
 if(nav){
  const pill=document.createElement('span');pill.className='nav-pill';pill.setAttribute('aria-hidden','true');nav.prepend(pill)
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

  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let navigating=false,width=nav.clientWidth
  move(active,false)
  links.forEach((a,i)=>{
   a.addEventListener('pointerenter',()=>{if(!navigating)move(a)})
   a.addEventListener('focus',()=>{if(!navigating)move(a)})
   a.addEventListener('click',e=>{
    if(e.defaultPrevented||a.target||a.hasAttribute("download")||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
    e.preventDefault();if(navigating)return
    navigating=true;move(a)
    nav.classList.add('glass-travel')
    setTimeout(()=>location.assign(a.href),reduced?0:510)
   })
  })
  nav.addEventListener('pointermove',e=>{
   const r=nav.getBoundingClientRect();nav.style.setProperty('--light-x',(e.clientX-r.left)+'px')
  })
  nav.addEventListener('pointerleave',()=>{if(!navigating)move(active)})
  nav.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!navigating&&!nav.contains(document.activeElement))move(active)}))
  window.addEventListener('pageshow',e=>{
   if(e.persisted){navigating=false;nav.classList.remove('glass-travel');move(active,false)}
  })
  new ResizeObserver(()=>{if(nav.clientWidth!==width){width=nav.clientWidth;move(active,false)}}).observe(nav)

 }
})()
