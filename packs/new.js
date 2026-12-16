(()=>{
 const fresh=Date.now()<Date.parse('2026-12-30T00:00:00Z')
 if(!fresh)document.querySelectorAll('.newTag').forEach(e=>e.remove())
 const grid=document.querySelector('.newGrid')
 if(!grid)return
 const dialog=document.createElement('dialog')
 dialog.id='extrasDialog'
 document.body.append(dialog)
 function add(parent,tag,text,cls=''){
  const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
 }
 const groups=[['3D','Modelos e animações','#466ca066'],['UI','Interfaces','#6a4aa966'],['VFX','Efeitos visuais','#338c7666'],['SFX','Efeitos sonoros','#af694566']]
 fetch('../packs/index.html').then(r=>r.text()).then(html=>{
  const doc=new DOMParser().parseFromString(html,'text/html')
  for(const [id,title,color] of groups){
   const rows=[...doc.getElementById(id).nextElementSibling.querySelectorAll('article')]
   const card=add(grid,'button','','packCard fresh')
   card.style.setProperty('--glow',color)
   if(fresh)add(card,'b','NEW','newTag')
   add(card,'small',id+' · '+rows.length+' packs')
   add(card,'strong',title)
   add(card,'span','Ver arquivos ↗')
   card.onclick=()=>{
    dialog.replaceChildren()
    add(dialog,'button','Fechar ×').onclick=()=>dialog.close()
    add(dialog,'h2',title)
    for(const row of rows){
     const download=row.querySelector('a')
     const a=add(dialog,'a',row.querySelector('h3').textContent+' · '+download.textContent)
     a.href='../packs/'+download.getAttribute('href');a.download=''
    }
    add(dialog,'a','Explorar coleção ↗').href='../packs/#'+id
    dialog.showModal()
   }
  }
 }).catch(()=>{add(grid,'a','Abrir packs gratuitos ↗').href='../packs/'})
})()
