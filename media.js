(async()=>{
 const main=document.querySelector('#media'),list=main.querySelector('section'),search=main.querySelector('input'),filter=main.querySelector('select'),status=main.querySelector('p'),more=document.querySelector('#nextPage'),recent=document.querySelector('#recent')
 const rows=await fetch('items.json?v=2').then(r=>r.json())
 const add=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 for(const group of new Set(rows.map(x=>x[1])))filter.add(new Option(group,group))
 for(const key of new Set(rows.map(x=>x[3]))){
  const a=add(document.querySelector('#bundle'),'a','↓ '+(key==='movimentos'?'Pack completo · 16 FBX':rows.find(x=>x[3]===key)[1])+' · ZIP')
  a.href='../packs/'+key+'.zip';a.download=''
 }
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let results=[],offset=0,playing
 function append(){
  for(const [label,group,file,key,name] of results.slice(offset,offset+24)){
   const card=add(list,'article','');card.className='kcard'
   add(card,'small',group+(Date.now()<Date.parse('2026-12-30')?'　·　NEW':''))
   add(card,'h2',label)
   if(file.endsWith('.ogg')){
    const audio=add(card,'audio','');audio.preload='none';audio.controls=true;audio.src=file
    audio.setAttribute('aria-label',label)
    audio.onplay=()=>{if(playing&&playing!==audio)playing.pause();playing=audio}
   }else{
    const preview=add(card,'div','');preview.className='motionPreview'
    const canvas=add(preview,'canvas','');canvas.width=400;canvas.height=330;canvas.dataset.clip=parseInt(file)-1
    canvas.ariaLabel='Prévia R15 · '+label
    add(preview,'button','▶ Reproduzir')
   }
   const a=add(card,'a',file.endsWith('.ogg')?'Baixar OGG ↓':'Baixar FBX ↓');a.href=file;a.download=file.endsWith(".ogg")?label+".ogg":name
  }
  offset=list.children.length;status.textContent=offset+' de '+results.length+' arquivos';more.hidden=offset>=results.length
 }
 function show(){
  playing?.pause();list.replaceChildren();offset=0
  results=rows.filter(x=>(!filter.value||x[1]===filter.value)&&norm(x.join(' ')).includes(norm(search.value.trim()))&&(recent.ariaPressed!=='true'||Date.now()<Date.parse('2026-12-30')))
  append()
 }
 more.onclick=append;search.oninput=filter.onchange=show;recent.onclick=()=>{recent.ariaPressed=String(recent.ariaPressed!=='true');show()};show()
})().catch(()=>document.querySelector('#media p').textContent='Não foi possível carregar os arquivos. Atualize a página.')
