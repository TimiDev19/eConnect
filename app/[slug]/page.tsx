import {notFound} from 'next/navigation';
import Link from 'next/link';
import {titles,faq} from '@/lib/content';
import {getSettings} from '@/lib/db';
import {SubmissionForm} from '@/components/forms';
import {AboutSummit} from '@/components/about';
import {rsvp} from '@/components/chrome';
import {ArrowUpRight} from 'lucide-react';
import {FAQAccordion,HeadingItem,LiftCard,PageHeading,Reveal,Stagger,StaggerItem} from '@/components/motion';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:titles[slug]||'E-CONNECT 2027',alternates:{canonical:'/'+slug}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!titles[slug])notFound();if(slug==='about')return <main><AboutSummit/></main>;const s=await getSettings();const r=<a className="solid" href={rsvp} target="_blank" rel="noreferrer">RSVP NOW <ArrowUpRight size={15} style={{display:'inline'}}/></a>;
 let body:React.ReactNode;
 switch(slug){

 case 'programme':body=<><div className="timeline">{s.programme.map((x,i)=><Reveal key={i}><article><small>{i===0?'6:00 PM':i===s.programme.length-1?'11:00 PM':'Programme session'}</small><h2>{x}</h2></article></Reveal>)}</div><div className="notice">Programme subject to update. Final programme and speaker details will be announced by the Planning Committee.</div></>;break;
 case 'speakers':body=s.speakers.length?<Stagger className="cards">{s.speakers.map((x,i)=><StaggerItem key={i}><LiftCard>{x.photo&&<img src={x.photo} alt={x.name}/>}<h3>{x.name}</h3><b>{x.designation} · {x.country}</b><p>{x.bio}</p></LiftCard></StaggerItem>)}</Stagger>:<div className="notice">Distinguished speakers and panelists will be announced soon.</div>;break;
 case 'showcase':body=<><p>Share your E-Club’s service project with the global summit community. Applications are reviewed by the Planning Committee.</p><SubmissionForm kind="showcase"/></>;break;
 case 'sponsorship':body=<><p>Sponsorship is open to Rotary clubs, organisations and companies.</p><Stagger className="cards">{['Gold','Silver','Bronze'].map(x=><StaggerItem key={x}><LiftCard className={"card sponsor-card "+x.toLowerCase()}><span className="sponsor-accent"/><h3>{x} Sponsor</h3></LiftCard></StaggerItem>)}</Stagger><div className="notice">{s.sponsorship.details}</div><SubmissionForm kind="sponsorship"/></>;break;
 case 'register':body=<><h2>Stage 1 · RSVP — Open</h2><p>RSVP helps the Planning Committee estimate attendance and communicate updates.</p><div style={{margin:'20px 0'}}>{r}</div><h2>Stage 2 · Main registration</h2>{s.registration.open?<SubmissionForm kind="register"/>:<div className="notice">Coming soon. Registration and payment will open when authorised by the Planning Committee.</div>}</>;break;
 case 'venue':body=<><img src="/images/hotel-terrace.webp" alt="Rooftop terrace at Hotel SB Plaza Europa" style={{width:'100%',maxHeight:350,objectFit:'cover',borderRadius:8}}/><div className="venue-photos"><img src="/images/hotel-reception.webp" alt="Hotel SB Plaza Europa reception"/></div><h2>{s.venue.name}</h2><p>{s.venue.location} · Carrer de les Ciències 11–13, L’Hospitalet de Llobregat, near Fira Gran Via.</p><p>Plan your journey using public transport at Europa | Fira or Fira stations. Check current routes and schedules before travelling.</p><a className="text-link" href="https://maps.google.com/?q=Hotel+SB+Plaza+Europa+Barcelona" target="_blank" rel="noreferrer">Map & directions ↗</a><p><a className="text-link" href="https://www.sb-hotels.com/en/hotels/barcelona/plaza-europa/" target="_blank" rel="noreferrer">Hotel website ↗</a></p><h2>Rotary International Convention</h2><p>26–30 June 2027 in Barcelona. The summit takes place on 27 June during the convention.</p></>;break;
 case 'livestream':body=<><p>E-Club members who cannot travel to Barcelona will be able to participate through livestream.</p><div className="notice">{s.livestream.details}</div><Link className="text-link" href="/register">RSVP & Registration →</Link></>;break;
 case 'faq':body=<FAQAccordion items={s.faq.length?s.faq.map(x=>[x.question,x.answer]):faq}/>;break;
 default:body=<><h2>E-CONNECT 2027 Planning Committee</h2><p>Chair: Oluwagbenga Ofi (Ben Law), Assistant Governor, District 9126.</p><p><a className="text-link" href="mailto:rotaryeclubsconnect@gmail.com">rotaryeclubsconnect@gmail.com</a></p><p>For WhatsApp community information, contact the committee.</p>{r}<SubmissionForm kind="contact"/></>;
 }
 return <main><PageHeading><HeadingItem className="eyebrow light"><span/> E-CONNECT 2027</HeadingItem><HeadingItem><h1>{titles[slug]}</h1></HeadingItem></PageHeading><section className="page-content container">{body}</section></main>
}
