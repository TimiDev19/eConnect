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
export type TicketSchedule={start:string;earlyEnd:string;standardEnd:string;finalEnd:string};
export const defaultTicketSchedule:TicketSchedule={start:'',earlyEnd:'2027-01-31',standardEnd:'2027-05-31',finalEnd:'2027-06-27'};
export function validTicketSchedule(s:TicketSchedule):boolean{
 const valid=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
 return (!s.start||valid(s.start)&&s.start<=s.earlyEnd)&&valid(s.earlyEnd)&&valid(s.standardEnd)&&valid(s.finalEnd)&&s.earlyEnd<s.standardEnd&&s.standardEnd<s.finalEnd;
}
function nextDay(d:string){return new Date(Date.parse(d+'T00:00:00Z')+86400000).toISOString().slice(0,10)}
export function ticketDateLabel(category:TicketCategory,s:TicketSchedule=defaultTicketSchedule){
 const format=(d:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
 if(category==='early')return s.start?format(s.start)+' – '+format(s.earlyEnd):'Through '+format(s.earlyEnd);
 if(category==='standard')return format(nextDay(s.earlyEnd))+' – '+format(s.standardEnd);
 return format(nextDay(s.standardEnd))+' – '+format(s.finalEnd);
}
const barcelonaDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
export function summitDate(now:Date=new Date()):string {
 const parts=barcelonaDate.formatToParts(now);
 const part=(type:Intl.DateTimeFormatPartTypes)=>parts.find(p=>p.type===type)?.value||'';
 return part('year')+'-'+part('month')+'-'+part('day');
}
export function activeTicketCategory(schedule:TicketSchedule=defaultTicketSchedule,now:Date=new Date()):TicketCategory|null {
 if(!validTicketSchedule(schedule))return null;
 const date=summitDate(now);
 if((schedule.start&&date<schedule.start)||date>schedule.finalEnd)return null;
 if(date<=schedule.earlyEnd)return 'early';
 if(date<=schedule.standardEnd)return 'standard';
 return 'final';
}
export function activeTicket(tiers:TicketTier[],schedule:TicketSchedule=defaultTicketSchedule,now:Date=new Date()):TicketTier|null {
 const category=activeTicketCategory(schedule,now);
 return category?tiers.find(t=>t.category===category)||null:null;
}
export function formatTicketAmount(amount:number,currency:string):string {
 return new Intl.NumberFormat('en-US',{style:'currency',currency,minimumFractionDigits:amount%100===0?0:2,maximumFractionDigits:2}).format(amount/100);
}
