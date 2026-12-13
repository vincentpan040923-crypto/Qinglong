// 每只鹦鹉的静止时间各自累计。合演共用一个进度，绝不改变主线的坐标、朝向、拾取或跳跃判定。
import {dist} from './journey.js'
export const wait=5, nearby=2.3
export const programs=[
 [['俯首嗅花',2.36],['追逐落瓣',2.86],['歪头辨瓷',2.72]],
 [['侧耳听潮',2.54],['踏脚应拍',2.42],['回首理绶',2.95]],
 [['相向递花',3.16],['一唱一和',3.38],['双鹦对舞',3.52]]
]
export function idleClock(){
 const quiet=[0,0],playing=[null,null],next=[0,0,0]
 function stop(i){
  if(i==null||playing[i]?.kind===2){quiet.fill(0);playing.fill(null)}
  else {quiet[i]=0;playing[i]=null}
 }
 function start(kind){
  let k=next[kind], [name,duration]=programs[kind][k]
  next[kind]=(k+1)%3
  const clip={kind,k,name,duration,elapsed:0}
  if(kind===2)playing.fill(clip)
  else playing[kind]=clip
 }
 function tick(s,dt,axes=[],camera=false){
  if(camera||s.task||s.lock>0||s.passage||s.result||s.decision||s.bonus){stop();return}
  let busy=s.heroes.map((h,i)=>!!(h.h||h.buffer||h.knock||h.speed>.02||s.brace?.i===i||
   (s.duo||s.active===i)&&Math.hypot(...(axes[i]||[0,0]))>.01))
  // 同伴跟上领队的最后几步也算在用户的五秒等待内。
  if(!s.duo){
   if(busy[s.active]){stop();return}
   if(busy[1-s.active]){
    if(playing[0])stop()
    for(let i=0;i<2;i++)quiet[i]=Math.min(wait,quiet[i]+dt)
    return
   }
  }
  let near=!s.duo||dist(...s.heroes)<=nearby
  if(playing[0]?.kind===2&&(!near||busy.some(Boolean)))stop()
  if(!s.duo&&playing.some(c=>c&&c.kind!==2))stop()
  for(let i=0;i<2;i++){
   if(busy[i]){stop(i);continue}
   let c=playing[i]
   if(!c){quiet[i]+=dt;continue}
   if(i&&c.kind===2)continue
   c.elapsed+=dt
   if(c.elapsed+1e-8>=c.duration){
    // 新的五秒从动作实际完成的时刻算起，长帧只保留超出的时间。
    const rest=Math.max(0,c.elapsed-c.duration)
    if(c.kind===2){quiet.fill(rest);playing.fill(null);break}
    playing[i]=null;quiet[i]=rest
   }
  }
  const ready=i=>!playing[i]&&quiet[i]+1e-8>=wait
  if(near&&ready(0)&&ready(1))start(2)
  else if(s.duo&&!near)for(let i=0;i<2;i++)if(ready(i))start(i)
 }
 return {tick,stop,playing,quiet,reset(){stop();next.fill(0)}}
}
