export async function panel(client){
 const {data:role}=await client.rpc('kim_role')
 if(role!=='admin'||document.querySelector('#members'))return
 const make=(tag,text,parent)=>{const a=document.createElement(tag);a.textContent=text;parent.append(a);return a}
 const entry=make('button','Painel ADM',document.querySelector('#hub'));entry.id='members'
 document.querySelector('#new').before(entry)
 const box=make('dialog','',document.body);box.id='kimAccess'
 make('style',`#kimAccess{background:#101015;color:white;border:1px solid #363640;border-radius:20px;padding:24px;width:min(520px,88vw);max-height:76vh;font:14px system-ui}#kimAccess::backdrop{background:#000b;backdrop-filter:blur(5px)}#kimAccess button,#members,#kimAccess input{background:#22222b;color:white;padding:10px 14px;border:1px solid #44444c;border-radius:12px;cursor:pointer}#kimAccess input{width:100%;box-sizing:border-box;cursor:text}#kimAccess article{border-top:1px solid #ffffff20;display:flex;align-items:center;justify-content:space-between;padding:15px 0;gap:12px}#kimAccess small{display:block;color:#aaaabc;margin-top:5px}#kimAccess button:disabled{opacity:.55}`,document.head)
 make('button','Fechar',box).onclick=()=>box.close()
 make('h2','Administração · Kim Library',box)
 make('style',`#kimAccess{width:min(920px,94vw);max-height:86dvh;background:#10121b}#kimAccess h2{font-size:26px;letter-spacing:-.7px}#kimAccess .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px;margin:18px 0}#kimAccess .stats div{padding:16px;background:#1a2030;border-radius:14px;font-size:23px;font-weight:650}#kimAccess small{font-size:12px;font-weight:450}#kimAccess img{width:50px;height:50px;border-radius:50%;object-fit:cover}#kimAccess article{flex-wrap:wrap}#kimAccess article strong{flex:1;min-width:145px;overflow-wrap:anywhere}#kimAccess a{color:#abcaff;font-size:13px}#kimAccess select{padding:10px;color:white;background:#202333;border:1px solid #ffffff20;border-radius:12px}#kimAccess nav{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0}#kimAccess button:hover{background:#353950}#kimAccess button:first-child{float:right}#kimAccess article section{max-width:100%}#kimAccess .initial{display:grid;place-items:center;height:48px;width:48px;border-radius:50%;background:#36476a;font-size:20px}`,document.head)
 const stats=make('div','',box);stats.className='stats'
 const nav=make('nav','',box)
 const filter=make('select','',nav);filter.ariaLabel='Filtrar acesso'
 for(const t of ['Todas as contas','Administradores','Acesso completo','Packs individuais','Gratuito'])make('option',t,filter)
 const reload=make('button','Atualizar',nav)
 make('a','Preços e packs ↗',nav).href='../loja/#precos'
 make('a','Packs grátis ↗',nav).href='../packs/'
 const note=make('small','',box)
 const input=make('input','',box);input.placeholder='Buscar por nome ou ID do Discord'
 const msg=make('p','',box),list=make('section','',box)
 let people=[],vaults
 function show(){
 list.replaceChildren()
 const kind=p=>p.is_owner?1:p.access_full?2:p.packs.length?3:4
 stats.replaceChildren()
 for(let i=0;i<5;i++){
  const total=i?people.filter(p=>kind(p)===i).length:people.length
  make('small',filter.options[i].text,make('div',total,stats))
 }
 const rows=people.filter(p=>!filter.selectedIndex||kind(p)===filter.selectedIndex).filter(p=>(p.username+' '+p.discord_id).toLowerCase().includes(input.value.toLowerCase()))
 msg.textContent=rows.length+' de '+people.length+' contas · Permissões salvas no Supabase'
 for(const p of rows){
 const row=make('article','',list)
 const badge=make('span',(p.username||'?').slice(0,1).toUpperCase(),row);badge.className='initial'
 const url=p.avatar_url||p.picture||''
 if(/^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net)\/(avatars|embed\/avatars)\//.test(url)){
  const img=make('img','',row);img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer'
  img.onload=()=>badge.remove()
  img.onerror=()=>img.remove();img.src=url
 }
 const name=make('strong',p.username||'Conta Discord',row)
 if(/^\d{15,22}$/.test(p.discord_id)){
  const link=make('a','Ver perfil no Discord ↗',make('small','',name))
  link.href='https://discord.com/users/'+p.discord_id;link.target='_blank';link.rel='noopener noreferrer'
 }
 for(const [key,label] of [['created_at','Cadastro'],['last_sign_in_at','Último login']]){
  if(p[key])make('small',label+' · '+new Date(p[key]).toLocaleString('pt-BR'),name)
 }
 make('small',p.discord_id,name)
 if(p.is_owner)make('span','Administrador',row)
 const controls=make('section','',row)
 controls.style.cssText='display:grid;gap:6px;min-width:175px'
 const b=make('button',p.access_full?'Revogar acesso total':'Liberar acesso total',controls)
 const vaultBox=make('details','',controls)
 make('summary','Vaults · downloads',vaultBox)
 if(!vaults)make('small','Permissões de Vaults indisponíveis',vaultBox)
 else for(const slug of ['models','vfx','skills','characters','creatures','nature']){
  const line=make('label','',vaultBox);line.style.cssText='display:flex;align-items:center;gap:8px'
  const toggle=make('input','',line);toggle.type='checkbox';toggle.style.width='18px'
  toggle.checked=vaults.some(g=>g.uid===p.uid&&g.slug===slug)
  make('span',({models:'Modelos 3D',vfx:'VFX',skills:'Skills',characters:'Personagens',creatures:'Criaturas',nature:'Natureza'})[slug],line)
  toggle.onchange=async()=>{
   toggle.disabled=true
   const {error}=await client.rpc('kim_vault_admin',{action:toggle.checked?'grant':'revoke',target:p.uid,slug})
   toggle.disabled=false
   if(error){toggle.checked=!toggle.checked;note.textContent='Alteração recusada pelo servidor.';return}
   vaults=vaults.filter(g=>g.uid!==p.uid||g.slug!==slug)
   if(toggle.checked)vaults.push({uid:p.uid,slug})
   note.textContent='Permissão atualizada · '+slug
  }
 }
 if(p.is_owner){b.remove();continue}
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
   show()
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
 filter.onchange=input.oninput=show
 reload.onclick=()=>entry.click()
 entry.onclick=async()=>{
 if(!box.open)box.showModal();stats.replaceChildren();note.textContent="";filter.selectedIndex=0;list.replaceChildren();people=[];input.value='';msg.textContent='Carregando contas…'
 const res=await client.rpc('kim_people')
 if(res.error){msg.textContent='Não foi possível consultar os acessos.';return}
 const grants=await client.rpc('kim_pack_members')
 if(grants.error){msg.textContent='Não foi possível consultar os packs.';return}
 vaults=(await client.rpc('kim_vault_admin',{action:'list'})).data
 const profiles=await client.rpc('kim_admin_profiles')
 const extra=new Map((profiles.data||[]).map(x=>[x.uid,x]))
 note.textContent=profiles.error?'Fotos e datas dependem da integração de perfis no servidor. Use o link do Discord para abrir cada perfil.':'As fotos e datas refletem o último login registrado pelo site.'
 people=res.data.map(p=>({...p,...extra.get(p.uid),packs:grants.data.filter(g=>g.member_id===p.uid).map(g=>g.slug)}));show()
 }
 client.auth.onAuthStateChange((_,session)=>{if(!session){entry.remove();box.remove()}})
}
