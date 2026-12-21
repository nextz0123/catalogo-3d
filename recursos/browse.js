const $=id=>document.getElementById(id),grid=$('resultsA'),cat=$('categoryA'),source=$('sourceA'),q=$('searchA')
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const data=await fetch('items.json').then(r=>r.json())
const option=(s,v)=>s.add(new Option(v,v))
for(const v of new Set(data.map(x=>x.origin)))option(source,v)
for(const v of [...new Set(data.map(x=>x.cat))].sort())option(cat,v)
let limit=36
function render(){
 const list=data.filter(a=>(!source.value||source.value===a.origin)&&(!cat.value||cat.value===a.cat)&&normalize([a.title,a.cat,a.tags,a.origin].join(' ')).includes(normalize(q.value)))
 grid.replaceChildren()
 $('amount').textContent=list.length+' resultados'
 for(const a of list.slice(0,limit)){
  const item=document.createElement('article')
  item.innerHTML='<small></small><strong></strong><a target="_blank" rel="noopener noreferrer">Abrir anúncio ↗</a>'
  item.querySelector('small').textContent=a.origin+' · '+a.cat
  item.querySelector('strong').textContent=a.title
  item.querySelector('a').href=a.url
  if(a.images.length){
   const b=document.createElement('button'),img=new Image();img.loading='lazy';img.alt='Ampliar '+a.title;img.onerror=()=>b.remove();img.src=a.images[0];b.append(img);item.prepend(b)
   b.onclick=()=>{let i=0;$('photo').src=img.src;$('photo').alt=a.title;$('nextA').hidden=a.images.length===1;$('nextA').onclick=()=>$('photo').src=a.images[++i%a.images.length];$('zoomA').showModal()}
  }
  grid.append(item)
 }
 $('moreA').hidden=limit>=list.length
}
for(const s of [cat,source,q])s.oninput=()=>{limit=36;render()}
$('moreA').onclick=()=>{limit+=36;render()}
$('clearA').onclick=()=>{q.value=source.value=cat.value='';limit=36;render()}
$('exitA').onclick=()=>$('zoomA').close()
render()