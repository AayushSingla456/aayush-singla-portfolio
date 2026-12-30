import {memo,useRef} from 'react'
import {animated,useSpring} from '@react-spring/web'
import {gsap, useGSAP, SplitText} from './motion/gsap'
import {projects} from './content'

export const Arrow=({down=false}:{down?:boolean})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" style={{rotate:down?'135deg':'0deg'}}><path d="M5 19 19 5M5 5h14v14"/></svg>
export function Dots(){return <span aria-hidden="true" className="dots">{[1,2,3,4,5].map(i=><i key={i}/>)}</span>}

const Figure=memo(function Figure({i}:{i:number}){
  const lines=(n:number,draw:(s:number,k:number)=>React.ReactNode)=>Array.from({length:n},(_,k)=>draw(k/(n-1),k))
  return <svg className="figure" viewBox="0 0 300 170" fill="none" stroke="currentColor" strokeWidth=".85" aria-hidden="true">
   {i===0&&lines(26,(s,k)=><path key={k} d="M55 194V92a85 85 0 1 1 170 0v102" transform={`translate(${s*104-10} ${s*60}) scale(${1-s*.37})`}/>)}
   {i===1&&lines(32,(s,k)=><rect key={k} x="78" y="14" width="145" height="145" rx="24" transform={`translate(${(s-.5)*72} ${s*36}) rotate(${s*86-30} 150 90)`}/>)}
   {i===2&&lines(42,(s,k)=><ellipse key={k} cx="150" cy="107" rx="103" ry="44" transform={`rotate(${s*180} 150 107)`}/>)}
   {i===3&&lines(38,(s,k)=><path key={k} d={`M-5 ${66+s*130} Q60 ${187-s*120} 124 ${85+s*70} T306 ${32+130*s}`} transform="rotate(-16 150 100)"/>)}
   {i===4&&lines(29,(s,k)=><ellipse key={k} cx="150" cy="94" rx={44+30*s} ry="90" transform={`translate(${(s-.5)*104} ${s*52}) rotate(${s*115-85} 150 94)`}/>)}
  </svg>
})
function ProjectCard({i,reduced}:{i:number;reduced:boolean}){
 const {title,type}=projects[i]
 const angle=[12,-8,0,8,-12][i]
 const root=useRef<HTMLAnchorElement>(null)
 const [spring,api]=useSpring(()=>({rotateX:0,rotateY:0,y:0,config:{tension:170,friction:26}}))
 const reset=()=>api.start({rotateX:0,rotateY:0,y:0,immediate:reduced})
 useGSAP(()=>{
   const link=root.current!
   if(reduced)return
   const small=innerWidth<768
   const intro=gsap.timeline({delay:.48+i*.14})
   intro.from('.deal',{y:small?64:120,rotation:angle*.8,scale:.82,opacity:0,duration:.8,ease:'expo.out'})
    .from('.lid',{scaleY:.1,transformOrigin:'center',duration:.22},.48)
   const float=gsap.to('.drift',{y:i%2?6:-6,rotation:i%2?.8:-.8,yoyo:true,repeat:-1,duration:2.5+i*.36,ease:'sine.inOut'})
   const blink=gsap.timeline({repeat:-1,repeatDelay:3+i*.54,delay:2+i*.48}).to('.lid',{scaleY:.1,transformOrigin:'center',duration:.09,yoyo:true,repeat:1})
   let visible=false
   const sync=()=>{
     float.paused(!visible||document.hidden)
     blink.paused(!visible||document.hidden||link.matches(':hover'))
     if(link.matches(':hover'))gsap.set(link.querySelector('.lid'),{scaleY:1})
   }
   const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
   observer.observe(link)
   document.addEventListener('visibilitychange',sync)
   link.addEventListener('pointerenter',sync);link.addEventListener('pointerleave',sync)
   window.addEventListener('blur',reset)
   return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);window.removeEventListener('blur',reset);link.removeEventListener('pointerenter',sync);link.removeEventListener('pointerleave',sync)}
 },{scope:root,dependencies:[reduced],revertOnUpdate:true})
 return <a ref={root} className={'slot slot'+i} href={'#stage-'+(i+1)} aria-label={'Explore '+title}
  onPointerMove={e=>{
   if(reduced||e.pointerType!=='mouse'||innerWidth<768)return
   const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
   e.currentTarget.style.setProperty('--edge',Math.atan2(y,x)+'rad')
   api.start({rotateX:-13*y,rotateY:13*x,y:-12})
  }} onPointerLeave={reset} onBlur={reset}>
   <div className="deal"><div className="drift"><animated.div className="projectCard" style={reduced?{}:spring}>
    <div className="flex items-center justify-between">
     <span className="eye"><svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true"><g className="lid"><path d="M3 16 Q16 -1 29 16 Q16 33 3 16Z" stroke="currentColor" strokeWidth="1.6"/><circle className="pupil" cx="16" cy="16" r="4.4" fill="currentColor"/></g></svg></span>
     <Arrow/>
    </div>
    <h2>{title}</h2><p>{type}</p>
    <Figure i={i}/>
   </animated.div></div></div>
 </a>
}

export default function Hero({reduced}:{reduced:boolean}){
 const hero=useRef<HTMLElement>(null)
 useGSAP(()=>{
  if(reduced)return
  const root=hero.current!
  const splits=gsap.utils.toArray<HTMLElement>('.name').map((el,i)=>SplitText.create(el,{type:'chars',aria:'auto',onSplit:self=>gsap.from(self.chars,{yPercent:110,rotation:7,transformOrigin:'bottom left',duration:.62,stagger:.022,ease:'text',delay:i?.32:.12})}))
  gsap.from('.heroFoot > *',{opacity:0,y:16,duration:.62,delay:1.42,stagger:.08,ease:'glide'})
  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:root,start:'top top',end:'bottom top',scrub:.6}})
  tl.to('.heading',{y:-60,duration:1},0).to('.surname',{y:-40,opacity:0,duration:1},0)
  .to('.slot',{x:i=>(i-2)*(innerWidth<768?0:40),y:i=>innerWidth<768?50:80+40*Math.abs(i-2),duration:1},0)
  .to('.slot',{opacity:0,duration:.4},.6)
  const artists=[...root.querySelectorAll<HTMLElement>('.deal,.headingInner,.pupil')]
  const ease=artists.map(el=>['x','y'].map(key=>gsap.quickTo(el,key,{duration:.62,ease:'power3.out'})))
  const pointer=(e:PointerEvent)=>{
   if(innerWidth<768||e.pointerType!=='mouse')return
   const x=e.clientX/innerWidth*2-1,y=e.clientY/innerHeight*2-1
   let k=0
   artists.forEach((el,i)=>{
    const depth=el.classList.contains('pupil')?2:el.classList.contains('deal')?[30,18,8,18,30][k++]:-6
    ease[i][0](x*depth);ease[i][1](y*depth*.55)
   })
  }
  root.addEventListener('pointermove',pointer)
  return ()=>{root.removeEventListener('pointermove',pointer);splits.forEach(s=>s.revert())}
 },{scope:hero,dependencies:[reduced],revertOnUpdate:true})
 return <section id="home" data-ground="0" ref={hero}>
  <div className="heading"><div className="headingInner">
   <p className="role">Software Developer at KPIT</p>
   <h1><span className="name">Aayush</span> <span className="name surname">Singla</span></h1>
  </div></div>
  <div className="fan" aria-label="Selected work" data-lenis-prevent-touch="">{projects.map((p,i)=><ProjectCard i={i} key={p.title} reduced={reduced}/>)}</div>
  <div className="heroFoot"><p>I build websites, web apps <br/>and the APIs behind them.</p>
    <a href="#work" className="see">Explore work <Arrow down/>{[0,1,2,3].map(i=><i key={i}/>)}</a>
  </div>
 </section>
}
