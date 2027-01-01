import {createClient} from '@supabase/supabase-js';
import {defaults} from './content';
export function db(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)throw Error('Database is not configured');return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})}
export async function getSettings(){try{const {data}=await db().from('event_settings').select('value').eq('id','public').single();const saved=data?.value||{};return {...defaults,...saved,registration:{...defaults.registration,...(saved.registration||{}),ticketTiers:saved.registration?.ticketTiers||defaults.registration.ticketTiers}} as typeof defaults}catch{return defaults}}
