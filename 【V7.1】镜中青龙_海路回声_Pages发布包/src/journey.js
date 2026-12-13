// 地图单位与几何同源，北为 -Z。所有事件由脚下的世界坐标触发。
export const PI=Math.PI,clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const at=(x,z)=>({x,z}), well=at(-3.25,3.65), wellStep=at(-2.82,4.88)
export const flowers=[at(.24,6.12),at(-4.75,2.14),at(2.45,2.85),at(6.38,6.05),at(-6.1,5.28),at(-1.75,-1.29)]
export const wares=[at(2.05,-1.8),at(4.1,-2.51),at(6.23,-1.8)]
export const pads=[at(-1.68,-5.92),at(1.68,-5.92)]
export const halves=[at(-5.25,-18.07),at(5,-17.3)], end=at(.12,-21.42)
export const stamps=[at(7.89,8.85),at(-8.13,-2.1),at(8.24,-4.67),at(-8.04,-21.99),at(7.9,-22.21)]
export const north=at(0,-15.55), owner=j=>j%2
export const full=s=>s.stage===7&&s.stamps.every(Boolean)
export const onNorth=p=>here(p,north,.91)&&p.h<.16
// 南印由同色角色压住才生效。北印没有颜色限制，个体与数组序号保持一致。
export const onSouth=(p,i)=>!!pads[i]&&here(p,pads[i],.85)&&p.h<.16
export const guarding=s=>s.heroes.some((p,i)=>onSouth(p,i)||onNorth(p))
export const stampVisible=(s,i)=>s.heroes.some(p=>here(p,stamps[i],2.22))
export const atBridge=p=>p.z< -6.78&&p.z> -14.44&&Math.abs(p.x)<1.2
export const houses=[[-6.54,.1,2.9,.29],[4.34,-3.4,3.36,-.14],[6.72,3.53,2.63,-.29],[-5.12,-19.48,4.74,0],[5.83,-20.2,3.1,-.23],[.14,-23.2,3.8,0],[-11.03,4.88,3,.16],[11.33,-4,3.7,-.12],[-11.6,-17,3.23,.19],[10.7,-21.9,3.75,-.07]]
export const trees=[[-3,9.14,2.9],[3.3,8.94,2.57],[-5.84,6.92,3.43],[4.16,5.28,3.02],[-6.85,3.32,3.23],[-1.76,1.06,2.7],[.43,-1.64,2.27],[-3.75,-2.22,2.97],[7.27,-.01,3.5],[-5,-5.52,2.98],[7.96,-6.18,3.12],[3.88,-6.53,2.5],[-8.19,-14.23,2.63],[8.03,-14.81,2.65],[-2.04,-19.65,2.98],[7.88,-17.82,3.06],[-8.24,-18.85,3.08],[-2.24,-21.54,3.12],[2.78,-21.02,3.63],[-4.72,-23.64,3.58],[4.74,-24.12,3.61]]
export const tide=x=>-10.6+.37*Math.sin(x*.54)+.18*Math.sin(x*1.01),water=(x,z)=>Math.abs(z-tide(x))<3.02
export const arch=z=>Math.max(0,1.02*(1-((z+10.6)/3.98)**2))
// 青龙埠从石岸伸向河心。行走面内收，给木桩、缆绳留出位置。
export const pier={x:4.55,back:-15.28,front:-10.94,half:1.54,top:.18}
export const onPier=(x,z)=>Math.abs(x-pier.x)<=pier.half-.31&&z>=pier.back&&z<=pier.front-.29
export const deckHeight=(x,z)=>onPier(x,z)?pier.top*clip((z-pier.back)/.64):0
export const dock=at(pier.x,-12.22)
export const atDock=p=>onPier(p.x,p.z)&&here(p,dock,1.09)&&p.h<.16
export const office=at(houses[3][0],houses[3][1])
export const northYard=(x,z)=>x>2.52&&x<7.68&&z< -10&&z> -16.64||x> -7.86&&x< -2.4&&z< -15.96&&z> -22
export function blocked(x,z,built){
 if(x<-8.6||x>8.6||z>10.6||z<-23.05)return true
 if(water(x,z)&&!onPier(x,z)&&(!built||Math.abs(x)>.85))return true
 if(Math.abs(x-office.x)<2.56&&z>office.z-.2&&z<office.z+1.03)return true
 if(z>pier.back+.08&&z<pier.front+.13&&Math.abs(x-pier.x)<pier.half+.23&&!onPier(x,z))return true
 if(x>6.16&&x<7.46&&z> -15.87&&z< -14.23)return true
 if(Math.abs(z+10.6)<3.74 && Math.abs(x)<1.54 && (Math.abs(x)>.85||!built))return true
 if((x-well.x)**2+(z-well.z)**2<1.18**2)return true
 for(const [a,b,h] of trees)if((x-a)**2+(z-b)**2<(.16+.12*h)**2)return true
 for(const [a,b,w,r] of houses){
  const X=(x-a)*Math.cos(r)-(z-b)*Math.sin(r),Z=(x-a)*Math.sin(r)+(z-b)*Math.cos(r)
  if(Math.abs(X)<w*.5+.25&&Z<.24&&Z>-.61*w-.26)return true
 }
 return false
}
const grid=.25
// Eight-neighbour A* path. Sample both orthogonal neighbours at corners.
export function route(start,goal,built){
 const q=v=>Math.round(v/grid),key=(x,z)=>(x+50)*200+z+120
 const node=(x,z,prev,g)=>({x,z,prev,g,f:g+Math.hypot(x-goal.x/grid,z-goal.z/grid)})
 let s=node(q(start.x),q(start.z),null,0),best=s,heap=[s],seen=new Set(),ds=new Map()
 while(heap.length){
  let mi=0
  for(let i=1;i<heap.length;i++)if(heap[i].f<heap[mi].f)mi=i
  const n=heap[mi],tail=heap.pop()
  if(mi<heap.length)heap[mi]=tail
  let id=key(n.x,n.z)
  if(seen.has(id))continue
  seen.add(id)
  if(n.f-n.g<best.f-best.g)best=n
  if(n.f-n.g<.73||seen.size>7800)break
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   let u=n.x+x,v=n.z+z,k=key(u,v),g=n.g+Math.hypot(x,z)
   if(seen.has(k)||(ds.get(k)??1e8)<=g||blocked(u*grid,v*grid,built))continue
   if(x*z&&(blocked(n.x*grid,v*grid,built)||blocked(u*grid,n.z*grid,built)))continue
   ds.set(k,g);heap.push(node(u,v,n,g))
  }
 }
 let path=[]
 for(let p=best;p.prev;p=p.prev)path.unshift(at(p.x*grid,p.z*grid))
 if((best.f-best.g)<1.1&&!blocked(goal.x,goal.z,built))path.push(goal)
 // Collapse grid steps only across a segment that stays on a walkable surface.
 let waypoints=[],a=start
 for(let i=0;i<path.length;){
  let best=i
  for(let j=i+1;j<path.length;j++){
   const b=path[j],N=Math.ceil(dist(a,b)*15)
   let safe=true
   for(let k=1;k<=N;k++)if(blocked(a.x+(b.x-a.x)*k/N,a.z+(b.z-a.z)*k/N,built)){safe=false;break}
   if(!safe)break
   best=j
  }
  a=path[best];waypoints.push(a);i=best+1
 }
 return waypoints
}
export const names=['阿青','阿绶']
export const stages=['衔春','听井','认瓷','踏潮','出海','来信','归镜','余游']
export const tokens=['折枝花笺','井底拓片','莲瓣货签','绶带帆结','海路风图','远方三笺','双鹦合印']
export const modes={story:'海路回声',express:'急脚传书',rain:'花雨接力',drum:'听风辨音',sail:'百舸争流',daily:'今日海图'}
export const toneOwner=d=>(d.pos+d.round)%2
export const sum=a=>a.filter(Boolean).length
export const here=(p,w,r)=>dist(p,w)<r
export const knots=[at(0,-8.02),at(0,-10.57),at(0,-13.06)]
export const stalls=[at(-5.66,-2.43),at(6.16,5.12),at(-3.65,-5.62)]
export const depots=[...stalls,at(-5.82,-15.67),at(5.68,-18.72),at(-.07,-21.03)]
export const placeNames=['茶肆','客栈','南渡口','西船埠','海商馆','塔下']
export const contacts=[at(office.x-1.78,-17.38),at(office.x,-17.16),at(office.x+1.78,-17.38)]
// 三处取信位相邻时，朱签和真正拆开的信必须一致。
export function nearestLetter(s,p){
 let j=-1,r=1.04
 contacts.forEach((q,k)=>{let d=dist(p,q);if(!s.letters[k]&&d<r){r=d;j=k}})
 return j
}
export const orders=[
 {id:0,to:'茶肆',item:'德清窑盆',hint:'要一件卷沿深腹、褐斑三点成组的水器。',quote:'茶肆的水缸见底啦。那个卷沿，搬运时才好抓牢。'},
 {id:2,to:'客栈',item:'长沙窑腰鼓',hint:'找一件两端开口、中间细腰、身有弦纹的乐器。',quote:'客商听不懂乡音，听见鼓点，却跟着打起了拍子。'},
 {id:1,to:'渡口',item:'长沙窑莲瓣碗',hint:'要敞口浅腹、碗心画着褐绿莲瓣的食器。',quote:'等风的船都在找这只碗。记住它的花纹，到了远方你还会认出它。'}
]
export const vessels=['卷沿三点斑的盆','褐绿莲瓣碗','细腰瓷鼓']
export const syllables=['羽','花','绶']
export const numbers='一二三四五六七八九十'
export const holding=(s,i)=>s.stage===3&&s.bridge===0&&!s.unfurl&&onSouth(s.heroes[i],i)
export const born=(p)=>({...p,h:0,vy:0,speed:0,buffer:0,inv:0})
export function initial(opts={}){
 return {stage:0,active:0,duo:false,diff:1,mode:'story',seed:7137,stampDay:'',flowers:flowers.map(()=>false),halves:[false,false],stamps:stamps.map(()=>false),
  cartTimes:[0,0,0],brace:null,board:[false,false],drop:null,heroes:[born(at(-.33,8.12)),born(at(1.08,8.56))],bridge:0,unfurl:false,knots:knots.map(()=>false),wave:0,
  order:0,cargo:-1,hits:0,letters:[false,false,false],task:null,token:0,marks:[],clock:0,roundTime:0,errors:0,totalErrors:0,
  score:0,chain:0,chainTime:0,peak:0,picked:0,remain:75,rest:[],lock:0,result:null,passage:null,decision:null,watch:false, ...opts}
}
export function next(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
 return s.seed/4294967296
}
export const controlled=s=>s.duo?[0,1]:[s.active]
export function flowerAt(s,j){
 const f=flowers[j],r=s.mode==='rain'
 const t=s.clock
 const u=(r||j>=3)?Math.sin(t*1.21+j*2.4)*.6:0
 const high=r?((j+s.picked)%3!==0):j>0
 return {...at(f.x+u,f.z),h:high?1.99+.115*Math.sin(t*2.4+j):.74,high}
}
export const carts=s=>[-.92,1.47,4.67].map((z,i)=>({x:6.45*Math.sin(.72*(s.cartTimes?.[i]??s.clock)+i*2.5),z}))
// 车头位置由车轮相位决定。贴住后，挡车者与货车共享位移，不再使用限时减速。
const cartDir=(s,k)=>Math.cos(.72*s.cartTimes[k]+2.5*k)>=0?1:-1
const cartFront=(c,dir)=>at(c.x+1.51*dir,c.z)
const canBrace=(s,i)=>s.duo&&s.cargo===1-i&&(s.stage===2||s.mode==='express')&&s.heroes[i].h<.12
function findCart(s,i){
 if(s.brace||!canBrace(s,i))return -1
 const cars=carts(s),p=s.heroes[i]
 let best=-1,near=2.18
 cars.forEach((c,k)=>{
  const d=dist(p,c),dir=cartDir(s,k),q=cartFront(c,dir)
  if(d<near&&(p.x-c.x)*dir>-.97&&!blocked(q.x,q.z,true)&&dist(s.heroes[1-i],q)<11.52){near=d;best=k}
 })
 return best
}
export const brakeReady=(s,i)=>findCart(s,i)>=0
export function slow(s,i,emit=()=>{}){
 const k=findCart(s,i)
 if(k<0)return false
 const p=s.heroes[i],dir=cartDir(s,k),car=carts(s)[k],gap=dist(p,cartFront(car,dir))
 const side=Math.sign(p.z-car.z)||1
 s.brace={i,k,dir,t:0,reach:clip(gap*.117,.06,.34),from:at(p.x,p.z),skirt:(p.x-car.x)*dir<.85?side:0}
 p.facing=-dir*PI/2;p.buffer=0
 emit(names[i]+'抵住货车，趁现在过！','left',car)
 return true
}
function haul(s,dt){
 let b=s.brace
 if(b&&!canBrace(s,b.i))s.brace=b=null
 for(let k=0;k<3;k++)s.cartTimes[k]+=dt*(b?.k===k ? .3 : 1)
 if(!b)return
 let {i,k,dir,reach,from,skirt}=b
 const p=s.heroes[i],q=cartFront(carts(s)[k],dir)
 // 掉头时车头已离开伙伴。不能把角色推入建筑或拖出同屏区域。
 if(dir!==cartDir(s,k)||blocked(q.x,q.z,true)||dist(q,s.heroes[1-i])>11.55){s.brace=null;return}
 b.t+=dt
 const u=clip(b.t/reach),a=u*u*(3-2*u)
 const dest=at(from.x+(q.x-from.x)*a,from.z+(q.z-from.z)*a+skirt*.67*Math.sin(PI*a))
 if(blocked(dest.x,dest.z,true)){s.brace=null;return}
 p.speed=dist(p,dest)/dt;p.x=dest.x;p.z=dest.z;p.facing=-dir*PI/2
}
export const breaker=s=>-14.33+((s.wave*2.51)%8.76)
export const wards=s=>halves.map((v,i)=>({...v,x:v.x+.59*Math.sin(s.clock*1.09+i*2.6),z:v.z+.45*Math.cos(s.clock*1.17+i)}))
export const letterDone=s=>sum(s.letters)
export function goals(s,i=s.active){
 if(s.task)return []
 if(s.mode==='express'){let j=s.cargo<0?s.from:s.destination;return [{...depots[j],label:placeNames[j]}]}
 switch(s.stage){
  case 0:return flowers.map((p,j)=>({...flowerAt(s,j),label:s.duo?(owner(j)?'绶':'青')+(flowerAt(s,j).high?' · 跃':' · 花'):flowerAt(s,j).high?'跃':'花枝',who:owner(j)})).filter((p,j)=>!s.flowers[j])
  case 1:return [{...wellStep,label:'井'}]
  case 2:return s.cargo<0?wares.map((p,j)=>({...p,label:['甲','乙','丙'][j]})):[{...stalls[s.order],label:orders[s.order].to}]
  case 3:
   if(!s.unfurl)return (s.duo?[0,1]:[i]).map(j=>({...pads[j],label:j?'绶':'青'}))
   if(s.duo&&s.bridge<1&&!guarding(s))return [...pads,north].map((p,j)=>({...p,label:['阿青','阿绶','守北印'][j]}))
   if(s.bridge<1)return []
   if(s.duo&&s.heroes.some(p=>p.z<-14.45)&&!s.heroes.some(onNorth))return [{...north,label:'守北印'}]
   if(sum(s.knots)<3)return knots.map((p,j)=>({...p,label:'跃'})).filter((p,j)=>!s.knots[j])
   return [{...at(0,-15.11),label:'北岸'}]
  case 4:return [{...dock,label:'青龙埠'}]
  case 5:return contacts.map((p,j)=>({...p,label:['群岛','博多','鸟取'][j]})).filter((p,j)=>!s.letters[j])
  case 6:if(sum(s.halves)===2)return [{...end,label:'合镜'}]
   return wards(s).map((p,j)=>({...p,label:names[j]+'跃'})).filter((p,j)=>!s.halves[j])
  default:return [] // 余游寻印只给文字线索，不生成朱签。
 }
}
export function action(s,i){
 if(s.task||s.passage||s.decision||s.result||s.lock>0)return ''
 let p=s.heroes[i]
 if(s.brace?.i===i)return '松开'
 if((s.mode==='express'||s.stage===2)&&brakeReady(s,i))return '挡车'
 if(s.mode==='express'){
  if(s.cargo<0&&here(p,depots[s.from],1.42))return '取信'
  if(s.cargo===i&&here(p,depots[s.destination],1.42))return '投递'
  if(s.cargo>=0&&s.cargo!==i&&here(p,s.heroes[s.cargo],1.84))return '接信'
  return ''
 }
 if(s.stage===1&&here(p,well,2.23))return '听井'
 if(s.stage===2){
  if(s.cargo>=0){
   if(i===s.cargo&&here(p,stalls[s.order],1.37))return '交货'
   if(s.cargo!==i&&here(p,s.heroes[s.cargo],1.66))return '接货'
  }else{
   const j=nearest(p,wares,1.28)
   if(j>=0)return '取'+['甲','乙','丙'][j]+'器'
  }
 }
 if(s.stage===4&&atDock(p)&&!s.board[i])return '启航'
 if(s.stage===5&&nearestLetter(s,p)>=0)return '接笺'
 if(s.stage===6&&sum(s.halves)===2&&here(p,end,1.65)&&s.heroes.every(t=>here(t,end,2.54)))return '合镜'
 if(full(s)&&here(p,end,2.2))return '再战'
 return ''
}
export function nearest(p,pts,limit=100){
 let n=-1;pts.forEach((q,i)=>{let d=dist(p,q);if(d<limit){n=i;limit=d}});return n
}
export function award(s,points=100){
 if(s.mode==='story')return 0
 s.chain=s.chainTime>0?s.chain+1:1;s.chainTime=5;s.peak=Math.max(s.chain,s.peak)
 let add=points+Math.min(s.chain-1,9)*15;s.score+=add;return add
}
function miss(s){s.chainTime=s.chain=0;s.errors++;s.totalErrors++}
function win(s,emit){
 const j=s.stage
 s.marks[j]=true;s.token=j+1;s.stage=j+1;s.passage={j};s.drop=null;s.board=[false,false]
 if(j===3){s.bridge=1;s.unfurl=true}
 s.task=null;s.errors=0;s.roundTime=0;s.chainTime=s.chain=0
 if(j===3){s.heroes=[born(at(-.5,-15.48)),born(at(.78,-15.3))]}
 if(j===4){s.heroes=[born(at(.17,-15.47)),born(at(1.3,-15.39))]}
 s.lock=j===6?1.48:.87
 emit((j===6?'连续接光 5 / 5　·　':'任务完成　·　')+tokens[j]+'入卷','finish',s.heroes[s.active])
}
function over(s,why){s.result={why,score:Math.round(s.score),peak:s.peak,picked:s.picked,clock:s.clock}}
function sequence(s,d,repeat=false){
 if(!repeat){
  if(s.mode==='drum'&&d.round>0)d.seq.push(Math.floor(next(s)*3))
  else d.seq=Array.from({length:3+d.round},()=>Math.floor(next(s)*3))
 }
 d.pos=0;d.beat=s.duo?.86:.75;d.delay=.63;d.show=-1;d.status='listen';d.lit=-1;d.flash=0
}
export function drum(s){
 const d=s.task={type:'drum',round:0,seq:[],mistakes:0,lives:3};sequence(s,d)
}
export function listen(s,k,emit,who=0){
 const d=s.task
 if(!d||d.type!=='drum'||d.status!=='answer'||k<0||k>2)return
 if(s.duo&&who!==toneOwner(d)){emit('这一拍由'+names[toneOwner(d)]+'回应','tap');return}
 d.lit=k;d.flash=.23
 if(k===d.seq[d.pos]){
  emit('','tone'+k);d.pos++;award(s,30)
  if(d.pos>=d.seq.length){
   s.picked++;d.round++;award(s,120)
   if(d.round===3&&s.mode==='story'){win(s,emit);return}
   emit('回声相合 · 第 '+d.round+' 句','right');sequence(s,d);d.delay=1.03
  }
 }else{
  miss(s);d.mistakes++;d.lives--
  if(s.mode==='drum'&&d.lives===0){over(s,'三次失拍，听到了第 '+(d.round+1)+' 句');return}
  emit('这一拍走偏了，再听一遍。','block');sequence(s,d,true);d.delay=1.28
 }
}
export function repeat(s){
 let d=s.task;if(d?.type!=='drum'||d.status!=='answer')return
 if(s.mode==='drum')return
 sequence(s,d,true);miss(s);d.mistakes++
}
function beat(s,d,dt,emit){
 d.flash-=dt
 if(d.status==='answer')return
 d.delay-=dt
 if(d.delay>0)return
 d.show++
 if(d.show<d.seq.length){
  d.lit=d.seq[d.show];d.delay=d.beat;d.flash=d.beat*.71;emit('','tone'+d.lit)
 }else{d.status='answer';d.lit=-1;d.flash=0}
}
// 每步转一格，后续轮受前轮反向牵动。逐圈消元后，每轮取两个方向中的较短距离。
export function solution(rows,j){
 const plan=[]
 for(let i=0;i<3;i++){
  let a=(((i&&j>=i?plan[i-1]:0)-rows[i])%8+8)%8
  plan.push(a>4?a-8:a)
 }
 return plan
}
export const minimum=(rows,j)=>solution(rows,j).reduce((a,b)=>a+Math.abs(b),0)
export function sealStart(s,j,replay){
 // 用合法的反向步数构造谜题，保证双人都必须参与；三封信的难度区间不交叠。
 let rows=replay?.slice()
 if(!rows){
  let n=[[1,1,1],[2,2,2],[3,3,3]][j].slice()
  let more=Math.floor(next(s)*(j===2?3:2))
  for(let t=0;t<more;t++)n[Math.floor(next(s)*3)]++
  if(n.includes(5))n=[4,4,3]
  n=n.map((v,i)=>v*(i%2?-1:1))
  if(next(s)>.5)n=n.map(x=>-x)
  rows=n.map((v,i)=>(((i&&j>=i?n[i-1]:0)-v)%8+8)%8)
  if(rows.some(k=>k===0))rows=j===2?[5,6,1]:[6,4,5]
 }
 const min=minimum(rows,j)
 s.task={type:'seal',j,rows,origin:rows.slice(),selected:0,moves:0,min,limit:min+5,solved:false,wait:0,opening:replay?0:1.24,spin:0,line:[]}
}
export function turnRing(s,k,sign,emit=()=>{},who=0){
 const d=s.task
 if(d?.type!=='seal'||k<0||k>2||d.opening>0||d.solved||d.failed||Math.abs(sign)!==1)return
 if(s.duo&&who!==Number(k===1)){emit(k===1?'中轮交给阿绶':'内外两轮由阿青转动','tap');return}
 if(d.spin>0){if(d.line.length<3)d.line.push([k,sign,who]);return}
 d.selected=k;if(k!==1)d.selectA=k;d.moves++;d.spin=.24
 d.offset=d.rows.map((v,i)=>i===k?sign:i===k+1&&k<d.j?-sign:0)
 d.rows=d.rows.map((v,i)=>(v+d.offset[i]+8)%8)
 emit('','tap')
 if(d.moves>d.limit){d.failed=true;d.wait=.43;emit('印轮磨损','block')}
 else if(d.rows.every(x=>x===0)){d.solved=true;d.wait=.77;emit('印纹接合','right')}
}
export function voyage(s){
 s.board=[false,false]
 s.task={type:'sea',zone:0,seed0:s.seed}
 reach(s)
}
export const zones=['内河装船','江口候风','外海对航']
export const bank=5.55
export const rockX=(d,g)=>g.rock
export function reach(s){
 const d=s.task,zone=Math.min(2,d.zone),extra=Math.min(7,Math.max(0,d.zone-2))
 Object.assign(d,{boat:0,pos:0,good:0,index:0,velocity:0,faults:0,paused:'',total:6,need:5,
  width:[1.78,1.58,1.43][zone],speed:[3.96,4.63,5.26][zone]+extra*.23,
  gates:[],swells:[],velocityZ:0,grace:0,boost:0,sway:0,elapsed:0,damage:0,reason:'',toss:0,rush:0})
 d.velocityZ=d.speed
 let mirror=next(s)>.5?-1:1
 // Keep the red gates clear of both banks, and put a clear gap between a crest and a reef.
 for(let i=0;i<6;i++){
  let x=mirror*([[-1.6,.36,2.4,1,-1.83,.18],[-2.35,1.2,3,-1.24,-2.8,1.36],[-2.82,1.16,-1.91,2.69,-1.46,2.16]][zone][i]+(next(s)-.5)*.79)
  let p=10+i*11.5,prev=i?d.gates[i-1].x:0,side=(i%2?1:-1)*mirror
  let has=zone===2||zone===1&&[1,3,5].includes(i)
  let rock=has?clip((prev+x)*.5+side*(.59+next(s)*.86),-4.28,4.28):null
  d.gates.push({x,p,rock,hit:false,passed:null})
  if(zone===2&&[1,3,5].includes(i))d.swells.push({p:p-2.52,origin:p-2.52,begin:p-19.1,x:clip(prev*.63+x*.37,-3,3),width:d.width*2.14,hit:false,rolling:0,foam:0})
 }
 d.windDir=mirror
}
function wreck(s,d,reason,emit){
 d.reason=reason;d.damage=1.32;d.grace=.71;d.velocity=0;miss(s);emit(reason,'block')
}
function helm(s,d,dt,axes,emit){
 if(d.paused)return
 if(d.damage>0){
  d.damage=Math.max(0,d.damage-dt);d.grace=Math.max(0,d.grace-dt)
  if(!d.damage)d.paused='retry'
  return
 }
 d.grace=Math.max(0,d.grace-dt);d.toss=Math.max(0,d.toss-dt)
 dt*=d.grace>0?.27:1
 d.elapsed+=dt
 const control=axes[s.duo?0:s.active]||[0,0],sail=s.duo?(axes[1]||[0,0]):control
 let steer=clip(control[0],-1,1),push=clip(-sail[1],-1,1)
 const z=Math.min(2,d.zone),cycle=z===1?6.2:4.7,part=d.elapsed%cycle,t=z===1?1.68:2.24
 d.sway=z&&part>=1.3&&part<1.3+t?Math.sin(PI*(part-1.3)/t)*(z===1?1.51:3.18)*d.windDir*(Math.floor(d.elapsed/cycle)%2?-1:1):0
 d.velocity+=((steer*6.53+d.sway)-d.velocity)*(1-Math.exp(-dt*(Math.abs(d.sway)>.9?5.05:9.13)))
 d.boat+=dt*d.velocity
 d.boost=push
 d.velocityZ+=(d.speed*(1+.59*push)-d.velocityZ)*(1-Math.exp(-dt*5.4))
 d.rush+=dt*d.velocityZ
 d.pos+=dt*(d.toss>0?-8.75:d.velocityZ)
 if(Math.abs(d.boat)>=bank){d.boat=clip(d.boat,-bank,bank);wreck(s,d,'船只搁浅',emit);return}
 for(let wave of d.swells){
  // 船向前而浪朝船前进，渲染和碰撞只用同一条浪脊。船倒退时浪仍向后掠过。
  if(d.pos>=wave.begin||wave.rolling>0){
   wave.rolling+=dt
   wave.p-=dt*(1.05+.27*d.velocityZ)*(.56+.44*clip(wave.rolling/.56))
  }
  if(wave.hit){wave.foam+=dt;continue}
  if(Math.abs(d.pos-wave.p)<.63&&Math.abs(d.boat-wave.x)<wave.width*.5+.32){
   wave.hit=true;d.toss=.57;emit('巨浪袭船，稳住船头！','block')
  }
 }
 for(let g of d.gates){
  if(g.rock!=null&&!g.hit&&Math.abs(d.pos-(g.p-4.32))<.94&&Math.abs(d.boat-g.rock)<1.03){
   g.hit=true;d.faults++
   if(d.faults>=2){wreck(s,d,'两次触礁，货物损坏',emit);return}
   d.grace=.86;miss(s);emit('触礁一次！再撞一次货物就会损坏','block')
  }
  if(g.passed===null&&d.pos>=g.p){
   d.index++;g.passed=Math.abs(d.boat-g.x)<=d.width
   if(g.passed){d.good++;s.picked++;award(s,110+(Math.abs(d.boat-g.x)<.52?70:0));emit('穿过金线　'+d.good+' / 6','right')}
   else{miss(s);emit('错过金线，留意下一道。','block')}
   if(d.index-d.good>1){d.reason='错过两道金线';d.paused='retry';return}
  }
 }
 if(d.pos<d.gates.at(-1).p+2.95)return
 award(s,210)
 if(s.mode!=='sail'&&d.zone>=2){
  if(s.mode==='daily')over(s,'三段全部抵达，今日海图已题名')
  else win(s,emit)
 }else d.paused='arrived'
}
export function nextReach(s){
 const d=s.task;if(d?.type!=='sea'||!d.paused)return
 if(d.paused==='retry'){
  if(s.mode!=='story'){over(s,d.reason+'，本次抵达第 '+(d.zone+1)+' 段');return}
  d.zone=0;s.seed=d.seed0;s.picked=0
 }else if(d.paused!=='brief')d.zone++
 reach(s)
}
export function startChallenge(mode,diff,duo,seed=Date.now()>>>0){
 let s=initial({mode,diff:1,duo,seed})
 if(mode==='drum'){s.stage=1;drum(s)}
 if(mode==='sail'||mode==='daily'){s.stage=4;s.bridge=1;s.unfurl=true;voyage(s)}
 if(mode==='express'){
  s.stage=7;s.unfurl=true;s.bridge=1;s.remain=90;s.from=1;s.destination=3+Math.floor(next(s)*3);s.dropTime=0;s.stamps=s.stamps.map(()=>true)
 }
 if(mode==='rain')s.rest=flowers.map(()=>0)
 return s
}

export const shine=d=>.5+.47*Math.sin(d.theta)
export const windowSize=s=>.119
// 同一套判定用于键盘、朱签和触屏。只判定有效的接光动作，等待下一次经过不会断连。
const lightTargets=[.5,.275,.69,.396,.58]
export const lightGoal=lightTargets.length
export const startLight=()=>({type:'light',streakRule:true,n:0,target:lightTargets[0],theta:-PI/2,cool:.29,notice:''})
export function align(s,i,emit){
 const d=s.task
 if(d?.type!=='light'||d.cool>0)return
 const wrong=s.duo&&i!==d.n%2
 const k=Math.abs(shine(d)-d.target)
 if(wrong||k>windowSize(s)){
  miss(s)
  // 同时复位目标、金珠、速度和接光顺序。两半镜与其他收集进度保留。
  Object.assign(d,startLight(),{notice:wrong?'顺序有误，已清零。阿青从第 1 次重来':'未接住，已清零。从第 1 次重来'})
  emit(d.notice,'block')
  return
 }
 d.cool=.41
 d.notice=''
 award(s,k<.033?180:115)
 emit(k<.033?'正中镜心':'一缕光归位','tone'+d.n%3)
 d.n++
 if(d.n===lightGoal){win(s,emit);return}
 d.target=lightTargets[d.n]
}
function use(s,i,emit){
 if(s.task||s.lock>0||s.decision||s.passage||s.bonus)return
 const verb=action(s,i),p=s.heroes[i]
 if(verb==='松开'){s.brace=null;return}
 if(verb==='挡车'){slow(s,i,emit);return}
 if(s.mode==='express'){
  if(verb==='取信'||verb==='接信'){
   if(s.cargo<0)s.dropTime=s.clock
   s.cargo=i;p.inv=.81;emit(names[i]+'送信到'+placeNames[s.destination],'left')
  }else if(verb==='投递'){
   s.picked++
   let cross=(s.from<3)!==(s.destination<3)
   let bonus=Math.max(0,Math.round(((cross?12:7)-(s.clock-s.dropTime))*19))
   const pts=award(s,(cross?250:135)+bonus)
   let add=s.picked<=6?(cross?4:2):0
   s.remain+=add;s.cargo=-1;s.brace=null;s.from=s.destination
   let n=Math.floor(next(s)*3)
   let rev=s.picked%3!==1
   s.destination=((s.from<3)===rev?3:0)+n
   if(s.destination===s.from)s.destination=(s.from<3?0:3)+(n+1)%3
   emit('送达　+'+pts+(add?' 分　+'+add+' 秒':' 分')+'　再取下一封','right',p)
  }else emit('去标记处取信或投递。','tap')
 }else if(verb==='听井')drum(s)
 else if(verb.startsWith('取')){
  let k=nearest(p,wares)
  if(k!==orders[s.order].id){miss(s);emit('这是'+vessels[k]+'。再看货单。','block');return}
  s.cargo=i;s.hits=0;s.drop=null;p.inv=0;emit('送往'+orders[s.order].to+'，跳过横穿的货车。','left')
 }else if(verb==='接货'){s.cargo=i;emit(names[i]+'接过货匣','left')}
 else if(verb==='交货'){
  s.cargo=-1;s.brace=null;s.order++;award(s,220);emit('交货成功','right',p)
  if(s.order===3){s.decision={order:2};return}
  s.decision={order:s.order-1}
 }else if(verb==='启航'){
  s.board[i]=true
  if(!s.duo||s.board.every(Boolean)){voyage(s);s.task.paused='brief'}
  else emit(names[i]+'已登船，等'+names[1-i]+'交互启航','right')
 }
 else if(verb==='接笺')sealStart(s,nearestLetter(s,p))
 else if(verb==='合镜')s.task=startLight()
 else if(verb==='再战')s.decision={arcade:true}
 else if(s.stage!==7)emit('靠近有标记的地方，再作互动。','tap')
}
export function strike(s,i,emit){
 if(s.passage||s.decision||s.result||s.bonus||s.lock>0)return
 if(s.task?.type==='sea')return
 if(s.task?.type==='light'){align(s,i,emit);return}
 if(s.brace?.i===i)s.brace=null
 if(!s.task)s.heroes[i].buffer=.16
}
function progress(s,dt,emit){
 const ps=s.heroes,actors=controlled(s)
 s.wave+=dt
 if(s.stage===4&&s.duo)ps.forEach((p,i)=>{if(!atDock(p))s.board[i]=false})
 if(s.drop&&(s.drop.t+=dt)>.69)s.drop=null
 if(s.stage===2||s.mode==='express')haul(s,dt)
 if(s.mode==='express'){
  s.remain-=dt
  if(s.remain<=0){over(s,'潮水收船，送达 '+s.picked+' 封信');return}
  for(let i of actors){
   let p=ps[i]
   if(p.inv>0||s.brace?.i===i)continue
   let wave=Math.abs(p.x)<1.1&&p.z<-7.14&&p.z>-14.05&&Math.abs(p.z-breaker(s))<.33
   if(p.h<.57&&(wave||carts(s).some(c=>Math.abs(p.x-c.x)<1&&Math.abs(p.z-c.z)<.54))){
    p.inv=1.62;s.remain=Math.max(.01,s.remain-1.5);miss(s);emit((wave?'潮水扑面':'避让货车')+'　少 '+1.5+' 秒','block')
   }
  }
  return
 }
 const take=(pts,key,r,fn)=>pts.forEach((pt,j)=>{if(!s[key][j]&&actors.some(i=>here(ps[i],pt,r))){s[key][j]=true;fn(j)}})
 if(s.mode==='story')take(stamps,'stamps',.57,j=>{
  emit('获得了一个新的印记，去「图录」中查看吧','tap',stamps[j])
  if(sum(s.stamps)===5){s.gilt=true;s.bonus=true;s.lock=1.95}
 })
 if(s.stage===0){
  if(s.mode==='rain'){
   s.remain-=dt
   if(s.remain<=0){over(s,'花雨落尽，共衔回 '+s.picked+' 枝');return}
   for(let j=0;j<s.rest.length;j++)if(s.flowers[j]&&(s.rest[j]-=dt)<=0)s.flowers[j]=false
  }
  for(let j=0;j<flowers.length;j++){
   let f=flowerAt(s,j);if(s.flowers[j])continue
   for(let i of actors)if((!s.duo||i===owner(j))&&here(ps[i],f,.84)&&(!f.high||ps[i].h>.69)){
    s.flowers[j]=true;s.rest[j]=6+next(s)*3;s.picked++
    let n=award(s,f.high?125:70)
    emit(s.mode==='story'?'':(f.high?'凌空衔枝':'拾得花枝')+'　+'+n,'left',f);break
   }
  }
  if(s.mode==='story'&&s.flowers.every(Boolean))win(s,emit)
 }else if(s.stage===2&&s.cargo>=0){
  let p=ps[s.cargo]
  if(p.h<.58&&carts(s).some(c=>Math.abs(p.x-c.x)<1&&Math.abs(p.z-c.z)<.54)){
   miss(s);s.drop={id:orders[s.order].id,x:p.x,z:p.z,t:0};s.cargo=-1;s.brace=null
   emit('货匣落地了，回摊位重取这一单。','block',p)
  }
 }else if(s.stage===3){
  if(!s.unfurl&&holding(s,0)&&holding(s,1)){
   s.unfurl=true;emit('两绶相系，等桥合拢。','fold')
  }
  if(!s.unfurl)return
  if(s.duo&&!guarding(s)){
   if(s.bridge===1)emit('踏板松开了，留一位伙伴守印！','block')
   s.bridge=clip(s.bridge-dt*1.65)
   for(let p of ps)if(atBridge(p)){p.z=p.z< -10.6?-14.78:-6.32;p.x=0;p.knock=p.h=p.vy=0}
   return
  }
  if(s.bridge<1){s.bridge=clip(s.bridge+dt/1.54);s.wave=0}
  if(s.bridge>=1){
   for(let i of actors){
    let p=ps[i]
    if(Math.abs(p.x)<1&&p.z< -7.14&&p.z> -14.05&&p.inv<=0&&Math.abs(p.z-breaker(s))<.33&&p.h<.45){
     p.inv=1.25;p.knock=.55;s.knots.fill(false);miss(s);emit('帆结被潮水卷走啦，请跳跃避浪！','block')
     return
    }
    for(let j=0;j<knots.length;j++)if(!s.knots[j]&&p.h>.76&&here(p,knots[j],.98)){
     s.knots[j]=true;emit('帆结　'+sum(s.knots)+'/3','right',p)
    }
   }
   if(sum(s.knots)===3&&(s.duo?ps.every(p=>p.z< -14.49):ps[s.active].z<-14.56))win(s,emit)
  }

 }else if(s.stage===6){
  for(let i of actors)if(!s.halves[i]&&here(ps[i],wards(s)[i],.91)&&ps[i].h>.79){
    s.halves[i]=true;award(s,200);emit(names[i]+'衔得半镜','left',ps[i])
  }
 }
}
export function fileMail(s,emit=()=>{}){
 if(!s.decision?.proved)return
 s.letters[s.decision.mail]=true;s.decision=null
 if(sum(s.letters)===3)win(s,emit)
}
export function play(s,emit=()=>{}){
 let paths=[[],[]],pass=0,stuck=[0,0],alt=false
 function aim(i,goal){
  if(s.task||s.passage||s.lock>0)return
  if(s.brace?.i===i)s.brace=null
  paths[i]=route(s.heroes[i],goal,s.bridge>=1)
  stuck[i]=0
  return paths[i].at(-1)
 }
 function swap(){
  if(s.duo||s.task||s.passage||s.decision)return
  s.active=1-s.active;paths=[[],[]];emit(names[s.active]+'领路','tap')
 }
 function step(dt,axes=[],yaw=0){
  if(s.lock>0){s.lock=Math.max(0,s.lock-dt);return}
  if(s.passage||s.decision||s.result||s.bonus)return
  s.clock+=dt;s.roundTime+=dt;s.chainTime=Math.max(0,s.chainTime-dt)
  if(s.task){
   const d=s.task
   if(d.type==='drum')beat(s,d,dt,emit)
   if(d.type==='sea')helm(s,d,dt,axes,emit)
   if(d.type==='light'){d.cool=Math.max(0,d.cool-dt);d.theta+=dt*(2.28+.18*d.n)}
   if(d.type==='seal'){
    if(d.opening>0)d.opening=Math.max(0,d.opening-dt)
    if(d.spin>0)d.spin=Math.max(0,d.spin-dt)
    if(!d.spin&&!d.solved&&!d.failed&&d.line.length){
     let [k,a,i]=d.line.shift();turnRing(s,k,a,emit,i)
    }
    if((d.solved||d.failed)&&(d.wait-=dt)<=0){
     s.task=null
     if(d.failed)s.decision={wear:d.j,origin:d.origin,limit:d.limit}
     else s.decision={mail:d.j,proved:false}
    }
   }
   return
  }
  pass-=dt
  let lead=s.active,ps=s.heroes,first=ps[lead],moveX=Math.cos(yaw),moveZ=Math.sin(yaw)
  for(let i of s.duo?[0,1]:[lead,1-lead]){
   let p=ps[i],other=ps[1-i],ai=!s.duo&&i!==lead
   let distance=dist(p,other)
   if(ai){
    if(holding(s,i)&&distance<6.5||distance<1.18)paths[i]=[]
    else if(pass<=0&&distance>1.25){aim(i,first);pass=.29}
    if(!p.h&&other.vy>1.8&&distance<2.15&&s.cargo!==i)p.buffer=.07
   }
   p.inv=Math.max(0,p.inv-dt)
   if(p.h===0&&p.buffer>0){p.vy=7.93;p.buffer=0;if(!ai)emit('','wing')}
   p.buffer=Math.max(0,p.buffer-dt)
   p.vy-=dt*19.8;p.h=Math.max(0,p.h+p.vy*dt)
   if(!p.h)p.vy=0
   let [a,b]=ai?[0,0]:(axes[i]||[0,0]),dx=moveX*a+moveZ*b,dz=-moveZ*a+moveX*b
   if(s.brace?.i===i){
    // 朝货车用力时持续抵挡。横向离开车道、顺车离开、跳跃或再次交互均可脱离。
    if(!canBrace(s,i)||Math.abs(dz)>.36||dx*s.brace.dir>.26)s.brace=null
    else{paths[i]=[];continue}
   }
   let size=Math.hypot(dx,dz),speed=ai?Math.min(5.8,2.33+distance*1.34):s.cargo===i?3.26:3.88
   if(size>.01){paths[i]=[];dx/=Math.max(1,size);dz/=Math.max(1,size)}
   else{
    let path=paths[i]
    while(path.length&&dist(p,path[0])<.002)path.shift()
    if(path.length){
     let u=path[0],k=dist(p,u);dx=(u.x-p.x)/k;dz=(u.z-p.z)/k
     speed=Math.min(speed,k/dt)
    }else dx=dz=0
   }
   if(p.knock>0){p.knock=Math.max(0,p.knock-dt);dx=0;dz=1;speed=5.35;paths[i]=[]}
   let x=p.x,z=p.z,nx=x+speed*dt*dx,nz=z+speed*dt*dz
   const ok=(x,z)=>!blocked(x,z,s.bridge>=1)&&(!s.duo||Math.hypot(x-other.x,z-other.z)<Math.max(distance,11.55))
   if(ok(nx,nz)){p.x=nx;p.z=nz}
   else if(ok(nx,z))p.x=nx
   else if(ok(x,nz))p.z=nz
   let ds=Math.hypot(p.x-x,p.z-z)
   if(ds>.0001){p.facing=Math.atan2(p.x-x,p.z-z);stuck[i]=0}
   else if(paths[i].length&&(stuck[i]+=dt)>.41){
    const last=paths[i].at(-1);paths[i]=[];stuck[i]=0
    if(dist(p,last)>.5&&ai)pass=0
   }
   p.speed=ds/dt
  }
  const was=[holding(s,0),holding(s,1)].some(Boolean)
  progress(s,dt,emit)
  if(!s.duo&&s.stage===3&&holding(s,lead)&&!alt){
    alt=true;paths[lead]=[];s.active=1-lead;paths[s.active]=[]
    emit(names[lead]+'守住绶结，换'+names[s.active]+'去另一边。','right')
  }
  if(!was)alt=false
 }
 return {step,aim,swap,paths:()=>paths,stop(){paths=[[],[]]},jump(i){strike(s,i,emit)},interact(i){paths=[[],[]];if(s.task?.type==='light')align(s,i,emit);else use(s,i,emit)},tone(k,who=0){listen(s,k,emit,who)},dial(k,sign,who=0){turnRing(s,k,sign,emit,who)}}
}

export const recordURL=id=>id==='paper'?'https://img.dpm.org.cn/Uploads/file/2025/06/19/1750318628mJeSjYTNd260.pdf':id==='port'?'https://museum.shqp.gov.cn/museum/qlz/20190305/483398.html':'https://www.shanghaimuseum.net/mu/frontend/pg/article/id/'+id
export const book=[
 ['青浦的水路','今天上海青浦白鹤一带的青龙镇遗址，曾是唐宋时期重要的贸易港口。想象一件瓷器从窑口换上河船，再由海船把它带往远方，港口就在两段旅程之间。','port'],
 ['井中的三面镜','青龙镇遗址 J21 井出土三面相似的唐代鹦鹉衔枝绶带纹铜镜，其中一面断为两半。鹦鹉、折枝和绶带都能在镜背上找到。为何入井，仍是谜。','P00004634'],
 ['三件器物','德清窑盆的褐斑三点成组。长沙窑腰鼓两头开口，腰身细。还有一只长沙窑碗，莲瓣上交替用褐、绿两色。去对照实物，看看纸雕省掉了哪些细节。','P00004631'],
 ['远海的莲瓣','青龙镇出土的长沙窑莲瓣纹碗，在印度尼西亚海域的“黑石号”沉船瓷器里有相似纹样。','P00004623'],
 ['镜背的远亲','日本鸟取县三朝町三德山三佛寺也藏有纹饰与青龙镇出土镜相似的铜镜。把两处的镜背并排细看，能提出交流的问题。谁带去、何时去，仍需要更多证据。','P00005688']
]

export function deliverLast(s,emit=()=>{}){if(s.decision?.order===2){s.decision=null;win(s,emit)}}
