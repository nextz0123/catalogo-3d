const {client,role,full}=window.kimAccount
const $=id=>document.getElementById(id)
const labels={bonecos:'Modelos 3D',roupas:'Roupas',vfx:'VFX',armas:'Armas'}
const colors={naruto:'#ffc077','dragon-ball':'#8cb9fc','one-piece':'#80e5dd','jujutsu-kaisen':'#b09afa',vfx:'#b4f998'}
const {packs,demo}=await fetch('./packs.json?v=51').then(r=>r.json())
function add(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function button(place,text,fn,cls=''){
 const b=add(place,'button',text,cls);b.type='button';b.onclick=fn;return b
}
function art(box,x){
 const img=add(box,'img');img.alt='';img.src=x.image
 if(x.id.startsWith('vfx-')){
  const move=x.image.replace('-poster','')
  const play=()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.src=move}
  const stop=()=>img.src=x.image
  box.addEventListener('pointerenter',play);box.addEventListener('pointerleave',stop)
  box.addEventListener('focus',play);box.addEventListener('blur',stop)
 }
 return img
}
function summary(p){return Object.entries(p.counts).map(([k,n])=>n+' '+labels[k]).join('   ·   ')}
function total(p){return Object.values(p.counts).reduce((a,b)=>a+b,0)+' itens'}
function gallery(parent,groups){
 const tabs=add(parent,'div','','filters'),grid=add(parent,'div','','samples')
 function show(k){
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.key===k))
  grid.replaceChildren()
  for(const item of groups[k]){
   const [kind,num]=item.id.split('-')
   const allowed=window.kimAccount.allows(item.id)
   const card=add(grid,allowed?'a':'button','','sample')
   if(allowed)card.href='../'+kind+'/#'+num
   else card.onclick=()=>{
    const zoom=add(document.body,'dialog','','zoom')
    button(zoom,'Fechar ×',()=>zoom.close())
    const img=art(zoom,item)
    if(kind==='vfx')img.src=item.image.replace('-poster','')
    add(zoom,'strong',item.title)
    zoom.onclose=()=>zoom.remove()
    zoom.showModal()
   }
   art(card,item)
   add(card,'strong',item.title);add(card,'span',allowed?'Abrir em 3D ↗':'Ampliar prévia +')
  }
 }
 for(const [k,list] of Object.entries(groups))button(tabs,labels[k]+' · '+list.length,()=>show(k)).dataset.key=k
 show(Object.keys(groups)[0])
}
const box=$('pack'),pricing=$('pricing')
function openPack(p){
 box.replaceChildren()
 box.style.setProperty('--tone',colors[p.id])
 button(box,'Fechar ×',()=>box.close(),'close')
 add(box,'small','PACK　/　'+total(p).toUpperCase())
 add(box,'h2',p.name).id='packTitle'
 add(box,'p',summary(p))
 gallery(box,p.samples)
 const bottom=add(box,'div','','bottom')
 add(bottom,'span',full?'Você já tem acesso ao catálogo completo.':'As vendas ainda não estão abertas.')
 if(full||window.kimAccount.packs.includes(p.id)){
  bottom.firstChild.textContent='Acesso liberado'
  for(const k of Object.keys(p.counts))add(bottom,'a',labels[k]+' ↗','more').href='../'+k+'/?pack='+p.id
 }else button(bottom,'Em breve',null).disabled=true
 box.showModal()
}
for(const p of [packs[0],packs[4],...packs.slice(1,4)]){
 const card=button($('shelf'),'',()=>openPack(p),'packCard')
 card.style.setProperty('--tone',colors[p.id])
 const scene=add(card,'span','','scene')
 const pics=(p.samples.bonecos||p.samples.vfx)
 if(p.id==='vfx')scene.classList.add('fx-art')
 for(const i of (p.id==='vfx'?[4,3,7]:[1,2,0])){
  const pic=art(scene,pics[i])
  if(p.id==='vfx'){
   card.addEventListener('pointerenter',()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pic.src=pics[i].image.replace('-poster','')})
   card.addEventListener('pointerleave',()=>pic.src=pics[i].image)
  }
 }
 card.dataset.pack=p.id;add(card,'small',total(p)+(full||window.kimAccount.packs.includes(p.id)?' · Liberado':''))
 add(card,'strong',p.name==='VFX'?'Efeitos visuais':p.name)
 add(card,'span',summary(p),'desc')
 add(card,'span','Ver pack  ↗','more')
 card.onpointermove=e=>{const r=card.getBoundingClientRect();card.style.setProperty('--x',e.clientX-r.left+'px');card.style.setProperty('--y',e.clientY-r.top+'px')}
}
gallery($('demos'),demo)
for(const dialog of [box,pricing])dialog.addEventListener('click',e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})
async function prices(){
 if(role!=='admin'||pricing.open)return
 pricing.replaceChildren()
 button(pricing,'Fechar ×',()=>pricing.close(),'close')
 add(pricing,'h2','Preços dos packs').id='priceTitle'
 add(pricing,'p','Rascunho privado. Salvar não publica preços nem ativa vendas.')
 const status=add(pricing,'p','Carregando…');status.role='status'
 pricing.showModal()
 const {data,error}=await client.from('kim_pack_drafts').select('*')
 if(error){status.textContent='Não foi possível consultar os preços.';return}
 status.textContent=''
 const form=add(pricing,'form')
 const inputs=packs.map(p=>{
  const row=add(form,'div','','priceRow'),saved=data.find(x=>x.pack===p.id)
  const name=add(row,'label',p.name);name.htmlFor='price-'+p.id
  const currency=add(row,'select');currency.ariaLabel='Moeda de '+p.name
  for(const val of ['EUR','BRL','USD'])currency.add(new Option(val,val))
  currency.value=saved?.currency||'EUR'
  const field=add(row,'input');field.id=name.htmlFor;field.inputMode='decimal';field.placeholder='A definir'
  field.pattern='[0-9]{1,6}([.,][0-9]{1,2})?'
  if(saved?.cents)field.value=(saved.cents/100).toFixed(2).replace('.',',')
  return ()=>({pack:p.id,currency:currency.value,cents:field.value?Math.round(Number(field.value.replace(',','.'))*100):null})
 })
 const save=add(form,'button','Salvar rascunho','save')
 form.onsubmit=async e=>{
  e.preventDefault()
  const rows=inputs.map(fn=>fn())
  if(rows.some(r=>r.cents!==null&&!(r.cents>0))){status.textContent='Use um valor positivo ou deixe o campo vazio.';return}
  save.disabled=true
  const result=await client.from('kim_pack_drafts').upsert(rows).select('pack')
  status.textContent=result.error||result.data?.length!==rows.length?'Não foi possível salvar.':'Rascunho salvo. As vendas continuam fechadas.'
  save.disabled=false
 }
}
if(role==='admin'){
 $('editPrices').hidden=false;$('editPrices').onclick=prices
 const check=()=>{if(location.hash==='#precos')prices()}
 pricing.onclose=()=>history.replaceState(null,'',location.pathname)
 addEventListener('hashchange',check);check()
}

function route(){
 const slug=location.hash.slice(1)
 const pack=packs.find(p=>p.id===slug)
 if(pack&&!box.open)openPack(pack)
 const own=slug==='meus'
 for(const card of $('shelf').children)card.hidden=own&&!full&&!window.kimAccount.packs.includes(card.dataset.pack)
 $('shop').querySelector('h1').textContent=own?'Meus packs':'Loja de packs'
 $('ownNav')?.remove()
 if(own){
  const row=add($('shop'),'p',!full&&!window.kimAccount.packs.length?'Sua conta ainda não tem packs liberados. ':'')
  row.id='ownNav';$('shelf').before(row);add(row,'a','Ver todos os packs ↗').href='#'
 }
}
box.onclose=()=>{if(packs.some(p=>p.id===location.hash.slice(1)))history.replaceState(null,'',location.pathname)}
addEventListener('hashchange',route);route()
