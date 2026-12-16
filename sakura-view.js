import {attachEffect} from './sakura-motion.js'
export function setupSakura(grid, filter, search, kind, root, refresh) {
 if(kind!=='bonecos'&&kind!=='vfx')return ()=>{}
 const base=new URL('sakura/',root)
 const controls=document.createElement('div')
 controls.className='sakura-more'
 grid.after(controls)
 let items=[],limit=30
 const dialog=document.createElement('dialog')
 dialog.className='model-dialog sakura-dialog'
 document.body.append(dialog)
 function add(parent,tag,text){
  const node=document.createElement(tag)
  if(text)node.textContent=text
  parent.append(node)
  return node
 }
 function image(parent,item){
  const img=add(parent,'img')
  img.src=new URL(item.id+'.webp',base)
  img.alt='Prévia aproximada de '+item.title
  return img
 }
 async function open(item){
  dialog.replaceChildren()
  const close=add(dialog,'button','Fechar ×')
  close.onclick=()=>dialog.close()
  const heading=add(dialog,'h2',item.title)
  heading.id='sakura-title'
  dialog.setAttribute('aria-labelledby',heading.id)
  add(dialog,'p',item.path.join(' / '))
  const stage=add(dialog,'div')
  stage.className='sakura-stage'
  image(stage,item)
  const controller=new AbortController()
  let orbit
  dialog.onclose=()=>{controller.abort();orbit?.dispose()}
  if(item.orbit){
   const help=add(dialog,'p','Arraste para girar · Roda ou pinça para aproximar')
   help.className='sakura-help'
   const reset=add(dialog,'button','Redefinir vista')
   reset.className='sakura-reset'
   reset.hidden=true
   reset.onclick=()=>orbit?.reset()
   import('./sakura-orbit.js').then(module=>module.showOrbit(stage,new URL(item.id+'.json',base),controller.signal)).then(result=>{
    if(controller.signal.aborted){result?.dispose();return}
    orbit=result;reset.hidden=false
   }).catch(()=>{if(!controller.signal.aborted)help.textContent='Prévia estática disponível. Não foi possível abrir o 3D neste navegador.'})
  }
  add(dialog,'small','Prévia aproximada. A aparência no Roblox Studio depende das malhas, texturas e efeitos do arquivo.')
  const download=add(dialog,'a','Baixar modelo Roblox ↓')
  download.href=new URL(item.id+'.zip',base)
  download.download='Sakura-'+item.id+'.zip'
  dialog.showModal()
 }
 const norm=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function reset(){limit=30}
 filter.addEventListener('change',reset)
 search?.addEventListener('input',reset)
 fetch(new URL('index.json?v=2',base)).then(response=>{
  if(!response.ok)throw Error('Falha ao carregar Sakura')
  return response.json()
 }).then(rows=>{
  items=rows.filter(item=>kind==='vfx'?item.fx>0:item.parts>0)
  refresh()
 }).catch(error=>console.warn(error))
 return function appendSakura(){
  controls.replaceChildren()
  const query=norm(search?.value.trim()||'')
  if(!['','mine','free','new'].includes(filter.value))return
  const hits=items.filter(item=>norm('Sakura Stand '+item.path.join(' ')).includes(query))
  const featured=!query&&!filter.value
  const shown=featured?6:limit
  for(const item of hits.slice(0,shown)){
   const card=add(grid,'button')
   card.type='button'
   card.className='catalog-card sakura-card'
   card.dataset.sakura=item.id
   const img=image(card,item)
   img.loading='lazy'
   if(kind==='vfx')attachEffect(card,item)
   const badge=add(card,'span','NEW')
   badge.className='sakura-badge'
   add(card,'b',item.title)
   const source=add(card,'span','Sakura Stand · '+(kind==='vfx'?item.fx+' efeitos':item.parts+' peças'))
   source.className='sakura-source'
   const action=add(card,'div','Ver prévia ↗')
   action.className='card-open'
   card.onclick=()=>open(item)
  }
  if(hits.length>shown){
   const more=add(controls,'button',featured?'Ver todos os novos de Sakura Stand':'Mostrar mais de Sakura Stand')
   more.onclick=()=>{
    if(featured)filter.value='new'
    else limit+=30
    refresh()
   }
  }
 }
}

