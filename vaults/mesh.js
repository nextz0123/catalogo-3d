import * as T from 'three'
import {colors} from './data.js'
export function surface(i){
 const [color,metalness,roughness,opacity=1,emissiveIntensity=0]=[['#c6daed',.91,.24],['#75dafa',.18,.1,.76,.2],['#272339',.65,.18],['#ff9654',.83,.34],['#23d1a2',.2,.26],['#fff5ee',0,.33],['#bfdfff',.1,.03,.35],['#8052ff',.23,.14,1,1.8]][i]
 return new T.MeshPhysicalMaterial({color,metalness,roughness,opacity,transparent:opacity<1,emissive:color,emissiveIntensity,clearcoat:.6,transmission:i===6?.75:0,thickness:.42})
}
export function shape(i){
 const g=new T.Group(),steel=surface(0),gold=surface(3),dark=surface(2),ice=surface(1),lit=new T.MeshStandardMaterial({color:colors[i],emissive:colors[i],emissiveIntensity:1.55})
 function part(geo,m,x,y,z,w=1,h=1,d=1,r=0){
  const b=new T.Mesh(geo,m);b.name='Peça '+(g.children.length+1);b.position.set(x,y,z);b.scale.set(w,h,d);b.rotation.z=r;g.add(b);return b
 }
 const box=(...a)=>part(new T.BoxGeometry(),...a),gem=(...a)=>part(new T.OctahedronGeometry(),...a),ring=(m,x,y,z,r)=>part(new T.TorusGeometry(r,.037,8,48),m,x,y,z),rod=(m,y,h,w)=>part(new T.CylinderGeometry(w,w, h,10),m,0,y,0)
 const radial=(n,fn)=>{for(let j=0;j<n;j++){let t=j*6.283/n;fn(Math.cos(t),Math.sin(t),j,t)}}
 if([0,1,4].includes(i)){rod(dark,-.66,1.34,.075);for(let j=0;j<7;j++)rod(j%2?steel:gold,-1.27+j*.185,.048,.095);gem(lit,0,-1.39,0,.115,.18,.115)}
 if(i===0){gem(steel,0,.69,0,.205,1.17,.085);gem(lit,0,.73,.067,.05,1.04,.04);for(const n of [-1,1])gem(gold,n*.26,-.1,0,.12,.43,.14,-n*1.1);gem(lit,0,-.12,.16,.13,.2,.1)}
 if(i===1||i===7){const y=i===1?.59:0,r=i===1?.57:1.26;ring(gold,0,y,0,r);ring(steel,0,y,0,r*.78).rotation.y=.52;gem(lit,0,y,0,.23,.42,.23)
 radial(12,(x,z,j,t)=>gem(j%3?steel:lit,x*r,y+z*r,0,.07,.17,.08,t-1.57))
 if(i===7)for(let k=0;k<3;k++)box(dark,0,-1.29-k*.11,0,1.6+k*.32,.12,.8)}
 if(i===2){rod(gold,0,.2,.87);radial(12,(x,z,j)=>{gem(j%2?ice:steel,.85*x,.31,.85*z,.2,j%2?.42:.7,.2);gem(lit,x*.98,.12,z*.98,.08,.14,.08)})}
 if(i===3||i===8){gem(steel,0,.1,0,.47,.66,.28);box(dark,0,.82,0,.59,.53,.53);box(lit,0,.85,.27,.46,.085,.04);gem(gold,0,1.12,0,.16,.35,.17);gem(lit,0,.22,.28,.13,.23,.1)
 for(const n of [-1,1]){box(dark,n*.225,-.83,0,.32,.88,.4);box(steel,n*.55,-.06,0,.23,.78,.28,n*.18);gem(gold,n*.53,.36,0,.34,.29,.4)
 if(i===8)for(let j=0;j<6;j++)gem(j%2?ice:steel,n*(.7+j*.14),.3-j*.12,-.33,.16,1.4-j*.1,.13,-n*(.5+j*.16))}}
 if(i===4){rod(gold,.28,.84,.105);for(const n of [-1,1]){gem(steel,n*.49,.3,0,.46,.53,.16);gem(lit,n*.86,.31,0,.09,.65,.1,n*.12)}}
 if(i===5){part(new T.IcosahedronGeometry(.84,1),ice,0,-.26,0);rod(gold,.61,.41,.275);rod(dark,.91,.2,.18);rod(lit,-.23,1,.48);ring(gold,0,-.28,0,.86).rotation.x=1.57}
 if(i===6){for(let j=0;j<5;j++)rod(j%2?gold:steel,-1.23+j*.46,.46,.63-j*.095);gem(lit,0,1,0,.28,.57,.28);radial(5,(x,z)=>box(dark,x*.36,1,z*.36,.08,1,.08));rod(gold,1.54,.1,.57)}
 if(i===9){part(new T.IcosahedronGeometry(.52,1),dark,0,0,0);ring(lit,0,0,.48,.21);gem(lit,0,0,.47,.17,.17,.17);radial(6,(x,z,j,t)=>{gem(steel,x*.9,z*.9,0,.18,.5,.18,t-1.57);gem(gold,x*.6,z*.6,.1,.14,.2,.13,t)})}
 return g
}