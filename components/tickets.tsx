import {ArrowDown,CalendarDays,CheckCircle2,Ticket} from 'lucide-react';
import {Stagger,StaggerItem,LiftCard} from '@/components/motion';
import {ticketCategories,ticketDetails,ticketDateLabel,formatTicketAmount,type TicketSchedule,type TicketCategory,type TicketTier} from '@/lib/tickets';

export function TicketCards({tiers,active,schedule}:{tiers:TicketTier[];active:TicketCategory|null;schedule:TicketSchedule}){
 return <section className="ticket-section" aria-labelledby="ticket-heading">
  <div className="eyebrow"><span/> TICKET PRICING</div>
  <h2 id="ticket-heading">Summit ticket rates</h2>
  <p>Ticket prices change automatically at midnight Barcelona time.</p>
  <Stagger className="ticket-grid" onView={false}>{ticketCategories.map(category=>{
   const tier=tiers.find(t=>t.category===category);if(!tier)return null;
   const detail=ticketDetails[category];const current=active===category;
   return <StaggerItem key={category}><LiftCard className={'ticket-card'+(current?' current':'')}>
    <div className="ticket-card-top"><span className="ticket-icon"><Ticket size={21}/></span>{current&&<span className="ticket-badge"><CheckCircle2 size={13}/> Current rate</span>}</div>
    <h3>{detail.name}</h3><div className="ticket-price">{formatTicketAmount(tier.amount,tier.currency)} <small>{tier.currency} / person</small></div>
    <div className="ticket-dates"><CalendarDays size={16}/> {ticketDateLabel(category,schedule)}</div>
    <p>{detail.description}</p>
   </LiftCard></StaggerItem>
  })}</Stagger>
  <a className="ticket-form-link" href="#attendee-form">View attendee form <ArrowDown size={16}/></a>
 </section>
}
