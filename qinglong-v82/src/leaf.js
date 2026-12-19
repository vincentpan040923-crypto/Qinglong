// 书框始终不动。原页、底页和纸背分别裁切，折线斜率随进度变化。
// 进入序章与回到卷首共用同一组关键帧。只有解锁挑战会整卡翻面。
const ease='cubic-bezier(.38,.03,.25,1)'
const cover=[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(8%) scale(.94)'}]
const letter=[{opacity:0,transform:'translateY(24%) scale(.95)',clipPath:'inset(0 0 25%)'},{opacity:1,transform:'none',clipPath:'inset(0 0 0)'}]
const panel=[{opacity:1,transform:'perspective(1800px) rotateY(0)'},{opacity:.36,transform:'perspective(1800px) rotateY(-89.9deg)'}]
const panelBack=[{opacity:.36,transform:'perspective(1800px) rotateY(89.9deg)'},{opacity:1,transform:'perspective(1800px) rotateY(0)'}]
async function tween(node,frames,duration,reverse=false){
 const anim=node.animate(frames,{duration,easing:ease,direction:reverse?'reverse':'normal',fill:'both'})
 try{await anim.finished}catch{}finally{anim.cancel()}
}
function layer(parent,cls){
 const el=document.createElement('div')
 el.className=cls;el.setAttribute('aria-hidden','true');el.inert=true;parent.append(el);return el
}
function copy(page){
 const a=page.cloneNode(true)
 for(const x of a.querySelectorAll('[id]'))x.removeAttribute('id')
 a.setAttribute('aria-hidden','true');a.inert=true
 return a
}
function play(ms,tick){
 return new Promise(resolve=>{
  let t0
  const draw=t=>{
   t0??=t
   let s=Math.min(1,(t-t0)/ms)
   tick(s*s*(3-2*s))
   if(s===1)resolve();else requestAnimationFrame(draw)
  }
  tick(0);requestAnimationFrame(draw)
 })
}
// 书脊在中线，卷边从外角抬起。返页按当前翻阅方向对称处理。
async function leaf(dialog,article,go,back){
 const old=copy(article)
 go()
 dialog.inert=true
 const stage=layer(dialog,'movingLeaf'),face=layer(stage,'leafFace')
 face.append(old)
 const sheet=layer(stage,'leafSheet'),curl=layer(stage,'leafCurl'),shade=layer(stage,'leafShade')
 const print=copy(article)
 sheet.append(print)
 const w=article.offsetWidth,h=article.offsetHeight
 const stacked=matchMedia('(max-width:740px) and (orientation:portrait)').matches
 const dir=back?-1:1
 const split=stacked?1:.5
 // 旧页和卷起的纸背用同一条折痕，避免纸缝透底。
 print.style.clipPath=stacked?'none':back?'inset(0 0 0 50%)':'inset(0 50% 0 0)'
 const poly=(u,v)=>back?'polygon('+u+'px 0, 100% 0,100% 100%,'+v+'px 100%)':'polygon(0 0,'+u+'px 0,'+v+'px 100%,0 100%)'
 try{
  await play(665,t=>{
   const bend=Math.sin(Math.PI*t),l=dir*w*split*(1-t)
   const k=dir*bend*Math.min(h*.118,w*.08)
   const fold=(back?0:w)-dir*w*split*t
   const a=fold+k*.5,b=fold-k*.5
   face.style.clipPath=poly(a,b);sheet.style.clipPath=poly(a,b)
   // 背页随外沿滑过，末帧落在新页原始排版上。竖屏采用一张整页。
   const shift=stacked?l*.84:2*l
   print.style.transform='translateX('+shift+'px) skewX('+Math.atan(-1.95*k/h)+'rad)'
   print.style.filter='brightness('+(1-.11*bend)+')'
   const angle=Math.atan(k/h)
   const edge='translateX('+fold+'px) rotate('+angle+'rad) scaleX('+dir+')'
   curl.style.transform=edge;shade.style.transform=edge
   curl.style.opacity=shade.style.opacity=Math.min(1,bend*2.6)
  })
 }finally{stage.remove()}
}
// 从书页回到纸镇时，纸边扫过页面，纸镇逐步显露。
export function settle(dialog){
 const edge=dialog.querySelector('.edgeOnly')
 if(edge){edge.remove();dialog.style.clipPath=''}
}
export async function reveal(dialog,opening,duration=470){
 settle(dialog)
 const edge=layer(dialog,'leafShade edgeOnly')
 const w=dialog.clientWidth
 try{
  await play(duration,u=>{
   if(!edge.isConnected)return
   const t=opening?u:1-u,b=Math.sin(t*Math.PI),x=(w+24)*t-12
   const a=x+b*24,c=x-b*24
   dialog.style.clipPath='polygon(-15px -15px,'+a+'px -15px,'+c+'px calc(100% + 15px),-15px calc(100% + 15px))'
   edge.style.transform='translateX('+x+'px) rotate('+Math.atan((a-c)/(dialog.clientHeight+30))+'rad)'
   edge.style.opacity=Math.min(1,3*b)
   edge.style.setProperty('--foldWidth',Math.min(w*.165,108)*b+'px')
  })
 }finally{if(edge.isConnected)settle(dialog)}
}
export async function transition(dialog,article,go,kind){
 if(kind==='tuck'){
  await tween(dialog,[{opacity:1,clipPath:'inset(0% 0% round 9px)'},{opacity:.88,clipPath:'inset(36% 1.5% round 9px)',offset:.76},{opacity:0,clipPath:'inset(50% 2% round 9px)'}],345)
  go();dialog.inert=true
  await tween(dialog,[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],265)
  return
 }
 if(kind==='unfold'||kind==='refold'){
  const rev=kind==='refold'
  await tween(dialog,rev?letter:cover,rev?452:264,rev)
  go();dialog.inert=true
  await tween(dialog,rev?cover:letter,rev?264:452,rev)
 }else if(kind==='reward'){
  await tween(dialog,panel,265);go();dialog.inert=true;await tween(dialog,panelBack,320)
 }else if(kind==='close'){
  const opening=dialog.classList.contains('prologue')
  if(dialog.classList.contains('story'))await reveal(dialog,false,455)
  else await tween(dialog,[{opacity:1},{opacity:0}],235)
  go()
  if(dialog.open){
   dialog.inert=true
   if(dialog.classList.contains('story'))await reveal(dialog,true)
   else await tween(dialog,[{opacity:0},{opacity:1}],opening?365:245)
  }
 }else{
  await leaf(dialog,article,go,kind==='back')
 }
}
