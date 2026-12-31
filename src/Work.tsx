import {useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {projects,github} from './content'
import {Arrow} from './Hero'
import Demo from './Demos'
import './work.css'

type Selection={index:number,mode:'watch'|'details'}

function ProjectDialog({selection,close,reduced}:{selection:Selection,close:()=>void,reduced:boolean}){
 const dialog=useRef<HTMLDialogElement>(null)
 const {index,mode}=selection
 const p=projects[index]
 useLayoutEffect(()=>{
  const el=dialog.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return createPortal(<dialog aria-label={p.title+' '+mode} ref={dialog} data-lenis-prevent="" onCancel={close}
   className={'projectDialog '+mode} onClick={event=>{if(event.target===event.currentTarget)close()}}>
   <div className="dialogPanel">
    <button className="closeProject" aria-label="Close project" onClick={close}>×</button>
    {mode==='watch'?<video controls autoPlay muted playsInline loop aria-label={p.title+' silent walkthrough'} src={'/'+p.clip+'.mp4'} poster={'/'+p.clip+'.jpg'}/>:
     <div className="detailContent">
      <div><h2>{p.title}</h2><p>{p.desc}</p>
       <p className="tools">{p.tools}</p>
       <a href={github+'/'+p.repo} target="_blank" rel="noreferrer" className="lineLink">View code <Arrow/></a>
      </div>
      <figure><Demo index={index} reduced={reduced}/><figcaption>{p.hint}</figcaption></figure>
     </div>}
   </div>
 </dialog>,document.body)
}

export default function Work({reduced}:{reduced:boolean}){
 const [selection,select]=useState<Selection|null>(null)
 return <div id="work" role="region" aria-label="Selected work">
  {projects.map((p,i)=><section className="chapter" key={p.clip} id={'stage-'+(i+1)} aria-label={p.title}>
   <div className="screen">
    <div className="credits">
     <div className="projectInfo">
      <p className="reelLabel"><span>Selected work</span> {p.type}{i===3?' · Sample trace':i===4?' · Sample data':i===0?' · Demo':''}</p>
      <h2>{p.title}</h2>
      <p className="kind">{p.caption}</p>
      <div className="projectActions">
       <button className="pill watchButton" onClick={()=>select({index:i,mode:'watch'})}><svg aria-hidden="true" viewBox="0 0 18 18" width="16" fill="currentColor"><path d="M3 1 16 9 3 17Z"/></svg><span>Watch preview</span></button>
       <button className="lineLink more" onClick={()=>select({index:i,mode:'details'})}>Details <span aria-hidden="true">+</span></button>
       <a className="lineLink" target="_blank" rel="noreferrer" href={p.url||github+'/'+p.repo}>{p.url?'Visit website':'View code'} <Arrow/></a>
      </div>
     </div>
     <div className="reelGuide">
      <a className="nextFilm" href={i+1<projects.length?'#stage-'+(i+2):'#process'}>
       <span>Next</span> {projects[i+1]?.title??'How I work'} <Arrow down/>
      </a>
      <div className="reelIndex" aria-label="Choose project" role="group">
      {projects.map((other,j)=><a key={other.clip} href={'#stage-'+(j+1)} aria-current={i===j?'step':undefined} aria-label={'Show '+other.title}><span>0{j+1}</span></a>)}
      </div>
     </div>
    </div>
   </div>
  </section>)}
  {selection&&<ProjectDialog selection={selection} close={()=>select(null)} reduced={reduced}/>}
 </div>
}
