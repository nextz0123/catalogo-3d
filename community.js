const $=id=>document.getElementById(id)
const root=new URL('.',import.meta.url), login=$('login')
const uiKind='Interface do Usuário (UI)'
const uiPage=new URL('ui.html',root)
const uiSelected=location.pathname===new URL("comunidade/",root).pathname&&new URLSearchParams(location.search).get('cat')==='ui'
if(uiSelected)location.replace(uiPage.href)
const communityTab=document.querySelector('.top nav #community, nav a[href$="comunidade/"]')
if(communityTab&&!document.querySelector('nav a[href="ui.html"]')){
 const link=Object.assign(document.createElement('a'),{href:uiPage.href,className:'tab',textContent:'UI',title:uiKind})
 link.setAttribute('aria-label',uiKind)
 communityTab.before(link)
}
const config=await fetch(new URL('community.json',root),{cache:'no-store'}).then(r=>r.json()).catch(()=>({}))
let client,user
const account=window.kimAccount
const userData=()=>user?.user_metadata||{}
function avatar(){
 const img=document.createElement('img'),url=userData().avatar_url||userData().picture||''
 img.src=/^https:\/\/(cdn|media)\.discordapp\.(com|net)\//.test(url)?url:'https://cdn.discordapp.com/embed/avatars/0.png'
 img.alt='';img.onerror=()=>{img.onerror=null;img.src=new URL('assets/kim-k-64.png',root)}
 return img
}
function renderLogin(){
 if(!user)return
 login.classList.add('account-photo')
 login.setAttribute('aria-label','Abrir perfil do Discord')
 login.setAttribute('aria-haspopup','dialog')
 login.replaceChildren(avatar())
}
function openProfile(){
 const dialog=document.createElement('dialog')
 dialog.className='profile-menu'
 const add=(tag,text)=>{const a=document.createElement(tag);a.textContent=text;dialog.append(a);return a}
 const meta=userData()
 dialog.append(avatar())
 add('h2',meta.full_name||meta.name||meta.preferred_username||'Perfil do Discord')
 if(meta.preferred_username)add('small','@'+meta.preferred_username)
 add('p',account.role==='admin'?'Administrador':account.full?'Acesso completo':account.packs.length?account.packs.map(k=>account.names[k]).join(' · '):'Amostra gratuita')
 if(account.role==='admin')add('button','Gerenciar acessos').onclick=()=>{
  dialog.close()
  if($('members'))$('members').click()
  else location.href=new URL('comunidade/#acessos',root)
 }
 if(account.role==='admin')add('button','Gerenciar preços').onclick=()=>{dialog.close();location.href=new URL('loja/#precos',root)}
 if(account.role==='admin')add('button','Ver como visitante').onclick=()=>{sessionStorage.setItem('kim-preview','guest');location.href=new URL('bonecos/',root);if(location.pathname.endsWith('/bonecos/'))location.reload()}
 add('button','Meus packs').onclick=()=>location.href=new URL('loja/#meus',root)
 add('button','Comunidade').onclick=()=>location.href=new URL('comunidade/',root)
 add('button','Sair da conta').onclick=async e=>{
  e.target.disabled=true
  const {error}=await client.auth.signOut({scope:'local'})
  if(error){e.target.disabled=false;notify('Não foi possível sair. Tente novamente.')}
  else location.reload()
 }
 add('button','Fechar').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 document.body.append(dialog);dialog.showModal()
}
const style=document.createElement('style')
style.textContent='.top #login.account-photo{padding:0;border:1px solid #ffffff36;width:38px;height:38px;min-width:38px;border-radius:50%;overflow:hidden;background:#151519}.top #login.account-photo img{width:100%;height:100%;object-fit:cover}.profile-menu{margin:68px max(16px,4vw) auto auto;padding:24px;width:min(310px,90vw);border:1px solid #ffffff22;border-radius:20px;background:#131317;color:white;box-shadow:0 12px 55px #0009;text-align:center;font:14px system-ui}.profile-menu::backdrop{background:#0005}.profile-menu>img{width:76px;height:76px;border-radius:50%}.profile-menu h2{margin:12px 0 4px;overflow-wrap:anywhere}.profile-menu p,.profile-menu small{color:#bbbcc7}.profile-menu button{display:block;width:100%;cursor:pointer;color:inherit;border:1px solid #ffffff12;background:#ffffff09;border-radius:12px;margin:6px 0;padding:11px}.profile-menu button:hover{background:#ffffff18}'
document.head.append(style)

function notify(message){
 const d=document.createElement('dialog')
 d.className='login-note'
 const text=document.createElement('p'),close=document.createElement('button')
 text.textContent=message;close.textContent='Entendi';close.onclick=()=>d.close()
 d.append(text,close);document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
login.onclick=()=>notify('O login com Discord estará disponível em breve. Você já pode explorar a biblioteca e salvar rascunhos na Comunidade.')
if(config.url&&config.key){

 client=account.client
 client.auth.onAuthStateChange((event,session)=>{
  user=session?.user
  const label=user?'Sair':'Entrar com Discord'
  if(login.querySelector('span'))login.querySelector('span').textContent=label
  login.setAttribute('aria-label',label);renderLogin()
  if($('hub')){
   $('notice').textContent=user?'Conectado como '+(user.user_metadata.full_name||'Criador'):'Entre com Discord para publicar suas criações.'
   $('publish').disabled=!user
  }
 })
 login.onclick=async()=>{
  if(user)return openProfile()
  login.disabled=true
  try{
   if(!user){
    const settings=await fetch(config.url+'/auth/v1/settings',{headers:{apikey:config.key},cache:'no-store'})
    if(!settings.ok)throw Error()
    if(!(await settings.json()).external?.discord)return notify('O login com Discord ainda está em configuração. Você pode salvar rascunhos neste dispositivo.')
   }
   const result=await client.auth.signInWithOAuth({provider:'discord',options:{redirectTo:new URL('comunidade/',root).href}})
   if(result.error)throw result.error
   if(!result.data)location.reload()
  }catch{notify('Não foi possível conectar ao Discord. Tente novamente.')}
  finally{login.disabled=false}
 }
 const sessionResult=await client.auth.getSession()
 if($('hub')&&sessionResult.data.session)import('./access.js?v=51').then(m=>m.panel(client)).then(()=>{if(location.hash==='#acessos')$('members')?.click()})
}
if($('hub'))init().catch(()=>{$('notice').textContent='Não foi possível carregar a comunidade. Tente novamente.'})
async function init(){
 let drafts=!client,active,file,dispose,rev=0
 const db=await new Promise((ok,no)=>{const req=indexedDB.open('kim-community',1);req.onupgradeneeded=()=>req.result.createObjectStore('drafts',{keyPath:'id'});req.onsuccess=()=>ok(req.result);req.onerror=no})
 const local=(op,arg)=>new Promise((ok,no)=>{const t=db.transaction('drafts','readwrite'),req=t.objectStore('drafts')[op](arg);t.oncomplete=()=>ok(req.result);t.onabort=no})
 const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
 for(let cat of ['Modelos 3D','Cabelos','Roupas','Faces','Acessórios','Capas','VFX',uiKind,'Outros']){
 $('kind').add(new Option(cat,cat));$('filterPosts').add(new Option(cat,cat))
 }
 if(uiSelected)$('filterPosts').value=uiKind
 const search=document.createElement('input')
 search.type='search';search.placeholder='Pesquisar interfaces';search.setAttribute('aria-label',search.placeholder)
 $('filterPosts').after(search)
 function filterUI(){
  search.hidden=$('filterPosts').value!==uiKind
  const query=search.hidden?'':search.value.trim().toLocaleLowerCase('pt-BR')
  const cards=[...$('feed').querySelectorAll('.kcard')]
  for(const card of cards)card.hidden=!card.querySelector('h3').textContent.toLocaleLowerCase('pt-BR').includes(query)
  $('uiEmpty')?.remove()
  if(cards.length&&cards.every(c=>c.hidden))$('feed').append(Object.assign(el('p','Nenhuma interface encontrada.'),{id:'uiEmpty'}))
 }
 search.oninput=filterUI
 async function refresh(){
 search.hidden=$('filterPosts').value!==uiKind
 $('feed').replaceChildren()
 $('drafts').textContent=drafts?'Ver publicações':'Meus rascunhos'
 let rows=[]
 if(drafts)rows=await local('getAll')
 else if(client){
 let {data,error}=await client.from('kim_posts').select('*').order('created_at',{ascending:false})
 if(error){$('feed').append(el('p','Falha ao carregar publicações.'));return}
 rows=data
 }
 for(let x of rows){
 if($('filterPosts').value&&x.kind!==$('filterPosts').value)continue
 let card=el('section','');card.className='kcard'
 let src=drafts?URL.createObjectURL(x.file):client.storage.from('kim-community').getPublicUrl(x.path).data.publicUrl
 if(!/\.glb$/i.test(x.file?.name||x.path)){let img=el('img','');img.src=src;img.alt=x.title;card.append(img)}
 card.append(el('small',x.kind+' · '+(drafts?'Rascunho local':x.author)),el('h3',x.title))
 let open=el(drafts?'button':'a',drafts?'Editar':'Baixar arquivo ↓');open.className='kb'
 if(drafts)open.onclick=()=>editor(x)
 else{open.href=src+'?download=1';open.rel='noopener'}
 card.append(open);$('feed').append(card)
 if(drafts||user?.id===x.owner){
 let del=el('button','Excluir');del.className='kb'
 del.onclick=async()=>{if(!confirm('Excluir esta criação?'))return
 if(drafts)await local('delete',x.id)
 else{let {error}=await client.from('kim_posts').delete().eq('id',x.id);if(error)return alert(error.message);await client.storage.from('kim-community').remove([x.path])}
 refresh()}
 card.append(del)
 }
 }
 if(!$('feed').children.length)$('feed').append(el('p',drafts?'Nenhum rascunho aqui. Use “Nova criação” para preparar uma peça.':client?'Ainda não há publicações nesta categoria.':'As publicações públicas ainda não estão disponíveis.'))
 filterUI()
 }
 function clear(){rev++;dispose?.();dispose=null;$('preview').replaceChildren();file=null}
 async function preview(f){
 clear();let id=rev
 if(!f)return
 $('feedback').textContent='Carregando prévia…'
 try{
 if(!f.size||f.size>20971520)throw Error()
 if(/\.glb$/i.test(f.name)){
 let {show}=await import('./preview32.js')
 let release=await show(f,$('preview'));if(id!==rev){release();return}dispose=release
 }else{
 if(!['image/png','image/jpeg','image/webp'].includes(f.type)||!(/\.(png|jpe?g|webp)$/i.test(f.name)))throw Error()
 let img=new Image();img.src=URL.createObjectURL(f);await img.decode();URL.revokeObjectURL(img.src);if(id!==rev)return;$('preview').append(img)
 }
 file=f;$('feedback').textContent=f.name
 }catch{$('feedback').textContent='Escolha uma imagem válida ou um GLB com texturas incorporadas de até 20 MB.'}
 }
 function editor(x){
 active=x?.id||crypto.randomUUID();$('post').reset();$('caption').value=x?.title||'';$('kind').value=x?.kind||$('filterPosts').value||'Modelos 3D'
 $('feedback').textContent='O rascunho fica salvo apenas neste navegador.';$('editor').showModal();preview(x?.file)
 }
 $('new').onclick=()=>editor();$('cancel').onclick=()=>$('editor').close();$('editor').onclose=clear
 $('asset').onchange=e=>preview(e.target.files[0])
 $('drafts').onclick=()=>{drafts=!drafts;refresh()};$('filterPosts').onchange=()=>{search.value='';const url=new URL(location.href);if($('filterPosts').value===uiKind)url.searchParams.set('cat','ui');else if(url.searchParams.get('cat')==='ui')url.searchParams.delete('cat');history.replaceState(null,'',url);refresh()}
 $('post').onsubmit=async e=>{
 e.preventDefault();let title=$('caption').value.trim(),kind=$('kind').value
 if(!file||!title){$('feedback').textContent='Preencha o título e aguarde uma prévia válida.';return}
 let button=e.submitter;button.disabled=true
 try{
 if(button.value==='publish'&&user){
 let path=user.id+'/'+crypto.randomUUID()+'.'+file.name.split('.').pop().toLowerCase()
 let bucket=client.storage.from('kim-community')
 let upload=await bucket.upload(path,file,{contentType:file.type||'model/gltf-binary'})
 if(upload.error)throw upload.error
 let {error}=await client.from('kim_posts').insert({owner:user.id,title,kind,path,author:user.user_metadata.full_name||user.user_metadata.name||'Criador'})
 if(error){await bucket.remove([path]);throw error}
 drafts=false
 }else{await local('put',{id:active,file,title,kind});drafts=true}
 $('filterPosts').value=kind===uiKind?uiKind:'';search.value='';$('editor').close();await refresh()
 }catch{$('feedback').textContent='Não foi possível salvar. Confira a conexão e o espaço disponível.'}finally{button.disabled=false}
 }
 if(!client)$('notice').textContent='Login com Discord e publicações em breve. Você pode testar a prévia e salvar rascunhos neste navegador.'
 refresh()
}
