import {warmHall} from './pavilion.js'
import {drawAtlas} from './atlas.js'
import {entries,captions,sources,galleries,mailPics,mailText,mailSources,mailTitles} from './sources.js'
import {plate81} from './mount.js'
import {transition,reveal,settle} from './leaf.js'
import {createScore} from './score.js'
import {buildWorld} from './world.js'
import * as J from './journey.js'
import {intro,parts,clues,letters,trials,routes,duoNotes} from './lore.js'
import {drawSeal} from './seal.js'
const $=s=>document.getElementById(s),params=new URLSearchParams(location.search),inspect=params.has('inspect'),fast=params.has('fast')
import {mobile as sel,touchGuide,touchClues,touchTrials,touchCards,cameraInput,helmInput} from './mobile.js'
document.body.classList.toggle('mobile',sel)
const instructions=sel?touchTrials:trials
const local=k=>window.paperFiles?.[k]||'./qinglong-v82/assets/'+k
const btn=(id,t,c='')=>'<button id="'+id+'" class="'+c+'">'+t+'</button>'
const on=(id,f)=>{if($(id))$(id).onclick=f}
const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
const clock=n=>Math.floor(n/60)+' 分 '+String(Math.floor(n%60)).padStart(2,'0')+' 秒'
const titles=['甲','乙','丙']
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function dateKey(){let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function err(e){console.error(e);$('start').style.cssText='display:flex;opacity:1;pointer-events:auto';$('progress').textContent='纸镇没有展开。请使用已开启硬件加速、支持 WebGL 2 的浏览器。'+(e?.message||'')}
start().catch(err)
async function start(){
 const field=$('field'),dialog=$('paper'),content=dialog.querySelector('article')
 let print=new Image();print.src=local('ground.webp')
 await Promise.all([print.decode().catch(()=>{print=null}),document.fonts.load('24px Brush','青龙镇'),document.fonts.load('22px Song','井'),document.fonts.load('37px Ink','镜中青龙')])
 if(sel){
  field.setAttribute('aria-label','双鹦游古港。用摇杆行走，单指转镜，双指缩放')
  $('controls').textContent=''
  $('jump').setAttribute('aria-label','跳跃')
 }
 const key='mirrorSea-8-tang',oldKey='mirrorSea-7'
 const records=read(key+'-records',read(oldKey+'-records',read('mirrorSea-5-records',{}))),opt=read(key+'-opt',read(oldKey+'-opt',read('mirrorSea-5-opt',{})))
 let savegame=inspect||params.has('new')?null:read(key,read(oldKey,read('mirrorSea-5',null))),fresh={diff:1,duo:false},archive=null
 const spawn=J.initial().heroes
 function canResume(v){
  if(!v||v.mode!=='story'||!Number.isInteger(v.stage)||v.stage<0||v.stage>7)return false
  if(!Array.isArray(v.heroes)||v.heroes.length!==2||!v.heroes.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)))return false
  if(!Array.isArray(v.flowers)||v.flowers.length!==J.flowers.length||!Array.isArray(v.stamps)||v.stamps.length!==J.sealAt.length)return false
  // 只停在起点的自动快照、走动的跟随角色、设置和计时均不代表游玩进度。
  if(v.stage>0||v.token>0||v.flowers.some(Boolean)||v.stamps.some(Boolean))return true
  return v.heroes.some((p,i)=>(i===0||v.duo||i===v.active)&&
   (J.dist(p,spawn[i])>.001||Number.isFinite(p.facing)||p.h>0))
 }
 if(!canResume(savegame))savegame=null
 if(savegame){
  if(!savegame.map8){
   const a=savegame
   const start=[spawn[0],J.wellStep,J.at(-11.3,3.88),J.at(-6.03,-1.77),J.at(9.94,-11.6),J.at(13.3,-3.62),J.at(9,3.48),J.end][a.stage]
   a.heroes=[J.born(start),J.born(J.at(start.x+1.14,start.z+.24))]
   if(!a.stage)a.heroes=J.initial().heroes
   if(a.stage===3){a.unfurl=false;a.bridge=0;a.wave=0;a.knots.fill(false)}
   if(a.task?.type==='sea')a.heroes=[J.born(J.at(10.21,-15.41)),J.born(J.at(11.26,-15.41))]
   if(a.stage>=4){a.unfurl=true;a.bridge=1}
   a.map8=true;a.paperOpen={};a.brace=a.drop=null;a.board=[false,false];a.bonus=false
   a.gilt=a.stage===7;a.stamps=J.sealAt.map(j=>j<a.stage)
   if(a.passage&&J.sealAt.includes(a.passage.j)){a.passage.unlocked=J.sealAt.indexOf(a.passage.j);a.passage.notice=true;a.lock=.35}
  }
  if(savegame.task?.type==='sea')for(const [i,wave] of savegame.task.swells.entries()){
   if(wave.begin===undefined){
    const pos=wave.p
    Object.assign(wave,{origin:pos,begin:pos-11,rolling:0,foam:wave.hit?1:0})
   }
  }
 }
 const keys=new Set(),sticks=[[0,0],[0,0]],sounds={}
 let s=J.initial(),w,player=J.play(s,announce),begun=inspect,age=0,time=0,hint=0,zoom=1,turn=.095,clear=0,quiet=!!opt.quiet,crisp=false,lastSave=0,lastF=-2,lastWing=-2,soundOn=false,act='',taskKey='',ctx,score,mark='',t0=0,modal=false
 let loaded=false,after=null
 function save(){
  if(inspect||!begun)return
  let state=s.mode==='story'?s:archive
  if(state){savegame=JSON.parse(JSON.stringify(state));write(key,savegame)}
  write(key+'-opt',{quiet})
 }
 function allow(){
  if(soundOn){if(ctx?.state==='suspended')ctx.resume().catch(()=>{});return}
  soundOn=true
  for(let k of ['page','wing','rise','left','right','finish','tap','block'])sounds[k]=new Audio(local('audio/'+k+'.wav'))
  try{
   ctx=new(window.AudioContext||window.webkitAudioContext)()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   if(!inspect)score=createScore(ctx,local('audio/estuary.mp3'),quiet)
  }catch{}
 }
 // V7.4 纸声与敲击声已经按实播响度写进音频。移动浏览器即使不支持 volume 也使用同一混音。
 function sound(k){
  // 卡片有时还会同时结算最后一次交货或收信。翻页期间只让纸页发声。
  if(quiet||inspect||!k||(turning&&k!=='page'))return
  const stop=name=>{const a=sounds[name];if(a&&!a.paused)a.pause()}
  if(k==='page'){
   // 翻页只播一张纸的声音。停止上一页残留的敲击和路边纸景。
   for(const name of Object.keys(sounds))if(name!=='page')stop(name)
  }else if(k==='wing'){
   if(time-lastWing<.075)return
   lastWing=time;stop('rise');stop('page');stop('tap')
  }else if(k==='rise'){
   if(dialog.open||!sounds.page?.paused||time-lastF<.72||time-lastWing<.4||s.heroes.some(p=>p.h>0))return
   lastF=time
  }else if(k.startsWith('tone')){
   if(!ctx)return
   const idx=+k.at(-1),level=[.07736,.07613,.07464][idx],now=ctx.currentTime
   for(const [m,v] of [[1,.17],[2,.044],[3,.018]]){
    let osc=ctx.createOscillator(),g=ctx.createGain()
    osc.frequency.value=[392,523.25,659.25][idx]*m
    g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(v*level,now+.012);g.gain.exponentialRampToValueAtTime(.0001*level,now+.54)
    osc.connect(g);g.connect(ctx.destination);osc.start(now);osc.stop(now+.55)
   }
   return
  }else{
   if(k==='tap'&&time-lastWing<.39)return
   for(const name of ['tap','left','right','block','finish'])if(name!==k)stop(name)
  }
  const a=sounds[k]
  if(a){a.currentTime=0;a.play().catch(()=>{})}
 }
 function announce(text,k,pt){
  if(text){
   if(text.includes('新的印记'))noticed=1.81
   if(noticed<=0||text.includes('新的印记')||k==='finish'){
    set('toast',text);$('toast').style.opacity=1;age=text.includes('模式')||text.includes('印记')?3.1:2.32
   }
  }
  sound(k);if(pt)w.scatter(pt)
  if(k==='finish'&&s.stage===7)w.scatter(J.end)
 }
 let holdTimer=0
 function startHold(){
  if(s.duo||s.mode!=='story'){swap();return}
  clearTimeout(holdTimer)
  holdTimer=setTimeout(()=>{
   holdTimer=0
   if(!dialog.open&&!s.task&&!turning){player.stay();duo();hud();save()}
  },480)
 }
 function endHold(){if(holdTimer){clearTimeout(holdTimer);holdTimer=0;swap()}}
 function release(){
  clearTimeout(holdTimer);holdTimer=0
  keys.clear();sticks[0]=[0,0];sticks[1]=[0,0];camera.clear();helm.clear();joystickIds.fill(null)
  
  for(let i of [0,1])$('joy'+i).firstElementChild.style.transform='none'
 }
 let turning=false,closeMode=false,noticed=0
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 const pace=n=>inspect||reduce?1:n
 function show(html,locked=false,style=''){
  dialog.querySelector('.loupe8')?.remove();settle(dialog);modal=locked;release();player.stop()
  $('toast').style.opacity=0;age=0
  dialog.className=style;dialog.style.pointerEvents='';dialog.inert=false
  $('close').hidden=locked;content.innerHTML=html
  if(!dialog.open){
   dialog.showModal()
   if(!turning)enter(dialog.classList.contains('cover')?'scroll':dialog.classList.contains('story')?'open':'appear')
  }
  dialog.scrollTop=0;fitIntro8()
  if(!dialog.matches('.quiz,.study8,.caseFile8'))content.querySelector('.focus')?.focus({preventScroll:true})
  else dialog.focus({preventScroll:true})
 }
 function fitIntro8(){
  if(!dialog.open||!dialog.classList.contains('story')||dialog.classList.contains('cover'))return
  const pic=content.querySelector('.plate'),sec=content.querySelector('section')
  if(!pic||!sec)return
  pic.style.height=''
  if(matchMedia('(max-width:740px) and (orientation:portrait)').matches){
   let diff=sec.scrollHeight-sec.clientHeight
   if(diff>0)pic.style.height=Math.max(88,pic.offsetHeight-diff-3)+'px'
  }
 }
 function enter(name='appear'){
  if(inspect||reduce||turning)return
  dialog.getAnimations().forEach(x=>x.cancel())
  if(name==='open'){reveal(dialog,true,510);return}
  const frames={
   appear:[{opacity:0},{opacity:1}],
   scroll:[{clipPath:'inset(0 49.8% round 5px)',opacity:.6},{clipPath:'inset(0 0 round 5px)',opacity:1}],
   open:[{clipPath:'polygon(-9px -9px,-9px -9px,-9px 104%,-9px 104%)'},{clipPath:'polygon(-9px -9px,104% -9px,104% 104%,-9px 104%)'}]
  }
  dialog.animate(frames[name],{duration:name==='scroll'?1120:name==='open'?570:290,easing:'cubic-bezier(.19,.76,.34,1)'})
 }
 async function flip(go,kind='leaf'){
  if(turning)return
  settle(dialog);turning=true;release();sound('page')
  dialog.getAnimations().forEach(x=>x.cancel())
  dialog.inert=true
  try{
   if(inspect||reduce)go()
   else await transition(dialog,content,go,kind)
  }finally{
   turning=false;dialog.inert=false
   if(dialog.open)content.querySelector('.focus')?.focus({preventScroll:true})
   else if(begun)check()
  }
 }
 function openScene(pic,k,h,p,q,actions,extra='',cls=''){
  const art='<div class="plate"><img alt="'+h+'" src="'+local('plates/'+pic+'.webp')+'"></div>'
  show(art+'<section><div class="ruby">'+k+'</div><h1>'+h+'</h1><p>'+p+'</p><p class="ink">'+q+'</p>'+extra+'<div class="choices">'+actions+'</div></section>',true,'story '+cls)
 }
 function close(){
  settle(dialog);if(dialog.open)dialog.close()
  modal=false;t0=performance.now();release();field.focus({preventScroll:true})
  if(loaded){hud();check()}
  if(!dialog.open&&!inspect&&!reduce){
   field.animate([{filter:'blur(6px) brightness(.61)'},{filter:'none'}],{duration:450})
  }
 }
 function reset(state){
  for(let k in s)delete s[k]
  Object.assign(s,J.initial(state),{diff:1,northV7:true})
  if(sel)setParty(s,false)
  player=J.play(s,announce);w.idle.reset(s.heroes);lastF=lastWing=-2
  begun=true;turn=s.hall?0:.095;zoom=1;closeMode=false;age=hint=noticed=0;taskKey='~';act='~';mark='';$('toast').style.opacity=0
  w.turn(turn);w.zoom(1);w.cursor.visible=false;w.frame(s,0,true);w.render()
  duo();hud();save()
  if(inspect)window.player=player
 }
 function begin(state){reset(state);close();if(!turning)sound('page')}
 function home(){
  fresh={duo:!sel&&!!savegame?.duo}
  document.body.classList.add('reading')
  openScene(...intro[0],btn('intro','翻开序章','focus'),'','cover')
  on('intro',()=>flip(()=>page(1),'unfold'))
 }
 function levels(o){
  if(sel)return ''
  return '<div class="levels">'+btn('solo','单人',o.duo?'':'chosen')+btn('pair','双人',o.duo?'chosen':'')+'</div>'
 }
 function opts(o,redraw){
  if(sel)return
  for(const [i,k] of ['solo','pair'].entries())on(k,()=>{o.duo=!!i;redraw()})
 }
 function page(j){
  const go=j===3,resume=go&&canResume(savegame)
  let note=go?levels(fresh):''
  let actions=btn('next',go?'进入青龙镇':'下一页','focus')+btn('prev','上一页','prevAction')
  if(resume)actions+=btn('new','另开新卷','newAction')
  openScene(...intro[j],actions,note,'prologue')
  on('next',()=>flip(()=>j<3?page(j+1):tutorial(resume),go?'close':'leaf'))
  on('prev',()=>flip(()=>j===1?home():page(j-1),j===1?'refold':'back'))
  if(go)opts(fresh,()=>page(3))
  on('new',()=>{
   show('<h1>另开新卷？</h1><p>重新开始会替换主线进度和印记，挑战记录会保留。</p>'+btn('confirm','重新开始')+btn('back','返回'),true)
   on('confirm',()=>flip(()=>tutorial(false),'close'));on('back',()=>page(3))
  })
 }
 const mouse='<svg class="glyph" viewBox="0 0 24 30" aria-label="鼠标" fill="none" stroke="currentColor" stroke-width="1.65"><rect x="4" y="2" width="16" height="26" rx="8"/><path d="M4 12h16M12 2v10M10 6h4v3h-4Z"/></svg>'
 const space='<svg class="keySpace" viewBox="0 0 50 23" aria-label="空格" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="48" height="21" rx="4"/><path d="M10 9v5h30V9"/></svg>'
 const arrows=(isB=false)=>'<div class="keys">'+(isB?['↑','←','↓','→']:['W','A','S','D']).map(x=>'<kbd>'+x+'</kbd>').join('')+'</div>'
 function tutorial(resume){
  const dual=!sel&&fresh.duo,slot=(who,b)=>'<div class="hand"><h2>'+who+'</h2><div class="keyshell">'+arrows(b)+'<span>行走</span></div><div><kbd>'+(b?'/':'E')+'</kbd> 交互</div><div><kbd>'+(b?'右 Shift':space+' 空格')+'</kbd> 跳跃</div>'+(!dual?'<div><kbd>Q</kbd> 换角</div>':'')+'</div>'
  if(sel)show(touchGuide()+btn('startWalk','启程','focus'),true,'guide finger')
  else show('<div class="ruby">行前一页　·　'+(dual?'双人同屏':'单人同行')+'</div><h1>双鹦游古港</h1><div class="hands">'+slot(dual?'阿青':'领路的鹦鹉',false)+(dual?slot('阿绶',true):'')+'</div><div class="mousebar">'+mouse+'<span>拖动转镜　滚动缩放</span></div>'+btn('startWalk','启程','focus'),true,dual?'guide':'guide one')
  on('startWalk',()=>flip(()=>{
   let state=resume?JSON.parse(JSON.stringify(savegame)):J.initial()
   setParty(state,dual);document.body.classList.remove('reading');begin(state)
  },'close'))
 }
 function turnPage(){
  if(s.passage.unlocked!=null&&!s.passage.seen){popup8(s.passage.unlocked,null);return}
  const j=s.passage.j,x=parts[j]
  let note='任务完成　·　第'+J.numbers[j]+'页　'+J.tokens[j]
  let text=sel?(touchCards[j]||x[3]):x[3]
  if(s.duo&&[0,3].includes(j))text=[duoNotes[1],'','',duoNotes[4]][j]
  openScene(x[0],note,x[1],x[2],text,btn('go','下一页','focus'),'','passed')
  on('go',()=>flip(()=>{if(j===6){epilogue();return}s.passage=null;hint=3.8;save();close()},j===6?'leaf':'close'))
 }
 function epilogue(){
  openScene('mirror','尾声　｜　上海青浦','水面静下来以后','井底的三面唐镜为何入井，至今仍是谜。航簿里的三封来信，是我们为相似的器物编织的故事。阿青与阿绶，把最后一页留给了你。','七章已成，赠你一袭金箔花影。双鹦已戴上金箔，可在行囊中随时收起。',btn('games','解锁五种挑战','focus')+btn('walk','回到古港','bare'))
  function done(){s.passage=null;s.bonus=false;save()}
  on('games',()=>flip(()=>{done();arcade()},'reward'));on('walk',()=>flip(()=>{done();close();announce('七章通关 · 金箔已入行囊，点「再战」挑战新玩法。','right')},'close'))
 }
 function decision(){
  const a=s.decision
  if(a.arcade){s.decision=null;arcade();return}
  if(a.wear!=null){
   show('<div class="ruby">印轮暂歇　·　'+letters[a.wear][0]+'</div><h1>釉面磨损了</h1><p>转动次数超过 '+a.limit+' 步，瓷器的纹饰有些磨损。回到原来的位置，先看清外圈如何带动内圈。</p>'+btn('retryRing','重新转印','focus')+btn('leave','回到水驿'),true,'guide')
   on('retryRing',()=>flip(()=>{s.decision=null;J.sealStart(s,a.wear,a.origin);save();close()},'close'))
   on('leave',()=>{s.decision=null;save();close()});return
  }
  if(a.mail!=null){
   let [tag,h,p,q,choices,answer,why,id,img]=letters[a.mail]
   openScene(img,tag,h,p,q,choices.map((t,i)=>btn('vote'+i,t,'bare')).join(''),'<div class="answer" aria-live="polite"></div>','quiz')
   function prove(){
    a.proved=true
    for(let i of [0,1]){$('vote'+i).disabled=true;$('vote'+i).classList.toggle('correct',i===answer)}
    let z=content.querySelector('.answer');z.className='answer correctText';z.textContent='答对了 · 收到一封来信'
    sound('right');save()
    setTimeout(()=>{
     if(s.decision!==a)return
     flip(()=>{
      const sec=content.querySelector('section'),panel=content.querySelector('.plate'),key=mailPics[a.mail]
      panel.classList.add('realPlate');panel.innerHTML=picture(key)
      sec.classList.add('answerSheet');sec.scrollTop=0
      sec.innerHTML='<div class="ruby">'+tag+'　·　已收信 '+(J.sum(s.letters)+1)+'/3</div><h1>'+mailTitles[a.mail]+'</h1><p>'+mailText[a.mail]+'</p>'+credit8(mailSources[a.mail])+'<div class="choices">'+btn('ok','收入航簿','focus')+'</div>'
      photos();fitIntro8()
      on('ok',()=>flip(()=>{J.fileMail(s,announce);save();close()},'close'))
     })
    },pace(930))
   }
   if(a.proved){prove();return}
   for(let i of [0,1])on('vote'+i,()=>{
    if(i===answer)prove()
    else{let z=content.querySelector('.answer');z.textContent='再想一想，信中哪些事有实物作证？';sound('block');z.animate([{transform:'translateX(-5px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:300})}
   })
   return
  }
  let k=a.order,u=J.orders[k]
  if(k===2){
   openScene('wharf','港市　·　交货 3/3','渡口收到了莲瓣碗','“'+u.quote+'”','船家接过碗，取来一束稻草。',btn('ok','交给船家','focus'))
   on('ok',()=>flip(()=>{J.deliverLast(s,announce);save();close()},'close'));return
  }
  openScene(k?'inn':'tea','港市　·　交货 '+(k+1)+'/3',u.to+'收到了'+u.item,'“'+u.quote+'”','下一单　'+J.orders[k+1].hint,btn('ok','再去瓷坊','focus'))
  on('ok',()=>flip(()=>{s.decision=null;save();close()},'close'))
 }
 function rest(){
  let d=s.task,bad=d.paused==='retry',v=routes[Math.min(2,d.zone)],arc=s.mode!=='story'
  let controls=sel?'松手恢复平航。':s.duo?'阿青用 A、D 掌舵，阿绶用上下键调速。':'仅用键盘航行。'
  if(d.paused==='brief'){
   openScene('open','启航之前　·　'+(s.mode==='sail'?'百舸争流':'三段水程'),'看准两面红旗',sel?'船会自动向前。长按左侧的左右箭头转舵，右侧上箭头加速、下箭头减速。两手可以同时操控。对准两面红旗间的金线，避开暗礁和巨浪。':'船会自动向前，左右键掌舵，上下键调速，穿过红旗之间的金线吧！先放慢船速，瞄准门心，注意避让，保护船上的货物！',
     controls+'每段六门至少过五门。碰到两侧浮标线会搁浅。',btn('ok','我来掌舵','focus')+(arc?btn('games','离开挑战'):btn('back','先留在岸上')))
   on('ok',()=>flip(()=>{d.paused='';w.frame(s,0);w.render();save();close()},'close'))
   on('back',()=>{s.task=null;s.board.fill(false);w.frame(s,0,true);w.render();save();close()});on('games',quit);return
  }
  let stats='穿门 '+d.good+' / '+d.total+'　·　触礁 '+d.faults+' 次'
  let why=d.reason==='船只搁浅'?'船撞上边界搁了浅，瓷器在颠簸中受损。让船身留在两列浮标之间。':d.reason==='错过两道金线'?'已漏过两道金线，无法达到本段五道门的要求。下次提前收帆，放慢速度。':'这一段两次触礁，货物损坏了。观察礁石，提前减速转舵。'
  openScene(bad?'broken':v[0],stats,bad?d.reason:v[1],bad?why:v[2],bad?arc?'这次航行到此结束。':'重新装货，从第一段内河出发。':d.zone===0?'下一程有微风与暗礁，留意水面上的风痕。':'下一程有急风和巨浪。看准浪边，提早转舵。',btn('ok',bad?arc?'查看成绩':'重新出发':'扬帆','focus')+(arc?btn('games','离开挑战'):bad?btn('back','回码头'):''))
  on('ok',()=>flip(()=>{J.nextReach(s);save();close()},'close'));on('games',quit)
  on('back',()=>{s.task=null;s.board.fill(false);w.frame(s,0,true);w.render();save();close()})
 }
 function check(){
  if(dialog.open||s.lock>0||!begun||turning)return
  if(s.result){result();return}
  if(s.decision)decision()
  else if(s.passage)turnPage()
  else if(s.task?.paused)rest()
  else return
  save()
 }
 let lineup={duo:false}
 function rec(m,state=s){return m+'-'+(m==='daily'?state.stampDay||dateKey():'v5')+'-'+(state.duo?2:1)}
 function compete(m){
  if(s.mode==='story'){
   if(!J.full(s))return
   archive=JSON.parse(JSON.stringify(s))
  }
  let day=dateKey(),n=J.startChallenge(m,1,!sel&&lineup.duo,m==='daily'?day:undefined)
  if(m==='daily')n.stampDay=day
  // 同一卷中的再战也沿用主线已经立起的纸景。
  if(archive)n.paperOpen=archive.paperOpen
  if(n.task?.type==='sea')n.task.paused='brief'
  reset(n);close();if(!turning)sound('page')
 }
 function arcade(keep=false){
  if(s.mode!=='story'){quit();return}
  if(!J.full(s)){announce('完成归镜，即可开启五种挑战','tap');return}
  if(!keep)lineup.duo=!sel&&s.duo
  show('<h1>潮来再会</h1>'+levels(lineup)+'<div class="trials">'+Object.entries(instructions).map(([k,t])=>'<button id="'+k+'"><span>'+J.modes[k]+'</span><strong>最佳 '+(records[rec(k,lineup)]||0)+'</strong><small>'+t+'</small></button>').join('')+'</div>'+btn('walk','回到古港'),true,'wide')
  for(let m in trials)on(m,()=>flip(()=>compete(m),'close'))
  opts(lineup,()=>arcade(true))
  on('walk',()=>flip(()=>{duo();hud();close()},'close'))
 }
 function quit(){
  let state=archive;archive=null
  if(state)reset(state)
  arcade(true)
 }
 function result(){
  let r=s.result,m=s.mode,id=rec(m),n=records[id]||0
  if(n<r.score){records[id]=r.score;if(!inspect)write(key+'-records',records)}
  openScene(m==='rain'?'talk':m==='drum'?'echo':m==='express'?'return':'open',J.modes[m]+(sel?'':'　·　'+(s.duo?'双人':'单人')),r.score+' 分'+(n<r.score?' · 新纪录':''),r.why,'最佳 '+(records[id]||0)+' 分　·　最高连击 '+r.peak,btn('repeat','再来一局','focus')+btn('games','其他挑战')+btn('walk','回古港'))
  on('repeat',()=>compete(m));on('games',quit);on('walk',()=>{let state=archive;archive=null;begin(state)})
 }
 const inkBtn=(id,t,active=0)=>btn(id,t,active?'bound':'unbound')
 const caption=(a,b)=>'<div class="cap"><span>'+a+'</span><span>'+b+'</span></div>'
 const credit8=refs=>'<div class="ref8"><strong>资料来源</strong>'+refs.map(k=>'<div>'+sources[k]+'</div>').join('')+'</div>'
 const original=key=>local('archive/'+key+'.webp')
 const ref8=i=>credit8(entries[i].refs)
 const picture=key=>'<figure class="real8"><div class="mount81" tabindex="0" role="button" aria-label="放大'+captions[key]+'" data-photo="'+key+'">'+plate81(key,original(key))+'</div><figcaption>'+captions[key]+'</figcaption></figure>'
 function photos(){
  content.querySelectorAll('[data-photo]').forEach(image=>{
   const open=()=>{
    if(dialog.querySelector('.loupe8'))return
    const l=document.createElement('button')
    l.className='loupe8';l.setAttribute('aria-label','收起大图')
    const key=image.dataset.photo
    l.innerHTML='<span class="large81">'+plate81(key,original(key))+'</span><span>'+captions[key]+'　·　收起</span>'
    l.onclick=()=>{l.remove();image.focus({preventScroll:true})}
    dialog.append(l);l.focus({preventScroll:true})
   }
   image.onclick=open
   image.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
  })
 }
 function popup8(i,back){
  const e=entries[i],p=!back?s.passage:null
  const figs='<div class="photos8 count'+e.pics.length+'">'+e.pics.map(picture).join('')+'</div>'
  show('<div class="writing"><section class="lines8"><div class="eyebrow"><b>'+J.numbers[i]+'</b>'+J.book[i][0]+'</div><p>'+e.lines[0]+'</p>'+figs+'<p>'+e.lines[1]+'</p>'+ref8(i)+'<div class="tail8">'+btn('continue8',back?'返回小录':'收起')+'</div></section></div>',true,'leaf8 study8')
  photos()
  on('continue8',()=>{
   if(back){back();return}
   if(p&&p===s.passage)flip(()=>{p.seen=true;save();turnPage()},'tuck')
  })
 }


 function book(which=-1){
  let n=J.sum(s.stamps)
  show('<div class="writing"><h1>青龙小录</h1><p class="lead8">完成对应章节即可获得印记，解锁图录并查看里面的故事吧~</p>'+
  J.book.map(([t],i)=>{
   const chapter=J.stages[J.sealAt[i]]
   const head='<b>'+J.numbers[i]+'</b><span>'+t+'</span>'
   return !s.stamps[i]?'<div class="locked8">'+head+'<em>完成「'+chapter+'」解锁</em></div>':
   '<details class="bound8" '+(which===i?'open':'')+'><summary>'+head+'<em>'+chapter+'</em></summary><div class="short8"><p>'+entries[i].lines.join('</p><p>')+'</p>'+ref8(i)+inkBtn('expand'+i,'看实物',1)+'</div></details>'
  }).join('')+'</div>',false,'leaf8 shelf8')
  J.book.forEach((_,i)=>on('expand'+i,()=>popup8(i,()=>book(i))))
  for(let det of content.querySelectorAll('details'))det.addEventListener('toggle',()=>{
   if(det.open)for(let other of content.querySelectorAll('details'))if(other!==det)other.open=false
  })
  content.addEventListener('toggle',()=>{if(dialog.classList.contains('shelf8')&&!content.querySelector('details[open]'))dialog.scrollTop=0},{capture:true,once:true})
  if(which>=0)requestAnimationFrame(()=>content.querySelector('details[open]')?.scrollIntoView({block:'nearest'}))
 }
 // 直接读取纸鹦鹉的朝向。此时已经完成移动转身、跟随以及待机动作。
 const headings82=()=>w.birds.map(({bird})=>bird.rotation.y)
 function atlas8(){
  const hall=!!s.hall,headings=headings82()
  show('<div class="folio8"><canvas width="1520" height="1440" id="full8" aria-label="'+(hall?'北寺藏阁展柜分布':'游镇图')+'"></canvas>'+
   '<div class="key8"><span>阿青</span><span>阿绶</span></div></div>',false,'wideMap')
  drawAtlas($('full8'),s,false,headings)
 }
 function exhibit(j,k=0){
  const pages=galleries[j]
  const tabs=pages.map((g,i)=>inkBtn('part8'+i,g.name,k===i)).join('')
  // 同一格叠放，保留各页的自然排版高度。未选中的页不响应点击、读屏或键盘聚焦。
  const stack=render=>'<div class="stack82">'+pages.map((g,i)=>
   '<div class="sheet82"'+(i===k?'':' aria-hidden="true" inert')+'>'+render(g)+'</div>').join('')+'</div>'
  show('<div class="writing">'+caption('北寺藏阁　·　'+J.galleryNames[j],'第'+J.numbers[j]+'阁　/　五')+
   '<div class="tabrow">'+tabs+'</div><div class="pair8">'+stack(g=>picture(g.pic))+
   '<section class="lines8">'+stack(g=>'<p>'+g.msg+'</p>'+credit8(g.refs))+
   '<div class="tail8">'+btn('done8','继续参观')+'</div></section></div></div>',true,'leaf8 caseFile8')
  const stacks=[...content.querySelectorAll('.stack82')]
  function choose(i){
   pages.forEach((g,n)=>{
    const active=n===i,tab=$('part8'+n)
    tab.className=active?'bound':'unbound'
    tab.setAttribute('aria-pressed',String(active))
    for(const stack of stacks){
     const sheet=stack.children[n]
     sheet.toggleAttribute('inert',!active)
     if(active)sheet.removeAttribute('aria-hidden')
     else sheet.setAttribute('aria-hidden','true')
    }
   })
  }
  choose(k)
  photos()
  pages.forEach((_,i)=>on('part8'+i,()=>choose(i)))
  on('done8',close)
 }
 function help(){
  if(!s.duo&&s.mode==='story'&&!s.task&&[0,2,3,6].includes(s.stage)){
   return (sel?touchClues:clues)[s.stage]+(sel?' 点左下角名字换角，长按可让当前伙伴留守或解除留守。':' 轻按 Q 换角，长按 Q 可让当前伙伴留守或解除留守。')
  }
  if(sel){
   if(s.mode!=='story')return instructions[s.mode]
   if(s.task?.type==='light')return '金珠进入朱框时轻点「接光」。连续成功五次才能合镜。点偏会清零，从第一次重来。可以等金珠下次经过。'
   if(s.stage===7&&J.full(s))return '七章已完成，金箔可在行囊里收起。点「再战」挑选挑战，或到塔下点朱签。'
   return touchClues[s.stage]
  }
  if(s.task?.type==='light')return (s.duo?'金珠进入朱框时，阿青按空格，阿绶按右 Shift，按提示轮流接光。':'金珠进入朱框时按空格接光。')+'连续成功五次才能合镜。'+(s.duo?'按错顺序或时机不对都要从阿青重新开始。':'失误会清零，从第一次重来。')+'可以等金珠下次经过。'
  let text=s.mode==='story'?clues[s.stage]:trials[s.mode]
  if(s.duo){
   if(s.stage===3||s.stage===0&&s.mode==='story')text=duoNotes[s.stage]
   else text+=' '+(s.mode==='express'?'靠近同伴可接信，靠近货车可挡车。':duoNotes[s.stage]||'')
  }else if(s.task?.type==='seal')text+=' 用 1、2、3 选轮，左右键转动。绿色菱形表示已对齐。'
  if(s.stage===7&&J.full(s)&&s.mode==='story')text='七章已完成，金箔可在行囊里收起。到塔下或点击「再战」就可以开始挑战。'
  return text
 }
 function bag(){
  if(s.hall){
   show('<h1>北寺藏阁</h1><p>西边看古港与双鹦镜，东边看海路与瓷器，中间的展柜收藏塔藏。走到南门回镇，接着原来的旅程。</p><div class="bottom">'+btn('sound',quiet?'开声音':'静音')+btn('leaveHall','回到古港')+'</div>',false,'pack')
   on('sound',()=>{quiet=!quiet;score?.mute(quiet);if(quiet)for(const a of Object.values(sounds))a.pause();bag();save()})
   on('leaveHall',()=>{J.exitHall(s);changeRoom();save();close()});return
  }
  let story=s.mode==='story'
  let progress='<h2>本卷进度</h2><ol class="stages">'+J.tokens.map((t,j)=>'<li title="'+t+'" class="'+(s.token>j?'done':j===s.stage?'now':'')+'"><i>'+J.numbers[j]+'</i><span>'+J.stages[j]+'</span></li>').join('')+'</ol>'
  let bottom=btn('sound',quiet?'开声音':'静音')+(story?btn('home','回卷首')+(s.task?btn('leave','退出小关'):''):btn('games','结束挑战'))
  let view=!s.task?btn('near',closeMode?'远观':'近看')+btn('center','视角归正'):''

  show('<h1>'+(story?'随身行囊':'挑战暂停')+'</h1><h2>'+(story?J.stages[s.stage]:J.modes[s.mode])+'怎么过</h2><p>'+help()+'</p>'+(story?progress+(sel?'':'<div class="modeLine">同行方式　'+levels(s)+'</div>'):'')+'<div class="views">'+view+(story&&J.full(s)?btn('gilt',s.gilt?'收起金箔':'戴上金箔'):'')+'</div><div class="bottom">'+bottom+'</div>',false,'pack')

  on('gilt',()=>{s.gilt=!s.gilt;save();bag()})
  on('sound',()=>{quiet=!quiet;score?.mute(quiet);if(quiet)for(const a of Object.values(sounds))a.pause();bag();save()})
  on('near',()=>{closeMode=!closeMode;zoom=closeMode?.68:1;w.zoom(zoom);close();announce(closeMode?'当前为近看模式':'当前为远观模式','tap')})
  on('center',()=>{turn=.095;w.turn(turn);close()})
  on('home',()=>{save();home()});on('games',quit)
  on('leave',()=>{s.task=null;s.board=[false,false];w.frame(s,0,true);w.render();save();hud();close()})
  if(story&&!sel)for(const [n,k] of ['solo','pair'].entries())on(k,()=>{
   if(s.duo===!!n)return
   setParty(s,!!n);player.stop();duo();save();hud();bag()
  })
 }
 function setParty(t,dual){
  if(sel)dual=false
  if(t.duo===dual)return
  t.held=-1;t.duo=dual;t.brace=null;t.active=!dual&&t.cargo===1?1:0;t.board=[false,false]
  if(t.task?.type==='drum')J.drum(t)
  if(t.task?.type==='seal')J.sealStart(t,t.task.j,t.task.origin)
  if(t.stage===3&&t.unfurl){
   if(t.duo&&!J.guarding(t)){
    let [lead,partner]=t.heroes
    Object.assign(partner,J.born(lead.x>0?J.north:J.pads[1]))
   }
  }
  taskKey='~'
 }
 function duo(){
  document.body.classList.toggle('duo',s.duo)
  $('joy0').querySelector('span').textContent=s.duo||!s.active?'青':'绶'
  $('joy0').firstElementChild.style.background=s.duo||!s.active?'':'#9d2e23d6'
  $('jump').classList.toggle('cinnabar',!s.duo&&s.active===1)
  if(sel)$('switch').setAttribute('aria-label','当前'+J.names[s.active]+'，点按切换为'+J.names[1-s.active])
  $('switch').classList.toggle('cinnabar',!s.duo&&s.active===1)
  set('switch',J.names[s.active])
 }
 function swap(){if(!s.duo){player.swap();duo();hud()}}
 let travelView=[.095,1]
 function changeRoom(){
  release();player.stop();hint=0;duo()
  if(s.hall){travelView=[turn,zoom];turn=0;zoom=1}else [turn,zoom]=travelView
  w.turn(turn);w.zoom(zoom);w.idle.reset(s.heroes);w.cursor.visible=false
  w.frame(s,.01,true);w.render()
  if(!reduce&&!inspect)field.animate([{opacity:.35},{opacity:1}],{duration:380})
 }
 function interact(i){
  let hall=!!s.hall,a=s.active
  player.interact(i)
  if(a!=s.active){duo();release()}
  if(hall!==!!s.hall)changeRoom()
  if(s.exhibit>=0){const j=s.exhibit;s.exhibit=-1;exhibit(j)}
  hud();check();save()
 }
 function tone(k,who=0){player.tone(k,who);hud();check()}
 function dial(k,n,who=0){player.dial(k,n,who);hud()}
 function jump(i){
  const catching=s.task?.type==='light'&&s.task.cool<=0
  player.jump(i);hud();check()
  if(catching)save()
 }
 function panel(){
  const d=s.task,letter=d?.opening>0
  const type=letter?'envelope':d?.type||'',id=type+(d?.j??'')+s.mode+s.duo
  const mount=id!==taskKey
  if(mount){
   taskKey=id;release()
   let box=$('task');box.innerHTML='';document.body.dataset.task=type
   if(type==='envelope'){
    if(!turning)sound('page')
    box.innerHTML='<div class="env"><div class="paperMail">'+letters[d.j][0]+'</div><div class="pouch"></div><div class="flap"></div><b>印</b></div>'
   }
   if(type==='drum'){
    box.innerHTML='<div class="mini drum"><div id="rhythm"></div><div class="sounds">'+J.syllables.map((t,i)=>'<button id="tone'+i+'">'+t+(sel?'':'<small>'+(i+1)+(s.duo?' / '+'JKL'[i]:'')+'</small>')+'</button>').join('')+'</div><div class="beads"></div>'+(s.mode==='story'?btn('replay','再听一遍'):'')+'</div>'
    for(let i of [0,1,2])on('tone'+i,()=>tone(i,s.duo?J.toneOwner(d):0))
    on('replay',()=>{J.repeat(s);hud()})
   }
   if(type==='seal'){
    let choose=s.duo?'<div class="pairRings">'+['外','中','内'].map((t,i)=>'<div><b>'+J.names[+(i===1)]+' · '+t+'轮</b>'+btn('cc'+i,'左转')+btn('cw'+i,'右转')+'</div>').join('')+'</div><small>阿青 W/S 选轮 · A/D 转<br>阿绶 ← → 转中轮</small>':'<div class="wheel">'+['外','中','内'].map((t,i)=>btn('ring'+i,t)).join('')+'</div>'+btn('left','左转')+btn('right','右转')
    box.innerHTML='<div class="mini rings"><canvas id="impression" width="600" height="600" aria-label="三重转印，点按旋转"></canvas><div><div id="teeth"></div>'+choose+'</div></div>'
    if(s.duo&&d.selected===1)d.selected=0
    for(let i of [0,1,2]){
     on('ring'+i,()=>{d.selected=i;hud()})
     on('cc'+i,()=>dial(i,-1,+(i===1)));on('cw'+i,()=>dial(i,1,+(i===1)))
    }
    on('left',()=>dial(d.selected,-1));on('right',()=>dial(d.selected,1))
    on('impression',e=>{let b=e.currentTarget.getBoundingClientRect(),r=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)*600/b.width,k=r>182?0:r>101?1:2;if(r<268)dial(k,1,+(k===1))})
   }
   if(type==='light'){
    box.innerHTML='<div class="mini beam"><div id="lightChain" aria-hidden="true">'+'<i></i>'.repeat(J.lightGoal)+'</div><div id="catcher"></div><div id="lightRule" role="status"></div><div class="bar"><i></i><b></b></div>'+btn('take','接光')+'</div>'
    on('take',()=>jump(s.duo?d.n%2:s.active))
   }
  }
  if(type==='drum'){
   const listening=d.status==='listen',assist=s.mode==='story'&&d.mistakes>=2
   set('rhythm',listening?'静听 · 记住闪光顺序':(s.duo?J.names[J.toneOwner(d)]+(J.toneOwner(d)?' · J K L':' · 1 2 3'):'轮到你了')+'　'+d.pos+' / '+d.seq.length)
   for(let i of [0,1,2]){
    let b=$('tone'+i);b.classList.toggle('lit',d.lit===i&&d.flash>0);b.classList.toggle('assist',!listening&&assist&&d.seq[d.pos]===i)
    b.disabled=listening
   }
   if($('replay'))$('replay').disabled=listening
   let dots=document.querySelector('.beads'),str=d.seq.map((k,j)=>listening?j<=d.show?'◆':'◇':j<d.pos?J.syllables[k]:'◇').join(' ')
   if(dots.textContent!==str)dots.textContent=str
  }
  if(type==='seal'){
   drawSeal($('impression'),d)
   if(!s.duo)for(let i=0;i<3;i++)$('ring'+i).classList.toggle('chosen',i===d.selected)
   else for(let i=0;i<3;i++)$('cc'+i).parentNode.classList.toggle('picked',i===d.selected)
   set('teeth',d.failed?'印轮磨损':d.solved?'印纹接合':'步数 '+d.moves+' / '+d.limit+'　·　最少 '+d.min+' 步')
  }
  if(type==='light'){
   let a=J.windowSize(s),z=document.querySelector('.bar')
   z.firstChild.style.left=(d.target-a)*100+'%';z.firstChild.style.width=a*200+'%'
   z.lastChild.style.left=J.shine(d)*100+'%'
   set('catcher',s.duo?'金珠入框时，'+J.names[d.n%2]+(d.n%2?'按右 Shift':'按空格'):'金珠进入朱框时接光')
   const lights=$('lightChain')
   if(lights.dataset.count!==String(d.n)){
    lights.dataset.count=d.n
    for(let j=0;j<lights.children.length;j++)lights.children[j].classList.toggle('lit',j<d.n)
   }
   set('lightRule',d.notice||'连续成功 5 次，失误从第 1 次重来')
   $('lightRule').classList.toggle('retry',!!d.notice)
   $('take').disabled=d.cool>0;set('take',s.duo?J.names[d.n%2]+'接光':sel?'接光':'空格 · 接光')
  }
 }


 // 在文案、可见控件或窗口改变时重新计算，上一阶段的避让高度不沿用。
 let lastLayout81='',infoFloor81=0
 function arrange81(sea,mission,detail,count){
  const pill=$('mission'),sub=$('detail'),map=$('atlas8'),nav=document.querySelector('header nav')
  const signature=[innerWidth,innerHeight,document.body.dataset.task,mission,detail,count,map.hidden,$('trial').hidden,$('notes').hidden].join('|')
  if(lastLayout81===signature)return
  lastLayout81=signature
  pill.style.top='';sub.style.top='';infoFloor81=0
  if(sea)return
  const blockers=[map,nav].filter(el=>!el.hidden).map(el=>el.getBoundingClientRect()).filter(b=>b.width>0)
  function settleTop(box,base){
   let y=base
   for(const b of blockers){
    if(box.right>b.left-7&&box.left<b.right+7&&y<b.bottom+7&&y+box.height>b.top-7)y=Math.ceil(b.bottom)+7
   }
   return y
  }
  const pb=pill.getBoundingClientRect(),db=sub.getBoundingClientRect()
  const y=settleTop(pb,pb.top),floor=Math.ceil(y+pb.height)
  if(y>pb.top)pill.style.top=y+'px'
  infoFloor81=floor
  if(db.height){
   const sy=settleTop(db,floor+(innerHeight<511?3:6))
   sub.style.top=sy+'px'
   infoFloor81=Math.ceil(sy+db.height)
  }
 }
 function hud(){
  panel();score?.listen(s.task?.type==='drum')
  let n=s.stage,d=s.task,sea=d?.type==='sea',story=s.mode==='story',hero=J.names[s.active],count=J.sum(s.stamps)
  let mission=[
   '衔回花枝　'+J.sum(s.flowers)+' / 6',
   '到石井旁听回声',
   s.cargo>=0?J.names[s.cargo]+'送往'+J.orders[s.order]?.to+'　'+(s.hits?'货匣松动':'护送中'):'辨瓷取货　'+(s.order+1)+' / 3',
   !s.unfurl?s.duo?'阿青踩青印，阿绶踩朱印':hero+'去踩'+(s.active?'朱':'青')+'色绶结':s.bridge<1?'绶带在拉起纸桥':J.sum(s.knots)<3?'跃取帆结　'+J.sum(s.knots)+' / 3':'沿拱桥走到东岸',
   '到青龙埠登船',
   '水驿接笺　'+J.sum(s.letters)+' / 3',
   J.sum(s.halves)<2?s.duo?'双鹦各自跃取半镜':s.halves[s.active]?'换'+J.names[1-s.active]+'寻找另一半':hero+'跃取'+(s.active?'朱':'青')+'色半镜':'双鹦到塔前圆印上合镜',
   '七章已成　可再战'
  ][n]
  let detail=['走近花影，跃起衔花','走近后按互动印签',s.cargo<0?J.orders[s.order]?.hint:'让开货车或跳跃避让',s.unfurl?'跳起避开迎面白浪':'双鹦各守一端',sel?'东岸北端栈桥 · 点朱签启航':'东岸北端栈桥 · 左右掌舵，上下调帆','埠头东南水驿 · 靠近信封接笺','在半镜下方起跳，双鹦缺一不可',''][n]
  if(sel&&!d&&story){
   if(n===0)detail='靠近花影，点「跃」衔花'
   if(n===1)detail='靠近井沿，点「听井」'
   if(n===3)detail=s.unfurl?'点「跃」避浪，衔回帆结':'站定后自动换角'
   if(n===5)detail='埠头东南水驿 · 点朱签接笺'
   if(n===6)detail='左下角换角，点「跃」衔镜'
  }
  if(s.duo&&!d&&n===0&&story){
   mission='阿青 '+s.flowers.filter((v,j)=>v&&!J.owner(j)).length+'/3　阿绶 '+s.flowers.filter((v,j)=>v&&J.owner(j)).length+'/3'
   detail='阿青衔青花，阿绶衔朱花'
  }
  if(s.duo&&n===3&&s.unfurl){
   let north=s.heroes.some(J.onNorth),south=s.heroes.some(J.onSouth)
   detail=!north&&!south?'桥在收起！请留一人守印':north?'东印已稳，西岸同伴过桥':'留一人守西印，过桥后踩住东印'
   if(!north&&!south){mission='西印认颜色，东印皆可守';detail='阿青踩青印，阿绶踩朱印'}
   else if(J.sum(s.knots)===3)mission='两只鹦鹉都到东岸'
  }
  if(s.duo&&n===2&&s.cargo>=0)detail=J.names[1-s.cargo]+'靠近货车，按 '+(s.cargo?'E':'/')+' 挡车'
  if(s.brace)detail=J.names[s.brace.i]+'正在抵车，侧移或起跳松开'
  if(s.duo&&!d&&n===4){mission=s.board.some(Boolean)?'等待'+J.names[s.board[0]?1:0]+'登船':'双鹦同到青龙埠';detail='阿青按 E　阿绶按 /　分别确认启航'}
  if(s.duo&&!d&&J.dist(...s.heroes)>11.4&&n!==3)detail='相隔太远了，向伙伴靠近'
  if(s.passage&&!s.passage.notice&&s.passage.unlocked!=null&&s.lock>0){mission='新印入录　·　'+J.book[s.passage.unlocked][0];detail=''}
  else if(s.passage){mission='任务完成　·　'+J.stages[s.passage.j];detail=J.tokens[s.passage.j]+'入卷'}
  if(s.mode==='rain'&&s.duo)detail='阿青衔青花，阿绶衔朱花'
  if(s.mode==='express'){
   let at=J.placeNames[s.cargo<0?s.from:s.destination]
   mission=Math.ceil(Math.max(0,s.remain))+' 秒　'+(s.cargo<0?at+'取信':J.names[s.cargo]+'送往'+at)
   detail='送达 '+s.picked+' 封　'+s.score+' 分　跳车避浪'
  }
  if(s.mode==='rain'){mission=Math.ceil(Math.max(0,s.remain))+' 秒　'+s.score+' 分　'+s.chain+' 连';detail=s.duo?'阿青衔青花，阿绶衔朱花':'追逐高低花枝，五秒内连取'}
  if(n===6&&J.sum(s.halves)===2)detail='让两只鹦鹉都站到圆印旁'
  if(!d&&story&&!s.passage){
   if(n===0){
    const any=s.flowers.slice(0,3).every(Boolean),press=s.press>=3
    mission='衔回花枝　'+J.sum(s.flowers)+' / 6'
    detail=press?'阿绶已压枝，阿青跃起衔花':any?'阿绶站上朱印压枝，阿青跃起衔花':s.duo?'低枝分色衔花，高枝由阿绶压低':'低花跃取，高花先换阿绶压枝'
   }else if(n===2){
    if(s.cargo<0)mission='阿青辨器　'+(s.order+1)+' / 3'
    if(s.brace)detail='阿绶抵住货车，趁现在通过'
    else if(s.active===1)detail='靠近车头挡车，或换阿青取货'
    else if(s.cargo>=0)detail='起跳避车，或让阿绶挡车'
   }else if(n===3){
    if(!s.unfurl)detail='按颜色站上西岸双印'
    else if(!J.guarding(s)){mission='请留一位守印';detail='西岸按颜色，东岸两人都能踩'}
    else if(J.sum(s.knots)<3)detail='一只守印，一只跃起取结避浪'
    else if(!s.heroes.some(J.onNorth)){mission='踩住东印';detail='让西岸伙伴过桥'}
    else{mission='接应伙伴过桥';detail='东岸守印，西岸过桥，小心白浪'}
   }else if(n===6){
    if(J.shineReady(s)){mission='两束光已相合';detail='合镜后连续接光五次'}
    else if(s.duo||s.halves[s.active]){
     mission='半镜 '+J.sum(s.halves)+'/2　对准 '+[0,1].filter(i=>J.aimGood(s,i)&&J.lineUp(s,i)).length+'/2'
     detail=J.sum(s.halves)<2?'分别跃取半镜，到同色镜座转镜':'在同色镜座转镜，光束指向中央'
     if(!s.duo&&J.lineUp(s,s.active)&&s.halves[s.active]&&!J.aimGood(s,s.active))detail=hero+'转镜，让光束对准中间的圆印'
     if(!s.duo&&J.aimGood(s,s.active)&&J.lineUp(s,s.active))detail='换'+J.names[1-s.active]+'去另一侧接应'
    }
   }
   if(s.hall){mission='北寺藏阁　'+J.sum(s.viewed)+' / 5';detail='靠近展柜观展，南门回镇'}
   else if(!s.visited&&J.dist(s.heroes[s.active],J.northDoor)<5.4)detail='北寺藏阁开放，走到山门前入馆'
  }

  if(d?.type==='drum'){mission=story?'听井　第 '+(d.round+1)+' / 3 句':'第 '+(d.round+1)+' 句　余 '+d.lives+' 次　'+s.score+' 分';detail=s.duo?'交替接拍 · 阿青 1 2 3　阿绶 J K L':'看灯听音 · 按顺序点灯复奏'}
  if(d?.type==='seal'){mission=letters[d.j][0]+'　·　转印';detail=['点环转动，三枚菱形朝上','外轮带动中轮，三枚菱形朝上','从外向内解连环，三枚菱形朝上'][d.j]}
  if(d?.type==='light'){mission='合镜接光　连中 '+d.n+' / '+J.lightGoal;detail=''}
  if(sea){
   mission=(s.mode==='sail'?'第 '+(d.zone+1)+' 段':J.zones[d.zone])+'　穿门 '+d.good+'/6　触礁 '+d.faults+'/2'
   detail=''
  }
  set('mission',mission);set('detail',detail||'');set('cnt',count+'/5')
  $('atlas8').hidden=!!d||!!s.passage
  if(!$('atlas8').hidden)drawAtlas($('mini8'),s,true,headings82())
  $('trial').hidden=!!s.hall||!!d||!story||!J.full(s)||!!s.passage||!!s.bonus
  $('notes').hidden=!story||!!d||!!s.passage
  arrange81(sea,mission,detail,count)
  const style=sea?'sea'+s.duo:'land'+s.duo
  const controls=$('controls')
  if(!sel&&controls.dataset.type!==style){
   controls.dataset.type=style
   controls.innerHTML=sea?(s.duo?'阿青 A D 掌舵　｜　阿绶 ↑ ↓ 调速':'← → 掌舵　　↑ ↓ 调速'):(s.duo?'<b>阿青</b> WASD 行走　E 交互　'+space+' 跳跃　<i></i>　<b>阿绶</b> 方向键行走　/ 交互　右 Shift 跳跃':'WASD 行走　E 交互　Q 换角　'+space+' 跳跃')+(sea?'':'　'+mouse+' 拖动转镜　滚动缩放')
  }
  $('tip').hidden=!!d||story&&J.full(s)&&!s.hall
  set('jump','跃');set('jumpB','跃')
  
  let acts=J.controlled(s).map(i=>[i,J.action(s,i)]).filter(a=>a[1])
  const stack=acts.length>1&&J.dist(...s.heroes)<2.45
  let list=acts.join()+s.duo
  if(act!==list){
   act=list;$('actions').replaceChildren()
   for(let [i,name] of acts){
    let b=document.createElement('button');b.className='act';b.textContent=(sel?'':(s.duo&&i?'/':'E')+' · ')+name
    // 第二根手指点朱签时，浏览器不一定合成 click。触摸在按下时交互，读屏仍可触发 click。
    if(sel)b.onpointerdown=e=>{
     if(e.pointerType==='mouse')return
     e.preventDefault();interact(i)
    }
    b.onclick=e=>{if(!sel||!e.detail||e.pointerType==='mouse'&&!e.sourceCapabilities?.firesTouchEvents)interact(i)};$('actions').append(b)
   }
  }
  for(let [k,[i]] of acts.entries()){
   let b=$('actions').children[k],[x,y]=w.screen(s.heroes[i],1.73+s.heroes[i].h+J.deckHeight(s.heroes[i].x,s.heroes[i].z))
   let low=innerHeight<510?122:innerWidth<781?Math.min(202,innerHeight*.39):151
   let by=J.clip(y,Math.max(low,infoFloor81+55),innerHeight-(sel?Math.min(innerHeight*.34,230):77))
   let bx=J.clip(x+(stack?(k?65:-65):0),69,innerWidth-69)
   if(k===1){
    let [x0,y0]=['left','top'].map(prop=>parseFloat($('actions').children[0].style[prop]))
    if(Math.abs(bx-x0)<132&&Math.abs(by-y0)<55)by=y0+54<=innerHeight-72?y0+54:y0-54
   }
   b.style.left=bx+'px';b.style.top=by+'px'
  }
  let hints=d||s.lock||s.passage||(story&&n===7)?[]:J.goals(s)
  if(sel&&acts.length)hints=[]
  if(hint<=0){
   if(n===0||n===7&&s.mode!=='express')hints=[]
   else if(n===2&&s.cargo<0)hints=hints.filter(h=>!acts.some(([i])=>J.dist(h,s.heroes[i])<1.31))
   else if(acts.length&&!(n===2&&s.cargo>=0))hints=[]
   if(n===6&&!s.duo&&J.sum(s.halves)<2)hints=hints.filter(p=>p.label.startsWith(hero))
  }
  if(s.hall)hints=!hint||acts.length?[]:J.goals(s).filter((g,i)=>i<5?!s.viewed[i]:s.viewed.every(Boolean)).sort((a,b)=>J.dist(a,s.heroes[s.active])-J.dist(b,s.heroes[s.active])).slice(0,2)
  else if(!s.visited&&story&&n===3&&!s.unfurl&&hint>0&&!acts.length&&!s.passage)hints.push({...J.northDoor,label:'北寺藏阁'})
  if(n===0&&story&&!s.hall&&hint<=0&&!s.passage&&!acts.length&&s.flowers.slice(0,3).every(Boolean))hints=J.goals(s).slice(0,2)
  let box=$('pointers'),used=acts.map((_,j)=>[parseFloat($('actions').children[j].style.left),parseFloat($('actions').children[j].style.top)-26])
  while(box.children.length>hints.length)box.lastChild.remove()
  for(let [i,h] of hints.entries()){
   if(!box.children[i]){let el=document.createElement('span');el.className='ind';box.append(el)}
   let el=box.children[i],[x,y]=w.screen(h,s.hall?1.42:[h.high?2.79:1.59,1.34,s.cargo<0?1.36:.71,s.unfurl&&h.label==='跃'?J.arch(h.x)+2.69:.55,.58,1.97,h.label==='合镜'?.48:2.92,.97][n])
   let a=Math.max(infoFloor81+43,innerHeight<510?105:innerWidth<=780?175:136),b=innerHeight-(sel?(innerHeight<510?98:Math.min(233,innerHeight*.35)):95)
   if(sel&&age>0&&innerHeight>=510)b=Math.max(a+44,b-35)
   let arrow=x<34?'← ':x>innerWidth-34?'→ ':y<a?'↑ ':y>b?'↓ ':''
   x=J.clip(x,44,innerWidth-44);y=J.clip(y,a,b)
   const pad=Math.max(46,Math.min(76,(h.label.length+2)*9))
   x=J.clip(x,pad,innerWidth-pad)
   for(let r=0;r<15;r++){
    const bump=used.some(([X,Y])=>Math.abs(x-X)<(innerWidth>700?95:76)&&Math.abs(y-Y)<44)
    if(!bump)break
    if(y+46<=b)y+=46
    else{x=J.clip(x+(x>innerWidth*.5?-85:85),pad,innerWidth-pad);y=a}
   }
   used.push([x,y]);el.textContent=arrow+h.label;el.style.left=x+'px';el.style.top=y+'px'
  }
 }
 on('close',close);on('more',bag);on('notes',()=>book());on('trial',()=>arcade())
 // 触屏拖过摇杆后，浏览器有时只派发 pointerup 而不合成 click。
 // 在地图内抬起时取一次快照，随后可能到来的 click 不重复开图。
 const chartButton=$('atlas8')
 const openChart=()=>{if(!dialog.open&&!chartButton.hidden&&!turning)atlas8()}
 let chartPointer=null
 chartButton.onpointerdown=e=>{
  if(e.pointerType==='mouse'||chartPointer!==null)return
  chartPointer=e.pointerId
  chartButton.setPointerCapture(chartPointer)
 }
 chartButton.onpointerup=e=>{
  if(chartPointer!==e.pointerId)return
  chartPointer=null
  const r=chartButton.getBoundingClientRect()
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)openChart()
 }
 chartButton.onpointercancel=chartButton.onlostpointercapture=e=>{
  if(chartPointer===e.pointerId)chartPointer=null
 }
 chartButton.onclick=openChart
 const sw=$('switch')
 sw.onpointerdown=e=>{if(e.button===0){sw.setPointerCapture(e.pointerId);if(!s.duo)startHold()}}
 sw.onpointerup=e=>{if(!s.duo)endHold()}
 sw.onpointercancel=()=>{clearTimeout(holdTimer);holdTimer=0}
 sw.onclick=e=>{if(s.duo)bag();else if(e.detail===0)swap()}
 on('tip',()=>{
  if(s.task||$('tip').hidden)return
  {hint=6;noticed=0;announce('循着朱签走，「行囊」里有本章提示哦','right')}
  hud()
 })
 for(let i=0;i<2;i++){
  let b=$(i?'jumpB':'jump')
  b.onpointerdown=e=>{e.preventDefault();allow();jump(s.duo?i:s.active)}
  b.onclick=e=>{if(!e.detail)jump(s.duo?i:s.active)}
 }
 dialog.oncancel=e=>{e.preventDefault();if(dialog.querySelector('.loupe8'))dialog.querySelector('.loupe8').click();else if(!modal&&!turning)close()}
 addEventListener('blur',()=>{release();save();if(!dialog.open&&begun&&!inspect&&(s.task||s.mode!=='story'))bag()})
 addEventListener('pagehide',save)
 addEventListener('keydown',e=>{
  if(dialog.open||turning||s.lock>0)return
  allow()
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','Slash','ShiftRight'].includes(e.code))e.preventDefault()
  const code=e.code,d=s.task
  if(!e.repeat){
   let k=['Digit1','Digit2','Digit3'].indexOf(code),other=['KeyJ','KeyK','KeyL'].indexOf(code)
   if(code==='Escape'){bag();return}
   if(code==='KeyH'&&!d&&!$('tip').hidden)$('tip').click()
   else if(d?.type==='drum'&&(k>=0||other>=0))tone(Math.max(k,other),Number(other>=0))
   else if(d?.type==='seal'&&!d.opening){
    if(!s.duo){
     if(k>=0){d.selected=k;hud()}
     if(code==='ArrowLeft'||code==='ArrowRight')dial(d.selected,code==='ArrowLeft'?-1:1)
    }else{
     if(code==='KeyW'||code==='KeyS'){d.selectA=code==='KeyW'?0:2;d.selected=d.selectA;hud()}
     if(code==='KeyA'||code==='KeyD')dial(d.selectA||0,code==='KeyA'?-1:1,0)
     if(code==='ArrowLeft'||code==='ArrowRight')dial(1,code==='ArrowLeft'?-1:1,1)
    }
   }
   else if(code==='KeyQ'&&!d)startHold()
   else if(!d||d.type==='light'){
    if(code==='Space'||(s.duo&&code==='ShiftRight'))jump(s.duo?Number(code==='ShiftRight'):s.active)
    else if(code==='KeyE'||(s.duo&&code==='Slash'))interact(s.duo?Number(code==='Slash'):s.active)
   }
  }
  if(!dialog.open)keys.add(code)
 })
 addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyQ')endHold()})
 // 回车或空格激活序章按钮时也能解锁音频。
 dialog.addEventListener('click',allow,{capture:true})
 addEventListener('pointerdown',allow,{passive:true,capture:true})
 function dir(i){
  if(s.task?.type==='sea'){
   const a=code=>Number(keys.has(code)||sel&&helm.down(code))
   if(!s.duo)return [a('ArrowRight')-a('ArrowLeft'),a('ArrowDown')-a('ArrowUp')]
   return i?[0,a('ArrowDown')-a('ArrowUp')]:[a('KeyD')-a('KeyA'),0]
  }
  let n=+(i===1&&s.duo),stick=sticks[s.duo?i:0],k=(a,b)=>+(keys.has(n?b:a)||!s.duo&&keys.has(b))
  return [stick[0]+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),stick[1]+k('KeyS','ArrowDown')-k('KeyW','ArrowUp')]
 }
 function point(u,v){
  if(s.task)return
  let dest=w.floorPoint(u,v);if(!dest)return
  let i=s.duo&&J.dist(dest,s.heroes[1])<J.dist(dest,s.heroes[0])?1:s.duo?0:s.active
  const pts=J.goals(s,i)
  for(let p of pts){
   let [x,y]=w.screen(p,s.hall?1:[p.h??.32,.52,.29,s.unfurl?J.arch(p.x)+1.99:0,0,1.02,2,.6][s.stage])
   if(Math.hypot(u-x,v-y)<Math.max(25,innerHeight*.052)){dest=p;break}
  }
  if(!s.hall&&s.stage===1&&J.dist(dest,J.well)<1.45)dest=J.wellStep
  let goal=player.aim(i,dest)
  if(goal){w.cursor.visible=true;w.cursor.position.set(goal.x,s.hall?.094:.094+J.deckHeight(goal.x,goal.z)+(Math.abs(goal.z)<1.13?J.arch(goal.x):0),goal.z);clear=.79}
 }
 const joystickIds=[null,null]
 const helm=helmInput($('seaPad'),()=>sel&&!dialog.open&&s.task?.type==='sea'&&!s.task.paused)
 const camera=cameraInput(field,()=>({turn,zoom}),v=>{turn=v;w.turn(turn)},
  v=>{zoom=J.clip(v,.63,s.hall?1.75:1.32);closeMode=zoom<.85;w.zoom(zoom)},
  point,()=>begun&&!dialog.open&&!turning&&!s.task)
 for(let i=0;i<2;i++){
  let el=$('joy'+i),knob=el.firstElementChild
  function drag(e){
   if(joystickIds[i]!==e.pointerId)return
   let rect=el.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2
   let radius=rect.width*.28,len=Math.hypot(x,z),k=Math.max(radius,len)
   sticks[i]=len<radius*.103?[0,0]:[x/k,z/k]
   knob.style.transform='translate('+x/k*radius+'px,'+z/k*radius+'px)'
  }
  el.onpointerdown=e=>{
   if(joystickIds[i]!==null||s.task||dialog.open)return
   e.preventDefault();joystickIds[i]=e.pointerId;el.setPointerCapture(e.pointerId);drag(e)
  }
  el.onpointermove=drag
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(joystickIds[i]!==e.pointerId)return
   joystickIds[i]=null;sticks[i]=[0,0];knob.style.transform='none'
  }
 }
 // 部分 WebView 切换系统手势时只送出 touchcancel，或会延后派发 lostpointercapture。
 if(sel){
  addEventListener('touchcancel',release,{capture:true,passive:true})
  addEventListener('touchend',e=>{if(!e.touches.length&&s.task?.type==='sea')helm.clear()},{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release();t0=performance.now()})
 // 持续推摇杆或按方向键时，即使碰到墙沿，或相反方向相互抵消，也在操作。
 // 独奏时只影响正在操作的那只鹦鹉。航行等小关单独控制。
 function walkingHeld(){
  if(s.task)return null
  const a=keys.has('KeyW')||keys.has('KeyA')||keys.has('KeyS')||keys.has('KeyD')||sticks[0].some(Boolean)
  const b=keys.has('ArrowUp')||keys.has('ArrowDown')||keys.has('ArrowLeft')||keys.has('ArrowRight')||sticks[1].some(Boolean)
  return s.duo?[a,b]:[a||b,a||b]
 }
 function advance(dt,idleDt=dt){
  if(dialog.open||!begun)return
  let axes=[dir(0),dir(1)],a=s.active,held=walkingHeld()
  let count=Math.max(1,Math.ceil(dt*60))
  for(let j=0;j<count;j++){
   player.step(dt/count,axes,w.yaw)
   w.idle.tick(s,idleDt/count,held)
  }
  if(a!==s.active){duo();release()}
  time+=dt
  const lifted=w.frame(s,dt)
  // 只有真正开始展开才发声。一批纸景共用一次轻响，走回去或转镜都保持安静。
  if(lifted)sound('rise')
  let progress=s.stage+'-'+s.order+'-'+s.task?.type+'-'+J.sum(s.stamps)+'-'+s.cargo+'-'+String(!!s.passage)
  if(time-lastSave>1.33||mark!==progress){save();lastSave=time;mark=progress}
  if(noticed>0)noticed=Math.max(0,noticed-dt)
  if(age>0&&(age-=dt)<=0)$('toast').style.opacity=0
  if(clear>0&&(clear-=dt)<=0)w.cursor.visible=false
  if(hint>0)hint-=dt
  hud();check()
 }
 const bar=$('start').querySelector('i')
 const breathe=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const loadArt=['cover','talk','well','canal','echo','shop','wrap','port','return','write','dawn','mirror','tea','inn','wharf','open','broken','river','inlet','wreck','hakata','tottori']
 const originals=mailPics.map(k=>{const z=new Image();z.src=original(k);return z})
 let plates=loadArt.map(k=>{const z=new Image();z.src=local('plates/'+k+'.webp');return z})
 bar.style.transform='scaleX(.38)'
 await Promise.all([breathe(),warmHall(),...plates.slice(0,4).map(x=>x.decode())])
 bar.style.transform='scaleX(.72)'
 await breathe()
 w=buildWorld(field,{manual:inspect,fast,print:inspect&&params.has("redraw")?null:print});w.soften(1)
 loaded=true;duo();w.frame(s,0,true);hud();w.render()
 bar.style.transform='scaleX(1)'
 if(!inspect){
  await new Promise(resolve=>setTimeout(resolve,pace(515)))
  home()
  $('start').style.cssText='pointer-events:none;opacity:0'
 }else document.body.classList.remove('reading')
 t0=performance.now()
 function loop(t){
  let real=Math.max(0,(t-t0)/1000),dt=Math.min(.09,real);t0=t
  if(!document.hidden&&!dialog.open&&begun&&!turning){advance(dt,real);w.render()}
  requestAnimationFrame(loop)
 }
 addEventListener('resize',()=>{lastLayout81='';fitIntro8();w.resize();w.frame(s,0);hud();w.render()})
 setTimeout(()=>$('start').style.display='none',pace(585))
 if(inspect){
  Object.assign(window,{w,s,J,atlas8,popup8,player,advance,dir,help,getZoom:()=>zoom,interact,point,hud,book,rest,dialog,decision,save,tutorial,tone,dial,jump,duo,swap,reset,home,page,turnPage,epilogue,arcade,compete,bag,check,closePage:close,ready:true})
 }else requestAnimationFrame(loop)
}
