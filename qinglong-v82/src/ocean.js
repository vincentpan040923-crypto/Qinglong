import * as T from '../vendor/three.module.min.js'
import {rng} from '../vendor/paper/paperkit-2d.js'
import {paperLights,fitShadow,cloneMaterial} from '../vendor/paper/paperkit-3d.js'
import {grp,put,poly,line,oval,leaf,tex,blossom} from './atelier.js'
import {clip,PI,rockX,bank} from './journey.js'
const rice='#fae5a5',red='#b02d18',gold='#ffb537'
function seaInk(){
 let c=document.createElement('canvas'),r=rng(719)
 c.width=c.height=1024
 let g=c.getContext('2d')
 g.fillStyle='#236e73';g.fillRect(0,0,1024,1024)
 for(let i=0;i<640;i++){
  let x=r()*1024,y=r()*1024,a=r()*6.28,L=r()*30+17
  for(let dx of [-1024,0,1024])for(let dy of [-1024,0,1024]){
   if(x+dx<-110||x+dx>1134||y+dy<-110||y+dy>1134)continue
   let t=rng(7100+i)
   oval(g,i%2?'#49b49f31':'#00426235',x+dx,y+dy,L*1.82,L*.74,a*.1)
   for(let j=0;j<5;j++){
    let xx=x+dx+t()*38-19,yy=y+dy+j*4
    leaf(g,['#e9cd804e','#8bd9ba78','#0a526cbb','#125b6194'][i%4],xx,yy,t()*63+9,2+t()*3,.22*Math.cos(a))
   }
  }
 }
 for(let i=0;i<90000;i++){g.fillStyle=i%2?'#e1dcb723':'#0e202523';g.fillRect(r()*1024,r()*1024,r()*4,1)}
 let t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,4);return t
}
export function buoy(A,j){
 let root=grp('引灯')
 let pole=A.cut('引灯杆',[[-.079,0],[.079,0],[.051,1.74],[-.051,1.74]],P=>{P.fill('#712c18');P.draw(g=>{for(let y of [.16,.28,.75,1.49,1.6])line(g,gold,.05,-.07,y,.07,y)})},{thickness:.118,edgeWidth:.014})
 put(root,pole)
 let banner=A.cut('海门'+j,[[0,0],[.86,.14],[.61,.42],[.87,.86],[0,.91]],P=>{
  P.gradient(red,j>0?'#db3b1c':'#f67833')
  P.draw(g=>{line(g,rice,.039,0,.09,.7,.18,.53,.43,.74,.8,0,.84);blossom(g,.273,.468,.202,rice,6)})
 },{edgeWidth:.018,thickness:.04})
 put(root,banner,0,.74,0).scale.x=j
 put(root,A.lamp(),0,1.88,0,0,.84)
 put(root,A.seal(2),0,.065,0,0,.75).rotation.x=-PI/2
 return root
}
export function crag(A){
 let root=grp('暗礁')
 for(let k=0;k<3;k++){
 let rock=A.cut('墨石',[[-.63,.017],[-.43,.34],[-.27,.39],[-.13,.77],[.13,.94],[.43,.48],[.64,.35],[.75,.035]],P=>{
  P.gradient('#152531','#645450')
  P.draw(g=>{poly(g,'#ab7650',[[-.12,.77],[.13,.94],[.24,.59],[.04,.48]])
   poly(g,'#312f35',[[.13,.94],[.49,.04],[.75,.035],[.4,.56]])
   poly(g,'#67413a',[[-.62,.03],[-.416,.31],[-.32,.28],[-.41,.03]])
   line(g,'#f07c3b',.055,-.62,.15,-.29,.23,.13,.18,.42,.23,.63,.1)
   line(g,rice,.038,-.58,.03,-.24,.108,.02,.05,.39,.108,.65,.07)
  })
 },{thickness:.19,edgeWidth:.024})
 put(root,rock,[0,.39,-.36][k],.02,.26*k-.27,.39*k-.26,[1,.69,.42][k])
 }
 return root
}
export function shore(A,j){
 const g=grp('纸浜'),r=rng(4671+j*742)
 let rim=[]
 for(let i=0;i<88;i++){
  let a=i*PI/44,sc=1+.085*Math.sin(5*a+j)+.051*Math.cos(7*a-j)+.047*Math.sin(13*a+.3*j)+.015*r()
  rim.push([3.26*sc*Math.cos(a),2.85*sc*Math.sin(a)])
 }
 for(let [i,c] of ['#ffe9b2','#215b58','#90613a','#e5bb6a'].entries()){
  let m=A.cut('浜'+j+'-'+i,rim,P=>{
   P.fill(c)
   if(i!==3)return
   P.draw(g=>{
    for(let k=0;k<110;k++){
     let a=r()*PI*2,l=Math.sqrt(r())*.9
     oval(g,['#f4d98080','#74905a95','#53714485','#ce913c90'][k%4],3.2*l*Math.cos(a),2.66*l*Math.sin(a),.53+r()*.34,.39)
    }
    for(let k=0;k<840;k++){
     let x=r()*6.4-3.2,z=r()*5.6-2.8
     if(k%17===0)blossom(g,x,z,.058,rice,5)
     else leaf(g,['#fff1b5','#d48b35','#375f3b','#688442'][k%4],x,z,.07+r()*.16,.056+r()*.02,r()*2*PI)
    }
    for(let [k,u] of rim.entries()){
     let v=rim[(k+1)%rim.length]
     for(let a of [.872,.964])line(g,a>.9?'#f3d281':'#bb7745',.057,a*u[0],a*u[1],a*v[0],a*v[1])
    }
   })
  },{pxPerUnit:i===3?77:21,edgeWidth:.02,thickness:i===2?.09:.036,contact:null})
  put(g,m,0,[.018,.053,.095,.165][i],0,0,[1.063,1.038,1,.993][i]).rotation.x=-PI/2
 }
 return g
}
export function seaWorld(A,fast,contact){
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.1,122)
 let r=rng(695)
 const lights=paperLights(scene,{key:'#fff0c7',keyDir:[-.83,1.42,.49],keyIntensity:2.29,fill:'#ffefda',fillIntensity:.93,sky:'#fff5d4',skyIntensity:.88,ground:'#8b9978',mapSize:fast?1024:2048,shadowExtent:15})
 lights.key.shadow.normalBias=.014;fitShadow(lights,new T.Vector3(0,0,-4))
 let map=seaInk(),water=put(scene,new T.Mesh(new T.PlaneGeometry(96,96),new T.MeshStandardMaterial({map,roughness:.87,transparent:true,opacity:.84})),0,-.015,-5)
 water.rotation.x=-PI/2;water.receiveShadow=true
 const disc=new T.CircleGeometry(1,44)
 function pool(p,c,x,y,z,w,h,op=1){
  let m=put(p,new T.Mesh(disc,new T.MeshBasicMaterial({color:c,transparent:op<1,depthWrite:op===1,opacity:op})),x,y,z)
  m.rotation.x=-PI/2;m.scale.set(w,h,1);return m
 }
 let gateSets=[],twinkles=[],islets=[]
 for(let i=0;i<6;i++){
  let p=put(scene,grp('水门'))
  let line1=pool(p,'#ffda69',0,.048,0,1,.068)
  let bits=Array.from({length:9},(_,j)=>pool(p,'#ffe7ad',0,.051,-.172,.043,.04))
  let flags=[-1,1].map(j=>put(p,buoy(A,j)))
  let rock=put(scene,crag(A));contact(rock,0,0,2.31,1.63,.84,.018)
  let ink=pool(rock,'#742b19',0,.024,0,1.025,.789,.56)
  gateSets.push({p,flags,rock,line1,bits,ink})
 }
 for(let i=0;i<7;i++)for(let side of [-1,1]){
  let root=put(scene,grp('墨岸'),side*(10.2+r()*2.23),0,0,r()*.51-.23,.83+r()*.47)
  let face=put(root,grp('林岬'))
  put(root,shore(A,i%4))
  face.position.y=.068
  for(let k=0;k<3;k++)put(face,crag(A),side*(k*.96-1.93),.11,1.79+.36*k,.8*r(),.36+r()*.42)
  put(face,A.tree((i+2)%6),side*.45,.11,-1.88,.3,.76)
  put(face,A.hedge((i+2)%6),-side*2.27,.106,-.63,-.44,.91)
  put(face,A.hedge(i%6),-side*2.07,.106,.68,.4,.73)
  for(let j=0;j<4;j++)put(face,A.hedge((i+j)%6),j*1.14-1.67,.138,1.06+Math.cos(j*2)*.31,.41*r()-.17,.8+r()*.5)
  put(face,A.tree((i+1)%6),1.68*side,.13,-.46,.63,.97)
  put(face,A.tree((i+4)%6),-1.5*side,.13,.08,-.32,.59)
  let house=put(face,i%5===0?A.tower():A.house((i+(side===1?1:0))%6),0,.12,.63,-side*.34,i%5===0?.75:.84)
  let mast=put(face,A.banner(i%6),-1.65*side,.17,.95,.16,.78)
  islets.push({root,face,offset:i*7.38+(side>0?3:0),side,house,mast,i})
 }
 let junk=put(scene,A.junk(),0,0,0,1.12,.78)
 for(let o of junk.children)if(o.name.startsWith('帆'))o.rotation.y=-.69
 for(let k=0;k<2;k++)put(junk,A.parrot(k).bird,-1.06+k*1.98,.44,.17,-1.79,.409)
 let reflection=junk.clone();scene.add(reflection);reflection.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 let dark=pool(scene,'#152e34',0,.015,0,.76,1.84,.57)
 // Paper rollers, reefs, floating shoal boundaries and sail trails live in the same coordinates as the boat.
 const rollers=Array.from({length:3},(_,i)=>{
  const crest=put(scene,grp('外海涌浪'))
  for(let j=0;j<3;j++){
   // Layered sweeping crests, relief spray and printed contours. The contact footprint matches the gold gate.
   let top=[]
   for(let k=0;k<=64;k++){
    let x=1-k/32
    top.push([x,.085+Math.sqrt(1-x*x)*(.43+.105*Math.cos(9*x+j*2)+.068*Math.sin(17*x+.42*j))])
   }
   const m=A.cut('外海浪脊'+j,[[-1,0],[1,0],...top],P=>{
    P.gradient(['#135169','#1a8597','#39aeb2'][j],['#33a1a2','#98dad0','#d3efdc'][j])
    P.draw(g=>{
     for(let k=1;k<top.length;k++){
      const [a,b]=top[k-1],[x,y]=top[k]
      line(g,'#fff5cb',.059,a,b-.022,x,y-.022)
      line(g,'#b3e8dd',.013,a,b*.62,x,y*.62)
      if(k%4===0)oval(g,'#fff9d6',x,y-.047,.032,.052)
     }
    })
   },{edgeColor:'#bdeae1',thickness:.052,edgeWidth:.012,pxPerUnit:226})
   put(crest,m,0,.035,j*.26,.024*(j-1),1.06).rotation.x=-.23-j*.25
   m.scale.y=1.47-j*.31
  }
  for(let j=0;j<15;j++){
   const drop=pool(crest,'#fff9d8',Math.sin(j*778)*.95,.3,.21,.028,.05)
   drop.rotation.x=-.72
  }
  return crest
 })
 const shoals=[],wind=[],planks=[]
 for(let sign of [-1,1]){
  for(let i=0;i<19;i++){
   const x=sign*(bank+.57)
   const m=pool(scene,'#ffe09b',x,.042,0,.041,.58,.71)
   const float=put(scene,A.cut('浅滩界桩',[[-.077,0],[.077,0],[.117,.31],[0,.42],[-.117,.31]],P=>{
    P.fill('#9d321a');P.draw(g=>{line(g,rice,.077,-.13,.18,.13,.18);line(g,gold,.04,-.13,.31,.13,.31)})
   },{thickness:.105,edgeWidth:.014}),x,.01,0)
   shoals.push({m,float,i,sign})
  }
  for(let i=0;i<9;i++){
   let m=pool(scene,'#fff2c8',0,.52,0,.017,.3,.39)
   wind.push({m,sign,i})
  }
 }
 const sails=junk.children.filter(c=>c.name.startsWith('帆')||c.name.startsWith('桅')).map(m=>({m,rot:m.rotation.z,base:m.position.y}))
 const dyes=[]
 const redInk=m=>{
   let dye=cloneMaterial(m)
   if(dye.color)dyes.push([dye,dye.color.clone()])
   return dye
 }
 junk.traverse(m=>{if(m.isMesh)m.material=Array.isArray(m.material)?m.material.map(redInk):redInk(m.material)})
 const hot=new T.Color('#ff1806')
 for(let i=0;i<13;i++){
  let m=A.cut('木屑'+i%2,[[-.19,0],[.04,-.04],[.18,.06],[.22,.14],[-.108,.11]],P=>{
   P.fill(i%2?'#ce8231':'#8e3e20');P.draw(g=>line(g,rice,.021,-.19,.076,.15,.081))
  },{thickness:.086,edgeWidth:.013})
  planks.push(put(scene,m))
 }
 const outer=[]
 for(let i=0;i<10;i++){
  let k=put(scene,grp('远礁'))
  for(let j=0;j<3;j++)put(k,crag(A),.6*j-.55,0,j*.43,.49*j,1.51-j*.42)
  k.position.x=(i%2?1:-1)*(8.94+2.21*Math.sin(5*i)+.45)
  outer.push(k)
 }
 const gusts=Array.from({length:11},(_,i)=>{
  let m=pool(scene,'#fff5bc',0,.84+i%3*.26,0,1.29,.027,.41)
  m.rotation.z=-.35+.049*i;return m
 })

 let foam=[]
 for(let side of [-1,1])for(let i=0;i<15;i++){
  let whorl=A.cut('波墨'+i%2,[[-.86,.05],[-.32,.186],[.07,.28],[.5,.24],[.94,.117],[.46,.134],[.16,.119],[.46,.043],[0,.069],[-.51,0]],P=>{P.fill(i%2?'#d3dbac':'#73b7a2')},{thickness:.019,edgeWidth:.007,edgeColor:'#f9d894',pxPerUnit:120})
  put(scene,whorl,side*(6.4+r()*6),.043,0,r()*.64-.31,.43+r()*.61).rotation.x=-1.28
  foam.push({m:whorl,z:i*2.49+r(),side})
 }
 let wake=Array.from({length:30},(_,j)=>pool(scene,'#fff2bd',0,.046,0,.062,.04,.71))
 for(let i=0;i<165;i++){let m=pool(scene,i%5?'#a2dfbc':'#ffc66e',0,.011,0,.04,.012,.68);twinkles.push({m,x:r()*28-14,z:r()*34-24,w:r()*.37+.13})}
 function frame(s){
  let d=s.task,t=d.elapsed||0,z0=Math.min(2,d.zone)
  const hit=clip(d.grace/.86),wreck=d.reason&&d.reason!=='错过两道金线'?clip(1-d.damage/1.32):0
  const focus=Math.sin(hit*PI)*.97+wreck*.32
  let ratio=innerWidth/innerHeight,len=Math.max(20.8,21/ratio)*(1-.125*focus)
  cam.aspect=ratio;cam.position.set(d.boat*focus*.58,len*.778,len*.628-4.51+focus*2.68)
  cam.lookAt(d.boat*focus*.58,0,-4.51+focus*2.68);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  water.material.color.set(['#c6ffe7','#dfebea','#8cc6ff'][z0])
  map.repeat.set(z0===2?3.15:4,z0===2?3.15:4)
  for(let [i,o] of outer.entries()){
   o.visible=z0===2;o.position.z=(i*7.61+d.pos)%38-27;o.position.y=-.18+.054*Math.sin(t*1.9+i)
  }
  for(let [i,c] of rollers.entries()){
   const wave=d.swells[i]
   const gap=wave?wave.p-d.pos:100
   c.visible=!!wave&&gap<18.8&&gap>-6.5&&wave.foam<.7
   if(c.visible){
    const phase=wave.rolling*5.8+i*2.3
    const grow=clip((18.8-gap)/4.1),fall=wave.hit?clip(1-wave.foam/.7):clip((gap+6.5)/3.5)
    const h=grow*fall,roll=Math.sin(phase)
    c.position.set(wave.x,.044,d.pos-wave.p)
    c.scale.set(wave.width/2.18,(1.09+.087*roll)*Math.max(.01,h),1)
    c.rotation.z=.043*Math.sin(phase*.76)
    c.children.forEach((m,k)=>{
      if(k<3){
       const cycle=phase-k*1.46
       m.position.z=(k-1)*.32+.11*Math.cos(cycle)
       m.position.y=.05+.075*Math.sin(cycle)
       m.rotation.x=-.41-k*.19+.23*Math.sin(cycle)
       m.scale.y=(1.53-k*.32)*(.91+.16*Math.cos(cycle))
       return
      }
      const life=(1.26*t+k*.681)%1
      m.position.y=.46+Math.sin(PI*life)*(.44+(k%5)*.137)
      m.position.z=-.14+life*.99;m.visible=life<.94&&h>.12
    })
   }
  }
  for(let {m,float,i,sign} of shoals){
   let pos=(i*1.92+d.pos)%36.48-26
   m.position.z=float.position.z=pos
   m.material.color.set(Math.abs(d.boat)>4.13&&Math.sign(d.boat)===sign?'#ff6040':'#ffecad')
   float.visible=i%3===0;float.rotation.z=.068*Math.cos(t*3+i)
  }
  for(let {m,sign,i} of wind){
    m.visible=d.velocityZ>d.speed*1.09
    let q=(d.rush*.23+i*.212)%1
    m.position.set(d.boat+(1.01+.24*(i%4))*sign,.69+(i%3)*.29,-2.84+q*6)
    m.scale.y=.34+.53*q;m.material.opacity=Math.sin(PI*q)*.8
  }
  gusts.forEach((m,i)=>{
   m.visible=Math.abs(d.sway)>.22
   m.position.set((d.sway>0?1:-1)*((i*2.93+13*t)%17-8.5),.77+i%3*.24,-15+i*1.74)
   m.material.opacity=clip(Math.abs(d.sway)*.22)
  })

  scene.background=new T.Color(['#ede5c0','#f3c28a','#8cc4bf'][Math.min(d.zone,2)])
  scene.fog=new T.Fog(scene.background,len+3.42,len+16.57)
  map.offset.y=d.pos/24
  for(let u of islets){
   let z=(u.offset+d.pos)%(7*7.38)-36
   u.root.position.z=z;u.root.visible=z0!==2&&z<12&&z>-31
   u.root.position.x=u.side*(10.45+Math.sin(u.offset)*.87+Math.min(d.zone,2)*1.24)
   u.face.rotation.x=-(1-clip((z+22)/6)) *1.54
   u.house.visible=z0===0
   u.mast.visible=z0===0;u.root.scale.setScalar(z0===1?.81:.95)
  }
  for(let [i,g] of d.gates.entries()){
   let {p,rock,flags,bits,line1,ink}=gateSets[i],z=d.pos-g.p
   p.visible=z<6&&z>-26;rock.visible=g.rock!=null&&z+4.32<6&&z+4.32>-24
   p.position.set(g.x,.018,z)
   flags.forEach((o,j)=>{o.position.x=d.width*(j?1:-1);o.rotation.z=.06*Math.sin(4*t+j);o.rotation.y=.17*Math.sin(2*t+i)})
   bits.forEach((o,j)=>{o.position.x=(j-4)*d.width*.215;o.position.y=.13+.08*Math.sin(t*5+j)})
   rock.position.set(rockX(d,g)??0,g.hit?-.26:.033,z+4.32)
   ink.material.opacity=.47+.28*Math.cos(t*6)
   line1.scale.x=d.width;line1.material.color.set(g.passed===null?'#ffd666':g.passed?'#76ff9b':'#bf6035')
  }
  const shock=hit*Math.sin(54*d.grace),redness=hit*(.64+.36*Math.cos(21*d.grace))+wreck*.17
  for(let [mat,c] of dyes){
   mat.color.copy(c).lerp(hot,clip(redness*1.32))
   if(mat.emissive)mat.emissive.copy(hot).multiplyScalar(redness*.83)
  }
  for(let {m,rot,base} of sails){m.rotation.z=rot-wreck*1.18;m.position.y=base-wreck*.23}
  for(let [i,m] of planks.entries()){
   m.visible=wreck>0
   m.position.set(d.boat+.39*Math.sin(i*3.4)+2.25*Math.sin(i*7)*wreck,.095+Math.sin(wreck*PI)*(1.11+i%4*.32),Math.cos(i*6.3+2)*.3+2.5*Math.cos(4*i)*wreck)
   m.rotation.set(i+3*wreck,wreck*11,i+wreck*8)
  }
  junk.position.set(d.boat+shock*.162,.074+.043*Math.sin(t*3)+.36*Math.sin(PI*d.toss/.57)-.51*wreck,0)
  junk.rotation.set(.014*Math.cos(t*3)+wreck*.38,1.26-d.velocity*.055+shock*.083,.053*Math.sin(3.1*t)+shock*.24+wreck*.72+.16*Math.sin(PI*d.toss/.57))
  reflection.position.set(d.boat,-.134,0);reflection.rotation.set(-junk.rotation.x,junk.rotation.y,-junk.rotation.z);reflection.scale.y=-junk.scale.y*.709
  dark.position.x=d.boat;dark.rotation.z=junk.rotation.y-1.57

  wake.forEach((o,j)=>{let k=((j/30+.146*d.rush)%1);o.position.set(d.boat-k*d.velocity*.54+(j%2?1:-1)*(.31+1.2*k),.048,.054+(2.35+1.64*d.velocityZ/d.speed)*k);o.scale.set(.125,.33*(1-k),1);o.material.opacity=.9*(1-k)})
  foam.forEach(({m,z},j)=>{m.position.z=(z+d.pos)%37.35-26;m.position.y=.019+.023*Math.sin(t*3+j)})
  twinkles.forEach(({m,x,z,w},j)=>{m.position.set(x,.028,(z+d.pos+34)%34-24);m.scale.x=w*(.71+.45*Math.sin(4.11*t+j))})
 }

 return {frame,scene,cam,junk,gateSets,rollers,islets}
}
