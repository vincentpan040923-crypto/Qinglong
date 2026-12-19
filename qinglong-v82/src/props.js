import * as T from '../vendor/three.module.min.js'
import {grp,put,poly,oval,line,blossom,leaf,ellipse} from './atelier.js'
import * as J from './journey.js'
const pi=Math.PI,ink='#482f20',gold='#f9bb45',red='#a52d16',rice='#fff0b6',jade='#1b695d'
export function cart(A){
 let root=grp('转运车'),wheels=[]
 for(let i of [-1,1]){
  let rail=A.cut('杉木车厢',[[-.86,0],[.86,0],[.95,.33],[.8,.38],[-.8,.38],[-.95,.33]],P=>{
   P.gradient('#793622','#d18027')
   P.draw(g=>{for(let y of [.07,.24,.32])line(g,ink,.018,-1,y,1,y+.02)
    for(let x of [-.71,0,.71]){line(g,red,.135,x,0,x,.4);oval(g,gold,x,.2,.04)}})
  },{thickness:.064})
  put(root,rail,0,.25,.29*i)
  for(let k of [-1,1]){
   let wheel=A.cut('车辐',ellipse(.274,.274,0),P=>{P.fill(ink);P.draw(g=>{
    oval(g,'#cc8138',0,0,.221);oval(g,ink,0,0,.189)
    for(let a=0;a<pi-.05;a+=pi/5)line(g,gold,.026,-Math.cos(a)*.2,-Math.sin(a)*.2,Math.cos(a)*.2,Math.sin(a)*.2)
    oval(g,red,0,0,.105);oval(g,rice,0,0,.05)
   })},{pxPerUnit:235,thickness:.078,edgeWidth:.012})
   wheels.push(put(root,wheel,.53*k,.28,i*.36))
  }
 }
 for(let k=0;k<3;k++)put(root,A.ware(k),(k-1)*.51,.46,0,.03,.54)
 return {root,wheels}
}
export function surge(A){
 const root=grp('白浪')
 for(let j=0;j<2;j++){
  let pts=[[-1,0],[1,0]]
  for(let k=0;k<=40;k++){let x=1-k*.05;pts.push([x,.29+.09*Math.cos(x*11.7+j*3)+.06*Math.sin(x*5)])}
  let m=A.cut('浪尖'+j,pts,P=>{P.gradient(j?'#19706e':'#225066','#9acfa4')
   P.draw(g=>{for(let i=1;i<pts.length-1;i++)line(g,rice,.073,...pts[i],...pts[i+1])
    for(let k=-3;k<=3;k++)line(g,'#ffedb6',.017,k*.3,.09,k*.3+.12,.13,k*.3+.2,.075)})
  },{edgeColor:'#fcf3db',thickness:.067,edgeWidth:.022})
  put(root,m,0,.02+j*.12,-.2*j,0,1.09).rotation.x=-.47
 }
 return root
}
export function mail(A,i){
 const root=grp('折函'+i)
 let face=A.cut('函纸'+i,[[-.57,0],[.57,0],[.57,.74],[-.57,.74]],P=>{
   P.gradient('#da943e',rice)
   P.draw(g=>{let c=[red,jade,'#354b62'][i]
    for(let j of [-1,1]){line(g,'#71381f',.023,0,.46,j*.54,.022);leaf(g,c,j*.4,.12,.24,.12,j===1?2.12:.9)}
    poly(g,rice,[[-.57,.74],[0,.29],[.57,.74]])
    line(g,c,.045,-.57,.74,0,.29,.57,.74);oval(g,c,0,.34,.148);blossom(g,0,.34,.096,gold,6)
   })},{pxPerUnit:266,thickness:.076})
 put(root,face,0,0,0).rotation.x=-.49
 return root
}
export function extras(A,scene,contact){
 const wagons=J.carts({clock:0}).map(()=>{let a=cart(A);scene.add(a.root);a.stop=put(a.root,A.seal(0),0,1.64,0,0,.73);a.stop.rotation.x=-.53;contact(a.root,0,0,2.59,1.25,.63);return a})
 const parcels=J.wares.map((p,j)=>put(scene,A.ware(j),0,0,0,0,.68))
 const letters=J.contacts.map((p,j)=>put(scene,mail(A,j),p.x,.75,p.z))
 const markers=[...J.stalls,J.dock].map(p=>{let m=put(scene,A.seal(2),p.x,p===J.dock?J.pier.top+.056:.063,p.z,0,1.35);m.rotation.x=-pi/2;return m})
 const post=put(scene,mail(A,0)),stamp=put(scene,A.seal(2))
 stamp.rotation.x=-1.57
 const wave=put(scene,surge(A))
 const ties=J.knots.map(p=>{let g=put(scene,grp('帆结'),p.x,J.arch(p.x)+1.99,p.z)
  put(g,A.seal(1),0,0,0,0,.74).rotation.x=-.46
  for(let k of [-1,1])put(g,A.cut('绶穗',[[-.08,0],[.07,0],[.09,-.56],[0,-.46],[-.09,-.55]],P=>{P.fill(red);P.draw(g=>line(g,gold,.028,0,0,0,-.4))}),k*.09,-.19,.065).rotation.z=k*.47
  return g
 })
 return (s,t)=>{
  let moving=J.carts(s),run=s.mode==='express'
  post.visible=stamp.visible=run
  if(run){
   let o=s.cargo<0?J.depots[s.from]:s.heroes[s.cargo],k=J.depots[s.cargo<0?s.from:s.destination]
   post.position.set(o.x,(o.h??0)+(s.cargo<0?.87:1.82)+.12*Math.sin(t*2)+(Math.abs(o.z)<1?J.arch(o.x):0),o.z)
   post.scale.setScalar(s.cargo<0?1:.71);stamp.position.set(k.x,.098,k.z)
  }
  wagons.forEach(({root,wheels,stop},j)=>{stop.visible=s.brace?.k===j;stop.rotation.z=.17*Math.sin(t*6);stop.scale.setScalar(.54);root.visible=s.stage===2||run
   root.position.set(moving[j].x,.017,moving[j].z)
   wheels.forEach(o=>o.rotation.z=-moving[j].x*3.62)
  })
  parcels.forEach((m,i)=>{m.visible=s.stage===2&&s.cargo>=0&&J.orders[s.order]?.id===i
   if(m.visible){let q=s.heroes[s.cargo];m.position.set(q.x,q.h+1.72+.06*Math.sin(t*5),q.z);m.scale.setScalar(.68);m.rotation.z=0}
   else if(s.drop?.id===i){
    const u=s.drop.t/.69;m.visible=true;m.position.set(s.drop.x+u*.37,.08+1.69*Math.max(0,1-(u*1.63)**2),s.drop.z+u*.19)
    m.rotation.z=-Math.min(1,u*1.5)*1.74;m.scale.setScalar(.68*Math.min(1,3.1*(1-u)))
   }
  })
  markers.forEach((m,i)=>{m.visible=i===3?s.stage===4:(s.stage===2&&s.order===i);m.rotation.z=t*.5})
  letters.forEach((m,i)=>{m.visible=s.stage===5&&!s.letters[i];m.position.y=.92+.12*Math.cos(t*2.8+i);m.rotation.y=Math.sin(t*2.1+i)*.34})
  wave.visible=run||s.stage===3&&s.bridge>=1
  let z=J.breaker(s);wave.rotation.y=-1.57;wave.position.set(z,J.arch(z)+.18,0)
  ties.forEach((m,i)=>{m.visible=wave.visible&&!run&&!s.knots[i];m.rotation.y=Math.sin(t*2+i)*.45})
 }
}
