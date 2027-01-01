export const ticketCurrencies=['USD','NGN','GHS','ZAR','KES'] as const;
export type TicketCurrency=typeof ticketCurrencies[number];
export const ticketCategories=['early','standard','final'] as const;
export type TicketCategory=typeof ticketCategories[number];
export type TicketTier={category:TicketCategory;amount:number;currency:TicketCurrency};
export const defaultTicketTiers:TicketTier[]=[
 {category:'early',amount:5000,currency:'USD'},
 {category:'standard',amount:6000,currency:'USD'},
 {category:'final',amount:7000,currency:'USD'}
];
export const ticketDetails:Record<TicketCategory,{name:string;dates:string;description:string}>={
 early:{name:'Early Bird',dates:'Through 31 January 2027',description:'The first ticket rate for summit attendees.'},
 standard:{name:'Standard Admission',dates:'1 February – 31 May 2027',description:'The regular ticket rate for the summit.'},
 final:{name:'Final Release',dates:'1 – 27 June 2027',description:'The final ticket rate through event day.'}
};
const barcelonaDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
export function summitDate(now:Date=new Date()):string {
 const parts=barcelonaDate.formatToParts(now);
 const part=(type:Intl.DateTimeFormatPartTypes)=>parts.find(p=>p.type===type)?.value||'';
 return `${part('year')}-${part('month')}-${part('day')}`;
}
export function activeTicketCategory(now:Date=new Date()):TicketCategory|null {
 const date=summitDate(now);
 if(date>'2027-06-27')return null;
 if(date>='2027-06-01')return 'final';
 if(date>='2027-02-01')return 'standard';
 return 'early';
}
export function activeTicket(tiers:TicketTier[],now:Date=new Date()):TicketTier|null {
 const category=activeTicketCategory(now);
 return category?tiers.find(t=>t.category===category)||null:null;
}
export function formatTicketAmount(amount:number,currency:string):string {
 return new Intl.NumberFormat('en-US',{style:'currency',currency,minimumFractionDigits:amount%100===0?0:2,maximumFractionDigits:2}).format(amount/100);
}
