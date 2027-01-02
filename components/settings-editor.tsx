'use client';
import {useState} from 'react';
import {ChevronDown,Plus,Trash2,Save} from 'lucide-react';
import type {defaults} from '@/lib/content';
import {ticketCurrencies,ticketDetails,validTicketSchedule} from '@/lib/tickets';

type Settings=typeof defaults;
type Props={value:Settings;onChange:(value:Settings)=>void;onSave:()=>Promise<void>};
export function SettingsEditor({value:v,onChange,onSave}:Props){
 const [saving,setSaving]=useState(false);
 const [dateError,setDateError]=useState(false);
 const update=(patch:Partial<Settings>)=>onChange({...v,...patch});
 function field(label:string,value:string,change:(s:string)=>void,options:{multiline?:boolean;optional?:boolean;type?:string}={}){
  return <label className="settings-field">{label}{options.multiline
   ?<textarea value={value} required={!options.optional} onChange={e=>change(e.target.value)} rows={3}/>
   :<input type={options.type||'text'} value={value} required={!options.optional} onChange={e=>change(e.target.value)}/>}</label>
 }
 function section(title:string,description:string,children:React.ReactNode,open=false){
  return <details className="settings-section" open={open||undefined}>
   <summary><span><b>{title}</b><small>{description}</small></span><ChevronDown size={18}/></summary>
   <div className="settings-section-content">{children}</div>
  </details>
 }
 const add=(label:string,fn:()=>void)=><button type="button" className="admin-secondary" onClick={fn}><Plus size={15}/> {label}</button>;
 const remove=(fn:()=>void)=><button type="button" className="settings-remove" onClick={fn}><Trash2 size={15}/> Remove</button>;
 function amount(label:string,cents:number,currency:string,change:(n:number)=>void){
  return <label key={label} className="settings-field">{label} ({currency})<input type="number" min="0.01" max="1000000" step="0.01" required value={Number.isFinite(cents)?cents/100:''} onChange={e=>change(Math.round(Number(e.target.value)*100))}/></label>
 }
 function currency(value:string,change:(s:string)=>void){
  return <label className="settings-field">Currency<select value={value} onChange={e=>change(e.target.value)}>{ticketCurrencies.map(c=><option key={c}>{c}</option>)}</select></label>
 }
 return <form className="settings-editor" onInvalid={e=>{const details=(e.target as HTMLElement).closest('details');if(details)details.open=true}} onSubmit={async e=>{e.preventDefault();if(!validTicketSchedule(v.registration.ticketSchedule)){setDateError(true);return}setDateError(false);setSaving(true);try{await onSave()}finally{setSaving(false)}}}>
  <div className="admin-surface"><h2>Website settings</h2><p>Edit the fields below. Changes appear on the website after you save.</p></div>
  {section('Event and venue','Event name, theme and location',<>
   {field('Event name',v.event.name,name=>update({event:{...v.event,name}}))}
   {field('Event theme',v.event.theme,theme=>update({event:{...v.event,theme}}))}
   {field('Venue name',v.venue.name,name=>update({venue:{...v.venue,name}}))}
   {field('Venue location',v.venue.location,location=>update({venue:{...v.venue,location}}))}
  </>,true)}
  {section('Registration and tickets','Open registration and set ticket prices',<>
   <label className="admin-setting-toggle"><input type="checkbox" checked={v.registration.open} onChange={e=>update({registration:{...v.registration,open:e.target.checked}})}/> Allow ticket registrations</label>
   {currency(v.registration.ticketTiers[0].currency,c=>update({registration:{...v.registration,ticketTiers:v.registration.ticketTiers.map(t=>({...t,currency:c as typeof t.currency}))}}))}
   <div className="settings-columns">{v.registration.ticketTiers.map(t=>amount(ticketDetails[t.category].name,t.amount,t.currency,n=>update({registration:{...v.registration,ticketTiers:v.registration.ticketTiers.map(x=>x.category===t.category?{...x,amount:n}:x)}})))}</div>
   <h3>Ticket timeline</h3>
   <small>Dates use Barcelona time. Each next category starts the day after the previous one ends.</small>
   <div className="settings-columns">
    {field('Sales start (optional)',v.registration.ticketSchedule.start,start=>update({registration:{...v.registration,ticketSchedule:{...v.registration.ticketSchedule,start}}}),{type:'date',optional:true})}
    {field('Early Bird ends',v.registration.ticketSchedule.earlyEnd,earlyEnd=>update({registration:{...v.registration,ticketSchedule:{...v.registration.ticketSchedule,earlyEnd}}}),{type:'date'})}
    {field('Standard Admission ends',v.registration.ticketSchedule.standardEnd,standardEnd=>update({registration:{...v.registration,ticketSchedule:{...v.registration.ticketSchedule,standardEnd}}}),{type:'date'})}
    {field('Final Release ends',v.registration.ticketSchedule.finalEnd,finalEnd=>update({registration:{...v.registration,ticketSchedule:{...v.registration.ticketSchedule,finalEnd}}}),{type:'date'})}
   </div>
   {dateError&&<p role="alert">Choose valid dates in order, with each end date later than the previous one.</p>}
  </>)}
  {section('Sponsorship','Set prices for each sponsor category',<>
   {field('Sponsorship introduction',v.sponsorship.details,details=>update({sponsorship:{...v.sponsorship,details}}),{multiline:true})}
   <div className="settings-columns">{v.sponsorship.packages.map((p,i)=><div className="settings-item" key={p.category}>
    {currency(p.currency,c=>update({sponsorship:{...v.sponsorship,packages:v.sponsorship.packages.map((x,j)=>i===j?{...x,currency:c as typeof x.currency}:x)}}))}
    {amount(p.category+' sponsor price',p.amount,p.currency,n=>update({sponsorship:{...v.sponsorship,packages:v.sponsorship.packages.map((x,j)=>i===j?{...x,amount:n}:x)}}))}
   </div>)}</div>
  </>)}
  {section('Speakers','Add biographies and photo links',<>
   {v.speakers.map((s,i)=>{
    const change=(patch:Partial<typeof s>)=>update({speakers:v.speakers.map((x,j)=>i===j?{...x,...patch}:x)});
    return <div className="settings-item" key={i}><b>Speaker {i+1}</b>
     {field('Full name',s.name,name=>change({name}))}{field('Title or role',s.designation,designation=>change({designation}))}
     {field('Country',s.country,country=>change({country}))}{field('Biography',s.bio,bio=>change({bio}),{multiline:true,optional:true})}
     {field('Photo link',s.photo||'',photo=>change({photo:photo||undefined}),{type:'url',optional:true})}
     {remove(()=>update({speakers:v.speakers.filter((_,j)=>i!==j)}))}
    </div>
   })}
   {add('Add speaker',()=>update({speakers:[...v.speakers,{name:'',designation:'',country:'',bio:''}]}))}
  </>)}
  {section('Programme','Edit the sessions in their display order',<>
   {v.programme.map((s,i)=><div className="settings-item" key={i}>
    {field('Session '+(i+1),s,x=>update({programme:v.programme.map((p,j)=>i===j?x:p)}))}
    <div className="settings-actions"><button type="button" className="admin-secondary" disabled={i===0} onClick={()=>{const a=[...v.programme];[a[i-1],a[i]]=[a[i],a[i-1]];update({programme:a})}}>Move up</button>
     {remove(()=>update({programme:v.programme.filter((_,j)=>i!==j)}))}</div>
   </div>)}
   <small>Keep at least two sessions.</small>
   {add('Add session',()=>update({programme:[...v.programme,'']}))}
  </>)}
  {section('Frequently asked questions','Edit questions and answers',<>
   {v.faq.map((f,i)=><div className="settings-item" key={i}>
    {field('Question '+(i+1),f.question,question=>update({faq:v.faq.map((x,j)=>i===j?{...x,question}:x)}))}
    {field('Answer',f.answer,answer=>update({faq:v.faq.map((x,j)=>i===j?{...x,answer}:x)}),{multiline:true,optional:true})}
    {remove(()=>update({faq:v.faq.filter((_,j)=>i!==j)}))}
   </div>)}
   {add('Add question',()=>update({faq:[...v.faq,{question:'',answer:''}]}))}
  </>)}
  {section('Livestream and announcements','Update access information and announcements',<>
   {field('Livestream information',v.livestream.details,details=>update({livestream:{details}}),{multiline:true})}
   {v.announcements.map((a,i)=><div className="settings-item" key={i}>
    {field('Announcement '+(i+1),a,x=>update({announcements:v.announcements.map((p,j)=>i===j?x:p)}))}
    {remove(()=>update({announcements:v.announcements.filter((_,j)=>i!==j)}))}
   </div>)}
   {add('Add announcement',()=>update({announcements:[...v.announcements,'']}))}
  </>)}
  <div className="settings-save"><button className="admin-primary" disabled={saving}><Save size={16}/> {saving?'Saving…':'Save changes'}</button></div>
 </form>
}
