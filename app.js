const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const page=document.body.dataset.page;
const NAV=[["index.html","Home","home"],["leadership.html","Supreme Command","lead"],["kayo.html","Kayocletian","kayo"],["hall.html","Roster","hall"],["admin.html","Admin","admin"]];
$("#nav").innerHTML=`<a class="logo" href="index.html">SGI Hall of Fame</a><nav>${NAV.map(n=>`<a href="${n[0]}" class="${n[2]==page?"on":""}">${n[1]}</a>`).join("")}</nav>`;
$("#foot").innerHTML="Squid Game International, since 2021. Site by Collidion (OnstreamYT).";
const num=i=>String(i+1).padStart(3,"0");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rk=r=>RANKS.indexOf(r)<0?99:RANKS.indexOf(r);
const extra=(pers,bio,quote)=>(bio?`<p>${esc(bio)}</p>`:"")+(pers?`<p><span class="pers">Personality</span>${esc(pers)}</p>`:"")+(quote?`<blockquote>“${esc(quote)}”</blockquote>`:"");

loadData().then(()=>{
if(page=="home"){
 $("#ranks").innerHTML=RANKS.map((r,i)=>`<a href="hall.html#${encodeURIComponent(r)}" style="--i:${i}"><span>${r}</span><span>${ROSTER.filter(m=>m[0]==r).length+LEAD.filter(m=>m.rank==r).length}</span></a>`).join("");
 $("#total").textContent=LEAD.length+ROSTER.length;
 const nm=[...LEAD.map(m=>m.name),...ROSTER.map(m=>m[1].split(" / ")[0])].join("|").split("|").map(n=>n+"<i>"+["○","△","□"][n.length%3]+"</i>").join("");
 $("#tk").innerHTML=nm+nm;
}
if(page=="lead"){
 $("#lead").innerHTML=LEAD.map((m,i)=>`<article class="file c${i%3}"><div class="patch"><i>${num(i)}</i></div><div><h2>${esc(m.name)}</h2><p class="meta">${esc(m.rank)}, ${esc(m.yrs)}${m.alts?". Also known as "+esc(m.alts):""}</p><p class="role">${esc(m.role)}</p>${extra(PERS[m.name],m.bio,m.quote)}${m.rl?`<p class="dim">${esc(m.rl)}</p>`:""}${m.by?`<p class="dim">Written by ${esc(m.by)}</p>`:""}${m.name=="Kayocletian"?`<p><a class="btn" href="kayo.html">Read his full page</a></p>`:""}</div></article>`).join("");
}
if(page=="hall"){
 const all=[...LEAD.map(m=>[m.rank,m.name,m.yrs,m.role,m.quote,m.bio,PERS[m.name]]),...ROSTER.map(m=>[m[0],m[1],m[2],m[3],m[4],null,PERS[m[1]]])].sort((a,b)=>rk(a[0])-rk(b[0]));
 let f=decodeURIComponent(location.hash.slice(1))||"All";
 $("#tabs").innerHTML=["All",...RANKS].map(r=>`<button data-r="${r}">${r}</button>`).join("");
 const draw=()=>{const q=$("#q").value.toLowerCase();
  $$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.r==f));
  const L=all.filter(m=>(f=="All"||m[0]==f)&&m.join(" ").toLowerCase().includes(q));
  $("#count").textContent=L.length+" people";
  $("#list").innerHTML=L.map((m,i)=>`<li style="animation-delay:${Math.min(i,15)*25}ms"><button class="row" aria-expanded="false"><span class="n s${rk(m[0])%3}">${["○","△","□"][rk(m[0])%3]} ${num(all.indexOf(m))}</span><span class="nm">${esc(m[1])}</span><span>${esc(m[0])}</span><span class="yr">${esc(m[2])}</span></button><div class="det" hidden><p>${esc(m[3])}</p>${extra(m[6],m[5],m[4])}${m[1]=="Kayocletian"?`<p><a href="kayo.html">His full page</a></p>`:""}</div></li>`).join("")||"<li class='dim' style='padding:16px 0'>Nobody matches that.</li>"};
 $("#q").oninput=draw;
 $("#tabs").onclick=e=>{if(e.target.dataset.r){f=e.target.dataset.r;history.replaceState(0,"","#"+encodeURIComponent(f));draw()}};
 $("#list").onclick=e=>{const b=e.target.closest(".row");if(!b)return;const d=b.nextElementSibling,o=d.hidden;d.hidden=!o;b.setAttribute("aria-expanded",o)};
 draw();
}
if(page=="kayo"){
 $("#tlist").innerHTML=TIMELINE.map(t=>`<article><time>${esc(t.label)}</time><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p></article>`).join("");
 $("#words").innerHTML=LEAD.filter(m=>m.by&&m.by.includes("Kayocletian")&&m.name!="Kayocletian").map(m=>`<p><b>${esc(m.name)}.</b> ${esc(m.bio)}</p>`).join("");
 const line=$("#tlfill"),tl=$(".tl");const upd=()=>{const r=tl.getBoundingClientRect();line.style.height=Math.max(0,Math.min(r.height,innerHeight*.6-r.top))+"px"};
 addEventListener("scroll",upd,{passive:true});upd();
}

});
