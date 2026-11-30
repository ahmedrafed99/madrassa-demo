/* =====================================================================
   TIME STRIP: timetable + absence calendar (student, parent, administration)
   Loaded before the main script. Uses the POC globals at call time:
   S, DB, sch(), t(), tag(), btn(), ic(), esc(), subj(), tname(), save(), toast(), render().
   Data per school:  s.tt = {slots:[{s,e,brk?}], grid:{classId:[5 days][slots] of {sub,teacher,room}|null}}
                     s.abs = {studentId:{'YYYY-MM-DD':{kind:'abs'|'late', just:'none'|'pending'|'ok'|'rej', reason:index, file}}}
   ===================================================================== */
const TS_NOW={d:'2026-11-11',h:10,m:15}, TS_START='2026-09-07', TS_END='2027-06-25';
const TS_HOL={'2026-11-06':'hol_marche','2026-11-18':'hol_indep'};
const TS_SLOTS=[{s:'08:00',e:'10:00'},{s:'10:00',e:'12:00'},{s:'12:00',e:'13:00',brk:true},{s:'13:00',e:'15:00'},{s:'15:00',e:'16:30'}];
const TS_SEED={
 '2026-09-16':{kind:'late'},
 '2026-09-23':{kind:'abs',just:'ok',reason:0,file:'certificat-septembre.pdf'},
 '2026-10-07':{kind:'abs',just:'ok',reason:1,file:'ordonnance.jpg'},
 '2026-10-14':{kind:'abs',just:'none'},
 '2026-10-15':{kind:'abs',just:'none'},
 '2026-10-21':{kind:'late'},
 '2026-10-29':{kind:'abs',just:'pending',reason:0,file:'certificat-octobre.pdf'},
 '2026-11-04':{kind:'abs',just:'none'},
 '2026-11-09':{kind:'late'}
};

const TSI18N={
 fr:{ home:"Accueil", el:"Élève", tt:"Emploi du temps", tt_nav:"Planning", just:"Justificatifs", tt_my:"Mon emploi du temps", tt_child:"Emploi du temps de l'enfant",
  v_day:"Jour", v_week:"Semaine", v_month:"Mois", today:"Aujourd'hui", prevL:"Précédent", nextL:"Suivant",
  yearHint:"Année scolaire, chaque semaine en un coup d'œil. Cliquez sur une semaine pour y aller.", dotNow:"Point = cette semaine",
  lg_present:"Présent", lg_todo:"Absent, à justifier", lg_pending:"En attente", lg_ok:"Justifiée", lg_late:"En retard", lg_test:"Contrôle",
  st_abs:"Absences", st_todo:"À justifier", st_pending:"En attente", st_late:"Retards", st_tests:"Contrôles", st_absMonth:"Absences ce mois", st_okMonth:"Justifiées",
  tg_todo:"Absent, à justifier", tg_pending:"En attente", tg_ok:"Justifiée", tg_late:"En retard", tg_rej:"Justificatif refusé",
  b_justify:"Justifier", b_upload:"Envoyer un certificat", b_replace:"Remplacer le fichier",
  nt_abs:"Absence à justifier. Envoyez un certificat médical pour cette journée.", nt_rej:"Justificatif refusé par l'administration. Envoyez un autre document.",
  nt_absS:"Absence non justifiée. Aucun certificat reçu pour cette journée.", nt_rejS:"Justificatif refusé par l'administration.",
  nt_pend:"En attente de l'administration.", nt_ok:"Justifiée.", nt_late:"Arrivé en retard. Enregistré par l'école.",
  noSchoolDay:"Pas de cours :", holNo:"Pas de cours.", free:"Libre", brk:"Pause", nowLeft:m=>`en cours, encore ${m} min`, noClassTT:"Cet élève n'a pas de classe, donc pas d'emploi du temps.",
  reasons:["Maladie","Rendez-vous médical","Événement familial","Autre"],
  tm_just:d=>`Justifier l'absence, ${d}`, f_reason:"Motif", choose:"Choisir un motif", f_file:"Certificat médical (photo ou PDF)", noFile:"Aucun fichier choisi. Sur téléphone, l'appareil photo s'ouvre.", fileReady:"prêt à envoyer",
  sendAdmin:"Envoyer à l'administration", e_reason:"Choisissez un motif.", e_file:"Ajoutez le fichier du certificat.", sentJust:"Envoyé. L'administration va le confirmer.",
  hol_marche:"Marche verte", hol_indep:"Fête de l'indépendance", ex_math:"Contrôle de Maths", ex_pc:"Contrôle de Physique-Chimie", ex_fr:"Contrôle de Français", ex_phi:"Contrôle d'Histoire-Géo",
  ed_class:"Classe", ed_hint:"Modifiez les horaires, ajoutez ou supprimez des créneaux, marquez les pauses, puis cliquez sur une case pour choisir la matière, l'enseignant et la salle. Les changements sont visibles tout de suite par les élèves et les parents.",
  ed_insert:"Insérer un créneau après celui-ci", ed_drag:"Glisser pour déplacer le créneau (ou flèches gauche/droite)", ed_dur:"Durée", ed_add:"Ajouter un créneau", ed_reset:"Réinitialiser l'emploi du temps", ed_break:"Pause", ed_remove:"Supprimer", ed_addLesson:"+ Ajouter un cours", slotAdded:"Créneau ajouté", slotRemoved:"Créneau supprimé", ttReset:"Emploi du temps réinitialisé", slotCleared:"Créneau vidé",
  e_slotEnd:k=>`Créneau ${k} : la fin doit être après le début.`, e_slotOver:k=>`Le créneau ${k} commence avant la fin du précédent.`, e_slotTime:"Saisissez une heure de début et de fin.", e_noRoom:"Plus de place dans la journée pour un autre créneau.",
  f_teacherL:"Enseignant", f_room:"Salle", cl_slot:"Vider le créneau", e_cell:"Choisissez une matière et un enseignant, et saisissez une salle.", e_clash:(n,c)=>`${n} a déjà cours avec la classe ${c} à ce créneau.`, savedTT:"Enregistré. Élèves et parents le voient maintenant.",
  jx_title:"Justificatifs d'absence", jx_sub:"Certificats envoyés par les élèves et les parents. Acceptez ou refusez.", jx_pending:"À traiter", jx_done:"Traités", jx_none:"Aucun justificatif à traiter.", jx_none2:"Aucun justificatif traité.",
  jx_date:"Date", jx_file:"Fichier", jx_accept:"Accepter", jx_refuse:"Refuser", jx_ok:"Justificatif accepté", jx_rej:"Justificatif refusé", jx_state:"État", jx_reason:"Motif",
  pa_noAbs:"Aucune absence." },
 ar:{ home:"الرئيسية", el:"تلميذ", tt:"استعمال الزمن", tt_nav:"الجدول", just:"التبريرات", tt_my:"استعمال الزمن الخاص بي", tt_child:"استعمال الزمن الخاص بالتلميذ",
  v_day:"يوم", v_week:"أسبوع", v_month:"شهر", today:"اليوم", prevL:"السابق", nextL:"التالي",
  yearHint:"السنة الدراسية، كل أسبوع في لمحة. انقر على أسبوع للانتقال إليه.", dotNow:"النقطة = هذا الأسبوع",
  lg_present:"حاضر", lg_todo:"غائب، للتبرير", lg_pending:"قيد الانتظار", lg_ok:"مبررة", lg_late:"متأخر", lg_test:"فرض",
  st_abs:"الغيابات", st_todo:"للتبرير", st_pending:"قيد الانتظار", st_late:"التأخرات", st_tests:"الفروض", st_absMonth:"غيابات هذا الشهر", st_okMonth:"مبررة",
  tg_todo:"غائب، للتبرير", tg_pending:"قيد الانتظار", tg_ok:"مبررة", tg_late:"متأخر", tg_rej:"تم رفض التبرير",
  b_justify:"تبرير", b_upload:"إرسال شهادة", b_replace:"استبدال الملف",
  nt_abs:"غياب للتبرير. أرسل شهادة طبية لهذا اليوم.", nt_rej:"رفضت الإدارة التبرير. أرسل وثيقة أخرى.",
  nt_absS:"غياب غير مبرر. لم تتوصل المؤسسة بأي شهادة لهذا اليوم.", nt_rejS:"رفضت الإدارة التبرير.",
  nt_pend:"في انتظار الإدارة.", nt_ok:"مبررة.", nt_late:"حضر متأخرا. سجلته المؤسسة.",
  noSchoolDay:"لا دراسة:", holNo:"لا دراسة.", free:"فارغ", brk:"استراحة", nowLeft:m=>`جارية، تبقى ${m} دقيقة`, noClassTT:"هذا التلميذ بدون قسم، لذلك لا يوجد استعمال زمن.",
  reasons:["مرض","موعد طبي","حدث عائلي","آخر"],
  tm_just:d=>`تبرير الغياب، ${d}`, f_reason:"السبب", choose:"اختر سببا", f_file:"شهادة طبية (صورة أو PDF)", noFile:"لم يتم اختيار ملف. على الهاتف تفتح الكاميرا.", fileReady:"جاهز للإرسال",
  sendAdmin:"إرسال إلى الإدارة", e_reason:"اختر سببا.", e_file:"أضف ملف الشهادة.", sentJust:"تم الإرسال. ستؤكده الإدارة قريبا.",
  hol_marche:"المسيرة الخضراء", hol_indep:"عيد الاستقلال", ex_math:"فرض في الرياضيات", ex_pc:"فرض في الفيزياء والكيمياء", ex_fr:"فرض في الفرنسية", ex_phi:"فرض في الاجتماعيات",
  ed_class:"القسم", ed_hint:"عدّل الأوقات، أضف الحصص أو احذفها، حدد الاستراحات، ثم انقر على خانة لاختيار المادة والأستاذ والقاعة. تظهر التغييرات فورا للتلاميذ والأولياء.",
  ed_insert:"إدراج حصة بعد هذه", ed_drag:"اسحب لتحريك الحصة (أو مفاتيح الأسهم)", ed_dur:"المدة", ed_add:"إضافة حصة", ed_reset:"إعادة تعيين استعمال الزمن", ed_break:"استراحة", ed_remove:"حذف", ed_addLesson:"+ إضافة درس", slotAdded:"تمت إضافة الحصة", slotRemoved:"تم حذف الحصة", ttReset:"تمت إعادة تعيين استعمال الزمن", slotCleared:"تم إفراغ الحصة",
  e_slotEnd:k=>`الحصة ${k}: يجب أن تكون النهاية بعد البداية.`, e_slotOver:k=>`الحصة ${k} تبدأ قبل نهاية السابقة.`, e_slotTime:"أدخل وقت البداية والنهاية.", e_noRoom:"لا مجال لحصة أخرى في اليوم.",
  f_teacherL:"الأستاذ", f_room:"القاعة", cl_slot:"إفراغ الحصة", e_cell:"اختر مادة وأستاذا وأدخل القاعة.", e_clash:(n,c)=>`${n} لديه حصة مع القسم ${c} في نفس الوقت.`, savedTT:"تم الحفظ. يراه التلاميذ والأولياء الآن.",
  jx_title:"تبريرات الغياب", jx_sub:"شهادات أرسلها التلاميذ والأولياء. اقبل أو ارفض.", jx_pending:"للمعالجة", jx_done:"تمت معالجتها", jx_none:"لا توجد تبريرات للمعالجة.", jx_none2:"لا توجد تبريرات معالجة.",
  jx_date:"التاريخ", jx_file:"الملف", jx_accept:"قبول", jx_refuse:"رفض", jx_ok:"تم قبول التبرير", jx_rej:"تم رفض التبرير", jx_state:"الحالة", jx_reason:"السبب",
  pa_noAbs:"لا توجد غيابات." }
};

/* ---------- date helpers ---------- */
const tsD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const tsIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tsAdd=(s,n)=>{const d=tsD(s);d.setDate(d.getDate()+n);return tsIso(d)};
const tsMon=s=>{const d=tsD(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return tsIso(d)};
const tsDow=s=>(tsD(s).getDay()+6)%7;
const tsWE=s=>tsDow(s)>4;
const tsLoc=()=>S.lang==='ar'?'ar-MA':'fr-FR';
const tsF=(s,o)=>new Intl.DateTimeFormat(tsLoc(),o).format(tsD(s));
const tsDayL=s=>tsF(s,{weekday:'short',day:'numeric',month:'short'});
const tsLong=s=>tsF(s,{weekday:'long',day:'numeric',month:'long'});
const tsDowName=(i,long)=>tsF(tsAdd('2026-11-02',i),{weekday:long?'long':'short'});
const tsMin=t=>{const a=t.split(':');return +a[0]*60+ +a[1]};
/* every time on screen is written 08h00 (stored as 'HH:MM') */
const tsT=x=>x.slice(0,2)+'h'+x.slice(3,5);
const tsNowStr=()=>String(TS_NOW.h).padStart(2,'0')+'h'+String(TS_NOW.m).padStart(2,'0');
const tsTick=m=>String(m/60).padStart(2,'0')+'h00';
function tsClamp(s){if(tsWE(s))s=tsAdd(s,7-tsDow(s));return s<TS_START?TS_START:(s>TS_END?TS_END:s)}
function tsNextWd(s,dir){let r=tsAdd(s,dir);while(tsWE(r))r=tsAdd(r,dir);return r}
const tsFmtDMY=s=>{const d=tsD(s);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()};

/* ---------- data ---------- */
function tsEnsure(){
 DB.schools.forEach(s=>{
  if(!s.tt) s.tt={slots:JSON.parse(JSON.stringify(TS_SLOTS)),grid:{}};
  if(!s.abs) s.abs={};
  if(!s.att) s.att={};
  if(!s.atf) s.atf={};
  const ch=s.students.find(x=>x.tpl==='y');
  if(ch&&!s.abs[ch.id]) s.abs[ch.id]=JSON.parse(JSON.stringify(TS_SEED));
  s.classes.forEach(c=>tsGrid(s,c.id));   // generate in class order so default timetables never double-book a teacher
  /* demo only: the demo teacher also teaches the second class on Wednesday 10-12, so the QR roll call can be tried at the simulated "now" (10:15) */
  if(!s.tt.demoQr&&s.classes[1]&&s.tt.slots[1]&&!s.tt.slots[1].brk){
   const me=s.teachers.find(x=>x.subject==='math'&&x.classIds.includes(s.classes[0].id))||s.teachers[0];
   const clash=s.classes.some(c=>{const z=s.tt.grid[c.id][2][1];return z&&z.teacher===me.id});
   if(me&&!clash&&me.classIds.includes(s.classes[1].id)){s.tt.grid[s.classes[1].id][2][1]={sub:me.subject,teacher:me.id,room:'B11'};s.tt.demoQr=1}
  }
  /* demo only: this morning's 8h roll call is already done in the first two classes (2 absent, 1 late each), so "today" is not empty at 10h15 */
  if(!s.atDemo){
   const d=TS_NOW.d,i=tsDow(d);
   s.classes.slice(0,2).forEach(c=>{
    if(!tsGrid(s,c.id)[i][0])return;
    const key=`${d}|${c.id}|0`,m=(s.att[key]=s.att[key]||{});
    s.students.filter(x=>x.classId===c.id).forEach((x,j)=>{m[x.id]=x.tpl?'p':j===3||j===7?'a':j===5?'l':'p';atSyncDay(s,x.id,d)});
    s.atf[key]={at:'08:12',by:'te'};
   });
   s.atDemo=1;
  }
 });
}
/* the pupil shown to a student, or to a parent (the selected one when the parent has several children) */
function tsChild(){const k=famKids();return (S.role==='pa'&&k.find(x=>x.id===S.child))||k[0]||null}
function tsDefaultGrid(s,cid){
 const ts=s.teachers.filter(x=>x.classIds.includes(cid)), L=s.tt.slots, g=[];
 for(let d=0;d<5;d++){
  const row=[];
  L.forEach((sl,k)=>{
   if(sl.brk||!ts.length||(d===2||d===4)&&k>=3){row.push(null);return}
   const n=d*4+k,busy=new Set(Object.keys(s.tt.grid).filter(id=>id!==cid).map(id=>{const c=s.tt.grid[id][d]&&s.tt.grid[id][d][k];return c&&c.teacher}));
   let te=null;for(let j=0;j<ts.length;j++){const c=ts[(n+d+2+j)%ts.length];  /* +2: demo data only, so the first teacher of the first class teaches on the simulated "today" (Wednesday) */if(!busy.has(c.id)){te=c;break}}
   if(!te){row.push(null);return}
   row.push({sub:te.subject,teacher:te.id,room:(te.subject==='pc'||te.subject==='svt'?'Lab ':'B')+(10+n%8)});
  });
  g.push(row);
 }
 return g;
}
function tsGrid(s,cid){ if(!s.tt.grid[cid]) s.tt.grid[cid]=tsDefaultGrid(s,cid); return s.tt.grid[cid]; }
function tsInfo(sid,date){
 const e=(sch().abs[sid]||{})[date],fd=fmDueOn(sid,date);
 const r={date,exam:fd.sup[0]||null,hwN:fd.hw.length,hol:TS_HOL[date],future:date>TS_NOW.d,today:date===TS_NOW.d,st:'p',late:false,abs:null};
 if(r.hol){r.st='h';return r}
 if(r.future){r.st='f';return r}
 if(e&&e.kind==='abs'){r.abs=e;r.st=e.just==='ok'?'g':e.just==='pending'?'b':'o';return r}
 if(e&&e.kind==='late'){r.late=true;r.st='l'}
 return r;
}
function tsWeekStats(sid,m){
 let a=0,l=0,pend=0,todo=0,ex=0,past=false;
 for(let i=0;i<5;i++){const x=tsInfo(sid,tsAdd(m,i));if(!x.future&&!x.hol)past=true;if(x.abs){a++;if(x.abs.just==='pending')pend++;else if(x.abs.just!=='ok')todo++}if(x.late)l++;if(x.exam&&!x.hol)ex++}
 return {a,l,pend,todo,ex,past};
}
function tsWeekClass(sid,m){const w=tsWeekStats(sid,m);if(!w.past&&m>TS_NOW.d)return 'f';if(w.todo)return 'o';if(w.pend)return 'b';if(w.a)return 'g';return 'p'}
function tsPendingCount(s){let n=0;Object.values(s.abs||{}).forEach(m=>Object.values(m).forEach(e=>{if(e.kind==='abs'&&e.just==='pending')n++}));return n}

/* ---------- student / parent strip ---------- */
function tsTags(x){
 let h='';
 if(x.hol)h+=`<span class="ts-tag h">${esc(t(x.hol))}</span>`;
 else if(x.st==='o')h+=`<span class="ts-tag o">${t(x.abs.just==='rej'?'tg_rej':'tg_todo')}</span>`;
 else if(x.st==='b')h+=`<span class="ts-tag b">${t('tg_pending')}</span>`;
 else if(x.st==='g')h+=`<span class="ts-tag g">${t('tg_ok')}</span>`;
 else if(x.st==='l')h+=`<span class="ts-tag l">${t('tg_late')}</span>`;
 if(x.exam&&!x.hol)h+=`<span class="ts-tag ex">${esc(t('fm_sup')+' · '+subj(x.exam.sub))}</span>`;
 if(x.hwN&&!x.hol)h+=`<span class="ts-tag hw">${esc(t('fm_hwDue')(x.hwN))}</span>`;
 return h?`<div class="ts-tags">${h}</div>`:'';
}
/* on a narrow screen the year bar scrolls: keep the selected week (or this week) in view */
function tsRibbonScroll(){
 document.querySelectorAll('.ts-bars').forEach(b=>{
  if(b.scrollWidth<=b.clientWidth)return;
  const w=b.querySelector('.ts-wk.sel')||b.querySelector('.ts-wk.now');if(!w)return;
  b.scrollLeft+=w.getBoundingClientRect().left-b.getBoundingClientRect().left-b.clientWidth/2;
 });
}
function tsRibbon(sid){
 const cur=tsMon(S.ts.date),nowM=tsMon(TS_NOW.d);let bars='',months='',last=-1,n=0;
 for(let m=tsMon(TS_START);m<=TS_END;m=tsAdd(m,7)){
  n++;const c=tsWeekClass(sid,m),w=tsWeekStats(sid,m);
  const lab=`${tsDayL(m)}${w.a?' · '+w.a+' '+t('st_abs').toLowerCase():''}`;
  /* the month label lives inside the first week of each month, so labels and bars scroll together on a phone */
  const mo=tsD(tsAdd(m,2)).getMonth(),ml=mo!==last?`<span class="ts-mo" aria-hidden="true">${tsF(tsAdd(m,2),{month:'short'})}</span>`:'';last=mo;
  bars+=`<button class="ts-wk ${c}${m===cur?' sel':''}${m===nowM?' now':''}" onclick="tsPick('${m}','week')" title="${esc(lab)}" aria-label="${esc(lab)}">${ml}</button>`;
 }
 return `<div class="ts-ribbon"><div class="ts-ribbon-h"><span>${t('yearHint')}</span><span>${t('dotNow')}</span></div><div class="ts-bars">${bars}</div></div>`;
}
function tsLegend(){
 if(EMBED)return '';
 const it=[['var(--border-strong)','lg_present'],['var(--ts-orange)','lg_todo'],['var(--interactive)','lg_pending'],['var(--support-success)','lg_ok'],['var(--support-warning)','lg_late'],['var(--ts-purple)','lg_test']];
 return `<div class="ts-legend">${it.map(([c,k])=>`<span><i style="background:${c}"></i>${t(k)}</span>`).join('')}</div>`;
}
function tsStat(n,k,warn){return `<div class="ts-stat ${warn&&n?'warn':''}"><b>${n}</b><span>${t(k)}</span></div>`}
function tsLbl(i){const x=sch().tt.slots[i];return tsT(x.s)+' - '+tsT(x.e)}
function tsCols(adm){return (adm?'110px ':'150px ')+sch().tt.slots.map(x=>adm?'minmax(172px,1fr)':x.brk?'68px':'minmax(130px,1fr)').join(' ')}
function tsCurSlot(){const n=TS_NOW.h*60+TS_NOW.m;return sch().tt.slots.findIndex(x=>n>=tsMin(x.s)&&n<tsMin(x.e))}
function tsCellHTML(c){return c?`<b>${esc(subj(c.sub))}</b><span>${esc(c.room)} - ${esc(tname(c.teacher))}</span>`:`<span>${t('free')}</span>`}
function tsDayLabel(sid,x,s){
 return `<div class="ts-dl ${x.st}${x.today?' today':''}"><button class="ts-open" onclick="tsPick('${s}','day')"><b>${tsDowName(tsDow(s))} ${tsD(s).getDate()}</b>${x.today?`<span class="ts-mute">${t('today')}</span>`:''}${tsTags(x)}</button>${x.st==='o'&&tsStu()?`<button class="btn sm" onclick="tsOpenJust('${sid}','${s}')">${t('b_justify')}</button>`:''}</div>`;
}
/* mobile: one expandable card per day instead of the 5-column grid */
const tsStu=()=>S.role==='el'||S.role==='pa';   /* the student or the parent looking at the strip (not staff) */
function tsLessonRow(sl,c,x,cs,k,sid){
 const now=x.today&&k===cs&&!x.abs,hk=clHook(sid,x.date,k,c);
 return `<div class="ts-ls${now?' now':''}${x.abs?' off':''}"${hk.a}><span class="t">${tsT(sl.s)} - ${tsT(sl.e)}</span><div><b>${esc(subj(c.sub))}</b><span>${esc(c.room)} - ${esc(tname(c.teacher))}</span>${now?`<em>${t('nowLeft')(tsMin(sl.e)-(TS_NOW.h*60+TS_NOW.m))}</em>`:''}${hk.tg}</div></div>`;
}
function tsWeekCards(sid,g){
 const m=tsMon(S.ts.date),L=sch().tt.slots,cs=tsCurSlot(),w=tsWeekStats(sid,m);
 let h='';
 for(let i=0;i<5;i++){
  const s=tsAdd(m,i),x=tsInfo(sid,s);
  let rows='';
  if(x.hol)rows=`<div class="ts-ls"><span class="t"></span><div>${esc(t(x.hol))}. ${t('holNo')}</div></div>`;
  else rows=L.map((sl,k)=>{const c=g[i][k];return sl.brk||!c?'':tsLessonRow(sl,c,x,cs,k,sid)}).join('')||`<div class="ts-ls"><span class="t"></span><div>${t('free')}</div></div>`;
  const act=x.st==='o'&&tsStu()?`<div style="padding:var(--sp-04);background:var(--layer)">${btn(t('b_upload'),`tsOpenJust('${sid}','${s}')`,{})}</div>`:'';
  h+=`<details class="ts-dc ${x.st}${x.today?' today':''}" ${x.today||x.st==='o'?'open':''}><summary><b>${tsDowName(i)} ${tsD(s).getDate()}</b>${x.today?`<span class="ts-mute">${t('today')}</span>`:''}${tsTags(x)}</summary>${rows}${act}</details>`;
 }
 return h+`<div class="ts-stats after">${tsStat(w.a,'st_abs')}${tsStat(w.todo,'st_todo',1)}${tsStat(w.l,'st_late')}</div>`;
}
function tsAbsCards(sid){
 const E=sch().abs[sid]||{},ks=Object.keys(E).filter(k=>E[k].kind==='abs'&&k<=TS_NOW.d).sort().reverse();
 if(!ks.length)return `<div class="empty">${t('pa_noAbs')}</div>`;
 return ks.map(k=>{
  const e=E[k],j=e.just,cls=j==='ok'?'g':j==='pending'?'b':'';
  const lab=j==='ok'?t('tg_ok'):j==='pending'?t('tg_pending'):j==='rej'?t('tg_rej'):t('tg_todo');
  const act=j==='ok'?'':btn(j==='pending'?t('b_replace'):t('b_upload'),`tsOpenJust('${sid}','${k}')`,{kind:j==='pending'?'tert':''});
  return `<div class="ts-ac ${cls}"><div class="r"><b>${esc(tsLong(k))}</b>${tag(lab,j==='ok'?'ok':j==='pending'?'warn':'err')}</div>${e.file?`<span class="label">${esc(t('reasons')[e.reason]||'')}, ${esc(e.file)}</span>`:''}${act}</div>`;
 }).join('');
}
function tsWeek(sid,g){
 if(EMBED)return tsWeekCards(sid,g);
 const m=tsMon(S.ts.date),L=sch().tt.slots,cs=tsCurSlot();
 let h=`<div class="ts-gh corner"></div>`+L.map((x,i)=>`<div class="ts-gh${x.brk?' brk':''}">${tsLbl(i)}</div>`).join('');
 for(let i=0;i<5;i++){
  const s=tsAdd(m,i),x=tsInfo(sid,s);
  h+=tsDayLabel(sid,x,s);
  const tr=x.today?' trow':'';
  if(x.hol){h+=`<div class="ts-gc hol${tr}" style="grid-column:2 / -1">${esc(t(x.hol))}. ${t('holNo')}</div>`;continue}
  L.forEach((sl,k)=>{
   if(sl.brk){h+=`<div class="ts-gc lunch${tr}"></div>`;return}
   const c=g[i][k],now=x.today&&k===cs&&!x.abs,hk=clHook(sid,s,k,c);
   h+=`<div class="ts-gc${c?'':' free'}${x.abs?' off':''}${now?' now':''}${tr}"${hk.a}>${tsCellHTML(c)}${hk.tg}</div>`;
  });
 }
 const w=tsWeekStats(sid,m);
 return `<div class="ts-wrap"><div class="ts-grid" style="grid-template-columns:${tsCols()}">${h}</div></div><div class="ts-stats after">${tsStat(w.a,'st_abs')}${tsStat(w.todo,'st_todo',1)}${tsStat(w.pend,'st_pending')}${tsStat(w.l,'st_late')}${tsStat(w.ex,'st_tests')}</div>`;
}
function tsDayView(sid,g){
 const s=S.ts.date,x=tsInfo(sid,s),i=tsDow(s),nowMin=TS_NOW.h*60+TS_NOW.m,L=sch().tt.slots;
 let notice='';
 if(x.st==='o')notice=`<div class="ts-notice o"><span>${t((x.abs.just==='rej'?'nt_rej':'nt_abs')+(tsStu()?'':'S'))}</span>${tsStu()?btn(t('b_upload'),`tsOpenJust('${sid}','${s}')`,{sm:true}):''}</div>`;
 else if(x.st==='b')notice=`<div class="ts-notice b"><span><b>${t('nt_pend')}</b> ${esc(t('reasons')[x.abs.reason]||'')}, ${esc(x.abs.file||'')}</span>${tsStu()?btn(t('b_replace'),`tsOpenJust('${sid}','${s}')`,{kind:'tert',sm:true}):''}</div>`;
 else if(x.st==='g')notice=`<div class="ts-notice g"><span><b>${t('nt_ok')}</b> ${esc(t('reasons')[x.abs.reason]||'')}, ${esc(x.abs.file||'')}</span></div>`;
 else if(x.late)notice=`<div class="ts-notice l"><span>${t('nt_late')}</span></div>`;
 let body='';
 if(x.hol)body=`<div class="empty">${t('noSchoolDay')} ${esc(t(x.hol))}.</div>`;
 else if(EMBED){
  const cs=tsCurSlot();
  body=L.map((sl,k)=>{
   if(sl.brk)return `<div class="ts-ls brk"><span class="t">${tsT(sl.s)} - ${tsT(sl.e)}</span><div>${t('brk')}</div></div>`;
   const c=g[i][k];
   if(!c)return `<div class="ts-ls off"><span class="t">${tsT(sl.s)} - ${tsT(sl.e)}</span><div>${t('free')}</div></div>`;
   const done=x.today&&!x.abs&&nowMin>=tsMin(sl.e);
   return tsLessonRow(sl,c,x,cs,k,sid).replace('class="ts-ls','class="ts-ls'+(done?' done':''));
  }).join('');
 }
 else{
  const T0=Math.floor(Math.min(...L.map(z=>tsMin(z.s)))/60)*60,T1=Math.ceil(Math.max(...L.map(z=>tsMin(z.e)))/60)*60,pc=v=>((v-T0)/(T1-T0)*100).toFixed(3)+'%';
  let ticks='',blocks='';
  for(let m=T0;m<=T1;m+=120)ticks+=`<span style="left:${pc(m)}">${tsTick(m)}</span>`;
  L.forEach((sl,k)=>{
   const st=tsMin(sl.s),en=tsMin(sl.e),pos=`left:${pc(st)};width:calc(${pc(en)} - ${pc(st)} - 4px)`;
   if(sl.brk){blocks+=`<div class="ts-blk lunch" style="${pos}">${t('brk')}</div>`;return}
   const c=g[i][k];
   if(!c){blocks+=`<div class="ts-blk free" style="${pos}">${t('free')}</div>`;return}
   const now=x.today&&!x.abs&&nowMin>=st&&nowMin<en,done=x.today&&!x.abs&&nowMin>=en;
   const hk=clHook(sid,s,k,c);
   blocks+=`<div class="ts-blk${x.abs?' off':''}${now?' now':''}${done?' done':''}" style="${pos}${now?`;--p:${((nowMin-st)/(en-st)*100).toFixed(1)}%`:''}"${hk.a}><b>${esc(subj(c.sub))}</b><span>${esc(tname(c.teacher))}</span><span>${esc(c.room)}</span>${now?`<em>${t('nowLeft')(en-nowMin)}</em>`:''}${hk.tg}</div>`;
  });
  const line=x.today&&nowMin>=T0&&nowMin<=T1?`<div class="ts-nowline" style="left:${pc(nowMin)}"><i>${tsNowStr()}</i></div>`:'';
  body=`<div class="ts-wrap"><div class="ts-scale"><div class="ts-ticks">${ticks}</div><div class="ts-track" style="background-size:${(120/(T1-T0)*100).toFixed(3)}% 100%">${blocks}${line}</div></div></div>`;
 }
 return `<div class="ts-day"><div class="ts-dayhead"><h3>${tsLong(s)}</h3>${tsTags(x)}</div>${notice}${body}</div>`;
}
function tsMonth(sid){
 const d=tsD(S.ts.date),y=d.getFullYear(),mo=d.getMonth();
 const first=tsIso(new Date(y,mo,1));let cur=tsWE(first)?tsAdd(first,7-tsDow(first)):tsMon(first);
 let head=[0,1,2,3,4].map(i=>`<div class="ts-mh">${tsDowName(i)}</div>`).join(''),cells='';
 while(tsD(cur)<new Date(y,mo+1,1)){
  for(let i=0;i<5;i++){
   const s=tsAdd(cur,i),x=tsInfo(sid,s),out=tsD(s).getMonth()!==mo;
   cells+=`<button class="ts-cell ${x.st}${out?' out':''}${x.today?' today':''}" onclick="tsPick('${s}','day')" aria-label="${esc(tsLong(s))}"><b>${tsD(s).getDate()}</b>${out?'':tsTags(x)}</button>`;
  }
  cur=tsAdd(cur,7);
 }
 let a=0,ok=0,todo=0,pend=0,l=0;
 const E=sch().abs[sid]||{};
 for(const k in E){const dd=tsD(k);if(dd.getMonth()===mo&&dd.getFullYear()===y&&k<=TS_NOW.d){if(E[k].kind==='late')l++;else{a++;if(E[k].just==='ok')ok++;else if(E[k].just==='pending')pend++;else todo++}}}
 return `<div class="ts-month">${head}${cells}</div><div class="ts-stats after">${tsStat(a,'st_absMonth')}${tsStat(todo,'st_todo',1)}${tsStat(pend,'st_pending')}${tsStat(ok,'st_okMonth')}${tsStat(l,'st_late')}</div>`;
}
function tsTitle(){
 const v=S.ts.view,s=S.ts.date;
 if(v==='day')return tsLong(s)+' '+tsD(s).getFullYear();
 if(v==='week'){const m=tsMon(s);return tsDayL(m)+' - '+tsDayL(tsAdd(m,4))}
 return tsF(s,{month:'long',year:'numeric'});
}
function tsStrip(sid){
 const s=sch(),st=s.students.find(x=>x.id===sid);
 if(!st||!st.classId)return `<div class="empty">${t('noClassTT')}</div>`;
 const g=tsGrid(s,st.classId),v=S.ts.view,rtl=S.lang==='ar';
 return `<div class="ts-bar"><div class="ts-nav"><button class="icon-btn" onclick="tsNav(-1)" title="${t('prevL')}" aria-label="${t('prevL')}">${ic(rtl?'next':'prev')}</button><button class="icon-btn" onclick="tsNav(1)" title="${t('nextL')}" aria-label="${t('nextL')}">${ic(rtl?'prev':'next')}</button><h2>${tsTitle()}</h2><button class="btn tert sm" onclick="tsToday()">${t('today')}</button></div>
 <div class="ts-top"><div class="ts-seg" role="group">${['day','week','month'].map(k=>`<button onclick="tsView('${k}')" aria-pressed="${v===k}">${t('v_'+k)}</button>`).join('')}</div></div></div>
 ${v==='week'?tsWeek(sid,g):v==='day'?tsDayView(sid,g):tsMonth(sid)}
 <div class="ts-under">${tsRibbon(sid)}${tsLegend()}</div>`;
}
function tsView(v){S.ts.view=v;if(v==='day'&&tsWE(S.ts.date))S.ts.date=tsClamp(S.ts.date);render()}
function tsNav(dir){
 const v=S.ts.view,d=S.ts.date;
 if(v==='day')S.ts.date=tsClamp(tsNextWd(d,dir));
 else if(v==='week')S.ts.date=tsClamp(tsAdd(tsMon(d),7*dir));
 else{const x=tsD(d);x.setMonth(x.getMonth()+dir,1);S.ts.date=tsClamp(tsIso(x))}
 render();
}
function tsToday(){S.ts.date=TS_NOW.d;render()}
function tsPick(d,v){S.ts.date=d;S.ts.view=v;render()}

/* ---------- justification (student / parent) ---------- */
function tsOpenJust(sid,date){S.tm={kind:'just',sid,date,reason:'',file:'',err:''};render()}
function tsFile(el){S.tm.reason=document.getElementById('tm-reason').value;S.tm.file=el.files[0]?el.files[0].name:'';S.tm.err='';render()}
function tsSend(){
 const m=S.tm;m.reason=document.getElementById('tm-reason').value;
 if(m.reason===''){m.err=t('e_reason');render();return}
 if(!m.file){m.err=t('e_file');render();return}
 const s=sch();(s.abs[m.sid]=s.abs[m.sid]||{})[m.date]={kind:'abs',just:'pending',reason:+m.reason,file:m.file};
 save();S.tm=null;render();toast(t('sentJust'));
}
function tsCloseTm(){S.tm=null;render()}

/* ---------- administration: timetable editor ---------- */
function tsValid(L){
 for(let k=0;k<L.length;k++){
  if(!L[k].s||!L[k].e)return t('e_slotTime');
  if(tsMin(L[k].s)>=tsMin(L[k].e))return t('e_slotEnd')(k+1);
  if(k&&tsMin(L[k].s)<tsMin(L[k-1].e))return t('e_slotOver')(k+1);
 }
 return '';
}
function tsEdCls(){const s=sch();return s.classes.find(c=>c.id===S.ts.cls)||s.classes[0]||null}
function vTtEditor(){
 const s=sch(),cls=tsEdCls();
 if(!cls)return `<h1>${t('tt')}</h1><div class="empty">${t('noClassStudents')}</div>`;
 const g=tsGrid(s,cls.id),L=s.tt.slots;
 let h=`<div class="ts-gh corner"></div>`+L.map((x,k)=>{
  const dur=tsMin(x.e)-tsMin(x.s);
  const chips=(x.brk?TS_DUR_BRK:TS_DUR).map(d=>`<button type="button" class="ts-chip${d===dur?' on':''}" onclick="tsSetDur(${k},${d})" aria-pressed="${d===dur}">${tsDurL(d)}</button>`).join('');
  return `<div class="ts-gh ed${x.brk?' brk':''}" ondragover="tsDragOver(event,${k})" ondragleave="tsDragLeave(event)" ondrop="tsDrop(event,${k})" ondragend="tsDragEnd()">
  <div class="ts-grip" role="button" tabindex="0" draggable="true" title="${t('ed_drag')}" aria-label="${t('ed_drag')} ${k+1}" ondragstart="tsDragStart(event,${k})" onkeydown="tsGripKey(event,${k})"></div>
  <div class="ts-tin">${tsTimeCtl(k,'s',x.s)}<span>-</span>${tsTimeCtl(k,'e',x.e)}</div>
  <div class="ts-q" role="group" aria-label="${t('ed_dur')}">${chips}</div>
  <div class="ts-foot"><div class="ts-brk"><input type="checkbox" ${x.brk?'checked':''} onchange="tsBrk(${k},this.checked)" aria-label="${t('ed_break')} ${k+1}"><span>${t('ed_break')}</span></div>
  ${L.length>1?`<button class="ts-rm" onclick="tsRmSlot(${k})" title="${t('ed_remove')}" aria-label="${t('ed_remove')} ${k+1}">${ic('trash')}</button>`:''}</div>
  <button type="button" class="ts-ins" onclick="tsInsertAfter(${k})" title="${t('ed_insert')}" aria-label="${t('ed_insert')} ${k+1}">+</button></div>`}).join('');
 for(let i=0;i<5;i++){
  h+=`<div class="ts-dl"><b>${tsDowName(i,true)}</b></div>`;
  L.forEach((sl,k)=>{
   if(sl.brk){h+=`<div class="ts-gc lunch"></div>`;return}
   const c=g[i][k];
   h+=`<button class="ts-gc editc${c?'':' free'}" onclick="tsOpenCell(${i},${k})">${c?tsCellHTML(c):`<span>${t('ed_addLesson')}</span>`}</button>`;
  });
 }
 return `<div class="at-top"><button class="btn ghost sm" onclick="setAV('cl')">${ic(S.lang==='ar'?'right':'left')}${t('cl_nav')}</button></div>${crumbs([{t:s.name},{t:t('tt')}])}<h1>${t('tt')}</h1><p class="lead">${t('ed_hint')}</p>
 <div class="tile flush"><div class="tile-head"><div class="field" style="margin:0"><label for="ts-cls">${t('ed_class')}</label><select id="ts-cls" class="ctl" style="min-width:180px" onchange="S.ts.cls=this.value;render()">${s.classes.map(c=>`<option value="${c.id}" ${c.id===cls.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
  <div class="btn-row" style="margin:0">${btn(t('ed_add'),'tsAddSlot()',{icon:'add'})}${btn(t('ed_reset'),'tsResetTT()',{kind:'tert'})}</div></div>
  ${S.ts.err?`<div class="err" style="padding:0 var(--sp-05) var(--sp-04)">${esc(S.ts.err)}</div>`:''}
  <div class="ts-wrap" style="padding:0 var(--sp-05) var(--sp-05)"><div class="ts-grid" style="grid-template-columns:${tsCols(true)}">${h}</div></div></div>`;
}
function tsSlotTime(k,f,v){
 const s=sch(),next=JSON.parse(JSON.stringify(s.tt.slots));next[k][f]=v;
 const err=tsValid(next);
 if(err){S.ts.err=err;render();return}
 s.tt.slots=next;S.ts.err='';save();render();
}
/* quick durations: set a slot's length in one click; the following slots shift so the day stays chained */
const TS_DUR=[60,90,120], TS_DUR_BRK=[15,30,60];
const tsDurL=m=>m<60?m+'m':Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
const tsHM=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
/* custom time field: hour with up/down (+-1h), minutes with up/down (+-15 min). Typing stays possible. */
function tsTimeCtl(k,f,v){
 const h=v.slice(0,2),m=v.slice(3),lbl=(f==='s'?'':'→ ')+(k+1);
 const col=(p,val,max,step,unit)=>`<div class="ts-tf"><button type="button" class="ts-ar" tabindex="-1" onclick="tsStep(${k},'${f}',${step})" aria-label="+ ${unit}">&#9650;</button><input class="ts-n" inputmode="numeric" maxlength="2" value="${val}" aria-label="${lbl} ${p==='h'?'h':'min'}" onfocus="this.select()" onchange="tsTypeT(${k},'${f}','${p}',this.value)" onkeydown="tsNumKey(event,${k},'${f}',${step})"><button type="button" class="ts-ar" tabindex="-1" onclick="tsStep(${k},'${f}',${-step})" aria-label="- ${unit}">&#9660;</button></div>`;
 return `<div class="ts-tc" dir="ltr">${col('h',h,23,60,'1 h')}<b>:</b>${col('m',m,59,15,'15 min')}</div>`;
}
function tsNumKey(e,k,f,step){if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();tsStep(k,f,e.key==='ArrowUp'?step:-step)}}
function tsTypeT(k,f,p,v){
 const n=parseInt(v,10);if(isNaN(n)){render();return}
 const cur=sch().tt.slots[k][f],h=p==='h'?Math.min(23,Math.max(0,n)):+cur.slice(0,2),m=p==='m'?Math.min(59,Math.max(0,n)):+cur.slice(3);
 tsSlotTime(k,f,tsHM(h*60+m));
}
/* arrows: start moves only itself; end moves with the slots after it so the day stays chained */
function tsStep(k,f,d){
 const x=sch().tt.slots[k],n=Math.min(1439,Math.max(0,tsMin(x[f])+d));
 if(f==='s')tsSlotTime(k,'s',tsHM(n));else tsSetEnd(k,n);
}
function tsSetDur(k,d){tsSetEnd(k,tsMin(sch().tt.slots[k].s)+d)}
function tsSetEnd(k,endMin){
 const s=sch(),next=JSON.parse(JSON.stringify(s.tt.slots)),delta=endMin-tsMin(next[k].e);
 next[k].e=tsHM(endMin);
 for(let j=k+1;j<next.length;j++){const a=tsMin(next[j].s)+delta,b=tsMin(next[j].e)+delta;
  if(a<0||b>1439){S.ts.err=t('e_noRoom');render();return}
  next[j].s=tsHM(a);next[j].e=tsHM(b)}
 if(tsMin(next[k].e)>1439){S.ts.err=t('e_noRoom');render();return}
 const err=tsValid(next);if(err){S.ts.err=err;render();return}
 s.tt.slots=next;S.ts.err='';save();render();
}
/* drag to reorder: lessons move with their slot; durations and gaps are kept, the day start stays fixed */
let tsDrag=-1;
function tsMoveSlot(from,to){
 if(from===to||from<0)return;
 const s=sch(),L=s.tt.slots,dur=L.map(x=>tsMin(x.e)-tsMin(x.s)),gap=L.map((x,i)=>i<L.length-1?tsMin(L[i+1].s)-tsMin(x.e):0);
 const mv=a=>{const [x]=a.splice(from,1);a.splice(to,0,x)};
 const nl=JSON.parse(JSON.stringify(L));mv(nl);mv(dur);
 let cur=tsMin(L[0].s);
 for(let i=0;i<nl.length;i++){nl[i].s=tsHM(cur);cur+=dur[i];nl[i].e=tsHM(cur);cur+=gap[i]}
 if(cur-gap[nl.length-1]>1439){S.ts.err=t('e_noRoom');render();return}
 s.tt.slots=nl;Object.values(s.tt.grid).forEach(g=>g.forEach(r=>mv(r)));
 S.ts.err='';save();render();
}
function tsDragStart(e,k){
 tsDrag=k;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(k));
 const h=e.target.closest('.ts-gh');if(h){e.dataTransfer.setDragImage(h,20,20);setTimeout(()=>h.classList.add('dragging'),0)}
}
function tsDragOver(e,k){if(tsDrag<0)return;e.preventDefault();e.dataTransfer.dropEffect='move';e.currentTarget.classList.add(k<tsDrag?'dropb':k>tsDrag?'drope':'dropx')}
function tsDragLeave(e){e.currentTarget.classList.remove('dropb','drope','dropx')}
function tsDrop(e,k){e.preventDefault();const f=tsDrag;tsDrag=-1;tsMoveSlot(f,k)}
function tsDragEnd(){tsDrag=-1;document.querySelectorAll('.ts-gh.ed').forEach(x=>x.classList.remove('dragging','dropb','drope','dropx'))}
function tsGripKey(e,k){
 const dir={ArrowLeft:-1,ArrowRight:1}[e.key];if(!dir)return;
 e.preventDefault();const to=k+(S.lang==='ar'?-dir:dir);
 if(to<0||to>=sch().tt.slots.length)return;
 tsMoveSlot(k,to);setTimeout(()=>{const g=document.querySelectorAll('.ts-grip')[to];if(g)g.focus()},0);
}
/* insert a 1h slot right after slot k: uses the gap if there is one, otherwise pushes the later slots back */
function tsInsertAfter(k){
 const s=sch(),L=JSON.parse(JSON.stringify(s.tt.slots)),st=tsMin(L[k].e),nx=L[k+1],D=60;
 const gap=nx?tsMin(nx.s)-st:Infinity,delta=gap>=D?0:D-gap;
 for(let j=k+1;j<L.length;j++){const a=tsMin(L[j].s)+delta,b=tsMin(L[j].e)+delta;
  if(b>1439){S.ts.err=t('e_noRoom');render();return}
  L[j].s=tsHM(a);L[j].e=tsHM(b)}
 const dur=Math.min(D,nx?Math.max(gap,D):D);
 if(st+dur>1439){S.ts.err=t('e_noRoom');render();return}
 L.splice(k+1,0,{s:tsHM(st),e:tsHM(st+dur)});
 const err=tsValid(L);if(err){S.ts.err=err;render();return}
 s.tt.slots=L;Object.values(s.tt.grid).forEach(g=>g.forEach(r=>r.splice(k+1,0,null)));
 S.ts.err='';save();render();toast(t('slotAdded'));
}
function tsBrk(k,on){const s=sch();s.tt.slots[k].brk=on||undefined;if(on)Object.values(s.tt.grid).forEach(g=>g.forEach(r=>r[k]=null));S.ts.err='';save();render()}
function tsAddSlot(){
 const s=sch(),L=s.tt.slots,last=L[L.length-1],st=last?tsMin(last.e):8*60,en=Math.min(st+120,23*60+59);
 const f=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 if(st>=en){S.ts.err=t('e_noRoom');render();return}
 L.push({s:f(st),e:f(en)});Object.values(s.tt.grid).forEach(g=>g.forEach(r=>r.push(null)));S.ts.err='';save();render();toast(t('slotAdded'));
}
function tsRmSlot(k){const s=sch();s.tt.slots.splice(k,1);Object.values(s.tt.grid).forEach(g=>g.forEach(r=>r.splice(k,1)));S.ts.err='';save();render();toast(t('slotRemoved'))}
function tsResetTT(){const s=sch();s.tt={slots:JSON.parse(JSON.stringify(TS_SLOTS)),grid:{}};S.ts.err='';save();render();toast(t('ttReset'))}
function tsOpenCell(i,k){
 const s=sch(),cls=tsEdCls(),c=tsGrid(s,cls.id)[i][k]||{sub:'',teacher:'',room:''};
 S.tm={kind:'cell',i,k,cid:cls.id,sub:c.sub,tea:c.teacher,room:c.room,err:''};render();
}
function tsCellSub(v){
 const s=sch(),m=S.tm;m.room=document.getElementById('tm-room').value;m.sub=v;
 const ts=s.teachers.filter(x=>x.subject===v);
 const pick=ts.find(x=>x.classIds.includes(m.cid))||ts[0];
 m.tea=pick?pick.id:'';m.err='';render();
}
function tsSaveCell(){
 const s=sch(),m=S.tm;
 m.sub=document.getElementById('tm-sub').value;m.tea=document.getElementById('tm-tea').value;m.room=document.getElementById('tm-room').value.trim();
 if(!m.sub||!m.tea||!m.room){m.err=t('e_cell');render();return}
 for(const oc of s.classes){ if(oc.id===m.cid)continue;
  const c2=tsGrid(s,oc.id)[m.i][m.k];
  if(c2&&c2.teacher===m.tea){m.err=t('e_clash')(tname(m.tea),oc.name);render();return}}
 tsGrid(s,m.cid)[m.i][m.k]={sub:m.sub,teacher:m.tea,room:m.room};
 save();S.tm=null;render();toast(t('savedTT'));
}
function tsClearCell(){const m=S.tm;tsGrid(sch(),m.cid)[m.i][m.k]=null;save();S.tm=null;render();toast(t('slotCleared'))}

/* ---------- administration: justification inbox ---------- */
function tsDecide(sid,date,v){const e=sch().abs[sid][date];e.just=v;save();render();toast(t(v==='ok'?'jx_ok':'jx_rej'))}
function vJust(){
 const s=sch(),rows=[];
 s.students.forEach(st=>{const m=s.abs[st.id]||{};Object.keys(m).forEach(d=>{const e=m[d];if(e.kind==='abs'&&(e.just==='pending'||e.just==='ok'||e.just==='rej')&&e.file)rows.push({st,d,e})})});
 rows.sort((a,b)=>b.d.localeCompare(a.d));
 const pend=rows.filter(r=>r.e.just==='pending'),done=rows.filter(r=>r.e.just!=='pending');
 const head=`<thead><tr><th>${t('student')}</th><th>${t('f_class')}</th><th>${t('jx_date')}</th><th>${t('jx_reason')}</th><th>${t('jx_file')}</th><th class="action"></th></tr></thead>`;
 const row=(r,act)=>`<tr><td><b>${esc(r.st.name)}</b></td><td>${r.st.classId?tag(cname(r.st.classId)):'—'}</td><td class="num">${tsFmtDMY(r.d)}</td><td>${esc(t('reasons')[r.e.reason]||'')}</td><td class="sub ltr">${esc(r.e.file)}</td>
  <td class="action">${act?`${btn(t('jx_accept'),`tsDecide('${r.st.id}','${r.d}','ok')`,{sm:true})} ${btn(t('jx_refuse'),`tsDecide('${r.st.id}','${r.d}','rej')`,{kind:'tert',sm:true})}`:tag(r.e.just==='ok'?t('tg_ok'):t('tg_rej'),r.e.just==='ok'?'ok':'err')}</td></tr>`;
 return `${crumbs([{t:s.name},{t:t('just')}])}<h1>${t('jx_title')}</h1><p class="lead">${t('jx_sub')}</p>
 <div class="tile flush"><div class="tile-head"><h2>${t('jx_pending')} (${pend.length})</h2></div><div class="tbl-wrap"><table>${head}<tbody>${pend.length?pend.map(r=>row(r,true)).join(''):`<tr><td colspan="6" class="empty">${t('jx_none')}</td></tr>`}</tbody></table></div></div>
 <div class="tile flush"><div class="tile-head"><h2>${t('jx_done')}</h2></div><div class="tbl-wrap"><table>${head}<tbody>${done.length?done.map(r=>row(r,false)).join(''):`<tr><td colspan="6" class="empty">${t('jx_none2')}</td></tr>`}</tbody></table></div></div>`;
}

/* ---------- role views ---------- */
function vStudentRole(){
 return vFamily();
}
function tsAbsRows(sid){
 const E=sch().abs[sid]||{},ks=Object.keys(E).filter(k=>E[k].kind==='abs'&&k<=TS_NOW.d).sort().reverse();
 if(!ks.length)return `<tr><td>${t('pa_noAbs')}</td></tr>`;
 return ks.map(k=>{const j=E[k].just;return `<tr><td class="num">${tsFmtDMY(k)}</td><td>${tag(j==='ok'?t('tg_ok'):j==='pending'?t('tg_pending'):j==='rej'?t('tg_rej'):t('tg_todo'),j==='ok'?'ok':j==='pending'?'warn':'err')}</td></tr>`}).join('');
}

/* ---------- modals (justify + cell editor) ---------- */
function vTsModal(){
 const m=S.tm;if(!m)return '';const s=sch();
 const shell=(title,body,foot)=>`<div class="overlay"><div class="modal" id="tmodal" role="dialog" aria-modal="true" aria-labelledby="tmt"><div class="m-head"><h2 id="tmt">${title}</h2>${iconBtn('close',t('cancel'),'tsCloseTm()')}</div><div class="m-body">${body}${m.err?`<div class="err" style="margin-top:0">${esc(m.err)}</div>`:''}</div><div class="m-foot">${foot}</div></div></div>`;
 if(m.kind==='just')return shell(t('tm_just')(tsLong(m.date)),
  `<div class="field"><label for="tm-reason">${t('f_reason')}</label><select id="tm-reason" class="ctl" onchange="S.tm.reason=this.value"><option value="">${t('choose')}</option>${t('reasons').map((r,i)=>`<option value="${i}" ${String(m.reason)===String(i)?'selected':''}>${esc(r)}</option>`).join('')}</select></div>
   <div class="field"><label for="tm-file">${t('f_file')}</label><input id="tm-file" class="ctl" style="height:auto;padding:var(--sp-04) var(--sp-05)" type="file" accept="image/*,application/pdf" onchange="tsFile(this)"><div class="hint">${m.file?`<b>${esc(m.file)}</b> · ${t('fileReady')}`:t('noFile')}</div></div>`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('cancel')}</button><button class="btn" onclick="tsSend()">${t('sendAdmin')}</button>`);
 if(m.kind==='mark')return clMarkSheet(shell);
 if(m.kind==='fin')return atFinSheet(shell);
 if(m.kind==='qr')return atQrSheet();
 if(m.kind==='fl')return fmLessonSheet(shell);
 if(m.kind==='fc')return fmComposeSheet(shell);
 if(m.kind==='hwnew')return fmHwSheet(shell);
 const subs=SUBJECTS,teas=s.teachers.filter(x=>!m.sub||x.subject===m.sub);
 return shell(`${tsDowName(m.i,true)}, ${tsLbl(m.k)}`,
  `<div class="field"><label for="tm-sub">${t('f_subject')}</label><select id="tm-sub" class="ctl" onchange="tsCellSub(this.value)"><option value="">—</option>${subs.map(x=>`<option value="${x.k}" ${m.sub===x.k?'selected':''}>${esc(x[S.lang])}</option>`).join('')}</select></div>
   <div class="field"><label for="tm-tea">${t('f_teacherL')}</label><select id="tm-tea" class="ctl" onchange="S.tm.tea=this.value"><option value="">—</option>${teas.map(x=>`<option value="${x.id}" ${m.tea===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
   <div class="field"><label for="tm-room">${t('f_room')}</label><input id="tm-room" class="ctl" dir="ltr" value="${esc(m.room)}" placeholder="B12" autocomplete="off"></div>`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('cancel')}</button><button class="btn sec" onclick="tsClearCell()">${t('cl_slot')}</button><button class="btn" onclick="tsSaveCell()">${t('save')}</button>`);
}
function tsFocus(aid){
 const m=document.getElementById('tmodal');if(!m)return;
 const el=aid&&document.getElementById(aid);
 if(el&&m.contains(el))el.focus();else{const f=m.querySelector('select,input');if(f)f.focus()}
}
