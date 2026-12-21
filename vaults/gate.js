const $=id=>document.getElementById(id)
const decks=[
 ['vfx','VFX Vault','Partículas, energia e impactos','thumb/f11.webp',772,'#72deff'],
 ['models','3D Models Vault','Armas, objetos e materiais','thumb/m8.webp',942,'#e1efff'],
 ['skills','Skills Vault','Combate, movimento e animações','thumb/s0.webp',26,'#c0abff'],
 ['characters','Personagens','Proporções, acessórios e rig','../bonecos/Visualizador/110.webp',377,'#ffb490'],
 ['creatures','Criaturas','Anatomia, silhuetas e locomoção','../ascendia/thumb/2805.webp',95,'#aeabff'],
 ['nature','Natureza','Vegetação, rochas e ambientes','../ascendia/thumb/903.webp',113,'#88e0b0']
]
const modal=$('gate'),notice=$('notice')
function message(login=false,reason='Este Vault precisa de liberação individual. Solicite acesso ao administrador.'){
 $('gateTitle').textContent=login?'Conecte seu Discord':'Acesso restrito'
 $('gateText').textContent=login?'Entre com sua conta. A biblioteca completa e os downloads exigem autorização para este Vault.':reason
 $('connect').hidden=!login
 if(!modal.open)modal.showModal()
}
$('cancel').onclick=()=>modal.close()
$('connect').onclick=async()=>{modal.close();await ready;$('login').click()}
const ready=import('../start.js?v=52').catch(()=>null)
let initial='',userId='',running=false
const guest=()=>!window.kimAccount?.signedIn
async function session(){
 await ready
 if(guest())return {}
 const {data,error}=await window.kimAccount.client.rpc('kim_vault_session')
 if(error)throw error
 return data||{}
}
async function download(slug){
 if(!window.kimAccount)await ready
 if(guest())return message(true)
 try{if(!(await session())[slug])return message()}catch{return message(false,'Não foi possível confirmar a permissão no servidor.')}
 const {data,error}=await window.kimAccount.client.rpc('kim_vault_download',{slug})
 if(error||!data)return message()
 const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'application/zip'}))
 Object.assign(document.createElement('a'),{href:url,download:slug+'.zip'}).click()
 setTimeout(()=>URL.revokeObjectURL(url),20000)
}
for(const [i,[slug,title,text,img,count,color]] of decks.entries()){
 const card=document.createElement('article');card.style.setProperty('--a',color)
 card.innerHTML='<small></small><img alt="" draggable="false"><strong></strong><p></p><button hidden>Abrir acervo ↗</button> <button>Baixar Vault ↓</button>'
 card.querySelector('small').textContent='0'+(i+1)+'　 /　 '+count+' RECURSOS'+(i>2?' · 4 SKILLS IA':'')
 card.querySelector('img').src=img;card.querySelector('strong').textContent=title;card.querySelector('p').textContent=text
 const [open,zip]=card.querySelectorAll('button')
 open.id='view-'+slug;open.onclick=async()=>{if(!await check())return;$('type').value=slug;$('type').dispatchEvent(new Event('change'));$('filters').scrollIntoView()}
 zip.onclick=()=>download(slug);$('deck').append(card)
}
function admin(){
 if(window.kimAccount?.role!=='admin')return
 const box=$('uploads');box.hidden=false
 for(const [slug,title] of decks){
 const field=document.createElement('input');field.type='file';field.accept='.zip';field.hidden=true
 const b=document.createElement('button');b.textContent='Enviar '+title;b.onclick=()=>field.click()
 field.onchange=async()=>{
 const file=field.files[0];if(!file)return
 if(file.name!==slug+'.zip'||file.size>11000000)return alert('Selecione '+slug+'.zip de até 11 MB.')
 if(!confirm('Enviar ou substituir '+file.name+' no Supabase?'))return
 b.disabled=true
 try{
 const archive=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=no;reader.readAsDataURL(file)})
 const {error}=await window.kimAccount.client.rpc('kim_vault_admin',{action:'upload',slug,archive})
 if(error)throw error
 b.textContent=title+' · Enviado ✓'
 }catch{alert('Envio recusado. Confira a migração de Vaults no Supabase.')}finally{b.disabled=false;field.value=''}
 }
 box.append(b,field)
 }}
async function decode(name,secret){
 const res=await fetch('./sealed/'+name+'.bin')
 if(!res.ok)throw Error('Acervo indisponível')
 const bytes=new Uint8Array(await res.arrayBuffer())
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(secret),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt'])
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12)))
}
async function check(){
 try{
 const data=await session()
 if(data.studio&&initial===Object.keys(data).sort().join(','))return true
 }catch{}
 $('private').hidden=true
 location.reload();return false
}
async function boot(){
 await ready;admin()
 if(guest()){if(location.hash)message(true);return}
 const a=window.kimAccount.client
 const {data:{session:current}}=await a.auth.getSession()
 userId=current?.user.id
 a.auth.onAuthStateChange((_,next)=>{if(next?.user.id!==userId){$('private').hidden=true;location.reload()}})
 const keys=await session()
 if(!keys.studio){if(location.hash)message();return}
 initial=Object.keys(keys).sort().join(',')
 const allowed=decks.map(d=>d[0]).filter(k=>keys[k])
 const [source,...catalogs]=await Promise.all(['studio',...allowed].map(k=>decode(k,keys[k])))
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 try{
 const mod=await import(url)
 $('private').hidden=false
 await mod.mount({allowed,refs:catalogs.flatMap(s=>JSON.parse(s)),userId,check,message})
 for(const k of allowed)$('view-'+k).hidden=false
 if(allowed.includes('skills'))$('actions').hidden=false
 notice.textContent='Acesso liberado · '+allowed.map(k=>decks.find(d=>d[0]===k)[1]).join(' · ')
 running=true
 setInterval(()=>{if(!document.hidden)check()},60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 }finally{URL.revokeObjectURL(url)}
}
addEventListener('hashchange',()=>{if(!running&&location.hash)message(guest())})
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
boot().catch(()=>{$('private').hidden=true;notice.textContent='Não foi possível validar o acesso. O acervo continua fechado.'})
