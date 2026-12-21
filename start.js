import {createClient} from './supabase32.js'
const root=new URL('.',import.meta.url), cfg=await fetch(new URL('community.json',root)).then(r=>r.json())
const client=createClient(cfg.url,cfg.key,{auth:{flowType:'pkce'}})
const session=(await client.auth.getSession()).data.session
let files=null,role='free'
const names={'naruto':'Naruto','one-piece':'One Piece','dragon-ball':'Dragon Ball','jujutsu-kaisen':'Jujutsu Kaisen',vfx:'Efeitos visuais'}
const showcase=await fetch(new URL('showcase.json?v=51',root)).then(r=>r.json())
const packs=[], packData=[]
const sw=navigator.serviceWorker
const pending=new Map()
async function load(key){
 if(key.includes('/')){
  const {data,error}=await client.storage.from('kim-packs').download('c036e636df5982a5cc996ef26321a6ff22b0ee2e807205a2c7ea1dcc2f05c10a/'+key,{cache:'no-store'})
  if(error)throw error
  return data
 }
 const {data,error}=await client.storage.from('kim-vault').download('3cb1d18b41168983399ff2b3ddd3c90f0051ce1a8a8c11d0038b4baec4bd066d/'+key,{cache:'no-store'})
 if(error)throw error
 return data
}
async function unpack(blob){
 return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function asset(path){
 if(files[path] instanceof Uint8Array)return files[path].slice().buffer
 const [key,offset,length]=files[path]
 if(!pending.has(key)){
  const entry=load(key).then(async blob=>{
   const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
   if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')+'.bin'!==key.split('/').pop())throw Error('Pacote inválido')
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
async function myPacks(){
 const {data,error}=await client.rpc('kim_packs')
 if(error)throw error
 return data.filter(p=>Object.hasOwn(names,p))
}
async function mountPacks(slugs){
 const map={},enc=new TextEncoder()
 const json=(path,data)=>map[path]=enc.encode(JSON.stringify(data))
 const publicJSON=path=>fetch(new URL(path,root)).then(r=>r.json())
 const [library,index]=await Promise.all(['library.json','vault/index.json'].map(publicJSON))
 const data=await Promise.all(slugs.map(async slug=>JSON.parse(new TextDecoder().decode(await unpack(await load(slug+'/catalog.gz'))))))
 for(const part of data){
  Object.assign(map,part.files)
  for(const item of part.entries)json('vault/items/'+item.id+'.json',{schema_version:'1.0.0',item})
  library.push(...part.lib);index.items.push(...part.entries)
 }
 for(const c of index.collections){
  const items=index.items.filter(i=>i.collection===c.id)
  c.count=items.length;c.glb_available=items.filter(i=>i.availability.glb).length
  c.categories={}
  for(const i of items)for(const cat of i.categories)c.categories[cat]=(c.categories[cat]||0)+1
  json('vault/'+c.id+'.json',{schema_version:index.schema_version,collection:c,items})
 }
 index.summary.items=index.items.length
 index.summary.glb_available=index.items.filter(i=>i.availability.glb).length
 index.summary.roblox_downloads=index.items.filter(i=>i.availability.roblox).length
 index.description='Amostra e packs da sua conta'
 json('vault/index.json',index);json('library.json',library)
 packData.push(...data);packs.push(...slugs)
 return map
}
const visitor=!!session&&sessionStorage.getItem('kim-preview')==='guest'
if(session&&!visitor){
 try{
  role=await getRole()
  const unlimited=['admin','full'].includes(role)
  const slugs=unlimited?[]:await myPacks()
  if(unlimited||slugs.length){
   if(!sw)throw Error()
   await sw.register(new URL('vault-worker.js',root),{scope:root.href})
   await sw.ready
   if(!sw.controller)await new Promise((ok,no)=>{
    sw.addEventListener('controllerchange',ok,{once:true})
    setTimeout(()=>no(Error()),4500)
   })
   files=unlimited?JSON.parse(new TextDecoder().decode(await unpack(await load('catalog.gz')))):await mountPacks(slugs)
   if(unlimited)for(const node of document.querySelectorAll('[data-full]'))node.textContent=node.dataset.full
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
  try{if(await getRole()!==role||(role==='free'&&String(await myPacks())!==String(packs))){files=null;pending.clear();location.reload()}}catch{}finally{checking=false}
 }
 setInterval(review,60000)
 document.addEventListener('visibilitychange',review)
 client.auth.onAuthStateChange((_,next)=>{if(next?.user.id!==session.user.id){files=null;pending.clear();location.reload()}})
}
const full=!!files&&role!=='free'
const allows=id=>full||showcase[id]?.pack==='free'||packs.includes(showcase[id]?.pack)
if(visitor){
 const bar=document.createElement('div')
 bar.style.cssText='display:flex;align-items:center;justify-content:center;gap:14px;background:#292115;padding:9px;color:#ffdea2;font:13px system-ui;position:relative;z-index:6'
 bar.textContent='Prévia de visitante'
 const back=document.createElement('button');back.textContent='Voltar à minha conta';back.style.cssText='border:0;border-radius:20px;cursor:pointer;padding:6px 12px;color:#19130b;background:#ffdea2'
 back.onclick=()=>{sessionStorage.removeItem('kim-preview');location.reload()}
 bar.append(back);document.querySelector('header').after(bar)
}
window.kimAccount={visitor,signedIn:!!session,client,role,root,full,packs,names,showcase,allows}
function addWindow(src){
 if(full)return
 if(src.includes('indice.js')){
  for(const [id,x] of Object.entries(showcase)){
   if(!x.stub||!id.match(/^(roupas|bonecos)-/))continue
   const target=window.scenes[id.startsWith('roupas')?'Roupas':'Bonecos 3D']
   target[x.stub.id]=x.stub
  }
  for(const p of packData)for(const key of Object.keys(p.scenes))Object.assign(window.scenes[key],p.scenes[key])
 }
 if(src.includes('armas/catalog.js'))for(const [id,x] of Object.entries(showcase))if(x.stub&&id.startsWith('armas-'))window.WEAPONS.push(x.stub)
 if(src.includes('vfx/catalog.js')){
  for(const [id,x] of Object.entries(showcase))if(x.stub&&id.startsWith('vfx-')&&!allows(id))FX.push(x.stub)
  for(const p of packData)FX.push(...p.fx)
  FX.sort((a,b)=>a.id-b.id)
 }
 if(src.includes('items.js'))for(const [id,x] of Object.entries(showcase)){
  const [kind,num]=id.split('-')
  if(x.stub&&['bonecos','roupas'].includes(kind))ITEMS.push([kind,Number(num),x.n])
 }
}

async function activate(scripts){
 for(const old of scripts){
 const tag=document.createElement('script')
  if(old.type==='kim-module')tag.type='module'
  if(old.src){
   tag.src=old.src
   await new Promise(resolve=>{tag.onload=resolve;tag.onerror=()=>{warn('Falha ao carregar o catálogo. Atualize a página.');resolve()};old.replaceWith(tag)})
   addWindow(old.src)
  }else{tag.textContent=old.textContent;old.replaceWith(tag)}
 }
}

const scripts=Array.from(document.querySelectorAll('script[type="kim"],script[type="kim-module"]'))
const viewer=document.getElementById('viewer-source')
if(viewer&&document.documentElement.classList.contains('li-explore')){
 const account=scripts.filter(tag=>tag.src.includes('/community.js'))
 const deferred=scripts.filter(tag=>!account.includes(tag)&&!tag.src.includes('card-previews.js'))
 let ready
 window.kimLoadViewer=()=>ready??=(async()=>{
  viewer.replaceWith(viewer.content)
  await activate(deferred)
 })()
 await activate(account)
}else{
 if(viewer)viewer.replaceWith(viewer.content)
 await activate(scripts)
}
