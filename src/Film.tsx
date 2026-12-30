import {createPortal} from 'react-dom'
import {useEffect,useRef,useState} from 'react'

const shots:Record<string,string>={
 home:'eclipse',work:'passage','stage-1':'summit','stage-2':'dusk','stage-3':'passage',
 'stage-4':'summit','stage-5':'dusk',process:'passage',skills:'summit',resume:'passage',contact:'dusk'
}
const portrait=matchMedia('(max-aspect-ratio: 4/5)')
const opening=()=>portrait.matches?'eclipse-mobile':'eclipse'

export default function Film({reduced}:{reduced:boolean}){
 const [clip,setClip]=useState(opening)
 const [paused,setPaused]=useState(reduced)
 const [blocked,setBlocked]=useState(false)
 const stage=useRef<HTMLDivElement>(null)
 useEffect(()=>setPaused(reduced),[reduced])
 useEffect(()=>{
  const sections=Array.from(document.querySelectorAll<HTMLElement>('section,#work')).filter(el=>shots[el.id])
  const sync=()=>{
   let current='home'
   for(const el of sections){
    if(el.getBoundingClientRect().top>innerHeight*.52)break
    current=el.id
   }
   setClip(current==='home'?opening():shots[current])
  }
  sync()
  window.addEventListener('scroll',sync,{passive:true})
  window.addEventListener('resize',sync)
  return ()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}
 },[])
 useEffect(()=>{
  const videos=stage.current!.querySelectorAll('video')
  const video=Array.from(videos).find(v=>v.dataset.clip===clip)!
  let active=true
  const sync=()=>{
   videos.forEach(v=>{if(v!==video)v.pause()})
   if(paused||document.hidden){video.pause();return}
   if(!video.hasAttribute('src'))video.src='/'+clip+'.mp4'
   video.play().then(()=>{if(active)setBlocked(false)}).catch(err=>{
    if(active&&err.name!=='AbortError')setBlocked(true)
   })
  }
  sync()
  document.addEventListener('visibilitychange',sync)
  return ()=>{active=false;document.removeEventListener('visibilitychange',sync)}
 },[clip,paused])
 const stopped=blocked||paused
 const label=stopped?'Play background video':'Pause background video'
 return <>
  {createPortal(<div className="film" ref={stage} aria-hidden="true">
   {['eclipse','eclipse-mobile','passage','summit','dusk'].map(name=>
    <video key={name} data-clip={name} className={name===clip?'playing':''}
     poster={'/'+name+'.jpg'} muted loop playsInline preload="none" disablePictureInPicture/>)}
  </div>,document.body)}
  <button className="playback" type="button" title={label} aria-label={label} onClick={()=>{
   if(blocked){stage.current!.querySelector<HTMLVideoElement>('.playing')!.play().then(()=>setBlocked(false)).catch(()=>setBlocked(true))}
   setPaused(!stopped)
  }}>
   <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
    <path d={stopped?'M7 4 20 12 7 20Z':'M6 5h4v14H6zM14 5h4v14h-4z'}/>
   </svg>
  </button>
 </>
}
