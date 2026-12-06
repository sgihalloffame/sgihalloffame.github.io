const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const page=document.body.dataset.page;
const NAV=[["index.html","Gate","home"],["leadership.html","Supreme Command","lead"],["kayo.html","Kayocletian","kayo"],["hall.html","The Roster","hall"]];
$("#nav").innerHTML=`<a class="logo" href="index.html"><i class="c"></i><i class="t"></i><i class="s"></i><b>SGI</b></a><nav>${NAV.map(n=>`<a href="${n[0]}" class="${n[2]==page?"on":""}">${n[1]}</a>`).join("")}</nav>`;
$("#foot").innerHTML=`<p>Squid Game International Hall of Fame. Since 2021.</p><p class="dim">Every name here helped build the game.</p>`;
const ov=document.createElement("div");ov.className="ov";document.body.append(ov);
addEventListener("pageshow",()=>ov.classList.remove("go"));
document.addEventListener("click",e=>{const a=e.target.closest("a[href$='.html']");if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();ov.classList.add("go");setTimeout(()=>location.href=a.href,450)});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.12});
const watch=r=>$$(".rv",r).forEach(el=>io.observe(el));
const num=i=>String(i+1).padStart(3,"0");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rk=r=>RANKS.indexOf(r)<0?99:RANKS.indexOf(r);

if(page=="home"){
 const all=LEAD.length+ROSTER.length;
 $$("[data-n]").forEach(el=>{const t=+el.dataset.n||all;let v=0;const st=performance.now();(function f(n){const p=Math.min((n-st)/1600,1);el.textContent=Math.round(t*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(st)});
 $("#ranks").innerHTML=RANKS.map(r=>`<a href="hall.html#${encodeURIComponent(r)}" class="rv"><b>${ROSTER.filter(m=>m[0]==r).length+LEAD.filter(m=>m.rank==r).length}</b><span>${r}</span></a>`).join("");
 document.addEventListener("pointermove",e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;$$(".shape").forEach((s,i)=>s.style.transform=`translate(${x*(i+1)*30}px,${y*(i+1)*30}px)`)});
}
if(page=="lead"){
 $("#lead").innerHTML=LEAD.map((m,i)=>`<article class="card big rv"><div class="pn">${num(i)}</div><div class="body"><h2>${esc(m.name)}</h2><p class="meta">${esc(m.rank)}, ${esc(m.yrs)}${m.alts?" · aka "+esc(m.alts):""}</p><p class="role">${esc(m.role)}</p>${PERS[m.name]?`<p><b class="pers">Personality</b> ${esc(PERS[m.name])}</p>`:""}${m.bio?`<p>${esc(m.bio)}</p>`:""}${m.quote?`<blockquote>“${esc(m.quote)}”</blockquote>`:""}${m.rl?`<p class="dim">${esc(m.rl)}</p>`:""}${m.by?`<p class="dim">Written by ${esc(m.by)}</p>`:""}${m.name=="Kayocletian"?`<p><a class="btn" href="kayo.html">Read his full page</a></p>`:""}</div></article>`).join("");
 if(page=="kayo"){
 $("#words").innerHTML=LEAD.filter(m=>m.by&&m.by.includes("Kayocletian")&&m.name!="Kayocletian").map(m=>`<blockquote class="rv"><b>${esc(m.name)}</b><br>${esc(m.bio)}</blockquote>`).join("");
 const line=$("#tlfill"),tl=$(".tl");const upd=()=>{const r=tl.getBoundingClientRect();line.style.height=Math.max(0,Math.min(r.height,innerHeight*.6-r.top))+"px"};
 addEventListener("scroll",upd,{passive:true});upd();
}
watch(document);
 $$(".card").forEach(c=>{c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect();c.style.setProperty("--x",(e.clientX-r.left)/r.width*100+"%");c.style.setProperty("--y",(e.clientY-r.top)/r.height*100+"%")})});
}
if(page=="hall"){
 const all=[...LEAD.map(m=>[m.rank,m.name,m.yrs,m.role,m.quote,m.bio,PERS[m.name]]),...ROSTER.map(m=>[m[0],m[1],m[2],m[3],m[4],null,PERS[m[1]]])].sort((a,b)=>rk(a[0])-rk(b[0]));
 let f=decodeURIComponent(location.hash.slice(1))||"All";
 $("#chips").innerHTML=["All",...RANKS].map(r=>`<button data-r="${r}">${r}</button>`).join("");
 const draw=()=>{const q=$("#q").value.toLowerCase();
  $$("#chips button").forEach(b=>b.classList.toggle("on",b.dataset.r==f));
  const L=all.filter(m=>(f=="All"||m[0]==f)&&(m.join(" ").toLowerCase().includes(q)));
  $("#count").textContent=L.length+" eliminated from obscurity";
  $("#grid").innerHTML=L.map((m,i)=>`<button class="card sm" data-i="${all.indexOf(m)}" style="animation-delay:${Math.min(i,20)*30}ms"><div class="pn">${num(all.indexOf(m))}</div><div><h3>${esc(m[1])}</h3><p class="meta">${esc(m[0])}, ${esc(m[2])}</p></div></button>`).join("")||`<p class="dim">No players match. Try a shorter name or pick All.</p>`};
 $("#q").oninput=draw;$("#chips").onclick=e=>{if(e.target.dataset.r){f=e.target.dataset.r;history.replaceState(0,"","#"+encodeURIComponent(f));draw()}};
 const md=$("#modal");
 $("#grid").onclick=e=>{const c=e.target.closest(".card");if(!c)return;const i=+c.dataset.i,m=all[i];
  md.innerHTML=`<div class="box"><button class="x" aria-label="Close">×</button><div class="pn">${num(i)}</div><h2>${esc(m[1])}</h2><p class="meta">${esc(m[0])}, ${esc(m[2])}</p><p>${esc(m[5]||m[3])}</p>${m[6]?`<p><b class="pers">Personality</b> ${esc(m[6])}</p>`:""}${m[4]?`<blockquote>“${esc(m[4])}”</blockquote>`:""}</div>`;md.classList.add("open")};
 md.onclick=e=>{if(e.target==md||e.target.classList.contains("x"))md.classList.remove("open")};
 addEventListener("keydown",e=>e.key=="Escape"&&md.classList.remove("open"));
 draw();
}
watch(document);
