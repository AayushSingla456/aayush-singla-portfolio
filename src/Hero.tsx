import {useRef} from 'react'
import {gsap, useGSAP} from './motion/gsap'

export const Arrow=({down=false}:{down?:boolean})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" style={{rotate:down?'135deg':'0deg'}}><path d="M5 19 19 5M5 5h14v14"/></svg>
export function Dots(){return <span aria-hidden="true" className="dots">{[1,2,3,4,5].map(i=><i key={i}/>)}</span>}

export default function Hero({reduced}:{reduced:boolean}){
 const hero=useRef<HTMLElement>(null)
 useGSAP(()=>{
  if(reduced)return
  const root=hero.current!
  gsap.timeline({defaults:{duration:1,ease:'power3.out'}})
   .from('.role',{opacity:0,y:14},0)
   .from('.name',{opacity:0,y:46,rotationX:-22,transformPerspective:800,stagger:.14},.06)
   .from('.intro,.explore',{opacity:0,y:22,stagger:.1},.36)
  gsap.to('.heading',{yPercent:-36,scale:.9,opacity:0,ease:'none',scrollTrigger:{trigger:root,start:'top top',end:'75% top',scrub:.3}})
 },{scope:hero,dependencies:[reduced],revertOnUpdate:true})
 return <section id="home" data-ground="0" ref={hero}>
  <div className="heading">
   <p className="role">Freelance full-stack developer</p>
   <h1><span className="name">Aayush</span> <span className="name surname">Singla</span></h1>
   <p className="intro">I build custom websites and web applications for businesses, from online storefronts to booking and order management systems.</p>
   <a href="#work" className="explore pill"><span>View projects</span><Arrow down/></a>
  </div>
 </section>
}
