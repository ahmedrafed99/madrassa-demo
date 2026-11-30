/* ---------- simulated exam copy (SVG) ---------- */
const ANSWERS = [
 ["2x + 6 = 14","2x = 14 − 6 = 8","x = 4"], ["3x − 5 = 10","3x = 15","x = 5"], ["5(x − 2) = 3x + 4","5x − 10 = 3x + 4","2x = 14  →  x = 7"],
 ["x + y = 5  ;  x − y = 1","y = 5 − x","x − (5 − x) = 1 → x=3 , y=2"], ["n + (n+3) = 27","2n = 24","n = 12  et  15"],
];
function paperSVG(c, hl){
  const y0=110, gap=84; let s="";
  for(let y=30;y<540;y+=22) s+=`<line x1="0" x2="400" y1="${y}" y2="${y}" stroke="#bcd0ea" stroke-width="1"/>`;
  s+=`<line x1="42" x2="42" y1="0" y2="540" stroke="#e58a8a" stroke-width="1.4"/>`;
  s+=`<text x="52" y="20" font-size="9" fill="#555" font-family="Arial">Contrôle n°2 – Maths</text>`;
  s+=`<text x="52" y="52" font-size="16" fill="#1d3b8b" class="hand">${esc(c.name)}</text>`;
  s+=`<ellipse cx="338" cy="45" rx="42" ry="20" fill="none" stroke="#d11" stroke-width="2"/>`;
  s+=`<text x="338" y="53" font-size="22" font-weight="700" fill="#d11" text-anchor="middle" class="hand">${fmt(c.written)}/20</text>`;
  if(hl==="t") s+=`<ellipse cx="338" cy="45" rx="52" ry="28" fill="#ffe14d" fill-opacity=".4" stroke="#0f62fe" stroke-width="2" stroke-dasharray="5 3"/>`;
  ANSWERS.forEach((a,i)=>{
    const y=y0+i*gap;
    s+=`<text x="50" y="${y}" font-size="11" fill="#1d3b8b" font-weight="700" class="hand">Ex.${i+1}</text>`;
    a.forEach((ln,j)=> s+=`<text x="88" y="${y+j*22}" font-size="14" fill="#1d3b8b" class="hand">${ln}</text>`);
    s+=`<text x="352" y="${y+22}" font-size="16" fill="#d11" font-weight="700" text-anchor="middle" class="hand">${fmt(c.marks[i])}/${MAXES[i]}</text>`;
    s+=`<line x1="326" x2="378" y1="${y+27}" y2="${y+27}" stroke="#d11" stroke-width="1.5"/>`;
    if(hl===i) s+=`<rect x="46" y="${y-18}" width="344" height="74" fill="#ffe14d" fill-opacity=".38" stroke="#0f62fe" stroke-width="2" stroke-dasharray="5 3"/>`;
  });
  return `<svg viewBox="0 0 400 540" role="img" aria-label="${esc(c.name)}">${s}</svg>`;
}

/* ---------- exam logic ---------- */
function finalMark(c){
  const d=S.dec[c.id]||{}; const m=[...c.marks]; let any=false;
  c.flags.forEach((f,i)=>{ if(d[i]==="acc"){ any=true; if(f.q!=="t") m[f.q]=f.to; }});
  return any ? sum(m) : c.written;
}
function allDecided(c){ const d=S.dec[c.id]||{}; return c.flags.every((_,i)=>d[i]); }
function copyState(st){
  if(!st.tpl) return "none"; const c=TPL[st.tpl]; const d=S.dec[st.id];
  if(d && c.flags.length && c.flags.every((_,i)=>d[i])) return "rev";
  return c.flags.length? "todo":"clean";
}
function go(p){ if(!("tm" in p)) S.tm=null;
  /* a teacher who opens the app lands on today's timetable (day view), so the current lesson is the first thing he sees */
  if(p.role==="te"&&S.role!=="te") p={...p,ts:{view:"day",date:TS_NOW.d,cls:"",err:""},mv:"",cl:{cid:"",sid:""}};
  Object.assign(S,p); render(); }
function setAV(k){ if(k==="msg") S.mg={...S.mg,open:""}; go({av:k,q:"",fc:"",page:1,at:null,cl:{cid:S.cl.cid,sid:""}}); }
function toast(m){ const el=document.getElementById("toast"); el.innerHTML=`<div class="toast" role="status">${esc(m)}</div>`; clearTimeout(toast.h); toast.h=setTimeout(()=>el.innerHTML="",2600); }
function openCopy(id){ S.copy=id; S.view="copy"; S.step=1; S.busy=false; S.hover=null; S.dec[id]=S.dec[id]||{}; render(); }
function analyze(){ S.step=2; S.busy=true; render(); setTimeout(()=>{S.busy=false; render();},1800); }
function confirmRead(){ S.step=3; S.busy=true; render(); setTimeout(()=>{S.busy=false; render();},1600); }
function hoverFlag(i){
  S.hover=i; const c=cur();
  const p=document.querySelector(".paper"); if(p) p.innerHTML=paperSVG(c, i==null?null:c.flags[i].q);
  document.querySelectorAll(".notif").forEach((el,k)=>el.classList.toggle("hov",k===i));
}
function decide(i,v){ S.hover=null; const d=S.dec[S.copy]; if(v==="undo") delete d[i]; else d[i]=v; render(); }
function sendParent(){ const c=cur(), st=sch().students.find(x=>x.id===c.id); S.sent={sid:c.id,name:first(c.name),before:c.written,after:finalMark(c),to:`${st.parent} · ${st.phone}`}; toast(t("sentToast")); render(); }
