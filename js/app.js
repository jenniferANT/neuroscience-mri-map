{
const {REFS,DOM,NODES,EDGES}=window.NMAP;
const $=s=>document.querySelector(s);
const tr=s=>window.I18N?I18N.t(s):s,isVi=()=>!!(window.I18N&&I18N.lang==="vi");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const strip=h=>h.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&");

let store={notes:{},mine:[]};
try{const raw=localStorage.getItem("nmap.v1");if(raw){const o=JSON.parse(raw);if(o&&typeof o==="object"){store.notes=o.notes||{};store.mine=Array.isArray(o.mine)?o.mine:[]}}}catch(e){}
const saveLocal=()=>{try{localStorage.setItem("nmap.v1",JSON.stringify(store))}catch(e){}};
let db=null;
let sel=null,query="";
const show={1:true,2:true,34:true,0:true};
const vis=n=>n.d===0?show[0]:n.d>2?show[34]:show[n.d];

const allNodes=()=>NODES.concat(store.mine.map(m=>({id:m.id,d:0,t:m.label,mine:m})));
const allEdges=()=>EDGES.concat(store.mine.filter(m=>m.link).map(m=>[m.id,m.rel||tr("relates to"),m.link,1]));
const byId=id=>allNodes().find(n=>n.id===id);

function refHtml(k){const r=REFS[k];if(!r)return"";
 let l=[];if(r.doi)l.push(`<a href="https://doi.org/${encodeURI(r.doi)}" target="_blank" rel="noopener">DOI</a>`);
 if(r.pmid)l.push(`<a href="https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/" target="_blank" rel="noopener">PubMed ${r.pmid}</a>`);
 if(r.book)l.push("textbook");
 return `<li>${esc(r.c)} <span class="mute">${l.join(" · ")}</span></li>`}

/* ---------- map ---------- */
const svg=$("#map");let W=0,H=0;const pos={};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function anchors(){return W<640?{1:[W*.5,H*.17],2:[W*.5,H*.82],3:[W*.5,H*.5],4:[W*.5,H*.5],0:[W*.5,H*.5]}:{1:[W*.22,H*.5],2:[W*.78,H*.5],3:[W*.5,H*.55],4:[W*.5,H*.55],0:[W*.5,H*.14]}}
function layout(keep){
 W=Math.round(svg.clientWidth||svg.parentNode.clientWidth||800);H=W<640?1200:800;
 svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.style.height=H+"px";
 const N=allNodes(),E=allEdges(),A=anchors(),rnd=rng(11);
 N.forEach(n=>{if(!keep||!pos[n.id]){let a=A[n.d];if(n.mine&&n.mine.link&&pos[n.mine.link]&&keep)a=[pos[n.mine.link].x,pos[n.mine.link].y-40];pos[n.id]={x:a[0]+(rnd()-.5)*180,y:a[1]+(rnd()-.5)*180}}});
 const k=Math.sqrt(W*H/N.length)*.36,its=keep?120:420;let t0=keep?W/40:W/7;
 const mx=W<640?30:40;
 for(let i=0;i<its;i++){
  const t=t0*(1-i/its)+.5,dsp={};N.forEach(n=>dsp[n.id]={x:0,y:0});
  for(let a=0;a<N.length;a++)for(let b=a+1;b<N.length;b++){
   const p=pos[N[a].id],q=pos[N[b].id];let dx=p.x-q.x,dy=p.y-q.y;const d=Math.max(Math.hypot(dx,dy),1);const f=k*k/d;dx/=d;dy/=d;
   dsp[N[a].id].x+=dx*f;dsp[N[a].id].y+=dy*f;dsp[N[b].id].x-=dx*f;dsp[N[b].id].y-=dy*f}
  E.forEach(e=>{const p=pos[e[0]],q=pos[e[2]];if(!p||!q)return;let dx=p.x-q.x,dy=p.y-q.y;const d=Math.max(Math.hypot(dx,dy),1);const f=d*d/k*.55;dx/=d;dy/=d;
   dsp[e[0]].x-=dx*f;dsp[e[0]].y-=dy*f;dsp[e[2]].x+=dx*f;dsp[e[2]].y+=dy*f});
  N.forEach(n=>{const a=A[n.d],p=pos[n.id],v=dsp[n.id];v.x+=(a[0]-p.x)*k/120;v.y+=(a[1]-p.y)*k/170;
   const L=Math.max(Math.hypot(v.x,v.y),.01),m=Math.min(L,t);p.x+=v.x/L*m;p.y+=v.y/L*m;
   p.x=Math.min(W-mx,Math.max(mx,p.x));p.y=Math.min(H-24,Math.max(48,p.y))})
 }
 /* label collision pass: keep text boxes apart */
 const box=n=>{const p=pos[n.id],w=lw(n),r=isR(n,p);return{x0:r?p.x-8:p.x-w,x1:r?p.x+w:p.x+8,y:p.y}};
 for(let it=0;it<80;it++){let moved=false;
  for(let a=0;a<N.length;a++)for(let b=a+1;b<N.length;b++){const A1=box(N[a]),B1=box(N[b]);
   if(A1.x0<B1.x1&&B1.x0<A1.x1&&Math.abs(A1.y-B1.y)<20){const pa=pos[N[a].id],pb=pos[N[b].id],dir=pa.y<=pb.y?-1:1,sh=(20-Math.abs(A1.y-B1.y))/2+.5;
    pa.y=Math.min(H-24,Math.max(48,pa.y+dir*sh));pb.y=Math.min(H-24,Math.max(48,pb.y-dir*sh));moved=true}}
  if(!moved)break}
}
const lw=n=>n.t.length*7.4+16,isR=(n,p)=>{const w=lw(n);return p.x<W*.6?(p.x+w<W-4||p.x-w<4):p.x-w<4};
function matches(n){if(!query)return true;const q=query.toLowerCase(),en=n._en||{};return(n.t+" "+(n.tt||"")+" "+strip(n.s||"")+" "+(en.t||"")+" "+(en.tt||"")+" "+strip(en.s||"")+" "+(n.mine?(n.mine.note||""):"")).toLowerCase().includes(q)}
function draw(){
 const N=allNodes().filter(vis),ids=new Set(N.map(n=>n.id));
 const E=allEdges().filter(e=>ids.has(e[0])&&ids.has(e[2]));
 const nb=new Set();if(sel){nb.add(sel);E.forEach(e=>{if(e[0]===sel)nb.add(e[2]);if(e[2]===sel)nb.add(e[0])})}
 let h=`<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--line)"/></marker><marker id="aron" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
 const A=anchors();
 if(W>=640){h+=`<text class="zone" x="${A[1][0]}" y="22" text-anchor="middle" fill="var(--d1)">${tr("01 Foundations of neuroscience")}</text><text class="zone" x="${A[2][0]}" y="22" text-anchor="middle" fill="var(--d2)">${tr("02 MRI physics")}</text>`}
 let labels="";
 E.forEach(e=>{const p=pos[e[0]],q=pos[e[2]];if(!p||!q)return;const on=sel&&(e[0]===sel||e[2]===sel),dim=sel&&!on;
  const dx=q.x-p.x,dy=q.y-p.y,d=Math.max(Math.hypot(dx,dy),1),r1=on&&e[0]===sel?11:8,r2=on&&e[2]===sel?14:11;
  const x1=p.x+dx/d*r1,y1=p.y+dy/d*r1,x2=q.x-dx/d*r2,y2=q.y-dy/d*r2;
  h+=`<line class="e${on?" on":""}${dim?" dim":""}${e[3]?" mine":""}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" marker-end="url(#${on?"aron":"ar"})"/>`;
  if(on)labels+=`<text class="el" x="${((p.x+q.x)/2).toFixed(1)}" y="${((p.y+q.y)/2-4).toFixed(1)}" text-anchor="middle">${esc(e[1])}</text>`});
 N.forEach(n=>{const p=pos[n.id],right=isR(n,p),dim=(sel&&!nb.has(n.id))||!matches(n);
  h+=`<g style="--i:${N.indexOf(n)}" class="n d${n.d}${n.id===sel?" sel":""}${dim?" dim":""}" data-id="${esc(n.id)}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(n.t)}"><circle r="${n.id===sel?10:7}"/><text x="${right?12:-12}" y="4.5" text-anchor="${right?"start":"end"}">${esc(n.t)}</text></g>`});
 svg.innerHTML=h+labels;
}
function select(id,scroll){sel=id&&byId(id)?id:null;draw();renderPanel();$("#clearsel").hidden=!sel;
 if(!sel){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
 if(sel){try{history.replaceState(null,"","#"+sel)}catch(e){}}
 if(scroll&&innerWidth<=900)$("#panel").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}

let drag=null;
const toSvg=ev=>{const r=svg.getBoundingClientRect();return{x:(ev.clientX-r.left)*W/r.width,y:(ev.clientY-r.top)*H/r.height}};
svg.addEventListener("pointerdown",ev=>{const g=ev.target.closest(".n");if(!g)return;drag={id:g.dataset.id,s:toSvg(ev),m:false};svg.setPointerCapture(ev.pointerId)});
svg.addEventListener("pointermove",ev=>{if(!drag)return;const p=toSvg(ev);if(!drag.m&&Math.hypot(p.x-drag.s.x,p.y-drag.s.y)<5)return;drag.m=true;
 pos[drag.id].x=Math.min(W-20,Math.max(20,p.x));pos[drag.id].y=Math.min(H-12,Math.max(12,p.y));draw()});
const endDrag=ev=>{if(!drag)return;const d=drag;drag=null;if(!d.m)select(d.id===sel?null:d.id,true)};
svg.addEventListener("pointerup",endDrag);svg.addEventListener("pointercancel",()=>{drag=null});
svg.addEventListener("keydown",ev=>{const g=ev.target.closest&&ev.target.closest(".n");if(g&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();select(g.dataset.id,true);const again=svg.querySelector(`.n[data-id="${CSS.escape(g.dataset.id)}"]`);again&&again.focus()}});

/* ---------- panel ---------- */
const P=$("#panel");
const intro=()=>isVi()?`<p class="tag d1">Bắt đầu từ đây</p><h2>Chọn một khái niệm</h2><p>Nút đỏ là nền tảng khoa học thần kinh, nút xanh là vật lý MRI, nút vàng là các chủ đề hình ảnh học mà chúng dẫn tới. Mỗi nút mở ra phần giải thích, các mối quan hệ có nhãn, nguồn tham khảo và câu hỏi ôn tập, kèm chỗ để bạn ghi chú.</p><p>Lộ trình gợi ý: <button class="lk" data-sel="neuron">Nơ-ron</button> → <button class="lk" data-sel="myelin">Myelin</button> → <button class="lk" data-sel="t1">Thư giãn T1</button> → <button class="lk" data-sel="trte">TR &amp; TE</button> → <button class="lk" data-sel="t1wt2w">Ảnh T1w &amp; T2w</button>.</p><p>Lộ trình thứ hai tới fMRI: <button class="lk" data-sel="synapse">Synap hóa học</button> → <button class="lk" data-sel="nvc">Kết hợp thần kinh–mạch</button> → <button class="lk" data-sel="t2">T2 &amp; T2*</button> → <button class="lk" data-sel="fmri">fMRI &amp; BOLD</button>.</p>`:`<p class="tag d1">Start here</p><h2>Pick a concept</h2><p>Red nodes are neuroscience foundations, blue nodes MRI physics, gold nodes the imaging topics they lead to. Each opens an explanation, its labelled relationships, sources and recall questions, with space for your notes.</p><p>Suggested path: <button class="lk" data-sel="neuron">Neuron</button> → <button class="lk" data-sel="myelin">Myelin</button> → <button class="lk" data-sel="t1">T1 relaxation</button> → <button class="lk" data-sel="trte">TR &amp; TE</button> → <button class="lk" data-sel="t1wt2w">T1w &amp; T2w images</button>.</p><p>A second path into fMRI: <button class="lk" data-sel="synapse">Chemical synapse</button> → <button class="lk" data-sel="nvc">Neurovascular coupling</button> → <button class="lk" data-sel="t2">T2 &amp; T2*</button> → <button class="lk" data-sel="fmri">fMRI &amp; BOLD</button>.</p>`;
const DGN={neuron:"Neuron and synapse diagram",ap:"Action potential trace",chain:"MRI signal chain",lab:"Contrast lab"};
const closeBtn=()=>`<button class="x" data-close="1" aria-label="${tr("Close")}" title="${tr("Close")}">×</button>`;
function renderPanel(){
 const n=sel&&byId(sel);if(!n){P.innerHTML=intro();return}
 const E=allEdges(),out=E.filter(e=>e[0]===n.id),inn=E.filter(e=>e[2]===n.id);
 const rel=out.map(e=>`<li>${tr("This")} <span>${esc(e[1])}</span> <button class="lk" data-sel="${esc(e[2])}">${esc(byId(e[2])?.t)}</button></li>`).join("")+inn.map(e=>`<li><button class="lk" data-sel="${esc(e[0])}">${esc(byId(e[0])?.t)}</button> <span>${esc(e[1])}</span> ${tr("this")}</li>`).join("");
 if(n.mine){const m=n.mine;
  P.innerHTML=`${closeBtn()}<p class="tag d0">${DOM[0]}</p><h2>${esc(m.label)}</h2>${m.note?`<p style="white-space:pre-wrap">${esc(m.note)}</p>`:""}<h3>${tr("How it connects")}</h3><ul class="rel">${rel||`<li class=mute>${tr("Not linked yet.")}</li>`}</ul><p style="margin-top:16px"><button class="btn ghost" data-del="${esc(m.id)}">${tr("Delete node")}</button></p>`;return}
 P.innerHTML=`${closeBtn()}<p class="tag d${n.d}">${DOM[n.d]}</p><h2>${esc(n.tt||n.t)}</h2><div class="sum">${n.s}</div>${n.dg?`<p class="godg"><button class="lk" data-go="${n.dg}">${tr(DGN[n.dg])} ↓</button></p>`:""}
 <h3>${tr("How it connects")}</h3><ul class="rel">${rel}</ul>
 <h3>${tr("Check yourself")}</h3>${n.q.map(x=>`<details><summary>${esc(x[0])}</summary><p>${esc(x[1])}</p></details>`).join("")}
 <h3>${tr("Sources")}</h3><ol class="refs">${n.r.map(refHtml).join("")}</ol>
 <h3>${tr("My notes")}</h3><textarea id="note" aria-label="${tr("My notes on")} ${esc(n.t)}" placeholder="${tr("Your own words: what clicked, what is still fuzzy, links you see")}"></textarea><p class="small mute" id="nstat"></p>`;
 const ta=$("#note");ta.value=store.notes[n.id]||"";ta.dataset.id=n.id;
}
let ntimer=null;
P.addEventListener("input",ev=>{if(ev.target.id!=="note")return;const id=ev.target.dataset.id,v=ev.target.value;$("#nstat").textContent=tr("Saving…");clearTimeout(ntimer);
 ntimer=setTimeout(()=>{store.notes[id]=v;saveLocal();if(db){db.doc("notes/"+id).set({id,text:v,at:Date.now()}).then(()=>{const s=$("#nstat");if(s)s.textContent=tr("Saved to your account")}).catch(()=>{const s=$("#nstat");if(s)s.textContent=tr("Saved in this browser; account sync failed")})}else{const s=$("#nstat");if(s)s.textContent=tr("Saved in this browser")}},700)});
P.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
 if(b.dataset.close){select(null);return}
 if(b.dataset.sel)select(b.dataset.sel,true);
 else if(b.dataset.go){const el=document.getElementById("dg-"+b.dataset.go);el&&el.scrollIntoView({block:"start"})}
 else if(b.dataset.del){if(b.dataset.armed){delMine(b.dataset.del)}else{b.dataset.armed=1;b.textContent=tr("Tap again to delete");b.className="btn warn"}}});

/* ---------- search & filters ---------- */
const qEl=$("#q"),sg=$("#sugg");let sgi=-1,hits=[];
const still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function hideSugg(){sg.hidden=true;qEl.setAttribute("aria-expanded","false");qEl.removeAttribute("aria-activedescendant")}
function paintSugg(){sg.querySelectorAll("[role=option]").forEach((li,i)=>li.setAttribute("aria-selected",String(i===sgi)));if(sgi>=0){qEl.setAttribute("aria-activedescendant","sg"+sgi);const li=$("#sg"+sgi);li&&li.scrollIntoView({block:"nearest"})}}
function renderSugg(){const q=query.toLowerCase();if(!q){hideSugg();return}
 const all=allNodes().filter(vis),inT=n=>n.t.toLowerCase().includes(q)||!!(n._en&&n._en.t.toLowerCase().includes(q));
 hits=all.filter(inT).concat(all.filter(n=>!inT(n)&&matches(n))).slice(0,8);sgi=hits.length?0:-1;
 sg.innerHTML=hits.length?hits.map((n,i)=>`<li role="option" id="sg${i}" data-id="${esc(n.id)}"><i class="dot d${n.d}"></i><b>${esc(n.t)}</b><span>${esc((DOM[n.d]||"").replace(/^.*·\s*/,""))}</span></li>`).join(""):`<li class="none">${tr("No matches")}</li>`;
 sg.hidden=false;qEl.setAttribute("aria-expanded","true");paintSugg()}
function pickSugg(id){hideSugg();select(id);$("#mapband").scrollIntoView({behavior:still()?"auto":"smooth",block:"start"})}
qEl.addEventListener("input",ev=>{query=ev.target.value.trim();draw();renderSugg()});
qEl.addEventListener("keydown",ev=>{if(sg.hidden&&ev.key!=="Enter")return;
 if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ev.preventDefault();if(hits.length){sgi=(sgi+(ev.key==="ArrowDown"?1:-1)+hits.length)%hits.length;paintSugg()}}
 else if(ev.key==="Enter"){ev.preventDefault();if(sgi>=0&&hits[sgi])pickSugg(hits[sgi].id)}
 else if(ev.key==="Escape"){hideSugg()}});
qEl.addEventListener("focus",()=>{if(query)renderSugg()});
qEl.addEventListener("blur",()=>setTimeout(hideSugg,150));
sg.addEventListener("mousedown",ev=>ev.preventDefault());
sg.addEventListener("click",ev=>{const li=ev.target.closest("[data-id]");if(li)pickSugg(li.dataset.id)});
$("#clearsel").addEventListener("click",()=>select(null));
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{const f=b.dataset.f;show[f]=!show[f];b.setAttribute("aria-pressed",show[f]);draw()}));

/* ---------- signal chain ---------- */
const CHAIN=[["spin","Protons in B₀","A tiny excess aligns: net M₀","Proton trong B₀","Một lượng dư rất nhỏ thẳng hàng: từ hóa thực M₀"],["b0","Larmor frequency","ω₀ = γB₀, 127.7 MHz at 3 T","Tần số Larmor","ω₀ = γB₀, 127,7 MHz tại 3 T"],["rf","RF pulse","Tips M into the transverse plane","Xung RF","Lật M vào mặt phẳng ngang"],["t2","Signal and decay","FID fades with T2*; echoes recover T2","Tín hiệu và suy giảm","FID tắt dần theo T2*; tín hiệu vang khôi phục T2"],["grad","Gradients","Slice, phase and frequency encoding","Gradient","Mã hóa lát cắt, pha và tần số"],["kspace","k-space","Samples of spatial frequency","Không gian k","Các mẫu tần số không gian"],["res","Fourier transform","Image of voxels; SNR versus detail","Biến đổi Fourier","Ảnh gồm các voxel; SNR đánh đổi với chi tiết"],["trte","Contrast","TR, TE and TI set T1, T2 or PD weighting","Tương phản","TR, TE và TI quyết định trọng T1, T2 hay PD"]];
function renderChain(){const v=isVi()?2:0;$("#chain").innerHTML=CHAIN.map((c,i)=>`<button data-sel="${c[0]}" style="--i:${i}"><em>${String(i+1).padStart(2,"0")}</em><b>${c[1+v]}${i<CHAIN.length-1?" →":""}</b><span>${c[2+v]}</span></button>`).join("")}
renderChain();
$("#chain").addEventListener("click",ev=>{const b=ev.target.closest("button");if(b){select(b.dataset.sel);$("#map").scrollIntoView({block:"start"})}});

/* ---------- contrast lab ---------- */
const TIS=[{k:"wm",n:"White matter",T1:1084,T2:69,PD:.70,c:"var(--d2)"},{k:"gm",n:"Grey matter",T1:1820,T2:99,PD:.80,c:"var(--d1)"},{k:"csf",n:"CSF",T1:4000,T2:2000,PD:1,c:"var(--nx)"}];
const L={tr:$("#lab-tr"),te:$("#lab-te"),ti:$("#lab-ti"),se:$("#lab-se"),ir:$("#lab-ir")};
const sig=(t,ir,TR,TE,TI)=>t.PD*(ir?Math.abs(1-2*Math.exp(-TI/t.T1)+Math.exp(-TR/t.T1)):(1-Math.exp(-TR/t.T1)))*Math.exp(-TE/t.T2);
function wavy(cx,cy,rx,ry,a1,a2){let d="";for(let i=0;i<=180;i++){const th=i/180*2*Math.PI,m=1+a1*Math.sin(14*th)+a2*Math.sin(23*th+1);d+=(i?"L":"M")+(cx+rx*m*Math.cos(th)).toFixed(1)+" "+(cy+ry*m*Math.sin(th)).toFixed(1)}return d+"Z"}
const GMP=wavy(150,165,112,138,.035,.018),WMP=wavy(150,165,84,108,.07,.03);
function lab(){
 const ir=L.ir.checked,TR=+L.tr.value,TE=+L.te.value,TI=+L.ti.value;L.ti.disabled=!ir;
 $("#o-tr").textContent=TR+" ms";$("#o-te").textContent=TE+" ms";$("#o-ti").textContent=ir?TI+" ms":tr("(inversion recovery only)");
 const S=TIS.map(t=>sig(t,ir,TR,TE,TI)),mx=Math.max(...S,1e-6),g=S.map(s=>Math.round(Math.pow(s/mx,.8)*235+10));
 const col=i=>`rgb(${g[i]},${g[i]},${g[i]})`;
 $("#slice").innerHTML=`<rect x="0" y="0" width="300" height="330" rx="14" fill="#000"/><ellipse cx="150" cy="165" rx="124" ry="150" fill="${col(2)}"/><path d="${GMP}" fill="${col(1)}"/><path d="${WMP}" fill="${col(0)}"/>
 <rect x="148" y="16" width="4" height="78" fill="${col(2)}"/><rect x="148" y="236" width="4" height="78" fill="${col(2)}"/>
 <path d="M146 130 C120 120 112 150 118 178 C122 196 134 200 140 186 C144 170 140 150 146 140Z" fill="${col(2)}"/><path d="M154 130 C180 120 188 150 182 178 C178 196 166 200 160 186 C156 170 160 150 154 140Z" fill="${col(2)}"/>
 <g stroke="var(--ink)" stroke-width="1.3" fill="none"><path d="M262 60 L310 60"/><path d="M214 130 L310 130"/><path d="M184 180 L310 200"/></g>
 <g font-size="14" fill="var(--ink)"><text x="316" y="64">${tr("Grey matter")}</text><text x="316" y="134">${tr("White matter")}</text><text x="316" y="204">CSF</text><text x="316" y="222" font-size="12.5" fill="var(--mute)">${tr("ventricles, sulci")}</text></g>`;
 $("#bars").innerHTML=TIS.map((t,i)=>`<div><span>${tr(t.n)}</span><span><b style="width:${(S[i]/mx*100).toFixed(1)}%;background:${t.c}"></b></span><span class="small">${(S[i]/mx*100).toFixed(0)}%</span></div>`).join("");
 const ord=TIS.map((t,i)=>[t,S[i]]).sort((a,b)=>b[1]-a[1]);
 const SH=isVi()?{wm:"Chất trắng",gm:"Chất xám",csf:"CSF"}:{wm:"WM",gm:"GM",csf:"CSF"};let msg=ord.map(x=>SH[x[0].k]).join(" > ");
 let kind="";
 if(ir&&S[2]/mx<.06)kind="CSF nulled: a FLAIR-type image.";
 else if(ord[0][0].k==="wm"&&ord[2][0].k==="csf")kind="White brighter than grey, CSF dark: the T1-weighted pattern.";
 else if(ord[0][0].k==="csf"&&S[1]>S[0]&&S[2]/mx>.95&&S[1]/S[2]<.75)kind="CSF brightest, grey over white: the T2-weighted pattern.";
 else if(!ir&&TR>=2000&&TE<=30)kind="Little T1 or T2 effect: mostly proton-density weighting.";
 else kind="Mixed weighting: tissues are hard to tell apart.";
 $("#readout").textContent=msg+". "+tr(kind);
 /* curves */
 const c1=$("#c1"),c2=$("#c2"),X0=34,X1=280,Y0=160,Y1=14;
 const tmax=Math.max(ir?Math.max(TI,TR)*1.05:TR*1.25,1200);
 const ymap=v=>ir?(Y0+Y1)/2-v*(Y0-Y1)/2:Y0-v*(Y0-Y1),xm=t=>X0+t/tmax*(X1-X0);
 let h=`<path d="M${X0} ${Y1} L${X0} ${Y0} L${X1} ${Y0}" stroke="var(--mute)" fill="none"/>`;
 if(ir)h+=`<path d="M${X0} ${ymap(0)} L${X1} ${ymap(0)}" stroke="var(--line)"/>`;
 const mark=ir?TI:TR;h+=`<path d="M${xm(mark)} ${Y1} L${xm(mark)} ${Y0}" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${Math.min(xm(mark)+4,X1-30)}" y="${Y1+10}">${ir?"TI":"TR"}</text>`;
 const ends=[];
 TIS.forEach(t=>{let d="";for(let i=0;i<=80;i++){const tt=i/80*tmax,v=ir?1-2*Math.exp(-tt/t.T1):1-Math.exp(-tt/t.T1);d+=(i?"L":"M")+xm(tt).toFixed(1)+" "+ymap(v).toFixed(1)}
  h+=`<path d="${d}" fill="none" stroke="${t.c}" stroke-width="2.5"/>`;const v=ir?1-2*Math.exp(-tmax/t.T1):1-Math.exp(-tmax/t.T1);ends.push([t,ymap(v)])});
 h+=`<text x="${X0-4}" y="${Y1+4}" text-anchor="end">${ir?"+1":"1"}</text><text x="${X0-4}" y="${Y0+4}" text-anchor="end">${ir?"−1":"0"}</text><text x="${X1}" y="${Y0+18}" text-anchor="end">${Math.round(tmax)} ms</text>`;
 c1.innerHTML=h;$("#c1t").textContent=tr(ir?"Longitudinal recovery from inversion, Mz/M₀":"Longitudinal recovery, Mz/M₀");
 const tm2=Math.max(TE*1.6,200),xm2=t=>X0+t/tm2*(X1-X0);
 let h2=`<path d="M${X0} ${Y1} L${X0} ${Y0} L${X1} ${Y0}" stroke="var(--mute)" fill="none"/><path d="M${xm2(TE)} ${Y1} L${xm2(TE)} ${Y0}" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${Math.min(xm2(TE)+4,X1-30)}" y="${Y1+10}">TE</text>`;
 const lab2=[];
 TIS.forEach((t,i)=>{const s0=S[i]/Math.exp(-TE/t.T2)/mx;let d="";for(let j=0;j<=60;j++){const tt=j/60*tm2;d+=(j?"L":"M")+xm2(tt).toFixed(1)+" "+(Y0-Math.min(s0*Math.exp(-tt/t.T2),1.6)/1.6*(Y0-Y1)).toFixed(1)}
  h2+=`<path d="${d}" fill="none" stroke="${t.c}" stroke-width="2.5"/>`;lab2.push([t,Y0-Math.min(s0*Math.exp(-tm2/t.T2),1.6)/1.6*(Y0-Y1)])});
 h2+=`<text x="${X1}" y="${Y0+18}" text-anchor="end">${Math.round(tm2)} ms</text>`;
 c2.innerHTML=h2;
 /* in-place labels */
 const place=(svgEl,arr,x)=>{arr.sort((a,b)=>a[1]-b[1]);let last=-99;arr.forEach(a=>{let y=Math.max(a[1]+4,last+13);last=y;svgEl.insertAdjacentHTML("beforeend",`<text x="${x}" y="${y.toFixed(1)}" style="fill:${a[0].c}" font-weight="600">${a[0].k.toUpperCase()}</text>`)})};
 place(c1,ends,X1+4);place(c2,lab2,X1+4);
}
const PRE={t1:{ir:0,tr:500,te:15},pd:{ir:0,tr:4000,te:15},t2:{ir:0,tr:4000,te:100},flair:{ir:1,tr:9000,te:120,ti:2400}};
document.querySelector(".presets").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const p=PRE[b.dataset.p];
 L.ir.checked=!!p.ir;L.se.checked=!p.ir;L.tr.value=p.tr;L.te.value=p.te;if(p.ti)L.ti.value=p.ti;lab()});
["tr","te","ti","se","ir"].forEach(k=>L[k].addEventListener("input",lab));

/* ---------- quiz ---------- */
const QS=NODES.flatMap(n=>n.q.map((x,i)=>({k:n.id+":"+i,n,i,get q(){return this.n.q[this.i][0]},get a(){return this.n.q[this.i][1]}})));
let qs={};try{qs=JSON.parse(localStorage.getItem("nmap.quiz")||"{}")||{}}catch(e){}
let cur=null;
const pool=()=>{const v=$("#qdom").value;return QS.filter(x=>v==="all"||(v==="34"?x.n.d>2:String(x.n.d)===v))};
function qstat(){const p=pool(),known=p.filter(x=>qs[x.k]==="k").length;$("#qstat").textContent=`${known} ${tr("of")} ${p.length} ${tr("known")}`;$("#qmeter").style.width=(p.length?known/p.length*100:0)+"%"}
function nextQ(){const p=pool().filter(x=>!cur||x.k!==cur.k||pool().length===1);let tot=0;const w=p.map(x=>{const s=qs[x.k],v=s==="a"?4:s==="k"?1:3;tot+=v;return v});
 let r=Math.random()*tot,i=0;while(i<p.length-1&&(r-=w[i])>0)i++;cur=p[i];
 showQ(false)}
function showQ(keep){const a=$("#qa"),open=keep&&!a.hidden;
 $("#qtag").className="tag d"+cur.n.d;$("#qtag").textContent=cur.n.tt||cur.n.t;$("#qq").textContent=cur.q;
 a.hidden=!open;a.textContent=cur.a;$("#qcard").classList.toggle("flipped",open);
 $("#qbtns").innerHTML=open?ansBtns():`<button class="btn" data-q="show">${tr("Show answer")}</button><button class="btn ghost" data-q="skip">${tr("Skip")}</button>`;qstat()}
const ansBtns=()=>`<button class="btn" data-q="k">${tr("I knew it")}</button><button class="btn ghost" data-q="a">${tr("Review again")}</button><button class="lk" data-q="open">${tr("Open concept")}</button>`;
$("#qbtns").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;const q=b.dataset.q;
 if(q==="show"){$("#qa").hidden=false;$("#qcard").classList.add("flipped");$("#qbtns").innerHTML=ansBtns();$("#qbtns button").focus()}
 else if(q==="k"||q==="a"){qs[cur.k]=q;try{localStorage.setItem("nmap.quiz",JSON.stringify(qs))}catch(e){}nextQ()}
 else if(q==="skip")nextQ();
 else if(q==="open"){select(cur.n.id);$("#map").scrollIntoView({block:"start"})}});
$("#qdom").addEventListener("change",()=>{cur=null;nextQ()});

/* ---------- brainstorm ---------- */
function renderLinkOpts(){const sel=$("#bs-link"),v=sel.value,lc=isVi()?"vi":"en";
 sel.innerHTML=`<option value="">${tr("Not linked")}</option>`+NODES.slice().sort((a,b)=>a.t.localeCompare(b.t,lc)).map(n=>`<option value="${n.id}">${esc(n.t)}</option>`).join("");sel.value=v}
renderLinkOpts();
function renderMine(){const ul=$("#mine");
 if(!store.mine.length){ul.innerHTML=`<li class="mute">${tr("Nothing yet. Your first node will appear here and on the map as a dashed circle.")}</li>`;return}
 ul.innerHTML=store.mine.map(m=>`<li><b>${esc(m.label)}</b>${m.link?`<div class="small"><span class="mute">${esc(m.rel||tr("relates to"))}</span> ${esc(byId(m.link)?.t||"")}</div>`:""}${m.note?`<p class="small" style="white-space:pre-wrap;margin:6px 0 0">${esc(m.note)}</p>`:""}<div class="acts"><button class="btn ghost" data-show="${esc(m.id)}">${tr("Show on map")}</button><button class="btn ghost" data-del="${esc(m.id)}">${tr("Delete")}</button></div></li>`).join("")}
$("#mine").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
 if(b.dataset.show){show[0]=true;document.querySelector('.chip[data-f="0"]').setAttribute("aria-pressed","true");select(b.dataset.show);$("#map").scrollIntoView({block:"start"})}
 else if(b.dataset.del){if(b.dataset.armed)delMine(b.dataset.del);else{b.dataset.armed=1;b.textContent=tr("Tap again to delete");b.className="btn warn"}}});
function delMine(id){store.mine=store.mine.filter(m=>m.id!==id);delete pos[id];saveLocal();if(db)db.doc("mine/"+id).delete().catch(()=>{});if(sel===id)sel=null;draw();renderPanel();renderMine()}
$("#bs").addEventListener("submit",ev=>{ev.preventDefault();const label=$("#bs-label").value.trim();if(!label)return;
 const m={id:"u"+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),label,link:$("#bs-link").value,rel:$("#bs-rel").value.trim(),note:$("#bs-note").value.trim(),at:Date.now()};
 store.mine.push(m);saveLocal();if(db)db.doc("mine/"+m.id).set(m).catch(()=>{});
 ev.target.reset();layout(true);select(m.id);renderMine();$("#sync").textContent=tr(db?"Added and saved to your account.":"Added and saved in this browser.")});


/* ---------- boot ---------- */
{const qn=NODES.reduce((a,n)=>a+n.q.length,0);[["concepts",NODES.length],["links",EDGES.length],["questions",qn]].forEach(([k,v])=>{const b=document.querySelector(`[data-count="${k}"]`);if(b)b.textContent=v})}
$("#allrefs").innerHTML=Object.keys(REFS).map(refHtml).join("");
let synced=false;function setSync(on){synced=on;$("#sync").textContent=tr(on?"Your notes and nodes sync to your account.":"Notes and nodes are kept in this browser only.")}
setSync(false);
layout(false);
const h0=decodeURIComponent(location.hash.slice(1));select(byId(h0)?h0:null);
renderMine();lab();nextQ();
let lastW=W;const ro=new ResizeObserver(()=>{const w=Math.round(svg.clientWidth);if(Math.abs(w-lastW)>30){const was=lastW<640,now=w<640;lastW=w;layout(was===now);draw()}});ro.observe(svg);
addEventListener("langchange",()=>{layout(true);draw();const ta=$("#note"),txt=ta&&ta.value;renderPanel();const tb=$("#note");if(tb&&txt!=null)tb.value=txt;
 renderChain();lab();if(cur)showQ(true);if(!sg.hidden)renderSugg();renderLinkOpts();renderMine();setSync(synced)});
addEventListener("hashchange",()=>{const h=decodeURIComponent(location.hash.slice(1));if(byId(h)&&h!==sel)select(h)});

(async()=>{try{
 const c=window.claude;if(!c||!c.use)return;
 const d=await c.use("db");if(!d)return;
 const to=new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),10000));
 const [ns,ms]=await Promise.race([Promise.all([d.collection("notes").get(),d.collection("mine").get()]),to]);
 db=d;const fresh=!(ns.metadata&&ns.metadata.fromCache)&&!(ms.metadata&&ms.metadata.fromCache);
 const remoteNotes={};ns.docs.forEach(s=>{const v=s.data();if(v&&v.id)remoteNotes[v.id]=v.text||""});
 const localNotes=store.notes;store.notes=Object.assign({},localNotes,remoteNotes);
 if(fresh)Object.keys(localNotes).forEach(id=>{if(!(id in remoteNotes)&&localNotes[id])d.doc("notes/"+id).set({id,text:localNotes[id],at:Date.now()}).catch(()=>{})});
 const rm=ms.docs.map(s=>s.data()).filter(v=>v&&v.id),have=new Set(rm.map(m=>m.id)),lo=store.mine.filter(m=>!have.has(m.id));
 store.mine=rm.map(m=>Object.assign({},m)).concat(lo).sort((a,b)=>(a.at||0)-(b.at||0));
 if(fresh)lo.forEach(m=>d.doc("mine/"+m.id).set(m).catch(()=>{}));
 saveLocal();setSync(true);layout(true);draw();renderMine();
 const ta=$("#note");if(!(ta&&document.activeElement===ta))renderPanel();
}catch(e){}})();
}
