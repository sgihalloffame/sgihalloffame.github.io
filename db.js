const sb=(typeof CONFIG!=="undefined"&&CONFIG.url&&window.supabase)?supabase.createClient(CONFIG.url,CONFIG.key):null;
const signIn=()=>sb.auth.signInWithOAuth({provider:"discord",options:{scopes:"identify guilds.members.read",redirectTo:new URL("admin.html",location.href).href}});
async function loadData(){
 if(!sb)return;
 try{
  const [p,t]=await Promise.all([sb.from("people").select("*").order("sort").order("id"),sb.from("timeline").select("*").order("sort").order("id")]);
  if(p.data&&p.data.length){
   LEAD=p.data.filter(x=>x.is_lead).map(x=>({name:x.name,alts:x.alts,rank:x.rank,yrs:x.years,role:x.role,bio:x.bio,quote:x.quote,rl:x.real_life,by:x.written_by}));
   ROSTER=p.data.filter(x=>!x.is_lead).map(x=>[x.rank,x.name,x.years,x.role,x.quote]);
   PERS={};p.data.forEach(x=>{if(x.personality)PERS[x.name]=x.personality});
  }
  if(t.data&&t.data.length)TIMELINE=t.data.map(x=>({label:x.label,title:x.title,body:x.body}));
 }catch(e){console.warn("Using built-in data",e)}
}
