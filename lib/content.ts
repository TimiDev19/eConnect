export const titles:Record<string,string>={about:'About the Summit',programme:'Event Programme',speakers:'Speakers & Panelists',showcase:'Project Showcase',sponsorship:'Sponsorship',register:'RSVP & Registration',venue:'Venue & Travel',livestream:'Livestream',faq:'Frequently Asked Questions',contact:'Contact the Committee'};
export const defaults={event:{name:'E-CONNECT 2027',theme:'E-Club Administration, Challenges, and Success.'},venue:{name:'Hotel SB Plaza Europa',location:'Barcelona, Spain'},speakers:[] as {name:string;designation:string;country:string;bio:string;photo?:string}[],programme:['Opening and welcome','Keynote presentation','Panel discussion','E-Club project showcases','Interactive breakout sessions','Recognition and fellowship','Closing'],faq:[] as {question:string;answer:string}[],registration:{open:false,fees:[] as {category:string;amount:number;currency:string}[]},sponsorship:{details:'Sponsorship packages, benefits, and contribution amounts will be announced soon.'},livestream:{details:'Livestream access details will be communicated closer to the event.'},announcements:[] as string[]};
export const faq=[
 ['What is E-CONNECT 2027?','The first global face-to-face gathering of Rotary E-Club members during the Rotary International Convention in Barcelona.'],
 ['Who can attend?','Rotary E-Club members and those interested in E-Club fellowship and service are welcome to express their interest by RSVP.'],
 ['When is the event?','Sunday, 27 June 2027, 6:00 PM – 11:00 PM Barcelona time (CEST).'],
 ['Where is the venue?','Hotel SB Plaza Europa, Barcelona, Spain, near Fira.'],
 ['Can all Rotary E-Club members attend?','Members are invited to RSVP. Registration details will be announced by the Planning Committee.'],
 ['Can members participate virtually?','Yes. Livestream access details will be communicated closer to the event.'],
 ['Is registration open?','RSVP is open. Main registration is coming soon.'],
 ['What is the registration fee?','Details will be announced by the Planning Committee.'],
 ['Can clubs showcase projects?','Yes. Submit a project showcase application for committee review.'],
 ['How can organisations sponsor the event?','Submit an enquiry on the Sponsorship page.'],
 ['Will accommodation be provided?','Details will be announced by the Planning Committee.'],
 ['What is the dress code?','Details will be announced by the Planning Committee.'],
 ['What language will the summit use?','Details will be announced by the Planning Committee.']
];
