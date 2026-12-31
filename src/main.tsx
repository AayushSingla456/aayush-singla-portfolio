import {useState,useEffect,useRef,useSyncExternalStore,type FormEvent} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {animated,useSpring} from '@react-spring/web'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/outfit'
import {gsap,ScrollTrigger,useGSAP,SplitText} from './motion/gsap'
import {projects,skills,github,email,phone,phoneE164,whatsapp,linkedin} from './content'
import Hero,{Arrow} from './Hero'
import Process from './Process'
import Film from './Film'
import Work from './Work'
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
 <div className="readProgress" aria-hidden="true"/>
 <a href="#home" aria-label="Aayush Singla home" className="brand"><svg aria-hidden="true" viewBox="0 0 65 36" width="58" fill="currentColor"><path d="M0 35 19 1h10L10 35zm15 0L34 1h10L25 35zm15 0 10-18h10L40 35zm15 0 7-13 7 13z"/></svg></a>
 <Nav/>
 <div className="flex items-center gap-4"><Film reduced={reduced}/><a href="#contact" className="pill"><span>Get in touch</span><Arrow/></a>
 <button ref={button} className="hamb" aria-label="Open navigation" aria-expanded={open} onClick={()=>setOpen(true)}><i/><i/></button></div>
 </header>
 {createPortal(<dialog className="menu" aria-label="Navigation" ref={menu} onCancel={()=>setOpen(false)}>
 <button aria-label="Close navigation" className="hamb" onClick={()=>setOpen(false)}><i/><i/></button>
 <Nav menu close={()=>setOpen(false)}/></dialog>,document.body)}</>
}
function Skills(){
 const [layer,highlight]=useState(0)
 return <section data-ground="3" id="skills" aria-labelledby="skills-title"><div className="inside">
  <div className="skillIntro">
   <h2 data-rise id="skills-title">Skills</h2>
   <p>Select a skill to see where I used it</p>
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
    <p>I’m a software developer at KPIT. My freelance work connects the pages customers use with the tools staff rely on every day.</p>
    <p><a href="#stage-2">Vishal Gallery</a> lets showroom staff update their own catalogue. With <a href="#stage-3">MESA</a>, diners can send orders straight to the kitchen and follow their progress.</p>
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
 const [sendState,setSendState]=useState<'idle'|'sending'|'sent'|'error'>('idle')
 const [size,setSize]=useState(0)
 const options=['1–5','6–20','21–50','51+']
 const chip=useSpring({x:size*100,immediate:reduced,config:{tension:280,friction:32}})
 const send=async(e:FormEvent<HTMLFormElement>)=>{
   e.preventDefault()
   setSendState('sending')
   const form=e.currentTarget
   const data=new FormData(e.currentTarget)
   try{
    const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),teamSize:options[size],message:data.get('message'),website:data.get('website')})})
    if(!response.ok)throw new Error('Email delivery failed')
    form.reset()
    setSize(0)
    setSendState('sent')
   }catch{setSendState('error')}
 }
 return <section id="contact" data-ground="4"><div className="inside">
   <div><h2 data-rise>Let’s talk</h2><p>What should your customers be able to do? Tell me about your project and who will use it.</p><div className="contactLinks"><a className="lineLink" href={'mailto:'+email}>{email}<Arrow/></a><a className="lineLink" href={'tel:'+phoneE164}>{phone}<Arrow/></a><a className="lineLink" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp <Arrow/></a></div></div>
   <form onSubmit={send} onChange={()=>setSendState('idle')} onInvalid={e=>{if(!reduced)gsap.fromTo(e.target,{x:-6},{x:0,repeat:2,yoyo:true,duration:.12,overwrite:true,clearProps:'transform'})}}>
   <label>Your name<input required pattern=".*\S.*" maxLength={90} name="name" autoComplete="name"/></label>
   <label>Email<input type="email" name="email" maxLength={200} required autoComplete="email"/></label>
    <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
   <fieldset><legend>Team size</legend><div className="choices"><animated.i style={{transform:chip.x.to(x=>'translateX('+x+'%)')}}/>{options.map((o,i)=><button type="button" key={o} aria-pressed={i===size} onClick={()=>{setSize(i);setSendState('idle')}}>{o}</button>)}</div></fieldset>
   <label>Project details<textarea name="message" maxLength={1100} required rows={3} onChange={e=>e.target.setCustomValidity(e.target.value.trim()?'':'Describe your project')}/></label>
   <p className="handoff" id="handoff">{sendState==='sent'?'Thanks, your message is on its way. I’ll reply by email.':sendState==='error'?'The form could not send right now. Please use WhatsApp or the email link.':'Your message will be sent directly to my inbox.'}</p>
   <button className="pill" type="submit" aria-describedby="handoff" disabled={sendState==='sending'}><span>{sendState==='sending'?'Sending…':'Send enquiry'}</span><Arrow/></button>
   <p role="status" aria-live="polite">{sendState==='sent'?'Message sent successfully.':sendState==='error'?'Please try again or contact me on WhatsApp.':''}</p>
  </form>
 </div></section>
}
function App(){
 const reduced=useSyncExternalStore(subscribe,()=>media.matches)
 const [open,setOpen]=useState(false)
 const lenis=useRef<Lenis|null>(null)
 useEffect(()=>{
   const engine=reduced?null:new Lenis({lerp:.103,wheelMultiplier:.9,smoothWheel:true,syncTouch:false})
   lenis.current=engine
   const tick=(t:number)=>engine?.raf(t*1000)
   if(engine){gsap.ticker.add(tick);gsap.ticker.lagSmoothing(500,33);engine.on('scroll',ScrollTrigger.update)}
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
      if(engine)engine.scrollTo(target,{duration:1.12,offset:target.matches('.chapter,#work')?0:-68,easing:t=>t*t*(3-2*t)})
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

   return ()=>{parts.forEach(s=>s.revert())}
 },{dependencies:[reduced],revertOnUpdate:true})
 return <>
 <a className="skip" href="#work">Skip to work</a>
 <Header open={open} setOpen={setOpen} reduced={reduced}/>
 <main><Hero reduced={reduced}/><Work reduced={reduced}/><Process reduced={reduced}/><Skills/><Resume/><Contact reduced={reduced}/></main>
 <footer><div className="endName" aria-label="Aayush Singla">{Array.from('Aayush Singla').map((s,i)=><span key={i} aria-hidden="true">{s===' '?' ':s}</span>)}</div>
 <div className="footLinks"><a href={github}>GitHub</a><a href={linkedin}>LinkedIn</a><a className="back" href="#home">Back to top <Arrow/></a></div></footer>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
