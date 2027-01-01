import {createClient} from '@supabase/supabase-js';
import {defaults} from './content';
export class DatabaseConfigurationError extends Error{
 constructor(public missing:string[]){super('Database is not configured. Missing: '+missing.join(', '));this.name='DatabaseConfigurationError'}
}
export function db(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw new DatabaseConfigurationError([
  ...(!url?['NEXT_PUBLIC_SUPABASE_URL']:[]),
  ...(!key?['SUPABASE_SERVICE_ROLE_KEY']:[])
 ]);
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export async function getSettings(){try{const {data}=await db().from('event_settings').select('value').eq('id','public').single();const saved=data?.value||{};return {...defaults,...saved,sponsorship:{...defaults.sponsorship,...(saved.sponsorship||{}),packages:saved.sponsorship?.packages||defaults.sponsorship.packages},registration:{...defaults.registration,...(saved.registration||{}),ticketTiers:saved.registration?.ticketTiers||defaults.registration.ticketTiers}} as typeof defaults}catch{return defaults}}
