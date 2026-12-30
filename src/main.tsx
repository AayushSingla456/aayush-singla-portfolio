import {useState,useEffect,useRef,useSyncExternalStore,type FormEvent} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {animated,useSpring} from '@react-spring/web'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/outfit'
import {gsap,ScrollTrigger,useGSAP,SplitText} from './motion/gsap'
import {projects,skills,github,email,linkedin} from './content'
import Hero,{Arrow,Dots} from './Hero'
import Process from './Process'
import Field from './Field'
import Demo from './Demos'
import './style.css'
import './cinema.css'
import {cinema} from './motion/cinema'

const media=matchMedia('(prefers-reduced-motion:reduce)')
const subscribe=(fn:()=>void)=>{media.addEventListener('change',fn);return ()=>media.removeEventListener('change',fn)}
const links=['Work','Process','Skills','Résumé','Contact']
const ids=['work','process','skills','resume','contact']
function Nav({menu,close}:{menu?:boolean;close?:()=>void}){
 return <nav aria-label={menu?'Mobile':'Main'}>{links.map((name,i)=><a key={name} href={'#'+ids[i]} onClick={close}><span>{name}</span><span aria-hidden="true">{name}</span></a>)}</nav>
}
function Header({open,setOpen,reduced}:{open:boolean;setOpen:(x:boolean)=>void;reduced:boolean}){
 const menu=useRef<HTMLDialogElement>(null)
 const button=useRef<HTMLButtonElement>(null)
 useGSAP(()=>{
   const el=menu.current!
   if(open){
    el.showModal()
    if(!reduced){
     gsap.from(el,{clipPath:'circle(0% at 93% 34px)',duration:.48,ease:'glide',clearProps:'clipPath'})
     gsap.from(el.querySelectorAll('nav a'),{y:32,opacity:0,duration:.42,delay:.14,stagger:.055,ease:'text',clearProps:'transform,opacity'})
    }
   }else if(el.open){el.close();button.current?.focus({preventScroll:true})}
 },{dependencies:[open,reduced],revertOnUpdate:true})
 useEffect(()=>{
   const sync=()=>{document.body.classList.toggle('scrolled',scrollY>45);if(innerWidth>=1024&&open)setOpen(false)}
   sync()
   window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync)
   return ()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}
 },[open,setOpen])
 return <><header>
 <a href="#home" aria-label="Aayush Singla home" className="brand"><svg aria-hidden="true" viewBox="0 0 65 36" width="58" fill="currentColor"><path d="M0 35 19 1h10L10 35zm15 0L34 1h10L25 35zm15 0 10-18h10L40 35zm15 0 7-13 7 13z"/></svg><Dots/></a>
 <Nav/>
 <div className="flex items-center gap-4"><a href="#contact" className="pill"><span>Let’s talk</span><Arrow/></a>
 <button ref={button} className="hamb" aria-label="Open navigation" aria-expanded={open} onClick={()=>setOpen(true)}><i/><i/></button></div>
 </header>
 {createPortal(<dialog className="menu" aria-label="Navigation" ref={menu} onCancel={()=>setOpen(false)}>
 <button aria-label="Close navigation" className="hamb" onClick={()=>setOpen(false)}><i/><i/></button>
 <Nav menu close={()=>setOpen(false)}/></dialog>,document.body)}</>
}
function Work({reduced}:{reduced:boolean}){
 return <div className="projects">{projects.map((p,i)=><section id={'stage-'+(i+1)} key={p.title} className="chapter" data-ground={i+2}>
  <div className="chapterBody inside">
   <div className="story">
    <p className="projectMeta"><span>0{i+1}</span> {p.type}</p>
    <h2 data-rise>{p.title}</h2>
    <p>{p.desc}</p>
    <p className="tools">{p.tools}</p>
    <div className="flex items-center gap-6 flex-wrap">
     {p.url&&<a href={p.url} className="pill" target="_blank" rel="noreferrer"><span>Visit website</span><Arrow/></a>}
     <a className={p.url?'lineLink':'pill'} href={github+'/'+p.repo} target="_blank" rel="noreferrer">View code <Arrow/></a>
    </div>
   </div>
   <figure><Demo index={i} reduced={reduced}/><figcaption>{p.hint}</figcaption></figure>
  </div>
 </section>)}</div>
}
function Skills(){
 const [layer,highlight]=useState(0)
 return <section data-ground="3" id="skills" aria-labelledby="skills-title"><div className="inside">
  <div className="skillIntro">
   <h2 data-rise id="skills-title">Skills</h2>
   <p>Choose a skill to see it in a project.</p>
   <svg viewBox="0 0 360 270" aria-hidden="true" className="layers">
    {skills.map((_,i)=>skills.length-1-i).map(i=><g key={i} className={layer===i?'lit':''}>
     <g transform={'translate(180 '+(62+i*28)+') scale(1 .36) rotate(45)'}>
      {[0,1,2,3,4,5].map(n=><rect key={n} x={-110+n*4} y={-110+n*4} width={220-n*8} height={220-n*8} rx="18" vectorEffect="non-scaling-stroke"/>)}
     </g>
    </g>)}
   </svg>
  </div>
  <ul>{skills.map(({name,items,example},i)=><li key={name}>
    <a href={'#stage-'+example} onFocus={()=>highlight(i)} onPointerEnter={()=>highlight(i)}>
     <span><strong>{name}</strong>{items}</span>
     <span className="skillLink">{projects[example-1].title}<Arrow/></span>
    </a>
  </li>)}</ul>
 </div></section>
}
function Resume(){
 return <section data-ground="1" id="resume"><div className="inside">
  <div className="resumeTop">
   <div className="bio"><h2 data-rise>Résumé</h2>
    <p>I’m Aayush, a software developer at KPIT. My work spans customer-facing websites, backend services and automotive tools.</p>
    <p>In <a href="#stage-3">MESA</a>, I connected diners to the kitchen in real time. In <a href="#stage-4">UDS Trace Analyzer</a>, I turned raw vehicle data into conversations engineers can inspect.</p>
    <a className="lineLink" href={linkedin}>LinkedIn <Arrow/></a>
   </div>
  </div>
  <div className="printOnly"><h1>Aayush Singla</h1><p>Software Developer • <a href={'mailto:'+email}>{email}</a></p><a href={github}>{github}</a> | <a href={linkedin}>LinkedIn</a>
   <h3>Profile</h3><p>Software developer at KPIT with experience building REST APIs, authentication systems and React applications. I work across the stack, from database design and Spring Boot services to interactive websites for businesses.</p>
  </div>
  <div className="resumeGrid">
  <div><h3>Experience</h3>
   <article><span>Present</span><h4>KPIT</h4><p>Software Developer</p></article>
  </div>
  <div><h3>Education</h3>
   <article><span>Feb 2026</span><h4>Post Graduate Diploma in Advanced Computing</h4><p>C-DAC Bangalore · PG-DAC</p></article>
   <article><span>2023</span><h4>B.Tech, Computer Science & Engineering</h4><p>J.C. Bose YMCA University of Science & Technology, Faridabad</p></article>
  </div></div>
  <div className="printOnly"><h3>Technical skills</h3>
   {skills.map(s=><p key={s.name}><strong>{s.name}</strong> — {s.items}</p>)}
   <h3>Selected projects</h3>{projects.map(p=><article key={p.title}><h4><a href={p.url||github+'/'+p.repo}>{p.title}</a></h4><p>{p.summary}</p></article>)}</div>
 </div></section>
}
function Contact({reduced}:{reduced:boolean}){
 const [ready,setReady]=useState(false)
 const [size,setSize]=useState(0)
 const options=['1–5','6–20','21–50','51+']
 const chip=useSpring({x:size*100,immediate:reduced,config:{tension:280,friction:32}})
 const send=(e:FormEvent<HTMLFormElement>)=>{
   e.preventDefault()
   const data=new FormData(e.currentTarget)
   const message=String(data.get('message')).trim()+'\n\n'+String(data.get('name')).trim()+'\n'+data.get('email')+'\nTeam size: '+options[size]
   location.href='mailto:'+email+'?subject=Project%20enquiry&body='+encodeURIComponent(message)
   setReady(true)
 }
 return <section id="contact" data-ground="4"><div className="inside">
  <div><h2 data-rise>Let’s talk</h2><p>Have a project in mind? Tell me what you’re building and who it’s for.</p><a className="lineLink" href={'mailto:'+email}>{email}<Arrow/></a></div>
  <form onSubmit={send} onChange={()=>setReady(false)} onInvalid={e=>{if(!reduced)gsap.fromTo(e.target,{x:-6},{x:0,repeat:2,yoyo:true,duration:.12,overwrite:true,clearProps:'transform'})}}>
   <label>Your name<input required pattern=".*\S.*" maxLength={90} name="name" autoComplete="name"/></label>
   <label>Email<input type="email" name="email" maxLength={200} required autoComplete="email"/></label>
   <fieldset><legend>Team size</legend><div className="choices"><animated.i style={{transform:chip.x.to(x=>'translateX('+x+'%)')}}/>{options.map((o,i)=><button type="button" key={o} aria-pressed={i===size} onClick={()=>{setSize(i);setReady(false)}}>{o}</button>)}</div></fieldset>
   <label>Project details<textarea name="message" maxLength={1100} required rows={3} onChange={e=>e.target.setCustomValidity(e.target.value.trim()?'':'Describe your project')}/></label>
   <button className="pill" type="submit"><span>Open email draft</span><Arrow/></button>
   <p role="status">{ready?'Send the draft in your email app. If it didn’t open, use the email link here.':''}</p>
  </form>
 </div></section>
}
function App(){
 const reduced=useSyncExternalStore(subscribe,()=>media.matches)
 const [open,setOpen]=useState(false)
 const lenis=useRef<Lenis|null>(null)
 useEffect(()=>{
   const engine=reduced?null:new Lenis({lerp:.075,wheelMultiplier:.9,smoothWheel:true,syncTouch:false})
   lenis.current=engine
   const tick=(t:number)=>engine?.raf(t*1000)
   if(engine){gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);engine.on('scroll',ScrollTrigger.update)}
   let pending=0
   const follow=(e:MouseEvent)=>{
     const a=(e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
     if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
     const target=document.getElementById(a.hash.slice(1))
     if(!target)return
     e.preventDefault()
     const move=()=>{
      history.pushState(null,'',a.hash)
      engine?.start()
      if(engine)engine.scrollTo(target,{duration:1.2,offset:-68})
      else target.scrollIntoView()
      target.tabIndex=-1
      target.focus({preventScroll:true})
     }
     clearTimeout(pending)
     pending=window.setTimeout(move,a.closest('.menu')&&!reduced?260:0)
   }
   document.addEventListener('click',follow)
   document.fonts.ready.then(()=>ScrollTrigger.refresh())
   return ()=>{document.removeEventListener('click',follow);clearTimeout(pending);gsap.ticker.remove(tick);engine?.destroy()}
 },[reduced])
 useEffect(()=>{if(open)lenis.current?.stop();else lenis.current?.start()},[open,reduced])
 useGSAP(()=>{
   if(reduced)return
   cinema()
   const parts=gsap.utils.toArray<HTMLElement>('[data-rise]').map(el=>SplitText.create(el,{type:'lines',mask:'lines',autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:110,duration:.7,ease:'text',stagger:.09,scrollTrigger:{trigger:el,start:'top 85%',once:true}})}))
   gsap.utils.toArray<HTMLElement>('.inside').forEach(el=>{
    const tl=gsap.timeline({scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:.6}})
    tl.fromTo(el,{y:48},{y:0,duration:.25,ease:'none'}).to(el,{y:-48,duration:.25,ease:'none'},.75)
   })
   gsap.from('.endName span',{yPercent:i=>i%2?115:75,stagger:.02,ease:'text',duration:.9,scrollTrigger:{trigger:'footer',start:'top 98%',once:true}})
   const cursor=document.querySelector<HTMLElement>('.cursor')!
   const x=gsap.quickTo(cursor,'x',{duration:.24,ease:'glide'}),y=gsap.quickTo(cursor,'y',{duration:.24,ease:'glide'})
   const move=(e:PointerEvent)=>{
    if(e.pointerType!=='mouse')return
    x(e.clientX);y(e.clientY)
    cursor.style.opacity='1'
    cursor.classList.toggle('over',!!(e.target as Element).closest('a,button,input,textarea'))
   }
   const hide=()=>{cursor.style.opacity='0'}
   window.addEventListener('pointermove',move);document.addEventListener('pointerleave',hide)
   return ()=>{parts.forEach(s=>s.revert());window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',hide);hide()}
 },{dependencies:[reduced],revertOnUpdate:true})
 return <>
 {createPortal(<><Field reduced={reduced}/><div className="grain"/><div className="cursor"/></>,document.body)}
 <a className="skip" href="#work">Skip to work</a>
 <Header open={open} setOpen={setOpen} reduced={reduced}/>
 <main><Hero reduced={reduced}/><Work reduced={reduced}/><Process reduced={reduced}/><Skills/><Resume/><Contact reduced={reduced}/></main>
 <footer><div className="endName" aria-label="Aayush Singla">{Array.from('Aayush Singla').map((s,i)=><span key={i} aria-hidden="true">{s===' '?' ':s}</span>)}</div>
 <div className="footLinks"><Dots/><a href={github}>GitHub</a><a href={linkedin}>LinkedIn</a><a href="#home">Back to top ↑</a></div></footer>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
