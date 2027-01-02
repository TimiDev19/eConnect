'use client';
import {useEffect,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {LayoutDashboard,Ticket,CreditCard,FolderOpen,Handshake,Mail,History,Settings,Send,LogOut,Search,Download,Users,Clock,CheckCircle2,ArrowUpRight,ChevronDown,ShieldCheck,LockKeyhole,Inbox,Menu} from 'lucide-react';
import {createClient} from '@supabase/supabase-js';
import {defaults,faq} from '@/lib/content';
import {SettingsEditor} from '@/components/settings-editor';
type Row=Record<string,any>;
type Records=Record<string,Row[]>;
let browserClient:ReturnType<typeof createClient>|null=null;
function client(){if(browserClient)return browserClient;const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;return browserClient=url&&key?createClient(url,key):null}
function csv(rows:Row[]){if(!rows.length)return;const keys=[...new Set(rows.flatMap(Object.keys))];const cell=(v:unknown)=>{let s=typeof v==='object'?JSON.stringify(v):String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const blob=new Blob([[keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\n')],{type:'text/csv'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='e-connect-export.csv';a.click();URL.revokeObjectURL(url)}
export function AdminDashboard(){
 const [token,setToken]=useState('');const [records,setRecords]=useState<Records|null>(null);const [message,setMessage]=useState('');const [tab,setTab]=useState('overview');const [settings,setSettings]=useState<typeof defaults>(defaults);const [search,setSearch]=useState('');const [country,setCountry]=useState('');const [attendance,setAttendance]=useState('');
 async function load(t:string){const r=await fetch('/api/admin',{headers:{Authorization:'Bearer '+t}});if(!r.ok){setMessage('Access denied or service unavailable.');setRecords(null);return}const d=await r.json();setRecords(d);setSettings({...defaults,...d.event_settings?.[0]?.value,sponsorship:{...defaults.sponsorship,...d.event_settings?.[0]?.value?.sponsorship,packages:d.event_settings?.[0]?.value?.sponsorship?.packages||defaults.sponsorship.packages},registration:{...defaults.registration,...d.event_settings?.[0]?.value?.registration,ticketTiers:d.event_settings?.[0]?.value?.registration?.ticketTiers||defaults.registration.ticketTiers},faq:d.event_settings?.[0]?.value?.faq?.length?d.event_settings[0].value.faq:faq.map(([question,answer])=>({question,answer}))});setMessage('')}
 useEffect(()=>{const c=client();if(c)c.auth.getSession().then(({data})=>{if(data.session){setToken(data.session.access_token);void load(data.session.access_token)}})},[]);
 async function login(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const c=client();if(!c){setMessage('Supabase is not configured. See setup instructions.');return}const f=new FormData(e.currentTarget);const {data,error}=await c.auth.signInWithPassword({email:String(f.get('email')),password:String(f.get('password'))});if(error||!data.session){setMessage('Sign in failed.');return}setToken(data.session.access_token);await load(data.session.access_token)}
 async function action(value:Row){try{const r=await fetch('/api/admin',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(value)});const d=await r.json();if(!r.ok)throw Error(d.error);await load(token);setMessage('Saved successfully.')}catch(e){setMessage(e instanceof Error?e.message:'Action failed')}}
 const [menuOpen,setMenuOpen]=useState(false);
 const [expanded,setExpanded]=useState<string|null>(null);
 const reduced=useReducedMotion();
 const navigation=[
  {id:'overview',label:'Overview',icon:LayoutDashboard},
  {id:'registrations',label:'Registrations',icon:Ticket},
  {id:'payments',label:'Payments',icon:CreditCard},
  {id:'project_showcases',label:'Project showcases',icon:FolderOpen},
  {id:'sponsorship_enquiries',label:'Sponsorships',icon:Handshake},
  {id:'contact_messages',label:'Contact messages',icon:Inbox},
  {id:'email_notifications',label:'Email notifications',icon:Mail},
  {id:'audit_logs',label:'Audit log',icon:History},
  {id:'settings',label:'Settings',icon:Settings},
  {id:'email',label:'Send announcement',icon:Send}
 ];
 function navigate(id:string){setTab(id);setSearch('');setCountry('');setAttendance('');setExpanded(null);setMenuOpen(false);setMessage('')}
 if(!records)return <div className="admin-login">
  <div className="admin-login-icon"><LockKeyhole size={25}/></div>
  <div className="admin-kicker">E-CONNECT 2027</div><h1>Committee workspace</h1>
  <p>Sign in with your authorised committee account.</p>
  <form className="form" onSubmit={login}><label>Email address<input type="email" name="email" autoComplete="email" required/></label><label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
   <button>Sign in <ArrowUpRight size={16}/></button>{message&&<div role="status" className="notice">{message}</div>}
  </form>
 </div>;
 const regs=records.registrations||[];
 const payments=records.payments||[];
 const rows=(records[tab]||[]).filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase())&&(!country||r.country===country)&&(!attendance||(attendance==='Unclassified'?!r.attendance:r.attendance===attendance)));
 const metrics=[
  {label:'Registrations',value:regs.length,icon:Ticket,tone:'blue',target:'registrations'},
  {label:'Attendees',value:records.attendees.length,icon:Users,tone:'purple',target:'registrations'},
  {label:'Successful payments',value:payments.filter(p=>p.status==='successful').length,icon:CheckCircle2,tone:'green',target:'payments'},
  {label:'Pending payments',value:payments.filter(p=>p.status==='pending').length,icon:Clock,tone:'amber',target:'payments'}
 ];
 const current=navigation.find(n=>n.id===tab);
 const transition=reduced?{duration:0}:{duration:0.22};
 return <div className="admin-shell">
  <aside className={'admin-sidebar '+(menuOpen?'is-open':'')}>
   <div className="admin-brand"><span><ShieldCheck size={23}/></span><div><b>E-CONNECT</b><small>Committee workspace</small></div></div>
   <div className="admin-nav-label">Workspace</div>
   <nav aria-label="Dashboard navigation">{navigation.map(({id,label,icon:Icon})=><button type="button" key={id} className={tab===id?'active':''} aria-current={tab===id?'page':undefined} onClick={()=>navigate(id)}><Icon size={18}/>{label}</button>)}</nav>
   <button className="admin-signout" onClick={async()=>{await client()?.auth.signOut();setRecords(null);setToken('');setMenuOpen(false)}}><LogOut size={17}/> Sign out</button>
  </aside>
  <div className="admin-main">
   <header className="admin-top"><button className="admin-menu-button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}><Menu size={20}/></button>
    <div><div className="admin-kicker">Committee dashboard</div><h1>{current?.label}</h1></div>
    <span className="admin-session"><span/> Signed in</span>
   </header>
   {message&&<div role="status" className="admin-feedback">{message}</div>}
   <AnimatePresence mode="wait" initial={false}><motion.div key={tab} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={transition}>
    {tab==='overview'?<>
     <section className="admin-welcome"><div className="admin-kicker">E-CONNECT 2027</div><h2>Committee overview</h2><p>Review registrations, payments and submissions from one workspace.</p>
      <button onClick={()=>navigate('registrations')}>View registrations <ArrowUpRight size={16}/></button></section>
     <div className="admin-metrics">{metrics.map(({label,value,icon:Icon,tone,target})=><motion.button key={label} className="admin-metric" whileHover={reduced?undefined:{y:-3}} onClick={()=>navigate(target)}>
      <span className={'admin-metric-icon '+tone}><Icon size={21}/></span><ArrowUpRight size={16} className="admin-metric-arrow"/><strong>{value}</strong><small>{label}</small>
     </motion.button>)}</div>
     <section className="admin-surface"><h2>Committee activity</h2><div className="admin-activity">
      {[['Sponsorships',records.sponsorship_enquiries?.length||0,'sponsorship_enquiries'],['Project showcases',records.project_showcases?.length||0,'project_showcases'],['Contact messages',records.contact_messages?.length||0,'contact_messages']].map(([label,count,id])=><button key={String(id)} onClick={()=>navigate(String(id))}><span>{label}</span><b>{count}</b><ArrowUpRight size={16}/></button>)}
     </div></section>
    </>:tab==='settings'?<SettingsEditor value={settings} onChange={setSettings} onSave={()=>action({action:'settings',value:settings})}/>:tab==='email'?<section className="admin-surface"><form className="form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void action({action:'email',subject:f.get('subject'),body:f.get('body')})}}><h2>Send event announcement</h2><label>Subject<input name="subject" required/></label><label>Message<textarea name="body" required/></label><button>Send announcement <Send size={16}/></button></form></section>:<section className="admin-surface">
     <div className="admin-section-head"><div><h2>{current?.label}</h2><p>{rows.length} records</p></div><button className="admin-secondary" onClick={()=>csv(rows)} disabled={!rows.length}><Download size={16}/> Export CSV</button></div>
     <div className="admin-filters"><label className="admin-search"><Search size={17}/><input aria-label="Search records" placeholder="Search records…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      {tab==='registrations'&&<><select aria-label="Filter by country" value={country} onChange={e=>setCountry(e.target.value)}><option value="">All countries</option>{[...new Set(regs.map(r=>String(r.country)))].map(c=><option key={c}>{c}</option>)}</select><select aria-label="Filter by attendance" value={attendance} onChange={e=>setAttendance(e.target.value)}><option value="">All attendance</option><option>Physical</option><option>Virtual</option><option>Unclassified</option></select></>}
     </div>
     {!rows.length&&<div className="admin-empty"><Inbox size={26}/><p>No matching records.</p></div>}
     <div className="admin-records">{rows.map(r=><article key={r.id} className="admin-record">
      <button className="admin-record-trigger" aria-expanded={expanded===r.id} onClick={()=>setExpanded(expanded===r.id?null:r.id)}>
       <span><b>{r.details?.name||r.details?.contact||r.reference||r.subject||r.action||r.id}</b><small>{r.created_at?new Date(r.created_at).toLocaleDateString():r.category||'Record'}</small></span>
       {r.status&&<span className={'admin-status '+String(r.status)}>{r.status}</span>}<ChevronDown size={17} style={{transform:expanded===r.id?'rotate(180deg)':undefined}}/>
      </button>
      {expanded===r.id&&<div className="admin-record-body"><pre>{JSON.stringify(r,null,2)}</pre><div className="admin-actions">
       {['project_showcases','sponsorship_enquiries'].includes(tab)&&['approved','rejected','pending'].map(status=><button key={status} onClick={()=>action({action:'review',table:tab,id:r.id,status})}>{status}</button>)}
       {tab==='email_notifications'&&['pending','failed'].includes(r.status)&&<button onClick={()=>action({action:'retry_email',id:r.id})}>Retry email</button>}
       {tab==='sponsorship_enquiries'&&r.status==='approved'&&!r.details?.anonymous&&!payments.some(p=>p.provider_data?.enquiryId===r.id)&&<button onClick={()=>action({action:'sponsor_payment',id:r.id})}>Send contribution link</button>}
       {tab==='registrations'&&r.status==='pending'&&<button onClick={()=>action({action:'registration',id:r.id,status:'cancelled'})}>Cancel registration</button>}
       {r.file_path&&<button onClick={async()=>{const res=await fetch('/api/admin/file?path='+encodeURIComponent(r.file_path),{headers:{Authorization:'Bearer '+token}});const d=await res.json();if(d.signedUrl)window.open(d.signedUrl,'_blank','noopener,noreferrer')}}>Open attachment</button>}
      </div></div>}
     </article>)}</div>
    </section>}
   </motion.div></AnimatePresence>
  </div>
 </div>
}
