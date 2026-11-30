/* ---------- views: super-admin ---------- */
function vSuper(){
  const stu=sum(DB.schools.map(s=>s.students.length)), mrr=sum(DB.schools.map(s=>s.students.length*PLANS[s.plan]));
  return `${crumbs([{t:t("platform")}])}<h1>${t("schools")}</h1><p class="lead">${t("schoolsSub")}</p>
  <div class="tile flush"><div class="tile-head"><h2>${t("platform")}</h2>${btn(t("add_school"),"openModal('school')",{icon:"add"})}</div>
  <div class="tbl-wrap"><table><thead><tr><th>${t("schoolCol")}</th><th>${t("city")}</th><th>${t("students")}</th><th>${t("teachers")}</th><th>${t("plan")}</th><th>${t("status")}</th><th>${t("mrr")}</th><th class="action">${t("actions")}</th></tr></thead><tbody>
  ${DB.schools.map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.city)}</td><td class="num">${s.students.length}</td><td class="num">${s.teachers.length}</td><td>${s.plan}</td>
    <td>${tag(s.plan!=="Essai"?t("active"):t("trial"), s.plan!=="Essai"?"ok":"")}</td><td class="num ltr">${s.students.length*PLANS[s.plan]} MAD</td>
    <td class="action">${iconBtn("open",t("open"),`go({school:'${s.id}',role:'ad',av:'dash',q:'',fc:'',page:1})`)}${iconBtn("edit",t("edit"),`openModal('school','${s.id}')`)}${iconBtn("trash",t("del"),`askDelete('school','${s.id}')`,"del")}</td></tr>`).join("")}
  </tbody><tfoot><tr><td colspan="2">${t("total")}</td><td class="num">${stu}</td><td class="num">${sum(DB.schools.map(s=>s.teachers.length))}</td><td></td><td></td><td class="num ltr">${mrr} MAD</td><td></td></tr></tfoot></table></div></div>
  <p class="label">${t("roadmap")}</p>`;
}

/* ---------- views: school admin ---------- */
function vAdmin(){
  const s=sch(); const sub={dash:vDash,cl:vClassHub,classes:vClasses,teachers:vTeachers,students:vStudents,tt:vTtEditor,just:vJust,hw:vHomework,msg:vMsgs}[S.av]();
  const items=[["dash","dash",t("dash")],["cl","clock",t("cl_nav")],["hw","book",t("fm_hw")],["msg","chat",t("fm_msg")],["classes","classes",t("cl_manage")],["teachers","teachers",t("teachers")],["students","students",t("students")],["just","inbox",t("just")]];
  const on=S.av==="tt"?"cl":S.av;
  return `<div class="layout"><nav class="side" aria-label="${esc(s.name)}">${items.map(([k,i,l])=>`<button class="side-item ${on===k?"on":""}" onclick="setAV('${k}')">${ic(i)}<span>${esc(l)}</span></button>`).join("")}</nav><main>${sub}</main></div>`;
}
function vDash(){
  const s=sch(); const live=sum(Object.keys(S.dec).map(id=>Object.values(S.dec[id]).filter(v=>v==="acc").length));
  const types=[["t_key",5],["t_arith",4],["t_alt",2],["t_scale",1]];
  /* today first: what the school office acts on every morning */
  const d=TS_NOW.d, nowMin=TS_NOW.h*60+TS_NOW.m, dow=tsDow(d), school=!tsWE(d)&&!TS_HOL[d];
  const dayOf=k=>Object.values(s.abs||{}).filter(m=>m[d]&&m[d].kind===k).length;
  let roll=0; if(school) s.classes.forEach(c=>s.tt.slots.forEach((sl,k)=>{ if(!sl.brk&&tsGrid(s,c.id)[dow][k]&&tsMin(sl.s)<=nowMin&&!atFin(d,c.id,k)) roll++; }));
  const wait=(s.msgs||[]).filter(m=>fmState(m)==="wait").length;
  const cnt=(k,n,lbl,go,todo)=>`<button class="stat link${todo&&n?" key":""}" onclick="setAV('${go||k}')"><span class="label">${lbl||t(k)}</span><span class="n">${n}</span></button>`;
  return `${crumbs([{t:s.name},{t:t("dash")}])}<h1>${t("dash")}</h1><p class="lead">${esc(tsLong(d))} · ${tsNowStr()}</p>
  <h2 class="sec">${t("d_today")}</h2>
  <div class="grid4">${cnt("abs",dayOf("abs"),t("d_abs"),"cl",1)}${cnt("late",dayOf("late"),t("d_late"),"cl",1)}${cnt("roll",roll,t("d_roll"),"cl",1)}${cnt("just",tsPendingCount(s),t("d_just"),"",1)}</div>
  <div class="grid4 sp">${cnt("msg",wait,t("d_msg"),"",1)}${cnt("students",s.students.length)}${cnt("teachers",s.teachers.length)}${cnt("classes",s.classes.length)}</div>
  <h2 class="sec">${t("d_ai")}</h2>
  <div class="grid4 sp">
   <div class="stat key"><span class="label">${t("errCaught")}</span><span class="n">${s.errors+live}</span></div>
   <div class="stat"><span class="label">${t("copiesRev")}</span><span class="n">${s.copies}</span></div>
   <div class="stat"><span class="label">${t("avgFix")}</span><span class="n ltr">+${fmt(s.fix)}</span></div>
   <div class="stat"><span class="label">${t("disputes")}</span><span class="n ltr">${s.disputes}%</span></div></div>
  <div class="tile"><h2>${t("errTypes")}</h2>
   ${types.map(([k,v])=>`<div class="meter"><div class="top"><span>${t(k)}</span><span class="num">${v}</span></div><div class="bar"><i style="width:${v/5*100}%"></i></div></div>`).join("")}</div>`;
}
function vClasses(){
  const s=sch(); const rows=s.classes;
  return `${crumbs([{t:s.name},{t:t("classes")}])}<h1>${t("classes")}</h1><p class="lead">${t("classesSub")}</p>
  <div class="tile flush">${toolbar(false,"class").replace(/<label class="search">.*?<\/label>/s,'<div class="search"></div>')}<div class="tbl-wrap"><table>
  <thead><tr><th>${t("f_cname")}</th><th>${t("f_level")}</th><th>${t("main")}</th><th>${t("pupils")}</th><th class="action">${t("actions")}</th></tr></thead><tbody>
  ${rows.length?rows.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(lvl(c.level))}</td><td>${esc(tname(c.main))}</td><td class="num">${s.students.filter(x=>x.classId===c.id).length}</td>${rowActions("class",c.id)}</tr>`).join(""):emptyRow(5)}
  </tbody></table></div></div>`;
}
function vTeachers(){
  const s=sch(); const q=S.q.toLowerCase();
  const rows=s.teachers.filter(x=>!q||(x.name+x.email+subj(x.subject)).toLowerCase().includes(q));
  return `${crumbs([{t:s.name},{t:t("teachers")}])}<h1>${t("teachers")}</h1><p class="lead">${t("teachersSub")}</p>
  <div class="tile flush">${toolbar(false,"teacher")}<div class="tbl-wrap"><table>
  <thead><tr><th>${t("f_name")}</th><th>${t("f_subject")}</th><th>${t("classes")}</th><th>${t("f_email")}</th><th>${t("f_phone")}</th><th class="action">${t("actions")}</th></tr></thead><tbody>
  ${rows.length?page(rows).map(x=>`<tr><td><b>${esc(x.name)}</b></td><td>${esc(subj(x.subject))}</td>
    <td><div class="tags">${x.classIds.map(i=>tag(cname(i),i&&s.classes.find(c=>c.id===i)?.main===x.id?"ok":"")).join("")||"—"}</div></td>
    <td class="sub ltr">${esc(x.email)}</td><td class="num ltr">${esc(x.phone)}</td>${rowActions("teacher",x.id)}</tr>`).join(""):emptyRow(6)}
  </tbody></table></div>${pager(rows.length)}</div>`;
}
function vStudents(){
  const s=sch(); const q=S.q.toLowerCase();
  const rows=s.students.filter(x=>(!S.fc||x.classId===S.fc)&&(!q||(x.name+x.cne+x.parent).toLowerCase().includes(q)));
  return `${crumbs([{t:s.name},{t:t("students")}])}<h1>${t("students")}</h1><p class="lead">${t("studentsSub")}</p>
  <div class="tile flush">${toolbar(true,"student")}<div class="tbl-wrap"><table>
  <thead><tr><th>${t("f_name")}</th><th>${t("f_cne")}</th><th>${t("f_class")}</th><th>${t("f_parent")}</th><th>${t("f_phone")}</th><th class="action">${t("actions")}</th></tr></thead><tbody>
  ${rows.length?page(rows).map(x=>`<tr><td><b>${esc(x.name)}</b></td><td class="num">${esc(x.cne)}</td><td>${x.classId?tag(cname(x.classId)):tag(t("noClass"),"warn")}</td>
    <td>${esc(x.parent)}</td><td class="num ltr">${esc(x.phone)}</td>${rowActions("student",x.id)}</tr>`).join(""):emptyRow(6)}
  </tbody></table></div>${pager(rows.length)}</div>`;
}

/* ---------- modal rendering ---------- */
function fld(k,label,{type="text",opts=null,hint="",ph="",ltr=false}={}){
  const m=S.modal, v=m.data[k]??"", err=m.err[k];
  const ctl = opts
   ? `<select id="f-${k}" data-f="${k}" class="ctl ${err?"invalid":""}"><option value="">—</option>${opts.map(o=>`<option value="${esc(o.v)}" ${o.v===v?"selected":""}>${esc(o.t)}</option>`).join("")}</select>`
   : `<input id="f-${k}" data-f="${k}" class="ctl ${err?"invalid":""}" type="${type}" ${ltr?'dir="ltr"':""} value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off">`;
  return `<div class="field"><label for="f-${k}">${label}</label>${ctl}${err?`<div class="err">${err}</div>`:hint?`<div class="hint">${hint}</div>`:""}</div>`;
}
function vModal(){
  const m=S.modal; if(!m) return ""; const s=sch();
  const shell=(title,body,primary,danger)=>`<div class="overlay"><div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <div class="m-head"><h2 id="mt">${title}</h2>${iconBtn("close",t("cancel"),"closeModal()")}</div><div class="m-body">${body}</div>
    <div class="m-foot"><button class="btn sec" onclick="closeModal()">${t("cancel")}</button><button class="btn ${danger?"danger":""}" onclick="${danger?"confirmDelete()":"saveModal()"}">${primary}</button></div></div></div>`;
  if(m.mode==="del"){
    let name="", body="";
    if(m.kind==="student"){ name=s.students.find(x=>x.id===m.id).name; body=t("c_student"); }
    if(m.kind==="teacher"){ name=s.teachers.find(x=>x.id===m.id).name; body=t("c_teacher"); }
    if(m.kind==="class"){ name=s.classes.find(x=>x.id===m.id).name; body=t("c_class")(s.students.filter(x=>x.classId===m.id).length); }
    if(m.kind==="school"){ name=DB.schools.find(x=>x.id===m.id).name; body=t("c_school"); }
    return shell(`${t("del_"+m.kind)}`,`<p><b>${esc(name)}</b></p><p>${body}</p>`,t("del"),true);
  }
  let f="";
  if(m.kind==="student") f=fld("name",t("f_name"))+`<div class="fgrid">${fld("cne",t("f_cne"),{hint:t("hintCne"),ph:"R131234567",ltr:true})}${fld("classId",t("f_class"),{opts:s.classes.map(c=>({v:c.id,t:c.name}))})}</div>`+
    `<div class="fgrid">${fld("parent",t("f_parent"))}${fld("phone",t("f_parentPhone"),{hint:t("hintPhone"),ph:"06 12 34 56 78",ltr:true})}</div>`;
  if(m.kind==="teacher"){
    const ids=m.data.classIds||[];
    f=fld("name",t("f_name"))+`<div class="fgrid">${fld("subject",t("f_subject"),{opts:SUBJECTS.map(x=>({v:x.k,t:x[S.lang]}))})}${fld("phone",t("f_phone"),{hint:t("hintPhone"),ph:"06 12 34 56 78",ltr:true})}</div>`+fld("email",t("f_email"),{type:"email",ph:"nom@ecole.ma",ltr:true})+
    `<div class="field"><span class="lbl">${t("f_classes")}</span><div class="checks">${s.classes.map(c=>`<label class="check"><input type="checkbox" data-f="classIds" value="${c.id}" ${ids.includes(c.id)?"checked":""}>${esc(c.name)}</label>`).join("")||`<span class="hint">—</span>`}</div></div>`;
  }
  if(m.kind==="class") f=`<div class="fgrid">${fld("name",t("f_cname"),{ph:"3AC-D"})}${fld("level",t("f_level"),{opts:LEVELS.map(l=>({v:l,t:lvl(l)}))})}</div>`+fld("main",t("f_main"),{opts:s.teachers.map(x=>({v:x.id,t:x.name}))});
  if(m.kind==="school") f=fld("name",t("f_school"))+`<div class="fgrid">${fld("city",t("f_city"))}${fld("plan",t("f_plan"),{opts:Object.keys(PLANS).map(p=>({v:p,t:p+(PLANS[p]?` · ${PLANS[p]} MAD`:"")}))})}</div>`;
  return shell(t((m.mode==="add"?"add_":"edit_")+m.kind),f,t("save"),false);
}
