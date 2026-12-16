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
   const wrap=add(grid,'div','','previewWrap')
   const card=add(wrap,'button','','packCard fresh')
   card.style.setProperty('--glow',color)
   if(fresh)add(card,'b','NEW','newTag')
   add(card,'small',id+' · '+rows.length+' packs')
   const art=add(card,'span','','packArt art'+id)
   if(id==='UI'){
    const img=add(art,'img','')
    img.src='../packs/screens/ui-telas-79.webp';img.alt='Seleção de personagens'
    img.style.cssText='width:100%;height:100%;left:0;padding:0;transform:none;object-fit:contain'
   }else if(id==='SFX'){
    const audio=new Audio('../packs/art/demo.ogg')
    audio.preload='metadata'
    const play=add(wrap,'button','▶ Ouvir','listen')
    play.setAttribute('aria-label','Ouvir amostra de efeitos sonoros')
    play.onclick=()=>audio.paused?audio.play().catch(()=>play.textContent='Indisponível'):audio.pause()
    audio.onplay=()=>{play.textContent='Ⅱ Pausar';art.classList.add('playing')}
    audio.onpause=()=>{play.textContent='▶ Ouvir';art.classList.remove('playing')}
    const bars=add(art,'span','','bars')
    fetch('../packs/art/demo.ogg').then(r=>r.arrayBuffer()).then(buf=>new OfflineAudioContext(1,1,44100).decodeAudioData(buf)).then(decoded=>{
     const data=decoded.getChannelData(0),step=Math.floor(data.length/46)
     for(let i=0;i<46;i++){
      let energy=0
      for(let j=i*step;j<(i+1)*step;j++)energy+=data[j]*data[j]
      const bar=add(bars,'i','')
      bar.style.height=Math.min(100,6+Math.sqrt(energy/step)*320)+'%'
      bar.style.animationDelay=(-i*0.072)+'s'
     }
    }).catch(()=>bars.textContent='♫')
   }else{
    const prefix={'3D':'model',UI:'ui',VFX:'fx'}[id]
    for(const i of [0,2,1]){
     const img=add(art,'img','')
     img.alt='';img.src='../packs/art/'+prefix+i+'.png'
    }
   }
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
