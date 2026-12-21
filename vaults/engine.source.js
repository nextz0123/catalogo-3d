import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {shape,surface} from './mesh.js'
import {effect} from './fx.js'
export {shape}
const base=new URL('../ascendia/',import.meta.url)
let index,clips
const loader=new T.TextureLoader()
async function mesh(id){
 const res=await fetch(new URL('mesh/'+id+'.gz',base))
 if(!res.ok)throw Error('Malha indisponível')
 let buf=await res.arrayBuffer()
 if(new Uint8Array(buf)[0]===31&&new Uint8Array(buf)[1]===139)
  buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const g=new T.BufferGeometry(),n=new DataView(buf).getUint32(0,true)
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,4,n*3),3))
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf,4+n*12,n*2),2))
 g.setAttribute('normal',new T.BufferAttribute(new Float32Array(buf,4+n*20,n*3),3))
 g.setIndex(new T.BufferAttribute(new Uint32Array(buf,4+n*32),1))
 g.center();g.computeBoundingBox()
 const size=g.boundingBox.getSize(new T.Vector3())
 g.scale(1/(size.x||1),1/(size.y||1),1/(size.z||1))
 return g
}

async function asc(id,signal){
 const parts=(await(index??=fetch(new URL('models.json',base)).then(r=>r.json())))[id],geo=new Map(),tex=new Map(),materials=[],group=new T.Group()
 function cleanup(){for(const r of [...geo.values(),...tex.values()])r.then(v=>v.dispose(),()=>{});materials.forEach(m=>m.dispose())}
 function texture(id,color){
  if(!id)return null
  if(!tex.has(id))tex.set(id,loader.loadAsync(new URL('img/'+id+'.webp',base).href).then(t=>{
   t.wrapS=t.wrapT=T.RepeatWrapping
   if(color)t.colorSpace=T.SRGBColorSpace
   return t
  }))
  return tex.get(id)
 }
 try{
 await Promise.all(parts.map(async ([key,m,a,s,col,opacity])=>{
  if(!geo.has(key))geo.set(key,mesh(key))
  const [geometry,map,normalMap,roughnessMap,metalnessMap]=await Promise.all([geo.get(key),...m.map((k,i)=>texture(k,i===0))])
  if(signal.aborted)return
  const mat=new T.MeshStandardMaterial({map,normalMap,roughnessMap,metalnessMap,metalness:metalnessMap?.55:0,roughness:roughnessMap?1:.72,color:map?0xffffff:new T.Color(...col),side:T.DoubleSide,transparent:opacity>0,opacity:1-opacity,alphaTest:.02})
  materials.push(mat)
  const b=new T.Mesh(geometry,mat)
  b.position.set(...a.slice(0,3))
  b.quaternion.setFromRotationMatrix(new T.Matrix4().set(...a.slice(3,6),0,...a.slice(6,9),0,...a.slice(9,12),0,0,0,0,1))
  b.scale.set(...s);group.add(b)
 }))
 }catch(err){cleanup();throw err}
 if(signal.aborted){cleanup();return}

 return group
}
function dispose(root){
 const seen=new Set()
 root.traverse(o=>{if(o.geometry)seen.add(o.geometry)
 for(const m of [o.material,o.original].flat())if(m){seen.add(m);for(const t of Object.values(m))if(t?.isTexture)seen.add(t)}})
 seen.forEach(v=>v.dispose());root.removeFromParent()
}
function env(scene,id){
 const floor=new T.Mesh(new T.CircleGeometry(14,72),new T.MeshStandardMaterial({color:0x101827,roughness:.65}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-1.52;floor.receiveShadow=true;scene.add(floor)
 if(id==='Ruínas'||id==='Bosque')for(let j=0;j<20;j++){
 const a=j*2.35,h=1.5+(j%5)*.8,r=6+j%4
 const p=new T.Mesh(id==='Ruínas'?new T.CylinderGeometry(.44,.55,h,7):new T.ConeGeometry(1.2,h,7),new T.MeshStandardMaterial({color:id==='Ruínas'?0x435064:0x174349}))
 p.position.set(Math.cos(a)*r,h/2-1.5,Math.sin(a)*r);scene.add(p)}
}
export function engine(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),canvas=renderer.domElement
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),lightmap=pmrem.fromScene(room).texture
 room.dispose();pmrem.dispose()
 let scene,camera,orbit,abort,model,root,events=[],cfg,hero,orb,shine,grid,axes,target,guide,anim,spin=false,autoDpr=1.4
 const rect=new ResizeObserver(()=>resize())
 function resize(){
  const w=canvas.parentElement?.clientWidth,h=canvas.parentElement?.clientHeight
  if(!w||!h||!camera)return
  camera.aspect=w/h
  const top=3.35;Object.assign(camera,{top,bottom:-top,left:-top*w/h,right:top*w/h})
  camera.updateProjectionMatrix();renderer.setSize(w,h,false)
 }
 function view(mode='Livre'){
  orbit?.dispose()
  camera=mode==='Ortográfica'?new T.OrthographicCamera(-4,4,3,-3,.01,100):new T.PerspectiveCamera(36,1,.05,110)
  camera.position.fromArray(({'Superior':[0,10,.01],'Terceira pessoa':[-6,2.4,4],'Cinema':[4,1,7]})[mode]||[.4,1.1,hero?7.2:cfg.distance?10:7.6])
  orbit=new OrbitControls(camera,canvas);orbit.minDistance=2;orbit.maxDistance=30;orbit.enableDamping=true;orbit.autoRotateSpeed=1.1;resize()
 }
 function quality(q){renderer.setPixelRatio(Math.min(devicePixelRatio,({Low:.65,Medium:1,High:1.55,Ultra:2})[q]||autoDpr));resize()}
 function clear(){abort?.abort();orbit?.dispose();rect.disconnect();if(scene)dispose(scene);model=anim=hero=null;events=[];canvas.remove()}
 function init(el,c,isHero=false){
  clear();hero=isHero;cfg=c;abort=new AbortController();scene=new T.Scene();scene.environment=lightmap;scene.environmentIntensity=.85
  root=new T.Group();scene.add(root)
  el.replaceChildren(canvas);rect.observe(el);view(c.camera);quality(c.quality)
  shine=new T.DirectionalLight(0xfffaf3,2.6);shine.position.set(-4,6,3);shine.castShadow=!hero
  scene.add(shine,new T.HemisphereLight(0xdce9ff,0x535f83,1.3))
  if(hero)return
  if(c.env!=='Transparente')env(scene,c.env)
  grid=new T.GridHelper(18,36,0x6683a3,0x2a394f);grid.position.y=-1.5;axes=new T.AxesHelper(2)
  target=new T.Group();guide=new T.Group();scene.add(grid,axes);root.add(target,guide)
  const bull=new T.Mesh(new T.CylinderGeometry(.53,.53,.15,18),new T.MeshStandardMaterial({color:0x84484a}));bull.rotation.z=1.57;target.add(bull)
  const pole=new T.Mesh(new T.BoxGeometry(.09,1.56,.09),new T.MeshStandardMaterial());pole.position.y=-.78;target.add(pole)
  guide.add(new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-.5,0,0),1,0x98ffcf))
  const hit=new T.Mesh(new T.SphereGeometry(.55,10,7),new T.MeshBasicMaterial({wireframe:true,color:0xff9a78}));hit.position.x=.5;guide.add(hit)
  const area=new T.Mesh(new T.RingGeometry(1.3,1.33,48),new T.MeshBasicMaterial({color:0xa8efff,side:2}));area.rotation.x=1.57;area.position.set(.5,-1.47,0);guide.add(area)
  events=c.events.map(e=>{const fx=effect(e);root.add(fx.g);return fx})
 }
 function core(el){
  init(el,{},true);orb=new T.Group();scene.add(orb)
  const heart=new T.Mesh(new T.IcosahedronGeometry(.66,0),new T.MeshStandardMaterial({color:0xa6e4ff,emissive:0x378aff,emissiveIntensity:1.5}));orb.add(heart)
  const glass=new T.Mesh(new T.DodecahedronGeometry(1.16),surface(6));orb.add(glass)
  orb.add(new T.LineSegments(new T.EdgesGeometry(glass.geometry),new T.LineBasicMaterial({color:0xc2ecff})))
  for(let i=0;i<4;i++){const o=new T.Mesh(new T.TorusGeometry(1.42+i*.14,i%2?.014:.045,10,100),i%2?surface(0):new T.MeshStandardMaterial({metalness:.85,roughness:.18}));orb.add(o)}
  const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1800},(_,i)=>Math.sin(i*173.2)*(1+i%21/9)),3));orb.add(new T.Points(dust,new T.PointsMaterial({color:0xbeebff,size:.018})))
  return(t,color,x,y)=>{heart.material.emissive.lerp(new T.Color(color),.07);orb.rotation.set(.28+y,.52+t*.19+x,-.21);orb.position.y=.09*Math.sin(t)
  orb.children.slice(3,7).forEach((o,j)=>o.rotation.set(1.15+j*.58,t*.24+j*.7,j*.6));orbit.update();renderer.render(scene,camera)}
 }
 async function load(el,c,a){
  init(el,c);const signal=abort.signal
  let obj,clip
  if(a?.clip!=null){
   clip=(await(clips??=fetch('../animacoes/motion.json').then(r=>r.json())))[a.clip]
   obj=new T.Group()
   for(const [size,j] of clip.parts)obj.add(new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color:[6655482,3490916,15199999,1384246,7471076][j]})))
   obj.scale.setScalar(.52);obj.position.y=-1.35
  }else if(a?.asc)obj=await asc(a.asc,signal)
  else if(a?.glb)obj=(await new GLTFLoader().loadAsync(a.glb)).scene
  else if(a)obj=shape(a.i)
  if(signal.aborted){if(obj)dispose(obj);return}
  model=new T.Group();root.add(model);anim=clip
  const stats={meshes:0,vertices:0,triangles:0,bones:0,parts:[]},mats=new Set(),tex=new Set()
  if(obj){
   if(!anim){
    const box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3()),s=2.75/(Math.max(...size.toArray())||1)
    stats.dim=size.toArray().map(n=>n.toFixed(2)).join(' × ')
    obj.position.sub(box.getCenter(new T.Vector3())).multiplyScalar(s);obj.scale.multiplyScalar(s);if(a.asc)obj.rotation.y=Math.PI
   }
   model.add(obj)
   obj.traverse(o=>{if(o.isBone)stats.bones++;if(!o.isMesh)return
   o.castShadow=true;o.original=o.material;stats.meshes++;stats.parts.push(o.name||'Malha '+stats.meshes)
   stats.vertices+=o.geometry.attributes.position.count;stats.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3
   for(const m of [o.material].flat()){mats.add(m);if(m.map)tex.add(m.map)}
   })
  }
  stats.materials=mats.size;stats.textures=tex.size
  style();return stats
 }
 function style(){
  let j=0;model?.traverse(o=>{if(!o.isMesh)return
   o.visible=!cfg.part||(++j===cfg.part)!==!!cfg.hide
   if(o.material!==o.original){o.material.map?.dispose();o.material.dispose()}
   const custom=()=>new T.MeshStandardMaterial({color:cfg.tint,metalness:cfg.metal,roughness:cfg.rough,opacity:cfg.alpha,transparent:cfg.alpha<1,emissive:cfg.tint,emissiveIntensity:cfg.emission})
   o.material=({'Arame':()=>new T.MeshBasicMaterial({wireframe:true,color:0xb3edff}),'Normais':()=>new T.MeshNormalMaterial(),'Sólido':()=>new T.MeshStandardMaterial(),'Personalizado':custom,'UV':()=>{const t=new T.DataTexture(new Uint8Array([0,44,77,255,255,255,255,255,255,255,255,255,0,44,77,255]),2,2);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(8,8);t.needsUpdate=true;return new T.MeshBasicMaterial({map:t})}})[cfg.mode]?.()||(cfg.material>=0?surface(cfg.material):o.original)
  })
 }
 function draw(time){
  if(!model)return
  const c=cfg,d=c.distance,p=time/c.duration,r=Math.min(1,Math.max(0,(p-.27)*3)),move=c.pose==='Avançar'?r:0
  renderer.toneMappingExposure=c.exposure
  shine.color.set(({Polar:0xc7e3ff,Âmbar:0xffac66,Lunar:0x9a83ff,Neutra:0xffffff,Rubi:0xff5368})[c.light])
  grid.visible=!!c.grid;axes.visible=!!c.axes;guide.visible=!!c.guide&&d>0;target.visible=d>0;target.position.x=d/2;guide.scale.x=d||1
  root.rotation.y=c.direction;model.scale.setScalar(c.scale);model.position.set((move-.5)*d,c.pose==='Elevar'?Math.sin(p*3.14)*.72:0,0)
  model.rotation.set(0,c.pose==='Girar'?p*6.283:0,c.pose==='Cortar'?.9-2.45*r:c.pose==='Avançar'?-.35*Math.sin(r*3.14):0)
  if(anim){
   const f=time%anim.duration/anim.duration*(anim.frames.length-1)
   model.children[0].children.forEach((o,j)=>{const a=anim.frames[Math.floor(f)][j],b=anim.frames[Math.ceil(f)][j];o.position.fromArray(a).lerp(new T.Vector3().fromArray(b),f%1);o.quaternion.fromArray(a,3).slerp(new T.Quaternion().fromArray(b,3),f%1)})
  }
  events.forEach(({g,tick},j)=>{const e=c.events[j],t=(time-e.start)/e.len
   g.visible=!e.off;if(!g.visible)return
   g.position.set(e.x+({'Origem':-d/2,'Destino':d/2,'Trajeto':d*(Math.min(1,Math.max(0,t*1.65))-.5),'Modelo':model.position.x}[e.anchor]||0),e.y,e.z);tick(t)})
  orbit.autoRotate=!!c.spin||c.camera==='Cinema';orbit.update()
  if(c.shake)camera.position.x+=Math.sin(time*94)*.09*Math.exp(-Math.abs(p-.62)*35)
  renderer.render(scene,camera)
 }
 return {canvas,core,draw,load,clear,view,style,quality,metrics:()=>renderer.info.render,adapt:()=>{autoDpr=Math.max(.65,autoDpr-.2);quality('Auto')}}
}