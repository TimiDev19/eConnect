'use client';
import {motion,useReducedMotion} from 'framer-motion';
import {ease} from '@/components/motion';
export default function Template({children}:{children:React.ReactNode}){
 const reduced=useReducedMotion();
 return <motion.div initial={reduced?false:{opacity:0.72,y:6}} animate={{opacity:1,y:0}} transition={{duration:0.32,ease}}>{children}</motion.div>
}
