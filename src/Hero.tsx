import {useRef} from 'react'
import {gsap, useGSAP} from './motion/gsap'

export const Arrow=({down=false}:{down?:boolean})=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" style={{rotate:down?'135deg':'0deg'}}><path d="M5 19 19 5M5 5h14v14"/></svg>

export default function Hero({reduced}:{reduced:boolean}){
 const hero=useRef<HTMLElement>(null)
 useGSAP(()=>{
  if(reduced)return
  gsap.from('.heading > *',{opacity:0,y:12,stagger:.06,duration:.55,ease:'power3.out'})
 },{scope:hero,dependencies:[reduced],revertOnUpdate:true})
 return <section id="home" data-ground="0" ref={hero}>
  <div className="heading">
   <p className="role">Freelance full-stack developer</p>
   <h1><span className="name">Aayush</span> <span className="name surname">Singla</span></h1>
   <p className="intro">I’m a software developer at KPIT and freelance full-stack builder. I help small businesses launch polished websites and internal tools that make their everyday work easier.</p>
   <a href="#work" className="explore pill"><span>View projects</span><Arrow down/></a>
  </div>
 </section>
}
