/* ---------- CRUD: modal engine ---------- */
const normPhone = p => { let d=String(p).replace(/[\s.\-()]/g,""); if(d.startsWith("+212")) d="0"+d.slice(4); else if(d.startsWith("00212")) d="0"+d.slice(5);
  return /^0[5-7]\d{8}$/.test(d) ? d.replace(/(\d\d)(?=\d)/g,"$1 ").trim() : null; };
function openModal(kind,id){
  const s=sch(); let data={}, mode=id?"edit":"add";
  if(kind==="student") data=id?{...s.students.find(x=>x.id===id)}:{name:"",cne:"",classId:(S.fc||s.classes[0]?.id||""),parent:"",phone:""};
  if(kind==="teacher") data=id?{...s.teachers.find(x=>x.id===id),classIds:[...s.teachers.find(x=>x.id===id).classIds]}:{name:"",subject:"",email:"",phone:"",classIds:[]};
  if(kind==="class")   data=id?{...s.classes.find(x=>x.id===id)}:{name:"",level:"",main:""};
  if(kind==="school")  data=id?{...DB.schools.find(x=>x.id===id)}:{name:"",city:"",plan:"Essai"};
  S.modal={kind,mode,id,data,err:{}};
  render();
}
function askDelete(kind,id){
  if(kind==="school"&&DB.schools.length<2){ toast(t("lastSchool")); return; }
  S.modal={kind,mode:"del",id,data:{},err:{}}; render();
}
function closeModal(){ S.modal=null; render(); }
function readForm(){
  const o={}; document.querySelectorAll("#modal [data-f]").forEach(el=>{ const k=el.dataset.f;
    if(el.type==="checkbox"){ o[k]=o[k]||[]; if(el.checked) o[k].push(el.value); } else o[k]=el.value; }); return o;
}
function validate(m){
  const s=sch(), d=m.data, e={}; const req=k=>{ if(!String(d[k]??"").trim()) e[k]=t("e_req"); };
  if(m.kind==="student"){ req("name"); req("classId"); req("parent"); req("phone");
    if(!e.cne&&!String(d.cne||"").trim()) e.cne=t("e_req"); else if(!/^[A-Za-z]\d{9}$/.test(String(d.cne).trim())) e.cne=t("e_cne");
    else if(s.students.some(x=>x.cne.toUpperCase()===String(d.cne).trim().toUpperCase()&&x.id!==m.id)) e.cne=t("e_dupCne");
    if(!e.phone&&!normPhone(d.phone)) e.phone=t("e_phone"); }
  if(m.kind==="teacher"){ req("name"); req("subject"); req("email"); req("phone");
    if(!e.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email=t("e_email");
    else if(!e.email&&s.teachers.some(x=>x.email.toLowerCase()===d.email.trim().toLowerCase()&&x.id!==m.id)) e.email=t("e_dupEmail");
    if(!e.phone&&!normPhone(d.phone)) e.phone=t("e_phone"); }
  if(m.kind==="class"){ req("name"); req("level");
    if(!e.name&&s.classes.some(x=>x.name.toLowerCase()===d.name.trim().toLowerCase()&&x.id!==m.id)) e.name=t("e_dupClass"); }
  if(m.kind==="school"){ req("name"); req("city"); }
  return e;
}
function saveModal(){
  const m=S.modal; m.data={...m.data,...readForm()}; m.err=validate(m);
  if(Object.keys(m.err).length){ render(); return; }
  const s=sch(), d=m.data; let name=d.name.trim();
  if(m.kind==="student"){ const o={name,cne:d.cne.trim().toUpperCase(),classId:d.classId,parent:d.parent.trim(),phone:normPhone(d.phone)};
    if(m.mode==="edit") Object.assign(s.students.find(x=>x.id===m.id),o); else s.students.unshift({id:nid("s"),tpl:null,...o}); }
  if(m.kind==="teacher"){ const o={name,subject:d.subject,email:d.email.trim(),phone:normPhone(d.phone),classIds:d.classIds||[]};
    let tid=m.id; if(m.mode==="edit") Object.assign(s.teachers.find(x=>x.id===m.id),o); else { tid=nid("t"); s.teachers.unshift({id:tid,...o}); }
    s.classes.forEach(c=>{ if(c.main===tid && !o.classIds.includes(c.id)) c.main=""; }); }
  if(m.kind==="class"){ const o={name,level:d.level,main:d.main||""};
    if(m.mode==="edit") Object.assign(s.classes.find(x=>x.id===m.id),o); else s.classes.unshift({id:nid("c"),...o});
    if(o.main){ const te=s.teachers.find(x=>x.id===o.main); const cid=m.mode==="edit"?m.id:s.classes[0].id; if(te&&!te.classIds.includes(cid)) te.classIds.push(cid); } }
  if(m.kind==="school"){ const o={name,city:d.city.trim(),plan:d.plan};
    if(m.mode==="edit") Object.assign(DB.schools.find(x=>x.id===m.id),o); else DB.schools.push({id:nid("sc"),...o,errors:0,copies:0,fix:0,disputes:0,classes:[],teachers:[],students:[]}); }
  save(); S.modal=null; S.page=1; if(m.mode==="add"&&m.kind!=="school") { S.q=""; S.fc=m.kind==="student"?"":S.fc; }
  render(); toast(`${t(m.kind+"_"+(m.mode==="add"?"added":"updated"))} : ${name}`);
}
function confirmDelete(){
  const m=S.modal, s=sch(); let label="";
  if(m.kind==="student"){ label=s.students.find(x=>x.id===m.id).name; s.students=s.students.filter(x=>x.id!==m.id); }
  if(m.kind==="teacher"){ label=s.teachers.find(x=>x.id===m.id).name; s.teachers=s.teachers.filter(x=>x.id!==m.id); s.classes.forEach(c=>{ if(c.main===m.id) c.main=""; }); }
  if(m.kind==="class"){ label=s.classes.find(x=>x.id===m.id).name; s.classes=s.classes.filter(x=>x.id!==m.id); s.students.forEach(x=>{ if(x.classId===m.id) x.classId=""; }); s.teachers.forEach(x=>x.classIds=x.classIds.filter(i=>i!==m.id)); if(S.fc===m.id) S.fc=""; }
  if(m.kind==="school"){ label=DB.schools.find(x=>x.id===m.id).name; DB.schools=DB.schools.filter(x=>x.id!==m.id); if(S.school===m.id) S.school=DB.schools[0].id; }
  save(); S.modal=null; render(); toast(`${t(m.kind+"_deleted")} : ${label}`);
}
function resetDemo(){ try{localStorage.removeItem(KEY);}catch(e){} DB=seed(); Object.assign(S,{school:mySchools()[0].id,role:CLIENT?"pa":"sa",av:"dash",view:"list",copy:null,teClass:null,dec:{},sent:null,q:"",fc:"",page:1,modal:null,at:null,mv:"",child:"",hw:{cid:"",wk:""},mg:{open:"",t:"",st:"",q:""},cl:{cid:"",sid:""},ts:{view:"week",date:TS_NOW.d,cls:"",err:""},tm:null}); render(); toast(t("resetToast")); }
function setQ(v){ S.q=v; S.page=1; render(); }
function setFc(v){ S.fc=v; S.page=1; render(); }
function setPage(p){ S.page=p; render(); }
