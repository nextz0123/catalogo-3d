(()=>{
 const nav=document.querySelector('.top nav')
 if(nav){
  const pill=document.createElement('span');pill.className='nav-pill';nav.prepend(pill)
  const links=[...nav.querySelectorAll('a')],active=links.find(a=>a.classList.contains('on'))||links[0]
  let slide
  function move(a,animate=true){
   if(!a)return
   const r=a.getBoundingClientRect(),n=nav.getBoundingClientRect()
   const target='translate('+(r.left-n.left-nav.clientLeft)+'px,'+(r.top-n.top-nav.clientTop)+'px)'
   const from=getComputedStyle(pill).transform,oldWidth=getComputedStyle(pill).width
   slide?.cancel()
   pill.style.transform=target;pill.style.width=r.width+'px';pill.style.height=r.height+'px'
   if(animate&&from!=='none'){
    slide=pill.animate([{transform:from,width:oldWidth},{transform:target,width:r.width+'px'}],{duration:500,easing:'cubic-bezier(.22,1,.36,1)'})
   }
  }

  const reduced=false
  let navigating=false,width=nav.clientWidth
  move(active,false)
  links.forEach((a,i)=>{
   a.addEventListener('pointerenter',()=>{if(!navigating)move(a)})
   a.addEventListener('focus',()=>{if(!navigating)move(a)})
   a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
    e.preventDefault();navigating=true;move(a)
    nav.classList.add('glass-travel')
    setTimeout(()=>location.assign(a.href),reduced?0:510)
   })
  })
  nav.addEventListener('pointermove',e=>{
   const r=nav.getBoundingClientRect();nav.style.setProperty('--light-x',(e.clientX-r.left)+'px')
  })
  nav.addEventListener('pointerleave',()=>{if(!navigating)move(active)})
  nav.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!navigating&&!nav.contains(document.activeElement))move(active)}))
  new ResizeObserver(()=>{if(nav.clientWidth!==width){width=nav.clientWidth;move(active,false)}}).observe(nav)

 }
 const source=document.getElementById('list'),viewer=document.querySelector('main article')
 if(!source||!viewer)return
 document.body.classList.add('card-catalog')
 const grid=document.createElement('div');grid.className='catalog-grid'
 const main=document.querySelector('main');main.append(grid)
 const modal=document.createElement('dialog');modal.className='model-dialog'
 const close=document.createElement('button');close.className='close-viewer';close.textContent='✕ Fechar';close.setAttribute('aria-label','Fechar visualizador')
 const heading=document.createElement('div');heading.className='dialog-top';heading.textContent='Visualizador 3D';heading.append(close)
 modal.append(heading,viewer);document.body.append(modal)
 let previous
 function open(btn){previous=document.activeElement;btn.click();modal.showModal();document.body.style.overflow='hidden';window.dispatchEvent(new Event('resize'));close.focus()}
 function shut(){modal.close();document.body.style.overflow='';previous?.focus()}
 close.onclick=shut
 modal.addEventListener('cancel',e=>{e.preventDefault();shut()})
 modal.addEventListener('click',e=>{if(e.target===modal)shut()})
 function update(){
  grid.replaceChildren()
  const buttons=[...source.children].filter(x=>x.tagName==='BUTTON')
  for(const [i,b] of buttons.entries()){
   const c=document.createElement('button');c.className='catalog-card';c.style.setProperty('--delay',Math.min(i%12,7)*35+'ms')
   if(document.body.classList.contains('vfx'))c.dataset.vfxId=b.dataset.id
   if(document.body.classList.contains('weapons'))c.dataset.weaponId=b.dataset.id
   c.innerHTML=b.innerHTML
   c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'))
   const img=c.querySelector('img');if(img)img.alt=''
   const foot=document.createElement('div');foot.className='card-open';foot.textContent=b.dataset.available==='false'?'Ver detalhes ↗':'Abrir em 3D ↗';c.append(foot)
   c.title='Abrir '+b.textContent.trim();c.onclick=()=>open(b);grid.append(c)
  }
  if(!buttons.length){const p=document.createElement('p');p.className='empty-cards';p.textContent='Nenhum resultado. Ajuste a busca ou os filtros.';grid.append(p)}
 }
 let scheduled=false
 new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;update()})}}).observe(source,{childList:true})
 update()
 const stamp=document.createElement('div');stamp.className='catalog-heading'
 const title=document.createElement('h1');title.textContent=document.body.classList.contains('weapons')?'Armas 3D':document.body.classList.contains('vfx')?'Efeitos visuais':'Modelos 3D'
 const subtitle=document.createElement('p');subtitle.textContent=document.body.classList.contains('weapons')?'Kunais, espadas, lanças e shurikens do arquivo salvo. Abra um card para inspecionar o modelo.':'Explore a coleção e abra um card para visualizar em 3D.'
 stamp.append(title,subtitle)
 if(!document.body.classList.contains('vfx'))main.prepend(stamp)
})()
