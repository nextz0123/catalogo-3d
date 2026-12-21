(()=>{
 const source=document.getElementById('list'),viewer=document.querySelector('main article')
 if(!source||!viewer)return
 document.body.classList.add('card-catalog')
 const classic=document.documentElement.classList.contains('li-classic')
 const grid=document.createElement('div');grid.className='catalog-grid'
 const main=document.querySelector('main');if(classic)main.append(grid)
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
 const {showcase,allows,root,names}=window.kimAccount
 const kind=location.pathname.replace(/index[.]html$/,'').split('/').filter(Boolean).pop()
 const filter=document.createElement('select')
 filter.className='pack-filter';filter.ariaLabel='Filtrar por acesso'
 filter.add(new Option('Todos os itens',''))
 const releases=[["ramen", "Hanabira · Ramen", "3D", 8], ["crimson", "Crimson · Slash", "VFX", 10], ["shinobi", "Shinobi · Personagens", "3D", 10], ["movimentos", "Shinobi · Animações", "3D", 16], ["mapa", "Mini Skies · Cenário", "3D", 36], ["voo", "Mini Skies · Aeronaves", "3D", 105], ["fx-lighting", "Shindo · Lighting", "VFX", 34], ["fx-replicatedstorage", "Shindo · ReplicatedStorage", "VFX", 2312], ["fx-startergui", "Shindo · StarterGui", "VFX", 4], ["fx-starterplayer", "Shindo · StarterPlayer", "VFX", 688], ["fx-workspace", "Shindo · Workspace", "VFX", 164], ["vfx", "Efeitos de cena", "VFX", 587], ["raios", "Texturas de raios", "VFX", 4]].filter(x=>kind==='vfx'&&x[2]==='VFX')
 filter.add(new Option('NEW · Novidades','new'))
 filter.add(new Option('Ascendia Online · NOVO','ascendia'))
 filter.add(new Option('Disponíveis para mim','mine'))
 filter.add(new Option('Gratuitos','free'))
 for(const [key,name] of Object.entries({...names,full:'Acervo completo'})){
  if(Object.keys(showcase).some(id=>id.startsWith(kind+'-')&&showcase[id].pack===key))filter.add(new Option(name,key))
 }
 filter.value=new URLSearchParams(window.ascQuery||location.search).get('pack')||''
 const search=document.querySelector('#q,#find')
 const fields=kind==='vfx'
  ? ['.categories','.filters']
  : ['#piece','#anime','#filter','#category','#origin','label:has(#complete),label:has(#available)']
 if(search){
  const toolbar=document.createElement('div')
  toolbar.className='catalog-search'
  const details=document.createElement('details')
  details.className='catalog-filter'
  const summary=document.createElement('summary')
  summary.textContent='Filtros'
  const options=document.createElement('div')
  options.className='catalog-filter-options'
  for(const selector of fields){
   const element=document.querySelector(selector)
   if(element)options.append(element)
  }
  options.append(filter)
  details.append(summary,options)
  search.before(toolbar)
  toolbar.append(search,details)
  if(filter.value&&filter.value!=='ascendia')details.open=true
  details.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&details.open){details.open=false;summary.focus()}
  })
 }
 filter.onchange=update
 search?.addEventListener('input',()=>{if(filter.value==='new'||kind==='bonecos')update()})
 function locked(id,thumb){
  const item=showcase[id],pack=item.pack,dialog=document.createElement('dialog')
  dialog.className='pack-lock'
  function add(tag,text){const el=document.createElement(tag);el.textContent=text;dialog.append(el);return el}
  add('button','Fechar ×').onclick=()=>dialog.close()
  const img=add('img','')
  img.src=kind==='vfx'?'previews/'+id.split('-')[1]+'.webp':thumb
  img.alt=item.n
  add('h2',item.n)
  add('p',pack==='full'?'Exclusivo do acervo completo. Este item não faz parte dos packs atuais.':'O pack '+names[pack]+' libera o visualizador 3D e os arquivos deste item.')
  if(pack!=='full')add('a','Ver pack '+names[pack]+' ↗').href=new URL('loja/#'+pack,root)
  else add('a','Explorar packs ↗').href=new URL('loja/',root)
  if(!window.kimAccount.signedIn)add('button','Entrar com Discord').onclick=()=>{dialog.close();document.querySelector('#login').click()}
  dialog.onclose=()=>{dialog.remove();history.replaceState(null,'',location.pathname+location.search)}
  document.body.append(dialog);dialog.showModal()
 }
 const renderAscendia=classic&&window.setupAscendia?.({grid,filter,search,kind,root,refresh:update})||(()=>0)
 if(!classic){
  window.kimOpenItem=id=>{
   const target=Array.from(source.children).find(b=>b.tagName==='BUTTON'&&kind+'-'+b.dataset.id===id)
   if(!target)return false
   if(allows(id))open(target)
   else locked(id,target.querySelector('img')?.src)
   return true
  }
  document.dispatchEvent(new Event('kim-catalog-ready'))
  return
 }
 function update(){
  if(!classic)return
  grid.replaceChildren()
  if(filter.value==='ascendia'){
   if(!renderAscendia()){
    grid.append(elEmpty())
    const count=document.querySelector('#count')
    if(count)count.textContent='0'
   }
   return
  }
  function elEmpty(){const p=document.createElement('p');p.className='empty-cards';p.textContent='Nenhum resultado no Ascendia Online.';return p}
  if(kind==='bonecos'&&['','free','mine','new'].includes(filter.value)){
   const query=(search?.value||'').trim().toLowerCase()
   for(const [key,title] of Object.entries(window.kimRamen||{})){
    if(query&&!('ramen '+title+' '+key).toLowerCase().includes(query))continue
    const card=document.createElement('button');card.className='catalog-card';card.dataset.ramen=key
    const label=document.createElement('b');label.textContent=title
    const image=document.createElement('img');image.src=new URL('bonecos/ramen/'+key+'.webp',root);image.alt=''
    const action=document.createElement('div');action.className='card-open';action.textContent='Abrir em 3D ↗'
    const badge=document.createElement('span');badge.className='ramen-new';badge.textContent='NEW'
    card.append(image,badge,label,action);grid.append(card)
   }
  }
  if(filter.value==='new'){
   const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
   for(const [key,title,category,n] of releases){
    if(!norm(title+' '+category+' '+key).includes(norm(search?.value.trim()||'')))continue
    const a=document.createElement('a');a.className='catalog-card';a.href=new URL('packs/'+key+'.zip',root);a.download=''
    const label=document.createElement('span');label.textContent='NEW · '+category+' · '+n+' arquivos'
    const name=document.createElement('b');name.textContent=title
    const action=document.createElement('div');action.className='card-open';action.textContent='Baixar ZIP ↓'
    a.append(label,name,action);grid.append(a)
   }
   const count=document.querySelector('#count')
   if(count)count.textContent=grid.children.length+' packs novos'
   renderAscendia()
   if(!grid.children.length)grid.textContent='Nenhum pack novo com esse nome.'
   return
  }
  const buttons=[...source.children].filter(x=>x.tagName==='BUTTON')
  if(!window.kimAccount.full&&!filter.value&&!document.querySelector('#q,#find')?.value){
   const available=[],paid=[],rest=[]
   for(const btn of buttons){
    const id=kind+'-'+btn.dataset.id
    if(allows(id))available.push(btn)
    else if(showcase[id]?.pack==='full')rest.push(btn)
    else paid.push(btn)
   }
   buttons.length=0
   while(available.length||paid.length){
    if(available.length)buttons.push(available.shift())
    buttons.push(...paid.splice(0,2))
   }
   buttons.push(...rest)
  }
  for(const [i,b] of buttons.entries()){
   const id=kind+'-'+b.dataset.id,item=showcase[id],ok=allows(id)
   if(filter.value&&!(filter.value==='mine'?ok:item?.pack===filter.value))continue
   const c=document.createElement('button');c.className='catalog-card';c.dataset.item=id;c.dataset.id=b.dataset.id;c.style.setProperty('--delay',Math.min(i%12,7)*35+'ms')
   if(document.body.classList.contains('vfx'))c.dataset.vfxId=b.dataset.id
   if(document.body.classList.contains('weapons'))c.dataset.weaponId=b.dataset.id
   c.innerHTML=b.innerHTML
   c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'))
   const img=c.querySelector('img');if(img)img.alt=''
   const foot=document.createElement('div');foot.className='card-open';foot.textContent=b.dataset.available==='false'?'Ver detalhes ↗':'Abrir em 3D ↗';c.append(foot)
   c.title='Abrir '+b.textContent.trim();c.onclick=()=>open(b)
   if(!ok){
    c.classList.add('is-locked')
    const label=item.pack==='full'?'Acervo completo':names[item.pack]
    c.title=item.n+' · '+label
    foot.textContent=label+'  ↗'
    c.setAttribute('aria-label',item.n+' · Bloqueado · '+label)
    c.onclick=()=>locked(id,c.querySelector('img')?.src)
   }else if(item.pack==='free')foot.textContent='Grátis · Abrir em 3D ↗'
   grid.append(c)
  }
  const count=document.querySelector('#count')
  if(count)count.textContent=grid.children.length+' / '+Object.keys(showcase).filter(id=>id.startsWith(kind+'-')).length
  renderAscendia()
  if(!grid.children.length){const p=document.createElement('p');p.className='empty-cards';p.textContent='Nenhum resultado. Ajuste a busca ou os filtros.';grid.append(p)}
 }
 let scheduled=false
 new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;update()})}}).observe(source,{childList:true})
 update()
 document.dispatchEvent(new Event('kim-catalog-ready'))
 const stamp=document.createElement('div');stamp.className='catalog-heading'
 const title=document.createElement('h1');title.textContent=document.body.classList.contains('weapons')?'Armas 3D':document.body.classList.contains('vfx')?'Efeitos visuais':'Modelos 3D'
 const subtitle=document.createElement('p');subtitle.textContent=document.body.classList.contains('weapons')?'Kunais, espadas, lanças e shurikens do arquivo salvo. Abra um card para inspecionar o modelo.':'Explore a coleção e abra um card para visualizar em 3D.'
 subtitle.textContent='Itens com cadeado têm prévia. Filtre por pack ou veja os itens disponíveis para você.';stamp.append(title,subtitle)
 if(!document.body.classList.contains('vfx'))main.prepend(stamp)
 document.querySelector('.ed-wait')?.remove()
})()
