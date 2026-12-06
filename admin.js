let me={level:"none"},tab="people";
const SPEC={people:[["name","Name"],["rank","Rank","rank"],["is_lead","Show on the Supreme Command page","bool"],["alts","Also known as"],["years","Years"],["role","Positions","area"],["bio","Description","area"],["personality","Personality","area"],["quote","Quote"],["real_life","Real life"],["written_by","Description written by"],["sort","Order number","num"]],
timeline:[["label","Date or label"],["title","Heading"],["body","Text","area"],["sort","Order number","num"]]};
const app=$("#app");
async function start(){
 if(!sb){app.innerHTML="<p>Fill in config.js with your Supabase URL and key first.</p>";return}
 const {data:{session}}=await sb.auth.getSession();
 if(!session){app.innerHTML='<p>Sign in with the Discord account that is in the server.</p><p style="margin-top:14px"><button class="btn" id="in">Sign in with Discord</button></p>';$("#in").onclick=signIn;return}
 if(session.provider_token)await sb.functions.invoke("sync-roles",{body:{discord_token:session.provider_token}});
 const {data:p}=await sb.from("profiles").select("name,level").eq("id",session.user.id).maybeSingle();
 me=p||{level:"none"};
 $("#who").innerHTML=`Signed in as ${esc(me.name||"unknown")} (${me.level}). <a href="#" id="so">Sign out</a>`;
 $("#so").onclick=async e=>{e.preventDefault();await sb.auth.signOut();location.reload()};
 if(!["admin","editor"].includes(me.level)){app.innerHTML="<p>You're signed in, but none of your server roles have edit access.</p>";return}
 shell();show();
}
function shell(){
 app.innerHTML=`<div id="tabs">${["people","timeline",...(me.level=="admin"?["log"]:[])].map(t=>`<button data-t="${t}">${t=="people"?"People":t=="timeline"?"Kayo timeline":"Edit log"}</button>`).join("")}</div><div id="pane"></div>`;
 $("#tabs").onclick=e=>{if(e.target.dataset.t){tab=e.target.dataset.t;show()}};
}
async function show(){
 $$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==tab));
 const pane=$("#pane");pane.innerHTML="Loading...";
 if(tab=="log"){
  const {data,error}=await sb.from("edit_log").select("at,tbl,action,old,new,profiles(name)").order("at",{ascending:false}).limit(60);
  pane.innerHTML=error?esc(error.message):"<ul id='list'>"+data.map(l=>{const r=l.new||l.old||{};return `<li style="padding:10px 8px"><b>${esc(l.profiles?.name||"someone")}</b> ${esc(l.action.toLowerCase())} ${esc(l.tbl)}: ${esc(r.name||r.title||"")} <span class="dim">${new Date(l.at).toLocaleString()}</span></li>`}).join("")+"</ul>";
  return}
 const {data,error}=await sb.from(tab).select("*").order("sort").order("id");
 if(error){pane.innerHTML=esc(error.message);return}
 pane.innerHTML=`<p><button class="btn" id="add">Add ${tab=="people"?"a person":"an entry"}</button> <input id="q" placeholder="Filter" style="margin:0 0 0 16px;width:200px"></p><ul id="list"></ul>`;
 const draw=()=>{const q=$("#q").value.toLowerCase();$("#list").innerHTML=data.filter(r=>JSON.stringify(r).toLowerCase().includes(q)).map(r=>`<li><button class="row" data-id="${r.id}"><span class="n">${r.sort}</span><span class="nm">${esc(r.name||r.title)}</span><span>${esc(r.rank||r.label||"")}</span><span></span></button></li>`).join("")};
 draw();$("#q").oninput=draw;
 $("#add").onclick=()=>editor({});
 $("#list").onclick=e=>{const b=e.target.closest(".row");if(b)editor(data.find(r=>r.id==b.dataset.id))};
}
function editor(row){
 const spec=SPEC[tab];
 $("#pane").innerHTML=`<form id="f">${spec.map(([k,l,t])=>{const v=row[k]??(t=="bool"?false:"");
  if(t=="area")return `<label>${l}<textarea name="${k}" rows="4">${esc(v)}</textarea></label>`;
  if(t=="rank")return `<label>${l}<select name="${k}">${RANKS.map(r=>`<option ${r==v?"selected":""}>${r}</option>`).join("")}</select></label>`;
  if(t=="bool")return `<label class="chk"><input type="checkbox" name="${k}" ${v?"checked":""}> ${l}</label>`;
  return `<label>${l}<input name="${k}" ${t=="num"?'type="number"':""} value="${esc(v)}"></label>`}).join("")}
 <div class="acts"><button class="btn">Save</button><button type="button" id="cx">Cancel</button>${row.id&&me.level=="admin"?'<button type="button" id="del">Delete</button>':""}<span id="msg"></span></div></form>`;
 $("#cx").onclick=show;
 $("#f").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target),o={};
  spec.forEach(([k,,t])=>{o[k]=t=="bool"?fd.has(k):t=="num"?(+fd.get(k)||0):(fd.get(k).trim()||null)});
  const {error}=await(row.id?sb.from(tab).update(o).eq("id",row.id):sb.from(tab).insert(o));
  if(error)$("#msg").textContent="Couldn't save: "+error.message;else show()};
 if(row.id&&me.level=="admin")$("#del").onclick=async()=>{if(!confirm("Delete this for good?"))return;const {error}=await sb.from(tab).delete().eq("id",row.id);if(error)$("#msg").textContent=error.message;else show()};
}
start();
