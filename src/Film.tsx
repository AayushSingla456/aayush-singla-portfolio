import {projects} from './content'
import {createPortal} from 'react-dom'
import {useEffect,useRef,useState,useSyncExternalStore} from 'react'

const shots:Record<string,string>={
 home:'eclipse',process:'passage',skills:'summit',resume:'passage',contact:'dusk',
 ...Object.fromEntries(projects.map((p,i)=>['stage-'+(i+1),p.clip]))
}
const portrait=matchMedia('(max-aspect-ratio: 4/5)')
const subscribe=(fn:()=>void)=>{
 portrait.addEventListener('change',fn)
 return ()=>portrait.removeEventListener('change',fn)
}
// The cover uses the project's original footage. The player shows its full interface.
const cover=(clip:string,mobile:boolean)=>{
 if(clip==='aangan')return 'residence'
 if(clip==='vishal')return 'showroom'
 if(mobile&&['eclipse','uds','mesa','smartwaste'].includes(clip))return clip+'-mobile'
 return clip
}

export default function Film({reduced}:{reduced:boolean}){
 const mobile=useSyncExternalStore(subscribe,()=>portrait.matches)
 const [clip,setClip]=useState('eclipse')
 const file=cover(clip,mobile)
 const [paused,setPaused]=useState(reduced)
 const [blocked,setBlocked]=useState(false)
 const [covered,setCovered]=useState(false)
 useEffect(()=>{
  const change=()=>setCovered(!!document.querySelector('dialog[open]'))
  const observer=new MutationObserver(change)
  observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']})
  return ()=>observer.disconnect()
 },[])
 const stage=useRef<HTMLDivElement>(null)
 useEffect(()=>setPaused(reduced),[reduced])
 useEffect(()=>{
  const sections=Array.from(document.querySelectorAll<HTMLElement>('section')).filter(el=>shots[el.id])
  let starts:number[]=[]
  let last=''
  const sync=()=>{
   const midpoint=scrollY+innerHeight*.52
   let index=0
   while(index+1<starts.length&&starts[index+1]<=midpoint)index++
   const next=shots[sections[index].id]
   if(next!==last){last=next;setClip(next)}
  }
  const measure=()=>{
   starts=sections.map(el=>el.getBoundingClientRect().top+scrollY)
   sync()
  }
  const resize=new ResizeObserver(measure)
  sections.forEach(section=>resize.observe(section))
  measure()
  window.addEventListener('scroll',sync,{passive:true})
  return ()=>{window.removeEventListener('scroll',sync);resize.disconnect()}
 },[])
 useEffect(()=>{
  const videos=stage.current!.querySelectorAll('video')
  const video=Array.from(videos).find(v=>v.dataset.clip===clip)!
  let active=true
  let pending=0
  const start=()=>{
   if(!video.hasAttribute('src'))video.src='/'+file+'.mp4'+(file==='uds'?'#t=1.9':'')
   video.play().then(()=>{if(active)setBlocked(false)}).catch(err=>{
    if(active&&err.name!=='AbortError')setBlocked(true)
   })
  }
  const sync=()=>{
   clearTimeout(pending)
   videos.forEach(v=>{if(v!==video)v.pause()})
   if(paused||covered||document.hidden){video.pause();return}
   // Skip cold decoder starts for chapters crossed during a fast navigation jump.
   if(clip==='eclipse'||video.readyState>=2)start()
   else pending=window.setTimeout(start,140)
  }
  sync()
  // Give the next decoder a head start without playing a second film.
  const prepare=window.setTimeout(()=>{
   if(paused||covered||document.hidden||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData)return
   const clips=['eclipse',...projects.map(p=>p.clip),'passage']
   const index=clips.indexOf(clip)
   if(index<0||index===clips.length-1)return
   const next=Array.from(videos).find(v=>v.dataset.clip===clips[index+1])
   if(next&&!next.hasAttribute('src')){
    const file=cover(clips[index+1],mobile)
    next.preload='metadata'
    next.src='/'+file+'.mp4'+(file==='uds'?'#t=1.9':'')
   }
  },clip==='eclipse'?1800:320)
  document.addEventListener('visibilitychange',sync)
  return ()=>{active=false;clearTimeout(pending);clearTimeout(prepare);document.removeEventListener('visibilitychange',sync)}
 },[clip,file,paused,covered,mobile])
 const stopped=blocked||paused
 const label=stopped?'Play background video':'Pause background video'
 return <>
  {createPortal(<div className={projects.some(p=>p.clip===clip)?"film screening":"film"} ref={stage} aria-hidden="true">
   {['eclipse','passage','summit','dusk',...projects.map(p=>p.clip)].map(name=>
    <video key={cover(name,mobile)} data-clip={name} data-preview={projects.some(p=>p.clip===name)||undefined} className={name===clip?'playing':''}
     poster={'/'+cover(name,mobile)+'.jpg'} muted loop playsInline preload="none" disablePictureInPicture/>)}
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
