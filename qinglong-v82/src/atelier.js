// 工坊。每张图都是在本地印刷的双面厚纸，所有轮廓及彩印由下面的路径生成。
import * as T from '../vendor/three.module.min.js'
import {paperTextures,makeCard,crossCard,boxFold,paperMaterial} from '../vendor/paper/paperkit-3d.js'
import {rng,shade,mix,shape,rgba} from '../vendor/paper/paperkit-2d.js'
import {PI,clip} from './journey.js'
const ink='#4b2e23',rice='#fff0bf',red='#bb3727',gold='#efac37',jade='#176259',sea='#264955',tan='#965032',pine='#315239'
export const tex=c=>{let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function grp(name=''){let obj=new T.Group();obj.name=name;return obj}
export function put(parent,o,x=0,y=0,z=0,r=0,s=1){parent.add(o);o.position.set(x,y,z);o.rotation.y=r;o.scale.setScalar(s);return o}
export function oval(g,c,x,y,r,h=r,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,a,0,PI*2);g.fill()}
export function line(g,c,w,...a){g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
export function poly(g,c,pts){g.fillStyle=c;g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath();g.fill()}
function bar(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
export function leaf(g,c,x,y,l,w,a=0){
 g.save();g.translate(x,y);g.rotate(a)
 g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.41,w,l,0);g.quadraticCurveTo(l*.52,-w,0,0);g.fillStyle=c;g.fill()
 g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.41,w,l,0);g.lineTo(l*.32,.015);g.fillStyle='rgba(255,239,170,.25)';g.fill();g.restore()
}
export function blossom(g,x,y,r,c=rice,n=5){for(let i=0;i<n;i++){let a=i*2*PI/n+.4;oval(g,c,x+Math.cos(a)*r*.51,y+Math.sin(a)*r*.51,.56*r,.38*r,a)}oval(g,'#994122',x,y,.36*r);oval(g,'#ffd056',x-.025*r,y+.015*r,.23*r)}
function lift(g,n=4){g.shadowBlur=n;g.shadowColor='rgba(63,25,9,.7)';g.shadowOffsetX=n*.42;g.shadowOffsetY=n*.7}
export function text(g,t,x,y,h,c=rice){g.save();g.translate(x,y);g.scale(1/100,-1/100);g.textAlign='center';g.textBaseline='middle';g.font=(100*h)+'px Brush,serif';g.fillStyle=c;g.fillText(t,0,0);g.restore()}
const ring=(g,c,x,y,r,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,2*PI);g.stroke()}
export function ellipse(w,h,y,n=56){return Array.from({length:n},(_,k)=>[w*Math.cos(k*2*PI/n),y+h*Math.sin(k*2*PI/n)])}
const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]
export const treeInk=[
 ['#a23d1e','#d9631c','#ffb12f','#a32015','#ffe17a'],
 ['#134d44','#29705d','#7d9c59','#a6c563','#ffd16b'],
 ['#8a281d','#b33425','#ec5731','#ff992e','#ffdfa3'],
 ['#446640','#88a74a','#e3bb3d','#d56814','#fff0ad'],
 ['#275357','#287978','#73ada0','#a8c775','#f5c24a'],
 ['#ae4430','#ee7341','#f59468','#f9c297','#fff4d0']
]
function bough(i){
 const r=rng(127+i*89),w=1.22+r()*.24,h=1.07+r()*.13,y=2.1
 const pts=shape.radial(r,{cy:y,rx:w,ry:h,lobes:9+i%4,depth:.126,wobble:.09,stalk:{w:.24,base:0},n:110})
 const [c,d,e,f,l]=treeInk[i]
 const paint=P=>{
  P.gradient(c,e,-.45)
  P.draw(g=>{
   bar(g,'#643d25',-.3,0,.6,1.19)
   for(let j=0;j<25;j++){
    let a=j*2.4,k=Math.sqrt((j+1)/26),x=Math.cos(a)*w*k,v=y+Math.sin(a)*h*k
    oval(g,rgba([d,e,f,c][j%4],.54),x,v,.48,.39)
   }
   lift(g,5)
   poly(g,ink,[[-.15,0],[.16,0],[.082,.84],[.11,1.17],[-.06,1.77],[.025,2.32],[-.1,2.51],[-.2,1.82],[-.08,.86]])
   line(g,'#bd7134',.035,-.1,0,-.016,.83,-.108,1.67,-.04,2.24)
   for(let s of [-1,1])for(let j=0;j<3;j++){
    let a=.94+j*.51+(s>0?.07:0),X=s*w*(.69-.105*j),Y=a+.58+r()*.12
    line(g,ink,.11-.021*j,0,a,X*.6,a+.23,X,Y)
    line(g,'#72351b',.059,X*.58,a+.23,X*.49,Y-.075)
    for(let [xx,v,t] of [[X,Y,1.14],[X*.49,Y-.07,1.9],[X*.72,a+.36,.17]]){
     let dir=s>0?t:PI-t
     leaf(g,[f,l,c][Math.floor(r()*3)],xx,v,.3+r()*.12,.19,dir)
    }
   }
   leaf(g,f,-.06,2.37,.48,.29,1.4)
   for(let j=0;j<20;j++){
    let a=j*2.4,X=Math.cos(a)*w*.74,Y=y+Math.sin(a)*h*.77
    if(j%4===0)blossom(g,X,Y,.104,l)
    else {leaf(g,[f,c,l][j%3],X,Y,.17,.13,a+.7);oval(g,l,X-.058,Y+.05,.032)}
   }
   line(g,'#eeb947',.07,-.156,.46,.13,.52)
   line(g,red,.09,-.135,.36,.11,.42)
  })
  P.innerShade('#6b2916',{alpha:.52,blurPx:14})
 }
 return {pts,paint}
}
function bush(i){
 const r=rng(1023+i*17),w=1.7+r()*.52,h=.45+r()*.34
 const c=['#135551','#5f772e','#8e3424','#196d62','#435e3d','#a6651b'][i],f=['#f49929','#fff1c9','#ffc644','#ed5e31','#ffdb72','#eac455'][i]
 const pts=[[-w/2,0],[w/2,0]]
 for(let j=0;j<=56;j++){let a=j/56*PI;pts.push([Math.cos(a)*w/2,Math.sin(a)**.7*(.8+.16*Math.abs(Math.cos(5*a))+.07*r())*h+.046])}
 return {pts,paint:P=>{P.gradient(shade(c,-.32),shade(c,.19));P.draw(g=>{
  lift(g,3)
  for(let j=0;j<19;j++){
   let x=(r()-.5)*w,y=h*(.83-.7*Math.pow(x*2/w,2))*r()
   leaf(g,[shade(c,.25),c,'#c7b55b',shade(c,-.25)][j%4],x,y,.26,.125,r()*2.8+.1)
  }
  for(let j=-1;j<=1;j++)blossom(g,j*w*.225,h*(.59-.22*Math.abs(j)),.13+r()*.066,j===0?f:i%2?'#ffeaa1':'#ff8c37')
 })}}
}
export function tile(P){
 const {x0,x1,y0,y1,w,h}=P.box
 P.gradient('#243640','#5d757b')
 P.draw(g=>{
  let n=Math.ceil(w/.214),m=6
  for(let j=0;j<m;j++)for(let k=0;k<n;k++){
   let a=w/n,b=h/m,x=x0+a*k,y=y0+b*j
   bar(g,['#35464b','#354956','#3c515a','#425765'][Math.floor(P.r()*4)],x,y,a,b)
   bar(g,'#1f333d',x,y,a,.025);bar(g,'#92a39c',x,y+.025,a,.013)
   bar(g,'#192e36',x,y,.049,b);bar(g,'#738989',x+.013,y,.023,b)
   if(j===0){oval(g,'#193039',x+a/2,y+.074,.086,.07);oval(g,'#809494',x+a/2,y+.087,.062,.034);oval(g,'#304044',x+a/2,y+.087,.034,.019)}
  }
  bar(g,'#d2a563',x0,y0+.005,w,.03)
 })
}
function wall(sign,side=false){return P=>{
 const {x0,x1,y0,w}=P.box,X=(x0+x1)/2
 P.gradient('#dfba83','#fff1cf')
 P.draw(g=>{
  bar(g,'#594634',x0,.02,w,.25);bar(g,'#2c393a',x0,.04,w,.09)
  for(let k=0;k<w/.29;k++){let x=x0+.29*k;bar(g,['#89918c','#aba492','#79766c'][k%3],x,.05,.264,.13)}
  lift(g,3)
  for(let x of [x0+.063,x1-.063])bar(g,tan,x-.062,.16,.124,1.66)
  for(let y of [.27,1.52,1.74]){
   bar(g,ink,x0,y,w,.09);bar(g,'#b16832',x0,y+.05,w,.046)
  }
  if(side){
   oval(g,ink,X,.94,.48);oval(g,'#fed48b',X,.94,.408)
   for(let k=-2;k<=2;k++){let h=Math.sqrt(.409**2-(k*.145)**2);line(g,tan,.03,X+k*.145,.94-h,X+k*.145,.94+h);line(g,tan,.03,X-h,.94+k*.145,X+h,.94+k*.145)}
   line(g,ink,.087,X,1.55,X,2.8);return
  }
  for(let s of [-1,1]){
   let q=s*.97
   bar(g,'#633925',q-.375,.5,.75,.89);bar(g,'#ffc976',q-.315,.573,.63,.72)
   for(let k=-2;k<=2;k++)bar(g,'#74422b',q+.108*k-.015,.55,.03,.74)
   for(let y of [.68,.78,1.1,1.19])bar(g,tan,q-.35,y,.68,.03)
   bar(g,'#281f1c',q-.4,.473,.8,.056)
   bar(g,'#844326',s*.49-.05,.14,.11,1.51)
  }
  bar(g,ink,-.417,.21,.834,1.32)
  for(let s of [-1,1]){let x=s*.2
   bar(g,'#9c4025',x-.18,.215,.36,1.23)
   for(let j=0;j<3;j++){
    bar(g,'#6d271c',x-.14,.28+.37*j,.28,.31);bar(g,'#ba5c2a',x-.12,.3+.37*j,.24,.25)
   }
   oval(g,gold,s*.075,.79,.037)
  }
  bar(g,'#bd812e',-.574,1.32,1.148,.368);bar(g,'#193c3b',-.54,1.343,1.08,.31)
  text(g,sign,0,1.49,sign.length>3?.235:.257)
 })}}
function lantern(P){
 P.fill('#c32214');P.draw(g=>{
 for(let j=-2;j<=2;j++)oval(g,['#891d17','#df3b17','#f86520'][2-Math.abs(j)],j*.082,.45,.078,.222)
 bar(g,ink,-.11,.68,.22,.1);bar(g,gold,-.102,.67,.204,.047)
 bar(g,ink,-.11,.181,.22,.073);bar(g,gold,-.1,.218,.2,.037);line(g,gold,.042,0,.02,0,.184)
 text(g,'福',0,.44,.216,'#ffec98')
 })
}
const lanternPts=[[-.05,0],[.05,0],[.035,.18],[.1,.19],[.1,.25],[.198,.3],[.242,.42],[.227,.565],[.184,.64],[.112,.69],[.108,.78],[-.108,.78],[-.112,.69],[-.184,.64],[-.227,.565],[-.242,.42],[-.198,.3],[-.1,.25],[-.1,.19],[-.035,.18]]
function fillet(g,x,y,w,h,c){bar(g,ink,x,y,w,h);bar(g,c,x+.034,y+.035,w-.07,h-.07);bar(g,'#dda058',x+.04,y+h-.052,w-.09,.024)}
export function beam(P){P.gradient('#592514','#b85c2a');P.marks('hatch',{color:'#ffc068',alpha:.18,angle:.038,size:.079});P.draw(g=>{bar(g,'#f2ac53',P.box.x0,P.box.y1-.045,P.box.w,.027)})}
function plain(c){return P=>{P.gradient(shade(c,-.19),shade(c,.1));P.innerShade(ink,{alpha:.4,blurPx:6})}}
export function createAtelier(renderer){
 const paper=paperTextures(renderer,{unitsPerTile:4.5,normalStrength:1.4,fibres:1.25,mottle:.065,seed:164})
 paper.normalMap.anisotropy=paper.map.anisotropy=3
 const cache=new Map()
 const cut=(key,pts,paint,o={})=>{
  if(!cache.has(key)){
   let m=makeCard(pts,{paper,back:false,thickness:.032,edgeWidth:.022,edgeColor:'#492d20',pxPerUnit:168,seed:cache.size+18,tone:.018,...o,paint})
   m.name=key;cache.set(key,m)
  }
  return cache.get(key).clone()
 }
 const lamp=()=>cut('silk-lantern',lanternPts,lantern,{pxPerUnit:310,edgeWidth:.014})
 const tree=i=>{
  const {pts,paint}=bough(i)
  if(!cache.has('tree'+i)){
   let a=crossCard(pts,{paper,paint,back:false,thickness:.036,edgeWidth:.031,edgeColor:'#482f1e',pxPerUnit:129,seed:i+5,angle:80,second:{scale:.93}})
   a.name='桂树'+i;cache.set('tree'+i,a)
  }
  let g=cache.get('tree'+i).clone()
  g.userData.follow=k=>{for(let obj of g.children.slice(1))obj.rotation.y=-1.45*clip((k-.18)/.73)}
  return g
 }
 const hedge=i=>{let b=bush(i);return cut('hedge'+i,b.pts,b.paint,{pxPerUnit:138,edgeWidth:.028})}
 function house(i){
  let w=3.16,h=1.82,d=1.88
  let sign=['茶肆','瓷坊','客栈','水驿','海商馆','藏镜阁','桂坊','茗舍','铜作','船具','瓷行','绫铺','经堂','香堂','山门','北寺藏阁'][i]
  let g=boxFold({w,d,wallH:h,roofH:.84,overhang:.25,paper,seed:i+183,thickness:.032,edgeWidth:.025,paints:{front:wall(sign),gable:wall(sign,true),roof:tile},print:{pxPerUnit:158}})
  g.name=sign
  let {ridge,roofFront,roofBack}=g.userData.parts
  let old=g.userData.follow
  let crest=cut('flying-eaves',[[-1.99,.24],[-1.72,-.007],[1.74,-.007],[1.99,.24],[1.91,.324],[1.8,.273],[1.54,.137],[-1.54,.137],[-1.8,.273],[-1.91,.324]],P=>{P.gradient('#1b363d','#465556');P.draw(g=>line(g,'#c98b44',.031,-1.931,.248,-1.62,.06,1.62,.06,1.931,.248))})
  put(ridge,crest)
  const lamps=[-1.339,1.339].map(x=>put(g,lamp(),x,.927,.21,0,.915))
  const aft=put(g,cut('backwall',rect(w,h),wall('',true)),0,0,-d,PI)
  g.userData.follow=k=>{old(k)
   for(let m of lamps)m.position.z=.057+.176*clip((k-.54)/.4)
   aft.visible=k>.56;aft.rotation.x=-(1-clip((k-.56)/.44))*1.57
  }
  return g
 }

 // 折成周圈的印纸。顶面、侧面及背面都能从任意方向观察。
 function turned(key,profile,paint,n=32){
  if(!cache.has(key)){
   let canvas=document.createElement('canvas');canvas.width=768;canvas.height=288
   let g=canvas.getContext('2d');g.setTransform(1,0,0,-1,0,288);paint(g)
   g.globalCompositeOperation='multiply';g.globalAlpha=.68;g.drawImage(paper.sheet,0,0,768,288)
   let geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n)
   let m=new T.Mesh(geo,paperMaterial({map:tex(canvas),side:T.DoubleSide}))
   m.castShadow=m.receiveShadow=true;m.name=key;cache.set(key,m)
  }
  return cache.get(key).clone()
 }
 const wood=g=>{
  bar(g,'#8a4428',0,0,768,288)
  let r=rng(376)
  for(let j=0;j<93;j++)oval(g,j%2?'#b26734':'#683018',r()*768,r()*288,r()*19+1,r()*3)
  for(let y of [18,222,247]){bar(g,ink,0,y,768,15);bar(g,'#efac4c',0,y+8,768,6)}
 }
 function parrot(i){
  const c=i?'#c62920':'#127870',b=i?'#82211e':'#093e40',a=i?'#fc6a22':'#70ad68',tip=i?'#ffe09c':'#ffc75b'
  const feather=(way,head)=>g=>{
   bar(g,b,0,0,768,288)
   for(let j=0;j<6;j++){
    let y=10+58*j,clr=way&&j<3?['#b27642','#ead2a3','#fff1ce'][j]:[b,c,c,a,c,a][j]
    for(let k=0;k<14;k++){
     let x=64*k-32*j%64
     oval(g,'#461f16',x,y+63,36,69);oval(g,j===2?tip:mix(clr,rice,.24),x,y+63,35,64)
     oval(g,clr,x,y+66,32,61);line(g,rgba(rice,.35),3,x,y+13,x+5,y+50)
    }
   }
   if(!head){bar(g,i?'#cd4621':jade,0,222,768,36);bar(g,gold,0,227,768,6)}
  }
  const bird=grp(i?'阿绶':'阿青'),body=put(bird,grp('身'),0,.19)
  put(body,turned('feather-coat'+i,[[0,0],[.21,.025],[.33,.12],[.392,.26],[.386,.42],[.32,.56],[.215,.66],[0,.67]],feather(false,false),28)).scale.z=.98
  let head=put(body,grp('首'),0,.741,.072)
  put(head,turned('plumage'+i,[[0,-.265],[.28,-.235],[.374,-.131],[.394,.034],[.36,.175],[.29,.262],[.18,.32],[0,.344]],feather(false,true)))
  const belly=cut('chest'+i,ellipse(.254,.272,0),P=>{
   P.gradient('#d6a962',rice);P.marks('scale',{color:'#fff2c9',alpha:.94,size:.21,light:'#bc955c',width:1.7})
  },{pxPerUnit:430,edgeWidth:.01,thickness:.02})
  put(body,belly,0,.316,.374).rotation.x=-.06
  const wings=[],feet=[]
  for(let s of [-1,1]){
   let face=cut('mask'+i,ellipse(.188,.194,0),P=>{P.fill('#fff0c9');P.draw(g=>{
    oval(g,'#f59b60',.011,-.087,.112,.066);oval(g,'#6b3c1d',0,.017,.095,.123);oval(g,'#231e1a',0,.025,.084,.101);oval(g,'#fff6da',-.026,.076,.031);oval(g,'#d09d60',.038,-.018,.017)
   })},{edgeWidth:.009,pxPerUnit:625,thickness:.021})
   put(head,face,s*.197,.032,.368,s*.475).rotation.x=-.33
   let foot=cut('foot',[[0,.168],[-.057,.16],[-.067,.118],[-.153,.061],[-.158,.01],[-.11,0],[-.078,.029],[-.043,0],[.04,0],[.075,.03],[.126,.002],[.156,.025],[.125,.088],[.047,.114],[.045,.172]],P=>{P.fill('#e99a25');P.draw(g=>{for(let k=-1;k<=1;k++)oval(g,'#ffd968',.09*k,.05,.034,.035)})},{thickness:.119,pxPerUnit:390,edgeWidth:.01})
   feet.push(put(bird,foot,s*.137,.019,.13,s*.21))
   const wing=put(body,grp('翅'+s),s*.34,.516,-.02,s*1.32)
   let vane=cut('wing'+i,[[-.23,0],[-.172,.117],[-.029,.146],[.13,.116],[.216,.006],[.256,-.192],[.35,-.48],[.21,-.436],[.22,-.513],[.053,-.423],[.034,-.471],[-.11,-.354],[-.201,-.237]],P=>{P.gradient(b,a)
    P.draw(g=>{lift(g,3);for(let j=0;j<3;j++)for(let k=-1;k<2;k++)leaf(g,[[a,tip,c],[c,c,b],[c,a,c]][j][k+1],-.084+k*.146,.013+j*.043,.565-j*.115,.197,-1.1)
     for(let k=-1;k<=1;k++){oval(g,tip,.123*k,-.026,.079,.086);oval(g,c,.123*k,-.007,.076,.079);oval(g,tip,.12*k,-.034,.018)}
    })
   },{thickness:.036,pxPerUnit:440,edgeWidth:.014,contact:null})
   vane.scale.x=s;wing.add(vane);wings.push(wing)
   const crown=cut('leafcap'+i,[[-.21,0],[-.21,.068],[.06,.186],[.26,.2],[.392,.137],[.26,.117],[.168,.01],[-.014,-.058]],P=>{P.fill(a);P.draw(g=>{leaf(g,i?'#ff9f34':'#d4d153',-.178,.012,.49,.157,.28);line(g,b,.013,-.21,0,.12,.078,.32,.15)})},{pxPerUnit:460,edgeWidth:.015,contact:null})
   put(head,crown,s*.103,.307,-.018,s*.966);crown.scale.x=s;crown.rotation.z=s*.064;crown.rotation.x=-.87
  }
  const beak=cut('beak',[[-.104,.057],[-.061,.106],[0,.128],[.083,.081],[.108,.013],[.067,-.109],[.018,-.173],[-.014,-.104],[-.105,-.023]],P=>{P.gradient('#bc5318','#ffce48');P.draw(g=>{poly(g,'#ffe57e',[[-.1,.038],[0,.122],[.016,-.075]]);oval(g,ink,.04,.047,.011)})},{pxPerUnit:700,thickness:.137,edgeWidth:.012,contact:null})
  put(head,beak,0,-.021,.468)
  let tail=put(body,grp('尾'),0,.202,-.236)
  for(let s of [-1,0,1]){
   let t=cut('streamer'+i,[[-.127,0],[.127,0],[.13,.35],[.09,.56],[.12,.747],[.212,.844],[.294,.841],[.34,.773],[.334,.924],[.228,1.006],[.038,.971],[-.065,.812],[-.113,.561]],P=>{P.gradient(b,c)
    P.draw(g=>{line(g,gold,.018,-.088,0,-.095,.511,-.05,.778,.048,.94,.21,.978,.29,.913);blossom(g,.014,.635,.063,tip);leaf(g,a,0,.104,.457,.184,1.53)})
   },{pxPerUnit:290,edgeWidth:.014,contact:null})
   put(tail,t,s*.113,s===0?.045:0,0,s*.27,s===0?1:.84).rotation.x=-1.82
  }
  if(!i){
   let twig=cut('flower-sprig',[[-.048,-.02],[.235,.002],[.364,-.118],[.455,-.12],[.499,-.02],[.448,.079],[.552,.167],[.439,.191],[.322,.123],[.292,.216],[.203,.157],[.216,.041],[-.045,.018]],P=>{P.fill('#7d5122');P.draw(g=>{blossom(g,.392,-.016,.131,'#ff8160');leaf(g,'#9eb833',.322,.056,.236,.12,.52);blossom(g,.257,.13,.071,'#ffb752')})},{pxPerUnit:492,edgeWidth:.009,contact:null})
   put(head,twig,0,-.075,.546)
  }else{
   let knot=cut('knot',ellipse(.179,.11,0),P=>{P.fill(red);P.draw(g=>{for(let j of [-1,1]){ring(g,gold,.08*j,0,.06,.019);oval(g,ink,.08*j,0,.023)}blossom(g,0,0,.054,'#ffa33b')})},{pxPerUnit:555,edgeWidth:.009,contact:null})
   put(body,knot,0,.482,.423)
  }
  return {bird,body,wings,feet,head,tail}
 }
 function seal(i=2,half=0){
  const circle=ellipse(.6,.6,0,88)
  const pts=half===0?circle:circle.filter(p=>p[0]*half>=-.001)
  return cut('mirror'+i+half,pts,P=>{
   P.fill('#ad6e33');P.draw(g=>{
    let c=[jade,'#ad3425','#2e6655','#bf7627'][i]
    oval(g,c,0,0,.572);for(let r of [.548,.465,.207,.139])ring(g,'#fbd777',0,0,r,.019)
    lift(g,2);for(let j=0;j<28;j++){
     g.rotate(PI/14);oval(g,j%2?gold:rice,.51,0,.021,.033)
     if(j%4===0)leaf(g,'#fbcd70',.23,0,.209,.131,.17)
    }
    oval(g,'#ffd164',0,0,.118);oval(g,c,0,0,.075)
    if(i<2&&half===0)text(g,i?'绶':'青',0,0,.405,'#fff3c0')
   })
  },{pxPerUnit:293,edgeWidth:.028,contact:null,thickness:.054,folds:[]})
 }
 function flower(owner=-1){
  const teal=owner===0,lobes=owner===1?5:6
  return cut('blossom'+owner,shape.radial(rng(77),{ry:.384,rx:.384,lobes,depth:.219,wobble:.045,cy:.054,n:71}),P=>{
   P.fill(teal?'#063e37':'#9c3718');P.draw(g=>{blossom(g,0,.062,.354,teal?'#b3ffe1':owner===1?'#ffbfaa':'#ffeb7d',lobes);blossom(g,0,.063,.279,teal?'#049b90':owner===1?'#d73523':'#ef632b',lobes);oval(g,rice,0,.065,.092)})
  },{pxPerUnit:336,edgeWidth:.012,contact:null})
 }
 function ware(i){
  let profile=[
   [[0,0],[.293,0],[.354,.074],[.411,.31],[.495,.465],[.438,.505],[.39,.45],[.34,.209],[0,.142]],
   [[0,0],[.194,0],[.223,.076],[.378,.143],[.527,.375],[.552,.446],[.505,.466],[.339,.252],[0,.164]],
   [[0,.022],[.245,0],[.287,.041],[.183,.306],[.138,.47],[.19,.625],[.276,.837],[.258,.881],[.212,.883],[.2,.758],[0,.715]]
  ][i]
  let m=turned('kiln'+i,profile,g=>{
   bar(g,['#e2a55c','#f7d996','#8f4223'][i],0,0,768,288)
   for(let y of [20,32,166,185,268]){bar(g,'#703c23',0,y,768,7);bar(g,'#f4cf79',0,y+7,768,3)}
   for(let k=0;k<16;k++){
    if(!i)for(let j=0;j<3;j++)oval(g,'#793118',k*54+j*11,104+(j%2)*19,6,12)
    if(i===1){leaf(g,k%2?'#338169':'#8f4927',k*48,184,104,49,1.58);leaf(g,k%2?'#883625':'#278166',k*48,40,117,54,1.57)}
   }
   if(i===2)bar(g,'#341e17',0,250,768,38)
  },32)
  if(i===1)m.rotation.x=.339
  return m
 }
 const pole=(key,h,r=.048)=>turned('pole'+key,[[0,0],[r,0],[r,h],[0,h]],wood,8)
 function well(){
  let g=grp('井栏')
  put(g,turned('stone井',[[0,.005],[.895,.005],[.954,.095],[.891,.166],[.826,.536],[.948,.608],[.939,.766],[.618,.766],[.609,.63],[.576,.12],[0,.12]],g=>{
   bar(g,'#605745',0,0,768,288);let r=rng(611)
   for(let j=0;j<7;j++)for(let k=-1;k<12;k++){
    let x=k*71+(j%2)*36,y=j*31
    bar(g,['#a59a7f','#998a72','#b3a990','#beb195'][Math.floor(r()*4)],x,y,69,29);bar(g,'#daceaf',x,y+26,68,3)
    for(let l=0;l<4;l++)oval(g,'#84795d',x+r()*69,y+r()*25,r()*3.5,r()*1.65)
   }
   bar(g,'#413a2c',0,217,768,77);bar(g,jade,0,246,768,51)
  },12))
  for(let s of [-1,1])put(g,pole('井',1.94,.071),s*.71,.071,-.38)
  put(g,cut('well-bar',rect(1.9,.16),beam,{thickness:.125}),0,1.843,-.38)
  put(g,cut('bucket-line',rect(.042,1.12),plain(ink),{edgeWidth:0}),0,.83,-.299)
  put(g,turned('pail',[[0,0],[.133,0],[.158,.28],[.13,.286],[.109,.06],[0,.045]],wood,10),0,.691,-.299)
  put(g,lamp(),.711,1.047,-.199,0,.84)
  return g
 }

 function banner(i){
  const label=['青龙镇','瓷坊','渡口','北寺藏阁','镜井','归镜','南寺','河街','青龙江','老通波塘'][i],g=grp(label)
  put(g,cut('竹',rect(.095,2.16),beam,{thickness:.072,edgeWidth:.014}),0,0)
  put(g,cut('幡梁',rect(.91,.078),beam,{edgeWidth:.01}),.229,1.989,.032)
  let m=cut('幡'+i,[[0,.064],[.163,.005],[.279,.093],[.432,0],[.55,.062],[.55,1.431],[0,1.431]],P=>{
   P.fill(i%2?jade:red);P.draw(g=>{for(let x of [.03,.508])bar(g,'#efb855',x,.04,.017,1.37)
    const long=label.length===4
    for(let [k,c] of Array.from(label).entries())text(g,c,.272,1.244-k*(long?.292:.397),long?.278:.356)
    blossom(g,.269,long?.146:.188,long?.057:.076,gold)
   })
  },{pxPerUnit:218,edgeWidth:.014})
  put(g,m,.058,.556,.061);g.userData.flag=m
  return g
 }
 function tower(){
  let g=grp('八角纸塔')
  for(let j=0;j<3;j++){
   let s=1-j*.15
   let section=put(g,grp('层'+j),0,j===0?0:j===1?1.59:2.94,0,s)
   put(section,turned('阁',[[0,0],[1.16,0],[1.14,.147],[.976,.263],[.96,1.116],[1.06,1.244],[0,1.277]],g=>{
    bar(g,'#74271e',0,0,768,288)
    for(let k=0;k<8;k++){
     let x=96*k
     fillet(g,x+7,149,82,71,'#f4cf83');for(let k=1;k<=4;k++)bar(g,ink,x+k*16,147,4,78)
     bar(g,ink,x+7,169,81,6);bar(g,'#e7c080',x+2,102,92,15);bar(g,'#e9a446',x+1,0,6,250)
    }
   },8),0,0,0,PI/8)
   put(section,turned('檐',[[0,1.09],[1.527,1.06],[1.572,1.16],[1.15,1.256],[.808,1.49],[.549,1.686],[.07,1.773],[0,1.783]],g=>{
    bar(g,'#253036',0,0,768,288);bar(g,gold,0,39,768,12)
    for(let k=0;k<56;k++){bar(g,'#698084',k*13.714,79,5,187);bar(g,'#f1c269',k*13.714,64,8,8)}
   },8),0,0,0,PI/8)
   for(let k=0;k<8;k++){let a=PI/8+k*PI/4
    put(section,cut('斗角',[[0,0],[.29,.039],[.52,.278],[.392,.24],[.106,.091],[-.041,.143]],plain('#465457'),{edgeWidth:.016,thickness:.049}),1.235*Math.sin(a),1.098,1.235*Math.cos(a),a-PI/2)
   }
  }
  put(g,turned('刹',[[0,0],[.13,.03],[.207,.19],[.13,.27],[.052,.34],[.105,.415],[.039,.543],[0,.825]],g=>bar(g,gold,0,0,768,288),12),0,4.088)
  return g
 }
 function junk(moored=false){
  let g=grp('商舶')
  let hull=[[-2.15,.677],[-1.71,.13],[-1.463,0],[1.469,0],[2.202,.717],[1.965,.656],[1.157,.452],[.47,.391],[-1.148,.43]]
  for(let s of [-1,1])put(g,cut('船舷',hull,P=>{beam(P);P.draw(g=>{for(let j=-5;j<=5;j++){oval(g,ink,j*.277,.254,.079);oval(g,gold,j*.277,.254,.04)}line(g,gold,.041,-1.981,.555,-.954,.31,.98,.31,1.944,.537)})}),0,0,s*.444)
  put(g,cut('甲板',rect(3.4,.891),beam),0,.32,.446).rotation.x=-PI/2
  put(g,pole('桅',3.37),.254,0,0)
  for(let s of [-1,1]){
   let sail=cut('帆'+s,[[-.74,.103],[.446,0],[.698,.572],[.69,1.31],[.429,2.28],[-.491,2.03],[-.523,1.161]],P=>{P.gradient('#cf7a35','#f8d885');P.draw(g=>{
    for(let k=0;k<7;k++)line(g,'#7e4624',.035,-.77,.18+k*.31,.71,.091+k*.344)
    oval(g,red,-.017,1.116,.38);text(g,'青',-.017,1.14,.57)
   })})
   put(g,sail,s<0?-.947:.527,.706,0,moored?(s<0?-.78:-.61):.13,s<0?.678:1)
  }
  if(moored){
   g.name='泊舟'
   put(g,pole('副桅',2.33),-1.05,.056,0)
   for(let k=-4;k<=4;k++){
    const slat=cut('舱板',rect(.361,.836),P=>{
     beam(P);P.draw(g=>{for(let x of [-.11,.11])for(let y of [.131,.708])oval(g,ink,x,y,.024)})
    })
    put(g,slat,k*.367,.359,.418).rotation.x=-PI/2
   }
   for(let i of [-1,1]){
    put(g,cut('船艄',rect(.896,.56),beam,{thickness:.053}),1.857*i,.232,0,PI/2).rotation.order='YXZ'
    g.children.at(-1).rotation.x=.78*i
    put(g,cut('船沿',[[-2.15,.677],[-1.07,.435],[.47,.396],[1.18,.456],[2.202,.717],[2.16,.78],[1.18,.53],[.48,.476],[-1.07,.511],[-2.11,.748]],beam,{thickness:.093}),0,0,.442*i)
    const linePts=[[-1.79,.49],[.254,3.24],[1.91,.557],[1.875,.557],[.254,3.18],[-1.754,.49]]
    put(g,cut('桅索',linePts,P=>P.fill('#e8b55b'),{thickness:.014,edgeWidth:.005}),0,0,i*.118)
   }
   const pennant=cut('泊舟幌',[[0,0],[.34,.047],[.69,-.006],[.55,.126],[.735,.286],[.41,.342],[0,.309]],P=>{
    P.fill(red);P.draw(g=>{blossom(g,.29,.181,.098,gold);line(g,gold,.018,0,.031,.35,.083,.61,.039)})
   })
   put(g,pennant,.25,3.04,0,-1.04)
   put(g,lamp(),-1.48,.44,.297,-.92,.65)
  }
  return g
 }
 function bridge(){
  let g=grp('双绶桥'),halves=[]
  for(let i of [-1,1]){
   let part=put(g,grp('岸'+i),0,0,i*3.98,i===1?0:PI)
   let deck=put(part,grp('近岸')),rails=[]
   const split=5/9,L=split*3.98,H=1.02*(2*split-split**2)
   const elbow=put(part,grp('桥折'),0,H,-L),outer=put(elbow,grp('临水'),0,-H,L)
   for(let j=0;j<9;j++){
    let f=j/9,b=(j+1)/9,l=f*3.98,r=b*3.98,h=1.02*(2*f-f*f),v=1.02*(2*b-b*b)
    let seg=put(j<5?deck:outer,cut('plank'+j,rect(2.63,Math.hypot(r-l,v-h)+.006),P=>{
      P.gradient(j%2?'#bd763c':'#c18048','#edb56a');P.draw(g=>{let R=rng(671+j)
       for(let i=0;i<38;i++){let x=R()*2.6-1.3,y=R()*.46;oval(g,'#a765353c',x,y,R()*.37,.011)}
       for(let x of [-1.064,1.064]){oval(g,ink,x,.226,.045);oval(g,gold,x,.223,.021)}
       bar(g,ink,-1.33,0,2.66,.021)
      })
    },{thickness:.088,edgeWidth:.017}),0,h+.026,-l)
    seg.rotation.x=-Math.atan2(r-l,v-h)
   }
   for(let s of [-1,1])for(let i of [0,1]){
    const from=i?5:0,to=i?9:5
    for(let j=from;j<to;j++){
     let a=j/9,b=(j+1)/9,y=1.02*(2*a-a*a),dy=1.02*(2*b-b*b)-y
     let l=Math.hypot(3.98/9,dy),slope=Math.atan2(dy,3.98/9)
     let socket=put(i?outer:deck,grp('栏座'),1.26*s,y,-a*3.98,PI/2)
     socket.rotation.order='YXZ';socket.rotation.z=slope
     let rail=put(socket,grp('漆栏'))
     for(let h of [0,.646]){
      let m=cut('rail'+j+'_'+h,[[0,-.096],[l+.015,-.096],[l+.015,.085],[0,.085]],P=>{
       P.fill(h?red:'#66361d');P.draw(g=>{line(g,h?'#ffc469':'#a8602d',.033,0,.037,l,.037);line(g,'#6f2a17',.018,0,-.061,l,-.061)})
      },{thickness:.082,edgeWidth:.012,folds:['left','right']})
      put(rail,m,0,h)
     }
     if(j%2===0){
      let post=put(rail,cut('post',[[-.098,0],[.098,0],[.079,.816],[.146,.861],[0,1.024],[-.142,.86],[-.074,.822]],P=>{P.fill(red);P.draw(g=>{for(let y of [.093,.728,.864])bar(g,gold,-.15,y,.3,.066)})},{thickness:.14,edgeWidth:.019}),0,-.045,s*.028)
      post.rotation.z=-slope
     }
     rails.push([rail,s])
    }
   }
   halves.push({part,rails,elbow})
  }
  g.userData.open=t=>{g.visible=t>.0001
   for(let [i,h] of halves.entries()){
    let f=clip((t-.056*i)/.891),p=1-f*f*(3-2*f)
    h.part.position.y=-2.59*(1-clip(f/.34))**2
    h.part.rotation.order='YXZ';h.part.rotation.x=p*.956
    h.elbow.rotation.x=-2.35*p
    for(let [r,s] of h.rails)r.rotation.x=-s*1.451*(1-clip((t-.504)/.475))
   }
  }
  return g
 }
 return {paper,cut,tree,hedge,house,banner,well,flower,seal,ware,bridge,tower,junk,parrot,lamp,cache}
}
