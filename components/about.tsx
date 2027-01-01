'use client';
import {useId,useRef,useState,type KeyboardEvent} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {ArrowRight,ArrowUpRight,BookOpen,Compass,Globe2,Handshake,Landmark,MapPin,Network,Users,Video,HeartHandshake} from 'lucide-react';
import {ease,LiftCard,Reveal,Stagger,StaggerItem} from './motion';
import {rsvp} from './chrome';

const regions=['Africa','Americas','Europe','Asia','Australia'];
const themes=[
 {name:'Leadership & governance',icon:Landmark,description:'Explore the practical work of running an E-Club and supporting effective club leadership.',topics:['E-Club administration','Leadership and governance','Challenges facing E-Clubs']},
 {name:'Membership & digital',icon:Network,description:'Consider how digital clubs can keep members connected and engaged across borders.',topics:['Membership engagement and retention','Digital transformation']},
 {name:'Service & collaboration',icon:HeartHandshake,description:'Share ideas for service projects and opportunities to work with E-Clubs around the world.',topics:['Innovative service projects','Collaboration between E-Clubs']}
];

export function SummitIntro(){
 const reduced=useReducedMotion();
 return <section className="summit-intro">
  <div className="container summit-intro-grid">
   <Reveal direction="left" className="summit-intro-copy">
    <div className="eyebrow"><span/> ABOUT THE SUMMIT</div>
    <h2>One Global Community.<br/>Many Clubs. <i>One Shared Mission.</i></h2>
    <p>Rotary E-Clubs connect people across borders every day. E-CONNECT brings that fellowship to Barcelona for a gathering built around collaboration, knowledge-sharing and service.</p>
    <div className="region-line"><Globe2 size={19}/><span>Africa · Americas · Europe · Asia · Australia</span></div>
    <div className="summit-intro-actions">
     <Link className="button summit-primary" href="/about">Discover the summit <ArrowRight size={17}/></Link>
     <Link className="summit-secondary" href="/programme">View programme <ArrowUpRight size={16}/></Link>
    </div>
   </Reveal>
   <Reveal direction="right" className="summit-intro-visual">
    <div className="summit-photo-frame">
     <motion.div className="summit-photo-zoom" whileHover={reduced?undefined:{scale:1.045}} transition={{duration:0.7,ease}}>
      <Image src="/images/networking.jpg" alt="Professionals sharing ideas at a gathering" fill sizes="(max-width: 850px) 90vw, 45vw"/>
     </motion.div>
     <div className="summit-photo-caption"><span className="caption-icon"><Handshake size={19}/></span><span><b>Fellowship in focus</b><small>From digital connections to shared service</small></span></div>
    </div>
   </Reveal>
  </div>
 </section>
}

function ThemeExplorer(){
 const [selected,setSelected]=useState(0);const id=useId();const reduced=useReducedMotion();
 const buttons=useRef<Array<HTMLButtonElement|null>>([]);
 function navigate(e:KeyboardEvent<HTMLButtonElement>,index:number){
  let next=index;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(index+1)%themes.length;
  else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(index+themes.length-1)%themes.length;
  else if(e.key==='Home')next=0;
  else if(e.key==='End')next=themes.length-1;
  else return;
  e.preventDefault();setSelected(next);buttons.current[next]?.focus();
 }
 const theme=themes[selected];const Icon=theme.icon;
 return <section className="about-themes">
  <div className="container">
   <Reveal className="about-section-heading"><div className="eyebrow"><span/> SUMMIT THEMES</div><h2>What we’ll explore</h2><p>Three connected areas shape the summit conversation.</p></Reveal>
   <div className="theme-explorer">
    <div className="theme-tabs" role="tablist" aria-label="Summit themes" aria-orientation="vertical">
     {themes.map((item,i)=>{const ItemIcon=item.icon;return <button key={item.name} ref={el=>{buttons.current[i]=el}} type="button" id={id+'-tab-'+i} role="tab" aria-selected={selected===i} aria-controls={id+'-panel'} tabIndex={selected===i?0:-1} onKeyDown={e=>navigate(e,i)} onClick={()=>setSelected(i)}>
      {selected===i&&<motion.span className="theme-tab-active" layoutId="theme-tab-active" transition={{type:'spring',stiffness:380,damping:34}}/>}
      <span className="theme-tab-icon"><ItemIcon size={21}/></span><span>{item.name}</span><ArrowRight className="theme-tab-arrow" size={17}/>
     </button>})}
    </div>
    <div id={id+'-panel'} role="tabpanel" aria-labelledby={id+'-tab-'+selected} tabIndex={0} className="theme-panel">
     <AnimatePresence mode="wait" initial={false}><motion.div key={theme.name} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={reduced?undefined:{opacity:0,y:-8}} transition={{duration:0.22,ease}}>
      <span className="theme-panel-icon"><Icon size={28}/></span>
      <h3>{theme.name}</h3><p>{theme.description}</p>
      <ul>{theme.topics.map(topic=><li key={topic}><span/> {topic}</li>)}</ul>
     </motion.div></AnimatePresence>
    </div>
   </div>
  </div>
 </section>
}

const audiences=[
 {icon:Users,title:'E-Club members',text:'Meet fellow Rotarians who build fellowship through digital clubs.'},
 {icon:Compass,title:'Club leaders',text:'Exchange perspectives on administration, governance and member engagement.'},
 {icon:HeartHandshake,title:'Service-minded Rotarians',text:'Discover ideas for community projects and collaboration across clubs.'}
];
export function AboutSummit(){
 const reduced=useReducedMotion();
 return <>
  <section className="about-hero">
   <motion.div className="about-hero-image" aria-hidden initial={reduced?false:{scale:1.055}} animate={{scale:1}} transition={{duration:1.2,ease}}>
    <Image src="/images/barcelona-city.webp" alt="" fill priority sizes="(max-width: 850px) 100vw, 60vw"/>
   </motion.div>
   <div className="about-hero-overlay"/>
   <div className="container about-hero-content">
    <nav className="about-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">About the Summit</span></nav>
    <motion.div initial={reduced?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:0.6,ease}}>
     <div className="eyebrow light"><span/> ABOUT THE SUMMIT</div>
     <h1>From Screens to Service.<br/><i>Face to Face.</i></h1>
     <p>The first global face-to-face gathering of Rotary E-Club members.</p>
    </motion.div>
    <div className="about-location"><MapPin size={15}/> Barcelona, Spain <span>·</span> 27 June 2027</div>
   </div>
  </section>
  <section className="about-story container">
   <Reveal className="about-story-copy">
    <div className="eyebrow"><span/> THE STORY</div>
    <h2>One Global Community.<br/>Many Clubs. <i>One Shared Mission.</i></h2>
    <p>E-CONNECT 2027 is the first global face-to-face gathering designed to bring Rotary E-Club members together during the Rotary International Convention in Barcelona.</p>
    <p>For years, E-Clubs have connected Rotarians across geographical boundaries through digital platforms. E-CONNECT brings those relationships into face-to-face fellowship, collaboration, knowledge-sharing and service.</p>
    <div className="about-regions"><Globe2 size={22}/><div><b>A global gathering</b><span>{regions.join(' · ')}</span></div></div>
   </Reveal>
   <Reveal direction="right" className="about-story-visual">
    <div className="about-story-photo"><Image src="/images/community.jpg" alt="A group collaborating around a table" fill sizes="(max-width: 850px) 90vw, 44vw"/></div>
    <div className="about-photo-note"><Video size={19}/><span>From digital fellowship to in-person collaboration</span></div>
   </Reveal>
  </section>
  <ThemeExplorer/>
  <section className="about-audience container">
   <Reveal className="about-section-heading"><div className="eyebrow"><span/> THE COMMUNITY</div><h2>Who should attend</h2><p>Connect with people who share an interest in the future of E-Clubs.</p></Reveal>
   <Stagger className="audience-grid">{audiences.map(({icon:Icon,title,text})=><StaggerItem key={title}><LiftCard className="audience-card"><span className="audience-icon"><Icon size={23}/></span><h3>{title}</h3><p>{text}</p></LiftCard></StaggerItem>)}</Stagger>
  </section>
  <section className="about-cta"><Reveal className="container about-cta-inner"><div><div className="eyebrow light"><span/> JOIN THE SUMMIT</div><h2>Meet in Barcelona.</h2><p>Sunday, 27 June 2027 · 6:00 PM – 11:00 PM CEST</p></div>
   <div className="about-cta-actions"><a className="button gold" href={rsvp} target="_blank" rel="noreferrer">RSVP NOW <ArrowUpRight size={17}/></a><Link className="button outline" href="/programme">View programme <BookOpen size={17}/></Link></div>
  </Reveal></section>
 </>
}
