// The three moving annuli share one painted impression. Only the offsets are state.
import {line,leaf,oval,blossom,poly} from './atelier.js'
const PI=Math.PI,gold='#ffd487',bronze='#b98442',ink='#263d38',vermilion='#bd3b21'
function circle(g,r,w,c=gold){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()
}
function paint(g,j){
 let grad=g.createRadialGradient(-100,-111,6,56,55,347)
 grad.addColorStop(0,['#648879','#a05531','#528080'][j]);grad.addColorStop(1,['#152e31','#451e13','#19313d'][j]);g.fillStyle=grad;g.fillRect(-300,-300,600,600)
 for(let i=0;i<46;i++){
  g.rotate(PI/23)
  if(!(i%2))leaf(g,bronze,0,-195,45,25,-1.57)
  oval(g,gold,0,-244,3)
  line(g,gold,1.7,0,-236,6,-221,0,-204,-6,-221,0,-236)
 }
 for(let k=0;k<8;k++){
  g.save();g.rotate(k*PI/4)
  if(j===0){
   leaf(g,k%2?'#bb6638':'#80b292',0,-17,181,136,-PI/2)
   leaf(g,k%2?'#559786':'#b65338',0,-27,154,88,-PI/2)
   line(g,gold,3,0,-40,-9,-107,0,-168)
  }else if(j===1){
   line(g,bronze,9,-37,-137,0,-181,37,-137,0,-94,-37,-137)
   line(g,gold,3,-23,-137,0,-165,23,-137,0,-111,-23,-137)
   blossom(g,0,-136,15,gold)
   leaf(g,'#83bbb2',3,-31,75,46,-1.27);leaf(g,rice(),-3,-31,66,34,-1.94)
  }else{
   leaf(g,'#a75938',0,-74,124,98,-PI/2)
   leaf(g,'#ebc571',0,-80,106,62,-PI/2);leaf(g,ink,0,-86,87,36,-PI/2)
  }
  g.restore()
 }
 function rice(){return '#fff4c4'}
 if(j===2)for(let v of [-1,1]){
  g.save();g.scale(v,1)
  oval(g,'#203d35',58,7,49,82,.44);oval(g,v===1?vermilion:'#4c9474',58,6,44,78,.44)
  for(let k=0;k<4;k++)leaf(g,k%2?gold:'#e28c45',81-k*8,-11,88-k*3,37,1.81)
  oval(g,gold,57,-55,41);oval(g,rice(),55,-55,29);poly(g,vermilion,[[28,-65],[6,-49],[32,-44]])
  oval(g,ink,47,-61,9);oval(g,rice(),49,-64,3);g.restore()
 }
 for(let i of [-1,1]){
  g.save();g.scale(i,1)
  g.beginPath();g.moveTo(0,43);g.bezierCurveTo(173,-17,52,-139,140,-160);g.bezierCurveTo(198,-176,178,-81,139,-94)
  g.strokeStyle='#fee19b';g.lineWidth=5;g.stroke()
  leaf(g,gold,103,-107,64,30,-1.9);blossom(g,135,-104,19,rice(),6);g.restore()
 }
 blossom(g,0,12,32,gold,7);circle(g,250,3)
}
export function drawSeal(cv,d){
 const f=Math.max(0,d.spin||0)/.24,back=f*f*(3-2*f)
 const key=[d.j,...d.rows,d.selected,back].join()
 if(cv.dataset.key===key)return
 cv.dataset.key=key
 const g=cv.getContext('2d')
 g.setTransform(1,0,0,1,300,300);g.clearRect(-300,-300,600,600)
 oval(g,'#482919',0,0,267);circle(g,267,6,bronze);circle(g,259,3)
 for(let i=0;i<3;i++){
  g.save()
  const r=[249,182,101][i],u=[182,101,0][i]
  g.rotate((d.rows[i]-(d.offset?.[i]||0)*back)*PI/4)
  g.beginPath();g.arc(0,0,r,0,2*PI);if(u){g.moveTo(u,0);g.arc(0,0,u,0,2*PI)}g.clip('evenodd')
  paint(g,d.j)
  let zero=d.rows[i]===0&&(!d.offset?.[i]||back<.05)
  line(g,zero?'#fce08f':'#ffe9b7',6,0,-r+5,0,-u-7)
  let y=-r+25
  poly(g,zero?'#6be0ae':'#fff5dc',[[0,y-22],[19,y],[0,y+22],[-19,y]])
  poly(g,zero?'#03644c':vermilion,[[0,y-16],[13,y],[0,y+16],[-13,y]])
  g.restore();circle(g,r,7,'#4c2c1b');circle(g,r-4,d.selected===i?5:2,d.selected===i?'#fff1a7':bronze)
 }
 poly(g,vermilion,[[-17,-298],[17,-298],[0,-261]])
 line(g,gold,3,-17,-298,0,-261,17,-298)
}
