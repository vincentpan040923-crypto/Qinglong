import {exhibitMask81} from './mount.js'
import * as T from '../vendor/three.module.min.js'
import * as J from './journey.js'
import {grp,put,beam,tex,line,oval,blossom,text,leaf} from './atelier.js'
import {rng} from '../vendor/paper/paperkit-2d.js'
const red='#922d1b',green='#184f46',dark='#37251e',gold='#e9b451',rice='#ffedbb',pi=Math.PI
const boxg=new T.BoxGeometry(1,1,1),mats=new Map()
function box(parent,x,y,z,w,h,d,col,yaw=0){
 if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.86}))
 const o=put(parent,new T.Mesh(boxg,mats.get(col)),x,y,z,yaw)
 o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o
}
function post(g,x,z,h){
 box(g,x,.09,z,.57,.18,.57,'#937655')
 box(g,x,.22,z,.47,.17,.47,dark)
 box(g,x,h/2,z,.31,h,.31,red)
 for(let y of [.32,.42,h-.72,h-.5,h-.18])box(g,x,y,z,.345,.056,.345,gold)
 for(let y=0;y<3;y++)box(g,x,h-.43+y*.18,z,.61+.29*y,.154,.42+y*.14,y===1?dark:red,y%2*pi/2)
}
export function board(A,g,caption,x,y,z,w,h,c=red){
 const b=A.cut(['馆签',caption,w,h,c].join(':'),[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],p=>{
  p.fill(c);p.draw(t=>{
   for(let i of [.024,.056])line(t,gold,.015,i-w/2,i,w/2-i,i,w/2-i,h-i,i-w/2,h-i,i-w/2,i)
   text(t,caption,0,.47*h,Math.min(h*.68,w/(caption.length+.8)),rice)
   for(let i of [-1,1])blossom(t,i*(w*.5-.14),h/2,.052,gold,5)
  })
 },{pxPerUnit:188,thickness:.083,edgeWidth:.014,edgeColor:dark,contact:null})
 return put(g,b,x,y,z)
}
function flooring(A){
 let c=document.createElement('canvas');c.width=c.height=1536
 let a=c.getContext('2d'),r=rng(41353),pat=a.createPattern(A.paper.sheet,'repeat')
 a.fillStyle='#9f552b';a.fillRect(0,0,1536,1536)
 for(let i=0;i<43;i++){
  for(let j=-1;j<5;j++){
   let x=j*335+(i%3)*110,y=i*36
   a.fillStyle=['#c67942','#d5985a','#bc7842','#c68951','#c7854d'][Math.floor(5*r())]
   a.fillRect(x,y,333,35)
   for(let k=0;k<26;k++){
    let x1=x+r()*240,y1=y+r()*34
    line(a,k%2?'#6e411c35':'#ffcf8e61',.65,x1,y1,x1+80*r(),y1+r()*1.8)
   }
   a.fillStyle='#6e371caa';a.fillRect(x,y,334,1.3)
  }
 }
 a.translate(768,768)
 const disk=(R,c,t=1)=>{a.beginPath();a.arc(0,0,R,0,2*pi);a.strokeStyle=c;a.lineWidth=t;a.stroke()}
 a.fillStyle=red;a.fillRect(-102,0,204,730)
 for(let i of [-1,1])for(let k of [85,91,98])line(a,gold,2,k*i,0,k*i,715)
 for(let z=320;z<624;z+=70){blossom(a,0,z,17,'#f5c774',8);for(let i of [-1,1])leaf(a,gold,32*i,z,26,10,i<0?pi+.31:-.31)}
 for(let [n,c] of [[292,green],[287,gold],[284,dark],[277,'#245a53'],[235,gold],[228,'#2f6255']])oval(a,c,0,0,n)
 for(let i=0;i<32;i++){a.rotate(pi/16);blossom(a,0,255,11,rice,5);leaf(a,gold,14,251,20,9,-.05);if(i%2===0)leaf(a,'#87a477',10,190,145,42,-pi/2+.25)}
 disk(224,gold,3);disk(143,gold,2)
 a.resetTransform();a.globalCompositeOperation='multiply';a.fillStyle=pat;a.fillRect(0,0,1536,1536)
 const map=tex(c);map.wrapS=map.wrapT=T.ClampToEdgeWrapping
 return new T.MeshStandardMaterial({map,roughness:.93})
}
const exhibitImages=new Map()
export async function warmHall(){
 await Promise.all(['aerial','mirror','drum','wreck','base'].map(name=>{
  const img=new Image();exhibitImages.set(name,img)
  img.src=window.paperFiles?.['archive/'+name+'.webp']||'./qinglong-v82/assets/archive/'+name+'.webp'
  return img.decode().catch(()=>{})
 }))
}
export function makeHall(A,scene,contact){
 const group=put(scene,grp('北寺藏阁'))
 const deck=put(group,new T.Mesh(new T.BoxGeometry(14.44,.36,14.44),flooring(A)),0,-.184,0)
 deck.receiveShadow=true
 box(group,0,-.43,0,14.74,.19,14.74,dark)
 box(group,0,-.555,0,14.7,.067,14.7,gold)
 const walls=[]
 for(let side of [0,1,2,3]){
  const strip=put(group,grp('折屏'),0,0,0,side*pi/2)
  const back=put(strip,grp('藏经格'),0,0,-6.89)
  walls.push(back)
  for(const x of [-5.67,-2.8,0,2.8,5.67]){
   if(side===2&&!x)continue
   box(strip,x,.19,-6.89,2.8,.29,.45,dark)
   let built=side!==2&&Math.abs(x)===2.8
   box(back,x,1.61,0,2.77,3.24,.12,built?dark:'#e8b971')
   if(built){
    for(let n=0;n<5;n++){
     box(back,x,.38+n*.62,.15,2.75,.064,.39,'#ad5427')
     for(let k=-3;k<=3;k++){
      let hue=[green,'#bd5833','#d49b4c','#3e6b69','#944735'][(k+3+n)%5]
      box(back,x+k*.317,.655+n*.62,.17,.27,.415,.278,hue)
      box(back,x+k*.317,.69+n*.62,.316,.076,.22,.015,rice)
     }
    }
   }else{
    for(let j=-4;j<=4;j++)box(back,x+j*.292,1.93,.096,.047,2.64,.044,'#984722')
    for(let y of [.7,.93,1.4,2.05,2.85,3.04])box(back,x,y,.121,2.7,.047,.04,dark)
    box(back,x,.45,.086,2.7,.66,.065,red)
   }
  }
  for(let x of [-6.89,-4.22,-1.42,1.42,4.22,6.89]){
   post(back,x,.3,3.65)
   if(Math.abs(x)===4.22)put(back,A.lamp(),x,2.28,.787,0,1.26)
  }
  box(back,0,3.27,.24,14.35,.246,.42,red)
  box(back,0,3.46,.25,14.39,.053,.48,gold)
  box(back,0,3.73,.24,14.5,.23,1.15,'#273e3b')
  if(side===0)board(A,back,'北寺藏阁',0,2.28,.57,2.51,.81,green)
  if(side===2)board(A,back,'青龙镇',0,2.43,.55,2.32,.65)
 }
 const exit=put(group,A.seal(2),0,.024,5.86,0,1.83);exit.rotation.x=-pi/2
 const objects=[]
 J.displays.forEach(({x,z},j)=>{
  const q=put(group,grp('展柜'),x,0,z,[1.19,.12,-.12,-1.19,0][j])
  contact(q,0,0,4.3,2.12,.83,.01)
  const color=j%2?red:green
  box(q,0,.29,0,2.51,.54,1.04,dark)
  box(q,0,.31,.532,2.39,.47,.03,color)
  box(q,0,.61,0,2.77,.115,1.25,'#9b4922')
  for(let y of [.08,.535,.677])box(q,0,y,0,2.74,.032,1.19,gold)
  const frame=put(q,grp('展屏'),0,.658,-.32)
  box(frame,0,.986,0,2.66,2.06,.09,dark)
  box(frame,0,.982,.065,2.51,1.93,.051,color)
  for(let k of [-1,1]){
   box(frame,k*1.2,.99,.108,.03,1.842,.031,gold)
   box(frame,0,.99+k*.9,.108,2.41,.031,.031,gold)
   box(frame,k*1.341,1.06,0,.092,2.19,.144,red)
   box(frame,k*1.341,2.128,0,.121,.13,.16,gold)
  }
  const name=['aerial','mirror','drum','wreck','base'][j]
  const art=exhibitImages.get(name)
  const photo=new T.Texture(art);photo.colorSpace=T.SRGBColorSpace
  const panel=put(frame,new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:photo})),0,.985,.143)
  panel.visible=false
  const reveal=()=>{
   if(!art.naturalWidth)return
   const trim=exhibitMask81(name,art)
   if(trim){
    const [u,v,du,dv]=trim.uv
    const alpha=new T.CanvasTexture(trim.mask)
    for(const tex of [photo,alpha]){tex.offset.set(u,v);tex.repeat.set(du,dv)}
    panel.material.alphaMap=alpha;panel.material.alphaTest=.5;panel.material.needsUpdate=true
   }
   if(trim){
    // 三件器物用同一展示区，长边或高边留出等比例的空白。
    const a=trim.aspect,w=Math.min(2.28,1.69*a)*.86
    panel.scale.set(w,w/a,1)
   }else{
    // 两张遗址图采用原塔藏照片的图幅。古港只在展屏上居中取景，详情页保留全图。
    const a=500/473,source=art.naturalWidth/art.naturalHeight
    const u=Math.min(1,a/source),v=Math.min(1,source/a)
    photo.repeat.set(u,v);photo.offset.set((1-u)/2,(1-v)/2)
    panel.scale.set(1.69*a,1.69,1)
   }
   photo.needsUpdate=true;panel.visible=true
  }
  if(art.complete)reveal();else art.addEventListener('load',reveal,{once:true})
  board(A,q,J.galleryNames[j],0,.16,.644,1.41,.391,color).rotation.x=-.36
  const stand=put(q,grp('题签'),0,.705,.31)
  if(j===1||j===4)put(stand,A.seal(j===1?0:2),0,.343,0,0,.71).rotation.x=-.41
  else if(j===2)for(let k of [-1,0,1])put(stand,A.ware(k+1),.69*k,.006,0,0,.55)
  else if(!j)put(stand,A.junk(false),0,.16,0,0,.39)
  else put(stand,A.ware(1),0,.02,0,0,.88)
  let marker=put(q,A.seal(2),0,.029,1.41,0,.86);marker.rotation.x=-pi/2
  objects.push({stand,q,frame,marker,open:0,x,z})
 })
 const dots=grp('浮尘');group.add(dots)
 for(let i=0;i<42;i++){
  let o=put(dots,new T.Mesh(new T.OctahedronGeometry(.017),new T.MeshBasicMaterial({color:gold})),Math.cos(i*12.4)*6.65,i%4+.21,Math.sin(i)*5.7)
 }
 return {group,tick(s,t,yaw,center,dt){
  dots.position.y=.21*Math.sin(t*.7)
  for(let i=0;i<4;i++)walls[i].visible=Math.cos(yaw-i*pi/2)>-.14
  objects.forEach(({frame,stand,q,marker,x,z},j)=>{
   let seen=s.viewed[j],obj=objects[j],d=Math.min(...s.heroes.map(p=>J.dist(p,obj)))
   const extra=!!s.stamps[[0,1,2,3,4][j]]||seen
   stand.visible=extra;stand.scale.setScalar(.78+.06*Math.sin(t*1.67))
   if(d<4.7||obj.open>.001||seen)obj.open=Math.min(1,obj.open+dt*1.46+.004)
   frame.rotation.x=-.15-(1-obj.open)*.35
   const facing=Math.cos(yaw-q.rotation.y)
   frame.visible=facing>-.44||Math.hypot(center.x-x,center.z-z)>6.5
   marker.scale.setScalar(d<2.28?1.17:.88)
   marker.rotation.z=t*.5
  })
 }}
}

// Binary state is data in journey.js. Visual easing never changes collection or collision radii.
export function makeCoop(A,scene,contact){
 const springs=J.fulcrums.map((p,k)=>{
  const t=J.flowers[k+3],L=J.dist(t,p),a=Math.atan2(t.x-p.x,t.z-p.z)
  const g=put(scene,grp('折枝机关'),p.x,0,p.z,a)
  const root=put(g,A.seal(1),0,.06,0,0,1.58);root.rotation.x=-pi/2
  const arc=put(g,grp('桂枝'),0,.09,0)
  const stalk=box(arc,0,1.52,L*.49,.068,.08,Math.hypot(3.07,L),dark)
  stalk.rotation.x=-Math.atan2(3.07,L)
  // 每簇短枝都从主枝生出，叶脉和花心分别烫金。
  for(let i=0;i<3;i++){
   const h=.29+i*.225,sign=i%2?1:-1
   const sprig=put(arc,grp('桂花簇'),0,h*3.07,L*h,sign*.36)
   const wood=box(sprig,sign*.147,.102,0,.38,.052,.044,'#684222')
   wood.rotation.z=sign*.58
   for(let j=0;j<3;j++){
    const scale=.68+j*.075,r=sign*(j===0?.87:j===1?-.18:1.88)
    const tip=A.cut('卷桂叶'+j,[[0,0],[-.093,.073],[-.144,.239],[-.11,.398],[0,.602],[.111,.385],[.152,.243],[.111,.136]],P=>{
     P.gradient(['#2d513d','#245944','#495b32'][j],['#8ba245','#559d73','#abb052'][j])
     P.draw(g=>{
      line(g,'#e3bd6c',.019,0,0,.012,.29,0,.559)
      for(let n=0;n<3;n++)for(let side of [-1,1])line(g,'#e7cd816c',.012,0,.108+.105*n,side*(.112-.015*n),.2+.105*n)
     })
    },{thickness:.025,edge:'#bd843d'})
    const v=put(sprig,tip,sign*.263,.18,j*.031,sign*.38,scale)
    v.rotation.z=-r;v.rotation.x=.12-.45*j
   }
   const blossom8=A.cut('金桂小花',Array.from({length:40},(_,v)=>{let t=v*pi/20,r=.105+.025*Math.cos(5*t);return [Math.sin(t)*r,Math.cos(t)*r]}),P=>{
    P.fill('#f7c063');P.draw(g=>{blossom(g,0,0,.102,'#ffd74f');oval(g,'#b54913',0,0,.036)})
   },{thickness:.034,edge:'#b67624'})
   put(sprig,blossom8,sign*.273,.19,.116).rotation.x=-.25
  }
  const tassel=box(arc,.028,.47,L*.148,.058,.71,.055,'#ea4028')
  tassel.rotation.x=.29
  return {g,root,arc,p,L}
 })
 const optics=J.plates8.map((p,i)=>{
  let plane=put(scene,A.seal(i),p.x,.066,p.z,0,1.87);plane.rotation.x=-pi/2
  const shaft=put(scene,grp('镜光'),p.x,.165,p.z)
  const band=box(shaft,1.22,0,0,2.41,.028,.158,'#623617')
  const ray=box(shaft,1.22,.031,0,2.4,.027,.085,'#fff4b2')
  ray.material=new T.MeshBasicMaterial({color:0xffe292})
  const pulse=put(shaft,new T.Mesh(new T.OctahedronGeometry(.135),new T.MeshBasicMaterial({color:0xfffbd6})),.3,.08,0)
  pulse.scale.set(1.46,.8,1)
  const tip=put(shaft,new T.Mesh(new T.ConeGeometry(.182,.43,4),ray.material),2.24,.049,0)
  tip.rotation.z=-pi/2
  band.material=new T.MeshBasicMaterial({color:i?0xb13a1a:0x176a65})
  for(let j=0;j<8;j++)box(shaft,.27+j*.297,.025,0,.083,.06,.076,rice)
  let key=put(shaft,A.seal(2),2.46,.03,0,0,.55);key.rotation.x=-pi/2
  let mirror=put(scene,A.seal(i,i?1:-1))
  return {plane,shaft,mirror,key,pulse,ray}
 })
 let door=put(scene,A.seal(2),J.northDoor.x,.047,J.northDoor.z+.49,0,1.57);door.rotation.x=-pi/2
 return (s,t)=>{
  const show=s.mode==='story'
  door.visible=show&&s.heroes.some(p=>J.dist(p,J.northDoor)<6.4)
  door.rotation.z=t*.55
  springs.forEach(({g,arc,root,p,L},k)=>{
   g.visible=show&&s.stage===0&&!s.flowers[k+3]
   const down=s.press===k+3
   root.rotation.z=down?t:t*.21;root.position.y=down?.032:.061
   let f=J.flowerAt(s,k+3)
   g.rotation.y=Math.atan2(f.x-p.x,f.z-p.z)
   arc.scale.set(1,(f.h-.11)/3.07,J.dist(f,p)/L)
  })
  optics.forEach(({plane,shaft,mirror,key,pulse,ray},i)=>{
   plane.visible=show&&s.stage===6;mirror.visible=plane.visible&&s.halves[i];shaft.visible=mirror.visible&&J.lineUp(s,i)
   const p=s.heroes[i];mirror.position.set(p.x,p.h+1.83+.06*Math.cos(t*2),p.z)
   mirror.rotation.set(-.48,.28*Math.cos(t),i?.08:-.08);mirror.scale.setScalar(.92)
   const target=i*pi-s.angle[i]*pi/4
   if(shaft.userData.last===undefined||!shaft.visible)shaft.rotation.y=target
   else shaft.rotation.y+=Math.atan2(Math.sin(target-shaft.rotation.y),Math.cos(target-shaft.rotation.y))*.29
   shaft.userData.last=target
   pulse.position.x=.35+((t*1.37)%1)*1.77
   ray.material.color.set(J.aimGood(s,i)?0xffffcb:i?0xffae47:0x74f8e3)
   if(shaft.visible)mirror.rotation.y=.22+Math.sin(shaft.rotation.y)*.55
   plane.rotation.z=J.aimGood(s,i)?t*.7:0
   key.scale.setScalar(.5+.12*Math.sin(5*t));shaft.position.y=.16+i*.024
  })
 }
}
