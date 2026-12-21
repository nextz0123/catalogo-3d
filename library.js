const $=s=>document.querySelector(s),root=new URL('.',import.meta.url),url=p=>new URL(p,root).href
const base='https://nextz0123.github.io/catalogo-3d/',local=s=>s.replace(base,root.href)
const el=(tag,text='',cls='')=>Object.assign(document.createElement(tag),{textContent:text,className:cls})
const btn=(label,fn)=>Object.assign(el('button',label,'kb'),{onclick:fn})
const link=(text,path)=>Object.assign(el('a',text,'kb'),{href:url(path)})
const row=(...nodes)=>{let r=el('div','','kr');r.append(...nodes);return r}
const data=await fetch(url('library.json')).then(r=>r.json()),map=new Map(data.map(x=>[x.id,x]))
const type=x=>x.id.split('-')[0],page=x=>type(x)+'/'+(type(x)==='bonecos'?location.search:'')+'#'+x.id.split('-')[1]
const info=x=>fetch(url('vault/items/'+x.id+'.json')).then(r=>r.json()).then(j=>j.item)
const status=x=>({available:x.d?'Adaptado':'Completo',partial:'Parcial',unavailable:'Sem malha',engine_specific:'Roblox'})[x.s]
function copy(label,text){
 return btn(label,async e=>{let b=e.currentTarget
 try{await navigator.clipboard.writeText(text);b.textContent='Copiado ✓';setTimeout(()=>b.textContent=label,1700)}
 catch{prompt('Copie o texto',text)}})
}
async function details(x){
 let d=el('dialog','','kpanel'),top=row(el('strong',x.n),btn('Fechar ×',()=>d.close()))
 d.append(top,el('p',[status(x),x.d?'Adaptado':'',x.a,x.c,...x.k].filter(Boolean).join(' · ')))
 document.body.append(d);d.showModal();d.onclose=()=>d.remove()
 if(x.t){
 let dl=el('dl')
 x.t.forEach((v,i)=>dl.append(el('dt',['Peças no GLB','Vértices','Triângulos','Texturas','Rigs','Animações'][i]),el('dd',v.toLocaleString('pt-BR'))))
 d.append(dl)
 }
 try{
 let item=await info(x),actions=row()
 for(let a of item.downloads){
 let l=link((a.format==='json'?a.role:a.format.toUpperCase())+' ↓ '+(a.bytes/1048576).toFixed(2)+' MB',local(a.url));l.download='';actions.append(l)
 }
 let promptText=['Use '+x.n+' como referência para uma criação original. Consulte '+item.details_url,'Verifique a disponibilidade e os avisos de qualidade.',...Object.values(item.references.views||{thumb:item.references.thumbnail}),...item.downloads.map(a=>a.url),base+'skills/kim-library-'+(x.s==='engine_specific'?'vault':'modeling')+'/SKILL.md',x.t?'Compare proporções e materiais de frente, perfil e costas.':'Confira os componentes e a prévia do efeito.'].join('\n')
 d.append(el('p',item.quality.notes.join(' ')),actions,row(copy('Copiar link',base+page(x)),copy('Usar como referência de IA',promptText),link('Abrir em 3D',page(x))))
 if(item.vfx)d.append(el('p',Object.entries(item.vfx.component_counts).map(([k,v])=>k+' × '+v).join(' · ')))
 }catch{d.append(el('p','Falha ao carregar downloads. Abra a ficha novamente.'))}
}
const grid=$('.catalog-grid')
if(grid||window.kimOpenItem){
 let folder=location.pathname.split('/').filter(Boolean).pop()
 const current=()=>map.get(folder+'-'+location.hash.slice(1))
 let bar=$('.dialog-top');bar.firstChild.textContent=''
 bar.prepend(btn('Ficha e downloads',()=>details(current())),btn('Link ↗',()=>{let x=current();if(x)navigator.clipboard.writeText(base+page(x)).then(()=>{bar.children[1].textContent='Copiado';setTimeout(()=>bar.children[1].textContent='Link ↗',1300)})}))
 function direct(){
 let b=[...grid.children].findIndex(b=>b.dataset.id===window.requestedItem)
 if(window.requestedItem&&b>=0&&grid.children[b]){window.requestedItem='';grid.children[b].click()}
 }
 if(grid)new MutationObserver(direct).observe(grid,{childList:true});if(grid)direct()
 $('.model-dialog').addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search))
 if(grid)window.addEventListener('hashchange',()=>{window.requestedItem=location.hash.slice(1);direct()})
}

