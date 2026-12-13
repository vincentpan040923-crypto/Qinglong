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
import {PI,clip,dist,at,houses,trees,flowers,stamps,pads,halves,end,tide,water,arch,well,wares,here,holding} from './journey.js'
const smooth=t=>clip(t)**2*(3-2*clip(t))
const heroH=p=>Math.abs(p.x)<=1.08&&Math.abs(p.z+10.6)<3.98?arch(p.z)+.086:J.deckHeight(p.x,p.z)
const makeCanvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function land(A,scene,print){
 if(print)return groundMesh(print,scene)
 let W=48,H=64,c=makeCanvas(2400,3200),g=c.getContext('2d'),r=rng(4968)
 g.setTransform(50,0,0,50,1200,2000)
 g.fillStyle='#cebf82';g.fillRect(-24,-40,W,H)
 function mist(x,z,sz,col){
  let b=g.createRadialGradient(x,z,0,x,z,sz);b.addColorStop(0,col);b.addColorStop(1,col.slice(0,7)+'00')
  g.fillStyle=b;g.fillRect(x-sz,z-sz,sz*2,sz*2)
 }
 for(let i=0;i<820;i++)mist(r()*W-24,r()*H-40,r()*4+.9,['#a1ab6b85','#79926575','#f5df9ba0','#587f5579','#d79c4c75'][i%5])
 for(let [x,z,h] of trees)mist(x,z,2.65,'#587948ef')
 for(let i=0;i<1480;i++){
  let x=r()*40-20,z=r()*51-34
  for(let j=0;j<5;j++){let X=x+(r()-.5)*.5,Y=z+(r()-.5)*.34
   if(j===0&&i%9===0)blossom(g,X,Y,.083,r()>.4?'#fff6cd':'#bf532d')
   else leaf(g,i%2?'#52684774':'#fff3a660',X,Y,r()*.197+.031,.055,-.6-r()*1.9)
  }
 }
 const north=z=>z<-14?-.94*Math.sin((z+14)*.59):z< -5?0:z<1?-1.58*Math.sin((z+5)*.52):.85*Math.sin(z*.64-1.2)
 function trail(curve,start,stop,width){
  const edges=[[],[]];for(let i=start;i<=stop;i+=.077){
   for(let t of [0,1]){
    const [x,y,u,v]=curve(i);let w=(t*2-1)*(width*(1+.07*Math.sin(2.23*i))+.105*r())
    edges[t].push([x+u*w,y+v*w])
   }
  }
  let pts=edges[0].concat(edges[1].reverse())
  g.save();g.shadowBlur=22;g.shadowColor='#72501f75';poly(g,'#f1d79f',pts);g.restore()
  for(let j=0;j<(stop-start)*12;j++){
   let i=r()*(stop-start)+start,[x,y,u,v]=curve(i),f=(r()*2-1)*width
   oval(g,j%2?'#b98c5156':'#fff4cdcc',x+f*u,y+f*v,.03+r()*.076,.017+r()*.04)
  }
 }
 trail(z=>[north(z),z,1,0],-35,20,1.12)
 for(let [z,a,b,ph] of [[4.69,-7.1,7,1],[-.61,-7.55,7.6,2],[-5.86,-7.52,6.63,1],[-17.41,-7.7,6.42,3],[-20.94,-5,6,1]])trail(x=>[x,z+.56*Math.sin(.68*x+ph),0,1],a,b,.746)
 trail(z=>[J.pier.x+.09*Math.sin(3*z),z,1,0],-17.74,-14.48,1.14)
 trail(x=>[x,-15.46-.48*Math.sin(.7*x),0,1],-5.08,5.61,.67)
 for(let i=0;i<140;i++){let z=r()*39-26,x=north(z)+(r()-.5)*1.89;oval(g,i%3?'#d6b67b99':'#fff5ca',x,z,.092+r()*.125,.044+r()*.068,r())}
 for(let i=0;i<82;i++){
  let x=r()*23-12,z=r()*39-26
  for(let j=0;j<17;j++)leaf(g,['#a63e147f','#b3801785','#ffca3966','#6f813599'][i%4],x+r()*1.33,z+r()*.89,.11+r()*.129,.074,r()*PI*2)
 }
 for(let [spread,col] of [[3.38,'#44644c'],[3.29,'#98623d'],[3.18,'#fff1c8'],[3.03,'#66afa2'],[2.79,'#3d9d94'],[2.48,'#258782'],[1.72,'#187c7c']]){
  let pts=[[],[]]
  for(let x=-24;x<24.13;x+=.065){
   for(let t of [0,1])pts[t].push([x,tide(x)+(t*2-1)*(spread+.061*r()+.056*Math.sin(x*6))])
  }
  poly(g,col,pts[0].concat(pts[1].reverse()))
 }
 for(let j=0;j<310;j++){
  let x=r()*36-18,z=tide(x)+(r()-.5)*5.84
  line(g,j%4?'#fffac655':'#e1ffdcb0',.018+r()*.038,x,z,x+.26,z+.049,x+.32+r()*.43,z+.013)
 }
 for(let i=0;i<54;i++){
  let x=r()*26-13;if(Math.abs(x)<1.6)continue
  let z=tide(x)+(r()>.5?1:-1)*(2.04+r()*.88)
  oval(g,'#24594d',x,z,.24,.164);oval(g,'#648c4c',x-.022,z-.054,.231,.152)
  if(i%3===0)blossom(g,x,z-.088,.127,i%2?'#fa8b62':'#fff8da')
 }
 g.resetTransform();g.globalCompositeOperation='multiply';g.globalAlpha=.74
 const p=g.createPattern(A.paper.sheet,'repeat');p.setTransform(new DOMMatrix().scale(.57))
 g.fillStyle=p;g.fillRect(0,0,c.width,c.height)
 // Preserve the grain over the river. Water reveals only the portion of the mirrored boat below it.
 g.setTransform(50,0,0,50,1200,2000)
 g.globalCompositeOperation='destination-out';g.globalAlpha=.295
 let band=[[],[]]
 for(let x=-24;x<24.15;x+=.086)for(let q of [0,1])band[q].push([x,tide(x)+(q*2-1)*2.955])
 poly(g,'#ffffff',band[0].concat(band[1].reverse()))
 return groundMesh(c,scene)
}
function groundMesh(c,scene){
 let geo=new T.PlaneGeometry(48,64),map=tex(c),mat=paperMaterial({map})
 mat.transparent=true;mat.depthWrite=true
 let base=put(scene,new T.Mesh(geo,new T.MeshBasicMaterial({color:'#157878'})),0,-4,-8);base.rotation.x=-PI/2
 let page=put(scene,new T.Mesh(geo,mat),0,-.008,-8);page.rotation.x=-PI/2;page.receiveShadow=true;page.name='纸上水陆';page.renderOrder=-4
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
  let p={x,z,anchor,leaf,ao,type,range:trigger+r()*.47,start:-1,p:0,rate:.8+r()*.24,wind:r()*6,flat}
  foliage.push(p);if(obj.userData.flag)winds.push(obj.userData.flag)
  return p
 }
 for(let [i,[x,z,h]] of trees.entries())fold('桂树',A.tree([0,2,3,1,2,3,0,1,5,2,1,0,4,3,0,2,5,1,2,4,3][i]),x,z,h/3.19,(.28+r()*.43)*(i%2?-1:1),5.54,.058,1.46)
 for(let [i,[x,z,w,yaw]] of houses.entries())if(i!==3)building.push(fold('屋舍',A.house(i%6),x,z,w/3.16,yaw,6.39,.087,2.42))
 const northSet=northShore(A,scene,fold,contact)
 building.push(northSet.post)
 for(let [i,[x,z]] of [[-1.77,7.2],[2.2,-3.35],[-2.73,-6.4],[1.8,-23.01],[-4.45,3.79],[2.46,-19.98]].entries())fold('幡',A.banner(i),x,z,.87,(i%2?-.26:.19),4.61,.02,.68)
 let hedgeCount=0
 function hedge(x,z,s=1,yaw=0,force=false){
  if(J.northYard(x,z))return
  if(!force&&([well,...stamps,...pads,...halves,...wares,...flowers,end,...houses.map(([x,z])=>at(x,z))].some(pt=>dist(at(x,z),pt)<1.22)||water(x,z)||Math.abs(x)<1.3&&z< -5&&z> -16))return
  fold('花篱',A.hedge((hedgeCount++*5+Math.floor(r()*3))%6),x,z,s*(.76+r()*.28),yaw,4.49+r(),.025,s)
 }
 for(let [x,z,h] of trees){
  let f=r()>.5?1:-1
  hedge(x+.57*f,z+.4,.91,.3*f)
  hedge(x-.66*f,z+.45,.65+r()*.28,-.28*f)
  hedge(x-.89*f,z-.479,.62,-.34*f)
 }
 for(let [x,z] of [[-1.82,6.29],[2.17,6.9],[-3.48,5.31],[3.55,4.92],[-4.85,4.52],[1.42,3.57],[.04,2.36],[-3.6,1.85],[-2.5,-.31],[-4,-1.13],[-1.94,-2.86],[4.91,.352],[5.75,-.57],[-1.74,-4.3],[2.85,-4.6],[-2.12,-15.29],[2.4,-16.4],[-.97,-17.26],[-3.35,-19.46],[3.38,-18.74],[1.35,-19.5]])hedge(x,z,.87,(r()-.5)*1.24)
 for(let s of [-1,1]){
  for(let x=-14;x<15;x+=1.29+r()*.82)hedge(x,tide(x)+s*(3.29+r()*.29),.7+r()*.66,(r()-.5)*.96)
  for(let j=0;j<65;j++){
   let x=s*(9.17+r()*9.7),z=-30+r()*46
   if(water(x,z))continue
   if(j%3===0)fold('林',A.tree(j%6),x,z,.8+r()*.51,.29+r()*.49,50,.058,1.45)
   else hedge(x,z,.87+r()*.64,r()-.45)
  }
  for(let j=0;j<18;j++){
   let x=-10+j*1.36,z=s<0?-25.67-r()*2:14.42+r()*2
   fold('林',A.tree((j+2)%6),x,z,.77+r()*.71,.39+r()*.4,50,.056)
   hedge(x+.3,z+.8,1.2,.35)
  }
 }
 // Deliberately small clusters, with dark sketches beneath sun-facing paper facets.
 let grass=[[0,0],[.11,.16],[.19,.18],[.27,.08],[.34,.09],[.4,.27],[.57,.34],[.74,.23],[.77,.08],[.88,.138],[1.068,0]]
 for(let j=0;j<43;j++){
   let x=(r()>.5?1:-1)*(2.1+r()*7),z=10.38-r()*32
   if(J.northYard(x,z)||water(x,z)||[...flowers,well,...stamps,...wares,...halves,...pads].some(o=>dist({x,z},o)<1.2))continue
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
 let tower=put(scene,A.tower(),.14,0,-26.54,0,1.21)
 let span=put(scene,A.bridge(),0,0,-10.6)
 for(let i=0;i<3;i++){
  let p=wares[i],m=put(scene,A.ware(i),p.x,.093,p.z,.08)
  contact(scene,p.x,p.z,1.74,1.19,.69)
  let stand=put(scene,A.seal(2),p.x,.04,p.z,0,1.1);stand.rotation.x=-PI/2
  vessels.push(m)
 }
 for(let i of [-1,1]){
  let x=i<0?-5.58:6.96,z=i<0?tide(x):-11.31
  let m=put(scene,A.junk(i===1),x,.04,z,i===1?1.35:-.26,i===1?.88:1.01)
  let mirror=m.clone();scene.add(mirror)
  mirror.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  boats.push({x,z,m,mirror})
 }
 const sparks=[]
 for(let i=0;i<102;i++){
  let x=r()*30-15,z=tide(x)+(r()-.5)*5.25
  let m=put(scene,new T.Mesh(plane,new T.MeshBasicMaterial({color:'#ffefad',transparent:true,opacity:.59,depthWrite:false})),x,.026,z)
  m.rotation.x=-PI/2;sparks.push({x,z,m,v:r()*.57+.18,f:r()*8})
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
 stamps.forEach((p,i)=>target('stamps',p,i,A.seal(3),.38))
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
  shards.push({m,x:r()*23-11.5,z:r()*39-26,a:r()*7,v:r()*.48+.22})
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
 let sea=null,atSea=false
 function frame(s,dt,initial=false){
  if(s.task?.type==='sea'){
   if(!sea)sea=seaWorld(A,options.fast,contact)
   atSea=true;sea.frame(s);return
  }
  atSea=false;more(s,clock)
  clock+=dt;step++
  const ps=s.heroes,p=ps[s.active],other=ps[1-s.active]
  let mid=s.duo?.5:.148,focus=new T.Vector3(p.x*(1-mid)+other.x*mid,heroH(p)*.84+.24,p.z*(1-mid)+other.z*mid-.61)
  let landscape=cam.aspect>1
  let gap=dist(p,other),target=(landscape?20.45:Math.min(32.1,15/cam.aspect))*zoom
  target=Math.max(target,(gap+3.85)/(.452*Math.min(cam.aspect,1.21)))
  center.lerp(focus,initial?1:1-Math.exp(-dt*5.67))
  range+=(target-range)*(initial?1:1-Math.exp(-dt*4.93))
  const pitch=.762,cy=Math.cos(yaw),sy=Math.sin(yaw),pr=range*Math.cos(pitch)
  cam.position.set(center.x+pr*sy,center.y+range*Math.sin(pitch),center.z+pr*cy)
  cam.lookAt(center);cam.updateMatrixWorld()
  scene.fog=new T.Fog('#ffe6b7',range+3.35,range+18)
  fitShadow(lights,lightPos.copy(center))
  for(let f of foliage){
   let {x,z,leaf,ao,anchor,type}=f
   let d=Math.min(dist(f,ps[0]),dist(f,ps[1]))
   if(initial){f.start=d<f.range?clock-1.45:-1;f.p=0}
   if(f.start<0&&d<f.range)f.start=clock
   let t=f.start<0?0:clip((clock-f.start)/f.rate)
   let k=smooth(t/.737)+.056*Math.sin(PI*clip((t-.525)/.475))
   if(t===0)k=0
   let shield=type==='林'||type==='桂树'||type==='屋舍'||type==='幡'
   let behind=shield&&ps.some(q=>{
    let v=(z-q.z)*cy+(x-q.x)*sy
    return v>.07&&v<(type==='幡'?1.64:2.63)*anchor.scale.x&&Math.abs((x-q.x)*cy-(z-q.z)*sy)<(type==='屋舍'?1.85:type==='幡'?.55:1.13)*anchor.scale.x
   })
   let b=behind?.23:1;f.limit=initial?b:(f.limit??1)+(b-(f.limit??1))*(1-Math.exp(-dt*9))
   k*=f.limit
   anchor.visible=Math.abs(x-center.x)<range*.34*cam.aspect+5&&Math.abs(z-center.z)<range*.465+5
   ao.visible=anchor.visible&&k>.01
   f.p=k
   if(!anchor.visible)continue
   ao.material.opacity=.51*clip(k)
   leaf.rotation.x=-(1-k)*(PI/2-.008)
   leaf.userData.follow?.(k)
   anchor.position.y=f.flat*(1-.83*clip(k))
   if(type==='桂树'||type==='林')leaf.rotation.z=.018*Math.sin(clock*1.82+f.wind)*k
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
  boats.forEach(({m,x,z,mirror},i)=>{
   m.position.x=x+Math.sin(clock*.36+i)*(i?.061:.71);m.rotation.z=.026*Math.sin(clock*1.42+i)
   mirror.position.set(m.position.x+.045*Math.sin(clock*3.1+i),-.09,z)
   mirror.rotation.set(.022*Math.sin(3.7*clock+i),m.rotation.y,-m.rotation.z)
   mirror.scale.y=-m.scale.y*(.715+.053*Math.sin(clock*2))
  })
  sparks.forEach(({m,x,z,v,f})=>{m.position.x=x+v*Math.sin(.91*clock+f);m.scale.set(v*(.79+Math.sin(1.94*clock+f)*.58),.022+.013*Math.cos(1.9*clock+f),1)})
  shards.forEach(({m,x,z,a,v})=>{m.position.set(x+Math.sin(a+clock*.55)*1.36,4.82-((v*clock+a)%4.81),z+Math.cos(clock*.63+a));m.rotation.set(clock*1.28+a,a+clock*.74,clock*2+a)})
  fly=fly.filter(o=>{let {mesh:m}=o;o.t+=dt;m.position.x+=dt*o.dx;m.position.z+=dt*o.dz;m.position.y+=dt*(o.dy-10*o.t);m.rotation.z+=dt*7
   if(m.position.y<.02){scene.remove(m);m.material.dispose();return false}return true})
  span.userData.open(s.bridge)
  for(let {kind,i,m,halo,ao,s:size} of trio){
   m.visible=halo.visible=ao.visible=!s[kind][i]&&(kind!=='halves'||s.stage===6)&&(kind!=='flowers'||s.stage===0)&&(kind!=='stamps'||s.mode==='story')
   if(kind==='stamps'){
    m.visible=ao.visible=m.visible&&J.stampVisible(s,i)
    halo.visible=false
   }
   if(kind==='flowers'){
    m.children[0].visible=!s.duo;m.children[1].visible=s.duo
    halo.material.color.set(!s.duo?0xffffff:J.owner(i)?0xff6043:0x41eabb)
   }
   let pt=kind==='flowers'?J.flowerAt(s,i):kind==='halves'?J.wards(s)[i]:stamps[i]
   m.position.set(pt.x,(pt.h??(kind==='halves'?2.01:.37))+.062*Math.sin(clock*2.58+i*1.63),pt.z)
   ao.position.set(pt.x,.012,pt.z)
   m.rotation.x=-.41;m.rotation.y=.46*Math.sin(clock*1.83+i);halo.position.y=m.position.y+.56*Math.sin(pitch);halo.position.z=m.position.z+.56*Math.cos(pitch)*cy;halo.position.x=m.position.x+.56*Math.cos(pitch)*sy
   halo.material.opacity=.42+.15*Math.sin(clock*3.43+i)
  }
  plates.forEach((m,i)=>{
   m.visible=s.stage===3&&(i!==2||s.duo)
   let inUse=i===2?ps.some(J.onNorth):J.onSouth(ps[i],i)
   m.rotation.z=inUse?clock*1.19:0;m.position.y=inUse?.108:.056
   m.scale.setScalar(inUse?1.58+.067*Math.cos(clock*4):1.38)
  })
  vessels.forEach((m,j)=>{m.visible=!(s.cargo>=0&&J.orders[s.order]?.id===j)&&!(s.stage>=3&&j===1)})
  for(let [i,o] of birds.entries()){
   let q=ps[i],{bird,body,p,feet,wings,tail,head,ring}=o
   const b=s.brace?.i===i?s.brace:null,force=b?clip(b.t/.15):0,effort=force*(.92+.08*Math.sin(clock*11))
   let speed=q.speed||0,walk=clip(speed/2.93)*(1-force)
   p.position.set(q.x,heroH(q),q.z)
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
  pose(idle,ps,yaw)
 }
 const ray=new T.Raycaster()
 function floorPoint(u,v){
  ray.setFromCamera(new T.Vector2(2*u/innerWidth-1,1-2*v/innerHeight),cam)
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
