import type {TicketCurrency} from './tickets';
export const sponsorCategories=['Gold','Silver','Bronze'] as const;
export type SponsorCategory=typeof sponsorCategories[number];
export type SponsorPackage={category:SponsorCategory;amount:number;currency:TicketCurrency};
export const defaultSponsorPackages:SponsorPackage[]=[
 {category:'Gold',amount:5000,currency:'USD'},
 {category:'Silver',amount:3000,currency:'USD'},
 {category:'Bronze',amount:2000,currency:'USD'}
];
export function sponsorPackage(packages:SponsorPackage[],category:SponsorCategory){
 return packages.find(p=>p.category===category)||null;
}
