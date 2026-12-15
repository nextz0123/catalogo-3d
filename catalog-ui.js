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
 const {showcase,allows,root,names}=window.kimAccount
 const kind=location.pathname.split('/').filter(Boolean).pop()
 const filter=document.createElement('select')
 filter.className='pack-filter';filter.ariaLabel='Filtrar por acesso'
 filter.add(new Option('Todos os itens',''))
 filter.add(new Option('Disponíveis para mim','mine'))
 filter.add(new Option('Gratuitos','free'))
 for(const [key,name] of Object.entries({...names,full:'Acervo completo'})){
  if(Object.keys(showcase).some(id=>id.startsWith(kind+'-')&&showcase[id].pack===key))filter.add(new Option(name,key))
 }
 filter.value=new URLSearchParams(location.search).get('pack')||''
 const host=document.querySelector('#family')||document.querySelector('#q')
 host?.after(filter)
 filter.onchange=update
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
 function update(){
  grid.replaceChildren()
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
  if(!grid.children.length){const p=document.createElement('p');p.className='empty-cards';p.textContent='Nenhum resultado. Ajuste a busca ou os filtros.';grid.append(p)}
 }
 let scheduled=false
 new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;update()})}}).observe(source,{childList:true})
 update()
 const stamp=document.createElement('div');stamp.className='catalog-heading'
 const title=document.createElement('h1');title.textContent=document.body.classList.contains('weapons')?'Armas 3D':document.body.classList.contains('vfx')?'Efeitos visuais':'Modelos 3D'
 const subtitle=document.createElement('p');subtitle.textContent=document.body.classList.contains('weapons')?'Kunais, espadas, lanças e shurikens do arquivo salvo. Abra um card para inspecionar o modelo.':'Explore a coleção e abra um card para visualizar em 3D.'
 subtitle.textContent='Itens com cadeado têm prévia. Filtre por pack ou veja os itens disponíveis para você.';stamp.append(title,subtitle)
 if(!document.body.classList.contains('vfx'))main.prepend(stamp)
})()
