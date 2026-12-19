// 角色位移、按住行走方向都算在操作。镜头、滚轮、双指和骨架动画不影响待机。
import {dist} from './journey.js'
export const wait=3, nearby=2.3
export const programs=[
 [['俯首嗅花',2.36],['追逐落瓣',2.86],['歪头辨瓷',2.72]],
 [['侧耳听潮',2.54],['踏脚应拍',2.42],['回首理绶',2.95]],
 [['相向递花',3.16],['一唱一和',3.38],['双鹦对舞',3.52]]
]
export function idleClock(){
 const quiet=[0,0],playing=[null,null],next=[0,0,0],last=[{},{}]
 function stop(i){
  if(i==null||playing[i]?.kind===2){quiet.fill(0);playing.fill(null)}
  else {quiet[i]=0;playing[i]=null}
 }
 function reset(heroes=[]){
  stop();next.fill(0)
  for(let i=0;i<2;i++)last[i]={...heroes[i]}
 }
 function moved(p,i){
  const old=last[i]
  const changed=old.x!=null&&(old.x!==p.x||old.z!==p.z||old.h!==p.h)
  old.x=p.x;old.z=p.z;old.h=p.h
  return changed||p.h>0
 }
 function start(kind,extra){
  let k=next[kind], [name,duration]=programs[kind][k]
  next[kind]=(k+1)%3
  const clip={kind,k,name,duration,elapsed:Math.max(0,extra)}
  if(kind===2){playing.fill(clip);quiet.fill(0)}
  else{playing[kind]=clip;quiet[kind]=0}
 }
 function tick(s,dt,held){
  const busy=s.heroes.map((p,i)=>moved(p,i)||!!held?.[i])
  // 进入小关和过场时冻结时钟。场景位移仍会打断旧动作。
  if(s.press>=3||s.brace||s.held>=0||s.stage===6&&s.halves.some(Boolean)||s.stage===3&&s.unfurl){stop();return}
  const near=dist(...s.heroes)<=nearby
  if(!near&&playing[0]?.kind===2||!s.duo&&playing.some(c=>c&&c.kind!==2))stop()
  if(s.duo){
   for(let i=0;i<2;i++)if(busy[i])stop(i)
  }else if(busy[s.active]||playing[0]&&busy[1-s.active]){stop();return}
  if(s.task||s.lock>0||s.passage||s.result||s.decision||s.bonus)return
  for(let i=0;i<2;i++){
   if(s.duo&&busy[i]||s.brace?.i===i)continue
   let c=playing[i]
   if(!c){quiet[i]+=dt;continue}
   if(i&&c.kind===2)continue
   c.elapsed+=dt
   if(c.elapsed+1e-8>=c.duration){
    // 计时从收势完成的瞬间开始，保留本帧越过动作末尾的零头。
    const rest=Math.max(0,c.elapsed-c.duration)
    if(c.kind===2){quiet.fill(rest);playing.fill(null);break}
    playing[i]=null;quiet[i]=rest
   }
  }
  // 单人跟随者追上领队的最后几步算入等待。两只都落定后再合演。
  const ready=i=>!busy[i]&&s.brace?.i!==i&&!playing[i]&&quiet[i]+1e-8>=wait
  if(near&&ready(0)&&ready(1))start(2,Math.min(dt,Math.min(...quiet)-wait))
  else if(!near)for(let i=0;i<2;i++)if(ready(i))start(i,Math.min(dt,quiet[i]-wait))
 }
 return {tick,stop,playing,quiet,reset}
}
