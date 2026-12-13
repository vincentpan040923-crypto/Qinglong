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
const local=k=>window.paperFiles?.[k]||'assets/'+k
const btn=(id,t,c='')=>'<button id="'+id+'" class="'+c+'">'+t+'</button>'
const on=(id,f)=>{if($(id))$(id).onclick=f}
const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
const clock=n=>Math.floor(n/60)+' 分 '+String(Math.floor(n%60)).padStart(2,'0')+' 秒'
const titles=['甲','乙','丙']
const src=(id,label='查看资料')=>'<a href="'+J.recordURL(id)+'" target="_blank" rel="noopener">'+label+' ↗</a>'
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
 const key='mirrorSea-7',oldKey='mirrorSea-6'
 const records=read(key+'-records',read(oldKey+'-records',read('mirrorSea-5-records',{}))),opt=read(key+'-opt',read(oldKey+'-opt',read('mirrorSea-5-opt',{})))
 let savegame=inspect||params.has('new')?null:read(key,read(oldKey,read('mirrorSea-5',null))),fresh={diff:1,duo:false},archive=null
 const spawn=J.initial().heroes
 function canResume(v){
  if(!v||v.mode!=='story'||!Number.isInteger(v.stage)||v.stage<0||v.stage>7)return false
  if(!Array.isArray(v.heroes)||v.heroes.length!==2||!v.heroes.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)))return false
  if(!Array.isArray(v.flowers)||v.flowers.length!==J.flowers.length||!Array.isArray(v.stamps)||v.stamps.length!==J.stamps.length)return false
  // 只停在起点的自动快照、走动的跟随角色、设置和计时均不代表游玩进度。
  if(v.stage>0||v.token>0||v.flowers.some(Boolean)||v.stamps.some(Boolean))return true
  return v.heroes.some((p,i)=>(i===0||v.duo||i===v.active)&&
   (J.dist(p,spawn[i])>.001||Number.isFinite(p.facing)||p.h>0))
 }
 if(!canResume(savegame))savegame=null
 if(savegame){
  // 旧版存档可能停在新建的驿案里，或在旧码头完成了一半确认。
  delete savegame.brakes
  // V07 的累计接光数不能推断连中次数。只重置旧存档里未完成的接光小局。
  if(savegame.task?.type==='light'&&!savegame.task.streakRule)savegame.task=J.startLight()
  if(!savegame.northV7){
   savegame.board=[false,false]
   for(const [i,p] of savegame.heroes.entries()){
    if(savegame.task?.type==='sea')Object.assign(p,J.born(J.at(J.dock.x+(i?.5:-.5),J.dock.z)))
    else if(p.z< -10&&J.blocked(p.x,p.z,true))Object.assign(p,J.born(p.x<0?J.contacts[i]:J.at(4.53+i,-15.69)))
   }
  }
  if(savegame.task?.type==='sea')for(const [i,wave] of savegame.task.swells.entries()){
   if(wave.begin===undefined){
    const pos=wave.p
    Object.assign(wave,{origin:pos,begin:pos-11,rolling:0,foam:wave.hit?1:0})
   }
  }
 }
 const keys=new Set(),sticks=[[0,0],[0,0]],sounds={}
 let s=J.initial(),w,player=J.play(s,announce),begun=inspect,age=0,time=0,hint=0,zoom=1,turn=.095,clear=0,quiet=!!opt.quiet,crisp=false,lastSave=0,lastF=-2,soundOn=false,act='',taskKey='',ctx,score,mark='',t0=0,modal=false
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
  for(let k of ['fold','left','right','finish','tap','block'])sounds[k]=new Audio(local('audio/'+k+'.wav'))
  try{
   ctx=new(window.AudioContext||window.webkitAudioContext)()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   if(!inspect)score=createScore(ctx,local('audio/estuary.mp3'),quiet)
  }catch{}
 }
 function sound(k,vol=.36){
  if(quiet||inspect||!k)return
  if(vol>.2||k.startsWith('tone'))score?.duck(k)
  if(ctx&&k&&k.startsWith('tone')){
   for(let [m,v] of [[1,.17],[2,.044],[3,.018]]){
    let osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime
    osc.frequency.value=[392,523.25,659.25][+k.at(-1)]*m
    g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(v,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+.54)
    osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(now+.55)
   }
  }else{if(k==='wing'){k='fold';vol=.16}let a=sounds[k];if(a){a.volume=vol;a.currentTime=0;a.play().catch(()=>{})}}
 }
 function announce(text,k,pt){
  if(text){
   if(text.includes('新的印记'))noticed=1.81
   if(noticed<=0||text.includes('新的印记')||k==='finish'){
    set('toast',text);$('toast').style.opacity=1;age=text.includes('模式')||text.includes('印记')?3.1:2.32
   }
  }
  sound(k);if(pt)w.scatter(pt)
  if(k==='finish')w.scatter(J.end)
 }
 function release(){
  keys.clear();sticks[0]=[0,0];sticks[1]=[0,0];camera.clear();helm.clear();joystickIds.fill(null);w?.idle.stop()
  
  for(let i of [0,1])$('joy'+i).firstElementChild.style.transform='none'
 }
 let turning=false,closeMode=false,noticed=0
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 const pace=n=>inspect||reduce?1:n
 function show(html,locked=false,style=''){
  settle(dialog);modal=locked;release();player.stop()
  $('toast').style.opacity=0;age=0
  dialog.className=style;dialog.style.pointerEvents='';dialog.inert=false
  $('close').hidden=locked;content.innerHTML=html
  if(!dialog.open){
   dialog.showModal()
   if(!turning)enter(dialog.classList.contains('cover')?'scroll':dialog.classList.contains('story')?'open':'appear')
  }
  dialog.scrollTop=0
  if(!dialog.classList.contains('quiz'))content.querySelector('.focus')?.focus({preventScroll:true})
  else dialog.focus({preventScroll:true})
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
  settle(dialog);turning=true;release();sound('fold',.49)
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
  player=J.play(s,announce);w.idle.reset()
  begun=true;turn=.095;zoom=1;closeMode=false;age=hint=noticed=0;taskKey='~';act='~';mark='';$('toast').style.opacity=0
  w.turn(turn);w.zoom(1);w.cursor.visible=false;w.frame(s,0,true);w.render()
  duo();hud();save()
  if(inspect)window.player=player
 }
 function begin(state){reset(state);close();sound('fold')}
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
  let actions=btn('next',go?'进入青龙镇':'下一页','focus')+btn('prev','上一页')
  if(resume)actions+=btn('new','另开新卷')
  openScene(...intro[j],actions,note,'prologue')
  if(resume)$('next').textContent='进入青龙镇 · 续游'+J.stages[savegame.stage]
  on('next',()=>flip(()=>j<3?page(j+1):tutorial(resume),go?'close':'leaf'))
  on('prev',()=>flip(()=>j===1?home():page(j-1),j===1?'refold':'back'))
  if(go)opts(fresh,()=>page(3))
  on('new',()=>{
   show('<h1>另开新卷？</h1><p>重新开始会替换主线进度和馆印，挑战纪录会保留。</p>'+btn('confirm','重新开始')+btn('back','返回'),true)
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
  const j=s.passage.j,x=parts[j]
  let note='任务完成　·　第'+J.numbers[j]+'页　'+J.tokens[j]
  let text=sel?(touchCards[j]||x[3]):x[3]
  if(s.duo&&[0,2,3].includes(j))text=[duoNotes[1],'',duoNotes[3],duoNotes[4]][j]
  openScene(x[0],note,x[1],x[2],text,btn('go','下一页','focus'),'','passed')
  on('go',()=>flip(()=>{if(j===6){epilogue();return}s.passage=null;hint=3.8;save();close()},j===6?'leaf':'close'))
 }
 function epilogue(){
  const all=J.full(s)
  openScene('mirror','尾声　｜　上海青浦','水面静下来以后','井里确实有三面镜子，其中一面断成两半。谁将它们放在这里？为什么？考古发现把问题留了下来。你方才读到的信，是我们为这些相似的器物写下的想象。',
   all?'五枚馆印已经集齐。双鹦愿再陪你走一程。':'还有未找到的印记，在青龙镇里探索吧',all?btn('games','解锁五种挑战','focus'):btn('walk','回古港寻印','focus'))
  function done(){s.passage=null;save()}
  on('games',()=>flip(()=>{done();arcade()},'reward'));on('walk',()=>flip(()=>{done();close();announce('还有未找到的印记，在青龙镇里探索吧','fold')},'close'))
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
      const sec=content.querySelector('section')
      sec.innerHTML='<div class="ruby">'+tag+'　·　已收信 '+(J.sum(s.letters)+1)+'/3</div><h1>落笔之前</h1><p>'+why+'</p>'+src(id,'沿着证据读下去')+'<div class="choices">'+btn('ok','收入航簿','focus')+'</div>'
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
  if(s.bonus){
   let all=J.full(s)&&!s.passage
   show('<div class="ruby">隐藏笺　·　五枚馆印</div><h1>给下一位看镜子的人</h1><p>五枚小印落在纸页上，镜边浮起一圈细碎的金箔。阿青听见井里传来了你的脚步声。</p><p>'+(all?'你已解锁五种挑战，快去尝试吧':'双鹦戴上了金箔花影。完成第七章，即可解锁五种挑战。')+'</p>'+btn('ok',all?'尝试挑战':'带着金箔出发','focus'),true,'guide')
   on('ok',()=>flip(()=>{s.bonus=false;save();if(all)arcade();else close()},all?'reward':'close'))
  }
  else if(s.decision)decision()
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
  if(n.task?.type==='sea')n.task.paused='brief'
  reset(n);close();sound('fold')
 }
 function arcade(keep=false){
  if(s.mode!=='story'){quit();return}
  if(!J.full(s)){announce('还有未找到的印记，在青龙镇里探索吧','tap');return}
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
 function book(){
  let html='<h1>青龙小录</h1><small>随行寻印　'+J.sum(s.stamps)+' / 5</small>'
  J.book.forEach(([name,copy,id],i)=>{
   if(!s.stamps[i]){
    html+='<div class="folio hiddenItem"><b>◇　未解锁</b><span>请先寻得对应印记</span></div>';return
   }
   html+='<div class="folio"><h2>◆ '+name+'</h2><p>'+copy+'</p>'
   if(i===2)html+=src('P00004623','莲瓣碗')+'　'+src('P00004627','腰鼓')+'　'
   html+=src(id,i===0?'青浦博物馆':'上海博物馆')+'</div>'
  })
  show(html)
 }
 function help(){
  if(sel){
   if(s.mode!=='story')return instructions[s.mode]
   if(s.task?.type==='light')return '金珠进入朱框时轻点「接光」。连续成功五次才能合镜。点偏会清零，从第一次重来。可以等金珠下次经过。'
   if(s.stage===7&&J.full(s))return '五枚馆印已集齐。点「再战」挑选挑战，或到塔下点朱签。'
   return touchClues[s.stage]
  }
  if(s.task?.type==='light')return (s.duo?'金珠进入朱框时，阿青按空格，阿绶按右 Shift，按提示轮流接光。':'金珠进入朱框时按空格接光。')+'连续成功五次才能合镜。'+(s.duo?'按错顺序或时机不对都要从阿青重新开始。':'失误会清零，从第一次重来。')+'可以等金珠下次经过。'
  let text=s.mode==='story'?clues[s.stage]:trials[s.mode]
  if(s.duo){
   if(s.stage===3)text=duoNotes[3]
   else text+=' '+(s.mode==='express'?'靠近同伴可接信，靠近货车可挡车。':duoNotes[s.stage]||'')
  }else if(s.task?.type==='seal')text+=' 用 1、2、3 选轮，左右键转动。绿色菱形表示已对齐。'
  if(s.stage===7&&J.full(s)&&s.mode==='story')text='五枚馆印齐全。到塔下或点击「再战」就可以开始挑战。'
  return text
 }
 function bag(){
  let story=s.mode==='story'
  let progress='<h2>本卷进度</h2><ol class="stages">'+J.tokens.map((t,j)=>'<li title="'+t+'" class="'+(s.token>j?'done':j===s.stage?'now':'')+'"><i>'+J.numbers[j]+'</i><span>'+J.stages[j]+'</span></li>').join('')+'</ol>'
  let bottom=btn('sound',quiet?'开声音':'静音')+(story?btn('home','回卷首')+(s.task?btn('leave','退出小关'):''):btn('games','结束挑战'))
  let view=!s.task?btn('near',closeMode?'远观':'近看')+btn('center','视角归正'):''
  show('<h1>'+(story?'随身行囊':'挑战暂停')+'</h1><h2>'+(story?J.stages[s.stage]:J.modes[s.mode])+'怎么过</h2><p>'+help()+'</p>'+(story?progress+(sel?'':'<div class="modeLine">同行方式　'+levels(s)+'</div>'):'')+'<div class="views">'+view+(story&&s.stamps.every(Boolean)?btn('gilt',s.gilt?'收起金箔':'戴上金箔'):'')+'</div><div class="bottom">'+bottom+'</div>',false,'pack')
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
  t.duo=dual;t.brace=null;t.active=!dual&&t.cargo===1?1:0;t.board=[false,false]
  if(t.task?.type==='drum')J.drum(t)
  if(t.task?.type==='seal')J.sealStart(t,t.task.j,t.task.origin)
  if(t.stage===3&&t.unfurl){
   if(t.duo&&!J.guarding(t)){
    let [lead,partner]=t.heroes
    Object.assign(partner,J.born(lead.z<-10.6?J.north:J.pads[1]))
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
 function swap(){if(!s.duo){w.idle.stop();player.swap();duo();hud()}}
 function interact(i){w.idle.stop(s.duo?i:null);player.interact(i);hud();check();save()}
 function tone(k,who=0){player.tone(k,who);hud();check()}
 function dial(k,n,who=0){player.dial(k,n,who);hud()}
 function jump(i){
  const catching=s.task?.type==='light'&&s.task.cool<=0
  w.idle.stop(s.duo?i:null);player.jump(i);hud();check()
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
    sound('fold')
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


 function hud(){
  panel();score?.listen(s.task?.type==='drum')
  let n=s.stage,d=s.task,sea=d?.type==='sea',story=s.mode==='story',hero=J.names[s.active],count=J.sum(s.stamps)
  let mission=[
   '衔回花枝　'+J.sum(s.flowers)+' / 6',
   '到石井旁听回声',
   s.cargo>=0?J.names[s.cargo]+'送往'+J.orders[s.order]?.to+'　'+(s.hits?'货匣松动':'护送中'):'辨瓷取货　'+(s.order+1)+' / 3',
   !s.unfurl?s.duo?'阿青踩青印，阿绶踩朱印':hero+'去踩'+(s.active?'朱':'青')+'色绶结':s.bridge<1?'绶带在拉起纸桥':J.sum(s.knots)<3?'跃取帆结　'+J.sum(s.knots)+' / 3':'沿拱桥走到北岸',
   '到青龙埠登船',
   '水驿接笺　'+J.sum(s.letters)+' / 3',
   J.sum(s.halves)<2?s.duo?'双鹦各自跃取半镜':s.halves[s.active]?'换'+J.names[1-s.active]+'寻找另一半':hero+'跃取'+(s.active?'朱':'青')+'色半镜':'双鹦到塔前圆印上合镜',
   count===5?'五印齐备　可再战':'漫游古港　馆印 '+count+' / 5'
  ][n]
  let detail=['走近花影，跃起衔花','走近后按互动印签',s.cargo<0?J.orders[s.order]?.hint:'让开货车或跳跃避让',s.unfurl?'跳起避开迎面白浪':'双鹦各守一端',sel?'北岸右侧栈桥 · 点朱签启航':'北岸东侧栈桥 · 左右掌舵，上下调帆','北岸西侧水驿 · 靠近信封接笺','在半镜下方起跳，双鹦缺一不可',''][n]
  if(sel&&!d&&story){
   if(n===0)detail='靠近花影，点「跃」衔花'
   if(n===1)detail='靠近井沿，点「听井」'
   if(n===3)detail=s.unfurl?'点「跃」避浪，衔回帆结':'站定后自动换角'
   if(n===5)detail='北岸左侧水驿 · 点朱签接笺'
   if(n===6)detail='左下角换角，点「跃」衔镜'
  }
  if(s.duo&&!d&&n===0&&story){
   mission='阿青 '+s.flowers.filter((v,j)=>v&&!J.owner(j)).length+'/3　阿绶 '+s.flowers.filter((v,j)=>v&&J.owner(j)).length+'/3'
   detail='阿青衔青花，阿绶衔朱花'
  }
  if(s.duo&&n===3&&s.unfurl){
   let north=s.heroes.some(J.onNorth),south=s.heroes.some(J.onSouth)
   detail=!north&&!south?'桥在收起！请留一人守印':north?'北印已稳，南岸同伴过桥':'留一人守南印，过桥后踩住北印'
   if(!north&&!south){mission='南印认颜色，北印皆可守';detail='阿青踩青印，阿绶踩朱印'}
   else if(J.sum(s.knots)===3)mission='两只鹦鹉都到北岸'
  }
  if(s.duo&&n===2&&s.cargo>=0)detail=J.names[1-s.cargo]+'靠近货车，按 '+(s.cargo?'E':'/')+' 挡车'
  if(s.brace)detail=J.names[s.brace.i]+'正在抵车，侧移或起跳松开'
  if(s.duo&&!d&&n===4){mission=s.board.some(Boolean)?'等待'+J.names[s.board[0]?1:0]+'登船':'双鹦同到青龙埠';detail='阿青按 E　阿绶按 /　分别确认启航'}
  if(s.duo&&!d&&J.dist(...s.heroes)>11.4&&n!==3)detail='相隔太远了，向伙伴靠近'
  if(s.passage){mission='任务完成　·　'+J.stages[s.passage.j];detail=J.tokens[s.passage.j]+'入卷'}
  if(s.mode==='rain'&&s.duo)detail='阿青衔青花，阿绶衔朱花'
  if(s.mode==='express'){
   let at=J.placeNames[s.cargo<0?s.from:s.destination]
   mission=Math.ceil(Math.max(0,s.remain))+' 秒　'+(s.cargo<0?at+'取信':J.names[s.cargo]+'送往'+at)
   detail='送达 '+s.picked+' 封　'+s.score+' 分　跳车避浪'
  }
  if(s.mode==='rain'){mission=Math.ceil(Math.max(0,s.remain))+' 秒　'+s.score+' 分　'+s.chain+' 连';detail=s.duo?'阿青衔青花，阿绶衔朱花':'追逐高低花枝，五秒内连取'}
  if(n===6&&J.sum(s.halves)===2)detail='让两只鹦鹉都站到圆印旁'
  if(d?.type==='drum'){mission=story?'听井　第 '+(d.round+1)+' / 3 句':'第 '+(d.round+1)+' 句　余 '+d.lives+' 次　'+s.score+' 分';detail=s.duo?'交替接拍 · 阿青 1 2 3　阿绶 J K L':'看灯听音 · 按顺序点灯复奏'}
  if(d?.type==='seal'){mission=letters[d.j][0]+'　·　转印';detail=['点环转动，三枚菱形朝上','外轮带动中轮，三枚菱形朝上','从外向内解连环，三枚菱形朝上'][d.j]}
  if(d?.type==='light'){mission='合镜接光　连中 '+d.n+' / '+J.lightGoal;detail=''}
  if(sea){
   mission=(s.mode==='sail'?'第 '+(d.zone+1)+' 段':J.zones[d.zone])+'　穿门 '+d.good+'/6　触礁 '+d.faults+'/2'
   detail=''
  }
  set('mission',mission);set('detail',detail||'');set('chapter',story?J.stages[n]:J.modes[s.mode]);set('cnt',count+'/5')
  $('trial').hidden=!story||!J.full(s)||!!s.passage||!!s.bonus
  $('notes').hidden=!story||!!d
  const style=sea?'sea'+s.duo:'land'+s.duo
  const controls=$('controls')
  if(!sel&&controls.dataset.type!==style){
   controls.dataset.type=style
   controls.innerHTML=sea?(s.duo?'阿青 A D 掌舵　｜　阿绶 ↑ ↓ 调速':'← → 掌舵　　↑ ↓ 调速'):(s.duo?'<b>阿青</b> WASD 行走　E 交互　'+space+' 跳跃　<i></i>　<b>阿绶</b> 方向键行走　/ 交互　右 Shift 跳跃':'WASD 行走　E 交互　Q 换角　'+space+' 跳跃')+(sea?'':'　'+mouse+' 拖动转镜　滚动缩放')
  }
  $('tip').hidden=!!d||story&&J.full(s)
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
   b.style.left=J.clip(x+(stack?(k?61:-61):0),66,innerWidth-66)+'px';b.style.top=J.clip(y,sel?(innerHeight<510?119:Math.min(194,innerHeight*.365)):127,innerHeight-72)+'px'
  }
  let hints=d||s.lock||s.passage||(story&&n===7)?[]:J.goals(s)
  if(sel&&acts.length)hints=[]
  if(hint<=0){
   if(n===0||n===7&&s.mode!=='express')hints=[]
   else if(n===2&&s.cargo<0)hints=hints.filter(h=>!acts.some(([i])=>J.dist(h,s.heroes[i])<1.31))
   else if(acts.length&&!(n===2&&s.cargo>=0))hints=[]
   if(n===6&&!s.duo&&J.sum(s.halves)<2)hints=hints.filter(p=>p.label.startsWith(hero))
  }
  let box=$('pointers'),used=[]
  while(box.children.length>hints.length)box.lastChild.remove()
  for(let [i,h] of hints.entries()){
   if(!box.children[i]){let el=document.createElement('span');el.className='ind';box.append(el)}
   let el=box.children[i],[x,y]=w.screen(h,[h.high?2.79:1.59,1.34,s.cargo<0?1.36:.71,s.unfurl&&h.label==='跃'?J.arch(h.z)+2.69:.55,.58,1.97,h.label==='合镜'?.48:2.92,.97][n])
   let a=innerHeight<510?91:innerWidth<=1080?162:114,b=innerHeight-(sel?(innerHeight<510?79:193):83)
   let arrow=x<34?'← ':x>innerWidth-34?'→ ':y<a?'↑ ':y>b?'↓ ':''
   x=J.clip(x,44,innerWidth-44);y=J.clip(y,a,b)
   for(let [X,Y] of used)if(Math.abs(x-X)<53&&Math.abs(y-Y)<28)x=J.clip(X+(x<innerWidth*.5?53:-53),38,innerWidth-38)
   used.push([x,y]);el.textContent=arrow+h.label;el.style.left=x+'px';el.style.top=y+'px'
  }
 }
 on('close',close);on('more',bag);on('notes',book);on('trial',()=>arcade())
 const regions=['南岸东南的桂树林','南岸西边的街巷','南岸东侧的水边','北岸西边的屋舍','北岸东边的街巷']
 function stampHint(){
  const j=s.stamps.findIndex(v=>!v)
  if(j<0)return
  // 手动引路优先于刚才的拾印通知，绝不画指向印记的朱签。
  noticed=0;hint=0;w.cursor.visible=false
  announce('往'+regions[j]+'找找看。','right')
  age=4.25
  const t=$('toast')
  if(!reduce&&!inspect){
   t.getAnimations().filter(a=>a.id==='hint').forEach(a=>a.cancel())
   t.animate([{filter:'brightness(1.65)'},{filter:'none'}],{duration:410,id:'hint'})
  }
 }
 on('switch',()=>s.duo?bag():swap())
 on('tip',()=>{
  w.idle.stop()
  if(s.task||$('tip').hidden)return
  if(s.stage===7&&s.mode==='story')stampHint()
  else{hint=6;noticed=0;announce('循着朱签走，「行囊」里有本章提示哦','right')}
  hud()
 })
 for(let i=0;i<2;i++){
  let b=$(i?'jumpB':'jump')
  b.onpointerdown=e=>{e.preventDefault();allow();jump(s.duo?i:s.active)}
  b.onclick=e=>{if(!e.detail)jump(s.duo?i:s.active)}
 }
 dialog.oncancel=e=>{e.preventDefault();if(!modal&&!turning)close()}
 addEventListener('blur',()=>{release();save();if(!dialog.open&&begun&&!inspect&&(s.task||s.mode!=='story'))bag()})
 addEventListener('pagehide',save)
 addEventListener('keydown',e=>{
  if(dialog.open||turning||s.lock>0)return
  allow()
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','Slash','ShiftRight'].includes(e.code))e.preventDefault()
  const code=e.code,d=s.task
  if(!d&&/^(Key[WASD]|Arrow)/.test(code))w.idle.stop(s.duo?Number(code.startsWith('Arrow')):null)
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
   else if(code==='KeyQ'&&!d)swap()
   else if(!d||d.type==='light'){
    if(code==='Space'||(s.duo&&code==='ShiftRight'))jump(s.duo?Number(code==='ShiftRight'):s.active)
    else if(code==='KeyE'||(s.duo&&code==='Slash'))interact(s.duo?Number(code==='Slash'):s.active)
   }
  }
  if(!dialog.open)keys.add(code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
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
  const pts=[...J.goals(s,i),...J.stamps.filter((p,j)=>!s.stamps[j]&&J.stampVisible(s,j))]
  for(let p of pts){
   let [x,y]=w.screen(p,J.stamps.includes(p)?.66:[p.h,.52,.29,s.unfurl?J.arch(p.z)+1.99:0,0,1.02,2,.6][s.stage])
   if(Math.hypot(u-x,v-y)<Math.max(25,innerHeight*.052)){dest=p;break}
  }
  if(s.stage===1&&J.dist(dest,J.well)<1.45)dest=J.wellStep
  let goal=player.aim(i,dest)
  if(goal){w.cursor.visible=true;w.cursor.position.set(goal.x,.094+J.deckHeight(goal.x,goal.z)+(Math.abs(goal.x)<1.13?J.arch(goal.z):0),goal.z);clear=.79}
 }
 const joystickIds=[null,null]
 const helm=helmInput($('seaPad'),()=>sel&&!dialog.open&&s.task?.type==='sea'&&!s.task.paused)
 const camera=cameraInput(field,()=>({turn,zoom}),v=>{turn=v;w.turn(turn)},
  v=>{zoom=J.clip(v,.63,1.32);closeMode=zoom<.85;w.zoom(zoom)},
  point,()=>begun&&!dialog.open&&!turning&&!s.task,()=>w.idle.stop())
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
   e.preventDefault();w.idle.stop(s.duo?i:null);joystickIds[i]=e.pointerId;el.setPointerCapture(e.pointerId);drag(e)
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
 function advance(dt,idleDt=dt){
  if(dialog.open||!begun)return
  let axes=[dir(0),dir(1)],a=s.active
  let count=Math.max(1,Math.ceil(dt*60))
  for(let j=0;j<count;j++)player.step(dt/count,axes,w.yaw)
  if(a!==s.active){duo();w.idle.stop()}
  w.idle.tick(s,idleDt,axes,camera.busy()||joystickIds[0]!=null)
  time+=dt
  let progress=s.stage+'-'+s.order+'-'+s.task?.type+'-'+J.sum(s.stamps)+'-'+s.cargo+'-'+String(!!s.passage)
  if(time-lastSave>1.33||mark!==progress){save();lastSave=time;mark=progress}
  if(noticed>0)noticed=Math.max(0,noticed-dt)
  if(age>0&&(age-=dt)<=0)$('toast').style.opacity=0
  if(clear>0&&(clear-=dt)<=0)w.cursor.visible=false
  if(hint>0)hint-=dt
  w.frame(s,dt)
  if(!inspect&&time-lastF>.48&&s.task?.type!=='sea'&&w.foliage.some(f=>f.start>=0&&f.p>.03&&f.p<.51&&f.anchor.visible)){sound('fold',.135);lastF=time}
  hud();check()
 }
 const bar=$('start').querySelector('i')
 const breathe=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const loadArt=['cover','talk','well','canal','echo','shop','wrap','port','return','write','dawn','mirror','tea','inn','wharf','open','broken','river','inlet','wreck','hakata','tottori']
 let plates=loadArt.map(k=>{const z=new Image();z.src=local('plates/'+k+'.webp');return z})
 bar.style.transform='scaleX(.38)'
 await Promise.all([breathe(),...plates.slice(0,4).map(x=>x.decode())])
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
 addEventListener('resize',()=>{w.resize();w.frame(s,0);hud();w.render()})
 setTimeout(()=>$('start').style.display='none',pace(585))
 if(inspect){
  Object.assign(window,{w,s,J,player,advance,dir,help,getZoom:()=>zoom,interact,point,hud,book,rest,dialog,decision,save,tutorial,tone,dial,jump,duo,swap,reset,home,page,turnPage,epilogue,arcade,compete,bag,check,closePage:close,ready:true})
 }else requestAnimationFrame(loop)
}
