import {useRef,useLayoutEffect} from 'react'
import {Mesh,PerspectiveCamera,Scene,ShaderMaterial,TorusKnotGeometry,WebGLRenderer} from 'three'
import {gsap} from './motion/gsap'

const vertexShader=`
 varying vec3 N,P;
 varying vec2 st;
 uniform float time;
 void main(){
   st=uv;
   float swell=.065*sin(uv.x*18.84956-time*1.6);
   vec4 view=modelViewMatrix*vec4(position+normal*swell,1.);
   N=normalMatrix*normal;
   P=view.xyz;
   gl_Position=projectionMatrix*view;
 }`
const fragmentShader=`
 varying vec3 N,P;
 varying vec2 st;
 uniform float time;
 float band(float d,float width){return exp(-d*d*width);}
 void main(){
   vec3 v=normalize(-P), n=normalize(N);
   float x=st.x*6.2831853*128.-time*2.;
   float aa=1.-smoothstep(1.,4.,fwidth(x));
   vec3 tangent=normalize(cross(n,dFdy(P)*dFdx(st.x)-dFdx(P)*dFdy(st.x)));
   vec3 r=reflect(-v,normalize(n+tangent*.115*cos(x)*aa));
   float a=r.y+.26*r.x+.12*sin(5.*r.x+time*.6);
   float rim=pow(1.-max(0.,dot(n,v)),2.);
   vec3 blue=vec3(.14,.36,1.), ice=vec3(.79,.92,1.);
   vec3 c=vec3(.027,.046,.115)+blue*(.2+.32*r.x+.3*r.z);
   c+=ice*(band(a-.53,12.)*.95+band(a-.16,950.)*.74+band(a+.84,90.)*.77);
   c+=vec3(.38,.26,.96)*band(a+.51,33.)+blue*band(r.x+.7,35.);
   c+=ice*(rim*.89+band(r.x-.78,230.)*.79);
   c*=1.-aa*.52*pow(.5+.5*sin(x),5.);
   c*=smoothstep(-10.,-5.,P.z)*.65+.45;
   gl_FragColor=vec4(c,1.);
 }`

export default function Sculpture({reduced}:{reduced:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const canvas=ref.current!
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl){canvas.classList.add('wire');return}
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new Scene(),camera=new PerspectiveCamera(34,1,.1,20)
  camera.position.z=7.4
  const time={value:0}
  const material=new ShaderMaterial({vertexShader,fragmentShader,uniforms:{time}})
  const shape=new Mesh(new TorusKnotGeometry(1,.395,512,64,2,3),material)
  scene.add(shape)
  const state={zoom:1,turn:0}
  const intro=reduced?null:gsap.from(state,{zoom:.48,turn:-1.6,duration:1.85,ease:'power3.out'})
  let visible=true,x=0,y=0,tx=0,ty=0,progress=0
  const draw=()=>{
   const t=time.value
   shape.rotation.set(.38+.42*Math.sin(.47*t)+y,.32+.43*Math.cos(t*.3)+x+progress, state.turn+.21*t-.42+progress*1.6)
   shape.scale.setScalar(state.zoom*(1+progress*.42))
   renderer.render(scene,camera)
  }
  const tick=(_:number,dt:number)=>{
   if(!visible||document.hidden||reduced)return
   const step=Math.min(.05,dt*.001),k=1-Math.exp(-5*step)
   time.value+=step
   x+=(tx-x)*k;y+=(ty-y)*k
   progress+=(Math.min(1,scrollY/innerHeight)-progress)*k
   draw()
  }
  const move=(e:PointerEvent)=>{tx=(e.clientX/innerWidth-.5)*1.18;ty=(e.clientY/innerHeight-.5)*.95}
  const size=new ResizeObserver(()=>{
   const w=Math.min(1100,Math.round(canvas.clientWidth*devicePixelRatio))
   renderer.setSize(w,w,false);draw()
  })
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting})
  observer.observe(canvas);size.observe(canvas)
  if(!reduced){gsap.ticker.add(tick);window.addEventListener('pointermove',move)}
  return ()=>{observer.disconnect();size.disconnect();intro?.kill();gsap.ticker.remove(tick);window.removeEventListener('pointermove',move);shape.geometry.dispose();material.dispose();renderer.dispose()}
 },[reduced])
 return <canvas className="sculpture" ref={ref} aria-hidden="true"/>
}
