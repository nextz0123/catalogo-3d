(()=>{
 if(!document.body.classList.contains('vfx'))return
 const grid=document.querySelector('.catalog-grid')
 if(!grid)return
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),states=new Map()
 const saveData=!!navigator.connection?.saveData
 const dialog=document.querySelector('.model-dialog')
 function sync(state){
  const play=state.hovered&&state.visible&&!document.hidden&&!dialog?.open&&!reduced.matches&&!saveData
  state.play=play
  if(play){
   if(!state.motion.hasAttribute('src'))state.motion.src='previews/'+state.id+'.webp'
   if(state.motion.complete&&state.motion.naturalWidth)state.frame.classList.add('is-playing')
  }else{
   state.frame.classList.remove('is-playing')
   state.motion.removeAttribute('src')
  }
 }
 const observe=new IntersectionObserver(entries=>{
  for(const entry of entries){const state=states.get(entry.target);if(state){state.visible=entry.isIntersecting;sync(state)}}
 },{threshold:.05})
 function install(){
  observe.disconnect()
  for(const state of states.values()){state.motion.removeAttribute('src');state.frame.classList.remove('is-playing')}
  states.clear()
  for(const card of grid.querySelectorAll('.catalog-card[data-vfx-id]')){
   const id=card.dataset.vfxId;if(!/^\d+$/.test(id))continue
   const old=card.querySelector('img,.icon');if(!old)continue
   const frame=document.createElement('div');frame.className='vfx-card-preview';frame.setAttribute('aria-hidden','true')
   const poster=document.createElement('img');poster.alt='';poster.loading='lazy';poster.decoding='async';poster.src='previews/'+id+'-poster.webp'
   const motion=document.createElement('img');motion.alt='';motion.className='vfx-card-motion';motion.decoding='async'
   const badge=document.createElement('span');badge.className='vfx-preview-badge';badge.textContent='Prévia 3D'
   const state={id,frame,motion,visible:false,hovered:false,play:false}
   card.addEventListener('pointerenter',e=>{state.hovered=e.pointerType!=='touch';sync(state)})
   card.addEventListener('pointerleave',()=>{state.hovered=false;sync(state)})
   motion.onload=()=>{if(state.play)frame.classList.add('is-playing')}
   motion.onerror=()=>{frame.classList.remove('is-playing')}
   poster.onerror=()=>{if(old.tagName==='IMG')poster.src=old.src;poster.onerror=null}
   frame.append(poster,motion,badge);old.replaceWith(frame)
   states.set(card,state);observe.observe(card)
  }
 }
 new MutationObserver(install).observe(grid,{childList:true})
 const refresh=()=>{for(const state of states.values())sync(state)}
 document.addEventListener('visibilitychange',refresh)
 reduced.addEventListener('change',refresh)
 if(dialog)new MutationObserver(refresh).observe(dialog,{attributes:true,attributeFilter:['open']})
 const note=document.createElement('p');note.className='vfx-preview-help';note.textContent='Passe o mouse sobre um card para animar a prévia. Ao sair, ela volta à imagem estática. Clique para abrir o visualizador 3D.'
 grid.before(note)
 install()
})()
