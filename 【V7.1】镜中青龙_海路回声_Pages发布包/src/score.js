// 《青浦晚汐》原作。独立的背景总线只创建一次，所有音效沿用原有播放通道。
export function createScore(ctx,url,muted){
 const gain=ctx.createGain()
 gain.gain.value=0;gain.connect(ctx.destination)
 let off=muted,training=false,playing=false,duckUntil=0,source
 const base=()=>off||document.hidden?0:training?.014:.056
 function mix(duration=.12){
  let now=ctx.currentTime,g=gain.gain
  g.cancelScheduledValues(now)
  if(!playing||!base()){g.setTargetAtTime(0,now,.022);return}
  if(duckUntil>now){
   g.setTargetAtTime(base()*.46,now,.019)
   g.setTargetAtTime(base(),duckUntil,.28)
  }else g.setTargetAtTime(base(),now,duration)
 }
 async function start(){
  // 离线版直接读内嵌字节，站点版按相对路径请求音轨。
  let data
  if(url.startsWith('data:')){
   const binary=atob(url.slice(url.indexOf(',')+1))
   const buf=new Uint8Array(binary.length)
   for(let j=0;j<binary.length;j++)buf[j]=binary.charCodeAt(j)
   data=buf.buffer
  }else{
   const r=await fetch(url)
   if(!r.ok)throw new Error('Music '+r.status)
   data=await r.arrayBuffer()
  }
  const buffer=await ctx.decodeAudioData(data)
  source=ctx.createBufferSource();source.buffer=buffer;source.loop=true
  source.connect(gain);source.start();playing=true;mix(.62)
 }
 start().catch(e=>console.warn('背景乐暂未载入',e))
 document.addEventListener('visibilitychange',()=>mix(.24))
 return {
  mute(value){off=value;mix(.18)},
  listen(value){if(training!==value){training=value;mix(.23)}},
  duck(k){
   if(off||!playing)return
   duckUntil=Math.max(duckUntil,ctx.currentTime+(k==='finish'?.66:k.startsWith('tone')?.54:.28))
   mix()
  }
 }
}
