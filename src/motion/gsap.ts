import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import {ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, MorphSVGPlugin, CustomEase, Flip, ScrambleTextPlugin} from 'gsap/all'
gsap.registerPlugin(useGSAP,ScrollTrigger,SplitText,DrawSVGPlugin,MotionPathPlugin,MorphSVGPlugin,CustomEase,Flip,ScrambleTextPlugin)
for(const [name,curve] of Object.entries({entrance:'0.2,0,0,1',glide:'0.25,1,0.5,1',text:'0.16,1,0.3,1',wipe:'0.77,0,0.175,1',rule:'0.85,0,0.15,1'})) CustomEase.create(name,curve)
export {gsap,ScrollTrigger,SplitText,DrawSVGPlugin,MotionPathPlugin,MorphSVGPlugin,CustomEase,Flip,ScrambleTextPlugin,useGSAP}
