import * as T from 'three'
export function mount(el){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,80)
 camera.position.z=9
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.transmissionResolutionScale=.65
 const studio=document.createElement('canvas');studio.width=1024;studio.height=512
 const ctx=studio.getContext('2d')
 ctx.fillStyle='#070a10';ctx.fillRect(0,0,1024,512)
 for(const [x,y,w,h,c] of [[0,70,1024,55,'#fafcff'],[0,395,1024,32,'#92c4ff'],[130,50,65,260,'white'],[355,155,15,190,'#9ccfff'],[490,135,125,175,'white'],[700,175,82,120,'#597b9e'],[850,110,14,290,'white']]){
 ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const env=new T.CanvasTexture(studio);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 scene.environment=env;scene.environmentIntensity=2.3
 const logo=new T.Group();scene.add(logo)
 const crystal=new T.MeshPhysicalMaterial({color:0xc2e3ff,metalness:.22,roughness:.105,transmission:.83,ior:1.55,thickness:1.7,clearcoat:1,dispersion:.08})
 const silver=new T.MeshStandardMaterial({color:0xbbd8ed,metalness:.98,roughness:.18})
 const shapes=[[[0,5],[10,0],[10,14],[5,19],[10,25],[10,33],[5,38],[0,38]],[[8,19],[26,1],[38,1],[20,19]],[[13,22],[25,22],[39,38],[27,38]]]
 for(const points of shapes){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2((x-19.5)/10,(19-y)/10)))
 for(const [z,d,b,m] of [[-.41,.06,.025,silver],[-.21,.56,.078,crystal]]){
 const mesh=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelSegments:6,bevelThickness:b,bevelSize:b}),m)
 mesh.position.z=z;logo.add(mesh)
 }}
 const key=new T.DirectionalLight(0xd3ebff,3);key.position.set(-4,6,6);scene.add(key)
 let visible=false,frame=0,last=0,spin=-.44,tilt=.12,drag=null,dx=0,dy=0,clock=0,dirty=true
 const paused=()=>document.documentElement.classList.contains('li-paused')
 function wake(){if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 function draw(now){
 frame=0
 if(!visible||document.hidden)return
 if(now-last<31){wake();return}
 last=now
 const moving=!paused()
 if(moving)clock+=.026
 const y=spin+(moving?Math.sin(clock*.58)*.18+dx*.33:0),x=tilt+(moving?dy*.29+scrollY*.0006:0)
 logo.rotation.y+=(y-logo.rotation.y)*(moving?.1:1);logo.rotation.x+=(x-logo.rotation.x)*(moving?.1:1)
 logo.rotation.z=.085+Math.sin(clock*.67)*.035;logo.position.y=Math.sin(clock)*.105
 if(moving||dirty)renderer.render(scene,camera)
 dirty=false
 if(moving)wake()
 }
 function update(){dirty=true;wake()}
 const resize=new ResizeObserver(()=>{
 let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,w<460?1.2:1.55));renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.position.z=9.6/Math.min(1,camera.aspect);camera.updateProjectionMatrix();update()})
 resize.observe(el)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(el)
 new MutationObserver(update).observe(document.documentElement,{attributeFilter:['class']})
 document.addEventListener('visibilitychange',update)
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY,spin,tilt];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
 const r=el.getBoundingClientRect();dx=(e.clientX-r.left)/r.width-.5;dy=(e.clientY-r.top)/r.height-.5
 if(drag){spin=drag[2]+(e.clientX-drag[0])*.012;tilt=drag[3]+(e.clientY-drag[1])*.009}update()}
 el.onpointerleave=()=>{dx=dy=0}
 el.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag[0])<4)spin+=paused()?1:Math.PI*2;drag=null;update()}
 el.onpointercancel=()=>drag=null
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();spin+=e.key==='ArrowLeft'?-.6:.6;update()}}
 el.replaceChildren(canvas)
}