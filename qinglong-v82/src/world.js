import {makeHall,makeCoop} from './pavilion.js'
function roadAt(x,z){
 for(let [ps,w] of roads)for(let i=1;i<ps.length;i++){
  let [a,b]=ps[i-1],u=ps[i][0]-a,v=ps[i][1]-b,t=clip(((x-a)*u+(z-b)*v)/(u*u+v*v))
  if(Math.hypot(a+u*t-x,b+v*t-z)<w+.28)return true
 }
 return false
}

import {roads} from './roads.js'
import {details} from './wharfs.js'
import {idleClock} from './idle.js'
import {gestures} from './gestures.js'
import * as J from './journey.js'
import {northShore} from './north.js'
import {extras} from './props.js'
import {seaWorld} from './ocean.js'
import {lens} from './lens.js'
import * as T from '../vendor/three.module.min.js'
import {rng,mix,rgba} from '../vendor/paper/paperkit-2d.js'
import {paperMaterial,paperLights,PAPER_LIGHT,fitShadow} from '../vendor/paper/paperkit-3d.js'
import {createAtelier,tex,grp,put,oval,line,leaf,blossom,poly} from './atelier.js'
import {PI,clip,dist,at,houses,trees,flowers,pads,halves,end,tide,water,arch,well,wares,here,holding} from './journey.js'
const smooth=t=>clip(t)**2*(3-2*clip(t))
const heroH=p=>Math.abs(p.z)<=1.08&&Math.abs(p.x)<3.98?arch(p.x)+.086:J.deckHeight(p.x,p.z)
const makeCanvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function land(A,scene,print){
 if(print)return groundMesh(print,scene)
 const c=makeCanvas(3456,3456),g=c.getContext('2d'),r=rng(73453)
 const ink=()=>g.setTransform(54,0,0,54,1728,1728)
 ink()
 g.fillStyle='#cfbf85';g.fillRect(-32,-32,64,64)
 function mist(x,z,sz,col){
  let b=g.createRadialGradient(x,z,.001,x,z,sz);b.addColorStop(0,col);b.addColorStop(1,col.slice(0,7)+'00')
  g.fillStyle=b;g.fillRect(x-sz,z-sz,sz*2,sz*2)
 }
 for(let i=0;i<1170;i++)mist(r()*64-32,r()*64-32,r()*4+.75,['#94ab6ba5','#6a8d6595','#ffeea1cf','#66814a99','#d494517c'][i%5])
 for(const [x,z] of trees)mist(x,z,2.77,'#577141f7')
 for(const [x,z,w] of houses)mist(x,z,w,'#865737a9')
 for(let i=0;i<2240;i++){
  let x=r()*54-27,z=r()*54-27
  for(let j=0;j<7;j++){let X=x+(r()-.5)*.62,Y=z+(r()-.5)*.54
   if(j===0&&i%8===0)blossom(g,X,Y,.083,r()>.4?'#fff6cd':'#bf532d')
   else leaf(g,i%2?'#44644668':'#fff3a67d',X,Y,r()*.192+.045,.055,-.6-r()*1.9)
  }
 }
 // All paths are pressed into one sheet. Shade its silhouette once, never along internal seams.
 const pathSheet=makeCanvas(c.width,c.height),pg=pathSheet.getContext('2d')
 pg.setTransform(54,0,0,54,1728,1728);pg.lineJoin=pg.lineCap='round'
 function trail(points,w,stones,phase){
  const pts=[]
  for(let i=1;i<points.length;i++){
   let [x,z]=points[i-1],[X,Z]=points[i],L=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
   for(let j=0;j<L;j+=.085)pts.push([x+(X-x)*j/L,z+(Z-z)*j/L,a])
  }
  if(phase===0){
   for(let [x,z] of pts)oval(pg,'#f0d49b',x,z,w+.038*Math.sin(x*4+z*2)+r()*.028)
   return
  }
  if(phase===1&&!stones||phase===2&&stones)return
  pts.forEach(([x,z,a],i)=>{
   if(stones&&i%6===0){
    pg.save();pg.translate(x,z);pg.rotate(a)
    for(let k=-1;k<=1;k++){
     pg.fillStyle=['#d4b584','#e1bd8c','#ddbb88','#e8ce99'][Math.floor(r()*4)]
     let l=k*w*.64-.31*w
     pg.fillRect(-.261,l,.522,.64*w);line(pg,'#9b693b45',.017,-.246,l,.25,l,.25,l+.60*w)
     line(pg,'#fff2bf72',.017,-.23,l+.028,.224,l+.024)
    }pg.restore()
   }
   for(let k=0;k<2;k++){
    let t=(r()-.5)*1.96*w
    oval(pg,i%3?'#b78a4636':'#fff4cd99',x+t*Math.sin(a),z-t*Math.cos(a),.037+r()*.11,.016+r()*.05,a+.27)
   }
  })
 }
 for(let i of [0,1,2])for(let [pts,w,stone] of roads)trail(pts,w,stone,i)
 g.save();g.resetTransform();g.shadowBlur=16;g.shadowColor='#81532e72';g.drawImage(pathSheet,0,0);g.restore()
 pathSheet.width=1
 for(let i=0;i<190;i++){
  let x=r()*46-23,z=r()*43-20
  for(let j=0;j<14;j++)leaf(g,['#a63e147f','#b3801785','#ffca3966','#6f813599'][i%4],x+r()*1.31,z+r()*.79,.1+r()*.12,.074,r()*PI*2)
 }
 function sheet(w,c){
  const ribbon=(a,b,points)=>{let p=[],q=[]
   for(let t=a;t<=b;t+=.076){
    let d=w+.04*Math.cos(t*6.17)+.06*r()
    p.push(points(t,d));q.push(points(t,-d))
   }
   poly(g,c,p.concat(q.reverse()))
  }
  ribbon(-17,33,(z,d)=>[tide(z)+d,z]);ribbon(-33,33,(x,d)=>[x,J.river(x)+d*1.058])
 }
 for(const [w,col] of [[3.45,'#53673b'],[3.35,'#956038'],[3.24,'#fff2c2'],[3.08,'#76b0a1'],[2.86,'#529e8b'],[2.65,'#368882'],[2.26,'#267d79'],[1.89,'#197675']])sheet(w,col)
 for(let i=0;i<1260;i++){
  let cn=i%2,t=r()*52-25,j=(r()-.5)*5.94
  let x=cn?t:tide(t)+j,z=cn?J.river(t)+j:t
  if(!cn&&t<-18)continue
  let len=.06+r()*.74
  line(g,i%4?'#fff3bc44':'#fadd937a',.011+r()*.041,x,z,x+.17,z+.026,x+len,z+(cn?.013:.067))
  if(i%6===0)oval(g,'#d2e5b56a',x+.08,z+.098,.053,.021)
 }
 for(let i=0;i<112;i++){
  let z=r()*36-13.6,x=tide(z)+(r()>.5?1:-1)*(2.23+r()*.75)
  if(Math.abs(z)<2)continue
  oval(g,'#204d49',x,z,.24,.164);oval(g,'#618355',x-.021,z-.051,.235,.152)
  if(i%3===0)blossom(g,x,z-.08,.131,i%2?'#fa8b62':'#fff8da')
 }
 g.resetTransform();g.globalCompositeOperation='multiply';g.globalAlpha=.76
 let p=g.createPattern(A.paper.sheet,'repeat');p.setTransform(new DOMMatrix().scale(.57))
 g.fillStyle=p;g.fillRect(0,0,c.width,c.height)
 ink();g.globalCompositeOperation='destination-out';g.globalAlpha=.296;sheet(2.97,'#ffffff')
 return groundMesh(c,scene)
}
function groundMesh(c,scene){
 let geo=new T.PlaneGeometry(64,64),map=tex(c),mat=paperMaterial({map})
 mat.transparent=true;mat.depthWrite=true
 let base=put(scene,new T.Mesh(geo,new T.MeshBasicMaterial({color:'#157878'})),0,-4,0);base.rotation.x=-PI/2
 let page=put(scene,new T.Mesh(geo,mat),0,-.008,0);page.rotation.x=-PI/2;page.receiveShadow=true;page.name='纸上水陆';page.renderOrder=-4
 return page
}
function shadeMap(){
 let c=makeCanvas(128,128),g=c.getContext('2d'),b=g.createRadialGradient(64,64,0,64,64,64)
 b.addColorStop(0,'#4f2d18e8');b.addColorStop(.4,'#5a341793');b.addColorStop(1,'#78422600');g.fillStyle=b;g.fillRect(0,0,128,128);return tex(c)
}
function goldLight(){
 let c=makeCanvas(128,128),g=c.getContext('2d'),b=g.createRadialGradient(64,64,0,64,64,64)
 b.addColorStop(0,'#fff3a0eb');b.addColorStop(.35,'#ffca5180');b.addColorStop(1,'#ffc31800');g.fillStyle=b;g.fillRect(0,0,128,128);return tex(c)
}
export function buildWorld(canvas,options={}){
 const R=new T.WebGLRenderer({canvas,antialias:options.fast,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!options.manual})
 R.shadowMap.enabled=true;R.shadowMap.type=options.fast?T.BasicShadowMap:T.PCFShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.3,85)
 scene.background=new T.Color('#f5ddb1')
 const lights=paperLights(scene,{key:'#ffedce',keyDir:[-.93,1.37,.62],keyIntensity:2.44,fill:'#fff2df',fillIntensity:.955,sky:'#fff4e0',skyIntensity:.84,ground:'#cca776',mapSize:options.fast?1024:2048,shadowExtent:13})
 lights.key.shadow.radius=3;lights.key.shadow.normalBias=.011;lights.key.shadow.bias=-.00018
 PAPER_LIGHT.leak.value.set('#99572d')
 const A=createAtelier(R),page=land(A,scene,options.print),r=rng(6321)
 const shade=shadeMap(),glow=goldLight(),plane=new T.PlaneGeometry(1,1),foliage=[],vessels=[],winds=[],boats=[],building=[],shards=[]
 function contact(parent,x,z,w,d,opacity,y=.006){
  let m=put(parent,new T.Mesh(plane,new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity})),x,y,z)
  m.rotation.x=-PI/2;m.scale.set(w,d,1);return m
 }
 function fold(type,obj,x,z,scale,yaw,trigger=5.95,flat=.044,shadow=1){
  const anchor=put(scene,grp(type),x,flat,z,yaw,scale)
  let leaf=put(anchor,obj),ao=contact(scene,x,z,shadow*1.8,shadow*1.16,.52)
  // 位置键在读档、换视角及以后增加景物时保持稳定。
  let p={key:type+'@'+x.toFixed(3)+','+z.toFixed(3),x,z,anchor,leaf,ao,type,range:trigger+r()*.47,start:-1,p:0,rate:.8+r()*.24,wind:r()*6,flat}
  foliage.push(p);if(obj.userData.flag)winds.push(obj.userData.flag)
  return p
 }
 for(let [i,[x,z,h]] of trees.entries())fold('桂树',A.tree([0,2,3,1,2,3,0,1,5,2,1,0,4,3,0,2,5,1,2,4,3][i%21]),x,z,h/3.19,(.28+r()*.43)*(i%2?-1:1),5.54,.058,1.46)
 for(let [i,[x,z,w,yaw]] of houses.entries())if(i!==3)building.push(fold('屋舍',A.house(houses[i][4]),x,z,w/3.16,yaw,7.36,.087,2.42))
 const northSet=northShore(A,scene,fold,contact)
 building.push(northSet.post)
 details(A,scene,fold,contact)
 for(let [i,[x,z]] of [[-12.01,16.21],[-8.22,2.06],[-4.38,-3.6],[-11.8,-7.52],[-14.67,9.35],[13.13,8.56],[8.36,5.33],[5.19,-3.64],[5.92,-12.59],[-3.82,6.31]].entries())fold('幡',A.banner(i),x,z,.82,(i%2?-.26:.19),5.93,.02,.68)
 let hedgeCount=0
 function hedge(x,z,s=1,yaw=0,force=false){
  if(roadAt(x,z)||J.northYard(x,z))return
  if(!force&&([well,...J.contacts,...pads,...halves,...wares,...flowers,end,...houses.map(([x,z])=>at(x,z))].some(pt=>dist(at(x,z),pt)<1.22)||water(x,z)||Math.abs(z)<1.45&&Math.abs(x)<7))return
  fold('花篱',A.hedge((hedgeCount++*5+Math.floor(r()*3))%6),x,z,s*(.76+r()*.28),yaw,4.49+r(),.025,s)
 }
 for(let [x,z,h] of trees){
  let f=r()>.5?1:-1
  hedge(x+.57*f,z+.4,.91,.3*f)
  hedge(x-.66*f,z+.45,.65+r()*.28,-.28*f)
  hedge(x-.89*f,z-.479,.62,-.34*f)
 }
 for(let sign of [-1,1]){
  for(let z=-13;z<20;z+=1.27+r()*.81)hedge(tide(z)+sign*(3.45+r()*.21),z,.54+r()*.41,(r()-.5)*1.24)
  for(let j=0;j<36;j++){
   let x=sign*(20.38+r()*6.57),z=-30+r()*56
   if(water(x,z))continue
   if(j%2===0)fold('林',A.tree(j%6),x,z,.8+r()*.51,.29+r()*.49,55,.058,1.45)
   else hedge(x,z,.87+r()*.64,r()-.45)
  }
  for(let j=0;j<27;j++){
   let x=-21.68+j*1.68,z=sign<0?-21.3-r()*3:21.62+r()*2.68
   if(water(x,z))continue
   fold('林',A.tree((j+2)%6),x,z,.77+r()*.71,.39+r()*.4,55,.056)
   hedge(x+.3,z+.8,1.2,.35)
  }
 }
 // Deliberately small clusters, with dark sketches beneath sun-facing paper facets.
 let grass=[[0,0],[.11,.16],[.19,.18],[.27,.08],[.34,.09],[.4,.27],[.57,.34],[.74,.23],[.77,.08],[.88,.138],[1.068,0]]
 for(let j=0;j<43;j++){
   let x=(r()>.5?1:-1)*(3.46+r()*15.34),z=18.81-r()*32
   if(roadAt(x,z)||J.northYard(x,z)||water(x,z)||[...flowers,well,...J.contacts,...wares,...halves,...pads].some(o=>dist({x,z},o)<1.2))continue
   let m=A.cut('stone'+j%4,grass,P=>{
    P.gradient('#674f34','#baaf82')
    P.draw(g=>{poly(g,'#e3c993',[[.27,.08],[.4,.274],[.56,.34],[.633,.205]])
     poly(g,'#6d6849',[[.44,.025],[.631,.197],[.56,.34],[.74,.225],[.74,.033]])
     for(let j=0;j<4;j++)leaf(g,['#587442','#d4a444','#3e5b39','#7d9d4e'][j],.09+j*.031,.01,.145,.081,1+j*.36)
     line(g,'#baa370',.014,.326,.032,.546,.086,.63,.179)
    })
   },{edgeWidth:.019,pxPerUnit:196,contact:null})
   fold('岸石',m,x,z,.54+r()*.81,r()-.45,4.65,.014,.56)
 }
 let wellObj=put(scene,A.well(),well.x,0,well.z,.17)
 contact(scene,well.x,well.z,3.1,2.56,.78)
 let tower=put(scene,A.tower(),11.1,.174,6.42,0,1.21)
 let span=put(scene,A.bridge(),0,0,0,-PI/2)
 for(let i=0;i<3;i++){
  let p=wares[i],m=put(scene,A.ware(i),p.x,.093,p.z,.08)
  contact(scene,p.x,p.z,1.74,1.19,.69)
  let stand=put(scene,A.seal(2),p.x,.04,p.z,0,1.1);stand.rotation.x=-PI/2
  vessels.push(m)
 }
 for(let [i,[x,z,angle,scale]] of [[-6.71,-17.16,-.12,1.08],[11.76,-17.56,.09,1.12],[-.13,7.44,1.17,.72],[.59,-8.3,1.43,.81],[-.35,16.83,1.23,.65],[.43,-14.36,1.15,.88],[-16,-16.65,.04,.84]].entries()){
  let m=put(scene,A.junk(i===1),x,.04,z,angle,scale)
  let mirror=m.clone();scene.add(mirror)
  mirror.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  boats.push({x,z,m,mirror,canal:i>=2&&i<=5})
 }
 const sparks=[]
 for(let i=0;i<225;i++){
  let q=r()*42-21,x=i%2?q:tide(q)+(r()-.5)*5.17,z=i%2?J.river(q)+(r()-.5)*5.35:q
  if(!water(x,z)||z< -19.73)continue
  let m=put(scene,new T.Mesh(plane,new T.MeshBasicMaterial({color:'#ffefad',transparent:true,opacity:.59,depthWrite:false})),x,.026,z)
  m.rotation.x=-PI/2;sparks.push({x,z,m,v:r()*.44+.17,f:r()*8})
 }
 const trio=[]
 function target(kind,pt,i,obj,s=1){
   const m=put(scene,obj,pt.x,.59,pt.z,0,s)
   let halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.64}))
   put(scene,halo,pt.x,.65,pt.z,0,s*1.67)
   let ao=contact(scene,pt.x,pt.z,.95*s,.574*s,.5)
   trio.push({kind,i,pt,m,halo,ao,s})
 }
 flowers.forEach((p,i)=>{
   let blossom=grp('折枝');put(blossom,A.flower());put(blossom,A.flower(J.owner(i)))
   target('flowers',p,i,blossom,1.05)
 })

 halves.forEach((p,i)=>target('halves',p,i,A.seal(i,i===0?-1:1),1.29))
 let plates=[...pads,J.north].map((p,i)=>{let m=put(scene,A.seal(i),p.x,.053,p.z,0,1.38);m.rotation.x=-PI/2;return m})
 let dais=put(scene,A.seal(2),end.x,.056,end.z,0,2.98);dais.rotation.x=-PI/2
 const birds=[0,1].map(i=>{
  let obj=A.parrot(i),p=put(scene,grp('行走'),0,0,0),foot=contact(p,0,0,1.57,1.12,.75,.018)
  put(p,obj.bird,0,0,0,0,1.034);obj.bird.rotation.y=i?-.5:.4
  let ring=put(p,new T.Mesh(new T.RingGeometry(.467,.516,52),new T.MeshBasicMaterial({color:i?'#f35c30':'#1b8174',side:T.DoubleSide})),0,.022,0)
  ring.rotation.x=-PI/2
  return {...obj,p,foot,ring,phase:0,heading:obj.bird.rotation.y}
 })
 let petalGeo=new T.ShapeGeometry(new T.Shape([new T.Vector2(-.087,0),new T.Vector2(-.01,.044),new T.Vector2(.077,.015),new T.Vector2(.02,-.024)]))
 for(let j=0;j<67;j++){
  const m=put(scene,new T.Mesh(petalGeo,paperMaterial({color:['#f7bb33','#a34820','#ffe67f','#f8d38c'][j%4],side:T.DoubleSide})),0,0,0,0,.64+r()*.77)
  shards.push({m,x:r()*36-18,z:r()*32-13,a:r()*7,v:r()*.48+.22})
 }
 const relics=[-1,0,1].map(j=>put(scene,A.seal(j+1),well.x+.74*j,1,well.z,0,.678))
 const ends=[-1,1].map(j=>put(scene,A.seal(2,j),end.x,1,end.z,0,1.67))
 let phase=-1,eventTime=0
 let fly=[],clock=10,center=new T.Vector3(.36,0,6.95),yaw=.095,zoom=1,range=21.7,step=0
 let cursor=put(scene,A.seal(2),0,0,0,0,.5);cursor.rotation.x=-PI/2;cursor.visible=false
 const lightPos=new T.Vector3()
 function resize(){
  const w=innerWidth,h=innerHeight
  R.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3750000/(w*h))))
  R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 resize()
 function scatter(pt){
  for(let j=0;j<13;j++){
   let a=r()*PI*2,v=.8+r()*1.93
   let mesh=put(scene,new T.Mesh(petalGeo,new T.MeshBasicMaterial({color:['#ffe881','#c03c19','#ffe09b'][j%3],side:T.DoubleSide})),pt.x,.64,pt.z,0,1.53)
   fly.push({mesh,t:0,dx:v*Math.cos(a),dz:v*Math.sin(a),dy:r()*2.5+1.84})
  }
 }

 const garland=birds.map(({p})=>Array.from({length:6},(_,k)=>{
    let o=put(p,new T.Mesh(petalGeo,new T.MeshBasicMaterial({color:k%2?'#ffb02c':'#fff3af',side:T.DoubleSide})))
    return o
   }))
 const idle=idleClock(),pose=gestures(A,scene,birds)
 const more=extras(A,scene,contact)
 const co=makeCoop(A,scene,contact),town=grp('古港')
 for(let child of [...scene.children])if(!child.isLight&&!birds.some(b=>b.p===child)&&child!==cursor&&child!==lights.key.target)town.add(child)
 scene.add(town)
 let hall=null
 let sea=null,atSea=false,openBook=null
 function frame(s,dt,initial=false){
  if(s.task?.type==='sea'){
   if(!sea)sea=seaWorld(A,options.fast,contact)
   atSea=true;sea.frame(s);return false
  }
  atSea=false
  if(s.hall&&!hall)hall=makeHall(A,scene,contact)
  if(town.visible===!!s.hall){initial=true;cursor.visible=false}
  town.visible=!s.hall
  if(hall)hall.group.visible=!!s.hall
  if(!s.hall){more(s,clock);co(s,clock)}
  clock+=dt;step++
  const ps=s.heroes,p=ps[s.active],other=ps[1-s.active]
  let mid=s.duo?.5:J.fixed(s,1-s.active)?0:.148,focus=new T.Vector3(p.x*(1-mid)+other.x*mid,(s.hall?0:heroH(p))*.84+.24,p.z*(1-mid)+other.z*mid-.61)
  let landscape=cam.aspect>1
  let gap=dist(p,other),target=(landscape?20.45:Math.min(32.1,15/cam.aspect))*zoom
  if(s.hall){target=(landscape?27.6:Math.min(39,19.5/cam.aspect))*zoom;focus.x*=.68;focus.z=focus.z*.50-1.11}
  if(s.hall)focus.z+=.44
  if(s.duo||gap<3)target=Math.max(target,(gap+3.85)/(.452*Math.min(cam.aspect,1.21)))
  center.lerp(focus,initial?1:1-Math.exp(-dt*5.67))
  range+=(target-range)*(initial?1:1-Math.exp(-dt*4.93))
  const pitch=.762,cy=Math.cos(yaw),sy=Math.sin(yaw),pr=range*Math.cos(pitch)
  cam.position.set(center.x+pr*sy,center.y+range*Math.sin(pitch),center.z+pr*cy)
  cam.lookAt(center);cam.updateMatrixWorld()
  scene.background.set(s.hall?'#49372b':'#f5ddb1')
  scene.fog=new T.Fog(s.hall?'#65422c':'#ffe6b7',range+(s.hall?5:3.35),range+18)
  if(s.hall)hall.tick(s,clock,yaw,center,dt)
  fitShadow(lights,lightPos.copy(center))
  // 每卷各有展开记录。初次显示、同卷续游及切换海陆时不会把已立起的纸景重新放平。
  const opened=s.paperOpen??(s.paperOpen={}),restore=openBook!==opened
  openBook=opened
  let lifted=false
  for(let f of s.hall?[]:foliage){
   const {key,x,z,leaf,ao,anchor,type}=f
   if(restore){f.start=-1;f.p=-1}
   const dx=x-center.x,dz=z-center.z
   anchor.visible=Math.abs(dx*cy-dz*sy)<range*.34*cam.aspect+5&&Math.abs(dz*cy+dx*sy)<range*.465+5
   if(!opened[key]&&(dist(f,ps[0])<f.range||dist(f,ps[1])<f.range)){
    opened[key]=1
    if(!restore&&!initial){
     f.start=clock
     if(anchor.visible)lifted=true
    }
   }
   // 只从平放走向直立。离开、贴近、镜头经过和短暂离屏都不改变折角。
   const k=!opened[key]?0:f.start<0?1:smooth((clock-f.start)/f.rate)
   if(k!==f.p){
    f.p=k
    if(k===1)f.start=-1
    ao.material.opacity=.51*k
    leaf.rotation.x=-(1-k)*(PI/2-.008)
    leaf.userData.follow?.(k)
    anchor.position.y=f.flat*(1-.83*k)
   }
   ao.visible=anchor.visible&&k>.01
   if(anchor.visible&&(type==='桂树'||type==='林'))leaf.rotation.z=.018*Math.sin(clock*1.82+f.wind)*k
  }
  if(s.stage!==phase){phase=s.stage;eventTime=0}
  eventTime+=dt
  for(let i=0;i<3;i++){
   const m=relics[i],k=smooth((eventTime-.103*i)/.72)
   m.visible=s.stage===2
   m.position.set(well.x+(i-1)*.84*k,.55+k*(i===1?1.95:1.55)+.065*Math.sin(clock*2+i),well.z+.16)
   m.rotation.y=.43*Math.sin(clock*1.91+i);m.rotation.x=-.21
  }
  for(let i=0;i<2;i++){
   const m=ends[i],k=smooth(eventTime/.891)
   m.visible=s.stage===7
   m.position.set(end.x+(i===0?-1:1)*(1-k)*1.74,.33+k*1.88+.077*Math.sin(clock*1.96),end.z-.54)
   m.rotation.x=-1.57+k*1.18;m.rotation.y=.33*Math.sin(clock*1.4)
  }
  winds.forEach((o,i)=>o.rotation.y=Math.sin(clock*2.18+i)*.217)
  boats.forEach(({m,x,z,mirror,canal},i)=>{
   if(canal)m.position.z=z+.52*Math.sin(clock*.37+i)
   m.position.x=x+Math.sin(clock*.36+i)*(i?.061:.71);m.rotation.z=.026*Math.sin(clock*1.42+i)
   mirror.position.set(m.position.x+.045*Math.sin(clock*3.1+i),-.09,m.position.z)
   mirror.rotation.set(.022*Math.sin(3.7*clock+i),m.rotation.y,-m.rotation.z)
   mirror.scale.y=-m.scale.y*(.715+.053*Math.sin(clock*2))
  })
  sparks.forEach(({m,x,z,v,f})=>{m.position.x=x+v*Math.sin(.91*clock+f);m.scale.set(v*(.79+Math.sin(1.94*clock+f)*.58),.022+.013*Math.cos(1.9*clock+f),1)})
  shards.forEach(({m,x,z,a,v})=>{m.position.set(x+Math.sin(a+clock*.55)*1.36,4.82-((v*clock+a)%4.81),z+Math.cos(clock*.63+a));m.rotation.set(clock*1.28+a,a+clock*.74,clock*2+a)})
  fly=fly.filter(o=>{let {mesh:m}=o;o.t+=dt;m.position.x+=dt*o.dx;m.position.z+=dt*o.dz;m.position.y+=dt*(o.dy-10*o.t);m.rotation.z+=dt*7
   if(m.position.y<.02){m.removeFromParent();m.material.dispose();return false}return true})
  span.userData.open(s.bridge)
  for(let {kind,i,m,halo,ao,s:size} of trio){
   m.visible=halo.visible=ao.visible=!s[kind][i]&&(kind!=='halves'||s.stage===6)&&(kind!=='flowers'||s.stage===0)
   if(kind==='flowers'){
    m.children[0].visible=!s.duo||J.highBranch(s,i);m.children[1].visible=!m.children[0].visible
    halo.material.color.set(!s.duo?0xffffff:J.owner(i)?0xff6043:0x41eabb)
   }
   let pt=kind==='flowers'?J.flowerAt(s,i):J.wards(s)[i]
   m.position.set(pt.x,(pt.h??(kind==='halves'?2.01:.37))+.062*Math.sin(clock*2.58+i*1.63),pt.z)
   ao.position.set(pt.x,.012,pt.z)
   m.rotation.x=-.41;m.rotation.y=.46*Math.sin(clock*1.83+i);halo.position.y=m.position.y+.56*Math.sin(pitch);halo.position.z=m.position.z+.56*Math.cos(pitch)*cy;halo.position.x=m.position.x+.56*Math.cos(pitch)*sy
   halo.material.opacity=.42+.15*Math.sin(clock*3.43+i)
  }
  plates.forEach((m,i)=>{
   m.visible=s.stage===3
   let inUse=i===2?ps.some(J.onNorth):J.onSouth(ps[i],i)
   m.rotation.z=inUse?clock*1.19:0;m.position.y=inUse?.108:.056
   m.scale.setScalar(inUse?1.58+.067*Math.cos(clock*4):1.38)
  })
  vessels.forEach((m,j)=>{m.visible=!(s.cargo>=0&&J.orders[s.order]?.id===j)&&!(s.stage>=3&&j===1)})
  for(let [i,o] of birds.entries()){
   let q=ps[i],{bird,body,p,feet,wings,tail,head,ring}=o
   const b=s.brace?.i===i?s.brace:!s.hall&&i===1&&s.press>=3?{t:1}:null,force=b?clip(b.t/.15):0,effort=force*(.92+.08*Math.sin(clock*11))
   let speed=q.speed||0,walk=clip(speed/2.93)*(1-force)
   p.position.set(q.x,s.hall?0:heroH(q),q.z)
   bird.position.y=q.h;o.foot.material.opacity=.74-.25*q.h
   bird.rotation.z=q.inv>0?.09*Math.sin(clock*31):0
   o.phase+=dt*speed*3.81
   let a=Math.sin(o.phase)*walk
   if(initial)o.heading=i?-.5:.4
   if(q.facing!=null)o.heading+=Math.atan2(Math.sin(q.facing-o.heading),Math.cos(q.facing-o.heading))*(initial?1:1-Math.exp(-dt*16))
   bird.rotation.y=o.heading
   body.position.y=.196+Math.abs(a)*.071+.013*Math.sin(clock*2.56+i)
   body.rotation.z=a*.065
   head.rotation.y=Math.sin(clock*1.4+i)*.125*(1-walk);head.rotation.x=-.07+.047*Math.sin(clock*2+i)
   tail.rotation.x=-.067+.058*Math.sin(clock*2.75)+Math.abs(a)*.175
   // 受力时脚爪前后分开，身体重心降低，喙朝向车头，双翅向前撑住车沿。
   body.rotation.x=.359*effort
   body.position.y-=force*(.078+.013*Math.cos(clock*9))
   body.position.z=-force*.045
   head.rotation.x-=.127*effort;head.rotation.y*=1-force
   tail.rotation.x+=.35*effort
   for(let k=0;k<2;k++){
    const side=k?1:-1
    let v=a*side
    feet[k].position.z=.104+v*.168;feet[k].position.y=.018+Math.max(0,v)*.113
    feet[k].position.z+=force*side*(.174+.043*Math.sin(clock*7))
    feet[k].position.x=side*(.137+.074*force)
    feet[k].position.y+=force*.023*Math.max(0,side*Math.cos(clock*7))
    wings[k].rotation.set(-1.66*force-.047*effort,side*(1.32-1.13*force),side*(.067+Math.min(1,q.h*2)*(.82+.56*Math.sin(clock*18))+walk*.27+Math.sin(o.phase*2)*.155*walk-.627*force))
    wings[k].position.z=-.02+.159*effort
    wings[k].position.y=.516+.12*effort
   }
   ring.visible=s.duo||i===s.active
   garland[i].forEach((obj,k)=>{
    obj.visible=!!s.gilt
    if(!obj.visible)return
    let a=k*PI/3+clock*1.26
    obj.rotation.set(a,.23,clock*2+k);obj.position.set(.68*Math.cos(a),.13+q.h+.2*Math.sin(a*3+clock)+.18,.64*Math.sin(a))
   })
  }
  pose(s.task?{playing:[null,null]}:idle,ps,yaw)
  return lifted
 }
 const ray=new T.Raycaster()
 function floorPoint(u,v){
  ray.setFromCamera(new T.Vector2(2*u/innerWidth-1,1-2*v/innerHeight),cam)
  if(hall?.group.visible){let hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());return hit&&at(hit.x,hit.z)}
  let h=ray.intersectObject(page)[0]?.point
  if(!h)return
  const d=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-J.pier.top),new T.Vector3())
  if(d&&J.onPier(d.x,d.z))return at(d.x,d.z)
  return at(h.x,h.z)
 }
 function screen(pt,h=0){
  let v=new T.Vector3(pt.x,h,pt.z).project(cam)
  return [innerWidth*(v.x+1)/2,innerHeight*(1-v.y)/2]
 }
 const post=options.fast?null:lens(R);let soft=1;function render(){let S=atSea?sea.scene:scene,C=atSea?sea.cam:cam;post?post(S,C,soft):R.render(S,C)}
 return {get sea(){return sea},soften(k){soft=k},R,scene,A,cam,idle,northSet,lights,page,foliage,building,birds,boats,tower,wellObj,span,vessels,plates,dais,frame,render,scatter,resize,floorPoint,screen,cursor,turn(a){yaw=a},zoom(z){zoom=z},get yaw(){return yaw}}
}
