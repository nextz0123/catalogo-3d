const scriptRoot=new URL('.',import.meta.url)
const href=p=>new URL(p,scriptRoot).href
const initial=new URL(window.kimArrival||location.href)
const route=initial.pathname.slice(scriptRoot.pathname.length).replace(/(index\.html)?\/?$/,'').replace(/\/$/,'')
const labels={bonecos:'Modelos 3D',armas:'Armas',roupas:'Roupas',vfx:'Efeitos visuais'}
const $=s=>document.querySelector(s)
const make=(tag,cls='',text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text})
function link(text,path,cls=''){return Object.assign(make('a',cls,text),{href:href(path)})}
function button(text,fn,cls=''){return Object.assign(make('button',cls,text),{type:'button',onclick:fn})}
const root=document.documentElement
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let pause=reduced.matches||localStorage.getItem('kim.pause')==='yes'
let saved=new Set(JSON.parse(localStorage.getItem('kim.saved')||'[]'))
let heroControls
const pauseButton=button('',()=>{pause=!pause;localStorage.setItem('kim.pause',pause?'yes':'no');motion()},'li-toggle')
function motion(){
 root.classList.toggle('li-paused',pause)
 pauseButton.textContent=pause?'▷  Animar':'Ⅱ  Pausar'
 pauseButton.setAttribute('aria-pressed',String(pause))
 if(heroControls)heroControls.autoRotate=!pause
 for(const e of document.querySelectorAll('.li-sheet.in-view')){
  if(!pause&&!e.getAnimations().length)e._play?.()
  for(const a of e.getAnimations())pause?a.pause():a.play()
 }
}
motion()
const glow=make('div','li-glow');glow.setAttribute('aria-hidden','true');document.body.prepend(glow)
document.addEventListener('pointermove',e=>{
 if(pause||e.pointerType==='touch')return
 const item=e.target.closest('.li-card,.li-product,.li-hero')
 if(!item)return
 const b=item.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 item.style.setProperty('--x',x*100+'%');item.style.setProperty('--y',y*100+'%')
 item.style.setProperty('--tiltX',(0.5-y)*7+'deg');item.style.setProperty('--tiltY',(x-.5)*8+'deg')
},{passive:true})
root.dataset.page=route||'home'
const header=$('header.top')
if(header)header.id='kim-header'
const icon=d=>{
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','ed-icon');svg.setAttribute('aria-hidden','true')
 svg.innerHTML='<path d="'+d+'"/>'
 return svg
}
const arrow=()=>icon('M5 19 19 5M6 5h13v13')
document.addEventListener('pointermove',e=>{
 if(pause||e.pointerType!=='mouse')return
 glow.style.setProperty('--cursor',30+e.clientX/innerWidth*50+'%')
 const b=e.target.closest('.ed-solid,.li-launch')
 if(b){const r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.07)+'px '+((e.clientY-r.top-r.height/2)*.12)+'px';b.onpointerleave=()=>b.style.translate=''}
},{passive:true})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!$('dialog[open]')&&!e.ctrlKey&&!e.metaKey&&!e.target.matches('input,textarea,select,[contenteditable]')){
 const field=$('.li-query,.li-copy #search input,#findUI,#media input')
 if(field){e.preventDefault();field.focus()}}
})
const nav=$('#kim-header nav')
if(nav&&!nav.querySelector('a[href*="roupas/"]')){
 const wardrobe=link('Roupas','roupas/','tab')
 if(route==='roupas')wardrobe.setAttribute('aria-current','page')
 nav.querySelector('#weapons')?.after(wardrobe)
}
if(nav){
 const tab=link('Vaults','vaults/','tab')
 tab.prepend(icon('M12 2 2 7l10 5 10-5z M2 12l10 5 10-5M2 17l10 5 10-5'))
 if(route==='vaults')tab.setAttribute('aria-current','page')
 nav.append(tab)
}
const extra=make('div','li-extras')
for(const [path,name] of Object.entries({'loja/':'Packs','packs/':'Packs grátis','animacoes/':'Animações','sfx/':'Sons','ui.html':'Interfaces','ai/':'Vault IA','vaults/':'Vaults','comunidade/':'Comunidade'}))extra.append(link(name,path))
const footer=$('.site-footer')||$('footer')
if(footer)footer.before(extra);else document.body.append(extra)
const directory=make('dialog','li-directory')
const closeMenu=button('Fechar ×',()=>directory.close(),'li-toggle')
directory.append(closeMenu,make('h2','','Explorar a biblioteca'))
directory.setAttribute('aria-label','Explorar a biblioteca')
const sections=[
 ['Acervo',{'':'Início','bonecos/':'Modelos 3D','armas/':'Armas','roupas/':'Roupas','vfx/':'Efeitos visuais'}],
 ['Mídia e interface',{'animacoes/':'Animações','sfx/':'Efeitos sonoros','ui.html':'Interfaces','packs/':'Packs gratuitos'}],
 ['Mais do Kim',{'loja/':'Loja de packs','comunidade/':'Comunidade','vaults/':'Vaults','ai/':'Vault para IAs','https://nextz0123.github.io/kim-roblox-gratis/':'Assets Roblox ↗'}]]
const cols=make('div','li-cols')
for(const [title,entries] of sections){
 const col=make('div')
 col.append(make('strong','',title))
 for(const [path,name] of Object.entries(entries))col.append(link(name,path))
 cols.append(col)
}
directory.append(cols)
const launch=button('☰',()=>directory.showModal(),'li-launch')
launch.replaceChildren(icon('M3 8h18M3 16h18'))
launch.setAttribute('aria-haspopup','dialog')
launch.ariaLabel='Todas as seções';launch.title='Todas as seções'
directory.onclick=e=>{if(e.target===directory&&e.clientX<directory.getBoundingClientRect().left)directory.close()}
document.body.append(directory)
const account=$('#kim-header .account-tools')
if(account)account.prepend(launch)
else{launch.classList.add('li-fixed');document.body.append(launch)}
if($('#login')&&!$('#login').hasAttribute('aria-label'))$('#login').setAttribute('aria-label','Entrar com Discord')
if($('#media')){
 const media=$('#media'),filter=media.querySelector('select')
 const picker=make('div','li-media')
 media.querySelector('.tools').after(picker)
 const sync=()=>{for(const b of picker.children)b.setAttribute('aria-pressed',String(filter.value===b.dataset.group))}
 fetch(href(route+'/items.json')).then(r=>r.json()).then(data=>{
  const groups=new Map()
  for(const [,group] of data)groups.set(group,(groups.get(group)||0)+1)
  for(const [group,count] of groups){
   const b=button(group,()=>{filter.value=filter.value===group?'':group;filter.dispatchEvent(new Event('change'));sync()})
   b.dataset.group=group;b.append(make('span','',count));picker.append(b)
  }
  filter.addEventListener('change',sync);sync()
 })
}
// Controls operate on the original lists so permissions and downloads remain in place.
if($('#shop')){
 const jump=make('div','ed-jump')
 for(const [id,title] of [['shelf','Coleções'],['newPacks','Packs gratuitos'],['try','Testar em 3D']]){
  const anchor=link(title,'loja/#'+id)
  anchor.append(arrow());jump.append(anchor)
 }
 $('#shelf').before(jump)
}
if($('#interfaces')){
 const tools=make('div','ed-interface')
 $('#findUI').before(tools)
 const size=button('Ampliar prévias',()=>{
  const large=$('#uiPacks').classList.toggle('ed-large')
  size.setAttribute('aria-pressed',String(large));size.textContent=large?'Compactar prévias':'Ampliar prévias'
 },'ed-pill')
 tools.append($('#findUI'),$('#newUI'),size)
}
const sign=link('Kim Library','','ed-sign')
extra.prepend(sign)
const up=button('Voltar ao topo ↑',()=>{window.scrollTo({top:0,behavior:pause?'auto':'smooth'});$('#kim-header .word')?.focus({preventScroll:true})},'ed-pill')
extra.append(up)
const home=route===''
if(!home&&(!labels[route]||root.classList.contains('li-classic'))){
 if(labels[route]){
  const back=link('← Explorar categorias',route+'/','li-back')
  $('#kim-header')?.after(back)
 }
 extra.append(pauseButton)
}else{
 const waiting=$('.ed-wait')
 run().then(()=>waiting.remove()).catch(error=>{
  console.error(error)
  $('#li-hub')?.remove()
  waiting.replaceChildren('Falha ao carregar o acervo. ',button('Tentar novamente',()=>location.reload(),'ed-pill'))
 })
}
async function run(){
 const [catalog,asc,library]=await Promise.all(['showcase.json','ascendia/items.json','library.json'].map(p=>fetch(href(p)).then(r=>r.json())))
 const lookup=new Map(library.map(x=>[x.id,x]))
 const all=[]
 function classify(kind,c,a,n,asc){
  if(kind==='bonecos'){
   if(!asc&&a&&!['Sem identificação','Cenário e testes'].includes(a))return ['Personagens',a]
   if(['Animais','Montarias','Companheiros','Monstros e chefes'].includes(c))return ['Criaturas',c]
   if(c.startsWith('Natureza'))return ['Natureza',c.split('/')[1]]
   if(c.startsWith('Cenários')||c==='Mapa e NPCs')return ['Cenários',c.split('/')[1]||c]
   if(c.includes('efeitos')||c==='VFX')return ['Malhas de efeitos',/sword|blade|arrow|slash|dagger|weapon/i.test(n)?'Armas e cortes':/fire|flame|burn|lava|water|ice|snow|storm|wind|lightning/i.test(n)?'Elementos':/aura|magic|spell|rune|energy/i.test(n)?'Auras e magia':'Outras malhas']
   if(c==='Personagens'||c==='Skinned')return ['Personagens',asc?'Ascendia Online':'Outros personagens']
   return ['Objetos e acessórios',c.split('/').pop()]
  }
  if(kind==='armas')return [/espada|foice|machado|adaga|kunai/i.test(c)?'Lâminas':/arco|proj|shuriken/i.test(c)?'À distância':/lança|cajado|martelo/i.test(c)?'Hastes e impacto':'Outras armas',c==='Outras armas'?(asc?'Ascendia Online':'Coleção Kim'):c]
  if(kind==='roupas')return [/armadura|conjunto/i.test(c)?'Conjuntos':/capas|cabeça|cinto|acess|pescoço|escudo/i.test(c)?'Acessórios':'Peças de roupa',c==='Conjuntos'?(a||'Outros conjuntos'):c]
  if(c.startsWith('Integrados/'))return ['Efeitos de modelos',c.split('/')[1]]
  if(c.includes('/'))return c.split('/').slice(0,2)
  if(/aura|energia|poder/i.test(c))return ['Energia',c]
  if(/arma|combate|habilidade|movimento|projéteis/i.test(c))return ['Combate',c]
  if(/ambiente|natureza|fogo|vento|água/i.test(c))return ['Natureza',c]
  return [asc?'Técnicas especiais':'Outros efeitos',c||'Diversos']
 }
 for(const [id,x] of Object.entries(catalog)){
  const [kind,num]=id.split('-')
  if(!labels[kind])continue
  const l=lookup.get(id),stub=x.stub||{}
  const c=(kind==='vfx'?stub.tags?.[0]:stub.category)||l?.k?.[0]||stub.cat||'Outros'
  const img=kind+'/'+(['bonecos','roupas'].includes(kind)?'Visualizador/':'previews/')+num+(kind==='vfx'?'-poster':'')+'.webp'
  all.push({id,kind,n:x.n,source:x.a||'Kim Library',pack:x.pack,img,path:classify(kind,c,x.a,x.n,false),tags:[c,...(stub.tags||[])]})
 }
 for(const x of asc){
  const pic=x.pics?.[0]
  all.push({id:'asc-'+x.id,kind:x.k,n:x.n,pack:'free',source:'Ascendia Online',new:true,asc:x.id,model:x.model,pic,
   img:x.model?'ascendia/thumb/'+x.id+'.webp':pic?'ascendia/img/'+pic[0]+'.webp':'',path:classify(x.k,x.c,'',x.n,true),tags:[x.c]})
 }
 const ramen=await fetch(href('ramen-data.js')).then(r=>r.text())
 for(const [key,n] of Object.entries(JSON.parse(ramen.slice(ramen.indexOf('{'),ramen.lastIndexOf('}')+1)))){
  all.push({id:'ramen-'+key,kind:'bonecos',n,ramen:key,img:'bonecos/ramen/'+key+'.webp',source:'Hanabira',pack:'free',new:true,path:['Objetos e acessórios','Ramen'],tags:[]})
 }
 for(const x of all)x.key=clean([x.n,x.id,x.source,...x.tags,...x.path].join(' '))
 const hub=make('div','li-hub');hub.id='li-hub'
 const main=$('#viewer-source')||$('main')
 main.before(hub);hub.setAttribute('role','main')
 root.classList.add('li-explore')
 // Normalize transparent padding only in small weapon previews.
 const crops=new Map()
 function trimWeapon(img){
  const key=img.src
  if(!crops.has(key)){
   const canvas=make('canvas')
   canvas.width=canvas.height=96
   const ctx=canvas.getContext('2d')
   ctx.drawImage(img,0,0,96,96)
   const {data}=ctx.getImageData(0,0,96,96)
   let left=96,top=96,right=0,bottom=0
   for(let i=3;i<data.length;i+=4)if(data[i]>36){
    const x=(i>>2)%96,y=i/384|0
    left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom)
   }
   const size=Math.max(right-left,bottom-top)
   crops.set(key,size>2&&size<73?Math.min(3.3,79/size):1)
  }
  img.style.scale=crops.get(key)
 }
 const picture=x=>{
  if(!x.img)return make('span','li-placeholder','◇')
  if(!x.model&&x.pic?.[1]>1){
   const f=make('span','li-sheet'),[id,n,fps]=x.pic
   f.style.backgroundImage='url("'+href(x.img)+'")'
   f.style.backgroundSize=n*100+'%'
   const arr=Array.from({length:n*n},(_,i)=>({backgroundPosition:(i%n)*100/(n-1)+'% '+Math.floor(i/n)*100/(n-1)+'%',easing:'steps(1,end)'}))
   arr.push(arr[0])
   f._play=()=>f.animate(arr,{duration:1000*n*n/fps,iterations:Infinity})
   return f
  }
  const i=make('img');i.alt='';if(x.kind==='armas'&&new URL(href(x.img)).origin===location.origin)i.onload=()=>trimWeapon(i);i.src=href(x.img);i.loading='lazy';i.decoding='async'
  i.onerror=()=>i.replaceWith(make('span','li-placeholder','◇'))
  return i
 }
 const carousel=new Map()
 const observer=new IntersectionObserver(list=>{for(const r of list){
  r.target.classList.toggle('in-view',r.isIntersecting)
  if(r.isIntersecting&&!pause&&r.target._play&&!r.target.getAnimations().length)r.target._play()
  for(const a of r.target.getAnimations())if(r.target._play){if(!pause&&r.isIntersecting)a.play();else a.pause()}
 }})
 function watch(){observer.disconnect();hub.querySelectorAll('.li-card,.li-sheet').forEach(e=>observer.observe(e))}
 function trio(parent,items){
  const seen=new Set(),unique=items.filter(x=>x.img&&!seen.has(x.img)&&seen.add(x.img))
  const sorted=unique.slice().sort((a,b)=>rank(a)-rank(b))
  function rank(x){
   if(['Corner Tree0','Corner Tree3','Tree1','Tower Landmark','Town Square','Lower Town','Quest Chest','Ramen Deluxe','Anubis Guardian Head','Rune Fire','Iron Spear','Bonewind Scythe','Blue Snowflake Sword','Crown Of Vaelrime','Rimefall Mail','Abyssal Warplate'].includes(x.n))return -2
   if(x.kind==='vfx'&&x.pic?.[1]>1)return -1
   if(x.path[0]==='Personagens')return 0
   return x.model?0:1
  }
  const pool=sorted
  const stage=make('div','li-trio');parent.append(stage)
  if(!pool.length){stage.append(make('span','li-empty','Abrir no Studio'));return}
  let index=0
  function fill(){
   stage.replaceChildren()
   for(let j=0;j<Math.min(3,pool.length);j++){
    const slot=make('div','li-slot');slot.append(picture(pool[(index+j)%pool.length]));stage.append(slot)
   }
  }
  fill()
  if(pool.length>1)carousel.set(parent,()=>{
   index=(index+1)%pool.length
   const first=stage.firstElementChild
   first.remove()
   first.querySelectorAll('.li-sheet').forEach(e=>observer.unobserve(e))
   const next=picture(pool[(index+Math.min(3,pool.length)-1)%pool.length])
   first.replaceChildren(next);stage.append(first);if(next._play)observer.observe(next)
  })
 }
 setInterval(()=>{if(!pause&&!document.hidden&&!$('dialog[open]'))for(const [el,step] of carousel)if(el.isConnected&&el.classList.contains('in-view')&&!el.matches(':hover,:focus-visible'))step()},4300)
 const hue=[210,197,220,204,212,190,218,197]
 function groupCard(title,items,i,action,caption){
  const b=button('',action,'li-card')
  b.style.setProperty('--h',hue[i%hue.length]);b.style.setProperty('--i',Math.min(8,i))
  b.append(make('span','li-num',items.length.toLocaleString('pt-BR')+' '+(items.length===1?'item':'itens')),make('span','li-arrow'))
  b.lastChild.append(arrow());trio(b,items)
  const bottom=make('div','li-bottom')
  bottom.append(make('strong','',title),make('span','',caption||[...new Set(items.map(x=>x.path[1]))].slice(0,3).join('  ·  ')))
  b.append(bottom);return b
 }
 function heading(t,sub){
  const div=make('div','li-head'),text=make('div')
  text.append(make('div','li-kicker','KIM LIBRARY   /   '+sub),make('h1','',t));div.append(text,pauseButton);return div
 }
 if(home){
  hub.classList.add('li-home')
  const hero=make('section','li-hero'),copy=make('div','li-copy')
  copy.append(make('div','li-kicker','Recursos para Roblox Studio'),make('h1','','Kim Library'),make('p','','Modelos 3D, roupas e efeitos visuais para criar seu próximo jogo.'))
  for(const s of ['#search','#results'])if($(s))copy.append($(s))
  $('#search-source')?.remove()
  const actions=make('div','ed-actions'),main=link('Explorar modelos','bonecos/','ed-solid')
  main.append(arrow());actions.append(main,link('Ver packs','loja/','ed-pill'));copy.append(actions)
  const orb=make('div','li-orb'),stage=make('div','li-scene'),mark=make('div','signature')
  mark.tabIndex=0;mark.role='button';mark.ariaLabel='Girar o símbolo 3D com as setas ou arrastando'
  const fallback=make('img');fallback.src=href('assets/kim-k-64.png');fallback.alt='K';mark.append(fallback)
  const deck=make('div','ed-deck'),caption=make('span','ed-label','01   /   K em vidro')
  let session
  const change=button('Ver personagem',async()=>{
   const next=stage.hidden
   stage.hidden=!next;mark.hidden=next
   change.textContent=next?'Ver símbolo':'Ver personagem'
   caption.replaceChildren(next?link('02 / Arcane Guardian ↗','bonecos/?pack=ascendia&asc=2805'):'01 / K em vidro')
   if(!next){session?.abort();heroControls=null;stage.replaceChildren()}
   if(next&&!stage.childElementCount){
    session=new AbortController()
    change.disabled=true
    try{heroControls=await (await import(href('ascendia/orbit.js'))).show(stage,'2805',session.signal);motion()}
    catch{stage.append(picture(all.find(x=>x.asc==='2805')))}
    finally{change.disabled=false}
   }
  },'ed-switch')
  stage.hidden=true;deck.append(caption,change);orb.append(mark,stage,deck)
  hero.append(copy,orb);hub.append(hero)
  if(!navigator.connection?.saveData)import(href('prism/k.js')).then(m=>m.mount(mark)).catch(()=>{mark.removeAttribute('role');mark.tabIndex=-1})
  const bar=make('div','li-bar');bar.append(make('h2','','Explorar por coleção'),pauseButton);hub.append(bar)
  const cards=make('div','li-grid');hub.append(cards)
  Object.entries(labels).forEach(([key,title],i)=>cards.append(groupCard(title,all.filter(x=>x.kind===key),i,()=>location.assign(href(key+'/')))))
  const quick=make('div','li-extras')
  quick.append(link('Ascendia Online  ·  NOVO','bonecos/?pack=ascendia'),link('Assets gratuitos ↗','https://nextz0123.github.io/kim-roblox-gratis/'),link('Packs','loja/'))
  hub.append(quick);watch()
  return
 }
 const list=all.filter(x=>x.kind===route)
 const order=['Personagens','Criaturas','Natureza','Cenários','Objetos e acessórios','Malhas de efeitos']
 let state=initial.searchParams,limit=24,query='',choice='all'
 const select=(a,b)=>{state=new URLSearchParams();if(a)state.set('grupo',a);if(b)state.set('tipo',b)
 history.pushState({},'',href(route+'/')+(state.size?'?'+state:''));reset()}
 function reset(){limit=24;query='';choice='all';paint();window.scrollTo(0,0)}
 addEventListener('popstate',()=>{state=new URLSearchParams(location.search);reset()})
 const allowed=x=>x.pack==='free'||(!x.ramen&&!x.asc&&window.kimAccount?.allows(x.id))
 let pendingItem
 async function view(x){
  if(x.ramen)return
  pendingItem?.remove()
  const status=make('div','ed-notice','Preparando visualizador...')
  pendingItem=status
  status.role='status'
  const trigger=document.activeElement
  const timer=setTimeout(()=>{if(status===pendingItem)trigger?.closest('.li-product')?.append(status)},250)
  try{
   if(!window.kimLoadViewer)await import(href('start.js?v=52'))
   await window.kimLoadViewer()
   if(x.asc)await window.kimAscReady
   if(status!==pendingItem||!trigger.isConnected)return
   if(x.asc)window.kimAscOpen(x.asc)
   else if(!window.kimOpenItem(x.id))throw Error('Item indisponível')
   status.remove()
  }catch(error){
   console.error(error)
   if(status===pendingItem){
    status.replaceChildren('Visualizador indisponível. ',button('Recarregar',()=>location.reload(),'ed-pill'))
    hub.prepend(status)
   }
  }finally{clearTimeout(timer)}
 }
 function product(x){
  const card=make('div','li-product')
  const b=button('',()=>view(x),'li-open'),art=make('span','li-art')
  if(x.ramen)b.dataset.ramen=x.ramen
  art.append(picture(x))
  const meta=make('small','',[...new Set([x.source,x.path[1]])].join('  ·  '))
  b.append(art,meta,make('strong','',x.n),make('span','li-action',allowed(x)?(x.model?'Girar em 3D  ↗':'Ver recurso  ↗'):'Ver pack  ↗'))
  if(x.new)b.append(make('span','li-new','NOVO'))
  const save=button(saved.has(x.id)?'♥':'♡',()=>{
   if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id)
   localStorage.setItem('kim.saved',JSON.stringify([...saved]));save.textContent=saved.has(x.id)?'♥':'♡'
   save.setAttribute('aria-pressed',saved.has(x.id));if(choice==='saved')paint()
  },'li-fav')
  save.setAttribute('aria-label','Favoritar '+x.n);save.setAttribute('aria-pressed',saved.has(x.id))
  card.append(b,save);return card
 }
 function paint(){
  carousel.clear();hub.replaceChildren()
  const a=state.get('grupo'),b=state.get('tipo')
  const crumbs=make('div','li-crumb')
  crumbs.append(link('Início',''),button(labels[route],()=>select()))
  if(a)crumbs.append(button(a,()=>select(a)))
  if(b)crumbs.append(make('span','',b))
  hub.append(crumbs,heading(b||a||labels[route],b?'ITENS':a?'SUBCATEGORIAS':'CATEGORIAS'))
  const tools=make('div','li-tools')
  const input=make('input','li-query');input.type='search';input.placeholder='Buscar em '+(b||a||labels[route])+'…';input.value=query;input.ariaLabel=input.placeholder
  const opts=make('select');opts.ariaLabel='Filtrar coleção'
  for(const [key,label] of Object.entries({all:'Todos os itens',free:'Grátis',mine:'Disponíveis para mim',new:'Novidades',saved:'Favoritos',asc:'Ascendia Online'}))opts.add(new Option(label,key))
  opts.value=choice
  tools.append(input,opts,link('Visualização clássica ↗',route+'/?lista=1'))
  const layout=make('div','edition-layout'),rail=make('div','ed-rail'),pane=make('section','ed-pane')
  rail.append(make('div','ed-label',a?'Subcategorias':'Categorias'))
  const cats=new Map()
  for(const x of list)if(!a||x.path[0]===a){const name=x.path[a?1:0];cats.set(name,(cats.get(name)||0)+1)}
  for(const [name,count] of [['Tudo',[...cats.values()].reduce((s,n)=>s+n,0)],...[...cats].sort((x,y)=>y[1]-x[1])]){
   const tab=button(name,()=>name==='Tudo'?select(a):a?select(a,name):select(name))
   tab.append(make('span','',count));tab.setAttribute('aria-pressed',String((b||'Tudo')===name));rail.append(tab)
  }
  if(a)rail.append(button('← Categorias',()=>select()))
  const result=make('div');pane.append(tools,result);layout.append(rail,pane);hub.append(layout)
  function show(){
   carousel.clear();result.replaceChildren()
   const found=list.filter(x=>(!a||a===x.path[0])&&(!b||b===x.path[1])&&x.key.includes(clean(query))&&({free:x.pack==='free',mine:allowed(x),new:x.new,saved:saved.has(x.id),asc:x.asc,all:true})[choice])
   if(!found.length){result.append(make('p','li-none','Nenhum item nesta seleção. Tente outro filtro ou categoria.'));watch();return}
   if(!b&&!query&&choice!=='saved'){
    const groups=new Map()
    for(const item of found){const key=item.path[a?1:0];if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)}
    const grid=make('div','li-grid')
    const rows=[...groups].sort(([x,l],[y,r])=>!a&&route==='bonecos'?order.indexOf(x)-order.indexOf(y):r.length-l.length)
    rows.forEach(([title,items],i)=>grid.append(groupCard(title,items,i,()=>a?select(a,title):select(title),a?'Ver itens  →':null)))
    result.append(grid)
   }
   const bar=make('div','li-bar')
   bar.append(make('h2','',query?'Resultados':choice==='saved'?'Favoritos':b?'Todos os itens':'Explorar itens'),make('span','',found.length.toLocaleString('pt-BR')+' resultados'))
   const gallery=make('div','li-gallery')
   const toggle=button('',()=>{localStorage.setItem('kim.layout',gallery.classList.contains('rows')?'grid':'rows');layoutMode()},'ed-pill')
   function layoutMode(){const rows=localStorage.getItem('kim.layout')==='rows';gallery.classList.toggle('rows',rows);toggle.textContent=rows?'Ver grade':'Ver lista'}
   layoutMode();bar.append(toggle);result.append(bar,gallery)
   const more=button('Carregar mais',()=>{limit+=24;append()},'li-more');result.append(more)
   function append(){
    found.slice(gallery.children.length,limit).forEach(x=>gallery.append(product(x)))
    more.hidden=limit>=found.length;watch()
   }
   append()
  }
  input.oninput=()=>{query=input.value;limit=24;show()}
  opts.onchange=()=>{choice=opts.value;limit=24;show()}
  show()
 }
 paint()
 const tidy=()=>{
  if(root.classList.contains('li-explore')&&!$('dialog[open]')&&location.hash)
   history.replaceState({},'',href(route+'/')+(state.size?'?'+state:''))
 }
 tidy()
 document.addEventListener('kim-catalog-ready',tidy)
 document.addEventListener('close',tidy,true)
}
