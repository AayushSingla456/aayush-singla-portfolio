import { useLayoutEffect, useRef } from 'react'
import { SpringValue } from '@react-spring/web'
import {
  BufferAttribute, BufferGeometry, Camera, DataTexture, LinearFilter,
  Mesh, RedFormat, RepeatWrapping, Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from 'three'
import { gsap, ScrollTrigger } from './motion/gsap'

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * .5 + .5;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`

const fragmentShader = `
  varying vec2 vUv;
  uniform sampler2D uNoise;
  uniform float uW[7], uTime, uAspect, uFlash, uLight;
  uniform vec2 uPool[3], uBody, uWake;

  float noiseAt(vec2 p) {
    vec2 f = fract(p);
    return texture2D(uNoise, (floor(p) + f*f*(3.-2.*f) + .5) / 128.).r;
  }

  float fbm(vec2 p) {
    float n = .54 * noiseAt(p);
    p = p*2.07 + vec2(13., 7.);
    n += .26 * noiseAt(p);
    p = p*2.03 + vec2(5., 23.);
    return n + .135 * noiseAt(p) + .065 * noiseAt(p*2.1);
  }

  float gaussian(vec2 p, vec2 radius) {
    vec2 d = p / radius;
    return exp(-dot(d,d));
  }

  // A broad reflective face, a narrow incandescent lip, then a shadow.
  float fold(float d, float width) {
    float z = d / width;
    float face = 1. / (1. + z*z);
    float lip = 1. / (1. + 75.*z*z);
    return .72*face + .48*lip - .62*exp(-5.*(z-.84)*(z-.84));
  }

  vec3 dye(float heat) {
    vec3 c = mix(vec3(4,7,17), vec3(8,16,39), smoothstep(.03,.33,heat));
    c = mix(c, vec3(14,30,70), smoothstep(.29,.54,heat));
    c = mix(c, vec3(21,49,122), smoothstep(.50,.74,heat));
    c = mix(c, vec3(44,90,217), smoothstep(.69,.94,heat));
    return mix(c, vec3(154,208,255), smoothstep(.93,1.36,heat)) / 255.;
  }

  void main() {
    vec2 uv = vUv;
    vec2 scale = vec2(clamp(uAspect, .6, 2.), 1.);
    vec2 delta = (uv-uBody)*scale;
    uv -= uWake * gaussian(delta, vec2(.29,.22)) * (.38 + delta.y);
    float t = uTime*1.65;
    float phase = uW[2]+2.*uW[3]+3.*uW[4]+4.*uW[5]+5.*uW[6];
    uv.y+=.13*sin(uv.x*4.+phase*1.6+t*.18)+.17*(uv.x-.5)*cos(phase*2.);
    float x = uv.x;
    float y = uv.y;
    float side = abs(2.*x-1.);
    float edge = smoothstep(.26,1.,side);

    // Stretch the noise along the sweep. The two banks converge low
    // behind the cards, then open into a much wider fan on the right.
    float curve = .215 + .22*x + .29*x*x*x + .026*sin(6.*x + .19*t);
    float bank = .16 + .38*pow(max(1.-x,0.),4.) + .023*sin(8.*x-.22*t);
    float d = y - curve;
    vec2 p = vec2(x * (.86 + .45*scale.x), d*3.65) * 1.4;
    float q = fbm(p + t*.04);
    float r = fbm(p + q*1.6 - t*.03);
    float f = fbm(p + r*1.2);
    float warp = .105*(q-.5) + .054*(r-.5) + .017*(f-.5);
    float silk = d + warp;
    float left = y-bank + .56*warp;
    float spread = .048 + .069*edge + .029*q;
    float creases = fold(silk, spread)
      + .72*fold(silk + .13 + .065*sin(4.*x-.15*t) + .045*r, .64*spread)
      + .47*fold(silk - .06 - .10*x*x + .048*f, .35*spread)
      + .84*fold(left,.073)*(1.-smoothstep(.04,.58,x));

    // Finer filaments follow the same folds without regular contour spacing.
    float strand = silk + .033*(f-.5) + .012*sin(32.*silk + 4.*q);
    float veins = noiseAt(vec2(1.6*x-.067*t, strand*56.));
    float glint = noiseAt(vec2(2.2*x-.09*t, strand*147.+veins));
    float fan = exp(-14.*silk*silk) + .65*exp(-39.*left*left)*(1.-x);
    float threads = (veins-.5)*.20 + (glint-.5)*.087 + .16*pow(glint,8.);
    float base = 1.-smoothstep(-.34,.32,silk);
    float heat = .045 + .64*base + .065*x
      + fan*(.12 + .32*(f-.5) + threads) + (.25+.22*edge)*creases
      + .18*edge*(1.-smoothstep(.2,.76,y));

    // Blend palette exposure, light strength and warmth independently.
    float exposure = uW[0] + .88*uW[1] + .64*uW[2] + .44*uW[3]
                   + 1.13*uW[4] + .90*uW[5] + 1.02*uW[6];
    float light = uW[0] + .80*uW[1] + .62*uW[2] + .50*uW[3]
                + 1.15*uW[4] + .81*uW[5] + 1.12*uW[6];
    float warmth = uW[0] + .31*uW[1] + .18*uW[2] + .25*uW[3]
                 + 1.15*uW[4] + .46*uW[5] + 1.53*uW[6];
    float edges = smoothstep(.25,1.,side);
    float mask = mix(1.,edges,uW[1]);
    heat = heat * exposure * mask + .32*uW[1]*edges;
    float core = gaussian(uv-uPool[0],vec2(.265,.202));
    float red = gaussian(uv-uPool[1],vec2(.28,.25))
              + gaussian(uv-uPool[2],vec2(.25,.26));
    float glow = uLight*light*mask;
    vec3 color = dye(heat + glow*(.23*core + .19*red));
    color.g *= .65 + .35*warmth;
    vec3 amber = vec3(.45,.73,1.);
    color += glow * (core*mix(vec3(.1,.22*warmth,.52),amber,uFlash)
                   + red*mix(vec3(.037,.064,.235),amber,uFlash));
    color *= mix(.54,1.,uW[0]*smoothstep(.12,.82,uv.x));
    vec2 corner = vUv*2.-1.;
    color *= 1.-.5*pow(.5*dot(corner,corner),2.);
    vec2 rnd = fract(gl_FragCoord.xy*vec2(.75487766,.56984029));
    color += (rnd.x+rnd.y-1.)*(1.2/255.);
    gl_FragColor = vec4(color,1.);
  }
`

// A repeatable lattice lets the GPU interpolate each noise sample in one fetch.
function noiseTexture() {
  const data = new Uint8Array(128 * 128)
  let seed = 7261
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  const texture = new DataTexture(data, 128, 128, RedFormat)
  texture.magFilter = texture.minFilter = LinearFilter
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.needsUpdate = true
  return texture
}

export default function Field({reduced}:{reduced:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  useLayoutEffect(()=>{
    const canvas=ref.current!
    const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false})
    if(!gl){canvas.classList.add('no-gl');return}
    const renderer=new WebGLRenderer({canvas,context:gl,alpha:false,antialias:false})
    const geometry=new BufferGeometry()
    geometry.setAttribute("position",new BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3))
    const tex=noiseTexture(),scene=new Scene(),camera=new Camera()
    const pools=[new Vector2(),new Vector2(),new Vector2()]
    const target=new Vector2(.5,.5),lead=target.clone(),body=target.clone(),wake=new Vector2()
    const weights=new Float32Array(7)
    const springs=Array.from(weights,(_,i)=>new SpringValue(i===0?1:0))
    const uniforms={uTime:{value:0},uAspect:{value:1},uLight:{value:1},uFlash:{value:0},uNoise:{value:tex},uW:{value:weights},uBody:{value:body},uWake:{value:wake},uPool:{value:pools}}
    const material=new ShaderMaterial({vertexShader,fragmentShader,depthTest:false,depthWrite:false,uniforms})
    const mesh=new Mesh(geometry,material)
    mesh.frustumCulled=false
    scene.add(mesh)
    let chapter=-1,interval=0,last=-1,t=0,dirty=true,tracking=false,scroll=0,contact=false
    const sections=Array.from(document.querySelectorAll<HTMLElement>('section[data-ground]'))
    const resize=()=>{
      const phone=innerWidth<768
      renderer.setPixelRatio(phone?.5:.7)
      renderer.setSize(innerWidth,innerHeight,false)
      uniforms.uAspect.value=innerWidth/innerHeight
      interval=phone?1/30:matchMedia('(pointer:coarse)').matches?1/45:1/60
      dirty=true
    }
    const change=()=>{
      let el=sections[0]
      for(const section of sections){
        if(section.getBoundingClientRect().top>innerHeight/2)break
        el=section
      }
      const next=Number(el?.dataset.ground||0)
      scroll=Math.min(1,Math.max(scrollY/innerHeight,0))
      contact=el?.id==='contact'
      if(next===chapter)return
      springs.forEach((s,i)=>{
        const to=Number(i===next)
        if(reduced||chapter<0)s.set(to)
        else s.start({to,config:{tension:90,friction:26}})
      })
      if(!reduced&&next===4&&!contact){
        uniforms.uFlash.value=1
        gsap.to(uniforms.uFlash,{value:0,duration:1.2,delay:.3,overwrite:true})
      }
      chapter=next
      dirty=true
    }
    const tick=(time:number,dt:number)=>{
      if(document.hidden||(!dirty&&(reduced||time-last<interval-.001)))return
      const elapsed=Math.min(.05,Math.max(.0042,last<0?dt*.001:time-last))
      last=time
      if(!reduced)t+=elapsed
      uniforms.uTime.value=t
      uniforms.uLight.value=(contact?.6:1)*(reduced?1:.6+.4*Math.min(1,t/1.2))
      let sum=0
      springs.forEach((s,i)=>{weights[i]=Math.max(0,s.get());sum+=weights[i]})
      for(let i=0;i<7;i++)weights[i]/=sum||1
      lead.lerp(target,1-Math.pow(.895,elapsed*60))
      body.lerp(target,1-Math.pow(.957,elapsed*60))
      wake.subVectors(lead,body)
      const y=scroll*.15*weights[0]
      pools[0].set(.5+.085*Math.sin(t*.23),.23+.09*Math.sin(t*.17)-y)
      pools[1].set(.14+.12*Math.sin(t*.19),.43+.15*Math.sin(t*.26)-y)
      pools[2].set(.86+.11*Math.cos(t*.16),.55+.11*Math.sin(t*.21)-y)
      if(tracking){
        const closest=pools.reduce((a,b)=>a.distanceToSquared(lead)<b.distanceToSquared(lead)?a:b)
        closest.lerp(lead,Math.min(.26,.08/(closest.distanceTo(lead)||1)))
      }
      renderer.render(scene,camera)
      dirty=false
    }
    const pointer=(e:PointerEvent)=>{if(e.pointerType==='mouse'&&!reduced){tracking=true;target.set(e.clientX/innerWidth,1-e.clientY/innerHeight)}}
    resize();change();tick(0,16)
    gsap.ticker.add(tick)
    ScrollTrigger.addEventListener('refresh',change)
    window.addEventListener('pointermove',pointer)
    window.addEventListener('resize',resize)
    window.addEventListener('scroll',change,{passive:true})
    return ()=>{
      gsap.ticker.remove(tick)
      window.removeEventListener('resize',resize)
      window.removeEventListener('scroll',change)
      window.removeEventListener('pointermove',pointer)
      ScrollTrigger.removeEventListener('refresh',change)
      springs.forEach(s=>s.stop())
      gsap.killTweensOf(uniforms.uFlash)
      geometry.dispose();material.dispose();tex.dispose();renderer.dispose()
    }
  },[reduced])
  return <canvas ref={ref} className="field" aria-hidden="true"/>
}
