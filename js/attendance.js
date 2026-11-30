/* =====================================================================
   TEACHER: own timetable (all classes) + per-lesson attendance
   Data per school:  s.att = {'date|classId|slotIndex': {studentId: 'p' | 'l' | 'a'}}
   A mark of 'a' or 'l' is copied to the day-level calendar (s.abs), so the student and the parent see it in their Time Strip.
   ===================================================================== */
const ATI18N={
 fr:{ at_fin:"Terminer l'appel", at_finAt:h=>`Appel terminé à ${h}`, at_reopen:"Modifier l'appel", at_incomplete:"Appel incomplet",
  at_unm:n=>`${n} élève${n>1?"s":""} non marqué${n>1?"s":""}. Que faire ?`, at_cont:"Continuer l'appel", at_finNo:"Terminer sans eux", at_finP:"Les marquer présents",
  at_partial:(m,n)=>`En cours, ${m}/${n}`, at_doneFin:(m,n)=>`Appel terminé, ${m}/${n}`, at_finToast:"Appel terminé", at_mk:(m,n)=>`${m}/${n} marqués`,
  at_locked:"L'appel est terminé. Touchez « Modifier l'appel » pour changer une présence.",
  at_nowT:"Maintenant", at_qr:"Afficher le QR de présence", at_qrTitle:"Présence par QR", at_qrHint:"Les élèves scannent ce code avec l'application. Il change toutes les 20 secondes.",
  at_qrNew:s=>`Nouveau code dans ${s} s`, at_qrCount:(m,n)=>`${m}/${n} présents`, at_qrSim:"Simuler un scan (démo)", at_qrAll:"Tous les élèves sont marqués", at_qrLate:"Retard après 10 min de cours", at_qrClose:"Fermer",
  exams:"Contrôles", at_title:"Appel", at_p:"Présents", at_l:"Retards", at_a:"Absents", at_u:"Non marqués",
  at_allP:"Tous présents", at_allA:"Tous absents", at_selAll:"Tout sélectionner", at_sel:n=>`${n} sélectionné${n>1?"s":""}`,
  b_p:"Présent", b_l:"Retard", b_a:"Absent", at_take:"Faire l'appel", at_doneOf:(m,n)=>`Appel fait, ${m}/${n}`, at_notDone:"Appel non fait",
  at_back:"Retour", at_marked:n=>`${n} élève${n>1?"s":""} marqué${n>1?"s":""}`, at_noLessons:"Aucun cours ce jour.", at_conflict:"Conflit d'horaire",
  at_note:"Une absence ou un retard apparaît tout de suite dans le calendrier de l'élève et chez le parent.", at_future:"Disponible le jour du cours", at_clear:"Annuler la sélection",
  at_noTeacher:"Aucun enseignant dans cette école.", at_hours:"cours cette semaine" },
 ar:{ at_fin:"إنهاء المناداة", at_finAt:h=>`انتهت المناداة على الساعة ${h}`, at_reopen:"تعديل المناداة", at_incomplete:"المناداة غير مكتملة",
  at_unm:n=>`${n} تلميذ غير مسجل. ماذا تفعل؟`, at_cont:"متابعة المناداة", at_finNo:"إنهاء بدونهم", at_finP:"تسجيلهم حاضرين",
  at_partial:(m,n)=>`جارية، ${m}/${n}`, at_doneFin:(m,n)=>`انتهت المناداة ${m}/${n}`, at_finToast:"انتهت المناداة", at_mk:(m,n)=>`${m}/${n} مسجل`,
  at_locked:"المناداة منتهية. اضغط «تعديل المناداة» لتغيير الحضور.",
  at_nowT:"الآن", at_qr:"عرض رمز QR للحضور", at_qrTitle:"الحضور برمز QR", at_qrHint:"يمسح التلاميذ هذا الرمز بالتطبيق. يتغير كل 20 ثانية.",
  at_qrNew:s=>`رمز جديد خلال ${s} ثانية`, at_qrCount:(m,n)=>`${m}/${n} حاضر`, at_qrSim:"محاكاة مسح (عرض تجريبي)", at_qrAll:"تم تسجيل جميع التلاميذ", at_qrLate:"تأخر بعد 10 دقائق من الحصة", at_qrClose:"إغلاق",
  exams:"الفروض", at_title:"المناداة", at_p:"حاضرون", at_l:"متأخرون", at_a:"غائبون", at_u:"غير مسجلين",
  at_allP:"الكل حاضر", at_allA:"الكل غائب", at_selAll:"تحديد الكل", at_sel:n=>`${n} محدد`,
  b_p:"حاضر", b_l:"متأخر", b_a:"غائب", at_take:"تسجيل الحضور", at_doneOf:(m,n)=>`تم التسجيل، ${m}/${n}`, at_notDone:"لم يتم التسجيل",
  at_back:"رجوع", at_marked:n=>`تم تسجيل ${n}`, at_noLessons:"لا توجد حصص في هذا اليوم.", at_conflict:"تعارض في التوقيت",
  at_note:"يظهر الغياب أو التأخر فورا في تقويم التلميذ وعند ولي الأمر.", at_future:"متاح يوم الحصة", at_clear:"إلغاء التحديد",
  at_noTeacher:"لا يوجد أساتذة في هذه المؤسسة.", at_hours:"حصة هذا الأسبوع" }
};

/* ---------- data helpers ---------- */
function tsMe(){const s=sch();return s.teachers.find(x=>x.subject==='math'&&s.classes[0]&&x.classIds.includes(s.classes[0].id))||s.teachers[0]||null}
const atKey=(d,cid,k)=>`${d}|${cid}|${k}`;
const atMarks=(d,cid,k)=>sch().att[atKey(d,cid,k)]||{};
function atLessons(date){
 const s=sch(),me=tsMe();
 if(!me||tsWE(date)||TS_HOL[date])return [];
 const i=tsDow(date),out=[];
 s.tt.slots.forEach((sl,k)=>{ if(sl.brk)return;
  s.classes.forEach(c=>{const cell=tsGrid(s,c.id)[i][k];if(cell&&cell.teacher===me.id)out.push({date,k,cid:c.id,sl,cell})});
 });
 return out;
}
function atSyncDay(s,sid,date){
 let hasA=false,hasL=false;
 Object.keys(s.att).forEach(key=>{ if(key.indexOf(date+'|')!==0)return; const v=s.att[key][sid]; if(v==='a')hasA=true; else if(v==='l')hasL=true; });
 const M=(s.abs[sid]=s.abs[sid]||{}),ex=M[date];
 if(hasA){ M[date]=(ex&&ex.kind==='abs')?ex:{kind:'abs',just:'none',src:'att'}; }
 else if(hasL){ if(!ex||ex.src==='att')M[date]={kind:'late',src:'att'}; }
 else if(ex&&ex.src==='att'&&!ex.file){ delete M[date]; }
}
function atSet(date,cid,k,ids,st){
 const s=sch(),key=atKey(date,cid,k),m=(s.att[key]=s.att[key]||{});
 ids.forEach(id=>{ if(st)m[id]=st; else delete m[id]; atSyncDay(s,id,date); });
 save();
}
/* finishing a roll call: s.atf[key] = {at:'HH:MM', by:role}. A finished roll call is locked until "Modifier l'appel". */
const atFin=(date,cid,k)=>(sch().atf||{})[atKey(date,cid,k)]||null;
function atFinish(){
 const a=S.at,n=atClassStudents(a.cid).filter(x=>!atMarks(a.date,a.cid,a.k)[x.id]).length;
 if(n){S.tm={kind:'fin',n,err:''};render();return}
 atDoFinish(false);
}
function atDoFinish(fill){
 const a=S.at,s=sch();
 if(fill){const ids=atClassStudents(a.cid).filter(x=>!atMarks(a.date,a.cid,a.k)[x.id]).map(x=>x.id);atSet(a.date,a.cid,a.k,ids,'p')}
 (s.atf=s.atf||{})[atKey(a.date,a.cid,a.k)]={at:String(TS_NOW.h).padStart(2,'0')+':'+String(TS_NOW.m).padStart(2,'0'),by:S.role};
 save();S.tm=null;S.at=null;render();window.scrollTo(0,0);toast(t('at_finToast'));
}
function atReopen(){const a=S.at,s=sch();if(s.atf)delete s.atf[atKey(a.date,a.cid,a.k)];save();render()}
function atFinSheet(shell){
 return shell(t('at_incomplete'),`<p>${t('at_unm')(S.tm.n)}</p>`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('at_cont')}</button><button class="btn sec" onclick="atDoFinish(false)">${t('at_finNo')}</button><button class="btn" onclick="atDoFinish(true)">${t('at_finP')}</button>`);
}
function atMark(ids,st,quiet){
 const a=S.at; if(atFin(a.date,a.cid,a.k))return; atSet(a.date,a.cid,a.k,ids,st);
 render(); if(!quiet)toast(t('at_marked')(ids.length));
}
const atClassStudents=cid=>sch().students.filter(x=>x.classId===cid);
function atOpen(date,cid,k){ const why=clCan(date,cid,k); if(why){toast(t(why));return} S.at={date,cid,k}; render(); window.scrollTo(0,0); }
function atClose(){ S.at=null; render(); }
function atMarkAll(st){ atMark(atClassStudents(S.at.cid).map(x=>x.id),st); }

/* phone cards: the desktop "now line" becomes a small badge with the current time on the lesson in progress */
const atNowBadge=sl=>{const n=TS_NOW.h*60+TS_NOW.m,a=tsMin(sl.s),b=tsMin(sl.e);return `<span class="at-nowline" style="top:${((n-a)/(b-a)*100).toFixed(1)}%"><i>${tsNowStr()}</i></span>`};
/* ---------- QR presence: full-screen rotating code for the current lesson ---------- */
const AT_QR_STEP=20000, AT_LATE_MIN=10;
const atIsNow=l=>{const n=TS_NOW.h*60+TS_NOW.m;return l.date===TS_NOW.d&&n>=tsMin(l.sl.s)&&n<tsMin(l.sl.e)};
function atQrBtn(l,full){
 if(!atIsNow(l)||atFin(l.date,l.cid,l.k))return '';
 return `<button class="btn${full?'':' sec'} at-qrbtn" onclick="atQrOpen('${l.date}','${l.cid}',${l.k})">${ic('scan')}${t('at_qr')}</button>`;
}
/* timeline cell: a small QR icon button in the corner of the lesson (the full-width labelled button stays on phone cards and the roll-call page) */
function atQrIcon(l){
 if(!atIsNow(l)||atFin(l.date,l.cid,l.k))return '';
 return `<button class="at-qricon" title="${esc(t('at_qr'))}" aria-label="${esc(t('at_qr'))}" onclick="event.stopPropagation();atQrOpen('${l.date}','${l.cid}',${l.k})">${ic('scan')}</button>`;
}
function atQrOpen(date,cid,k){S.tm={kind:'qr',date,cid,k,err:''};render();clearInterval(atQrOpen.h);atQrOpen.h=setInterval(atQrTick,1000)}
/* payload = lesson + time slot + signature (a real app signs it on the server) */
function atQrPayload(m){
 const slot=Math.floor(Date.now()/AT_QR_STEP),base=`${m.date}|${m.cid}|${m.k}|${slot}`;let h=7;for(const c of base)h=(h*31+c.charCodeAt(0))>>>0;
 return `madrassa://presence?l=${encodeURIComponent(m.date+'|'+m.cid+'|'+m.k)}&t=${slot.toString(36)}&s=${h.toString(36)}`;
}
function atQrSvg(m){
 if(typeof qrcode==='undefined')return `<div class="empty">${esc(atQrPayload(m))}</div>`;
 const q=qrcode(0,'M');q.addData(atQrPayload(m));q.make();return q.createSvgTag({cellSize:8,margin:0,scalable:true});
}
function atQrTick(){
 const m=S.tm;if(!m||m.kind!=='qr'){clearInterval(atQrOpen.h);return}
 const art=document.getElementById('qr-art'),cd=document.getElementById('qr-cd');if(!art)return;
 const slot=Math.floor(Date.now()/AT_QR_STEP);
 if(m.slot!==slot){m.slot=slot;art.innerHTML=atQrSvg(m)}
 if(cd)cd.textContent=t('at_qrNew')(Math.ceil((AT_QR_STEP-Date.now()%AT_QR_STEP)/1000));
}
function atQrSim(){
 const m=S.tm,left=atClassStudents(m.cid).filter(x=>!atMarks(m.date,m.cid,m.k)[x.id]);if(!left.length)return;
 const late=TS_NOW.h*60+TS_NOW.m-tsMin(sch().tt.slots[m.k].s)>AT_LATE_MIN;
 atSet(m.date,m.cid,m.k,[left[0].id],late?'l':'p');render();atQrTick();
}
function atQrSheet(){
 const m=S.tm,stu=atClassStudents(m.cid),M=atMarks(m.date,m.cid,m.k),n=stu.filter(x=>M[x.id]).length,sl=sch().tt.slots[m.k],cell=tsGrid(sch(),m.cid)[tsDow(m.date)][m.k];
 m.slot=Math.floor(Date.now()/AT_QR_STEP);
 return `<div class="overlay qr-ov"><div class="qr-full" role="dialog" aria-modal="true" aria-labelledby="qrt">
  <div class="qr-head"><div><h2 id="qrt">${esc(subj(cell?cell.sub:''))} · ${esc(cname(m.cid))}</h2><span class="label">${tsT(sl.s)} - ${tsT(sl.e)}${cell?' · '+esc(cell.room):''}</span></div>${iconBtn('close',t('at_qrClose'),'atQrClose()')}</div>
  <div class="qr-art" id="qr-art">${atQrSvg(m)}</div>
  <p class="qr-cd" id="qr-cd">${t('at_qrNew')(Math.ceil((AT_QR_STEP-Date.now()%AT_QR_STEP)/1000))}</p>
  <div class="qr-count"><b>${t('at_qrCount')(stu.filter(x=>M[x.id]==='p').length,stu.length)}</b><span>${n-stu.filter(x=>M[x.id]==='p').length?`${stu.filter(x=>M[x.id]==='l').length} ${t('at_l').toLowerCase()}`:''}</span></div>
  <p class="label">${t('at_qrHint')} ${t('at_qrLate')}.</p>
  <div class="qr-foot">${n<stu.length?btn(t('at_qrSim'),'atQrSim()',{kind:'tert',sm:true}):`<span class="label">${t('at_qrAll')}</span>`}<button class="btn" onclick="atQrClose()">${t('at_qrClose')}</button></div>
 </div></div>`;
}
function atQrClose(){clearInterval(atQrOpen.h);S.tm=null;render()}

/* ---------- teacher shell: sections ---------- */
function teSeg(){
 const k=['exam','hw','msg'].includes(S.mv)?S.mv:'cl';
 return pgHead([['cl',t('cl_te'),0],['hw',t('fm_hw'),0],['msg',t('fm_msg'),fmUnread()],['exam',t('exams'),0]],k);
}
function vTeacher(){
 if(S.view==='copy')return vCopy();
 /* sections: Classes (timetable + classes, fused), Devoirs, Messages, Contrôles */
 if(S.mv==='hw')return (EMBED?'':teSeg())+vHomework();
 if(S.mv==='msg')return (EMBED?'':teSeg())+vMsgs();
 if(S.mv==='exam')return (EMBED?'':teSeg())+vList();
 return S.at?vAttendance():(EMBED?'':teSeg())+vClassHub();
}

/* ---------- teacher timetable (day list + week) ---------- */
function atChip(l){
 const total=atClassStudents(l.cid).length,m=Object.keys(atMarks(l.date,l.cid,l.k)).length;
 if(atFin(l.date,l.cid,l.k))return tag(t('at_doneFin')(m,total),'ok');
 if(m)return tag(t('at_partial')(m,total),'warn');
 if(l.date<TS_NOW.d)return '';
 if(l.date>TS_NOW.d)return '';
 const end=tsMin(l.sl.e),now=TS_NOW.h*60+TS_NOW.m;
 return now>=tsMin(l.sl.s)?tag(end<=now?t('at_notDone'):t('at_take'),'warn'):'';
}
function atLessonCard(l){return atLessonBtn(l)+atQrBtn(l,true).replace('class="btn ','class="btn at-qrcard ')}
function atLessonBtn(l){
 const cn=cname(l.cid),now=l.date===TS_NOW.d&&(TS_NOW.h*60+TS_NOW.m)>=tsMin(l.sl.s)&&(TS_NOW.h*60+TS_NOW.m)<tsMin(l.sl.e);
 const can=l.date<=TS_NOW.d;
 return `<button class="at-lesson${now?' now':''}" ${can?'':'disabled'} onclick="atOpen('${l.date}','${l.cid}',${l.k})"><span class="t">${tsT(l.sl.s)} - ${tsT(l.sl.e)}</span>
  <span class="m"><b>${esc(subj(l.cell.sub))}</b><span>${tag(cn)} ${esc(l.cell.room)}</span>${fmTagsFor(l.cid,l.date,l.k,l.cell)}</span><span class="c">${can?atChip(l):`<span class="ts-mute">${t('at_future')}</span>`}</span>${now?atNowBadge(l.sl):''}</button>`;
}
/* Day view: same logic as the student's Time Strip (timeline, current lesson highlighted, "now" line). On a phone: the list of cards. */
function atDayBody(d,cid){
 const me=tsMe(),g=cid?tsGrid(sch(),cid)[tsDow(d)]:null;
 /* cid given = one class (every teacher's lessons); otherwise = all my lessons */
 const L=cid?(TS_HOL[d]||tsWE(d)?[]:sch().tt.slots.map((sl,k)=>({date:d,k,cid,sl,cell:g[k]})).filter(x=>!x.sl.brk&&x.cell&&(S.role!=='te'||(me&&x.cell.teacher===me.id)))):atLessons(d);
 if(!L.length)return `<div class="empty">${TS_HOL[d]?esc(t(TS_HOL[d]))+'. '+t('holNo'):t('at_noLessons')}</div>`;
 if(EMBED)return cid?clDayList(d,cid):`<div class="at-list">${L.map(atLessonCard).join('')}</div>`;
 const mine=l=>me&&l.cell.teacher===me.id,second=l=>cid?tname(l.cell.teacher):cname(l.cid);
 const SL=sch().tt.slots,today=d===TS_NOW.d,nowMin=TS_NOW.h*60+TS_NOW.m;
 const T0=Math.floor(Math.min(...SL.map(z=>tsMin(z.s)))/60)*60,T1=Math.ceil(Math.max(...SL.map(z=>tsMin(z.e)))/60)*60,pc=v=>((v-T0)/(T1-T0)*100).toFixed(3)+'%';
 let ticks='',blocks='';
 for(let m=T0;m<=T1;m+=120)ticks+=`<span style="left:${pc(m)}">${tsTick(m)}</span>`;
 SL.forEach((sl,k)=>{
  const st=tsMin(sl.s),en=tsMin(sl.e),pos=`left:${pc(st)};width:calc(${pc(en)} - ${pc(st)} - 4px)`;
  if(sl.brk){blocks+=`<div class="ts-blk lunch" style="${pos}">${t('brk')}</div>`;return}
  const here=L.filter(x=>x.k===k);
  if(!here.length){blocks+=`<div class="ts-blk free" style="${pos}">${t('free')}</div>`;return}
  const l=here[0],now=today&&nowMin>=st&&nowMin<en,done=today&&nowMin>=en,can=cid?!clCan(d,cid,k):d<=TS_NOW.d;
  blocks+=`<div class="ts-blk at-blk${now?' now':''}${cid&&mine(l)?' mine':''}${done?' done':''}${here.length>1?' clash':''}" style="${pos}${now?`;--p:${((nowMin-st)/(en-st)*100).toFixed(1)}%`:''}"${can?`role="button" tabindex="0" onclick="atOpen('${d}','${l.cid}',${k})" onkeydown="if(event.key==='Enter')this.click()"`:''}><b>${esc(subj(l.cell.sub))}</b><span>${esc(second(l))}</span><span>${esc(l.cell.room)}</span>${fmTagsFor(l.cid,d,k,l.cell)}${now&&here.length===1&&mine(l)?atQrIcon(l):''}${here.length>1?`<span class="at-warn">${t('at_conflict')}</span>`:''}</div>`;
 });
 const line=today&&nowMin>=T0&&nowMin<=T1?`<div class="ts-nowline" style="left:${pc(nowMin)}"><i>${tsNowStr()}</i></div>`:'';
 return `<div class="ts-wrap"><div class="ts-scale"><div class="ts-ticks">${ticks}</div><div class="ts-track" style="background-size:${(120/(T1-T0)*100).toFixed(3)}% 100%">${blocks}${line}</div></div></div>`;
}
function vTeacherTT(bare){
 const s=sch(),me=tsMe();
 if(!me)return `<h1>${t('tt')}</h1><div class="empty">${t('at_noTeacher')}</div>`;
 if(S.ts.view==='month')S.ts.view='week';
 const v=S.ts.view,rtl=S.lang==='ar',d=S.ts.date,m=tsMon(d);
 let n=0;for(let i=0;i<5;i++)n+=atLessons(tsAdd(m,i)).length;
 const head=bare?'':`${crumbs([{t:s.name},{t:me.name}])}<h1>${t('tt')}</h1><p class="lead">${esc(me.name)} · ${esc(subj(me.subject))} · ${n} ${t('at_hours')}</p>`;
 const seg=`<div class="ts-top"><div class="ts-seg" role="group">${['day','week'].map(k=>`<button onclick="tsView('${k}')" aria-pressed="${v===k}">${t('v_'+k)}</button>`).join('')}</div></div>`;
 const nav=`<div class="ts-nav"><button class="icon-btn" onclick="tsNav(-1)" title="${t('prevL')}" aria-label="${t('prevL')}">${ic(rtl?'next':'prev')}</button><button class="icon-btn" onclick="tsNav(1)" title="${t('nextL')}" aria-label="${t('nextL')}">${ic(rtl?'prev':'next')}</button><h2>${tsTitle()}</h2><button class="btn tert sm" onclick="tsToday()">${t('today')}</button></div>`;
 let body='';
 if(v==='day'){
  body=atDayBody(d);
 } else if(EMBED){
  body=[0,1,2,3,4].map(i=>{
   const ds=tsAdd(m,i),L=atLessons(ds);
   return `<details class="ts-dc ${ds===TS_NOW.d?'today':''}" ${ds===TS_NOW.d?'open':''}><summary><b>${tsDowName(i)} ${tsD(ds).getDate()}</b>${ds===TS_NOW.d?`<span class="ts-mute">${t('today')}</span>`:''}${TS_HOL[ds]?`<span class="ts-tag h">${esc(t(TS_HOL[ds]))}</span>`:''}</summary>${L.length?`<div class="at-list">${L.map(atLessonCard).join('')}</div>`:`<div class="ts-ls"><span class="t"></span><div>${t('free')}</div></div>`}</details>`;
  }).join('');
 } else {
  const SL=s.tt.slots;
  let h=`<div class="ts-gh corner"></div>`+SL.map((x,i)=>`<div class="ts-gh${x.brk?' brk':''}">${tsLbl(i)}</div>`).join('');
  for(let i=0;i<5;i++){
   const ds=tsAdd(m,i),L=atLessons(ds);
   h+=`<div class="ts-dl${ds===TS_NOW.d?' today':''}"><b>${tsDowName(i)} ${tsD(ds).getDate()}</b>${ds===TS_NOW.d?`<span class="ts-mute">${t('today')}</span>`:''}</div>`;
   const tr=ds===TS_NOW.d?' trow':'';
   if(TS_HOL[ds]){h+=`<div class="ts-gc hol${tr}" style="grid-column:2 / -1">${esc(t(TS_HOL[ds]))}. ${t('holNo')}</div>`;continue}
   SL.forEach((sl,k)=>{
    if(sl.brk){h+=`<div class="ts-gc lunch${tr}"></div>`;return}
    const here=L.filter(x=>x.k===k);
    if(!here.length){h+=`<div class="ts-gc free${tr}"><span>${t('free')}</span></div>`;return}
    h+=`<button class="ts-gc at-cell${here.length>1?' clash':''}${tr}" ${ds>TS_NOW.d?'disabled':''} onclick="atOpen('${ds}','${here[0].cid}',${k})">${here.map(x=>`<b>${esc(cname(x.cid))}</b><span>${esc(subj(x.cell.sub))} - ${esc(x.cell.room)}</span>${fmTagsFor(x.cid,ds,k,x.cell)}`).join('')}${here.length>1?`<span class="at-warn">${t('at_conflict')}</span>`:''}</button>`;
   });
  }
  body=`<div class="ts-wrap"><div class="ts-grid" style="grid-template-columns:${tsCols()}">${h}</div></div>`;
 }
 return head+`<div class="ts-bar">${nav}${seg}</div>`+body;
}

/* ---------- attendance screen ---------- */
function vAttendance(){
 const a=S.at,s=sch(),cn=cname(a.cid),sl=s.tt.slots[a.k],cell=tsGrid(s,a.cid)[tsDow(a.date)][a.k];
 const stu=atClassStudents(a.cid),M=atMarks(a.date,a.cid,a.k);
 const c={p:0,l:0,a:0};stu.forEach(x=>{if(M[x.id])c[M[x.id]]++});
 const u=stu.length-c.p-c.l-c.a,rtl=S.lang==='ar',fin=atFin(a.date,a.cid,a.k);
 const cnt=(k,n,lab)=>`<div class="at-c ${k}"><b>${n}</b><span>${lab}</span></div>`;
 const row=x=>{
  const st=M[x.id]||'';
  return `<div class="at-row"><span class="nm">${esc(x.name)}</span>
   <div class="at-seg" role="group" aria-label="${esc(x.name)}">${[['p','b_p'],['l','b_l'],['a','b_a']].map(([k,l])=>`<button class="${k}" aria-pressed="${st===k}" ${fin?'disabled':''} onclick="atMark(['${x.id}'],${st===k?'null':`'${k}'`},true)" title="${t(l)}">${t(l)}</button>`).join('')}</div></div>`;
 };
 return `<div class="at-top"><button class="btn ghost sm" onclick="atClose()">${ic(rtl?'right':'left')}${t('at_back')}</button></div>
 <h1>${esc(subj(cell?cell.sub:''))} · ${esc(cn)}</h1><p class="lead">${tsLong(a.date)} · ${tsT(sl.s)} - ${tsT(sl.e)}${cell?' · '+esc(cell.room):''}</p>
 ${fin?'':atQrBtn({date:a.date,cid:a.cid,k:a.k,sl},true).replace('class="btn ','class="btn at-qrwide ')}
 <div class="at-counts">${cnt('p',c.p,t('at_p'))}${cnt('l',c.l,t('at_l'))}${cnt('a',c.a,t('at_a'))}${cnt('u',u,t('at_u'))}</div>
 ${fin?`<div class="ts-notice g at-finnote"><span><b>${t('at_finAt')(tsT(fin.at))}</b><br>${t('at_locked')}</span>${btn(t('at_reopen'),'atReopen()',{kind:'tert',sm:true})}</div>`
  :`<div class="at-bulk"><div class="at-bulkbtns">${btn(t('at_allP'),"atMarkAll('p')",{sm:true})}${btn(t('at_allA'),"atMarkAll('a')",{kind:'tert',sm:true})}</div></div>`}
 <div class="at-students${fin?' locked':''}">${stu.length?stu.map(row).join(''):`<div class="empty">${t('noClassStudents')}</div>`}</div>
 <p class="label" style="margin-top:var(--sp-04)">${t('at_note')}</p>
 ${fin?'':`<div class="at-fin"><span class="at-fin-n"><b>${t('at_mk')(stu.length-u,stu.length)}</b></span>${btn(t('at_fin'),'atFinish()',{})}</div>`}`;
}
