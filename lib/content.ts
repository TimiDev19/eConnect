import {defaultTicketTiers,defaultTicketSchedule} from './tickets';
import {defaultSponsorPackages} from './sponsorship';
export const titles:Record<string,string>={about:'About the Summit',programme:'Event Programme',speakers:'Speakers & Panelists',showcase:'Project Showcase',sponsorship:'Sponsorship',register:'Registration',venue:'Venue & Travel',livestream:'Livestream',faq:'Frequently Asked Questions',contact:'Contact the Committee'};
export const defaults={event:{name:'E-CONNECT 2027',theme:'E-Club Administration, Challenges, and Success.'},venue:{name:'Hotel SB Plaza Europa',location:'Barcelona, Spain'},speakers:[] as {name:string;designation:string;country:string;bio:string;photo?:string}[],programme:['Opening and welcome','Keynote presentation','Panel discussion','E-Club project showcases','Interactive breakout sessions','Recognition and fellowship','Closing'],faq:[] as {question:string;answer:string}[],registration:{open:false,fees:[] as {category:string;amount:number;currency:string}[],ticketTiers:defaultTicketTiers,ticketSchedule:defaultTicketSchedule},sponsorship:{details:'Select a sponsorship category to continue to payment.',packages:defaultSponsorPackages},livestream:{details:'Livestream access details will be communicated closer to the event.'},announcements:[] as string[]};
export const faq=[
 ['What is E-CONNECT 2027?','The first global face-to-face gathering of Rotary E-Club members during the Rotary International Convention in Barcelona.'],
 ['Who can attend?','The summit is designed for Rotary E-Club members and those interested in E-Club fellowship and service.'],
 ['When is the event?','Sunday, 27 June 2027, 6:00 PM – 11:00 PM Barcelona time (CEST).'],
 ['Where is the venue?','Hotel SB Plaza Europa, Barcelona, Spain, near Fira.'],
 ['Can all Rotary E-Club members attend?','The summit is designed for Rotary E-Club members. Registration details will be communicated by the Planning Committee.'],
 ['Can members participate virtually?','Yes. Livestream access details will be communicated closer to the event.'],
 ['Is registration open?','Registration availability will be announced by the Planning Committee.'],
 ['What is the registration fee?','Ticket prices depend on the registration period. See the Registration page for rates and dates.'],
 ['Can clubs showcase projects?','Yes. Submit a project showcase application for committee review.'],
 ['How can organisations sponsor the event?','Submit an enquiry on the Sponsorship page.'],
 ['Will accommodation be provided?','Details will be announced by the Planning Committee.'],
 ['What is the dress code?','Details will be announced by the Planning Committee.'],
 ['What language will the summit use?','Details will be announced by the Planning Committee.']
];
