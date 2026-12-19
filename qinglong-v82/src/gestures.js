// 翅、尾、足、头各在原关节上叠加姿态，局部小跳只抬模型。入戏和收势都用平滑曲线。
import {clip,PI,dist} from './journey.js'
import {put} from './atelier.js'
const sin=Math.sin,cos=Math.cos,ease=x=>clip(x)**2*(3-2*clip(x))
const pulse=(t,a,b)=>sin(PI*clip((t-a)/(b-a)))**2
export function gestures(A,scene,birds){
 const bud=put(scene,A.flower(1)),bowl=put(birds[0].bird,A.ware(1),0,0,.85)
 const chimes=birds.map(({bird},i)=>Array.from({length:3},(_,j)=>{
  const m=A.cut('乐音'+i,[[-.131,.032],[-.115,.097],[-.011,.117],[.004,.39],[.161,.336],[.169,.241],[.063,.285],[.05,.048],[.017,-.014],[-.074,-.043]],b=>b.gradient(i?'#fc7136':'#57d9b8','#ffe288'),{contact:null,edgeColor:'#814117',edgeWidth:.014,pxPerUnit:292})
  return put(bird,m)
 }))
 const show=(o,a)=>{o.visible=a>.006;o.scale.setScalar(Math.max(.001,a))}
 return (state,ps,yaw)=>{
  bud.visible=bowl.visible=false
  for(let [i,o] of birds.entries()){
   const {bird,head,tail,body,wings,feet}=o,c=state.playing[i],peer=ps[1-i],p=ps[i]
   head.rotation.z=body.rotation.y=tail.rotation.y=0
   bird.position.x=bird.position.z=0
   chimes[i].forEach(n=>n.visible=false)
   if(!c)continue
   const t=clip(c.elapsed/c.duration),k=c.k,phase=t*PI*2,e=ease(t/.19)*ease((1-t)/.2)
   const face=(angle)=>{let d=angle-bird.rotation.y;bird.rotation.y+=Math.atan2(sin(d),cos(d))*e}
   function sing(t0,len){
    for(let [j,n] of chimes[i].entries()){
     const u=clip((t-t0)/len-j*.158)
     show(n,.8*sin(u*PI));n.position.set((i?-1:1)*(.33+.32*u),1.15+.91*u,.16+.15*sin(u*6))
     n.rotation.set(-.49,yaw-bird.rotation.y,.15*sin(u*6+j),'YXZ')
    }
   }
   function spread(f,left=1,right=1){
    wings.forEach((m,j)=>{
     const d=j?1:-1,z=f*(j?right:left)
     m.rotation.z+=d*1.39*z;m.rotation.y-=d*.84*z;m.position.y+=.126*z
    })
   }
   function bow(f){body.rotation.x+=f*.49;body.position.y-=f*.071;head.rotation.x+=f*.31;tail.rotation.x+=.42*f}
   if(c.kind===2){
    // 面对面，贴在一起时只在表现层各退半步。
    const gap=dist(p,peer),angle=gap>.05?Math.atan2(peer.x-p.x,peer.z-p.z):yaw+(i?-1:1)*PI*.5
    const extra=Math.max(0,1.56-gap)*.5*e
    bird.position.x=-sin(angle)*extra;bird.position.z=-cos(angle)*extra
    face(angle)
    if(k===0){
     const toss=ease((t-.28)/.44),arch=sin(PI*toss)
     const a=pulse(t,.14,.39),b=pulse(t,.62,.9)
     bow(.6*(i?b:a));head.rotation.x-=.37*arch;head.rotation.z+=(i?-1:1)*.29*e
     spread(.42*(i?b:a)+.27*arch)
     if(!i){
      const h=birds.map(o=>o.p.position.y)
      const f=gap>.05?Math.min(.47,.43/gap):0
      const u=f+(1-2*f)*toss
      bud.position.set(p.x+(peer.x-p.x)*u,h[0]*(1-u)+h[1]*u+1.05+1.05*arch-.2*(a+b),p.z+(peer.z-p.z)*u)
      show(bud,.65*ease((t-.2)/.12)*ease((.885-t)/.2));bud.rotation.set(-.57,yaw,toss*PI,'YXZ')
     }
    }else if(k===1){
     let f=i?pulse(t,.45,.88):pulse(t,.09,.53)
     const clap=(.63+.37*cos(phase*8))*f
     spread(clap);head.rotation.x-=.53*f;head.rotation.z+=.34*(e-f)*(i?1:-1)
     body.position.y+=.1*clap;sing(i?.48:.12,.316)
    }else{
     const beat=t*4-i*.5,jump=sin(PI*beat)**2*e
     bird.position.y+=.433*jump;bird.rotation.y+=(i?-1:1)*2*PI*ease((t-.21)/.58)
     body.rotation.z+=(i?-1:1)*.23*sin(phase*2)*e;spread(.23*e+.78*jump)
     tail.rotation.y+=.52*sin(phase*2)*e;head.rotation.x-=.22*jump
    }
   }else if(!i){
    if(k===0){
     bow(.88*e*(.87+.13*sin(phase*3)));head.rotation.z=.38*sin(phase)*e
     spread(.36*e);tail.rotation.y=.395*sin(phase*2)*e
    }else if(k===1){
     const a=phase*1.24
     head.rotation.y+=.82*cos(a)*e;head.rotation.x-=.67*e;head.rotation.z+=.38*sin(a)*e
     spread((.46+.42*sin(phase*5))*e);bird.position.y+=.24*pulse(t,.29,.77)
     show(bud,.54*e);bud.rotation.set(-.64,yaw,a,'YXZ')
     bud.position.set(p.x+.89*cos(a),o.p.position.y+1.15+.77*sin(t*PI)+.18*cos(a*2),p.z+.6*sin(a))
    }else{
     show(bowl,.71*e);bowl.position.y=.07+.15*e;bowl.rotation.y=phase
     bow(.62*e);head.rotation.z+=.61*e*cos(phase*1.5);head.rotation.y+=.51*e*sin(phase*1.5)
     spread(.52*e,.32,1)
    }
   }else if(k===0){
    const listen=e*(1-2*ease((t-.36)/.23))
    head.rotation.z+=.76*listen;head.rotation.y-=.65*listen;body.rotation.z-=.19*listen
    spread(.87*e,listen>0?1:.24,listen>0?.24:1)
   }else if(k===1){
    const a=sin(phase*3)*e
    for(let j=0;j<2;j++){let f=Math.max(0,j?a:-a);feet[j].position.y+=.187*f;feet[j].position.z+=.114*f}
    body.position.y+=Math.abs(a)*.09;body.rotation.z+=a*.27;head.rotation.x+=.26*cos(phase*6)*e
    spread(.35*e+.28*Math.abs(a));sing(.14,.57)
   }else{
    const tidy=e*(.87+.13*cos(phase*3))
    head.rotation.y-=1.76*e;head.rotation.x+=.69*tidy;body.rotation.y-=.42*e
    tail.rotation.x+=1.03*tidy;tail.rotation.y+=.69*e;spread(.56*e,.35,1)
   }
  }
 }
}
