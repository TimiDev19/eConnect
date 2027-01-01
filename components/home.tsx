'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {AnimatePresence,motion,useMotionTemplate,useMotionValue,useReducedMotion,useScroll,useTransform} from 'framer-motion';
import {ArrowRight,ArrowUpRight,CalendarDays,Clock3,MapPin,Users,Globe2,Handshake,Presentation} from 'lucide-react';
import {rsvp} from './chrome';
import {SummitIntro} from './about';
import {ease,LiftCard,Reveal,Stagger,StaggerItem,stagger,rise} from './motion';
import type {defaults} from '@/lib/content';

const MotionLink=motion.create(Link);
function Countdown(){
 const [now,setNow]=useState<number|null>(null);const reduced=useReducedMotion();
 useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[]);
 const diff=now===null?0:Math.max(0,Date.parse('2027-06-27T18:00:00+02:00')-now);
 const values=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60];
 return <motion.div className="countdown" initial={reduced?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.45,ease}} aria-label="Countdown to summit">
  <span className="count-title"><motion.span className="live-dot" animate={reduced?undefined:{scale:[1,1.35,1],opacity:[1,0.65,1]}} transition={{duration:2.4,repeat:Infinity}}/> SUMMIT COUNTDOWN</span>
  <div className="digits">{values.map((value,i)=><div key={i}>
   <strong className="digit-window"><AnimatePresence initial={false} mode="popLayout"><motion.span key={now===null?'empty':value} initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-12}} transition={{duration:0.2,ease}}>{now===null?'—':String(value).padStart(2,'0')}</motion.span></AnimatePresence></strong>
   <small>{['DAYS','HRS','MINS','SECS'][i]}</small>
  </div>)}</div>
 </motion.div>
}
function Hero({settings}:{settings:typeof defaults}){
 const section=useRef<HTMLElement>(null);const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll({target:section,offset:['start start','end start']});
 const y=useTransform(scrollYProgress,[0,1],['0%','14%']);
 const xPointer=useMotionValue(-500);const yPointer=useMotionValue(-500);
 const spotlight=useMotionTemplate`radial-gradient(420px circle at ${xPointer}px ${yPointer}px, rgba(230,185,102,.13), transparent 70%)`;
 const hover=reduced?undefined:{y:-3,scale:1.025};
 return <section className="hero" ref={section}
  onPointerMove={e=>{if(reduced||e.pointerType!=='mouse')return;const rect=e.currentTarget.getBoundingClientRect();xPointer.set(e.clientX-rect.left);yPointer.set(e.clientY-rect.top)}}
  onPointerLeave={()=>{xPointer.set(-500);yPointer.set(-500)}}>
  <motion.div aria-hidden className="hero-media" style={reduced?undefined:{y}} initial={reduced?false:{scale:1.08}} animate={{scale:1}} transition={{duration:1.5,ease}}/>
  <div className="hero-shade"/>
  <motion.div aria-hidden className="hero-spotlight" style={reduced?undefined:{background:spotlight}}/>
  <svg className="hero-contours" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="0.8">{Array.from({length:7},(_,i)=><ellipse key={i} cx="275" cy="110" rx={85+i*24} ry={45+i*17} transform="rotate(-32 275 110)"/>)}</g></svg>
  <div className="container hero-inner">
   <motion.div className="hero-copy" variants={stagger} initial={reduced?false:'hidden'} animate="visible">
    <motion.div className="eyebrow light" variants={rise}><span/> GLOBAL ROTARY E-CLUBS SUMMIT</motion.div>
    <motion.h1 variants={rise}>{settings.event.name.replace(/ 2027$/,'')} <em>{settings.event.name.endsWith(' 2027')?'2027':''}</em></motion.h1>
    <motion.div className="hero-sub" variants={rise}>THE 1ST GLOBAL FACE-TO-FACE E-CLUBS SUMMIT</motion.div>
    <motion.h2 variants={rise}>From Screens to Service <i>— Face to Face.</i></motion.h2>
    <motion.p variants={rise}>Theme: {settings.event.theme}</motion.p>
    <motion.div className="hero-actions" variants={rise}>
     <motion.a className="button gold" href={rsvp} target="_blank" rel="noreferrer" whileHover={hover} whileTap={reduced?undefined:{scale:0.96}}>RSVP NOW <ArrowUpRight size={17}/></motion.a>
     <MotionLink className="button outline" href="/about" whileHover={hover} whileTap={reduced?undefined:{scale:0.96}}>EXPLORE THE SUMMIT <ArrowRight size={17}/></MotionLink>
    </motion.div>
   </motion.div>
   <motion.div className="hero-location" initial={reduced?false:{opacity:0,x:12}} animate={{opacity:1,x:0}} transition={{delay:0.55,duration:0.5,ease}}><MapPin size={14}/> BARCELONA, SPAIN</motion.div>
   <Countdown/>
  </div>
 </section>
}
const facts=[[CalendarDays,'Sunday, 27 June 2027','Summit date'],[Clock3,'6:00 PM – 11:00 PM','Barcelona time · CEST'],[MapPin,'Hotel SB Plaza Europa','Barcelona, Spain']] as const;
const highlights=[[Users,'100+ in person','Expected participants in Barcelona.'],[Globe2,'Global representation','Africa, the Americas, Europe, Asia and Australia.'],[Presentation,'Ideas in action','International speakers and E-Club project showcases.'],[Handshake,'Fellowship worldwide','Networking, collaboration and livestream participation.']] as const;
export function Home({settings}:{settings:typeof defaults}){
 const reduced=useReducedMotion();
 return <main>
  <Hero settings={settings}/>
  {settings.announcements.length>0&&<Reveal className="notice container">{settings.announcements.map((a,i)=><p key={i}>{a}</p>)}</Reveal>}
  <section className="facts"><Stagger className="container facts-inner" onView={false}>
   {facts.map(([Icon,title,sub])=><StaggerItem key={title} className="fact">
    <motion.span className="fact-icon" whileHover={reduced?undefined:{rotate:-10,scale:1.08}}><Icon size={23}/></motion.span>
    <div><b>{title}</b><small>{sub}</small></div>
   </StaggerItem>)}
   <StaggerItem><MotionLink className="venue-link" href="/venue" whileHover={reduced?undefined:{x:4}}>View venue <ArrowRight size={16}/></MotionLink></StaggerItem>
  </Stagger></section>
  <SummitIntro/>
  <section className="highlights"><div className="container">
   <Reveal><div className="eyebrow"><span/> WHAT TO EXPECT</div><h2>A summit built for connection.</h2></Reveal>
   <Stagger className="highlight-grid">{highlights.map(([Icon,title,description])=><StaggerItem key={title}>
    <LiftCard className="highlight-card"><motion.div className="highlight-icon" whileHover={reduced?undefined:{rotate:8,scale:1.12}}><Icon size={26}/></motion.div><h3>{title}</h3><p>{description}</p>
    </LiftCard></StaggerItem>)}
   </Stagger>
  </div></section>
 </main>
}
