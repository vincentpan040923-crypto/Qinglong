// 《青浦晚汐》原作。独立的背景总线只创建一次，所有音效沿用原有播放通道。
export function createScore(ctx,url,muted){
 const gain=ctx.createGain()
 gain.gain.value=0;gain.connect(ctx.destination)
 // 翻页、起跳与敲击均不再触发背景音乐压低。听辨时为三个音高留出空间。
 let off=muted,training=false,playing=false,source
 const base=()=>off||document.hidden?0:training?.038:.056
 function mix(duration=.12){
  const now=ctx.currentTime,g=gain.gain,target=playing?base():0
  g.cancelScheduledValues(now)
  g.setTargetAtTime(target,now,target?duration:.022)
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
  source.connect(gain);source.start();playing=true;mix(.08)
 }
 start().catch(e=>console.warn('背景乐暂未载入',e))
 document.addEventListener('visibilitychange',()=>mix(.24))
 return {
  mute(value){off=value;mix(.18)},
  listen(value){if(training!==value){training=value;mix(.23)}}
 }
}
