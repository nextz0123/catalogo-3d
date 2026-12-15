import {createClient} from './supabase32.js'
const root=new URL('.',import.meta.url), cfg=await fetch(new URL('community.json',root)).then(r=>r.json())
const client=createClient(cfg.url,cfg.key,{auth:{flowType:'pkce'}})
const session=(await client.auth.getSession()).data.session
let files=null,role='free'
const sw=navigator.serviceWorker
const pending=new Map()
async function load(key){
 const {data,error}=await client.storage.from('kim-vault').download('3cb1d18b41168983399ff2b3ddd3c90f0051ce1a8a8c11d0038b4baec4bd066d/'+key,{cache:'no-store'})
 if(error)throw error
 return data
}
async function unpack(blob){
 return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function asset(path){
 const [key,offset,length]=files[path]
 if(!pending.has(key)){
  const entry=load(key).then(async blob=>{
   const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
   if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')+'.bin'!==key)throw Error('Pacote inválido')
   return blob
  })
  pending.set(key,entry)
  entry.then(()=>setTimeout(()=>pending.delete(key),4000),()=>pending.delete(key))
 }
 const blob=await pending.get(key)
 return unpack(blob.slice(offset,offset+length))
}
sw?.addEventListener('message',async e=>{
 if(e.source!==sw.controller||e.data?.kind!=='kim-file'||!e.ports[0])return
 const path=e.data.path,port=e.ports[0]
 if(!files||!Object.hasOwn(files,path))return port.postMessage(null)
 try{const data=await asset(path);port.postMessage(data,[data])}
 catch{port.postMessage({failed:true})}
})
function warn(text){
 const note=document.createElement('p');note.textContent=text
 note.style.cssText='font:14px system-ui;color:#ffdca8;background:#292117;padding:10px;text-align:center;margin:0'
 document.querySelector('header')?.after(note)
}
async function getRole(){
 const result=await client.rpc('kim_role')
 if(result.error)throw result.error
 return result.data
}
if(session){
 try{
  role=await getRole()
  if(['admin','full'].includes(role)){
   if(!sw)throw Error()
   await sw.register(new URL('vault-worker.js',root),{scope:root.href})
   await sw.ready
   if(!sw.controller)await new Promise((ok,no)=>{
    sw.addEventListener('controllerchange',ok,{once:true})
    setTimeout(()=>no(Error()),4500)
   })
   files=JSON.parse(new TextDecoder().decode(await unpack(await load('catalog.gz'))))
   for(const node of document.querySelectorAll('[data-full]'))node.textContent=node.dataset.full
   document.addEventListener('click',async e=>{
    const a=e.target.closest('a[href]')
    if(!a||!a.href.startsWith(root.href))return
    const path=decodeURIComponent(new URL(a.href).pathname.slice(root.pathname.length))
    if(!files||!Object.hasOwn(files,path))return
    e.preventDefault()
    try{
     const bytes=await asset(path)
     const link=document.createElement('a')
     link.href=URL.createObjectURL(new Blob([bytes]))
     link.download=a.download||path.split('/').pop()
     link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    }catch{warn('Download indisponível. Confira sua conexão e seu acesso.')}
   },true)
  }
 }catch{warn('Não foi possível carregar o acesso completo. A amostra gratuita continua disponível.')}
 let checking=false
 async function review(){
  if(document.hidden||checking)return
  checking=true
  try{if(await getRole()!==role){files=null;pending.clear();location.reload()}}catch{}finally{checking=false}
 }
 setInterval(review,60000)
 document.addEventListener('visibilitychange',review)
 client.auth.onAuthStateChange((_,next)=>{if(next?.user.id!==session.user.id){files=null;pending.clear();location.reload()}})
}
window.kimAccount={client,role,root,full:!!files}
for(const old of document.querySelectorAll('script[type="kim"],script[type="kim-module"]')){
 const tag=document.createElement('script')
 if(old.type==='kim-module')tag.type='module'
 if(old.src){
  tag.src=old.src
  await new Promise(resolve=>{tag.onload=resolve;tag.onerror=()=>{warn('Falha ao carregar o catálogo. Atualize a página.');resolve()};old.replaceWith(tag)})
 }else{tag.textContent=old.textContent;old.replaceWith(tag)}
}
