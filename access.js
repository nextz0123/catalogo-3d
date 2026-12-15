export async function panel(client){
 const {data:role}=await client.rpc('kim_role')
 if(role!=='admin'||document.querySelector('#members'))return
 const make=(tag,text,parent)=>{const a=document.createElement(tag);a.textContent=text;parent.append(a);return a}
 const entry=make('button','Acessos',document.querySelector('#hub'));entry.id='members'
 document.querySelector('#new').before(entry)
 const box=make('dialog','',document.body);box.id='kimAccess'
 make('style',`#kimAccess{background:#101015;color:white;border:1px solid #363640;border-radius:20px;padding:24px;width:min(520px,88vw);max-height:76vh;font:14px system-ui}#kimAccess::backdrop{background:#000b;backdrop-filter:blur(5px)}#kimAccess button,#members,#kimAccess input{background:#22222b;color:white;padding:10px 14px;border:1px solid #44444c;border-radius:12px;cursor:pointer}#kimAccess input{width:100%;box-sizing:border-box;cursor:text}#kimAccess article{border-top:1px solid #ffffff20;display:flex;align-items:center;justify-content:space-between;padding:15px 0;gap:12px}#kimAccess small{display:block;color:#aaaabc;margin-top:5px}#kimAccess button:disabled{opacity:.55}`,document.head)
 make('button','Fechar',box).onclick=()=>box.close()
 make('h2','Acessos ao vault',box)
 const input=make('input','',box);input.placeholder='Buscar por nome ou ID do Discord'
 const msg=make('p','',box),list=make('section','',box)
 let people=[]
 function show(){
 list.replaceChildren()
 const rows=people.filter(p=>(p.username+' '+p.discord_id).toLowerCase().includes(input.value.toLowerCase()))
 msg.textContent=rows.length+' de '+people.length+' contas · Permissões salvas no Supabase'
 for(const p of rows){
 const row=make('article','',list),name=make('strong',p.username,row)
 make('small',p.discord_id,name)
 if(p.is_owner){make('span','Administrador',row);continue}
 const controls=make('section','',row)
 controls.style.cssText='display:grid;gap:6px;min-width:175px'
 const b=make('button',p.access_full?'Revogar acesso total':'Liberar acesso total',controls)
 const group=make('details','',controls)
 make('summary','Packs individuais ('+p.packs.length+')',group).style.cursor='pointer'
 if(p.access_full)make('small','O acesso total já inclui todos os packs. As liberações individuais permanecem após revogar o total.',group)
 for(const [slug,label] of Object.entries(window.kimAccount.names)){
  const line=make('label','',group);line.style.cssText='display:flex;align-items:center;gap:6px;margin:9px 0'
  const toggle=make('input','',line);toggle.type='checkbox';toggle.style.cssText='width:16px;height:16px;accent-color:#ffc677'
  toggle.checked=p.packs.includes(slug);make('span',label,line)
  toggle.onchange=async()=>{
   const allowed=toggle.checked
   toggle.disabled=true
   const {error}=await client.rpc('kim_pack_grant',{target:p.uid,slug,allowed})
   toggle.disabled=false
   if(error){toggle.checked=!allowed;msg.textContent='Não foi possível salvar.';return}
   p.packs=allowed?[...p.packs,slug]:p.packs.filter(k=>k!==slug)
   group.querySelector('summary').textContent='Packs individuais ('+p.packs.length+')'
   msg.textContent=label+(allowed?' liberado para ':' revogado para ')+p.username
  }
 }
 b.onclick=async()=>{
 b.disabled=true
 const {error}=await client.rpc('kim_allow',{target:p.uid,allowed:!p.access_full})
 if(error){msg.textContent='Falha ao salvar. Tente novamente.';b.disabled=false;return}
 p.access_full=!p.access_full;show()
 }
 }
 }
 input.oninput=show
 entry.onclick=async()=>{
 box.showModal();list.replaceChildren();people=[];input.value='';msg.textContent='Carregando contas…'
 const res=await client.rpc('kim_people')
 if(res.error){msg.textContent='Não foi possível consultar os acessos.';return}
 const grants=await client.rpc('kim_pack_members')
 if(grants.error){msg.textContent='Não foi possível consultar os packs.';return}
 people=res.data.map(p=>({...p,packs:grants.data.filter(g=>g.member_id===p.uid).map(g=>g.slug)}));show()
 }
 client.auth.onAuthStateChange((_,session)=>{if(!session){entry.remove();box.remove()}})
}
