/* =====================================================================
   CLASSES: one screen shared by the school admin and the teacher.
   class dropdown -> class timetable (read-only for the teacher) -> student list -> one student's own Time Strip.
   Two ways to mark attendance, both write the same record (s.att):
     1. tap a lesson in the class timetable  -> roll call for the whole class (vAttendance)
     2. open a student, tap a lesson          -> small sheet to mark or correct that one student
   Rules: the teacher sees only his classes, edits only his own lessons and only on the day itself. The admin edits any past or current lesson.
   ===================================================================== */
const CLI18N={
 fr:{ cl_nav:"Classes", cl_te:"Mes classes", cl_manage:"Gérer les classes", cl_class:"Classe",
  cl_subAd:"Choisissez une classe: emploi du temps, appel et suivi de chaque élève.", cl_subTe:"Vos classes: emploi du temps, appel et suivi de chaque élève.",
  cl_edit:"Modifier l'emploi du temps", cl_roAd:"Touchez un cours pour faire l'appel ou corriger une présence.", cl_roTe:"Emploi du temps en lecture seule. Touchez un de vos cours pour faire l'appel.",
  cl_students:"Élèves", cl_none:"Aucune classe assignée.", cl_back:"Retour à la classe", cl_close:"Fermer",
  cl_hintStu:"Touchez un cours pour marquer ou corriger la présence de cet élève.", cl_mine:"Vos cours",
  cl_future:"Le cours n'a pas encore eu lieu.", cl_notYours:"Ce cours est donné par un autre enseignant.", cl_todayOnly:"Un enseignant modifie seulement le jour même. Voir l'administration.",
  cl_abs:n=>`${n} abs.`, cl_late:n=>`${n} retard${n>1?"s":""}`, cl_pend:n=>`${n} à valider`, cl_clean:"Aucune absence",
  cl_all:"Toutes mes classes", cl_clear:"Effacer la sélection", cl_find:"Élève", cl_findPh:"Rechercher un élève…", cl_nf:"Aucun élève trouvé", cl_unmarked:"Non marqué", cl_marked:"Présence enregistrée", cl_cleared:"Marque retirée", cl_open:"Ouvrir" },
 ar:{ cl_nav:"الأقسام", cl_te:"أقسامي", cl_manage:"إدارة الأقسام", cl_class:"القسم",
  cl_subAd:"اختر قسما: الجدول الزمني والمناداة ومتابعة كل تلميذ.", cl_subTe:"أقسامك: الجدول الزمني والمناداة ومتابعة كل تلميذ.",
  cl_edit:"تعديل الجدول الزمني", cl_roAd:"المس حصة لتسجيل الحضور أو تصحيحه.", cl_roTe:"الجدول للقراءة فقط. المس إحدى حصصك لتسجيل الحضور.",
  cl_students:"التلاميذ", cl_none:"لا يوجد قسم مسند إليك.", cl_back:"الرجوع إلى القسم", cl_close:"إغلاق",
  cl_hintStu:"المس حصة لتسجيل أو تصحيح حضور هذا التلميذ.", cl_mine:"حصصك",
  cl_future:"الحصة لم تقع بعد.", cl_notYours:"هذه الحصة يدرسها أستاذ آخر.", cl_todayOnly:"يعدل الأستاذ في نفس اليوم فقط. راجع الإدارة.",
  cl_abs:n=>`${n} غياب`, cl_late:n=>`${n} تأخر`, cl_pend:n=>`${n} للتحقق`, cl_clean:"لا غياب",
  cl_all:"كل أقسامي", cl_clear:"مسح الاختيار", cl_find:"التلميذ", cl_findPh:"ابحث عن تلميذ…", cl_nf:"لم يتم العثور على تلميذ", cl_unmarked:"غير مسجل", cl_marked:"تم تسجيل الحضور", cl_cleared:"تم إلغاء التسجيل", cl_open:"فتح" }
};

/* ---------- permissions ---------- */
const clIsAd=()=>S.role==='ad';
const clStaff=()=>S.role==='ad'||S.role==='te';
function clClasses(){const s=sch();if(clIsAd())return s.classes;const me=tsMe();return me?s.classes.filter(c=>me.classIds.includes(c.id)):[]}
/* admin: always a class (first one by default). teacher: no class chosen = "all", his own timetable across every class */
function clCur(){const L=clClasses(),c=L.find(c=>c.id===S.cl.cid);return c||(S.role==='te'?null:L[0]||null)}
/* '' = allowed, otherwise the i18n key of the reason */
function clCan(date,cid,k){
 if(date>TS_NOW.d)return 'cl_future';
 if(clIsAd())return '';
 const me=tsMe(),cell=tsGrid(sch(),cid)[tsDow(date)][k];
 if(!cell||!me||cell.teacher!==me.id)return 'cl_notYours';
 if(date!==TS_NOW.d)return 'cl_todayOnly';
 return '';
}

/* ---------- navigation ---------- */
function clBlur(){const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur()}
function clPick(cid){clBlur();S.cl={cid,sid:'',q:'',open:''};S.at=null;render()}
function clStu(sid,keep){clBlur();S.cl.sid=sid;S.cl.q='';S.cl.open='';S.at=null;const y=scrollY;render();window.scrollTo(0,keep?y:0)}
/* two searchable dropdowns (class, student): a custom list under the input. kind k = 'cls' | 'stu'.
   open / type / close only touch the DOM (no full render), so the input keeps its focus and the phone keyboard stays up */
const clId=k=>k==='stu'?'cl-stu':'cl-cls';
const clShown=k=>{if(k==='stu'){const st=sch().students.find(x=>x.id===S.cl.sid);return st?st.name:''}const c=clCur();return c?c.name:''};
function clOpen(k){
 if(S.cl.open===k)return;
 if(S.cl.open)clShut();
 S.cl.open=k;S.cl.q='';
 const f=document.getElementById(clId(k));if(!f||(k==='stu'&&!clCur())){render();return}
 f.value='';f.setAttribute('aria-expanded','true');
 f.insertAdjacentHTML('afterend',clDd(k));
}
function clType(k,v){
 S.cl.q=v;
 const f=document.getElementById(clId(k));if(S.cl.open!==k||!f){S.cl.open=k;render();return}
 const old=f.parentElement.querySelector('.cl-dd');if(old)old.outerHTML=clDd(k);else f.insertAdjacentHTML('afterend',clDd(k));
}
function clShut(){
 const k=S.cl.open;S.cl.open='';S.cl.q='';
 if(k){const f=document.getElementById(clId(k));if(f){f.value=clShown(k);f.setAttribute('aria-expanded','false')}}
 document.querySelectorAll('.cl-dd').forEach(x=>x.remove());
}
let clTapAt=0;
function clClose(k){setTimeout(()=>{const a=document.activeElement;if(S.cl.open===k&&Date.now()-clTapAt>700&&!(a&&(a.id===clId(k)||(a.closest&&a.closest('.cl-dd'))))){clShut()}},200)}
function clChoose(k,id){if(k==='stu')clStu(id,true);else clPick(id)}
function clKey(k,e){
 const dd=document.getElementById(clId(k)).parentElement.querySelector('.cl-dd button');
 if(e.key==='Escape'){clBlur();clShut()}
 else if(e.key==='Enter'){if(dd){e.preventDefault();clChoose(k,dd.dataset.id)}}
 else if(e.key==='ArrowDown'){if(dd){e.preventDefault();dd.focus()}}
}
function clDd(k){
 const q=(S.cl.q||'').trim().toLowerCase(),cls=clCur()||{};
 const L=k==='stu'?sch().students.filter(x=>x.classId===cls.id&&(!q||x.name.toLowerCase().includes(q))).map(x=>({id:x.id,n:x.name}))
                  :clClasses().filter(c=>!q||c.name.toLowerCase().includes(q)).map(c=>({id:c.id,n:c.name}));
 return `<ul class="cl-dd" role="listbox" onpointerdown="clTapAt=Date.now()" ontouchstart="clTapAt=Date.now()" onscroll="clTapAt=Date.now()">${L.length?L.map(x=>`<li role="option"><button type="button" data-id="${x.id}" data-k="${k}" onmousedown="event.preventDefault()" onclick="clChoose('${k}','${x.id}')" onkeydown="clItemKey(event,this)">${esc(x.n)}</button></li>`).join(''):`<li class="none">${t('cl_nf')}</li>`}</ul>`;
}
function clItemKey(e,b){
 const li=b.parentElement,n=e.key==='ArrowDown'?li.nextElementSibling:e.key==='ArrowUp'?li.previousElementSibling:null;
 if(n){e.preventDefault();n.querySelector('button').focus()}
 else if(e.key==='ArrowUp'){e.preventDefault();document.getElementById(clId(b.dataset.k)).focus()}
 else if(e.key==='Escape'){clBlur();clShut()}
}
function clBar(cls,st){
 const val=k=>S.cl.open===k?(S.cl.q||''):clShown(k);
 const inp=(k,label,ph)=>`<label for="${clId(k)}">${label}</label><input id="${clId(k)}" class="ctl" role="combobox" aria-expanded="${S.cl.open===k}" value="${esc(val(k))}" placeholder="${esc(ph)}" autocomplete="off" onfocus="clOpen('${k}')" onblur="clClose('${k}')" oninput="clType('${k}',this.value)" onkeydown="clKey('${k}',event)">${S.cl.open===k?clDd(k):''}`;
 const xBtn=(fn)=>`<button type="button" class="cl-x" onmousedown="event.preventDefault()" onclick="${fn}" aria-label="${t('cl_clear')}" title="${t('cl_clear')}">${ic('close')}</button>`;
 const all=S.role==='te'&&!cls,clsX=S.role==='te'&&!all&&!st;   /* teacher: X on the class field goes back to "all my lessons" */
 const pick=`<div class="field cl-pick${clsX?' has-x':''}">${inp('cls',t('cl_class'),all?t('cl_all'):t('cl_class'))}${clsX?xBtn("clPick('')"):''}</div>${all?'':`<div class="field cl-pick cl-find${st?' has-x':''}">${inp('stu',t('cl_find'),t('cl_findPh'))}${st?xBtn("clStu('')"):''}</div>`}`;
 const edit=cls&&clIsAd()&&!st?btn(t('cl_edit'),`clEdit('${cls.id}')`,{kind:'tert',sm:true}):'';
 const back=st?`<button class="btn tert sm cl-back" onclick="clStu('')" aria-label="${t('cl_back')}" title="${t('cl_back')}">${ic(S.lang==='ar'?'right':'left')}<span class="lbl">${t('cl_back')}</span></button><span class="cl-par">${esc(st.parent)}</span>`:'';
 return `<div class="cl-bar">${pick}${edit}${back}</div>`;
}
function clEdit(cid){S.ts.cls=cid;go({av:'tt',at:null})}
function clTitle(){return clIsAd()?t('cl_nav'):t('cl_te')}

/* ---------- student numbers shown in the list ---------- */
function clNums(sid){
 const E=sch().abs[sid]||{};let a=0,l=0,p=0;
 Object.keys(E).forEach(d=>{if(d>TS_NOW.d)return;const e=E[d];if(e.kind==='late')l++;else{a++;if(e.just==='pending')p++}});
 return {a,l,p};
}
function clStudentRow(x){
 const n=clNums(x.id);
 const tags=(n.a?tag(t('cl_abs')(n.a),'err'):'')+(n.l?tag(t('cl_late')(n.l),'warn'):'')+(n.p?tag(t('cl_pend')(n.p)):'')||`<span class="ts-mute">${t('cl_clean')}</span>`;
 return `<button class="cl-st" onclick="clStu('${x.id}')" aria-label="${esc(x.name)}"><span class="nm">${esc(x.name)}</span><span class="tags">${tags}</span><span class="go">${ic(S.lang==='ar'?'prev':'next')}</span></button>`;
}

/* ---------- the class timetable ---------- */
function clLessonCard(date,cid,k,cell,sl){
 const why=clCan(date,cid,k),me=tsMe(),mine=!clIsAd()&&me&&cell.teacher===me.id;
 const now=date===TS_NOW.d&&(TS_NOW.h*60+TS_NOW.m)>=tsMin(sl.s)&&(TS_NOW.h*60+TS_NOW.m)<tsMin(sl.e);
 const chip=date<=TS_NOW.d?atChip({date,cid,k,sl}):'';
 const qr=mine?atQrBtn({date,cid,k,sl},true).replace('class="btn ','class="btn at-qrcard '):'';
 return `<button class="at-lesson${now?' now':''}${mine?' mine':''}" ${why?'disabled':''} onclick="atOpen('${date}','${cid}',${k})"><span class="t">${tsT(sl.s)} - ${tsT(sl.e)}</span>
  <span class="m"><b>${esc(subj(cell.sub))}</b><span>${esc(tname(cell.teacher))} · ${esc(cell.room)}</span>${fmTagsFor(cid,date,k,cell)}</span><span class="c">${chip}</span>${now?atNowBadge(sl):''}</button>${qr}`;
}
function clDayList(date,cid){
 const s=sch(),g=tsGrid(s,cid);
 if(TS_HOL[date])return `<div class="ts-ls"><span class="t"></span><div>${esc(t(TS_HOL[date]))}. ${t('holNo')}</div></div>`;
 const me=tsMe(),rows=s.tt.slots.map((sl,k)=>{const c=g[tsDow(date)][k];return sl.brk||!c||(S.role==='te'&&(!me||c.teacher!==me.id))?'':clLessonCard(date,cid,k,c,sl)}).join('');
 return rows?`<div class="at-list">${rows}</div>`:`<div class="ts-ls"><span class="t"></span><div>${t('free')}</div></div>`;
}
function clTT(cls){
 const s=sch(),v=S.ts.view,rtl=S.lang==='ar',d=S.ts.date,m=tsMon(d),g=tsGrid(s,cls.id),me=tsMe();
 const seg=`<div class="ts-top"><div class="ts-seg" role="group">${['day','week'].map(k=>`<button onclick="tsView('${k}')" aria-pressed="${v===k}">${t('v_'+k)}</button>`).join('')}</div></div>`;
 const nav=`<div class="ts-nav"><button class="icon-btn" onclick="tsNav(-1)" title="${t('prevL')}" aria-label="${t('prevL')}">${ic(rtl?'next':'prev')}</button><button class="icon-btn" onclick="tsNav(1)" title="${t('nextL')}" aria-label="${t('nextL')}">${ic(rtl?'prev':'next')}</button><h2>${tsTitle()}</h2><button class="btn tert sm" onclick="tsToday()">${t('today')}</button></div>`;
 let body='';
 if(v==='day')body=atDayBody(d,cls.id);   /* same timeline as the all-classes view, on a phone the card list */
 else if(EMBED){
  body=[0,1,2,3,4].map(i=>{const ds=tsAdd(m,i);
   return `<details class="ts-dc ${ds===TS_NOW.d?'today':''}" ${ds===TS_NOW.d?'open':''}><summary><b>${tsDowName(i)} ${tsD(ds).getDate()}</b>${ds===TS_NOW.d?`<span class="ts-mute">${t('today')}</span>`:''}${TS_HOL[ds]?`<span class="ts-tag h">${esc(t(TS_HOL[ds]))}</span>`:''}</summary>${clDayList(ds,cls.id)}</details>`}).join('');
 } else {
  const SL=s.tt.slots;
  let h=`<div class="ts-gh corner"></div>`+SL.map((x,i)=>`<div class="ts-gh${x.brk?' brk':''}">${tsLbl(i)}</div>`).join('');
  for(let i=0;i<5;i++){
   const ds=tsAdd(m,i);
   h+=`<div class="ts-dl${ds===TS_NOW.d?' today':''}"><b>${tsDowName(i)} ${tsD(ds).getDate()}</b>${ds===TS_NOW.d?`<span class="ts-mute">${t('today')}</span>`:''}</div>`;
   const tr=ds===TS_NOW.d?' trow':'';
   if(TS_HOL[ds]){h+=`<div class="ts-gc hol${tr}" style="grid-column:2 / -1">${esc(t(TS_HOL[ds]))}. ${t('holNo')}</div>`;continue}
   SL.forEach((sl,k)=>{
    if(sl.brk){h+=`<div class="ts-gc lunch${tr}"></div>`;return}
    const c0=g[i][k],c=S.role==='te'&&c0&&(!me||c0.teacher!==me.id)?null:c0;   /* teacher: only his own lessons */
    if(!c){h+=`<div class="ts-gc free${tr}"><span>${t('free')}</span></div>`;return}
    const why=clCan(ds,cls.id,k),mine=!clIsAd()&&me&&c.teacher===me.id,chip=ds<=TS_NOW.d?atChip({date:ds,cid:cls.id,k,sl}):'';
    const ft=fmTagsFor(cls.id,ds,k,c);
    h+=why?`<div class="ts-gc cl-ro${mine?' mine':''}${tr}">${tsCellHTML(c)}${ft}${chip}</div>`
          :`<button class="ts-gc at-cell cl-go${mine?' mine':''}${tr}" onclick="atOpen('${ds}','${cls.id}',${k})">${tsCellHTML(c)}${ft}${chip}</button>`;
   });
  }
  body=`<div class="ts-wrap"><div class="ts-grid" style="grid-template-columns:${tsCols()}">${h}</div></div>`;
 }
 return `<div class="ts-bar">${nav}${seg}</div>`+body;
}

/* ---------- the screen ---------- */
function vClassHub(){
 if(S.at)return vAttendance();
 const s=sch(),cls=clCur(),rtl=S.lang==='ar';
 if(S.role==='te'&&!cls){   /* nothing chosen: all my lessons, all classes */
  if(!clClasses().length&&!tsMe())return `<h1>${clTitle()}</h1><div class="empty">${t('cl_none')}</div>`;
  return `<h1 class="sr">${clTitle()}</h1>${clBar(null,null)}${vTeacherTT(true)}`;
 }
 if(!cls)return `<h1>${clTitle()}</h1><div class="empty">${t('cl_none')}</div>`;
 const stu=s.students.filter(x=>x.classId===cls.id);
 const st=S.cl.sid&&stu.find(x=>x.id===S.cl.sid);
 if(st)return vClStudent(cls,st);
 if(S.ts.view==='month')S.ts.view='week';   /* the class timetable has day and week only */
 /* no visible title block: the bar and the timetable stay at the same height with or without a student selected */
 return `<h1 class="sr">${clTitle()}</h1>${clBar(cls,null)}
 ${clTT(cls)}
 <p class="label cl-note">${t(clIsAd()?'cl_roAd':'cl_roTe')}</p>
 <h2 class="cl-h">${t('cl_students')} (${stu.length})</h2>
 <div class="cl-list">${stu.length?stu.map(clStudentRow).join(''):`<div class="empty">${t('noClassStudents')}</div>`}</div>`;
}
function vClStudent(cls,st){
 return `<h1 class="sr">${esc(st.name)}</h1>${clBar(cls,st)}${tsStrip(st.id)}<p class="label cl-note">${t('cl_hintStu')}</p>`;
}

/* ---------- marking one student on one lesson (sheet) ---------- */
/* hook used by the Time Strip cells: returns attributes to make a cell tappable + the current mark */
function clHook(sid,date,k,c){
 if(tsStu()&&c)return fmHook(sid,date,k,c);   /* parent / student: tap a lesson for its homework and to write to the teacher */
 if(!clStaff()||S.cl.sid!==sid||!c)return {a:'',tg:''};
 const st=sch().students.find(x=>x.id===sid);if(!st)return {a:'',tg:''};
 const v=(sch().att[atKey(date,st.classId,k)]||{})[sid];
 const tg=v?`<em class="cl-m ${v}">${t('b_'+v)}</em>`:'';
 const ok=!clCan(date,st.classId,k);
 return {a:ok?` data-mk onclick="clSlot('${sid}','${date}',${k})" role="button" tabindex="0"`:'',tg};
}
function clSlot(sid,date,k){S.tm={kind:'mark',sid,date,k,err:''};render()}
function clSetMark(v){
 const m=S.tm,st=sch().students.find(x=>x.id===m.sid);
 const cur=(sch().att[atKey(m.date,st.classId,m.k)]||{})[m.sid];
 atSet(m.date,st.classId,m.k,[m.sid],cur===v?null:v);
 S.tm=null;render();toast(t(cur===v?'cl_cleared':'cl_marked'));
}
function clMarkSheet(shell){
 const m=S.tm,s=sch(),st=s.students.find(x=>x.id===m.sid),cell=tsGrid(s,st.classId)[tsDow(m.date)][m.k],sl=s.tt.slots[m.k];
 const cur=(s.att[atKey(m.date,st.classId,m.k)]||{})[m.sid]||'';
 return shell(esc(st.name),
  `<p class="lead" style="margin-bottom:var(--sp-05)">${esc(subj(cell?cell.sub:''))} · ${esc(tsLong(m.date))} · ${tsT(sl.s)} - ${tsT(sl.e)}</p>
   <div class="at-seg big" role="group" aria-label="${esc(st.name)}">${[['p','b_p'],['l','b_l'],['a','b_a']].map(([k,l])=>`<button class="${k}" aria-pressed="${cur===k}" onclick="clSetMark('${k}')">${t(l)}</button>`).join('')}</div>
   <p class="label" style="margin-top:var(--sp-04)">${cur?'':t('cl_unmarked')+'. '}${t('at_note')}</p>`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('cl_close')}</button>`);
}
