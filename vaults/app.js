import {assets,project,event,names,materials} from './data.js'
const $=id=>document.getElementById(id),el=(p,t,v='',cl='')=>{let b=document.createElement(t);b.className=cl;b.textContent=v;p.append(b);return b},btn=(p,v,f,c)=>Object.assign(el(p,'button',v,c),{onclick:f}),opt=(p,v,t)=>p.add(new Option(t,v)),say=t=>$('notice').textContent=t
const types={vfx:'VFX Vault',models:'3D Models Vault',skills:'Skills Vault',animations:'Animações',materials:'Materiais'},acc=['#64d6ff','#deedff','#b69bff'],key='kim.vaults.1'
const db=JSON.parse(localStorage.getItem(key)||'null')||{fav:[],seen:[],groups:[],saved:[]}
const persist=()=>localStorage.setItem(key,JSON.stringify(db))
assets.push(...await fetch('references.json').then(r=>r.json()),...db.saved)
const find=id=>assets.find(a=>a.id===id),live=a=>a&&!a.ref||a?.asc||a?.glb
const studio=$('studio'),cards=$('cards'),stage=$('stage'),type=$('type'),cat=$('cat'),q=$('q'),format=$('format'),sort=$('sort'),layout=$('layout'),groups=$('groups')
let page=0,group='',tone=acc[0],engine,coreDraw,visible=true,projectNow,playing=false,time=0,speed=1,loop=true,last=0,frames=0,since=0,fps=0,active,selected=0,undo=[],redo=[],serial=0
const init=import('./engine.js').then(m=>{engine=m.engine();coreDraw=engine.core($('core'))}).catch(()=>say('WebGL indisponível neste dispositivo. Use as fichas e imagens.'))
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe($('core'))
let x=0,y=0
$('core').onpointermove=e=>{x=e.offsetX/Math.max(1,$('core').clientWidth)-.5;y=e.offsetY/$('core').clientHeight-.5}
function frame(t){
 requestAnimationFrame(frame)
 if(t-last<29||document.hidden)return
 let dt=Math.min(.1,(t-last)/1000);last=t
 if(!studio.open){if(visible)coreDraw?.(document.documentElement.classList.contains('li-paused')?0:t/1000,tone,x,y+scrollY*.001);return}
 if(!projectNow||!engine)return
 if(playing){time+=dt*speed;if(time>=projectNow.duration){time=loop?0:projectNow.duration;playing=loop}}
 engine.draw(time)
 if($('clock'))$('clock').value=time
 if(++frames&&t-since>1200){fps=Math.round(frames*1000/(t-since));if(fps<19&&frames>5&&(!projectNow.quality||projectNow.quality==='Auto'))engine.adapt();since=t;frames=0}
 if($('read'))$('read').textContent=time.toFixed(2)+' s · '+fps+' fps'
}
requestAnimationFrame(frame)
async function download(slug){
 if(!window.kimAccount)await import('../start.js?v=52')
 const a=window.kimAccount
 if(!a?.signedIn){say('Entre com Discord e solicite a liberação deste Vault ao administrador.');$('login').focus();return}
 try{
 const {data,error}=await a.client.rpc('kim_vault_download',{slug})
 if(error||!data)throw error
 const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'application/zip'}))
 Object.assign(document.createElement('a'),{href:url,download:slug+'.zip'}).click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }catch{say('Download indisponível. Verifique a autorização deste Vault e a publicação do pacote.')}
}
for(const [i,k] of ['vfx','models','skills'].entries()){
 const p=el($('deck'),'article');p.style.setProperty('--a',acc[i]);p.onmouseenter=()=>tone=acc[i]
 const b=btn(p,'',()=>{type.value=k;group='';q.value='';reset();$('filters').scrollIntoView()},'open')
 el(b,'small','0'+(i+1)+'　 /　 '+assets.filter(a=>a.type===k).length+' RECURSOS')
 el(b,'img').src=find(['f11','m8','s0'][i]).img
 el(b,'strong',types[k]+' ↗');el(b,'span',['Partículas, energia e impactos','Armas, criaturas e objetos','Sequências de combate'][i])
 btn(p,'Baixar originais · ZIP',()=>download(k))
}
import('../start.js?v=52').then(()=>{
if(window.kimAccount?.role==='admin')for(const slug of ['models','skills','vfx']){
 const input=el($('notice'),'input');input.type='file';input.accept='.zip';input.hidden=true
 btn($('notice'),'Enviar '+slug,()=>input.click())
 input.onchange=async()=>{const f=input.files[0];if(!f||f.name!==slug+'.zip'||!confirm('Enviar '+f.name+' para o armazenamento privado?'))return
 const r=new FileReader();r.onload=async()=>{const {error}=await window.kimAccount.client.rpc('kim_vault_admin',{action:'upload',slug,archive:r.result.split(',')[1]});alert(error?'Falha ao enviar':'Pacote atualizado')};r.readAsDataURL(f)}
}
})
function picture(p,a){
 if(!a.img){el(p,'p','Ficha do catálogo ↗');return}
 if(a.pic?.[1]>1){const s=el(p,'span','','sheet'),[,n,f]=a.pic;s.style.backgroundImage='url("'+a.img+'")';s.style.backgroundSize=n*100+'%'
 if(!document.documentElement.classList.contains('li-paused'))s.animate(Array.from({length:n*n},(_,j)=>({backgroundPosition:j%n*100/(n-1)+'% '+Math.floor(j/n)*100/(n-1)+'%',easing:'steps(1)'})),{duration:n*n*1000/(f||12),iterations:Infinity})
 }else{const i=el(p,'img');i.loading='lazy';i.decoding='async';i.src=a.img;i.alt=a.name;i.onerror=()=>i.replaceWith('Imagem indisponível')}
}
function filters(){
 for(const [s,t,key] of [[cat,'Categorias','cat'],[format,'Formatos','format']]){
 s.replaceChildren();opt(s,'',t)
 for(const v of [...new Set(assets.filter(a=>!type.value||a.type===type.value).map(a=>a[key]))].sort())opt(s,v,v)
 }}
opt(type,'','Todos os Vaults');for(const k in types)opt(type,k,types[k])
function reset(){filters();page=0;render()}
function render(){
 groups.replaceChildren()
 const groupBtn=(id,label)=>btn(groups,label,()=>{group=id;page=0;render()},group===id?'active':'')
 groupBtn('','Tudo');groupBtn('fav','♡ Favoritos');groupBtn('seen','Histórico');groupBtn('new','Originais');groupBtn('saved','Minhas Skills')
 for(const g of db.groups)groupBtn(g.id,g.name)
 btn(groups,'+ Coleção',()=>{const name=prompt('Nome da coleção');if(name){db.groups.push({name,id:crypto.randomUUID(),ids:[]});persist();render()}})
 const collection=db.groups.find(g=>g.id===group)
 if(collection){btn(groups,'Renomear',()=>{collection.name=prompt('Nome',collection.name)||collection.name;persist();render()});btn(groups,'Duplicar',()=>{db.groups.push({...structuredClone(collection),id:crypto.randomUUID(),name:collection.name+' (2)'});persist();render()})}
 const ids=collection?.ids||({fav:db.fav,seen:db.seen,saved:db.saved.map(s=>s.id)})[group]
 let list=assets.filter(a=>(!ids||ids.includes(a.id))&&(group!=='new'||a.origin==='Kim Originals')&&(!type.value||a.type===type.value)&&(!cat.value||cat.value===a.cat)&&(!format.value||format.value===a.format)&&[a.name,a.cat,a.origin,a.format,types[a.type]].join(' ').toLowerCase().includes(q.value.toLowerCase()))
 if(sort.selectedIndex===1)list.sort((a,b)=>a.name.localeCompare(b.name));else if(sort.selectedIndex===2)list.sort((a,b)=>(b.bytes||0)-(a.bytes||0));else if(ids)list.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id))
 const u=new URL(location);for(const s of [type,cat,format,sort,layout,q])s.value?u.searchParams.set(s.id,s.value):u.searchParams.delete(s.id)
 u.searchParams.set('page',page);u.searchParams.set('group',group);history.replaceState(null,'',u)
 cards.className=layout.value;cards.replaceChildren();$('total').textContent=list.length?list.length.toLocaleString('pt-BR')+' recursos':'Nenhum recurso nesta seleção'
 for(const a of list.slice(page*24,page*24+24)){
 const p=el(cards,'article'),b=btn(p,'',()=>location.hash=a.id,'open')
 picture(b,a);el(b,'small',a.format+' · '+a.cat);el(b,'strong',a.name);el(b,'span',a.origin)
 btn(p,db.fav.includes(a.id)?'♥':'♡',()=>{db.fav=db.fav.includes(a.id)?db.fav.filter(v=>v!==a.id):[a.id,...db.fav];persist();render()},'fav').ariaLabel='Favoritar '+a.name
 if(db.groups.length){const s=el(p,'select');opt(s,'','Coleções ±');for(const g of db.groups)opt(s,g.id,(g.ids.includes(a.id)?'✓ ':'')+g.name);s.onchange=()=>{const g=db.groups.find(g=>g.id===s.value);if(!g)return;g.ids=g.ids.includes(a.id)?g.ids.filter(id=>id!==a.id):[a.id,...g.ids];persist();render()}}
 }
 $('pages').replaceChildren()
 for(const d of [-1,1])if(d<0?page>0:list.length>(page+1)*24)btn($('pages'),d<0?'← Anterior':'Próxima →',()=>{page+=d;render();$('filters').scrollIntoView()})
}
const params=new URLSearchParams(location.search);type.value=params.get('type')||'';filters()
for(const s of [cat,format,sort,layout,q]){if(params.has(s.id))s.value=params.get(s.id);s.oninput=()=>{page=0;render()}}
page=Math.max(0,+params.get('page')||0);group=params.get('group')||'';type.onchange=reset;render()
$('build').onclick=()=>location.hash='builder';$('play').onclick=()=>location.hash='s0'
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='k'&&!studio.open){e.preventDefault();q.focus()}if(e.code==='Space'&&document.activeElement===stage){e.preventDefault();playing=!playing}})
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi
function importSkill(raw){
 const value=JSON.parse(raw), safe=project({name:'Skill importada',type:'builder'})
 if(value.version!==1||!Array.isArray(value.events)||value.events.length>32||!finite(value.duration,.2,60))throw Error()
 if(value.model&&!assets.some(a=>a.id===value.model&&(a.clip!=null||a.type==='models'&&live(a))))throw Error()
 const copy=(obj,src)=>{
 for(const k of Object.keys(obj)){
 const v=src[k]
 if(typeof v!==typeof obj[k])continue
 if(typeof v==='number'&&!finite(v,-10000,10000))throw Error()
 if(typeof v==='string'&&v.length>100)throw Error()
 if(typeof v!=='object')obj[k]=v
 }}
 copy(safe,value)
 safe.events=value.events.map(e=>{
 if(!Number.isInteger(e.fx)||!names[e.fx]||!Number.isInteger(e.count)||!finite(e.count,0,3000)||!finite(e.len,.1,60)||!finite(e.start,0,safe.duration))throw Error()
 const out=event(e.fx);copy(out,e);out.off=!!e.off;return out
 })
 if(!Number.isInteger(safe.material)||!finite(safe.material,-1,7))throw Error()
 for(const k of ['grid','axes','spin','guide','shake'])safe[k]=!!value[k]
 return safe
}
function editActions(){
 const input=el(bar,'input');input.type='file';input.accept='.json';input.hidden=true
 btn(bar,'Importar preset',()=>input.click())
 input.onchange=async()=>{try{if(input.files[0].size>80000)throw Error();const next=importSkill(await input.files[0].text());snapshot();c=next;selected=0;time=0;refresh()}catch{info.textContent='Arquivo incompatível com o Skill Builder.'}}
 if(active.config||active.id==='builder')btn(bar,'Exportar meu preset',()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify({...c,version:1},null,2)],{type:'application/json'}))
 Object.assign(document.createElement('a'),{href:url,download:'meu-preset.json'}).click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 })
}
const tools=$('tools'),inspect=$('inspect'),tracks=$('tracks'),control=$('control'),info=$('info'),bar=$('bar')
let c
function snapshot(){undo.push(structuredClone(c));redo=[]}
function choose(p,label,obj,k,values,fn=refresh){
 const s=el(el(p,'label',label),'select')
 for(const v of values)Array.isArray(v)?opt(s,...v):opt(s,v,v)
 s.value=obj[k]??s.options[0]?.value
 s.onchange=()=>{snapshot();obj[k]=typeof obj[k]==='number'?+s.value:s.value;fn()}
 return s
}
function field(p,label,obj,k,min,max,step=.1){
 const l=el(p,'label',label),i=el(l,'input');i.type=min==null?'color':'number';i.value=obj[k]
 if(min!=null)Object.assign(i,{min,max,step})
 i.onchange=()=>{snapshot();obj[k]=min==null?i.value:Math.max(min,Math.min(max,+i.value));refresh()}
}
async function refresh(){
 const ticket=++serial
 projectNow=null
 for(const p of [tools,inspect,tracks,control])p.replaceChildren()
 const a=find(c.model)
 el(tools,'small','ASSET LIBRARY')
 choose(tools,'Modelo ou animação',c,'model',[['','Sem modelo'],...assets.filter(x=>x.type==='models'&&live(x)||x.clip!=null).map(x=>[x.id,x.name])],()=>{c.part=0;refresh()})
 choose(tools,'Movimento',c,'pose',['Guarda','Cortar','Avançar','Elevar','Girar'])
 choose(tools,'Superfície',c,'material',[[-1,'Original'],...materials.map((v,i)=>[i,v])],()=>{c.mode='Original';refresh()})
 choose(tools,'Ambiente',c,'env',['Estúdio','Ruínas','Bosque','Transparente'])
 choose(tools,'Luz',c,'light',['Polar','Âmbar','Lunar','Rubi','Neutra'])
 choose(tools,'Câmera',c,'camera',['Livre','Superior','Cinema','Terceira pessoa','Ortográfica'])
 choose(tools,'Qualidade',c,'quality',['Auto','Low','Medium','High','Ultra'])
 for(const [k,n] of Object.entries({spin:'Giro',grid:'Grade',axes:'Eixos',guide:'Trajeto e área',shake:'Tremor'}))btn(tools,n,()=>{c[k]=!c[k];refresh()},c[k]?'active':'')
 const pick=el(tools,'select');names.forEach((v,i)=>opt(pick,i,v))
 function add(start){snapshot();c.events.push(event(+pick.value,start,Math.min(2,c.duration-start)));selected=c.events.length-1;refresh()}
 const plus=btn(tools,'+ Adicionar VFX',()=>add(0));plus.draggable=true;plus.ondragstart=e=>e.dataTransfer.setData('text/plain','novo')
 btn(control,'Executar',()=>{time=0;playing=true});btn(control,playing?'Pausar':'Continuar',e=>{playing=!playing;e.currentTarget.textContent=playing?'Pausar':'Continuar'})
 btn(control,'Parar',()=>{playing=false;time=0});btn(control,'Loop',e=>{loop=!loop;e.currentTarget.classList.toggle('active',loop)},loop?'active':'')
 const rate=el(control,'select');for(const v of [.25,.5,1,2])opt(rate,v,v+'×');rate.value=speed;rate.onchange=()=>speed=+rate.value
 const clock=el(control,'input');Object.assign(clock,{type:'range',max:c.duration,min:0,step:.01,value:time,id:'clock'});clock.oninput=()=>{time=+clock.value;playing=false}
 el(control,'small').id='read'
 el(tracks,'small','TIMELINE · ARRASTE PARA MOVER')
 tracks.ondragover=e=>e.preventDefault()
 tracks.ondrop=e=>{e.preventDefault();const v=e.dataTransfer.getData('text/plain'),t=Math.max(0,Math.min(c.duration-.1,(e.clientX-tracks.getBoundingClientRect().left)/tracks.clientWidth*c.duration));if(v==='novo')add(t);else if(c.events[+v]){snapshot();c.events[+v].start=+t.toFixed(2);refresh()}}
 for(const [j,e] of c.events.entries()){
 const b=btn(tracks,(e.off?'○ ':'')+names[e.fx],()=>{selected=j;refresh()},selected===j?'active':'')
 b.style.marginLeft=e.start/c.duration*100+'%';b.style.width=Math.max(2,Math.min(e.len,c.duration-e.start)/c.duration*100)+'%';b.draggable=true;b.ondragstart=ev=>ev.dataTransfer.setData('text/plain',j)
 }
 el(inspect,'small','INSPECTOR')
 field(inspect,'Duração (s)',c,'duration',.2,60);field(inspect,'Distância',c,'distance',0,10);field(inspect,'Direção (rad)',c,'direction',-6.3,6.3)
 const e=c.events[selected]
 if(e){
 el(inspect,'strong',names[e.fx]);choose(inspect,'Vínculo',e,'anchor',['Centro','Modelo','Origem','Trajeto','Destino'])
 for(const [k,n,lo,hi,st] of [['color','Cor'],['accent','Luz'],['start','Início',0,c.duration],['len','Duração',.1,60],['size','Escala',.1,5],['endSize','Escala final ×',.1,5],['x','X',-8,8],['y','Y',-8,8],['z','Z',-8,8],['turn','Rotação',-7,7],['count','Partículas',0,3000,1],['gravity','Gravidade',-5,5],['spread','Dispersão',0,5],['glow','Brilho',0,6],['opacity','Opacidade',0,1],['seed','Semente',1,9999,1]])field(inspect,n,e,k,lo,hi,st)
 btn(inspect,e.off?'Ativar':'Desativar',()=>{snapshot();e.off=!e.off;refresh()});btn(inspect,'Variar',()=>{snapshot();e.seed=Math.floor(Math.random()*9999);e.color='#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');refresh()})
 if(selected>0)btn(inspect,'Subir faixa',()=>{snapshot();c.events.splice(selected,1);c.events.splice(--selected,0,e);refresh()})
 btn(inspect,'Duplicar',()=>{snapshot();c.events.push({...e});selected=c.events.length-1;refresh()});btn(inspect,'Remover',()=>{snapshot();c.events.splice(selected,1);selected=0;refresh()})
 }
 field(inspect,'Exposição',c,'exposure',.1,4)
 if(a){field(inspect,'Escala do modelo',c,'scale',.1,6);choose(inspect,'Visualização',c,'mode',['Original','Sólido','Arame','Normais','UV','Personalizado'])
 if(c.mode==='Personalizado'){field(inspect,'Cor',c,'tint');for(const [k,n] of Object.entries({metal:'Metal',rough:'Rugosidade',emission:'Emissão',alpha:'Opacidade'}))field(inspect,n,c,k,0,1)}}
 info.textContent='Preparando cena…'
 try{
 const stats=await engine.load(stage,c,a)
 if(ticket!==serial||!stats)return
 projectNow=c
 info.textContent=a?[stats.meshes+' malhas',stats.vertices+' vértices',stats.triangles+' triângulos',stats.materials+' materiais',stats.textures+' texturas',stats.bones+' bones',stats.dim,a.bytes&&a.bytes+' bytes'].filter(Boolean).join(' · '):'Tempos e alcance de demonstração'
 if(a){c.part??=0;choose(inspect,'Isolar peça',c,'part',[[0,'Todas'],...stats.parts.map((v,i)=>[i+1,v])]);btn(inspect,c.hide?'Isolar':'Ocultar peça',()=>{c.hide=!c.hide;refresh()})}
 }catch(err){console.error(err);info.textContent='Prévia 3D indisponível. Tente outro modelo.'}
}
async function route(){
 const id=location.hash.slice(1)
 if(!id){if(studio.open)studio.close();return}
 const a=find(id)|| (id==='builder'?{id,name:'Minha Skill',type:'builder'}:null)
 if(!a)return
 if(id!=='builder'){db.seen=[id,...db.seen.filter(x=>x!==id)].slice(0,80);persist()}
 active=a;await init;coreDraw=null;engine?.clear();projectNow=null
 if(!studio.open)studio.showModal()
 for(const p of [stage,tools,inspect,bar,control,tracks,info])p.replaceChildren()
 el(bar,'strong',a.name);btn(bar,'Fechar ×',()=>studio.close());btn(bar,'Tela cheia',()=>document.fullscreenElement?document.exitFullscreen():studio.requestFullscreen())
 if(a.url)el(bar,'a','Ficha original ↗').href=a.url
 if(!live(a)||!engine){picture(stage,a);info.textContent=a.format+' · '+a.cat+' · '+a.origin;return}
 editActions()
 function reset(){c=structuredClone(a.config||project(a));if(a.clip!=null){c.model=a.id;c.duration=a.duration}time=0;selected=0;playing=!document.documentElement.classList.contains('li-paused');refresh()}
 undo=[];redo=[]
 for(const [label,from,to] of [['Desfazer',undo,redo],['Refazer',redo,undo]])btn(bar,label,()=>{if(from.length){to.push(c);c=from.pop();selected=0;refresh()}})
 btn(bar,'Redefinir',()=>{snapshot();reset()})
 btn(bar,'Salvar como Skill',()=>{
 const name=prompt('Nome da nova Skill',c.name);if(!name)return
 const item={id:crypto.randomUUID(),name,type:'skills',cat:'Minhas Skills',config:structuredClone({...c,name}),format:'Timeline',origin:'Neste dispositivo'}
 try{item.img=engine.canvas.toDataURL("image/webp",.55)}catch{};db.saved.unshift(item);assets.unshift(item);persist();render();location.hash=item.id
 })
 if(a.config)btn(bar,'Copiar meu preset',async e=>{await navigator.clipboard.writeText(JSON.stringify(c));e.target.textContent='Copiado'})
 reset()
}
studio.onclose=()=>{serial++;projectNow=null;history.replaceState(null,'',location.pathname+location.search);if(engine)coreDraw=engine.core($('core'));render()}
addEventListener('hashchange',route);route()
