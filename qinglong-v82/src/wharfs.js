import * as T from '../vendor/three.module.min.js'
import {grp,put,text,oval,line,poly,beam,tile,blossom} from './atelier.js'
import * as J from './journey.js'
import {board} from './pavilion.js'
// Independent paper solids. Every pier and roof has returns on the back and sides.
export function details(A,scene,fold,contact){
 const red='#973623',tea='#472c1e',gold='#f4c571',PI=Math.PI
 const cut=(id,w,h,paint,th=.04)=>A.cut('街坊'+id,[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],paint,{thickness:th,pxPerUnit:154,edgeColor:tea,edgeWidth:.012,contact:null})
 function stone(w,h,i){
  return cut('条石'+w+i,w,h,p=>{p.gradient('#716754','#b5a686');p.draw(g=>{
   line(g,'#f3d8a3',.028,-w*.49,h-.019,w*.49,h-.018)
   for(let j=0;j<28;j++)oval(g,j%2?'#583e303d':'#f9ddaa5c',(p.r()-.5)*w,h*p.r(),.022+p.r()*.054,.008+p.r()*.024,.1)
  })},.38)
 }
 for(let sign of [-1,1]){
  for(let j=-12;j<=17;j++){
   if(Math.abs(j)<2||j>10&&sign>0||j>6&&sign<0||j< -8&&sign<0)continue
   const x=sign*3.1+J.tide(j)
   put(scene,stone(.986,.264,(j+15)%3),x,-.117,j,PI/2-Math.atan((J.tide(j+.5)-J.tide(j-.5))))
   if(!((j+15)%4))put(scene,cut('木桩',.15,.43,beam,.151),x-.25*sign,-.05,j)
  }
  for(let i=4;i<19;i++)if(sign<0||i<9||i>12){
   let x=sign*i,z=J.river(x)+3.3
   put(scene,stone(1,.264,i%3),x,-.1,z,-Math.atan(J.river(x+.5)-J.river(x-.5)))
  }
 }
 function pavilion(title,wide,color){
  let g=grp(title),w=wide
  const stand=cut('立柱',.151,1.73,p=>{p.gradient('#7d2718','#c3552f');p.draw(g=>{
   for(let y of [.12,.21,1.31,1.47,1.6])line(g,gold,.025,-.085,y,.085,y)
  })},.152)
  for(let i of [-1,1])for(let k of [-1,1]){
   let x=i*(w*.5-.43),z=k*.57
   put(g,stand.clone(),x,0,z)
   put(g,stone(.29,.158,0),x,0,z)
   for(let j=0;j<3;j++)put(g,cut('铺作'+j,.32+j*.166,.12,beam,.154),x,1.37+j*.117,z,j===1?PI/2:0)
  }
  for(let k of [-1,1]){
   put(g,cut('通梁'+w,w-.24,.16,beam,.115),0,1.531,k*.578)
   const roof=put(g,cut('重檐'+w,w+.11,1.232,tile,.068),0,1.704,1.04*k,k===1?0:PI)
   roof.rotation.order='YXZ';roof.rotation.x=-1.008
   for(let i of [-1,1])put(g,cut('挑梁',1.31,.096,beam,.102),i*(w/2-.414),1.62,0,PI/2)
  }
  const ridge=A.cut('脊'+w,[[-w*.535,.282],[-w*.43,.01],[w*.43,.01],[w*.535,.282],[w*.47,.247],[w*.4,.135],[-w*.4,.135],[-w*.47,.247]],p=>{p.gradient('#172e36','#55757a');p.draw(g=>line(g,gold,.019,-w*.51,.245,-w*.41,.069,w*.41,.069,w*.51,.245))},{thickness:.13,edgeWidth:.012})
  put(g,ridge,0,2.324,0)
  // 门匾固定在折页山门上，远近只用这一块，接近时单独显示地面引导。
  if(title==='北寺藏阁')board(A,g,title,0,1.042,.693,2.09,.529,color)
  else put(g,cut('匾'+title,1.59,.451,p=>{p.fill(color);p.draw(g=>{line(g,gold,.022,-.756,.04,.756,.04,.756,.406,-.756,.406,-.756,.04);text(g,title,0,.217,.305)})},.065),0,1.069,.665)
  for(let k of [-1,1])put(g,A.lamp(),k*(w*.5-.37),.966,.773,0,.84)
  return g
 }
 let west=pavilion('北寺藏阁',3.56,'#184f46')
 fold('寺门',west,-9.57,-7.42,.87,0,8.2,.08,2.76)
 let gate=pavilion('青龙寺',3.83,'#185047')
 fold('南寺门',gate,11.1,15.44,1.06,0,8,.07,3.6)
 for(let k of [-1,1]){
  for(let j=0;j<3;j++){
   const z=4.65+j*.83
   put(scene,stone(.824,.236,j),11.1+k*1.83,0,z+.06,PI/2)
  }
 }
 for(const [x,z,w] of [[-9.5,-8.92,2.62],[11.08,6.43,3.79]]){
  const base=put(scene,grp('寺院·砖台'),x,.004,z)
  const slab=cut('须弥座'+w,w,w,p=>{p.gradient('#8f795f','#c9ad82');p.draw(g=>{for(let i=0;i<6;i++)line(g,'#8f6b45',.013,-w/2,i*w/6,w/2,i*w/6)})},.18)
  put(base,slab,0,.084,w/2).rotation.x=-PI/2
  for(let i=0;i<3;i++)put(base,stone(1.32,.24,i),0,-.04-i*.05,w/2+.25+i*.28)
  contact(scene,x,z,w*2,w*1.62,.81)
 }
 function stall(i){
  const o=grp('竹棚')
  for(let a of [-1,1]){
   for(let b of [-1,1])put(o,cut('竹撑',.07,1.62,beam,.072),a*.97,0,.36*b)
   put(o,cut('绸杆',2.23,.087,beam,.083),0,1.48,a*.41)
   put(o,cut('凳腿',.66,.43,beam,.12),a*.68,0,0,PI/2)
  }
  put(o,cut('案面',1.93,.741,beam,.09),0,.43,.374).rotation.x=-PI/2
  for(let k=-3;k<=3;k++){
   const towel=cut('布棚'+i+k,.343,1.27,p=>{p.gradient(k%2?'#bd8f53':i?'#8c3821':'#195046',k%2?'#f7daa0':i?'#c45b35':'#498176')},.035)
   put(o,towel,k*.343,1.511,.65).rotation.x=-1.31
   put(o,cut('布帘'+i+k,.341,.18,p=>{p.fill(k%2?'#f1ca86':i?red:'#145648');p.draw(g=>blossom(g,0,.1,.049,gold))}),k*.343,1.342,.65)
  }
  for(let n=0;n<3;n++)put(o,A.ware((n+i)%3),-.62+n*.62,.494,.03,0,.49)
  return o
 }
 fold('陶摊',stall(0),-18.43,3.72,.91,.42,6.9,.046,1.81)
 fold('茶摊',stall(1),6.96,-10.43,.82,.26,6.9,.046,1.67)
 for(const [x,z,yaw] of [[-3.38,-2.91,PI/2],[-3.36,10,PI/2],[3.67,3.8,-PI/2]]){
  let planks=grp('接船台')
  for(let i=0;i<9;i++){
   put(planks,cut('短板',1.33,.217,beam,.08),0,.111,i*.222).rotation.x=-PI/2
   if(i%4===0)for(let k of [-1,1])put(planks,cut('缆柱',.141,.424,beam,.13),k*.59,0,i*.22)
  }
  put(scene,planks,x,0,z,yaw)
 }
}
