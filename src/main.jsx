import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {Search, Plus, ExternalLink, Copy, Layers, LogIn, LogOut, Pause, Play, Trash2, X, ArrowUpRight, MousePointerClick, Sparkles} from 'lucide-react';
import './style.css';

const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url && key ? createClient(url,key) : null;
const demo=[
 {id:'demo-1',name:'Creator Clips Challenge',platform:'Whop',reward:'See campaign details',description:'Create engaging short-form clips from approved source content and follow the campaign rules.',original_url:'https://example.com/campaign',referral_url:'https://example.com/referral',status:'Active'},
 {id:'demo-2',name:'Shorts Growth Campaign',platform:'Discord',reward:'Reward varies',description:'A sample listing to demonstrate how campaign cards appear. Replace it with a real campaign.',original_url:'https://example.com/campaign',referral_url:'https://example.com/referral',status:'Active'}
];
const empty={name:'',platform:'Whop',reward:'',description:'',original_url:'',referral_url:'',status:'Active'};
function App(){
 const [items,setItems]=useState([]);
 const [loading,setLoading]=useState(true);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('All');
 const [modal,setModal]=useState(false);
 const [form,setForm]=useState(empty);
 const [editing,setEditing]=useState(null);
 const [session,setSession]=useState(null);
 const [login,setLogin]=useState({email:'',password:''});
 const [showLogin,setShowLogin]=useState(false);
 const [message,setMessage]=useState('');
 const [clicks,setClicks]=useState(0);
 const [isDemo,setIsDemo]=useState(!supabase);

 async function refresh(){
   if(!supabase){setItems(demo);setLoading(false);setIsDemo(true);return;}
   const {data,error}=await supabase.from('campaigns').select('*').order('created_at',{ascending:false});
   if(error){setMessage(error.message);setItems([]);} else setItems(data||[]);
   setLoading(false);setIsDemo(false);
 }
 useEffect(()=>{
   refresh();
   if(supabase){
     supabase.auth.getSession().then(({data})=>setSession(data.session));
     const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));
     return ()=>subscription.unsubscribe();
   }
 },[]);
 const filtered=useMemo(()=>items.filter(c=>(filter==='All'||c.status===filter)&&`${c.name} ${c.platform} ${c.description}`.toLowerCase().includes(query.toLowerCase())),[items,filter,query]);
 const active=items.filter(c=>c.status==='Active').length;
 async function save(e){
   e.preventDefault();
   if(!supabase){setMessage('Connect Supabase to save campaigns permanently.');return;}
   const payload={...form,name:form.name.trim(),original_url:form.original_url.trim(),referral_url:form.referral_url.trim()};
   const result=editing
     ? await supabase.from('campaigns').update(payload).eq('id',editing)
     : await supabase.from('campaigns').insert(payload);
   if(result.error){setMessage(result.error.message);return;}
   setModal(false);setForm(empty);setEditing(null);setMessage('Campaign saved.');refresh();
 }
 async function remove(id){
   if(!confirm('Delete this campaign?'))return;
   const {error}=await supabase.from('campaigns').delete().eq('id',id);
   setMessage(error?error.message:'Campaign deleted.');refresh();
 }
 async function toggle(c){
   const {error}=await supabase.from('campaigns').update({status:c.status==='Active'?'Paused':'Active'}).eq('id',c.id);
   setMessage(error?error.message:'Campaign status updated.');refresh();
 }
 async function join(c){
   if(supabase && !String(c.id).startsWith('demo-')) await supabase.from('referral_clicks').insert({campaign_id:c.id});
   window.open(c.referral_url,'_blank','noopener,noreferrer');
 }
 async function signIn(e){
   e.preventDefault(); if(!supabase){setMessage('Configure Supabase first.');return;}
   const {error}=await supabase.auth.signInWithPassword(login);
   setMessage(error?error.message:'Signed in.');
 }
 async function signOut(){await supabase.auth.signOut();setSession(null);}
 function openNew(){setForm(empty);setEditing(null);setModal(true);}
 function openEdit(c){setForm({name:c.name,platform:c.platform,reward:c.reward||'',description:c.description||'',original_url:c.original_url,referral_url:c.referral_url,status:c.status});setEditing(c.id);setModal(true);}
 async function copy(text){try{await navigator.clipboard.writeText(text);setMessage('Referral link copied.');}catch{setMessage('Could not copy link.');}}
 return <div className="app">
  <header className="top"><a className="brand" href="#"><span className="mark">R</span><span>RIZAL’S <b>CLIPPING.</b><small>CAMPAIGN DISCOVERY HUB</small></span></a><div className="topright"><span className="live"><i/> PUBLIC HUB</span>{session?<button className="ghost" onClick={signOut}><LogOut size={15}/> Sign out</button>:<button className="ghost" onClick={()=>setShowLogin(!showLogin)}><LogIn size={15}/> Admin</button>}</div></header>
  {showLogin&&!session&&<form className="loginbar" onSubmit={signIn}><input type="email" placeholder="Admin email" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/><input type="password" placeholder="Password" required value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/><button className="primary">Sign in</button><button type="button" className="ghost" onClick={()=>setShowLogin(false)}><X size={16}/></button></form>}
  <main>
   <section className="hero"><div className="eyebrow"><Sparkles size={14}/> OPPORTUNITIES START HERE</div><h1>Find Campaigns.<br/><em>Create Results.</em></h1><p>Discover clipping opportunities from different platforms. Choose a campaign, join through its referral link, and start creating.</p><div className="stats"><div><strong>{items.length}</strong><span>Total campaigns</span></div><div><strong className="green">{active}</strong><span>Active campaigns</span></div><div><strong>{items.filter(x=>x.referral_url).length}</strong><span>Referral ready</span></div></div></section>
   <section className="campaign-section"><div className="sectionhead"><div><span className="eyebrow">EXPLORE THE DIRECTORY</span><h2>Clipping campaigns</h2></div><span className="count">{active} LIVE</span></div>
    <div className="filters"><label className="search"><Search size={17}/><input placeholder="Search campaigns or platforms..." value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="tabs">{['All','Active','Paused'].map(x=><button key={x} className={filter===x?'selected':''} onClick={()=>setFilter(x)}>{x}</button>)}</div></div>
    {isDemo&&<div className="notice"><b>Preview mode:</b> These are sample campaigns. Connect Supabase and add real referral links before publishing.</div>}
    {message&&<div className="notice" role="status">{message}<button onClick={()=>setMessage('')}><X size={14}/></button></div>}
    {loading?<p className="empty">Loading campaigns…</p>:filtered.length===0?<div className="empty"><Layers size={30}/><b>No campaigns found</b><span>Try another search or add a campaign from the admin area.</span></div>:
    <div className="cards">{filtered.map(c=><article className="card" key={c.id}><div className="cardtop"><span className={`status ${c.status==='Active'?'on':'off'}`}><i/>{c.status}</span><span className="platform">{c.platform}</span></div><h3>{c.name}</h3><p>{c.description||'Create short-form clips and participate in this campaign.'}</p><div className="reward"><span>CAMPAIGN REWARD</span><b>{c.reward||'See campaign details'}</b></div><button className="join" disabled={c.status!=='Active'||!c.referral_url} onClick={()=>join(c)}>Join campaign <ArrowUpRight size={16}/></button><div className="cardlinks"><button onClick={()=>copy(c.referral_url)}><Copy size={14}/> Copy referral</button><a href={c.original_url} target="_blank" rel="noreferrer">Original campaign <ExternalLink size={13}/></a></div>
    {session&&<div className="adminrow"><button onClick={()=>openEdit(c)}>Edit</button><button onClick={()=>toggle(c)}>{c.status==='Active'?<Pause size={14}/>:<Play size={14}/>} {c.status==='Active'?'Pause':'Activate'}</button><button className="danger" onClick={()=>remove(c.id)}><Trash2 size={14}/> Delete</button></div>}
    </article>)}</div>}
   </section>
   <section className="how"><div className="eyebrow">HOW IT WORKS</div><h2>Three steps. One place.</h2><div className="steps"><div><b>01</b><h3>Discover</h3><p>Browse active clipping campaigns and compare their details.</p></div><div><b>02</b><h3>Join</h3><p>Use the campaign referral link to register on the original platform.</p></div><div><b>03</b><h3>Create</h3><p>Follow the campaign rules and publish your clips.</p></div></div></section>
   {session&&<section className="adminbox"><div><span className="eyebrow">ADMIN WORKSPACE</span><h2>Manage campaigns</h2><p>Add a new opportunity or update an existing listing.</p></div><button className="primary" onClick={openNew}><Plus size={17}/> Add campaign</button></section>}
   {!session&&<section className="adminhint"><span>Are you the owner?</span><button onClick={()=>setShowLogin(true)}>Admin sign in <ArrowUpRight size={14}/></button></section>}
  </main><footer><a className="brand" href="#"><span className="mark small">R</span><span>RIZAL’S <b>CLIPPING.</b><small>CONNECTING CREATORS WITH OPPORTUNITIES</small></span></a><span>© {new Date().getFullYear()} RIZAL’S CLIPPING</span></footer>
  {modal&&<div className="overlay" onClick={()=>setModal(false)}><form className="modal" onSubmit={save} onClick={e=>e.stopPropagation()}><div className="modalhead"><div><span className="eyebrow">CAMPAIGN MANAGER</span><h2>{editing?'Edit campaign':'Add campaign'}</h2></div><button type="button" className="iconbtn" onClick={()=>setModal(false)}><X/></button></div><label>Campaign name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Creator Rewards"/></label><label>Platform<select value={form.platform} onChange={e=>setForm({...form,platform:e.target.value})}>{['Whop','Discord','Telegram','Website','Other'].map(x=><option>{x}</option>)}</select></label><label>Reward / payment<input value={form.reward} onChange={e=>setForm({...form,reward:e.target.value})} placeholder="e.g. $5 per 1,000 views"/></label><label>Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Explain the campaign…"/></label><label>Original campaign URL<input type="url" required value={form.original_url} onChange={e=>setForm({...form,original_url:e.target.value})} placeholder="https://…"/></label><label>Your referral URL<input type="url" required value={form.referral_url} onChange={e=>setForm({...form,referral_url:e.target.value})} placeholder="https://…"/></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>Paused</option></select></label><button className="primary submit">{editing?'Save changes':'Publish campaign'}</button><p className="fine">Referral links are supplied by the campaign owner. Verify the destination and campaign terms before publishing.</p></form></div>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
