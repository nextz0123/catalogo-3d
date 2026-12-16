const viewer=document.querySelector('#uiViewer'),[closeUI,prevUI,nextUI]=viewer.querySelectorAll('button')
let slides=[],position=0
function displaySlide(i){
 position=(i+slides.length)%slides.length
 const slide=slides[position]
 const image=viewer.querySelector('img')
 const [scale,x,y]=slide.fit||[1,0,0]
 image.style.transform='scale('+scale+') translate('+x+'%,'+y+'%)'
 image.src='packs/screens/'+slide.file
 image.alt=slide.title
 viewer.querySelector('strong').textContent=slide.title
 viewer.querySelector('span').textContent=(position+1)+' / '+slides.length
 prevUI.disabled=nextUI.disabled=slides.length===1
}
closeUI.onclick=()=>viewer.close()
prevUI.onclick=()=>displaySlide(position-1)
nextUI.onclick=()=>displaySlide(position+1)
viewer.onkeydown=e=>{if(e.key==='ArrowRight')nextUI.click();if(e.key==='ArrowLeft')prevUI.click()}
const allScreens=fetch('packs/screens.json?v=2').then(r=>r.json())
for(const btn of document.querySelectorAll('.screen'))btn.onclick=async()=>{
 slides=(await allScreens).filter(x=>x.key===btn.dataset.key)
 displaySlide(0);viewer.showModal()
}
const onlyNew=document.querySelector('#newUI')
onlyNew.onclick=()=>{
 const enabled=onlyNew.getAttribute('aria-pressed')!=='true'
 onlyNew.setAttribute('aria-pressed',String(enabled))
 const gallery=document.querySelector('#gallery')
 gallery.style.display=enabled?'none':''
 gallery.previousElementSibling.hidden=enabled
}
