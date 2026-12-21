// Regenerate after editing showcase.json, library.json, Ascendia or Ramen: node build-catalog.mjs
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const labels={bonecos:true,armas:true,vfx:true,roupas:true}
const [catalog,asc,library]=['showcase.json','ascendia/items.json','library.json'].map(p=>JSON.parse(readFileSync(p,'utf8')))
const ramenReady=readFileSync('ramen-data.js','utf8')
 const lookup=new Map(library.map(x=>[x.id,x]))
 const all=[]
 function classify(kind,c,a,n,asc){
  if(kind==='bonecos'){
   if(!asc&&a&&!['Sem identificação','Cenário e testes'].includes(a))return ['Personagens',a]
   if(['Animais','Montarias','Companheiros','Monstros e chefes'].includes(c))return ['Criaturas',c]
   if(c.startsWith('Natureza'))return ['Natureza',c.split('/')[1]]
   if(c.startsWith('Cenários')||c==='Mapa e NPCs')return ['Cenários',c.split('/')[1]||c]
   if(c.includes('efeitos')||c==='VFX')return ['Malhas de efeitos',/sword|blade|arrow|slash|dagger|weapon/i.test(n)?'Armas e cortes':/fire|flame|burn|lava|water|ice|snow|storm|wind|lightning/i.test(n)?'Elementos':/aura|magic|spell|rune|energy/i.test(n)?'Auras e magia':'Outras malhas']
   if(c==='Personagens'||c==='Skinned')return ['Personagens',asc?'Ascendia Online':'Outros personagens']
   return ['Objetos e acessórios',c.split('/').pop()]
  }
  if(kind==='armas')return [/espada|foice|machado|adaga|kunai/i.test(c)?'Lâminas':/arco|proj|shuriken/i.test(c)?'À distância':/lança|cajado|martelo/i.test(c)?'Hastes e impacto':'Outras armas',c==='Outras armas'?(asc?'Ascendia Online':'Coleção Kim'):c]
  if(kind==='roupas')return [/armadura|conjunto/i.test(c)?'Conjuntos':/capas|cabeça|cinto|acess|pescoço|escudo/i.test(c)?'Acessórios':'Peças de roupa',c==='Conjuntos'?(a||'Outros conjuntos'):c]
  if(c.startsWith('Integrados/'))return ['Efeitos de modelos',c.split('/')[1]]
  if(c.includes('/'))return c.split('/').slice(0,2)
  if(/aura|energia|poder/i.test(c))return ['Energia',c]
  if(/arma|combate|habilidade|movimento|projéteis/i.test(c))return ['Combate',c]
  if(/ambiente|natureza|fogo|vento|água/i.test(c))return ['Natureza',c]
  return [asc?'Técnicas especiais':'Outros efeitos',c||'Diversos']
 }
 for(const [id,x] of Object.entries(catalog)){
  const [kind,num]=id.split('-')
  if(!labels[kind])continue
  const l=lookup.get(id),stub=x.stub||{}
  const c=(kind==='vfx'?stub.tags?.[0]:stub.category)||l?.k?.[0]||stub.cat||'Outros'
  const img=kind+'/'+(['bonecos','roupas'].includes(kind)?'Visualizador/':'previews/')+num+(kind==='vfx'?'-poster':'')+'.webp'
  all.push({id,kind,n:x.n,source:x.a||'Kim Library',pack:x.pack,img,path:classify(kind,c,x.a,x.n,false),tags:[c,...(stub.tags||[])]})
 }
 for(const x of asc){
  const pic=x.pics?.[0]
  all.push({id:'asc-'+x.id,kind:x.k,n:x.n,pack:'free',source:'Ascendia Online',new:true,asc:x.id,model:x.model,pic,
   img:x.model?'ascendia/thumb/'+x.id+'.webp':pic?'ascendia/img/'+pic[0]+'.webp':'',path:classify(x.k,x.c,'',x.n,true),tags:[x.c]})
 }
 const ramen=await ramenReady
 for(const [key,n] of Object.entries(JSON.parse(ramen.slice(ramen.indexOf('{'),ramen.lastIndexOf('}')+1)))){
  all.push({id:'ramen-'+key,kind:'bonecos',n,ramen:key,img:'bonecos/ramen/'+key+'.webp',source:'Hanabira',pack:'free',new:true,path:['Objetos e acessórios','Ramen'],tags:[]})
 }

mkdirSync('catalog-index',{recursive:true})
for(const kind of Object.keys(labels)){
 const items=all.filter(x=>x.kind===kind)
 const details=asc.filter(x=>x.k===kind)
 writeFileSync('catalog-index/'+kind+'.json',JSON.stringify({items,details}))
}
const items=all.map(({kind,n,img,pic,model,path,asc})=>({kind,n,img,pic,model,path,asc}))
writeFileSync('catalog-index/home.json',JSON.stringify({items}))
