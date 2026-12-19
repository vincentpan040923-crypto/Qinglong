import * as J from './journey.js'
import {roads} from './roads.js'
import {rng} from '../vendor/paper/paperkit-2d.js'
import {line,oval,poly,blossom,leaf} from './atelier.js'
const paper='#fff0c6',red='#943a26',ink='#143f38',brass='#c7924a',jade='#16857f',sepia='#684027'
const caches={}
function chartData(hall,small){
 const k=+hall+':'+small
 if(caches[k])return caches[k]
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1520;c.height=small?1560:1440
 const scale=hall?89:32,W=c.width/2,H=720,r=rng(112)
 const fade=g.createRadialGradient(W,H,120,W,H,1020)
 fade.addColorStop(0,'#fff2ce');fade.addColorStop(1,'#dfc18b')
 g.fillStyle=fade;g.fillRect(0,0,c.width,c.height)
 for(let i=0;i<26000;i++){g.fillStyle=i%2?'#77492910':'#fffde62e';g.fillRect(r()*1520,r()*1440,r()*4+.5,r()*3+.5)}
 g.translate(W,H);g.scale(scale,scale);g.lineCap=g.lineJoin='round'
 function label(str,x,z,size=1.32,c=ink,stroke=paper){
  // 先以整数像素排字，再按字形墨迹中心对齐。避免 WebKit 舍入小于 1px 的字号。
  g.save()
  g.translate(x,z);g.scale(size/128,size/128)
  g.font='128px Brush,KaiTi,serif';g.textAlign='left';g.textBaseline='alphabetic'
  const m=g.measureText(str)
  const X=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
  const Y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
  const tx=Number.isFinite(X)?X:-m.width/2,ty=Number.isFinite(Y)?Y:44
  g.lineWidth=20;g.strokeStyle=stroke;g.strokeText(str,tx,ty)
  g.fillStyle=c;g.fillText(str,tx,ty)
  g.restore()
  }
 function path(points,col,w){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath()
  points.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.stroke()
 }
 function roof(x,z,w,yaw,layers=1){
  g.save();g.translate(x,z);g.rotate(-yaw);g.scale(w/3,w/3)
  oval(g,'#74492142',0,.01,1.48,.31)
  for(let level=0;level<layers;level++){
   g.fillStyle='#af6939';g.fillRect(-.94,-1.1,1.88,1.05)
   g.fillStyle='#f5d087';g.fillRect(-.8,-.79,1.6,.65)
   for(let i of [-1,1])line(g,sepia,.108,.41*i,0,.41*i,-.87)
   g.fillStyle=red;g.fillRect(-.27,-.7,.54,.7)
   poly(g,ink,[[-1.47,-.97],[-.85,-1.64],[.85,-1.64],[1.47,-.97],[1.31,-.78],[-1.31,-.78]])
   line(g,brass,.082,-1.4,-.96,0,-.93,1.4,-.96)
   line(g,red,.085,-1.02,-1.76,-.82,-1.6,.82,-1.6,1.02,-1.76)
   for(let j=-3;j<=3;j++)line(g,'#749379',.054,.212*j,-1.48,.309*j,-1.03)
   g.translate(0,-1.01);g.scale(.87,.87)
  }
  g.restore()
 }
 if(!hall){
  for(let i=0;i<470;i++){
   const x=r()*46-23,z=r()*45-22.5
   oval(g,i%3?'#91a3641f':'#bf813119',x,z,.4+r()*2.36,.17+r()*.86,-.4)
  }
  for(let rule of [0,1]){
   for(let [ps,w,stone] of roads)path(ps,rule?stone?'#edc087':'#ffedbc':'#c69358',w*(rule?1.43:1.6))
  }
  let canal=[],jiang=[]
  for(let z=-26;z<=26;z+=.25){
   if(z>=-17)canal.push([J.tide(z),z])
   jiang.push([z,J.river(z)])
  }
  for(let [col,w] of [[sepia,6.9],['#ffe9af',6.74],['#578478',6.45],['#8bb6a1',6.19],['#489a90',5.68],['#408a83',4.84]]){
   path(canal,col,w);path(jiang,col,w)
  }
  for(let i=0;i<378;i++){
   let x=r()*46-23,z=r()*41-18.2
   if(i%2){x=J.tide(z)+r()*4-2}else z=J.river(x)+r()*4-2
   line(g,i%3?'#f4f6bb72':'#2a6c6557',.05,x-.26,z,x+.05,z-.062,x+.31,z+.02,x+.83,z-.052)
  }
  for(let [x,z] of J.trees){
   oval(g,'#57422263',x,z,.69,.23)
   for(let j=0;j<6;j++){
    oval(g,['#975e28','#8d7c31','#cd7b2a','#827636','#61713d','#d49237'][j],x+Math.sin(j*4)*.44,z-.43+j*-.151,.59,.44)
   }
  }
  for(let [x,z,w,yaw] of J.houses)roof(x,z,w*.91,yaw)
  roof(11.1,6.71,3.6,0,3)
  roof(J.northDoor.x,J.northDoor.z,2.45,0)
  for(let i=-6;i<=6;i++){
   g.fillStyle=sepia;g.fillRect(i*.552-.32,-.8,.64,1.6)
   g.fillStyle='#dca668';g.fillRect(i*.552-.265,-.64,.5,1.27)
  }
  for(let i=0;i<10;i++){
   g.fillStyle='#6b4126';g.fillRect(9.17,-16.43+.46*i,3.02,.5)
   g.fillStyle='#c48344';g.fillRect(9.29,-16.4+.46*i,2.78,.414)
  }
  for(let x of [-16.9,17.56]){
   let z=J.river(x)
   poly(g,sepia,[[x-2,z],[x+1.84,z],[x+1.2,z+.72],[x-1.12,z+.72]])
   poly(g,paper,[[x-.26,z-.24],[x-.26,z-2.1],[x+.62,z-1.31],[x+1,z-.24]])
   line(g,sepia,.09,x-.31,z,x-.31,z-2.33)
  }
  const tags=[[-11,16.13,'衔春'],[-13.34,8.98,'听井'],[-10.71,2.94,'认瓷'],[-5.65,.03,'踏潮'],[10.66,-14.65,'出海'],[14.76,-3.53,'来信'],[11.04,9.7,'归镜']]
  for(let [i,[x,z,name]] of tags.entries()){
   const side=i<4?-1:1
   const radius=small?.76:.91
   oval(g,sepia,x,z,radius+.13);oval(g,paper,x,z,radius+.075);oval(g,red,x,z,radius)
   label(String(i+1),x,z,radius*1.47,paper,red)
   if(!small)label(name,x+side*3.03,z,1.68)
  }
  label('北寺藏阁',-10.16,-5.49,small?1.08:1.54,red)
  if(!small){
   label('青 龙 江',-4.85,-16.55,1.67,paper,'#397a73')
   Array.from('老通波塘').forEach((s,i)=>label(s,.12,-9.81+i*1.67,1.44,paper,'#337669'))
   label('南寺',11.32,13.92,1.51,sepia)
   label('茶肆',-19.5,2.4,1.3);label('客栈',-6.28,10.19,1.25);label('渡口',-5.24,-3.34,1.25)
   label('水驿',14.51,-8.48,1.31)
  }
 }else{
  g.fillStyle='#9d5b30';g.fillRect(-7.13,-7,14.26,14.1)
  g.fillStyle='#e9b975';g.fillRect(-6.9,-6.78,13.8,13.66)
  for(let j=-7;j<7;j++)line(g,'#b47842',.029,-6.85,j+.25,6.85,j+.25)
  g.fillStyle=red;g.fillRect(-.96,.22,1.92,6.85)
  oval(g,greenColor(),0,0,2.66);blossom(g,0,0,2.34,'#84a27f',12)
  J.displays.forEach((p,i)=>{
   g.fillStyle=red;g.fillRect(p.x-1.04,p.z-.48,2.08,.96)
   label(J.galleryNames[i],p.x,p.z,.68,paper,red)
  })
  label('出口',0,6,.79,paper,red)
 }
 function greenColor(){return '#365f4a'}
 if(!small){
  g.save();g.translate(hall?6.25:20.17,hall?-5.35:15.26)
  if(hall)g.scale(.39,.39)
  poly(g,red,[[0,-1.78],[-.66,.38],[0,-.06],[.66,.38]])
  label('北',0,1.42,1.3);g.restore()
 }
 return caches[k]={c,scale,W,H}
}
export function drawAtlas(canvas,s,small,headings){
 // 图面上北下南，世界坐标 +x 东、+z 南。屏幕箭头局部零度朝上。
 const hall=!!s.hall,p=s.heroes[s.active]
 const angles=s.heroes.map((q,i)=>Math.PI-(headings?.[i]??q.facing??0))
 const stamp=[hall,small,s.duo,s.active,...s.heroes.flatMap((o,i)=>[
  o.x.toFixed(2),o.z.toFixed(2),s.duo||i===s.active?angles[i].toFixed(3):''
 ])].join()
 if(canvas.stamp===stamp)return
 canvas.stamp=stamp
 let {c,scale,W,H}=chartData(hall,small)
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const sw=small?(hall?8.8:13.6)*scale:c.width,sh=sw*h/w
 const u=small?J.clip(W+p.x*scale-sw/2,0,c.width-sw):0,v=small?J.clip(H+p.z*scale-sh*.446,0,c.height-sh):0
 g.drawImage(c,u,v,sw,sh,0,0,w,h)
 for(let i of [1-s.active,s.active]){
  let q=s.heroes[i],x=(W+q.x*scale-u)*w/sw,y=(H+q.z*scale-v)*h/sh
  let r=w*(small?.053:.014),color=i?'#c5351c':'#00665f'
  const marked=s.duo||i===s.active
  const pad=(marked?2.26:1.18)*r+1
  if(small){
   // 视野外的伙伴仍在边沿标出，底部留开「游镇图」题签。
   x=J.clip(x,pad,w-pad)
   const bottom=Math.abs(x-w/2)<w*.34?h*.69:h
   y=J.clip(y,pad,bottom-pad)
  }
  if(marked){
   g.save();g.translate(x,y);g.rotate(angles[i])
   poly(g,ink,[[0,-2.24*r],[-.96*r,-.94*r],[.96*r,-.94*r]])
   poly(g,paper,[[0,-1.95*r],[-.58*r,-1.09*r],[.58*r,-1.09*r]])
   g.restore()
  }
  oval(g,ink,x,y,r*1.18);oval(g,paper,x,y,r*1.08);oval(g,color,x,y,r*.82)
 }
}
