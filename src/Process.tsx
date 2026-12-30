import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Flip } from 'gsap/Flip'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { gsap, ScrollTrigger } from './motion/gsap'
import './process.css'

const stages = [
  {
    name: 'Preparation', subtitle: 'research, inspiration',
    work: 'I walk through your current site with you and map the steps from a first visit to a booking or enquiry.',
    scope: 'Depends on how much content and customer feedback we have to review.',
    exercise: 'Show me where a visitor gets stuck on your site.',
  },
  {
    name: 'Incubation', subtitle: 'letting ideas simmer',
    work: 'I sketch different routes through the site, then revisit them with your content and technical constraints in mind.',
    scope: 'Varies with the number of user journeys and integrations to explore.',
    exercise: 'Pick one step you’d love to remove from your enquiry form.',
  },
  {
    name: 'Illumination', subtitle: 'the aha moment',
    work: 'I turn the most promising idea into a working prototype so you can try the key interaction on your phone.',
    scope: 'Depends on whether the prototype needs live data or sample content.',
    exercise: 'Try the prototype with one hand and flag any awkward taps.',
  },
  {
    name: 'Evaluation', subtitle: 'reflect & choose',
    work: 'We compare the prototype against your original goal. I check keyboard access, mobile performance and technical risks.',
    scope: 'Varies with the number of flows to check and people reviewing them.',
    exercise: 'Ask someone to find your main service without any hints.',
  },
  {
    name: 'Elaboration', subtitle: 'refine & execute',
    work: 'I build the agreed pages, connect your tools and check the site across devices. At handoff, I show you how to update it.',
    scope: 'Depends on the page templates, integrations and content to migrate.',
    exercise: 'Send a test enquiry and check which inbox receives it.',
  },
]

function diagram(width: number, height: number) {
  const vertical = width < 768
  const length = vertical ? height : width
  const span = vertical ? width : height
  const mid = span / 2
  const point = (x: number, y: number) => vertical ? `${y} ${x}` : `${x} ${y}`
  let route = `M${point(0, mid)}`
  const rings = [0.1, 0.28, 0.5, 0.72, 0.9].map((at, i) => {
    const x = length * at
    const rx = length * [0.07, 0.088, 0.11, 0.088, 0.07][i]
    const ry = mid * [0.46, 0.72, 1.18, 0.72, 0.46][i]
    const start = point(x - rx, mid)
    const end = point(x + rx, mid)
    const arc = (upper: boolean) =>
      `A${point(rx, ry)} 0 0 ${upper !== vertical ? 1 : 0} ${end}`
    const upper = i % 2 === 0
    route += ` L${start} ${arc(upper)}`
    const size = Math.min(ry, mid - (vertical ? 26 : 44)) * 2
    const depth = 2 * rx + 16
    return {
      x, rx, start, end,
      solid: `M${start} ${arc(upper)}`,
      other: `M${start} ${arc(!upper)}`,
      box: vertical
        ? { left: mid, top: x, width: size, height: depth }
        : { left: x, top: mid, width: depth, height: size },
    }
  })
  return { rings, vertical, length, route: route + ` L${point(length, mid)}`, axis: `M${point(0, mid)} L${point(length, mid)}` }
}

function useDiagram() {
  const root = useRef<HTMLElement>(null)
  const [layout, setLayout] = useState(() => diagram(1440, 900))
  useLayoutEffect(() => {
    const el = root.current!
    let w = 0, h = 0
    const measure = () => {
      if (w === el.clientWidth && h === el.clientHeight) return
      w = el.clientWidth
      h = el.clientHeight
      if (w && h) setLayout(diagram(w, h))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { root, layout }
}

export default function Process({ reduced }: { reduced: boolean }) {
  const { root, layout } = useDiagram()
  const { rings, vertical, length, route, axis } = layout
  const dialog = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const [pinned, setPinned] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const restoring = useRef(false)
  const arrived = useRef(false)
  const stage = active === null ? null : stages[active]
  const buttonAt = useCallback((i: number) =>
    root.current!.querySelectorAll<HTMLButtonElement>('.proc-hit')[i], [root])

  useLayoutEffect(() => {
    const section = root.current!
    const tail = section.querySelectorAll<SVGCircleElement>('.proc-comet circle')
    const rest = rings[2].start.split(' ').map(Number)
    if (reduced) {
      arrived.current = true
      tail.forEach(dot => dot.setAttribute('transform', `translate(${rest[0]} ${rest[1]})`))
      return
    }
    const path = MotionPathPlugin.getRawPath(route)
    MotionPathPlugin.cacheRawPathMeasurements(path, 32)
    const distance = section.querySelector<SVGPathElement>('.proc-route')!.getTotalLength()
    const clock = { progress: 0 }
    const paint = () => {
      tail.forEach((dot, i) => {
        const p = MotionPathPlugin.getPositionOnPath(path, Math.max(0, clock.progress - (10 - i) * 4 / distance))
        dot.setAttribute('transform', `translate(${p.x} ${p.y})`)
      })
    }
    let visible = false
    let ready = arrived.current
    const loop = gsap.timeline({ paused: true, repeat: -1 })
    const sync = () => loop.paused(!visible || !ready || document.hidden)
    const context = gsap.context(() => {
      paint()
      loop.to(clock, { progress: 1, duration: 9, ease: 'none', onUpdate: paint }, 0)
      const intro = gsap.timeline({ paused: true, onComplete: () => {
        ready = true
        sync()
      } })
      if (!ready) {
        intro.from('.proc-axis', { clipPath: vertical ? 'inset(0 0 100% 0)' : 'inset(0 100% 0 0)', duration: 1.4, ease: 'none' }, 0)
          .from('.proc-ghost', { opacity: 0, y: vertical ? 24 : 40, duration: 1, ease: 'power3.out' }, 0)
          .from('.proc-comet', { opacity: 0, duration: 0.2 }, 1.4)
      }
      let traveled = 0
      let last = 0
      rings.forEach(({ x, rx }, i) => {
        const group = section.querySelectorAll<SVGGElement>('.proc-ring')[i]
        const badge = buttonAt(i).querySelector('.proc-number')!
        const arc = group.querySelector<SVGPathElement>('.proc-arc')!
        const arcLength = arc.getTotalLength()
        traveled += x - rx - last
        const pass = 9 * (traveled + 0.18 * arcLength) / distance
        loop.fromTo(group.querySelectorAll('.proc-flare'), { opacity: 0 }, {
          opacity: 1, duration: 0.3, repeat: 1, yoyo: true, ease: 'sine.inOut',
        }, pass)
          .fromTo(badge.querySelector('i'), { opacity: 0.8, scale: 1 }, {
            opacity: 0, scale: 3, duration: 0.6, immediateRender: false,
          }, pass)
        traveled += arcLength
        last = x + rx
        if (ready) return
        const t = i * 0.16
        intro.from(group.querySelectorAll('.proc-arc'), { drawSVG: '0%', duration: 0.9, ease: 'power3.inOut' }, t)
          .from(badge, { scale: 0, duration: 0.45, ease: 'back.out(1.8)' }, t + 0.35)
          .from(buttonAt(i).querySelector('.proc-name span'), { yPercent: 110, duration: 0.7, ease: 'expo.out' }, t + 0.15)
          .from(buttonAt(i).querySelector('.proc-sub'), { opacity: 0, duration: 0.4 }, t + 0.4)
        if (i !== 2) intro.from(group.querySelector('.proc-dotted'), { opacity: 0, duration: 0.65 }, t)
        group.querySelectorAll('.proc-port').forEach((port, j) => {
          intro.from(port, { scale: 0, transformOrigin: 'center', ease: 'back.out(2)', duration: 0.36 },
            1.4 * (x + (j ? rx : -rx)) / length)
        })
      })
      if (!ready) ScrollTrigger.create({
        trigger: section, start: 'top 75%', once: true,
        onEnter: () => { arrived.current = true; intro.play() },
      })
      gsap.to('.proc-ghost', {
        x: vertical ? '-3.6vw' : '-6vw', ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      })
    }, section)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.1
      sync()
    }, { threshold: 0.1 })
    observer.observe(section)
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      observer.disconnect()
      loop.revert()
      context.revert()
    }
  }, [layout, reduced, root, rings, route, length, vertical, buttonAt])

  const cancelClose = () => window.clearTimeout(timer.current)
  const close = useCallback((restore = false) => {
    window.clearTimeout(timer.current)
    if (restore && active !== null) {
      restoring.current = true
      buttonAt(active).focus({ preventScroll: true })
      restoring.current = false
    }
    setActive(null)
    setPinned(false)
  }, [active, buttonAt])
  const leave = () => {
    cancelClose()
    if (!pinned) timer.current = window.setTimeout(() => close(), 200)
  }
  const preview = (i: number) => {
    cancelClose()
    if (!pinned && !restoring.current) setActive(i)
  }
  useEffect(() => cancelClose, [])

  useLayoutEffect(() => {
    if (active === null) return
    const card = dialog.current!
    const trigger = buttonAt(active)
    const badge = trigger.querySelector('.proc-number')!
    const position = () => {
      const r = trigger.getBoundingClientRect()
      const w = card.offsetWidth, h = card.offsetHeight
      const top = vertical ? (active < 2 ? r.bottom + 6 : r.top - h - 6) : r.top + (r.height - h) / 2
      const left = vertical ? (innerWidth - w) / 2 : active < 3 ? r.right + 6 : r.left - w - 6
      card.style.top = `${Math.max(12, Math.min(innerHeight - h - 12, top))}px`
      card.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, left))}px`
      if (r.bottom < 0 || r.top > innerHeight) close()
    }
    position()
    const animation = reduced ? gsap.from(card, { opacity: 0, duration: 0.15 }) :
      Flip.from(Flip.getState(badge), { targets: card, scale: true, duration: 0.42, ease: 'power3.out' })
    window.addEventListener('scroll', position, { passive: true })
    window.addEventListener('resize', position)
    return () => {
      animation.revert()
      window.removeEventListener('scroll', position)
      window.removeEventListener('resize', position)
    }
  }, [active, buttonAt, close, reduced, vertical, layout])

  useLayoutEffect(() => {
    if (active === null) return
    const card = dialog.current!
    if (pinned) card.querySelector('a')?.focus({ preventScroll: true })
    const outside = (event: Event) => {
      const target = event.target as Node
      if (!card.contains(target) && !buttonAt(active).contains(target)) close()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(card.contains(document.activeElement))
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
    }
  }, [active, pinned, buttonAt, close])

  const state = (i: number) => active === null ? '' : active === i ? ' is-lit' : ' is-dim'
  return (
    <section id="process" data-ground="1" ref={root} aria-labelledby="proc-heading">
      <h2 id="proc-heading">My process</h2>
      <div className="proc-ghost" aria-hidden="true">Process</div>
      <svg className="proc-map" aria-hidden="true" width="100%" height="100%" fill="none">
        <defs>
          <linearGradient id="proc-fire" x2={vertical ? '0%' : '100%'} y2={vertical ? '100%' : '0%'}>
            <stop stopColor="var(--orange)" />
            <stop offset=".42" stopColor="var(--amber)" />
            <stop offset=".69" stopColor="#fff4d6" />
            <stop offset="1" stopColor="var(--orange)" stopOpacity="0" />
          </linearGradient>
          <path className="proc-route" d={route} />
        </defs>
        <g className="proc-axis"><path d={axis} stroke="white" strokeOpacity=".35" strokeDasharray="1 5" /></g>
        {rings.map((ring, i) => (
          <g key={i} className={'proc-ring' + state(i)}>
            {i !== 2 && <path className="proc-dotted" d={ring.other} stroke="white" strokeOpacity=".25" strokeDasharray="1 4" />}
            {(i === 2 ? [ring.solid, ring.other] : [ring.solid]).map((d, j) => (
              <g key={j}>
                <path className="proc-arc" d={d} stroke="url(#proc-fire)" />
                <path className="proc-flare" d={d} stroke="url(#proc-fire)" />
              </g>
            ))}
            {[ring.start, ring.end].map(p => (
              <g key={p} transform={`translate(${p})`}><circle className="proc-port" r="4.5" fill="white" /></g>
            ))}
          </g>
        ))}
        <g className="proc-comet">
          {Array.from({ length: 11 }, (_, i) => (
            <circle key={i} r={1 + i * 0.4} fill={i === 10 ? 'white' : 'var(--amber)'} opacity={(i + 1) / 11} />
          ))}
        </g>
      </svg>
      {stages.map((s, i) => (
        <button key={s.name} type="button" style={rings[i].box} className={'proc-hit' + state(i)}
          aria-haspopup="dialog" aria-expanded={active === i} aria-controls={active === i ? 'proc-details' : undefined}
          aria-label={`${i + 1}. ${s.name} (${s.subtitle})`}
          onPointerEnter={e => { if (e.pointerType === 'mouse') preview(i) }}
          onPointerLeave={e => { if (e.pointerType === 'mouse' && i === active) leave() }}
          onFocus={() => preview(i)}
          onClick={() => {
            cancelClose()
            if (active === i && pinned) close()
            else { setActive(i); setPinned(true) }
          }}>
          <span className="proc-number" data-flip-id={`proc-${i}`}>{i + 1}<i /></span>
          <span className="proc-name"><span>{s.name}</span></span>
          <span className="proc-sub">({s.subtitle})</span>
        </button>
      ))}
      {stage && active !== null && createPortal(
        <div ref={dialog} role="dialog" aria-labelledby="proc-title" id="proc-details" key={active}
          data-flip-id={`proc-${active}`} data-lenis-prevent=""
          onPointerEnter={cancelClose} onPointerLeave={leave} onFocus={cancelClose}>
          <button className="proc-close" type="button" aria-label="Close details" onClick={() => close(true)}>×</button>
          <h3 id="proc-title">{stage.name}</h3>
          <p>({stage.subtitle})</p>
          <dl>
            <dt>What happens</dt><dd>{stage.work}</dd>
            <dt>Typical length</dt><dd>{stage.scope}</dd>
            <dt>Try this</dt><dd>{stage.exercise}</dd>
          </dl>
          <a href="#contact" onClick={() => close()}>Discuss your project <span aria-hidden="true">↓</span></a>
        </div>, document.body,
      )}
    </section>
  )
}
