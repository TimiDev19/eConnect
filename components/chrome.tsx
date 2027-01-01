'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,LayoutGroup,motion,useReducedMotion,useScroll,useSpring} from 'framer-motion';
import {Menu,X,ChevronDown,ArrowUpRight,Globe2} from 'lucide-react';
import {ease,Reveal} from './motion';

export const rsvp='https://tinyurl.com/Globaleclubsconnect';
const links=[['About','about'],['Programme','programme'],['Speakers','speakers'],['Showcase','showcase'],['Sponsorship','sponsorship'],['Venue & Travel','venue'],['Livestream','livestream'],['FAQs','faq'],['Contact','contact']];
const MotionLink=motion.create(Link);
export function Brand(){
 const reduced=useReducedMotion();
 return <MotionLink href="/" className="brand" aria-label="E-CONNECT 2027 home" whileHover={reduced?undefined:{scale:1.025}} whileTap={reduced?undefined:{scale:0.97}}>
  <motion.span className="brandmark" whileHover={reduced?undefined:{rotate:12}} transition={{type:'spring',stiffness:320,damping:18}}><Globe2 size={31} strokeWidth={1.6}/></motion.span>
  <span><b>E-CONNECT</b><small>BARCELONA 2027</small></span>
 </MotionLink>
}
export function Header(){
 const [open,setOpen]=useState(false);const [more,setMore]=useState(false);
 const path=usePathname();const header=useRef<HTMLElement>(null);const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll();const progress=useSpring(scrollYProgress,{stiffness:140,damping:30,restDelta:0.001});
 useEffect(()=>{setOpen(false);setMore(false)},[path]);
 useEffect(()=>{
  function dismiss(event:PointerEvent){if(!header.current?.contains(event.target as Node)){setOpen(false);setMore(false)}}
  function escape(event:KeyboardEvent){if(event.key==='Escape'){setOpen(false);setMore(false)}}
  const desktop=window.matchMedia('(min-width: 851px)');
  function resize(){if(desktop.matches)setOpen(false)}
  document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);desktop.addEventListener('change',resize);
  return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape);desktop.removeEventListener('change',resize)};
 },[]);
 const active=(slug:string)=>path===(slug==='home'?'/':'/'+slug);
 const navLink=(name:string,slug:string)=><Link key={slug} className={active(slug)?'active':''} href={slug==='home'?'/':'/'+slug} aria-current={active(slug)?'page':undefined}>
  {name}{active(slug)&&<motion.span className="nav-indicator" layoutId="active-navigation" transition={{type:'spring',stiffness:360,damping:32}}/>}
 </Link>;
 return <header className="site-header" ref={header}>
  {!reduced&&<motion.div className="scroll-progress" aria-hidden style={{scaleX:progress}}/>}
  <div className="nav-wrap"><Brand/>
   <LayoutGroup id="desktop-navigation"><nav className="nav-links desktop-nav" aria-label="Main navigation">
    {navLink('Home','home')}{links.slice(0,5).map(([name,slug])=>navLink(name,slug))}
    <div className="more"><button type="button" onClick={()=>setMore(!more)} aria-expanded={more} aria-controls="more-navigation">More <motion.span animate={{rotate:more?180:0}}><ChevronDown size={14}/></motion.span></button>
     <AnimatePresence>{more&&<motion.div id="more-navigation" className="dropdown" initial={reduced?false:{opacity:0,y:8,scale:0.97}} animate={{opacity:1,y:0,scale:1}} exit={reduced?undefined:{opacity:0,y:6,scale:0.97}} transition={{duration:0.2,ease}} style={{transformOrigin:'top right'}}>
      {[['RSVP & Registration','register'],...links.slice(5)].map(([name,slug],i)=><motion.div key={slug} initial={reduced?false:{opacity:0,x:-5}} animate={{opacity:1,x:0}} transition={{delay:i*0.025,duration:0.2}}><Link href={'/'+slug} onClick={()=>setMore(false)} aria-current={active(slug)?'page':undefined}>{name}</Link></motion.div>)}
     </motion.div>}</AnimatePresence>
    </div>
   </nav></LayoutGroup>
   <motion.a className="nav-cta" href={rsvp} target="_blank" rel="noreferrer" whileHover={reduced?undefined:{y:-2}} whileTap={reduced?undefined:{scale:0.96}}>RSVP Now <ArrowUpRight size={16}/></motion.a>
   <motion.button type="button" className="hamb" onClick={()=>setOpen(!open)} aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation" whileTap={reduced?undefined:{scale:0.9}}>
    <AnimatePresence initial={false} mode="wait"><motion.span key={open?'close':'menu'} initial={reduced?false:{opacity:0,rotate:-45}} animate={{opacity:1,rotate:0}} exit={reduced?undefined:{opacity:0,rotate:45}} transition={{duration:0.14}}>{open?<X/>:<Menu/>}</motion.span></AnimatePresence>
   </motion.button>
  </div>
  <AnimatePresence>{open&&<motion.div id="mobile-navigation" className="mobile-panel" initial={reduced?false:{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={reduced?undefined:{height:0,opacity:0}} transition={{duration:0.28,ease}}>
   <nav aria-label="Mobile navigation" className="mobile-panel-inner">
    {[['Home','home'],...links,['RSVP & Registration','register']].map(([name,slug],i)=><motion.div key={slug} initial={reduced?false:{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{duration:0.25,delay:Math.min(i*0.025,0.2),ease}}>
     <Link href={slug==='home'?'/':'/'+slug} aria-current={active(slug)?'page':undefined} onClick={()=>setOpen(false)}>{name}</Link>
    </motion.div>)}
   </nav>
  </motion.div>}</AnimatePresence>
 </header>
}
export function Footer(){return <footer><Reveal className="container footer-grid">
 <div><Brand/><p>From Screens to Service — Face to Face.</p></div>
 <div><b>Explore</b><Link href="/about">About the Summit</Link><Link href="/programme">Programme</Link><Link href="/register">RSVP & Registration</Link></div>
 <div><b>Connect</b><Link href="/contact">Contact the committee</Link><Link href="/faq">FAQs</Link><a href="mailto:rotaryeclubsconnect@gmail.com">rotaryeclubsconnect@gmail.com</a></div>
 </Reveal><div className="container foot-end">© E-CONNECT 2027 Planning Committee <span><Link href="/privacy">Privacy</Link> · <Link href="/admin">Admin access</Link></span></div></footer>}
