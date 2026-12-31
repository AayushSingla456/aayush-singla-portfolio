import {gsap} from './gsap'

export function cinema(){
 gsap.to('.readProgress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:true}})
 gsap.utils.toArray<HTMLElement>('.chapter').forEach(chapter=>{
  const copy=chapter.querySelector('.credits')!
  gsap.timeline({scrollTrigger:{trigger:chapter,start:'top 52%',end:'top 15%',scrub:.1}})
   .fromTo(copy,{autoAlpha:0,y:24},{autoAlpha:1,y:0,ease:'power2.out'})
  const exit=chapter.nextElementSibling||document.querySelector('#process')!
  gsap.to(chapter.querySelector('.screen'),{autoAlpha:0,y:-32,ease:'power1.in',scrollTrigger:{trigger:exit,start:'top 77%',end:'top 53%',scrub:.1}})
 })
 gsap.from('.proc-ghost',{scale:.56,letterSpacing:'.16em',scrollTrigger:{trigger:'#process',start:'top bottom',end:'center center',scrub:.6}})
 gsap.from('.layers>g',{y:i=>110-i*40,opacity:0,stagger:.08,duration:1,ease:'power3.out',clearProps:'opacity',scrollTrigger:{trigger:'#skills',start:'top 76%',once:true}})
 gsap.to('.layers>g',{x:7,y:-8,stagger:.18,duration:2.1,repeat:-1,yoyo:true,ease:'sine.inOut',scrollTrigger:{trigger:'#skills',toggleActions:'play pause resume pause'}})
 gsap.fromTo('.resumeGrid',{'--progress':0},{'--progress':1,scrollTrigger:{trigger:'.resumeGrid',start:'top 95%',end:'bottom 78%',scrub:.45}})
 for(const selector of ['#skills li','.bio p','.resumeGrid article','#contact form>*','#contact .inside>div>p']){
  gsap.utils.toArray<HTMLElement>(selector).forEach(el=>{
   gsap.from(el,{opacity:0,y:36,rotationX:-16,transformPerspective:700,duration:.8,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:el,start:'top bottom+=60',once:true}})
  })
 }
 gsap.from('form',{clipPath:'inset(0 0 100% 0 round 24px)',duration:1,ease:'power3.inOut',clearProps:'clipPath',scrollTrigger:{trigger:'form',start:'top 94%',once:true}})
}
