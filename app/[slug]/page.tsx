import {notFound} from 'next/navigation';
import {testCheckoutEnabled} from '@/lib/test-checkout';
import Link from 'next/link';
import {ArrowDown,Handshake} from 'lucide-react';
import {titles,faq} from '@/lib/content';
import {getSettings} from '@/lib/db';
import {SubmissionForm} from '@/components/forms';
import {AboutSummit} from '@/components/about';
import {TicketCards} from '@/components/tickets';
import {SponsorshipForm} from '@/components/sponsorship';
import {getPublicSponsors} from '@/lib/sponsor-data';
import {activeTicket,activeTicketCategory,ticketDateLabel,formatTicketAmount,ticketDetails,ticketCategories} from '@/lib/tickets';
import {FAQAccordion,HeadingItem,LiftCard,PageHeading,Reveal,Stagger,StaggerItem} from '@/components/motion';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:titles[slug]||'E-CONNECT 2027',alternates:{canonical:'/'+slug}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!titles[slug])notFound();if(slug==='about')return <main><AboutSummit/></main>;const s=await getSettings();
 let body:React.ReactNode;
 switch(slug){

 case 'programme':body=<><div className="timeline">{s.programme.map((x,i)=><Reveal key={i}><article><small>{i===0?'6:00 PM':i===s.programme.length-1?'11:00 PM':'Programme session'}</small><h2>{x}</h2></article></Reveal>)}</div><div className="notice">Programme subject to update. Final programme and speaker details will be announced by the Planning Committee.</div></>;break;
 case 'speakers':body=s.speakers.length?<Stagger className="cards">{s.speakers.map((x,i)=><StaggerItem key={i}><LiftCard>{x.photo&&<img src={x.photo} alt={x.name}/>}<h3>{x.name}</h3><b>{x.designation} · {x.country}</b><p>{x.bio}</p></LiftCard></StaggerItem>)}</Stagger>:<div className="notice">Distinguished speakers and panelists will be announced soon.</div>;break;
 case 'showcase':body=<><p>Share your E-Club’s service project with the global summit community. Applications are reviewed by the Planning Committee.</p><SubmissionForm kind="showcase"/></>;break;
 case 'sponsorship':{
  const sponsors=await getPublicSponsors();
  body=<><div className="sponsor-intro"><div><div className="eyebrow"><span/> SPONSORSHIP</div><p>Sponsorship is open to Rotary clubs, organisations and companies.</p></div>
   <a className="text-link" href="#sponsor-registration"><Handshake size={17}/> Choose a category <ArrowDown size={15}/></a></div>
   <SponsorshipForm packages={s.sponsorship.packages}/>
   {sponsors.length>0&&<section className="public-sponsors"><h2>Our sponsors</h2><Stagger className="cards">
    {sponsors.map((s,i)=><StaggerItem key={i}><LiftCard><small>{s.category} Sponsor</small><h3>{s.name}</h3>{s.club&&<p>{s.club}</p>}</LiftCard></StaggerItem>)}
   </Stagger></section>}
  </>;break;
 }
 case 'register':{
  const now=new Date();const active=activeTicket(s.registration.ticketTiers,s.registration.ticketSchedule,now);const category=activeTicketCategory(s.registration.ticketSchedule,now);
  body=<><TicketCards tiers={s.registration.ticketTiers} schedule={s.registration.ticketSchedule} active={category}/>
   <section className="registration-section" id="attendee-form" aria-labelledby="attendee-form-heading">
    <div className="eyebrow"><span/> TICKET REGISTRATION</div>
    <h2 id="attendee-form-heading">Attendee details</h2>
    <p>Enter the details of the person attending the summit.</p>
    {!active?<div className="notice">Ticket sales are currently outside the configured dates.</div>:s.registration.open
     ?<div className="notice">Your ticket rate is {ticketDetails[active.category].name} · {formatTicketAmount(active.amount,active.currency)} {active.currency} per person.</div>
     :<div className="notice">Registration and payment will open when authorised by the Planning Committee. The form is visible now.</div>}
    <SubmissionForm kind="register" registrationAvailable={!!active&&s.registration.open}
     ticketTier={active?.category} ticketAmount={active?.amount} ticketCurrency={active?.currency}/>
   </section></>;break;
 }
 case 'venue':body=<><img src="/images/hotel-terrace.webp" alt="Rooftop terrace at Hotel SB Plaza Europa" style={{width:'100%',maxHeight:350,objectFit:'cover',borderRadius:8}}/><div className="venue-photos"><img src="/images/hotel-reception.webp" alt="Hotel SB Plaza Europa reception"/></div><h2>{s.venue.name}</h2><p>{s.venue.location} · Carrer de les Ciències 11–13, L’Hospitalet de Llobregat, near Fira Gran Via.</p><p>Plan your journey using public transport at Europa | Fira or Fira stations. Check current routes and schedules before travelling.</p><a className="text-link" href="https://maps.google.com/?q=Hotel+SB+Plaza+Europa+Barcelona" target="_blank" rel="noreferrer">Map & directions ↗</a><p><a className="text-link" href="https://www.sb-hotels.com/en/hotels/barcelona/plaza-europa/" target="_blank" rel="noreferrer">Hotel website ↗</a></p><h2>Rotary International Convention</h2><p>26–30 June 2027 in Barcelona. The summit takes place on 27 June during the convention.</p></>;break;
 case 'livestream':body=<><p>E-Club members who cannot travel to Barcelona will be able to participate through livestream.</p><div className="notice">{s.livestream.details}</div><Link className="text-link" href="/register">Registration →</Link></>;break;
 case 'faq':{
  const items=s.faq.length?s.faq.map(x=>[x.question,x.answer]):faq;
  body=<FAQAccordion items={items.map(([q,a])=>[q,q==='What is the registration fee?'
   ?ticketCategories.map(c=>{const tier=s.registration.ticketTiers.find(t=>t.category===c);return tier?ticketDetails[c].name+' '+formatTicketAmount(tier.amount,tier.currency)+' '+tier.currency+' ('+ticketDateLabel(c,s.registration.ticketSchedule)+')':''}).filter(Boolean).join(' · ')
   :q==='Is registration open?'?(s.registration.open&&activeTicket(s.registration.ticketTiers,s.registration.ticketSchedule)?'Registration is open. Visit the Registration page to book.':'Registration is currently closed. Check the Registration page for updates.'):a])}/>;break;
 }
 default:body=<><h2>E-CONNECT 2027 Planning Committee</h2><p>Chair: Oluwagbenga Ofi (Ben Law), Assistant Governor, District 9126.</p><p><a className="text-link" href="mailto:rotaryeclubsconnect@gmail.com">rotaryeclubsconnect@gmail.com</a></p><p>For WhatsApp community information, contact the committee.</p><SubmissionForm kind="contact"/></>;
 }
 return <main><PageHeading><HeadingItem className="eyebrow light"><span/> E-CONNECT 2027</HeadingItem><HeadingItem><h1>{titles[slug]}</h1></HeadingItem></PageHeading><section className="page-content container">{['register','sponsorship'].includes(slug)&&testCheckoutEnabled()&&<div className="notice"><a className="text-link" href="/test-payment">Open Stripe test checkout</a><p>Local test mode · No registration is created.</p></div>}{body}</section></main>
}
