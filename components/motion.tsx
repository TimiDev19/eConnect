'use client';
import {AnimatePresence,MotionConfig,motion,useReducedMotion,type Variants} from 'framer-motion';
import {useId,useState,type ReactNode} from 'react';
import {ChevronDown} from 'lucide-react';

export const ease = [0.22, 1, 0.36, 1] as const;
export const stagger:Variants = {
 hidden:{opacity:1},
 visible:{opacity:1,transition:{staggerChildren:0.09,delayChildren:0.04}}
};
export const rise:Variants = {
 hidden:{opacity:0,y:20},
 visible:{opacity:1,y:0,transition:{duration:0.55,ease}}
};
export function MotionProvider({children}:{children:ReactNode}){
 return <MotionConfig reducedMotion="user" transition={{duration:0.35,ease}}>{children}</MotionConfig>
}
export function Reveal({children,className='',direction='up'}:{children:ReactNode;className?:string;direction?:'up'|'left'|'right'}){
 const reduced=useReducedMotion();
 const offset=direction==='left'?{x:-24}:direction==='right'?{x:24}:{y:20};
 return <motion.div className={className} initial={reduced?false:{opacity:0,...offset}} whileInView={{opacity:1,x:0,y:0}} viewport={{once:true,amount:0.12}} transition={{duration:0.6,ease}}>{children}</motion.div>
}
export function Stagger({children,className='',onView=true}:{children:ReactNode;className?:string;onView?:boolean}){
 const reduced=useReducedMotion();
 return <motion.div className={className} variants={stagger} initial={reduced?false:'hidden'} {...(onView?{whileInView:'visible',viewport:{once:true,amount:0.12}}:{animate:'visible'})}>{children}</motion.div>
}
export function StaggerItem({children,className=''}:{children:ReactNode;className?:string}){
 return <motion.div className={className} variants={rise}>{children}</motion.div>
}
export function LiftCard({children,className='card'}:{children:ReactNode;className?:string}){
 const reduced=useReducedMotion();
 return <motion.article className={className} whileHover={reduced?undefined:{y:-6,scale:1.015,boxShadow:'0 14px 32px rgba(7,27,53,.12)'}} transition={{type:'spring',stiffness:300,damping:24}}>{children}</motion.article>
}
export function PageHeading({children}:{children:ReactNode}){
 const reduced=useReducedMotion();
 return <motion.section className="page-head" initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:0.35}}><div className="container"><motion.div variants={stagger} initial={reduced?false:'hidden'} animate="visible">{children}</motion.div></div></motion.section>
}
export function HeadingItem({children,className=''}:{children:ReactNode;className?:string}){
 return <motion.div className={className} variants={rise}>{children}</motion.div>
}
export function FAQAccordion({items}:{items:string[][]}){
 const [active,setActive]=useState<number|null>(null);const id=useId();const reduced=useReducedMotion();
 return <div className="faq">{items.map(([question,answer],i)=><div className="faq-row" key={question}>
  <button type="button" className="faq-trigger" aria-expanded={active===i} aria-controls={id+'-answer-'+i} onClick={()=>setActive(active===i?null:i)}>
   {question}<motion.span animate={{rotate:active===i?180:0}} transition={{duration:reduced?0:0.22}}><ChevronDown size={19}/></motion.span>
  </button>
  <AnimatePresence initial={false}>{active===i&&<motion.div id={id+'-answer-'+i} initial={reduced?false:{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:reduced?0:0.25,ease}} style={{overflow:'hidden'}}><p>{answer}</p></motion.div>}</AnimatePresence>
 </div>)}</div>
}
