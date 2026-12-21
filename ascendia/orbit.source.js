import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const base=new URL('./',import.meta.url)
const models=fetch(new URL('models.json',base)).then(r=>r.json())
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(1)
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
export async function show(stage,id,signal,thumb=false){
 const parts=(await models)[id],geo=new Map(),tex=new Map(),materials=[]
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.01,1000),group=new T.Group()
 const light=new T.DirectionalLight(0xfff0df,2.1)
 light.position.set(-3,5,-4)
 scene.add(light,new T.HemisphereLight(0xffffff,0xacc4e7,2.1),group)
 const cleanup=()=>{for(const r of [...geo.values(),...tex.values()])r.then(v=>v.dispose(),()=>{});materials.forEach(m=>m.dispose())}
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
 const box=new T.Box3().setFromObject(group)
 group.position.sub(box.getCenter(new T.Vector3()))
 const scale=5/(box.getSize(new T.Vector3()).length()||1)
 group.scale.setScalar(scale);group.position.multiplyScalar(scale)
 camera.position.set(-2.7,1.05,-7.75);camera.lookAt(0,0,0)
 const canvas=renderer.domElement
 function resize(){
  let w=thumb?360:stage.clientWidth,h=thumb?360:stage.clientHeight
  if(!w||!h)return
  camera.aspect=w/h;camera.zoom=Math.min(w/h,1);camera.updateProjectionMatrix()
  renderer.setSize(w,h);renderer.render(scene,camera)
 }
 if(thumb){resize();const url=canvas.toDataURL('image/webp',.86);cleanup();return url}
 stage.replaceChildren(canvas)
 const controls=new OrbitControls(camera,canvas)
 controls.enableDamping=true;controls.minDistance=1;controls.maxDistance=32
 controls.saveState()
 const observer=new ResizeObserver(resize);observer.observe(stage);resize()
 renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)})
 signal.addEventListener('abort',()=>{renderer.setAnimationLoop(null);observer.disconnect();controls.dispose();canvas.remove();cleanup()},{once:true})
 return controls
}