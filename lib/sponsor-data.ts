import {db} from './db';
export async function getPublicSponsors():Promise<{category:string;name:string;club:string;anonymous:boolean}[]>{
 try{
  const client=db();
  const {data:payments,error}=await client.from('payments').select('provider_data').eq('category','Sponsorship').eq('status','successful').limit(1000);
  if(error||!payments?.length)return [];
  const ids=payments.map(p=>p.provider_data?.enquiryId).filter((id):id is string=>typeof id==='string');
  if(!ids.length)return [];
  const {data:entries}=await client.from('sponsorship_enquiries').select('details').in('id',ids).eq('status','approved');
  return (entries||[]).filter(e=>e.details?.publicRecognition===true).map(e=>{
   const d=e.details;const anonymous=d.anonymous===true;
   return {category:String(d.category||''),name:anonymous?'Anonymous sponsor':String(d.name||''),club:anonymous?'':String(d.club||''),anonymous};
  });
 }catch{return []}
}
