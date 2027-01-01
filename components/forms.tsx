'use client';
import {useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {CheckCircle2,Send} from 'lucide-react';
import {buttonVariants} from '@/components/ui/button';
import type {TicketCategory,TicketCurrency} from '@/lib/tickets';
import {ease,rise,stagger} from './motion';
type Field={name:string;label:string;type?:string;options?:string[];optional?:boolean};
const fields:Record<string,Field[]>={
 showcase:[{name:'club',label:'E-Club name'},{name:'country',label:'Country'},{name:'region',label:'Region / continent'},{name:'contact',label:'Contact person'},{name:'email',label:'Email',type:'email'},{name:'title',label:'Project title'},{name:'description',label:'Project description',type:'textarea'},{name:'category',label:'Project category'},{name:'website',label:'Website or social media link',type:'url',optional:true},{name:'file',label:'Project photograph or supporting document',type:'file'}],
 sponsorship:[{name:'organisation',label:'Organisation'},{name:'contact',label:'Contact person'},{name:'email',label:'Email',type:'email'},{name:'country',label:'Country'},{name:'category',label:'Sponsorship category',options:['Gold','Silver','Bronze']},{name:'message',label:'Message',type:'textarea'}],
 contact:[{name:'contact',label:'Your name'},{name:'email',label:'Email',type:'email'},{name:'message',label:'Message',type:'textarea'}],
 register:[{name:'first',label:'First name'},{name:'last',label:'Last name'},{name:'email',label:'Email',type:'email'},{name:'phone',label:'Phone with country code'},{name:'country',label:'Country'},{name:'city',label:'City'},{name:'club',label:'Rotary E-Club name'},{name:'clubNumber',label:'Club number'},{name:'district',label:'Rotary district'},{name:'designation',label:'Rotary designation'},{name:'region',label:'Region / continent'},{name:'attendance',label:'Attendance',options:['Physical','Virtual']},{name:'guests',label:'Additional guests',type:'number'},{name:'dietary',label:'Dietary requirements',optional:true},{name:'accessibility',label:'Accessibility requirements',optional:true},{name:'source',label:'How did you hear about us?'}]
};
export function SubmissionForm({kind,ticketTier,ticketAmount,ticketCurrency,guestAvailable=false}:{kind:string;ticketTier?:TicketCategory;ticketAmount?:number;ticketCurrency?:TicketCurrency;guestAvailable?:boolean}){
 const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);const reduced=useReducedMotion();
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setStatus('');try{
  const res=await fetch('/api/submit/'+kind,{method:'POST',body:new FormData(e.currentTarget)});const data=await res.json();
  if(!res.ok)throw Error(data.error||'Unable to submit');if(data.authorizationUrl){window.location.assign(data.authorizationUrl);return}
  setStatus(data.reference?'Registration reference: '+data.reference:'Your submission has been received.');(e.target as HTMLFormElement).reset()
 }catch(err){setStatus(err instanceof Error?err.message:'Unable to submit')}finally{setBusy(false)}}
 return <form className="form" onSubmit={submit}>
  <motion.div className="form-fields" variants={stagger} initial={reduced?false:'hidden'} animate="visible">
   {fields[kind].filter(f=>f.name!=='guests'||guestAvailable).map(f=><motion.label key={f.name} variants={rise}>{f.label}
    {f.options?<select name={f.name} required>{f.options.map(o=><option key={o}>{o}</option>)}</select>:f.type==='textarea'?<textarea name={f.name} required={!f.optional} maxLength={5000}/>:<input name={f.name} type={f.type||'text'} required={!f.optional} maxLength={500} min={f.type==='number'?0:undefined} max={f.type==='number'?10:undefined} defaultValue={f.type==='number'?0:undefined} accept={f.type==='file'?'.jpg,.jpeg,.png,.webp,.pdf':undefined}/>}
   </motion.label>)}
  </motion.div>
  {kind==='register'&&<><input type="hidden" name="ticketTier" value={ticketTier}/><input type="hidden" name="ticketAmount" value={ticketAmount}/><input type="hidden" name="ticketCurrency" value={ticketCurrency}/>{!guestAvailable&&<input type="hidden" name="guests" value="0"/>}</>}
  <label className="check"><input type="checkbox" name="consent" value="yes" required/> <span>I consent to the committee processing this information for the summit under the <a className="text-link" href="/privacy" target="_blank" rel="noreferrer">privacy policy</a>.</span></label>
  {kind==='register'&&<label className="check"><input type="checkbox" name="communications" value="yes" required/> I consent to event communications.</label>}
  <input name="website_check" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{display:'none'}}/>
  <motion.button className={buttonVariants()} disabled={busy} whileHover={reduced?undefined:{y:-2}} whileTap={reduced?undefined:{scale:0.97}}>
   {busy?'Submitting…':'Submit '+(kind==='showcase'?'application':kind==='sponsorship'?'enquiry':kind==='register'?'registration':'message')} <Send size={16}/>
  </motion.button>
  <AnimatePresence>{status&&<motion.div role="status" className="notice form-status" initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.25,ease}}><CheckCircle2 size={18}/>{status}</motion.div>}</AnimatePresence>
 </form>
}
