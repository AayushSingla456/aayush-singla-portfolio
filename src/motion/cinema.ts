import {gsap} from './gsap'

export function cinema(){
 const departure=gsap.timeline({scrollTrigger:{trigger:'#home',start:'top top',end:'55% top',scrub:.16}})
 departure.to('.heading',{opacity:0,yPercent:-14,ease:'power1.in',duration:.84},0)
   .to('.film video[data-clip=eclipse]',{scale:1.17,transformOrigin:'50% 38%',ease:'power1.inOut',duration:1},0)
 gsap.to('.readProgress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:true}})
 gsap.utils.toArray<HTMLElement>('.chapter').forEach(chapter=>{
  const copy=chapter.querySelector('.credits')!
  gsap.timeline({scrollTrigger:{trigger:chapter,start:'top 52%',end:'top 15%',scrub:.1}})
   .fromTo(copy,{autoAlpha:0,y:24},{autoAlpha:1,y:0,ease:'power2.out'})
  const exit=chapter.nextElementSibling||document.querySelector('#process')!
  gsap.to(chapter.querySelector('.screen'),{autoAlpha:0,y:-32,ease:'power1.in',scrollTrigger:{trigger:exit,start:'top 77%',end:'top 53%',scrub:.1}})
 })
 gsap.from('.layers>g',{y:i=>110-i*40,opacity:0,stagger:.08,duration:1,ease:'power3.out',clearProps:'opacity',scrollTrigger:{trigger:'#skills',start:'top 76%',once:true}})
 gsap.fromTo('.resumeGrid',{'--progress':0},{'--progress':1,scrollTrigger:{trigger:'.resumeGrid',start:'top 95%',end:'bottom 78%',scrub:.45}})
 for(const selector of ['#skills li','.bio p','.resumeGrid article','#contact form>*','#contact .inside>div>p']){
  gsap.utils.toArray<HTMLElement>(selector).forEach(el=>{
   gsap.from(el,{opacity:0,y:12,duration:.48,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:el,start:'top bottom+=60',once:true}})
  })
 }
 gsap.from('form',{clipPath:'inset(0 0 100% 0 round 24px)',duration:.55,ease:'power3.out',clearProps:'clipPath',scrollTrigger:{trigger:'form',start:'top 94%',once:true}})
}
