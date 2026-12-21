import * as T from 'three'
export function effect(e){
 const g=new T.Group(),k=e.fx,pi=Math.PI*2,parts=[]
 const material=(color,alpha=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 const main=material(e.color),edge=material(e.accent,.8),mist=material(e.color,.17)
 function add(geo,m=main){let o=new T.Mesh(geo,m);g.add(o);parts.push(o);return o}
 function hoop(r,w=.022,m=main,angle=pi){return add(new T.TorusGeometry(r,w,6,64,angle),m)}
 const spike=new T.OctahedronGeometry(),ball=new T.SphereGeometry(1,28,18)
 function radial(n,fn){for(let j=0;j<n;j++){let a=j/n*pi;fn(j,a,Math.cos(a),Math.sin(a))}}
 if(k===0){add(ball,new T.MeshBasicMaterial({color:0x03010a})).scale.setScalar(.68);hoop(.7,.04,edge);for(let i=0;i<8;i++){let b=hoop(.76+i*.085,.025,i%2?mist:main,4);b.rotation.set(1.05,.35,i)}}
 if(k===1){for(let i=0;i<5;i++){let b=hoop(1.42-i*.06,.035,i===0?edge:main,3.8-i*.36);b.rotation.set(.28,.28,i*.17);b.position.y=-.34}}
 if(k===2){for(let i=0;i<6;i++){let points=Array.from({length:18},(_,j)=>new T.Vector3((j-9)*.22,Math.sin(j*73+i)*.22+Math.cos(i)*.42,Math.cos(j*2.9+i)*.21));add(new T.TubeGeometry(new T.CatmullRomCurve3(points),65,i===0?.033:.014,5),i?main:edge)}}
 if(k===3||k===13){for(let i=0;i<(k===3?10:4);i++){
 let points=Array.from({length:39},(_,j)=>{let t=j/38,a=i*2.4+t*(k===3?3:12),r=k===3?.8*(1-t)+.13:.2+t;return new T.Vector3(Math.cos(a)*r,t*3-1.42,Math.sin(a)*r)})
 add(new T.TubeGeometry(new T.CatmullRomCurve3(points),54,k===3?.065:.028,6),i===1?edge:main)}}
 if([4,6,9,14,15,18,19].includes(k))radial(k===18?6:18,(i,a,x,z)=>{
 const b=add(spike,i%5?main:edge)
 if(k===4||k===9){b.position.set(x*1.1,k===4?-.48:.2,z*1.1);b.scale.set(.14,.46+(i%3)*.32,.16);b.rotation.z=-x*(k===4?.65:.12)}
 if(k===6){b.position.set(x*1.32,Math.sin(a*4)*.72,z*1.32);b.scale.setScalar(.08+i%4*.04);b.rotation.z=i}
 if(k===14){b.position.set(x*1.4,Math.sin(i*31),z);b.scale.set(.065,.75,.065);b.rotation.z=-.49}
 if(k===15){b.position.set(x*.68,z*.68,Math.sin(3*a)*.28);b.scale.set(.21,.74,.095);b.rotation.z=a-1.57}
 if(k===18){b.position.set(x*.5,z*.5,.34*i);b.scale.set(.12,.12,.87)}
 if(k===19){b.position.set(x*.91,z*.91,Math.sin(i));b.scale.set(.035,.48+i%4*.35,.05);b.rotation.z=a-1.57}
 })
 if(k===5){const m=material(e.color,.54);m.wireframe=true;add(new T.IcosahedronGeometry(1.37,2),m)
 add(ball,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(e.color)},strength:{value:1}},vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;uniform vec3 tint;uniform float strength;void main(){gl_FragColor=vec4(tint,pow(1.-abs(normalize(n).z),2.)*strength);}'})).scale.setScalar(1.36)}
 if(k===7){for(let i=0;i<5;i++){const o=add(new T.CapsuleGeometry(.29,.98,4,8),mist);o.position.x=(i-2)*.55;o.rotation.z=-.3;let h=add(ball,mist);h.position.set(o.position.x+.29,1,0);h.scale.setScalar(.24)}}
 if(k===8){add(ball,main).scale.setScalar(.72);for(let j=0;j<5;j++)hoop(.87+j*.1,.024,j%2?main:edge).rotation.set(.6,j*.86,j)}
 if(k===10){for(let j=0;j<5;j++)hoop(.8+j*.24,.017+j*.006,j===2?edge:main).rotation.x=1.28}
 if(k===11){hoop(1.32);hoop(1.1,.018,edge);radial(12,(i,a,x,y)=>{const b=add(new T.BoxGeometry(.046,.18,.04));b.position.set(x*1.21,y*1.21,0);b.rotation.z=a});for(let j=0;j<2;j++)add(new T.RingGeometry(.91,.97,3),main).rotation.z=j*Math.PI}
 if(k===12){add(new T.CylinderGeometry(.13,.04,4,12),edge).rotation.z=1.57;for(let i=0;i<8;i++){const b=hoop(.15+.04*i);b.rotation.y=1.57;b.position.x=i*.45-1.6}}
 if(k===16){for(const x of [-1,1])for(let i=0;i<4;i++){const b=hoop(.63+i*.075,.029,i?main:edge,5.4);b.position.x=x;b.rotation.set(0,x*.6,i*1.7);b.scale.y=1.4}}
 if(k===17)radial(24,(j,a,x,z)=>{let b=add(new T.CylinderGeometry(.008,.04,2.9,5),j%4?mist:main);b.position.set(x,Math.sin(j)*.47,z)})
 const light=new T.PointLight(e.color,3,5);g.add(light)
 const geo=new T.BufferGeometry(),pts=new Float32Array(e.count*3)
 let seed=e.seed
 for(let j=0;j<pts.length;j++){seed=(seed*1664525+1013904223)>>>0;pts[j]=seed/4294967296}
 geo.setAttribute('position',new T.BufferAttribute(pts,3))
 const pm=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{u:{value:0},gravity:{value:e.gravity},spread:{value:e.spread},tint:{value:new T.Color(e.color)},strength:{value:1}},
 vertexShader:`uniform float u,gravity,spread; varying float intensity;
 void main(){float a=position.x*6.283+u*2.;float y=position.y*2.-1.;float r=sqrt(1.-y*y);float t=fract(position.z+u);vec3 p=vec3(cos(a)*r,y,sin(a)*r)*spread*2.*${k===0||k===6?'(1.-t)':'t'};p.y-=gravity*t*t;intensity=sin(t*3.14159);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=2.+intensity*5.;}`,
 fragmentShader:'varying float intensity;uniform float strength;uniform vec3 tint;void main(){float a=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(tint,a*a*strength*intensity);}'})
 const points=new T.Points(geo,pm);points.frustumCulled=false;g.add(points)
 const glow=add(new T.PlaneGeometry(4,4),new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(e.color)},strength:{value:1}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 tint;uniform float strength;void main(){gl_FragColor=vec4(tint,strength*pow(max(0.,1.-length(v-.5)*2.),3.));}'}))
 return {g,tick(t){
  g.visible=t>=0&&t<1
  if(!g.visible)return
  let f=Math.min(1,t*6,(1-t)*4),s=f*(k===10?t*1.65:k===0||k===6?1.38-t:k===4?.3+t:1)
  g.scale.setScalar(Math.max(.001,s*e.size*(1+(e.endSize-1)*t)))
  g.rotation.set(0,e.turn+( [3,4,6,8,9,13,17].includes(k)?t*4:0),[0,1,11,15,19].includes(k)?t*3:0)
  g.position.y=e.y+(k===8?1.7-2.8*t:k===14?1.4-t*3:k===6?t-.4:0)
  if(k===2)g.rotation.x=Math.floor(t*22)*.9
  if(k===12)g.scale.x*=Math.min(1,t*3)
  if(k===18)g.position.z+=t*2-1
  light.intensity=e.glow*f*(2+6*Math.pow(Math.sin(t*3.14),6))
  main.opacity=e.opacity*f;mist.opacity=e.opacity*f*.17;edge.opacity=f*e.opacity
  pm.uniforms.u.value=t;pm.uniforms.strength.value=f*e.opacity;glow.material.uniforms.strength.value=f*e.glow*.58
 }}
}