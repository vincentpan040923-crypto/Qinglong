// 北岸的木栈桥与水驿。坐标、登船印、投递位均与寻路使用同一份地形。
import {pier as P,office,contacts,clip,PI} from './journey.js'
import {grp,put,oval,line,poly,blossom,ellipse,beam,tile,text} from './atelier.js'
const red='#aa3521',jade='#15514b',gold='#ffcd71',ink='#492819',ivory='#fff0c5'
const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]
export function northShore(A,scene,fold,contact){
 const cut=(key,pts,paint,th=.053,color=ink)=>A.cut('北岸·'+key,pts,paint,{thickness:th,edgeWidth:.013,pxPerUnit:198,contact:null,edgeColor:color})
 const flat=(o,m,x,y,z)=>{let b=put(o,m,x,y,z);b.rotation.x=-PI/2;return b}
 const post=(o,x,z,h)=>put(o,cut('梁柱'+h,rect(.13,h),b=>{
  b.gradient('#733421','#ac5425');b.draw(g=>{line(g,'#c57737',.017,-.027,0,-.027,h)
   for(const y of [.07,h-.17,h-.07])line(g,gold,.03,-.1,y,.1,y)})
 },.13,'#723824'),x,0,z)
 function plaque(str,w,h,color){
  return cut(str,rect(w,h),b=>{b.fill(color);b.draw(g=>{
   g.strokeStyle=gold;g.lineWidth=.021;g.strokeRect(.04-w/2,.04,w-.08,h-.08)
   text(g,str,0,h*.49,h*.68,ivory)
   for(let k of [-1,1])blossom(g,k*(w/2-.13),h*.5,.062,gold)
  })},.082)
 }
 const wharf=put(scene,grp('青龙埠 · 码头'),P.x,0,P.back,PI),length=P.back-P.front
 // 起坡、桐木长板、枕梁、石砌驳岸。木纹、铆钉与截面分层。
 const board=(n,h)=>cut('栈板'+n,rect(3.08,h),b=>{
  b.gradient(['#98512a','#a95f30','#a55b28'][n%3],'#dea35e')
  b.draw(g=>{
   for(let j=0;j<24;j++){
    const t=b.r(),x=b.r()*3.22-1.86
    line(g,j%2?'#6a361f55':'#ffe3a943',.007,x,t*h,x+.39,t*h+.012,x+.86,t*h)
   }
   for(const k of [-1,1]){oval(g,ink,k*1.13,h*.53,.035);oval(g,'#ebad61',k*1.13,h*.56,.015)}
   line(g,'#eeb76d',.018,-1.55,h-.028,1.55,h-.028)
   let x=b.r()*1.1-.55
   oval(g,'#8c482349',x,h*.5,.087,.022);oval(g,'#ffd1847f',x+.01,h*.51,.044,.009)
  })
 },.104,'#71361c')
 contact(wharf,0,length/2,4.7,6.42,.7)
 const L=(length-.64)/12
 for(let j=0;j<12;j++)flat(wharf,board(j%5,L-.006),0,P.top-.052,length-j*L)
 for(let j=0;j<2;j++){
  const h=Math.hypot(.32,.09)
  let step=flat(wharf,board(j+6,h-.004),0,j*.09+.041,.32*(j+1)+.013)
  step.rotation.x-=Math.atan2(.09,.32)
 }
 for(let side of [-1,1]){
  put(wharf,cut('纵梁',rect(length-.57,.136),beam,.21),side*1.27,-.021,(length+.57)/2,PI/2)
  const pierCap=cut('柱顶',ellipse(.136,.136,0,16),b=>{b.fill('#e7b268');b.draw(g=>{
   oval(g,'#8e4c24',0,0,.095);oval(g,'#ca7e3c',0,0,.071);oval(g,ink,0,0,.031)})},.051)
  for(let j=0;j<4;j++){
   const x=side*1.421,z=.785+1.12*j
   put(wharf,cut('系缆木桩',rect(.198,.69),b=>{
    b.gradient('#361f19','#a94d23');b.draw(g=>{
     for(let k=0;k<4;k++)line(g,k%2?'#f5bd66':'#ac691d',.032,-.13,.43+.035*k,.12,.46+.035*k)
    })},.198,'#8b4725'),x,-.047,z)
   flat(wharf,pierCap.clone(),x,.643,z)
   if(j===3||side===1&&j===2)continue
   const arc=Array.from({length:16},(_,k)=>[k/15*1.12,.46-.18*Math.sin(PI*k/15)])
   const pts=[...arc,...arc.map(([x,y])=>[x,y+.048]).reverse()]
   put(wharf,cut('麻缆',pts,b=>{b.fill('#ffce76');b.draw(g=>line(g,'#a4652e',.013,...arc.map(([x,y])=>[x,y+.02]).flat()))},.04),x,0,z,-PI/2)
  }
  for(let j=0;j<3;j++){
   let x=side*(1.92+.75*j),z=side<0?1.57+.06*j:1.47-.32*j
   flat(wharf,cut('条石'+j,rect(.736,.72),b=>{b.gradient('#8a7f62','#b3ae8f');b.marks('hatch',{color:'#544735',alpha:.1,angle:.21,size:.062})},.22,'#685138'),x,-.018,z)
  }
 }
 // 船旗、红灯笼与堆货从岸边纸页立起，中央通道保持畅通。
 const gate=grp('埠头灯架')
 for(let s of [-1,1]){
  post(gate,s*.6,0,1.93)
  put(gate,A.lamp(),s*.91,.994,.04,0,.96)
 }
 put(gate,cut('檐木',rect(2.32,.114),beam,.13),0,1.746,0)
 put(gate,plaque('青龙埠',1.59,.534,jade),0,1.235,.107)
 const eave=put(gate,cut('埠头瓦',rect(2.48,.66),tile),0,1.845,.364)
 eave.rotation.x=-1.026
 let shade=put(gate,eave.clone(),0,1.845,-.76,PI);shade.rotation.order='YXZ';shade.rotation.x=-1.026
 const entry=fold('幡',gate,P.x-1.89,P.back+.19,.88,.067,6.82,.05,1.6)
 function bale(){
  const g=grp('装瓷的货匣')
  for(let i=0;i<4;i++){
   let a=PI/2*i
   put(g,cut('货箱',rect(.676,.54),b=>{b.gradient('#ab5e27','#eac37a')
    b.draw(g=>{for(const x of [-.216,.216]){line(g,ink,.06,x,0,x,.54);line(g,'#f7c46d',.022,x,0,x,.54)}
     oval(g,red,0,.274,.143);text(g,'瓷',0,.277,.21)})}),.337*Math.sin(a),0,.337*Math.cos(a),a)
  }
  flat(g,cut('货盖',rect(.73,.73),b=>{beam(b);b.draw(g=>{for(const k of [-1,1])line(g,'#f3bd5a',.037,k*.21,0,k*.21,.74)})}),0,.55,.365)
  return g
 }
 const goods=grp('港边货栈')
 put(goods,bale(),0,0,.29,-.06);put(goods,bale(),.29,0,-.47,.16)
 put(goods,bale(),.16,.569,-.12,-.19,.836);put(goods,A.ware(0),-.436,0,-.41,0,.52)
 fold('货栈',goods,P.x+2.24,P.back+.11,1,0,5.8,.047,1.59)
 // 驿馆以原建筑折叠骨架展开。门前的挑檐、信案、封缄和垂幡从门楣各自翻出。
 const hall=A.house(3),decor=put(hall,grp('接书廊')),follow=hall.userData.follow
 hall.name='青龙水驿'
 const width=1.5
 put(decor,plaque('青龙水驿',1.69,.412,red),0,1.271,.622)
 for(let side of [-1,1]){
  post(decor,side*1.45,.343,1.78)
  const banner=cut('驿帘',[[0,0],[.18,.08],[.36,0],[.36,1.07],[0,1.07]],b=>{
   b.fill(jade);b.draw(g=>{
    line(g,gold,.015,.032,0,.032,1.036,.332,1.036,.332,0)
    text(g,'驿',.18,.79,.291);blossom(g,.18,.435,.107,gold)
    for(let j=0;j<3;j++)line(g,ivory,.017,.069,.164+j*.047,.18,.2+j*.047,.29,.164+j*.047)
   })},.024)
  put(decor,banner,side*1.12-.18,.38,.478,side*.06)
 }
 const canopy=put(decor,cut('驿檐',rect(3.56,.657),tile),0,1.695,.564)
 canopy.rotation.x=-1.15
 put(decor,cut('驿梁',rect(3.58,.087),beam,.097),0,1.622,.505)
 for(let i=0;i<3;i++){
  const x=(contacts[i].x-office.x)/width
  const slot=put(decor,grp('驿案'),x,0,.364)
  put(slot,cut('信格'+i,rect(.805,.437),b=>{b.gradient('#502516','#aa4c29')
   b.draw(g=>{line(g,gold,.02,-.367,.054,.367,.054,.367,.39,-.367,.39,-.367,.054)
    text(g,['群岛','博多','鸟取'][i],0,.22,.212)})},.34,'#813614'))
  flat(slot,cut('书案',rect(.942,.524),beam,.05),0,.438,.261)
  const letter=cut('封书',rect(.473,.294),b=>{b.fill(ivory);b.draw(g=>{line(g,'#926233',.015,-.23,.29,0,.118,.23,.29)
   oval(g,red,0,.132,.058);blossom(g,0,.132,.032,gold)})},.038)
  flat(slot,letter,0,.492,.141).rotation.order='YXZ';letter.rotation.y=(i-1)*.17
 }
 hall.userData.follow=k=>{follow(k);const u=clip((k-.43)/.57);decor.visible=u>.01;decor.scale.z=Math.max(.012,u);decor.scale.y=.71+.29*u}
 const postHouse=fold('屋舍',hall,office.x,office.z,width,0,7.34,.059,3.46)
 const court=put(scene,grp('水驿前庭'),office.x,0,office.z)
 flat(court,cut('石庭',rect(5.47,3.32),b=>{b.fill('#827656');b.draw(g=>{
  for(let j=0;j<8;j++)for(let k=-4;k<4;k++){
   let x=.841*k+j%2*.42,y=j*.415
   g.fillStyle=['#d7bd88','#dac692','#cbb782','#ded09e'][(k+j*3+8)%4];g.fillRect(x,y,.828,.403)
   line(g,'#ffe8b1',.024,x+.016,y+.373,x+.801,y+.373)
  }
  for(let k of [-1,1])line(g,'#ad7340',.032,k*2.616,.096,k*2.616,3.28)
  line(g,'#ad7340',.025,-2.6,.096,2.6,.096)
 })},.046),0,-.016,3.32)
 for(let j=0;j<3;j++){
  const p=contacts[j]
  flat(court,cut('笺台'+j,ellipse(.489,.489,0),b=>{
   b.fill([red,jade,'#344863'][j]);b.draw(g=>{
    oval(g,gold,0,0,.441);oval(g,'#603923',0,0,.407);oval(g,'#d8a353',0,0,.378)
    poly(g,ivory,[[-.25,-.153],[.25,-.153],[.25,.15],[-.25,.15]])
    line(g,'#864529',.03,-.25,.15,0,-.039,.25,.15);oval(g,red,0,-.023,.067)
   })},.038),p.x-office.x,.032,p.z-office.z)
 }
 return {post:postHouse,entry,wharf,court}
}
