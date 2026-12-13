// 以设备输入能力判断，桌面缩窄窗口仍保留双人。iPad 可使用桌面 UA。
export const mobile=matchMedia('(pointer:coarse)').matches||
 /iPhone|iPod|iPad|Android|IEMobile/i.test(navigator.userAgent)||
 navigator.maxTouchPoints>0&&(/Macintosh/i.test(navigator.userAgent)||!matchMedia('(any-pointer:fine)').matches)
const glyphs={
 move:'<circle cx="20" cy="20" r="17" fill="#27534f" fill-opacity=".22"/><circle cx="20" cy="20" r="8" fill="#226055" stroke="#dfb264"/><path d="m16 9 4-3 4 3M16 31l4 3 4-3M9 16l-3 4 3 4M31 16l3 4-3 4"/>',
 tap:'<rect x="1.8" y="6" width="36.4" height="24" rx="9" fill="#993621" stroke="#c49448"/><path stroke="#f6d48c" d="M6 12h28M7 24h6"/><path fill="#ffebbd" d="M19 32 13 24q-1-4 3-3l4 3V15q2-4 4 0v6l7 2q3 1 2 6l-2 7H20Z"/>',
 jump:'<circle cx="20" cy="20" r="17" fill="#1d5955" stroke="#b78033"/><text fill="#fff0c0" stroke="none" font-family="Brush" font-size="22" x="20" y="27" text-anchor="middle">跃</text>',
 swap:'<rect x="1" y="8" width="38" height="25" rx="5" fill="#ad3926" stroke="#bd8f49"/><text fill="#fff1cc" stroke="none" font-family="Brush" font-size="16" x="20" y="26" text-anchor="middle">阿绶</text>',
 turn:'<path d="M4 11h32M10 5l-6 6 6 6M30 5l6 6-6 6"/><path fill="#ebbd73" d="M17 36q-4-9-8-12-1-4 3-3l5 3V12q2-4 5 0v8l9 2q3 1 2 6l-3 8Z"/>',
 pinch:'<path d="M6 34l8-8M5 26v9h9M26 14l8-8M26 5h9v9"/><circle fill="#edbd73" cx="15" cy="24" r="5"/><circle fill="#edbd73" cx="25" cy="15" r="5"/>'
}
const guideRows=[['move','行走'],['jump','跳跃'],['tap','交互'],['swap','换角'],['turn','转镜'],['pinch','缩放']]
export function touchGuide(){
 return '<div class="ruby">行前一页　·　触屏指引</div><h1>双鹦游古港</h1><div class="gestures">'+guideRows.map(([id,h])=>
  '<div><svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+glyphs[id]+'</svg><b>'+h+'</b></div>'
 ).join('')+'</div>'
}
export const touchClues=[
 '拖动左边的摇杆靠近花影。第一枝贴地，另外五枝要点「跃」去衔。后三枝会摆动，腾空时仍可推摇杆调整落点。',
 '到井边点「听井」。先听一遍，再按亮灯顺序轻点「羽」「花」「绶」。想重听就点「再听一遍」。',
 '读上方货单，在甲、乙、丙三处辨器。走近后点朱签取货，避开货车，或点「跃」跳过。走到收货处点「交货」。货匣落地需回原处重取。',
 '阿青站上青印，阿绶站上朱印。先站定一只，另一只会接着领路。等桥展开，用摇杆前进，轻点「跃」衔回三枚帆结，跳过迎面的浪花。',
 '过桥往北岸右侧走，上青龙埠的木栈桥，在金印旁点「启航」。船会自动前行。长按左侧的左右箭头掌舵，右侧上箭头加速、下箭头减速。松手恢复平航。三段水程，每段六门至少过五门，避开浮标、暗礁和巨浪。每段触礁两次就要重来。',
 '去北岸左侧的青龙水驿。走到信笺旁点「接笺」。点外、中、内选轮，再点「左转」或「右转」。也可以直接轻点印轮向右转。三枚菱形都要朝上，变绿表示对齐。先外后内，留意连动。',
 '走到对应的半镜下方，点「跃」去衔。轻点左下角名字换角。集齐两半，一起到塔前圆印点「合镜」。金珠进入朱框时轻点「接光」。连续接住五次才算成功，点偏就从第一次重来。',
 '沿河找五枚馆印。点右下角「引路」听方向提示。走近树后和屋角，再点「图录」读实物线索。'
]
export const touchTrials={
 express:'九十秒走遍两岸。走近朱签取信、投递，点「跃」跳车避浪。',
 rain:'七十五秒追花。拖摇杆追花影，点「跃」衔花，连续衔花有加成。',
 drum:'记住亮灯顺序，依次点灯。从三拍起，每句多一拍，错满三次结算。',
 sail:'左侧掌舵，右侧加减速。逐段提速，每段至少过五门，搁浅或触礁两次结算。',
 daily:'同一天的三段航道相同。左侧掌舵，右侧加减速，单次挑战比谁穿得更准。'
}
export const touchCards=[
 '找到石井，点「听井」，按亮灯顺序点出三句。',
 '在甲乙丙三个摊位辨器，点朱签取货，分别送到茶肆、客栈和渡口。',
 '阿青踩青印，阿绶踩朱印。桥展开后，点「跃」越过迎面白浪，衔回三枚帆结。',
 '到北岸右侧的青龙埠，走上木栈桥，点金印旁的「启航」。左手掌舵，右手调速。',
 '去北岸左侧的青龙水驿。走近信笺点「接笺」，转动印轮，读三封信。',
 '点左下角名字换角，分别跃取两半镜子。到塔前点「合镜」，连续接住五缕光。失误后从第一缕重来。'
]
// 镜头手势只追踪起始于场景的指针。摇杆与跳跃不会被计入双指。
export function cameraInput(field,read,rotate,scale,tap,allowed,interrupt){
 const fingers=new Map()
 let drag=null,pinch=null
 const gap=()=>{let [a,b]=fingers.values();return Math.max(6,Math.hypot(a.x-b.x,a.y-b.y))}
 function base(moved){
  const [f]=fingers.values()
  drag=fingers.size===1?{...f,angle:read().turn,moved}:null
  pinch=fingers.size===2?{gap:gap(),start:read().zoom}:null
 }
 field.onpointerdown=e=>{
  if(!allowed()||e.pointerType==='mouse'&&e.button!==0)return
  interrupt();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  field.setPointerCapture(e.pointerId);base(false)
 }
 field.onpointermove=e=>{
  if(!fingers.has(e.pointerId)||!allowed())return
  const x=e.clientX,y=e.clientY
  fingers.set(e.pointerId,{x,y})
  if(pinch){scale(pinch.start*pinch.gap/gap());return}
  if(drag){
   if(Math.hypot(x-drag.x,y-drag.y)>6)drag.moved=true
   if(drag.moved)rotate(drag.angle-(x-drag.x)*.0056)
  }
 }
 function lift(e){
  if(!fingers.delete(e.pointerId))return
  if(e.type==='pointerup'&&allowed()&&drag&&!drag.moved&&!mobile)tap(e.clientX,e.clientY)
  base(true)
 }
 field.onpointerup=field.onpointercancel=field.onlostpointercapture=lift
 field.onwheel=e=>{
  e.preventDefault()
  if(allowed()){interrupt();scale(read().zoom*Math.exp(e.deltaY*.0012))}
 }
 for(const type of ['gesturestart','gesturechange','gestureend'])field.addEventListener(type,e=>e.preventDefault(),{passive:false})
 return {busy:()=>fingers.size>0,clear(){fingers.clear();base(true)}}
}
// 同时握住舵与帆时按指针分别登记。失焦、抬手、系统取消和卡片暂停均清空状态。
export function helmInput(pad,allowed){
 const held=new Map(),buttons=[...pad.querySelectorAll('button')]
 const paint=()=>buttons.forEach(b=>b.classList.toggle('held',[...held.values()].includes(b)))
 for(const b of buttons){
  b.onpointerdown=e=>{
   if(!allowed())return
   e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b);paint()
  }
  b.onpointermove=e=>{
   if(!held.has(e.pointerId))return
   const x=e.clientX,y=e.clientY
   const hit=buttons.find(k=>{const r=k.getBoundingClientRect()
    return k.parentElement===b.parentElement&&x>=r.left-2&&x<=r.right+2&&y>=r.top-12&&y<=r.bottom+12})
   if(hit!==held.get(e.pointerId)){held.set(e.pointerId,hit);paint()}
  }
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{if(held.delete(e.pointerId))paint()}
  b.oncontextmenu=e=>e.preventDefault()
 }
 return {down:code=>[...held.values()].some(b=>b?.dataset.key===code),clear(){held.clear();paint()}}
}
