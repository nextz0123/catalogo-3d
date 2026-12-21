// Ascendia shares the catalog toolbar, card grid and page routing.
window.setupAscendia = function ({grid,filter,search,kind,root,refresh}) {
 const base = new URL('ascendia/',root)
 const params = new URLSearchParams(window.ascQuery||location.search)
 const url = path => new URL(path,base).href
 const node = (tag,text='',cls='') => Object.assign(document.createElement(tag),{textContent:text,className:cls})
 const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
 const category = node('select','','asc-category')
 category.ariaLabel='Categoria do Ascendia Online'
 category.add(new Option('Ascendia · Todas as categorias',''))
 filter?.after(category)
 const more=node('div','','asc-more')
 grid?.after(more)
 const dialog=node('dialog','','asc-dialog')
 document.body.append(dialog)
 const badge=()=>node('span','NOVO','asc-new')
 let items=[],limit=24,previous='',openController
 const names={bonecos:'Modelos',roupas:'Roupas',armas:'Armas',vfx:'VFX'}
 const links=node('div','','asc-links')
 links.append(node('strong','Ascendia Online'),badge())
 for(const [key,name] of Object.entries(names)){
  const a=node('a',name);a.href=new URL(key+'/?pack=ascendia',root)
  if(key===kind)a.setAttribute('aria-current','page')
  links.append(a)
 }

 const preview=(item,index=0,large=false)=>{
  if(item.model && !index){
   const img=node('img');img.src=url('thumb/'+item.id+'.webp');img.alt=item.n;img.loading='lazy';return img
  }
  const pic=item.pics?.[index]
  if(!pic)return node('span','Prévia no Studio','asc-empty')
  const [id,n,rate]=pic
  if(n<=1){
   const img=node('img');img.src=url('img/'+id+'.webp');img.alt=item.n;img.loading='lazy';return img
  }
  const frame=node('div','','asc-frame')
  frame.style.backgroundImage='url("'+url('img/'+id+'.webp')+'")'
  frame.style.backgroundSize=n*100+'%'
  const keys=Array.from({length:n*n},(_,i)=>({backgroundPosition:(i%n)*100/(n-1)+'% '+Math.floor(i/n)*100/(n-1)+'%',easing:'steps(1,end)'}))
  keys.push(keys[0])
  if(large||!matchMedia('(prefers-reduced-motion: reduce)').matches)
   frame.animate(keys,{iterations:Infinity,duration:n*n*1000/rate})
  return frame
 }
 function open(item){
  openController?.abort()
  const controller=openController=new AbortController()
  const close=node('button','Fechar ×','asc-close')
  close.onclick=()=>dialog.close()
  const title=node('h2',item.n);title.id='asc-title'
  const stage=node('div','','asc-stage'),tools=node('div','','asc-tools')
  const note=node('p','Ascendia Online · '+item.c)
  const download=node('a','Baixar ZIP grátis ↓','asc-download')
  download.href=url('zip/'+item.id+'.zip');download.download='Ascendia-'+item.id+'.zip'
  const hint=node('small',item.count+' arquivo'+(item.count===1?'':'s')+' .rbxmx · Roblox Studio')
  stage.append(preview(item,0,true))
  dialog.classList.remove('is-wide')
  dialog.replaceChildren(close,badge(),title,note,stage,tools,hint,download)
  dialog.setAttribute('aria-labelledby',title.id)
  dialog.onclose=()=>{controller.abort();dialog.replaceChildren()}
  const expand=node('button','Ampliar'),bg=node('button','Fundo claro'),share=node('button','Copiar link')
  expand.onclick=()=>{expand.textContent=dialog.classList.toggle('is-wide')?'Reduzir':'Ampliar'}
  bg.onclick=()=>{bg.textContent=stage.classList.toggle('is-light')?'Fundo escuro':'Fundo claro'}
  share.onclick=async()=>{
   const address=new URL(kind+'/?pack=ascendia&asc='+item.id,root).href
   try{await navigator.clipboard.writeText(address);share.textContent='Link copiado'}catch{prompt('Copie o link',address)}
  }
  dialog.showModal()
  if(item.model){
   tools.textContent='Carregando modelo 3D…'
   import(url('orbit.js')).then(m=>m.show(stage,item.id,controller.signal)).then(controls=>{
    if(!controls||controller.signal.aborted)return
    const reset=node('button','Centralizar'),spin=node('button','Giro automático')
    reset.onclick=()=>controls.reset()
    spin.onclick=()=>{controls.autoRotate=!controls.autoRotate;spin.textContent=controls.autoRotate?'Pausar giro':'Giro automático'}
    tools.replaceChildren(node('small','Arraste para girar · Roda ou pinça para zoom'),reset,spin,expand,bg,share)
   }).catch(()=>{if(!controller.signal.aborted)tools.textContent='Prévia estática. Ative o WebGL para girar.'})
  }else if(item.pics){
   let i=0
   function show(){
    stage.replaceChildren(preview(item,i,true))
    tools.replaceChildren(node('small','Textura '+(i+1)+' de '+item.pics.length+' · Efeito completo no Studio'))
    if(item.pics.length>1){
     const next=node('button','Próxima textura')
     next.onclick=()=>{i=(i+1)%item.pics.length;show()};tools.append(next)
    }
    tools.append(expand,bg,share)
    const anim=stage.firstChild.getAnimations()[0]
    if(anim){
     const pause=node('button','Pausar')
     pause.onclick=()=>{if(anim.playState==='paused'){anim.play();pause.textContent='Pausar'}else{anim.pause();pause.textContent='Animar'}}
     tools.append(pause)
    }
   }
   show()
  }else tools.textContent='Abra o arquivo .rbxmx no Roblox Studio para inspecionar este recurso.'
 }
 function card(item){
  const b=node('button','','catalog-card asc-card')
  b.dataset.ascendia=item.id
  b.append(preview(item),badge(),node('b',item.n),node('small','Ascendia Online · '+item.c),
   node('div',item.model?'Grátis · Abrir em 3D ↗':'Grátis · Ver detalhes ↗','card-open'))
  b.onclick=()=>open(item)
  return b
 }
 function render(){
  more.replaceChildren()
  const exclusive=filter.value==='ascendia'
  if(exclusive)grid.append(links)
  links.hidden=!exclusive
  for(const field of filter.parentElement.children)if(field!==filter&&field!==category)field.classList.toggle('asc-hide',exclusive)
  if(!exclusive&&category.value)category.value=''
  category.hidden=!['','mine','free','new','ascendia'].includes(filter.value)
  if(category.hidden)category.value=''
  if(category.hidden)return 0
  if(!exclusive&&!category.value&&[...filter.parentElement.querySelectorAll('select,input')].some(s=>s!==filter&&s!==category&&s.id!=='piece'&&(s.type==='checkbox'?s.checked:s.selectedIndex>0)))return 0
  const q=norm(search?.value||'')
  const signature=[q,filter.value,category.value].join('|')
  if(previous!==signature){limit=24;previous=signature}
  const matches=items.filter(x=>(!category.value||x.c===category.value)&&(!q||norm('Ascendia Online '+x.n+' '+x.c+' '+x.id).includes(q)))
  if(!matches.length)return 0
  grid.querySelectorAll('.empty-cards').forEach(e=>e.remove())
  if(!exclusive&&!grid.children.length)grid.replaceChildren()
  const native=exclusive?0:grid.children.length,frag=document.createDocumentFragment()
  for(const x of matches.slice(0,limit))frag.append(card(x))
  if(!exclusive&&(category.value||q||filter.value==='new'))grid.prepend(frag)
  else grid.append(frag)
  const count=document.querySelector('#count')
  if(count)count.textContent=(native+Math.min(matches.length,limit))+' / '+(native+matches.length)
  if(matches.length>limit){
   const b=node('button','Mais do Ascendia Online · '+limit+' / '+matches.length)
   b.onclick=()=>{limit+=36;refresh()};more.append(b)
  }
  return matches.length
 }
 if(!grid)return open
 category.onchange=()=>{if(category.value)filter.value='ascendia';refresh()}
 search?.addEventListener('input',refresh)
 window.kimAscReady=fetch(url('items.json')).then(r=>r.json()).then(data=>{
  items=data.filter(x=>x.k===kind)
  window.kimAscOpen=id=>{const x=items.find(i=>i.id===id);if(x)open(x)}
  for(const c of [...new Set(items.map(x=>x.c))].sort((a,b)=>a.localeCompare(b,'pt-BR')))category.add(new Option(c,c))
  refresh()
  const hit=items.find(x=>x.id===params.get('asc'))
  if(hit)open(hit)
 }).catch(()=>{more.textContent='Não foi possível carregar Ascendia Online. Atualize a página.'})
 return render
}