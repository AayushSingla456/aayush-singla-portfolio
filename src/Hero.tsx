import {useRef,useState} from 'react'
import {gsap, useGSAP} from './motion/gsap'

export const Arrow=({down=false}:{down?:boolean})=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" style={{rotate:down?'135deg':'0deg'}}><path d="M5 19 19 5M5 5h14v14"/></svg>

export default function Hero({reduced}:{reduced:boolean}){
 const hero=useRef<HTMLElement>(null)
 const player=useRef<HTMLDialogElement>(null)
 const [reel,setReel]=useState('')
 function showReel(){
  const portrait=matchMedia('(max-aspect-ratio: 4/5)').matches
  setReel(portrait?'/showreel-mobile.mp4':'/showreel.mp4')
  player.current!.showModal()
 }
 useGSAP(()=>{
  if(reduced)return
  gsap.from('.heading > *',{opacity:0,y:12,stagger:.06,duration:.55,ease:'power3.out'})
 },{scope:hero,dependencies:[reduced],revertOnUpdate:true})
 return <section id="home" data-ground="0" ref={hero}>
  <div className="heading">
   <p className="role">Freelance full-stack developer</p>
   <h1><span className="name">Aayush</span> <span className="name surname">Singla</span></h1>
   <p className="intro">I’m a software developer at KPIT and freelance full-stack builder. I help small businesses launch polished websites and internal tools that make their everyday work easier.</p>
   <div className="heroActions">
    <a href="#work" className="explore pill"><span>View projects</span><Arrow down/></a>
    <button className="openReel" aria-haspopup="dialog" aria-label="Play 30-second project reel" onClick={showReel}>
     <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 3 21 12 5 21Z"/></svg>
     Play reel <span>0:30</span>
    </button>
   </div>
  </div>
  <dialog ref={player} className="reelPlayer" data-lenis-prevent="" aria-label="Selected work by Aayush Singla"
    onClose={()=>setReel('')} onClick={e=>{if(e.target===e.currentTarget)player.current?.close()}}>
   <button className="closeProject" aria-label="Close reel" onClick={()=>player.current?.close()}>×</button>
   {reel&&<video controls autoPlay playsInline muted src={reel} aria-label="Silent reel of Aangan, Vishal Gallery, MESA, UDS Trace Analyzer and SmartWaste"/>}
  </dialog>
 </section>
}
