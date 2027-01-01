'use client';
import {useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {ArrowRight,Award,Check,ChevronDown,LockKeyhole,Medal,Shield,ShieldCheck,UserRound} from 'lucide-react';
import {formatTicketAmount} from '@/lib/tickets';
import {buttonVariants} from '@/components/ui/button';
import {sponsorCategories,type SponsorCategory,type SponsorPackage,sponsorPackage} from '@/lib/sponsorship';

const categoryIcons={Gold:Award,Silver:Medal,Bronze:Shield};
export function SponsorshipForm({packages}:{packages:SponsorPackage[]}){
 const [category,setCategory]=useState<SponsorCategory>('Gold');
 const [anonymous,setAnonymous]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [privacyOpen,setPrivacyOpen]=useState(false);
 const [consent,setConsent]=useState(false);
 const [values,setValues]=useState({name:'',club:'',phone:'',email:''});
 const reduced=useReducedMotion();
 const selected=sponsorPackage(packages,category);
 const detailsComplete=!!values.email.trim().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)&&(anonymous||!!(values.name.trim()&&values.club.trim()&&values.phone.trim().length>=5));
 const duration=reduced?0:0.25;
 const fieldMotion={initial:reduced?false:{opacity:0,y:8},animate:{opacity:1,y:0},exit:{opacity:0,y:-6},transition:{duration}};
 function update(field:keyof typeof values,value:string){setValues(v=>({...v,[field]:value}))}
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!selected)return;
  setBusy(true);setError('');
  try{
   const data=new FormData(e.currentTarget);
   data.set('category',category);data.set('anonymous',anonymous?'yes':'no');
   data.set('amount',String(selected.amount));data.set('currency',selected.currency);
   const response=await fetch('/api/submit/sponsorship',{method:'POST',body:data});
   const result=await response.json();
   if(!response.ok||!result.authorizationUrl)throw Error(result.error||'Unable to start payment.');
   window.location.assign(result.authorizationUrl);
  }catch(err){setError(err instanceof Error?err.message:'Unable to start payment.');setBusy(false)}
 }
 return <form className="form sponsor-form" onSubmit={submit} id="sponsor-registration">
  <fieldset className="sponsor-options"><legend>Choose a sponsorship category</legend>
   <p className="sponsor-help">Select a card to update your contribution summary.</p>
   <div className="sponsor-option-grid">{sponsorCategories.map(c=>{
    const price=sponsorPackage(packages,c);const Icon=categoryIcons[c];
    return <motion.label key={c} className={'sponsor-option '+c.toLowerCase()+(category===c?' selected':'')}
     whileHover={reduced?undefined:{y:-4}} whileTap={reduced?undefined:{scale:0.98}}>
     <input type="radio" name="category" value={c} checked={category===c} onChange={()=>setCategory(c)}/>
     <span className="sponsor-icon"><Icon size={23}/></span>
     <span className="sponsor-option-name">{c} Sponsor</span>
     <strong>{price?formatTicketAmount(price.amount,price.currency):'Unavailable'}</strong>
     {price&&<small>{price.currency} · Fixed contribution</small>}
     {category===c&&<motion.span className="sponsor-selected" initial={reduced?false:{scale:0.8,opacity:0}} animate={{scale:1,opacity:1}}><Check size={13}/> Selected</motion.span>}
    </motion.label>
   })}</div>
  </fieldset>
  <div className="sponsor-workspace">
   <section className="sponsor-details-panel" aria-labelledby="sponsor-details-title">
    <div className="sponsor-section-title"><span className="sponsor-section-icon"><UserRound size={19}/></span><div><h2 id="sponsor-details-title">Sponsor details</h2><p className="sponsor-help">Tell us how to record your contribution.</p></div></div>
    <label className="sponsor-toggle"><span><b>Anonymous recognition</b><small>Keep your name and club off the public sponsor list.</small></span>
     <input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)}/></label>
    <div className="sponsor-fields">
     <AnimatePresence initial={false}>
      {!anonymous&&<motion.div key="named" className="sponsor-name-fields" {...fieldMotion}>
       <label>Full name<input name="name" autoComplete="name" maxLength={500} required value={values.name} onChange={e=>update('name',e.target.value)}/></label>
       <label>Club name<input name="club" autoComplete="organization" maxLength={500} required value={values.club} onChange={e=>update('club',e.target.value)}/></label>
       <label>Phone number<input name="phone" type="tel" autoComplete="tel" minLength={5} maxLength={40} required value={values.phone} onChange={e=>update('phone',e.target.value)}/></label>
      </motion.div>}
     </AnimatePresence>
     <label>{anonymous?'Email for private payment and receipt':'Email address'}<input name="email" type="email" autoComplete="email" maxLength={254} required value={values.email} onChange={e=>update('email',e.target.value)}/></label>
    </div>
    <div className="sponsor-privacy-box">
     <button type="button" className="sponsor-privacy-trigger" aria-expanded={privacyOpen} aria-controls="sponsor-privacy-details" onClick={()=>setPrivacyOpen(!privacyOpen)}>
      <span><LockKeyhole size={17}/> How is my information used?</span><motion.span animate={{rotate:privacyOpen?180:0}} transition={{duration}}><ChevronDown size={17}/></motion.span>
     </button>
     <AnimatePresence initial={false}>{privacyOpen&&<motion.div id="sponsor-privacy-details" initial={reduced?false:{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration}} style={{overflow:'hidden'}}>
      <p>{anonymous?'Your email is used privately for payment and receipts. Public recognition will say “Anonymous sponsor”.':'Your name and club may appear in public recognition after approval. Your email and phone remain private.'} <a href="/privacy" target="_blank" rel="noreferrer">Read the privacy policy</a>.</p>
     </motion.div>}</AnimatePresence>
    </div>
    <label className="check sponsor-consent"><input type="checkbox" name="consent" value="yes" required checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>I consent to the processing of my information under the <a href="/privacy" target="_blank" rel="noreferrer">privacy policy</a>.</span></label>
   </section>
   <aside className="sponsor-summary" aria-label="Contribution summary">
    <div className="summary-heading"><ShieldCheck size={20}/><h2>Contribution summary</h2></div>
    <AnimatePresence mode="wait" initial={false}><motion.div key={category} className="summary-price" initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration}}>
     <span>{category} Sponsor</span><strong>{selected?formatTicketAmount(selected.amount,selected.currency):'Unavailable'}</strong><small>{selected?.currency} · One-time payment</small>
    </motion.div></AnimatePresence>
    <div className="summary-progress" aria-label="Form completion">
     {[['Category selected',!!selected],['Details complete',detailsComplete],['Consent confirmed',consent]].map(([label,done])=><div key={String(label)} className={done?'complete':''}><span>{done?<Check size={13}/>:null}</span>{label}</div>)}
    </div>
    <div className="summary-visibility"><LockKeyhole size={15}/>{anonymous?'Anonymous public recognition':'Name and club may be shown publicly'}</div>
    <button type="submit" className={buttonVariants({variant:'gold'})} disabled={busy||!selected}>
     {busy?'Starting payment…':'Continue to payment'} <ArrowRight size={16}/>
    </button>
    <small>Payment is completed securely with Paystack.</small>
    {error&&<div role="alert" className="notice">{error}</div>}
   </aside>
  </div>
  <input name="website_check" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{display:'none'}}/>
 </form>
}
