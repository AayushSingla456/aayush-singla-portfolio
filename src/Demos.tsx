import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { animated, useSpring, useSprings } from '@react-spring/web'
import { Flip } from 'gsap/Flip'
import { gsap, ScrollTrigger } from './motion/gsap'
import './demos.css'

type Scene = { active: boolean; reduced: boolean }
const range = (length: number) => Array.from({ length }, (_, i) => i)

const tiles = [
  <svg aria-hidden="true" viewBox="0 0 120 90"><path fill="#efd2a5" d="M0 0h120v90H0z"/><circle cx="80" cy="32" r="17" fill="#d2e6ff"/><path fill="#a65335" d="M0 0h120v10H70a34 34 0 0 0-34 34v46H0z"/><path fill="#75331f" d="M0 0h68a46 46 0 0 0-46 46v44H0z"/><path fill="#d88b59" d="m36 90 84-40v40z"/><path fill="#48281e" d="M45 90V79h17V68h17V57h17V46h24v44z"/></svg>,
  <span className="pd-type">Aa</span>,
  <span className="pd-palette">{['#243b33','#6e7a62','#f5f3ed','#cfaa7d','#974526'].map(color => <i key={color} style={{background: color}} />)}</span>,
  <svg aria-hidden="true" viewBox="0 0 120 90" stroke="#f5f3ed" fill="none"><path strokeWidth="2" d="M17 12h86v66H17V12m31 0v33H17m63 33V48h23M48 78V59m14-14h18V12"/><path d="M21 17h22v23H21zm64 37h13v19H85zM48 45v14a14 14 0 0 0 14-14M9 6h102M9 84h102" opacity=".6"/>{range(9).map(i => <path key={i} d={`M${18+i*3} 60v16`}/>)}</svg>,
  <span className="pd-brand">Aangan</span>,
  <svg aria-hidden="true" viewBox="0 0 120 90" fill="none" stroke="#71371d">{range(12).map(i => <path key={i} d={`M${5+i*4} 95V60a${55-i*4} ${55-i*4} 0 0 1 ${110-i*8} 0v35`}/>)}</svg>,
  <span className="pd-slats" />,
  <svg aria-hidden="true" viewBox="0 0 120 90"><circle cx="60" cy="45" r="34" fill="#92caff"/><path d="M0 63 55 38 100 68 120 59V90H0" fill="#91442d"/><path d="m0 73 39-12 26 6 55-30v53H0" fill="#2e3e30"/><path d="M55 90 92 59 65 90" fill="#f6ddaf"/></svg>,
  <svg aria-hidden="true" viewBox="0 0 120 90" fill="none" stroke="#e6d9ae">{range(24).map(i => <ellipse key={i} rx="9" ry="21" cx="60" cy="29" transform={`rotate(${i*15} 60 45)`}/>)}</svg>,
]

function Board({ active, reduced }: Scene) {
  const grid = useRef<HTMLDivElement>(null)
  const sequence = useRef(0)
  const swap = (a: number, b: number) => {
    const cells = Array.from(grid.current!.children) as HTMLElement[]
    const before = reduced ? null : Flip.getState(cells)
    const first = cells[a]!
    const second = cells[b]!
    const order = first.style.order
    first.style.order = second.style.order
    second.style.order = order
    if (before) Flip.from(before, { duration: .6, ease: 'power3.out', simple: true })
  }
  const springs = useSprings(9, range(9).map(i => ({
    from: { x: (i%3-1)*340, y: i%2 ? 370 : -370, rotate: i%2 ? 20 : -20 },
    x: 0, y: 0, rotate: 0, delay: reduced ? 0 : i*70,
    config: { mass: 2.4, tension: 120, friction: 34 }, immediate: reduced,
  })))
  useEffect(() => {
    const cells = Array.from(grid.current!.children)
    return () => { Flip.killFlipsOf(cells) }
  }, [])
  useEffect(() => {
    if (!active || reduced) return
    const board = grid.current!
    const loop = gsap.timeline({ repeat: -1 }).call(() => {
      if (board.matches(':hover, :focus-within')) return
      const n = sequence.current++ % 8
      const a = [0, 5, 2, 3, 7, 8, 1, 6][n]!
      swap(a, (a+4)%9 === 4 ? 8 : (a+4)%9)
    }, [], 3)
    return () => { loop.kill() }
  }, [active, reduced])
  return <div className="pd-board" ref={grid}>
    {tiles.map((art, i) => <div key={i} style={{ order: i }}>
      <animated.div style={springs[i]}>
        <button type="button" aria-label={`Swap moodboard tile ${i+1} with the center`} onClick={() => {
          const center = Array.from(grid.current!.children).findIndex(el => (el as HTMLElement).style.order === '4')
          swap(i, center === i ? (i+1)%9 : center)
        }}>{art}</button>
      </animated.div>
    </div>)}
  </div>
}

const fabrics = [
  ['Clay', '#d2e6ff', '#c6663a', '#62200e'],
  ['Moss', '#d7dda9', '#7c8961', '#253328'],
  ['Linen', '#d2e6ff', '#d6b88c', '#77513a'],
] as const

function Chair({ active, reduced }: Scene) {
  const [choice, select] = useState(0)
  const id = useId()
  const [name, light, mid, dark] = fabrics[choice]!
  const colors = useSpring({ light, mid, dark, immediate: reduced, config: { tension: 280, friction: 32 } })
  const scene = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (reduced || !active) return
    const context = gsap.context(() => {
      gsap.fromTo('.pd-halo', {scale:.85}, {scale:1, duration:3, yoyo:true, repeat:-1, ease:'sine.inOut'})
      gsap.fromTo('.pd-dust circle', {y: 0}, { y: -310, duration: i => 22+i%19, repeat:-1, ease:'none', stagger: -.27 })
      gsap.to('.pd-dust circle', { x: i => i%2 ? 8 : -8, yoyo:true, repeat:-1, duration: 3, ease:'sine.inOut' })
    }, scene)
    return () => context.revert()
  }, [active, reduced])
  return <div className="pd-studio" ref={scene}>
    <div className="pd-halo" style={{color:mid}}/>
    <svg viewBox="0 0 500 380" aria-hidden="true">
      <defs>
        <linearGradient id={id+'cloth'} x2=".35" y2="1">
          <animated.stop stopColor={colors.light}/><animated.stop offset=".4" stopColor={colors.mid}/><animated.stop offset="1" stopColor={colors.dark}/>
        </linearGradient>
        <linearGradient id={id+'wood'} x2="1" y2=".15"><stop stopColor="#421e0d"/><stop offset=".4" stopColor="#cd8350"/><stop offset="1" stopColor="#582610"/></linearGradient>
        <pattern id={id+'weave'} width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1h2M2 2h1" stroke="#fff" opacity=".17"/></pattern>
        <radialGradient id={id+'shade'}><stop stopColor="#050916"/><stop offset="1" stopColor="#050916" stopOpacity="0"/></radialGradient>
      </defs>
      <g className="pd-dust" fill="#d2e6ff">{range(40).map(i => <circle key={i} cx={90+(i*71)%320} cy={24+(i*53)%300} r={.8+i%4*.3} opacity={.25+i%5*.12}/>)}</g>
      <ellipse cx="250" cy="288" rx="166" ry="22" fill={`url(#${id}shade)`}/>
      <g fill={`url(#${id}wood)`}>
        {[150,194,306,350].map(x => <path key={x} transform={`translate(${x} 227) scale(${x>250?-1:1} 1)`} d={`M-9 0H9L-4 ${x===150||x===350?65:49}h-8Z`}/>)}
      </g>
      <g fill={`url(#${id}cloth)`} stroke="#2b0907" strokeOpacity=".28">
        <path d="M140 199Q124 95 155 71C183 43 316 43 345 71Q376 95 360 199Z"/>
        <path d="M167 187Q146 100 173 82C196 63 304 63 327 82Q354 100 333 187Z"/>
        <path d="M132 191H368V224Q368 251 335 251H165Q132 251 132 224Z"/>
        <path d="M155 194Q158 172 188 170Q250 165 312 170Q342 172 345 194V207Q345 224 328 224H172Q155 224 155 207Z"/>
        {[false,true].map(mirror => <g key={String(mirror)} transform={mirror?'translate(500 0) scale(-1 1)':undefined}>
          <path d="M119 211 109 157C104 119 156 114 162 152L171 218Q172 243 145 243Q121 240 119 211Z"/>
          <path d="M123 212 114 160C110 126 151 123 156 155L166 216Q167 237 146 237Q127 236 123 212Z" fill="none" stroke="#fff" strokeOpacity=".35"/>
        </g>)}
        <path d="M169 200Q250 196 331 200M174 87Q250 59 326 87" fill="none" stroke="#fff" strokeOpacity=".4"/>
        <path fill={`url(#${id}weave)`} stroke="none" d="M118 211 109 157Q106 131 138 127Q138 51 250 51Q362 51 362 127Q394 131 391 157L382 211Q381 251 335 251H165Q119 251 118 211Z"/>
      </g>
    </svg>
    <div className="pd-fabrics" role="group" aria-label="Upholstery color">
      {fabrics.map(([label, , color], i) => <button key={label} type="button" aria-pressed={choice===i} aria-label={label} onClick={() => select(i)}><i style={{backgroundColor:color}}/></button>)}
      <span>{name}</span>
    </div>
  </div>
}

function Replay() {
  return <svg className="pd-replay" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>
}

function Mesa({ active, reduced }: Scene) {
  const stage = useRef<HTMLButtonElement>(null)
  const [play, replay] = useState(0)
  useLayoutEffect(() => {
    if (reduced || !active) return
    const spin = gsap.to(stage.current!.querySelector('.pd-rays'), { rotation:360, repeat:-1, duration:100, ease:'none' })
    return () => { spin.revert() }
  }, [active, reduced])
  useLayoutEffect(() => {
    if (reduced) return
    const context = gsap.context(() => {
      gsap.fromTo('.pd-flash', {scale:0, opacity:1}, {scale:1.4, opacity:0, duration:.7, ease:'expo.out'})
      gsap.from('.pd-word i', {yPercent:-120, duration:.52, stagger:.06, ease:'power4.out'})
      gsap.to('.pd-word', {y:2, delay:.42, repeat:7, yoyo:true, duration:.03})
    }, stage)
    return () => context.revert()
  }, [play, reduced])
  return <button className="pd-mesa" type="button" ref={stage} aria-label={reduced?'Change Mesa colors':'Replay Mesa reveal'} onClick={()=>replay(n=>n+1)}>
    <span className="pd-rays"/><span className="pd-flash"/>
    <span className="pd-word" style={{color:play%2?'#d2e6ff':'white'}}>{[...'MESA'].map(c=><i key={c}>{c}</i>)}</span>
    <Replay/>
  </button>
}

function Trace({reduced}:Scene){
 const [choice,select]=useState(0)
 const frames=[
  ['0 ms','7E0','03 22 F1 90','The tester requests the vehicle identification number (F190).'],
  ['8 ms','7E8','03 7F 22 78','The control unit needs more time to respond.'],
  ['36 ms','7E8','03 7F 22 31','The control unit rejects the request as out of range.']
 ]
 const springs=useSprings(frames.length,frames.map((_,i)=>({scaleX:i===choice?1:0,config:{tension:390,friction:27,clamp:true},immediate:reduced})))
 return <div className="pd-flow">
  <div aria-hidden="true"><span>Time</span><span>CAN ID</span><span>Data (hex)</span></div>
  {frames.map(([time,id,data],i)=><button type="button" key={time} onClick={()=>select(i)} aria-pressed={i===choice}><span>{time}</span><span>{id}</span><span>{data}</span><animated.i style={springs[i]}/></button>)}
  <p aria-live="polite">{frames[choice][3]}</p>
 </div>
}
const sketch='M38 150Q18 96 55 61T166 17Q173 85 134 128T38 150Z'
const mark='M38 150C-10 20 140 54 166 17C176 158 88 185 38 150Z'
function Leaf({reduced,active}:Scene){
 const [done,toggle]=useState(true)
 const ref=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>{
   if(reduced)return
   const ctx=gsap.context(()=>{
    gsap.fromTo('.pd-leafShape',{morphSVG:done?sketch:mark,fill:done?'transparent':'#92caff'},{morphSVG:done?mark:sketch,fill:done?'#92caff':'transparent',duration:1.2,ease:'wipe'})
    gsap.from('.pd-vein',{drawSVG:0,duration:1,ease:'rule'})
   },ref)
   return ()=>ctx.revert()
 },[done,reduced])
 useLayoutEffect(()=>{
   if(reduced||!active)return
   const tween=gsap.to(ref.current!.querySelector('.pd-tip'),{motionPath:{path:'M38 150 Q69 93 134 61'},repeat:-1,yoyo:true,duration:4,ease:'sine.inOut'})
   return ()=>{tween.revert()}
 },[active,reduced])
 return <button ref={ref} className="pd-leaf" onClick={()=>toggle(!done)} aria-label={done?'Show sketch':'Show finished leaf'}>
  <svg aria-hidden="true" viewBox="0 0 200 200" fill="none" strokeWidth="2">
   <path className="pd-leafShape" d={done?mark:sketch} stroke="#d2e6ff" fill={done?'#92caff':'transparent'}/>
   <path className="pd-vein" d="M38 150Q69 93 134 61M64 113L60 82M86 94L127 103" stroke={done?'#611e04':'white'}/>
   <circle className="pd-tip" r="4" fill="white"/>
  </svg><Replay/>
 </button>
}
const scenes=[Board,Chair,Mesa,Trace,Leaf]
export default function Demo({index,reduced}:{index:number;reduced:boolean}){
 const Scene=scenes[index]
 const container=useRef<HTMLDivElement>(null)
 const [active,setActive]=useState(false)
 const [arrived,arrive]=useState(false)
 useLayoutEffect(()=>{
  const box=container.current!
  let visible=false
  const sync=()=>setActive(visible&&!document.hidden)
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
  observer.observe(box)
  document.addEventListener('visibilitychange',sync)
  const trigger=ScrollTrigger.create({trigger:box,start:'top 85%',once:true,onEnter:()=>arrive(true)})
  return ()=>{observer.disconnect();trigger.kill();document.removeEventListener('visibilitychange',sync)}
 },[])
 return <div ref={container} className="demo">{(arrived||reduced)&&<Scene reduced={reduced} active={active}/>}</div>
}
