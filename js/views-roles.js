/* ---------- views: teacher + parent ---------- */
function progress(){
  return `<ol class="progress">${[1,2,3,4].map(i=>{ const k=S.step===i?"current":S.step>i?"done":"";
    return `<li class="${k}">${ic(k==="done"?"done":k==="current"?"dot":"circle")}<span>${t("s"+i)}</span></li>`;}).join("")}</ol>`;
}
function vList(){
  /* the teacher's own classes only, and the class shared with Mes classes / Devoirs (S.cl.cid).
     On "Toutes mes classes": the class whose test was handed in (demo data: the one with scanned copies). */
  const s=sch(), L=fmClassList();
  const cls=L.find(c=>c.id===S.cl.cid)||L.find(c=>s.students.some(x=>x.classId===c.id&&x.tpl))||fmDefaultCls();
  if(!cls) return `${crumbs([{t:s.name}])}<h1>${t("exam")}</h1><div class="empty">${t("noClassStudents")}</div>`;
  const stu=s.students.filter(x=>x.classId===cls.id);
  const mt=s.teachers.find(x=>x.subject==="math"&&x.classIds.includes(cls.id));
  return `${crumbs([{t:s.name},{t:cls.name}])}<h1>${t("exam")}</h1><p class="lead">${t("examSub")} · ${esc(mt?mt.name:"")}</p>
  <div class="tile flush"><div class="tile-head"><h2>${t("copies")}</h2>
   <select class="ctl" style="width:auto;min-width:160px" aria-label="${t("classLbl")}" onchange="fmCls(this.value)">${L.map(c=>`<option value="${c.id}" ${c.id===cls.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></div>
  <div class="tbl-wrap"><table class="tbl-cards"><thead><tr><th>${t("student")}</th><th>${t("mark")}</th><th>${t("state")}</th><th class="action"></th></tr></thead><tbody>
  ${stu.length?stu.map(x=>{
    const st=copyState(x);
    const chip= st==="none"?tag(t("notScanned")) : st==="rev"?tag(t("reviewed"),"ok") : st==="clean"?tag(t("clean"),"ok") : tag(t("toReview"),"warn");
    const mk = st==="rev"? finalMark(copyOf(x.id)) : x.tpl? TPL[x.tpl].written : demoMark(x);
    return `<tr><td><b>${esc(x.name)}</b></td><td class="num ltr">${fmt(mk)}/20</td><td>${chip}</td>
     <td class="action">${x.tpl?btn(t("scan"),`openCopy('${x.id}')`,{kind:"tert",sm:true,icon:"scan"}):""}</td></tr>`;}).join(""):emptyRow(4).replace(t("noResults"),t("noClassStudents"))}
  </tbody></table></div></div>`;
}
function flagCard(c,f,i){
  const d=S.dec[c.id]||{}, st=d[i]; const q=f.q==="t"?t("total"):"Q"+(f.q+1);
  const chg = f.q==="t" ? `${f.from} → ${fmt(sum(c.marks))}` : `${fmt(f.from)} → <b>${fmt(f.to)}</b> / ${MAXES[f.q]}`;
  return `<div class="notif ${st==="acc"?"acc":st==="ign"?"ign":""}" onmouseenter="hoverFlag(${i})" onmouseleave="hoverFlag(null)">
    <span class="ic">${ic(st==="acc"?"check":"warn")}</span>
    <div><h3>${q} · ${t(f.type)}</h3><p>${f[S.lang]}</p><div class="chg ltr">${chg}</div>
    <div class="acts">${st
      ? `${tag(st==="acc"?t("accepted"):t("ignored"),st==="acc"?"ok":"")}${btn(t("undo"),`decide(${i},'undo')`,{kind:"ghost",sm:true})}`
      : `${btn(t("accept"),`decide(${i},'acc')`,{sm:true})}${btn(t("ignore"),`decide(${i},'ign')`,{kind:"tert",sm:true})}`}</div></div></div>`;
}
function vCopy(){
  const c=cur(), s=sch(); const nx=S.lang==="ar"?"left":"right";
  const paper=`<div class="canvas"><div class="paper">${paperSVG(c,null)}</div></div>`;
  const loading=msg=>`<div class="tile"><div class="loading"><div class="spinner"></div><span>${msg}</span></div></div>`;
  let right="";
  if(S.step===1){
    right=`<div class="tile"><h2>${t("s1")}</h2><p class="lead" style="margin:0">${t("photoHint")}</p><div class="btn-row">${btn(t("analyze"),"analyze()",{icon:"scan"})}</div></div>`;
  } else if(S.step===2){
    right = S.busy ? loading(t("reading")) :
     `<div class="tile flush"><div class="tile-head"><div><h2>${t("s2")}</h2><p class="lead" style="margin:0">${t("readDone")}</p></div></div>
      <div class="tbl-wrap"><table><thead><tr><th>${t("question")}</th><th>${t("given")}</th><th>${t("max")}</th><th>${t("conf")}</th></tr></thead><tbody>
      ${c.read.map(([q,v,ok],i)=>`<tr><td>${q}</td><td class="num ${ok?"":"low"}">${v}</td><td class="num">/ ${MAXES[i]}</td><td>${ok?tag(t("high"),"ok"):tag(t("low"),"warn")}</td></tr>`).join("")}
      </tbody><tfoot><tr><td colspan="3">${t("writtenTotal")}</td><td class="num ltr">${c.written} / 20</td></tr></tfoot></table></div>
      <div style="padding:var(--sp-05)">${btn(t("confirmRead"),"confirmRead()",{icon:nx})}</div></div>`;
  } else if(S.step===3){
    if(S.busy) right=loading(t("reviewing"));
    else { const n=c.flags.length;
      right=`<h2>${n?`${n} ${n>1?t("flagsMany"):t("flagsOne")}`:t("s3")}</h2><p class="lead" style="margin-bottom:var(--sp-05)">${n?t("teacherFinal"):t("noFlags")}</p>
      ${c.flags.map((f,i)=>flagCard(c,f,i)).join("")}
      <div class="btn-row">${btn(t("seeResult"),"go({step:4})",{dis:!allDecided(c),icon:nx})}</div>`; }
  } else {
    const fm=finalMark(c), sent=S.sent&&S.sent.sid===c.id;
    right=`<div class="tile"><h2>${t("s4")}</h2>
      <div class="result"><div><span class="label">${t("before")}</span><div class="n ltr">${c.written}/20</div></div>
      <div><span class="label">${t("after")}</span><div class="n after ltr">${fmt(fm)}/20</div></div></div>
      <div class="btn-row">${sent?btn(t("sentParent"),"",{dis:true,icon:"check"}):btn(t("sendParent"),"sendParent()",{icon:"send"})}
      ${btn(t("back"),"go({view:'list'})",{kind:"tert"})}</div></div>`;
  }
  return `${crumbs([{t:s.name},{t:cname(s.students.find(x=>x.id===c.id).classId)},{t:t("exam"),on:"go({view:'list'})"},{t:c.name}])}
    <h1>${esc(c.name)}</h1><p class="lead">${t("exam")}</p>${progress()}<div class="cols">${paper}<div>${right}</div></div>`;
}
/* parent: same shell as the student (timetable first), with a child dropdown and Messages. See family.js */
function vParent(){ return vFamily(); }
