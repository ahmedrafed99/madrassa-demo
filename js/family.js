/* =====================================================================
   FAMILY + SCHOOL LIFE: the parent / student shell, parent-teacher messages, homework.
   Everything starts from the timetable: tap a lesson to see its homework and write to the teacher.
   Data per school:
     s.hw      = [{id, classId, sub, teacher, type:'hw'|'sup', title, desc, given, due, max?, marks?:{studentId:n}}]
                 'hw' = homework to hand in (counted in the week of its due date), 'sup' = supervised assignment in class (counted in the week it takes place)
     s.hwCfg   = {maxHw, maxSup}      maximum per class and per week, set by the admin
     s.hwBlocked = [{tid,cid,type,due,at}]   attempts refused because of the limit (the admin sees the count per teacher)
     s.msgs    = [{id, sid, tid, topic, ctx, status:'open'|'res', un:{pa,te}, items:[{by:'pa'|'te', at:'YYYY-MM-DD HH:MM', txt}]}]
                 one thread = one parent, one teacher, one child, one subject. The admin can read every thread but not write.
   S.child = the child shown to a parent with several children.
   ===================================================================== */
const FMI18N={
 fr:{ fm_hw:"Devoirs", fm_msg:"Messages", fm_kid:"Enfant",
  fm_new:"Nouveau message", fm_to:"Enseignant", fm_topic:"Sujet", fm_text:"Votre message", fm_send:"Envoyer", fm_reply:"Envoyer la réponse", fm_replyPh:"Écrire une réponse…", fm_sent:"Message envoyé", fm_sentR:"Réponse envoyée",
  fm_tp_grade:"Une note à clarifier", fm_tp_att:"Absence ou retard erroné", fm_tp_hw:"Un devoir", fm_tp_course:"Une question sur un cours", fm_tp_other:"Autre sujet",
  fm_st_wait:"En attente de réponse", fm_st_ans:"Répondu", fm_st_res:"Résolue", fm_resolve:"Marquer comme résolue", fm_reopen:"Rouvrir", fm_resolved:"Conversation résolue.",
  fm_toAnswer:"À répondre", fm_noAns:d=>`Sans réponse depuis ${d} j`, fm_noThreads:"Aucun message pour le moment.",
  fm_adminNote:"L'administration peut consulter les échanges entre parents et enseignants.", fm_adRO:"Lecture seule. L'administration voit cet échange mais n'y répond pas.",
  fm_you:"Vous", fm_back:"Retour", fm_writeT:"Écrire à l'enseignant", fm_writeLesson:"Écrire à l'enseignant sur ce cours",
  fm_att:"Présence", fm_unmarked:"Pas encore enregistrée", fm_upcoming:"Cours à venir", fm_teacherL:"Enseignant", fm_due:"À rendre", fm_hwDue:n=>n>1?`${n} devoirs`:"Devoir", fm_givenDay:"Donné ce jour", fm_dueDay:"À rendre ce jour", fm_noHwDay:"Aucun devoir lié à ce cours.", fm_close:"Fermer",
  fm_e_txt:"Écrivez un message.", fm_e_to:"Choisissez un enseignant.",
  fm_ad_all:"Tous les enseignants", fm_ad_stAll:"Tous les états", fm_search:"Rechercher un élève, un parent…", fm_stTotal:"Conversations", fm_stOpen:"En cours", fm_stWait:"Sans réponse", fm_stLate:"Sans réponse depuis plus d'un jour",
  fm_waNote:"Notification de l'école (WhatsApp, simulé)", fm_subTe:"Messages des parents de vos classes. Répondez ici, l'administration peut les relire.", fm_subAd:"Toutes les conversations entre parents et enseignants. Vous les lisez, vous ne répondez pas.",
  fm_h_title:"Devoirs", fm_h_subTe:"Tout ce que la classe reçoit, toutes matières confondues. Regardez la charge de la semaine avant d'ajouter un devoir.", fm_h_subAd:"Charge de travail des classes et limites fixées par l'école.", fm_h_subFam:"Tout ce qui est à rendre, par date.",
  fm_hwT:"Devoir maison", fm_supT:"Contrôle surveillé", fm_sup:"Surveillé", fm_hwP:"devoirs maison", fm_supP:"contrôles surveillés",
  fm_weekOf:d=>`Semaine du ${d}`, fm_noWeek:d=>`Aucun devoir pour la semaine du ${d}`, fm_newN:n=>n>1?`${n} nouveaux messages`:"1 nouveau message", fm_thisWeek:"Cette semaine", fm_nextWeek:"Semaine prochaine", fm_past:"Récents",
  fm_full:"Limite atteinte", fm_over:"Limite dépassée",
  fm_rules:"Limites fixées par l'école", fm_rulesSub:"Par classe et par semaine, comptées à la date de remise. Au-delà, l'enseignant ne peut plus ajouter de travail.", fm_maxHw:"Devoirs maison maximum", fm_maxSup:"Contrôles surveillés maximum", fm_perWk:"par classe et par semaine", fm_cfgSaved:"Limites enregistrées",
  fm_load:"Charge par classe", fm_loadSub:"Devoirs maison / contrôles surveillés, semaine par semaine. Touchez une case pour voir le détail.", fm_byTeacher:"Par enseignant", fm_blocked:"Refus (limite)", fm_given2:"Devoirs", fm_sups:"Surveillés", fm_lastGiven:"Dernier ajout", fm_noneYet:"Aucun",
  fm_addHw:"Nouveau devoir", fm_none:"Rien de prévu cette semaine.", fm_mine:"Le vôtre", fm_dueOn:d=>`Pour le ${d}`, fm_del:"Supprimer", fm_delToast:"Travail supprimé", fm_added:"Travail ajouté. La classe et les parents le voient.", fm_given:d=>`Donné le ${d}`, fm_pickClass:"Classe",
  fm_f_title:"Titre", fm_f_desc:"Consigne (facultatif)", fm_f_due:"Date de remise", fm_f_date:"Date du contrôle", fm_f_type:"Type", fm_titlePh:"Exercices 4 à 8, page 52",
  fm_e_title:"Donnez un titre.", fm_e_date:"Choisissez une date.", fm_e_past:"La date doit être dans le futur.", fm_e_noday:"Pas de cours ce jour-là. Choisissez un jour d'école.",
  fm_e_limit:(typ,n,max,cn,wk)=>`Limite atteinte : ${n} ${typ} déjà prévus pour ${cn} la semaine du ${wk} (maximum ${max}, fixé par l'administration). Choisissez une autre semaine.`,
  fm_wkLoad:(a,am,b,bm)=>`Cette semaine-là : ${a}/${am} devoirs maison, ${b}/${bm} contrôles surveillés.`, fm_alreadyPlanned:"Déjà prévu :",
  fm_mark:"Note", fm_markFuture:d=>`Note déjà donnée, mais la remise est prévue le ${d}`, fm_clarify:"Demander une clarification", fm_askHw:"Question sur ce devoir",
  fm_count:(h,s)=>`${h} devoir${h>1?"s":""} maison, ${s} contrôle${s>1?"s":""} surveillé${s>1?"s":""}`, fm_noFamHw:"Aucun devoir pour le moment.",
  fm_tapHint:"Touchez un de vos cours à venir : ce cours devient la date de remise et donne la matière. Les cours des autres matières montrent seulement s'il y a un devoir ou un contrôle.",
  fm_plus:"Ajouter", fm_cellFull:"Semaine pleine", fm_hwBadge:"Devoir", fm_supBadge:"Contrôle", fm_unslotted:"Sans cours associé", fm_dueLesson:"À rendre à ce cours", fm_supHere:"Contrôle pendant ce cours", fm_dayDue:"À rendre ce jour", fm_dayGiven:"Donné ce jour",
  fm_dragTip:"Glisser sur un autre de vos cours pour changer la date de remise. Maintenez sur un bord du tableau pour changer de semaine.", fm_moved:d=>`Remise déplacée au ${d}`,
  fm_f_lesson:"Cours", fm_editHw:"Modifier le devoir", fm_edited:"Devoir modifié",
  fm_hwShort:"devoirs", fm_supShort:"contrôles surveillés",
  fm_dueAt:"Remise", fm_typeFull:"limite atteinte", fm_e_lesson:"Ce cours n'est plus disponible.", fm_none2:"Rien pour ce jour." },
 ar:{ fm_hw:"الواجبات", fm_msg:"الرسائل", fm_kid:"الابن",
  fm_new:"رسالة جديدة", fm_to:"الأستاذ", fm_topic:"الموضوع", fm_text:"رسالتك", fm_send:"إرسال", fm_reply:"إرسال الرد", fm_replyPh:"اكتب ردا…", fm_sent:"تم إرسال الرسالة", fm_sentR:"تم إرسال الرد",
  fm_tp_grade:"نقطة تحتاج توضيحا", fm_tp_att:"غياب أو تأخر غير صحيح", fm_tp_hw:"واجب", fm_tp_course:"سؤال حول درس", fm_tp_other:"موضوع آخر",
  fm_st_wait:"في انتظار الرد", fm_st_ans:"تم الرد", fm_st_res:"تمت التسوية", fm_resolve:"وضع علامة تمت التسوية", fm_reopen:"إعادة الفتح", fm_resolved:"تمت تسوية المحادثة.",
  fm_toAnswer:"للرد", fm_noAns:d=>`بدون رد منذ ${d} يوم`, fm_noThreads:"لا توجد رسائل حاليا.",
  fm_adminNote:"يمكن للإدارة الاطلاع على المراسلات بين الأولياء والأساتذة.", fm_adRO:"للقراءة فقط. تطلع الإدارة على هذه المحادثة دون أن ترد عليها.",
  fm_you:"أنت", fm_back:"رجوع", fm_writeT:"مراسلة الأستاذ", fm_writeLesson:"مراسلة الأستاذ حول هذه الحصة",
  fm_att:"الحضور", fm_unmarked:"لم يُسجل بعد", fm_upcoming:"حصة قادمة", fm_teacherL:"الأستاذ", fm_due:"للتسليم", fm_hwDue:n=>n>1?`${n} واجبات`:"واجب", fm_givenDay:"أُعطي في هذا اليوم", fm_dueDay:"يُسلَّم في هذا اليوم", fm_noHwDay:"لا يوجد واجب مرتبط بهذه الحصة.", fm_close:"إغلاق",
  fm_e_txt:"اكتب رسالة.", fm_e_to:"اختر أستاذا.",
  fm_ad_all:"كل الأساتذة", fm_ad_stAll:"كل الحالات", fm_search:"ابحث عن تلميذ أو ولي…", fm_stTotal:"المحادثات", fm_stOpen:"جارية", fm_stWait:"بدون رد", fm_stLate:"بدون رد منذ أكثر من يوم",
  fm_waNote:"إشعار من المؤسسة (واتساب، محاكاة)", fm_subTe:"رسائل أولياء تلاميذ أقسامك. أجب هنا، ويمكن للإدارة الاطلاع عليها.", fm_subAd:"كل المحادثات بين الأولياء والأساتذة. تقرؤها ولا ترد عليها.",
  fm_h_title:"الواجبات", fm_h_subTe:"كل ما يتلقاه القسم في جميع المواد. انظر إلى حمولة الأسبوع قبل إضافة واجب.", fm_h_subAd:"حمولة العمل في الأقسام والحدود التي تحددها المؤسسة.", fm_h_subFam:"كل ما يجب تسليمه، حسب التاريخ.",
  fm_hwT:"واجب منزلي", fm_supT:"فرض محروس", fm_sup:"محروس", fm_hwP:"واجبات منزلية", fm_supP:"فروض محروسة",
  fm_weekOf:d=>`أسبوع ${d}`, fm_noWeek:d=>`لا توجد واجبات في أسبوع ${d}`, fm_newN:n=>n>1?`${n} رسائل جديدة`:"رسالة جديدة", fm_thisWeek:"هذا الأسبوع", fm_nextWeek:"الأسبوع المقبل", fm_past:"الأخيرة",
  fm_full:"تم بلوغ الحد", fm_over:"تم تجاوز الحد",
  fm_rules:"الحدود التي تحددها المؤسسة", fm_rulesSub:"لكل قسم وفي كل أسبوع، حسب تاريخ التسليم. بعد ذلك لا يستطيع الأستاذ إضافة عمل.", fm_maxHw:"أقصى عدد للواجبات المنزلية", fm_maxSup:"أقصى عدد للفروض المحروسة", fm_perWk:"لكل قسم وفي الأسبوع", fm_cfgSaved:"تم حفظ الحدود",
  fm_load:"الحمولة حسب القسم", fm_loadSub:"الواجبات المنزلية / الفروض المحروسة أسبوعا بأسبوع. المس خانة لعرض التفاصيل.", fm_byTeacher:"حسب الأستاذ", fm_blocked:"مرفوض (الحد)", fm_given2:"الواجبات", fm_sups:"المحروسة", fm_lastGiven:"آخر إضافة", fm_noneYet:"لا شيء",
  fm_addHw:"واجب جديد", fm_none:"لا شيء مبرمج هذا الأسبوع.", fm_mine:"خاص بك", fm_dueOn:d=>`ليوم ${d}`, fm_del:"حذف", fm_delToast:"تم حذف العمل", fm_added:"تمت إضافة العمل. يراه القسم والأولياء.", fm_given:d=>`أُعطي يوم ${d}`, fm_pickClass:"القسم",
  fm_f_title:"العنوان", fm_f_desc:"التعليمات (اختياري)", fm_f_due:"تاريخ التسليم", fm_f_date:"تاريخ الفرض", fm_f_type:"النوع", fm_titlePh:"التمارين 4 إلى 8، الصفحة 52",
  fm_e_title:"أدخل عنوانا.", fm_e_date:"اختر تاريخا.", fm_e_past:"يجب أن يكون التاريخ في المستقبل.", fm_e_noday:"لا دراسة في هذا اليوم. اختر يوم دراسة.",
  fm_e_limit:(typ,n,max,cn,wk)=>`تم بلوغ الحد: ${n} ${typ} مبرمجة للقسم ${cn} في أسبوع ${wk} (الحد الأقصى ${max}، حددته الإدارة). اختر أسبوعا آخر.`,
  fm_wkLoad:(a,am,b,bm)=>`في ذلك الأسبوع: ${a}/${am} واجبات منزلية، ${b}/${bm} فروض محروسة.`, fm_alreadyPlanned:"مبرمج من قبل:",
  fm_mark:"النقطة", fm_markFuture:d=>`تم إعطاء النقطة، لكن التسليم مبرمج يوم ${d}`, fm_clarify:"طلب توضيح", fm_askHw:"سؤال حول هذا الواجب",
  fm_count:(h,s)=>`${h} واجبات منزلية، ${s} فروض محروسة`, fm_noFamHw:"لا توجد واجبات حاليا.",
  fm_tapHint:"المس إحدى حصصك القادمة: تصبح هذه الحصة تاريخ التسليم وتحدد المادة. حصص المواد الأخرى تبين فقط وجود واجب أو فرض.",
  fm_plus:"إضافة", fm_cellFull:"أسبوع ممتلئ", fm_hwBadge:"واجب", fm_supBadge:"فرض", fm_unslotted:"بدون حصة مرتبطة", fm_dueLesson:"يُسلَّم في هذه الحصة", fm_supHere:"فرض خلال هذه الحصة", fm_dayDue:"يُسلَّم في هذا اليوم", fm_dayGiven:"أُعطي في هذا اليوم",
  fm_dragTip:"اسحب إلى حصة أخرى من حصصك لتغيير تاريخ التسليم. أبقِ الوسم عند حافة الجدول لتغيير الأسبوع.", fm_moved:d=>`تم نقل التسليم إلى ${d}`,
  fm_f_lesson:"الحصة", fm_editHw:"تعديل الواجب", fm_edited:"تم تعديل الواجب",
  fm_hwShort:"واجبات", fm_supShort:"فروض محروسة",
  fm_dueAt:"التسليم", fm_typeFull:"تم بلوغ الحد", fm_e_lesson:"هذه الحصة لم تعد متاحة.", fm_none2:"لا شيء لهذا اليوم." }
};

/* ---------- helpers ---------- */
const fmId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const fmMeOf=s=>s.teachers.find(x=>x.subject==='math'&&s.classes[0]&&x.classIds.includes(s.classes[0].id))||s.teachers[0]||null;
const fmNow=()=>TS_NOW.d+' '+String(TS_NOW.h).padStart(2,'0')+':'+String(TS_NOW.m).padStart(2,'0');
const fmWhen=at=>{const d=at.slice(0,10),h=tsT(at.slice(11));return d===TS_NOW.d?h:tsDayL(d)+' '+h};
const fmFirst=n=>String(n).split(' ')[0];
const fmSubFr=k=>(SUBJECTS.find(x=>x.k===k)||{}).fr||k;

/* a homework is due at one lesson (date + slot). Find the teacher's lesson with this class in the week of `due`, closest to the wanted weekday; never move a future date into the past */
function fmFit(s,c,te,due){
 const mon=tsMon(due),g=tsGrid(s,c.id),want=tsDow(due);
 const days=[0,1,2,3,4].map(i=>tsAdd(mon,i)).filter(d=>!TS_HOL[d]&&(due<TS_NOW.d||d>=TS_NOW.d)).sort((a,b)=>Math.abs(tsDow(a)-want)-Math.abs(tsDow(b)-want));
 for(const d of days){const k=s.tt.slots.findIndex((sl,i)=>!sl.brk&&g[tsDow(d)][i]&&g[tsDow(d)][i].teacher===te.id);if(k>=0)return {due:d,slot:k}}
 return {due,slot:-1};
}
/* has this lesson not started yet? (only such lessons can receive a due date) */
function fmFuture(date,k){return date>TS_NOW.d||(date===TS_NOW.d&&tsMin(sch().tt.slots[k].s)>TS_NOW.h*60+TS_NOW.m)}

/* seed: runs once per school, on top of the timetable data */
function fmEnsure(){
 DB.schools.forEach(s=>{
  if(!s.hwCfg)s.hwCfg={maxHw:4,maxSup:2};
  if(!s.hwBlocked)s.hwBlocked=[];
  const ch=s.students.find(x=>x.tpl==='y');
  /* demo parent with two children: the demo child + one pupil of the second class */
  if(ch&&s.classes[1]&&!s.students.some(x=>x.sib)){
   const sb=s.students.find(x=>x.classId===s.classes[1].id&&x.tpl!=='y');
   if(sb){const ln=ch.name.split(' ').slice(1).join(' ');sb.name=fmFirst(sb.name)+' '+ln;sb.parent=ch.parent;sb.phone=ch.phone;sb.sib=true}
  }
  if(!s.hw){
   s.hw=[];
   const TT={math:"Série d'exercices",fra:'Rédaction',pc:'Compte rendu de TP',eng:'Reading comprehension',ara:'Exercices de grammaire',svt:'Fiche de révision',hg:'Exposé',info:'Exercices'};
   const add=(c,tl,i,type,due0,title,x)=>{
    const te=tl[i%tl.length];if(!te)return;
    const f=fmFit(s,c,te,due0),due=f.due,g=tsAdd(due,-4);
    s.hw.push({id:fmId('h'),classId:c.id,sub:te.subject,teacher:te.id,type,title:title||(type==='sup'?'Devoir surveillé':(TT[te.subject]||'Travail à la maison')),desc:'',given:type==='sup'?tsAdd(due,-7):(g>'2026-11-10'?'2026-11-10':g),due,slot:f.slot,...(x||{})});
   };
   const me=fmMeOf(s),c0=s.classes[0],c1=s.classes[1];
   if(c0&&me){
    const tl=[me,...s.teachers.filter(x=>x.id!==me.id&&x.classIds.includes(c0.id))];
    add(c0,tl,1,'hw','2026-11-05','Rédaction',{max:20,marks:ch?{[ch.id]:13}:{}});
    add(c0,tl,0,'hw','2026-11-12',"Exercices 4 à 8, page 52");
    add(c0,tl,2,'sup','2026-11-13','Contrôle surveillé, chapitre 3');
    add(c0,tl,1,'hw','2026-11-16');
    add(c0,tl,2,'hw','2026-11-17');
    add(c0,tl,1,'sup','2026-11-17','Contrôle surveillé, grammaire');
    add(c0,tl,0,'hw','2026-11-19',"Série d'exercices n°6",{max:10,marks:ch?{[ch.id]:0}:{}});   /* graded before its due date: the case a parent should ask about */
    add(c0,tl,3,'hw','2026-11-20');
    add(c0,tl,3,'sup','2026-11-20','Contrôle surveillé, unité 2');
    add(c0,tl,2,'hw','2026-11-24');
    add(c0,tl,0,'sup','2026-11-26','Contrôle surveillé, équations');
   }
   if(c1){
    const tl=s.teachers.filter(x=>x.classIds.includes(c1.id));
    add(c1,tl,0,'hw','2026-11-13');
    add(c1,tl,1,'hw','2026-11-19');
    add(c1,tl,2,'sup','2026-11-20','Contrôle surveillé');
   }
  }
  /* homework saved before lessons were linked: attach it to a lesson of its teacher in the same week */
  s.hw.forEach(h=>{if(h.slot===undefined){
   const te=s.teachers.find(x=>x.id===h.teacher),c=s.classes.find(x=>x.id===h.classId);
   if(te&&c){const f=fmFit(s,c,te,h.due);h.due=f.due;h.slot=f.slot}else h.slot=-1;
  }});
  if(!s.msgs){
   s.msgs=[];
   if(ch&&s.hw.length){
    const fn=fmFirst(ch.name),h0=s.hw.find(x=>x.marks&&x.marks[ch.id]===0);
    if(h0)s.msgs.push({id:fmId('m'),sid:ch.id,tid:h0.teacher,topic:'grade',ctx:{k:'hw',hid:h0.id},status:'open',un:{pa:0,te:1},items:[
     {by:'pa',at:'2026-11-10 18:20',txt:`Bonjour, ${fn} a eu 0/10 au devoir « ${h0.title} », alors que la remise est prévue le ${new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long'}).format(tsD(h0.due))}. Pouvez-vous m'expliquer cette note ?`}]});
    const o=s.teachers.find(x=>x.id!==(h0&&h0.teacher)&&x.classIds.includes(s.classes[0].id));
    if(o)s.msgs.push({id:fmId('m'),sid:ch.id,tid:o.id,topic:'att',ctx:{k:'lesson',date:'2026-11-04',sub:o.subject},status:'res',un:{pa:0,te:0},items:[
     {by:'pa',at:'2026-11-04 19:05',txt:`Bonjour, ${fn} est noté absent le 4 novembre en ${fmSubFr(o.subject)}, mais il était bien en cours. Pouvez-vous vérifier ?`},
     {by:'te',at:'2026-11-05 08:30',txt:`Bonjour, vous avez raison, c'était une erreur de saisie pendant l'appel. J'ai corrigé la présence.`},
     {by:'pa',at:'2026-11-05 08:41',txt:'Merci beaucoup.'}]});
   }
  }
 });
}

/* ---------- who is looking ---------- */
/* children of the logged-in family. A student has one; a parent has all the pupils sharing the demo parent (name + phone). */
function famKids(){
 const s=sch(),c0=s.students.find(x=>x.tpl==='y');if(!c0)return [];
 if(S.role!=='pa')return [c0];
 return s.students.filter(x=>x.id===c0.id||(x.sib&&x.parent===c0.parent&&x.phone===c0.phone));
}
function fmCan(m){
 if(S.role==='ad')return true;
 if(S.role==='te'){const me=tsMe();return !!me&&m.tid===me.id}
 if(S.role==='pa')return famKids().some(k=>k.id===m.sid);
 return false;
}
const fmLast=m=>m.items[m.items.length-1];
function fmThreads(){return (sch().msgs||[]).filter(fmCan).sort((a,b)=>fmLast(b).at.localeCompare(fmLast(a).at))}
/* parent: the badge counts the selected child only (the Messages list shows that child), each child's count is in the child dropdown */
const fmUnreadKid=sid=>(sch().msgs||[]).filter(m=>m.sid===sid&&m.un.pa>0).length;
function fmUnread(){
 const r=S.role==='pa'?'pa':S.role==='te'?'te':'';if(!r)return 0;
 if(r==='pa'){const ch=tsChild();return ch?fmUnreadKid(ch.id):0}
 return (sch().msgs||[]).filter(m=>fmCan(m)&&m.un[r]>0).length;
}
const fmState=m=>m.status==='res'?'res':fmLast(m).by==='pa'?'wait':'ans';
const fmDays=m=>Math.max(0,Math.round((tsD(TS_NOW.d)-tsD(fmLast(m).at.slice(0,10)))/86400000));
const fmBdg=n=>n?`<i class="bdg">${n}</i>`:'';

/* ---------- navigation ---------- */
function fmTab(k){
 S.hl='';
 if(k==='msg')S.mg={...S.mg,open:''};
 go({mv:k,at:null,view:'list',cl:{cid:S.cl.cid,sid:''}});
}
/* page header on web: the title (= the active tab) on the left, the tabs on the right. On a phone the tabs are the bottom bar, so pgTitle() shows the title above the content instead. */
function pgHead(items,k){
 const lab=(items.find(i=>i[0]===k)||items[0])[1];
 return `<div class="pg-head"><h1>${esc(lab)}</h1><div class="ts-top"><div class="ts-seg" role="group">${items.map(([v,l,b])=>`<button onclick="fmTab('${v}')" aria-pressed="${k===v}">${esc(l)}${fmBdg(b)}</button>`).join('')}</div></div></div>`;
}
const pgTitle=l=>(EMBED||S.role==='ad')?`<h1 style="margin-bottom:var(--sp-05)">${esc(l)}</h1>`:'';
function famSeg(){
 const k=['hw','msg','abs'].includes(S.mv)&&(S.mv!=='msg'||S.role==='pa')?S.mv:'tt';
 return pgHead([['tt',t('tt'),0],['hw',t('fm_hw'),0],...(S.role==='pa'?[['msg',t('fm_msg'),fmUnread()]]:[]),['abs',t('absences'),0]],k);
}
function famBar(ch){
 const kids=famKids();
 return `<div class="cl-bar fm-bar"><div class="field cl-pick"><label for="fm-kid">${t('fm_kid')}</label><select id="fm-kid" class="ctl" ${kids.length>1?'':'disabled'} onchange="go({child:this.value,mg:{...S.mg,open:''}})">${kids.map(x=>{const n=fmUnreadKid(x.id);return `<option value="${x.id}" ${x.id===ch.id?'selected':''}>${esc(x.name)}${x.classId?' · '+esc(cname(x.classId)):''}${n?' · '+t('fm_newN')(n):''}</option>`}).join('')}</select></div></div>`;
}
/* the parent / student screen: timetable first, then homework, messages (parent only), absences */
function vFamily(){
 const s=sch(),ch=tsChild();
 if(!ch)return `${crumbs([{t:s.name}])}<h1>${t('tt_my')}</h1><div class="empty">${t('noChild')}</div>`;
 const pa=S.role==='pa';
 let k=['hw','msg','abs'].includes(S.mv)?S.mv:'tt';if(k==='msg'&&!pa)k='tt';
 const head=(EMBED?'':famSeg())+(pa?famBar(ch):'');
 let body='';
 if(k==='hw')body=`${pgTitle(t('fm_h_title'))}${pa?'':`<p class="lead">${esc(ch.name)}</p>`}${vHwFamily(ch)}`;
 else if(k==='msg')body=vMsgParent(ch);
 else if(k==='abs')body=`${pgTitle(t('absences'))}${pa?'':`<p class="lead">${esc(ch.name)}</p>`}${tsAbsCards(ch.id)}`;
 else body=`<h1 class="sr">${t('tt_my')}</h1>${pa?'':`${EMBED?'':crumbs([{t:s.name},{t:cname(ch.classId)}])}<p class="lead">${esc(ch.name)}</p>`}${tsStrip(ch.id)}${S.ts.view==='day'?fmDayBlock(ch):''}`;
 return head+body;
}
/* day view: what is due that day, and what was given that day */
function fmDayBlock(ch){
 const d=S.ts.date,L=sch().hw.filter(h=>h.classId===ch.classId),due=L.filter(h=>h.due===d),giv=L.filter(h=>h.given===d&&h.due!==d);
 if(!due.length&&!giv.length)return '';
 const sec=(k,A)=>A.length?`<h3 style="margin:var(--sp-05) 0 var(--sp-03)">${t(k)}</h3>${A.map(h=>fmFamCard(h,ch)).join('')}`:'';
 return `<div class="fm-day">${sec('fm_dayDue',due)}${sec('fm_dayGiven',giv)}</div>`;
}

/* ---------- homework: counting ---------- */
function fmWeekItems(s,cid,mon){const e=tsAdd(mon,6);return s.hw.filter(h=>h.classId===cid&&h.due>=mon&&h.due<=e).sort((a,b)=>a.due.localeCompare(b.due)||a.sub.localeCompare(b.sub))}
function fmCnt(s,cid,mon){const L=fmWeekItems(s,cid,mon);return {hw:L.filter(h=>h.type==='hw').length,sup:L.filter(h=>h.type==='sup').length,L}}
/* what is due on a day for a student's class (used by the timetable) */
function fmDueOn(sid,date){
 const s=sch(),st=s.students.find(x=>x.id===sid),o={hw:[],sup:[]};
 if(!st||!st.classId||!s.hw)return o;
 s.hw.forEach(h=>{if(h.classId===st.classId&&h.due===date)o[h.type].push(h)});
 return o;
}
/* type tag; with click=true it is a link to the item in the Devoirs tab */
const fmTypeTag=(h,click)=>{const a=click?` role="link" tabindex="0" onclick="event.stopPropagation();fmShowHw('${h.id}')"`:'';return h.type==='sup'?`<span class="tag sup"${a}>${t('fm_sup')}</span>`:`<span class="tag"${a}>${t('fm_hwT')}</span>`};
/* the teal Devoir / purple Contrôle tags on a timetable lesson. Same everywhere (parent, student, teacher, admin).
   A teacher sees a colleague's tag greyed and not clickable (the detail is not his to see). */
function fmTagsFor(cid,date,k,cell,drag){
 const s=sch();if(!cell||!s.hw)return '';
 const L=s.hw.filter(h=>h.classId===cid&&h.due===date&&(h.slot===k||(h.slot<0&&h.sub===cell.sub)));if(!L.length)return '';
 const me=tsMe(),mine=S.role!=='te'||(me&&cell.teacher===me.id);
 /* in the teacher's Devoirs grid his own upcoming tags can be dragged onto another of his lessons to move the due date */
 const mv=drag&&S.role==='te'&&mine&&fmFuture(date,k);
 return `<span class="fm-tg">${L.map(h=>`<span class="cl-m ${h.type==='sup'?'sup':'hw'}${mine?'':' dim'}${mv?' drg':''}"${mine?` role="link" tabindex="0" onclick="event.stopPropagation();fmShowHw('${h.id}')"`:''}${mv?` draggable="true" title="${esc(t('fm_dragTip'))}" ondragstart="fmDragStart(event,'${h.id}')" ondragend="fmDragEnd()"`:''}>${t(h.type==='sup'?'fm_supBadge':'fm_hwBadge')}</span>`).join('')}</span>`;
}
/* ---- move a due date by dragging its tag onto another lesson ---- */
let fmDragId='';
function fmDragStart(e,id){fmDragId=id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);setTimeout(()=>document.body.classList.add('fm-dragging'),0)}
/* hold a dragged tag over the previous / next week arrow: the grid changes week after a short pause, so a due date can move to another week */
let fmHoverT=0;
function fmDragHover(e,d){if(!fmDragId)return;e.preventDefault();if(!fmHoverT)fmHoverT=setTimeout(()=>{fmHoverT=0;if(fmDragId)fmWkNav(d)},700)}
function fmDragHoverEnd(){clearTimeout(fmHoverT);fmHoverT=0}
window.addEventListener('dragend',()=>fmDragEnd());
document.addEventListener('drop',()=>setTimeout(fmDragEnd,0));
function fmDragEnd(){fmDragHoverEnd();fmDragId='';document.body.classList.remove('fm-dragging');document.querySelectorAll('.fm-drop.over').forEach(x=>x.classList.remove('over'))}
function fmDragOver(e){if(!fmDragId)return;e.preventDefault();e.dataTransfer.dropEffect='move';e.currentTarget.classList.add('over')}
function fmDragLeave(e){e.currentTarget.classList.remove('over')}
function fmDrop(e,cid,date,k){e.preventDefault();const id=fmDragId;fmDragEnd();fmMove(id,cid,date,k)}
function fmMove(id,cid,date,k){
 const s=sch(),h=s.hw.find(x=>x.id===id),me=tsMe(),cfg=s.hwCfg;
 if(!h||!me||h.teacher!==me.id||h.classId!==cid)return;
 if(h.due===date&&h.slot===k)return;
 const cell=tsGrid(s,cid)[tsDow(date)][k];
 if(!cell||cell.teacher!==me.id||!fmFuture(date,k)){toast(t('fm_e_lesson'));return}
 const from=tsMon(h.due),to=tsMon(date);
 if(from!==to){   /* another week: its limit applies */
  const c=fmCnt(s,cid,to),sup=h.type==='sup',max=sup?cfg.maxSup:cfg.maxHw,n=sup?c.sup:c.hw;
  if(n>=max){s.hwBlocked.push({tid:me.id,cid,type:h.type,due:date,at:fmNow()});save();toast(t('fm_e_limit')(t(sup?'fm_supP':'fm_hwP'),n,max,cname(cid),tsDayL(to)));return}
 }
 (h.log=h.log||[]).push({at:fmNow(),from:{due:h.due,slot:h.slot}});
 h.due=date;h.slot=k;S.hl=id;save();render();toast(t('fm_moved')(tsDayL(date)));
}
/* click on a tag: open that homework in the Devoirs tab, scrolled to it and highlighted */
function fmShowHw(id){
 const h=sch().hw.find(x=>x.id===id);if(!h)return;
 S.hl=id;S.tm=null;S.at=null;
 S.ts.date=h.due;   /* same week in the timetable and in Devoirs */
 if(S.role==='ad'){S.cl={...S.cl,cid:h.classId,sid:''};S.av='hw'}
 else if(S.role==='te'){S.cl={...S.cl,cid:h.classId,sid:''};S.mv='hw';S.view='list'}
 else S.mv='hw';
 render();
 setTimeout(()=>{const e=document.getElementById('hw-'+id);if(e)e.scrollIntoView({block:'center'})},0);
}

/* ---------- timetable hook for parent / student: tap a lesson ---------- */
function fmHook(sid,date,k,c){
 const s=sch(),st=s.students.find(x=>x.id===sid);if(!st)return {a:'',tg:''};
 const v=(s.att[atKey(date,st.classId,k)]||{})[sid];
 const on=s.hw.filter(h=>h.classId===st.classId&&h.due===date&&(h.slot===k||(h.slot<0&&h.sub===c.sub)));
 const tg=(v?`<em class="cl-m ${v}">${t('b_'+v)}</em>`:'')+on.map(h=>`<span class="cl-m ${h.type==='sup'?'sup':'hw'}" role="link" tabindex="0" onclick="event.stopPropagation();fmShowHw('${h.id}')">${t(h.type==='sup'?'fm_supBadge':'fm_hwBadge')}</span>`).join('');
 return {a:` data-mk onclick="fmLesson('${sid}','${date}',${k})" role="button" tabindex="0" onkeydown="if(event.key==='Enter')this.click()"`,tg:tg?`<span class="fm-tg">${tg}</span>`:''};
}
function fmLesson(sid,date,k){S.tm={kind:'fl',sid,date,k,err:''};render()}
function fmLessonSheet(shell){
 const m=S.tm,s=sch(),st=s.students.find(x=>x.id===m.sid),cell=st&&tsGrid(s,st.classId)[tsDow(m.date)][m.k],sl=s.tt.slots[m.k];
 if(!cell||!sl)return '';
 const te=s.teachers.find(x=>x.id===cell.teacher),v=(s.att[atKey(m.date,st.classId,m.k)]||{})[m.sid];
 const att=m.date>TS_NOW.d?`<span class="ts-mute">${t('fm_upcoming')}</span>`:v?`<em class="cl-m ${v}" style="margin:0">${t('b_'+v)}</em>`:`<span class="ts-mute">${t('fm_unmarked')}</span>`;
 const here=h=>h.due===m.date&&(h.slot===m.k||(h.slot<0&&h.sub===cell.sub));
 const hw=s.hw.filter(h=>h.classId===st.classId&&(here(h)||(h.sub===cell.sub&&h.given===m.date)));
 const row=h=>`<div class="fm-lh">${fmTypeTag(h)}<div><b>${esc(h.title)}</b><span class="label">${here(h)?t(h.type==='sup'?'fm_supHere':'fm_dueLesson'):t('fm_givenDay')+' · '+t('fm_dueOn')(tsDayL(h.due))}</span></div></div>`;
 return shell(esc(subj(cell.sub)),
  `<p class="lead" style="margin-bottom:var(--sp-05)">${esc(tsLong(m.date))} · ${tsT(sl.s)} - ${tsT(sl.e)} · ${esc(cell.room)}</p>
   <div class="fm-kv"><span>${t('fm_teacherL')}</span><b>${esc(te?te.name:'—')}</b></div>
   <div class="fm-kv"><span>${t('fm_att')}</span>${att}</div>
   <h3 style="margin:var(--sp-05) 0 var(--sp-03)">${t('fm_hw')}</h3>${hw.length?hw.map(row).join(''):`<p class="label">${t('fm_noHwDay')}</p>`}`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('fm_close')}</button>${S.role==='pa'?`<button class="btn" onclick="fmWriteLesson()">${t('fm_writeT')}</button>`:''}`);
}
function fmWriteLesson(){
 const m=S.tm,s=sch(),st=s.students.find(x=>x.id===m.sid),cell=tsGrid(s,st.classId)[tsDow(m.date)][m.k];
 const v=(s.att[atKey(m.date,st.classId,m.k)]||{})[m.sid];
 fmCompose({sid:m.sid,tid:cell.teacher,ctx:{k:'lesson',date:m.date,slot:m.k,sub:cell.sub},topic:v==='a'||v==='l'?'att':'course'});
}

/* ---------- messages: compose ---------- */
function fmCompose(o){S.tm={kind:'fc',sid:o.sid,tid:o.tid||'',ctx:o.ctx||null,topic:o.topic||'other',txt:'',err:''};render()}
function fmSync(){
 const m=S.tm;if(!m)return;const g=id=>document.getElementById(id);
 if(m.kind==='fc'){if(g('tm-to'))m.tid=g('tm-to').value;if(g('tm-topic'))m.topic=g('tm-topic').value;if(g('tm-txt'))m.txt=g('tm-txt').value}
 if(m.kind==='hwnew'){[['type','hn-type'],['title','hn-title'],['desc','hn-desc']].forEach(([k,id])=>{if(g(id))m[k]=g(id).value})}
}
function fmCtx(c,sid){
 const s=sch();
 if(c.k==='lesson'){const sl=c.slot!=null?s.tt.slots[c.slot]:null;return `<b>${esc(subj(c.sub))}</b> · ${esc(tsLong(c.date))}${sl?' · '+tsT(sl.s)+' - '+tsT(sl.e):''}`}
 if(c.k==='hw'){const h=s.hw.find(x=>x.id===c.hid);if(!h)return '';const mk=h.marks&&h.marks[sid];return `<b>${esc(h.title)}</b> · ${esc(subj(h.sub))} · ${t('fm_dueOn')(tsDayL(h.due))}${mk!==undefined?` · ${t('fm_mark')} ${fmt(mk)}/${h.max||20}`:''}`}
 return '';
}
function fmComposeSheet(shell){
 const m=S.tm,s=sch(),st=s.students.find(x=>x.id===m.sid),ts=s.teachers.filter(x=>x.classIds.includes(st.classId));
 return shell(t('fm_new'),
  `<p class="lead" style="margin-bottom:var(--sp-04)">${esc(st.name)}${st.classId?' · '+esc(cname(st.classId)):''}</p>
   ${m.ctx?`<div class="fm-ctx">${fmCtx(m.ctx,st.id)}</div>`:''}
   <div class="field"><label for="tm-to">${t('fm_to')}</label><select id="tm-to" class="ctl" onchange="fmSync()"><option value="">—</option>${ts.map(x=>`<option value="${x.id}" ${m.tid===x.id?'selected':''}>${esc(x.name)} · ${esc(subj(x.subject))}</option>`).join('')}</select></div>
   <div class="field"><label for="tm-topic">${t('fm_topic')}</label><select id="tm-topic" class="ctl" onchange="fmSync()">${['grade','att','hw','course','other'].map(k=>`<option value="${k}" ${m.topic===k?'selected':''}>${t('fm_tp_'+k)}</option>`).join('')}</select></div>
   <div class="field"><label for="tm-txt">${t('fm_text')}</label><textarea id="tm-txt" class="ctl fm-ta" dir="auto" rows="5">${esc(m.txt)}</textarea></div>
   <p class="label">${t('fm_adminNote')}</p>`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('cancel')}</button><button class="btn" onclick="fmSend()">${t('fm_send')}</button>`);
}
const fmCtxKey=c=>c?JSON.stringify([c.k,c.hid||c.date,c.slot]):'';
function fmSend(){
 fmSync();const m=S.tm,s=sch();
 if(!m.tid){m.err=t('fm_e_to');render();return}
 if(m.txt.trim().length<2){m.err=t('fm_e_txt');render();return}
 let th=s.msgs.find(x=>x.sid===m.sid&&x.tid===m.tid&&x.status!=='res'&&x.topic===m.topic&&fmCtxKey(x.ctx)===fmCtxKey(m.ctx));
 if(!th){th={id:fmId('m'),sid:m.sid,tid:m.tid,topic:m.topic,ctx:m.ctx,status:'open',un:{pa:0,te:0},items:[]};s.msgs.push(th)}
 th.items.push({by:'pa',at:fmNow(),txt:m.txt.trim()});th.un.te++;th.status='open';save();
 go({mv:'msg',mg:{...S.mg,open:th.id},tm:null});window.scrollTo(0,0);toast(t('fm_sent'));
}

/* ---------- messages: lists and thread ---------- */
function fmCurThread(){const id=S.mg.open;return id?(sch().msgs||[]).find(x=>x.id===id&&fmCan(x))||null:null}
function fmOpen(id){
 const m=(sch().msgs||[]).find(x=>x.id===id);
 if(m&&S.role!=='ad'){m.un[S.role==='pa'?'pa':'te']=0;save()}
 go({mg:{...S.mg,open:id}});window.scrollTo(0,0);
}
function fmBack(){go({mg:{...S.mg,open:''}});window.scrollTo(0,0)}
function fmF(k,v){S.mg={...S.mg,[k]:v};render()}
function fmCard(m){
 const s=sch(),st=s.students.find(x=>x.id===m.sid)||{name:'—',parent:'—'},te=s.teachers.find(x=>x.id===m.tid)||{name:'—',subject:''},last=fmLast(m),stt=fmState(m);
 const un=(S.role==='pa'?m.un.pa:S.role==='te'?m.un.te:0)>0;
 const who=S.role==='pa'?`${esc(te.name)} · ${esc(subj(te.subject))}`:S.role==='te'?`${esc(st.parent)} · ${esc(st.name)}${st.classId?' ('+esc(cname(st.classId))+')':''}`:`${esc(st.name)}${st.classId?' ('+esc(cname(st.classId))+')':''} · ${esc(st.parent)} ↔ ${esc(te.name)}`;
 let stag=stt==='res'?tag(t('fm_st_res'),'ok'):stt==='wait'?tag(S.role==='te'?t('fm_toAnswer'):t('fm_st_wait'),'warn'):tag(t('fm_st_ans'));
 const late=stt==='wait'&&fmDays(m)>=1&&S.role!=='pa'?tag(t('fm_noAns')(fmDays(m)),'err'):'';
 return `<button class="fm-th${un?' un':''}" onclick="fmOpen('${m.id}')"><div class="r"><b>${un?'<i class="fm-dot"></i>':''}${t('fm_tp_'+m.topic)}</b><span class="ts-mute">${fmWhen(last.at)}</span></div>
  <span class="label">${who}</span><span class="pv" dir="auto">${esc(last.txt)}</span><div class="tags">${stag}${late}</div></button>`;
}
const fmCards=L=>L.length?`<div class="fm-list">${L.map(fmCard).join('')}</div>`:`<div class="empty">${t('fm_noThreads')}</div>`;
function fmWa(ch){
 const m=S.sent&&S.sent.sid===ch.id?S.sent:null;if(!m)return '';
 return `<div class="tile"><p class="label">${t('fm_waNote')}</p><div class="phone" style="min-height:0"><div class="bubble">${m.after!==m.before?I18N[S.lang].waMsgFixed(m.name,fmt(m.after),m.before):I18N[S.lang].waMsgSame(m.name,fmt(m.after))}<small>10h42</small></div></div></div>`;
}
function vMsgParent(ch){
 const th=fmCurThread();if(th)return fmThreadView(th);
 return `${pgTitle(t('fm_msg'))}<p class="lead">${t('fm_adminNote')}</p>${fmWa(ch)}
  <div class="btn-row" style="margin:0 0 var(--sp-05)">${btn(t('fm_new'),`fmCompose({sid:'${ch.id}'})`,{icon:'add'})}</div>${fmCards(fmThreads().filter(m=>m.sid===ch.id))}`;
}
/* teacher and admin inbox */
function vMsgs(){
 const th=fmCurThread();if(th)return fmThreadView(th);
 const s=sch(),ad=S.role==='ad',f=S.mg;let L=fmThreads();
 if(ad){
  const all=L,q=(f.q||'').toLowerCase();
  L=L.filter(m=>{const st=s.students.find(x=>x.id===m.sid)||{name:'',parent:''};return (!f.t||m.tid===f.t)&&(!f.st||fmState(m)===f.st)&&(!q||(st.name+' '+st.parent).toLowerCase().includes(q))});
  const open=all.filter(m=>m.status!=='res').length,wait=all.filter(m=>fmState(m)==='wait').length,late=all.filter(m=>fmState(m)==='wait'&&fmDays(m)>=1).length;
  return `${crumbs([{t:s.name},{t:t('fm_msg')}])}${pgTitle(t('fm_msg'))}<p class="lead">${t('fm_subAd')}</p>
   <div class="ts-stats">${tsStat(all.length,'fm_stTotal')}${tsStat(open,'fm_stOpen')}${tsStat(wait,'fm_stWait')}${tsStat(late,'fm_stLate',1)}</div>
   <div class="fm-filters"><label class="search">${ic('search')}<input id="fm-q" type="search" value="${esc(f.q||'')}" placeholder="${esc(t('fm_search'))}" oninput="fmF('q',this.value)" aria-label="${esc(t('fm_search'))}"></label>
    <select class="ctl" aria-label="${esc(t('teacher'))}" onchange="fmF('t',this.value)"><option value="">${t('fm_ad_all')}</option>${s.teachers.map(x=>`<option value="${x.id}" ${f.t===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
    <select class="ctl" aria-label="${esc(t('status'))}" onchange="fmF('st',this.value)"><option value="">${t('fm_ad_stAll')}</option>${['wait','ans','res'].map(k=>`<option value="${k}" ${f.st===k?'selected':''}>${t('fm_st_'+k)}</option>`).join('')}</select></div>
   ${fmCards(L)}`;
 }
 const open=L.filter(m=>m.status!=='res');
 return `${pgTitle(t('fm_msg'))}<p class="lead">${t('fm_subTe')}</p>${fmCards(open.concat(L.filter(m=>m.status==='res')))}`;
}
function fmThreadView(m){
 const s=sch(),st=s.students.find(x=>x.id===m.sid)||{name:'—',parent:'—'},te=s.teachers.find(x=>x.id===m.tid)||{name:'—',subject:''},rtl=S.lang==='ar',role=S.role;
 const own=by=>(role==='pa'&&by==='pa')||(role==='te'&&by==='te');
 const end=by=>role==='ad'?by==='te':own(by);
 const who=by=>own(by)?t('fm_you'):by==='pa'?st.parent:te.name;
 const meta=role==='pa'?`${esc(te.name)} · ${esc(subj(te.subject))}`:role==='te'?`${esc(st.parent)} · ${esc(st.name)}${st.classId?' ('+esc(cname(st.classId))+')':''}`:`${esc(st.name)}${st.classId?' ('+esc(cname(st.classId))+')':''} · ${esc(st.parent)} ↔ ${esc(te.name)}`;
 const ctx=m.ctx?fmCtx(m.ctx,m.sid):'';
 const foot=role==='ad'?`<div class="ts-notice l"><span>${t('fm_adRO')}</span></div>`
  :m.status==='res'?`<div class="ts-notice g"><span><b>${t('fm_resolved')}</b></span>${btn(t('fm_reopen'),`fmReopen('${m.id}')`,{kind:'tert',sm:true})}</div>`
  :`<div class="fm-reply"><textarea id="fm-reply" class="ctl fm-ta" dir="auto" rows="3" placeholder="${esc(t('fm_replyPh'))}"></textarea><div class="btn-row" style="margin-top:var(--sp-03)">${btn(t('fm_reply'),`fmReply('${m.id}')`,{icon:'send'})}${btn(t('fm_resolve'),`fmResolve('${m.id}')`,{kind:'tert'})}</div></div>`;
 return `<div class="at-top"><button class="btn ghost sm" onclick="fmBack()">${ic(rtl?'right':'left')}${t('fm_back')}</button></div>
  <h2>${t('fm_tp_'+m.topic)}</h2><p class="lead" style="margin-bottom:var(--sp-04)">${meta}</p>
  ${ctx?`<div class="fm-ctx">${ctx}</div>`:''}
  <div class="fm-thread">${m.items.map(i=>`<div class="fm-bub${end(i.by)?' end':''}"><span class="who">${esc(who(i.by))}</span><p dir="auto">${esc(i.txt)}</p><small>${fmWhen(i.at)}</small></div>`).join('')}</div>${foot}`;
}
function fmReply(id){
 const m=sch().msgs.find(x=>x.id===id),el=document.getElementById('fm-reply'),txt=el?el.value.trim():'';
 if(!m||txt.length<2){if(el)el.focus();return}
 const by=S.role==='pa'?'pa':'te';
 m.items.push({by,at:fmNow(),txt});m.status='open';m.un[by==='pa'?'te':'pa']++;save();render();toast(t('fm_sentR'));
 setTimeout(()=>window.scrollTo(0,document.body.scrollHeight),0);
}
function fmResolve(id){const m=sch().msgs.find(x=>x.id===id);if(m){m.status='res';save();render()}}
function fmReopen(id){const m=sch().msgs.find(x=>x.id===id);if(m){m.status='open';save();render()}}

/* ---------- homework: parent / student ---------- */
function fmFamCard(h,ch){
 const mk=h.marks?h.marks[ch.id]:undefined,has=mk!==undefined,early=has&&h.due>TS_NOW.d;
 const act=S.role==='pa'?`<div class="acts">${btn(early?t('fm_clarify'):t('fm_askHw'),`fmAskHw('${ch.id}','${h.id}',${early?1:0})`,{kind:early?'':'tert',sm:true})}</div>`:'';
 const sl=h.slot>=0?sch().tt.slots[h.slot]:null;
 return `<div id="hw-${h.id}" class="fm-hw ${h.type}${early?' flag':''}${S.hl===h.id?' hl':''}"><div class="d">${tsDowName(tsDow(h.due))}<span>${tsD(h.due).getDate()}</span></div>
  <div class="m"><div class="r"><b>${esc(subj(h.sub))}</b>${fmTypeTag(h)}</div><p>${esc(h.title)}</p>${h.desc?`<p class="label">${esc(h.desc)}</p>`:''}<span class="label">${esc(tname(h.teacher))} · ${t('fm_dueOn')(tsLong(h.due))}${sl?' · '+tsT(sl.s)+' - '+tsT(sl.e):''}<br>${t('fm_given')(tsDayL(h.given))}</span>
  ${has?`<div class="fm-mk${early?' bad':''}"><b>${t('fm_mark')} : ${fmt(mk)}/${h.max||20}</b>${early?`<span>${t('fm_markFuture')(tsDayL(h.due))}</span>`:''}</div>`:''}${act}</div><span></span></div>`;
}
function fmAskHw(sid,hid,early){const h=sch().hw.find(x=>x.id===hid);if(h)fmCompose({sid,tid:h.teacher,ctx:{k:'hw',hid},topic:early?'grade':'hw'})}
function vHwFamily(ch){
 const s=sch(),L=s.hw.filter(h=>h.classId===ch.classId),td=TS_NOW.d;
 if(!L.length)return `<div class="empty">${t('fm_noFamHw')}</div>`;
 /* opens at the week shown in Planning (shared S.ts.date), then what comes after; "Récents" only on the current week */
 const m0=tsMon(td),m1=tsAdd(m0,7),sw=fmWk(),byDue=(a,b)=>a.due.localeCompare(b.due);
 const lab=w=>w===m0?t('fm_thisWeek'):w===m1?t('fm_nextWeek'):t('fm_weekOf')(tsDayL(w));
 const head=(w,g)=>`<h2 class="fm-wkh">${lab(w)}</h2><p class="label" style="margin:-4px 0 var(--sp-03)">${t('fm_count')(g.filter(h=>h.type==='hw').length,g.filter(h=>h.type==='sup').length)}</p>`;
 const sel=L.filter(h=>tsMon(h.due)===sw).sort(byDue),groups={};
 L.filter(h=>h.due>=td&&tsMon(h.due)>sw).sort(byDue).forEach(h=>{(groups[tsMon(h.due)]=groups[tsMon(h.due)]||[]).push(h)});
 const past=sw===m0?L.filter(h=>h.due<m0).sort((a,b)=>b.due.localeCompare(a.due)).filter((h,i)=>i<5||h.id===S.hl):[];
 return fmWeekNav()
  +(sel.length?head(sw,sel)+sel.map(h=>fmFamCard(h,ch)).join(''):`<h2 class="fm-wkh">${lab(sw)}</h2><div class="empty">${t('fm_noWeek')(tsDayL(sw))}</div>`)
  +Object.keys(groups).sort().map(w=>head(w,groups[w])+groups[w].map(h=>fmFamCard(h,ch)).join('')).join('')
  +(past.length?`<h2 class="fm-wkh">${t('fm_past')}</h2>${past.map(h=>fmFamCard(h,ch)).join('')}`:'');
}

/* ---------- homework: teacher and admin ---------- */
/* One week and one class per profile, shared by every tab:
   - the week is the timetable's date (S.ts.date): moving it in Devoirs moves the timetable too, and back;
   - the class is the one picked in Classes / Mes classes (S.cl.cid), also used by Devoirs and Contrôles.
   When a teacher is on "Toutes mes classes", the tabs that need one class use the class of their current or next lesson. */
const fmClassList=()=>S.role==='ad'?sch().classes:clClasses();
function fmDefaultCls(){
 const L=fmClassList();if(S.role!=='te')return L[0]||null;
 const now=TS_NOW.h*60+TS_NOW.m,les=atLessons(TS_NOW.d),cur=les.find(l=>tsMin(l.sl.e)>now)||les[0];
 return (cur&&L.find(c=>c.id===cur.cid))||L[0]||null;
}
function fmCurCls(){const L=fmClassList();return L.find(c=>c.id===S.cl.cid)||fmDefaultCls()}
const fmWk=()=>tsMon(S.ts.date);
function fmCls(id){S.cl={...S.cl,cid:id,sid:''};render()}
function fmWkNav(d){S.ts.date=tsClamp(tsAdd(S.ts.date,7*d));render()}
function fmWkToday(){S.ts.date=TS_NOW.d;render()}
function fmGo(cid,wk){S.cl={...S.cl,cid,sid:''};S.ts.date=wk;render();setTimeout(()=>{const e=document.getElementById('fm-week');if(e)e.scrollIntoView({block:'start'})},0)}
/* week bar shared by the Devoirs tabs (same arrows and "Aujourd'hui" as the timetable) */
function fmWeekNav(){
 const wk=fmWk(),rtl=S.lang==='ar';
 return `<div class="ts-nav"><button class="icon-btn" onclick="fmWkNav(-1)" title="${t('prevL')}" aria-label="${t('prevL')}">${ic(rtl?'next':'prev')}</button><button class="icon-btn" onclick="fmWkNav(1)" title="${t('nextL')}" aria-label="${t('nextL')}">${ic(rtl?'prev':'next')}</button><h2>${tsDayL(wk)} - ${tsDayL(tsAdd(wk,4))}</h2><button class="btn tert sm" onclick="fmWkToday()">${t('today')}</button></div>`;
}
function fmCfg(k,d){
 const c=sch().hwCfg;c[k]=Math.min(10,Math.max(1,c[k]+d));save();render();toast(t('fm_cfgSaved'));
}
const fmMeter=(lab,n,max)=>{const lv=n>max?'err':n>=max?'full':'';return `<div class="fm-q ${lv}"><div class="top"><span>${lab}</span><b class="num">${n} / ${max}</b></div><div class="bar"><i style="width:${Math.min(100,max?n/max*100:100)}%"></i></div>${n>=max?`<span class="label">${t(n>max?'fm_over':'fm_full')}</span>`:''}</div>`};
function fmRules(){
 const c=sch().hwCfg;
 const st=(k,lab)=>`<div class="fm-step"><span>${t(lab)}</span><div class="row"><button onclick="fmCfg('${k}',-1)" aria-label="−" ${c[k]<=1?'disabled':''}>−</button><b class="num">${c[k]}</b><button onclick="fmCfg('${k}',1)" aria-label="+" ${c[k]>=10?'disabled':''}>+</button></div><span class="label">${t('fm_perWk')}</span></div>`;
 return `<div class="tile"><h2>${t('fm_rules')}</h2><p class="lead" style="margin-bottom:var(--sp-04)">${t('fm_rulesSub')}</p><div class="fm-rules">${st('maxHw','fm_maxHw')}${st('maxSup','fm_maxSup')}</div></div>`;
}
function fmMatrix(){
 const s=sch(),cfg=s.hwCfg,base=tsMon(TS_NOW.d),W=[0,1,2,3,4].map(i=>tsAdd(base,7*i));
 return `<div class="tile flush"><div class="tile-head"><div><h2>${t('fm_load')}</h2><p class="lead">${t('fm_loadSub')}</p></div></div><div class="tbl-wrap"><table><thead><tr><th>${t('f_class')}</th>${W.map(w=>`<th>${tsDayL(w)}</th>`).join('')}</tr></thead><tbody>
  ${s.classes.map(c=>`<tr><td><b>${esc(c.name)}</b></td>${W.map(w=>{const n=fmCnt(s,c.id,w),over=n.hw>cfg.maxHw||n.sup>cfg.maxSup,full=(n.hw>=cfg.maxHw||n.sup>=cfg.maxSup)&&(n.hw||n.sup);
    return `<td class="fm-td"><button class="fm-cell ${over?'err':full?'warn':''}" onclick="fmGo('${c.id}','${w}')">${n.hw}/${cfg.maxHw} · ${n.sup}/${cfg.maxSup}</button></td>`}).join('')}</tr>`).join('')}
  </tbody></table></div></div>`;
}
function fmTeachers(){
 const s=sch(),rows=s.teachers.map(te=>{const own=s.hw.filter(h=>h.teacher===te.id);return {te,hw:own.filter(h=>h.type==='hw').length,sup:own.filter(h=>h.type==='sup').length,bl:s.hwBlocked.filter(b=>b.tid===te.id).length,last:own.reduce((a,h)=>h.given>a?h.given:a,'')}}).sort((a,b)=>(b.hw+b.sup)-(a.hw+a.sup));
 return `<div class="tile flush"><div class="tile-head"><h2>${t('fm_byTeacher')}</h2></div><div class="tbl-wrap"><table><thead><tr><th>${t('teacher')}</th><th>${t('f_subject')}</th><th>${t('fm_given2')}</th><th>${t('fm_sups')}</th><th>${t('fm_blocked')}</th><th>${t('fm_lastGiven')}</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td><b>${esc(r.te.name)}</b></td><td>${esc(subj(r.te.subject))}</td><td class="num">${r.hw}</td><td class="num">${r.sup}</td><td>${r.bl?tag(String(r.bl),'err'):'—'}</td><td class="num">${r.last?tsFmtDMY(r.last):t('fm_noneYet')}</td></tr>`).join('')}
  </tbody></table></div></div>`;
}
/* one homework in the week list. A teacher sees a colleague's item greyed, without title or instructions. */
function fmItem(h,me){
 const mine=!!me&&h.teacher===me.id,other=S.role==='te'&&!mine,canDel=mine&&(h.slot>=0?fmFuture(h.due,h.slot):h.due>=TS_NOW.d),sl=h.slot>=0?sch().tt.slots[h.slot]:null;
 return `<div id="hw-${h.id}" class="fm-hw ${h.type}${mine?' mine':''}${other?' other':''}${S.hl===h.id?' hl':''}"><div class="d">${tsDowName(tsDow(h.due))}<span>${tsD(h.due).getDate()}</span></div>
  <div class="m"><div class="r"><b>${esc(subj(h.sub))}</b>${fmTypeTag(h)}${mine?tag(t('fm_mine'),'ok'):''}</div>${other?'':`<p>${esc(h.title)}</p>${h.desc?`<p class="label">${esc(h.desc)}</p>`:''}`}<span class="label">${other?'':esc(tname(h.teacher))+' · '}${t('fm_given')(tsDayL(h.given))}${sl?' · '+t('fm_dueAt')+' '+tsT(sl.s)+' - '+tsT(sl.e):''}</span></div>
  ${canDel?`<div class="fm-acts">${iconBtn('edit',t('edit'),`fmEdit('${h.id}')`)}${iconBtn('trash',t('fm_del'),`fmDel('${h.id}')`,'del')}</div>`:'<span></span>'}</div>`;
}
function fmDel(id){const s=sch();s.hw=s.hw.filter(h=>h.id!==id);save();render();toast(t('fm_delToast'))}
/* what sits on one lesson of the class timetable. Own lesson (teacher) or any lesson (admin): titles. Other teachers' lessons: only a Devoir / Contrôle badge. */
function fmCellInner(date,k,c,cid,full,canAdd,wkFull){
 /* the cell only carries the tags (same as every timetable); details and delete are in the list below, one click on a tag away */
 const lines=fmTagsFor(cid,date,k,c,true);
 const add=canAdd?(wkFull?`<span class="label fm-fullc">${t('fm_cellFull')}</span>`:`<button class="btn tert sm fm-add" onclick="fmNewAt('${cid}','${date}',${k})">${ic('add')}${t('fm_plus')}</button>`):'';
 return `<b>${esc(subj(c.sub))}</b><span>${esc(c.room)} - ${esc(tname(c.teacher))}</span>${lines}${add}`;
}
function fmClassWeek(cls){
 const s=sch(),wk=fmWk(),c=fmCnt(s,cls.id,wk),cfg=s.hwCfg,rtl=S.lang==='ar',ad=S.role==='ad',me=ad?null:tsMe(),g=tsGrid(s,cls.id),SL=s.tt.slots;
 const wkFull=c.hw>=cfg.maxHw&&c.sup>=cfg.maxSup;
 const cell=(i,k,ds)=>{
  const x=g[i][k];if(!x)return null;
  const own=!!me&&x.teacher===me.id,canAdd=own&&fmFuture(ds,k);
  return {own,canAdd,other:S.role==='te'&&!own,html:fmCellInner(ds,k,x,cls.id,ad||own,canAdd,wkFull)};
 };
 let body='';
 if(EMBED){
  body=[0,1,2,3,4].map(i=>{
   const ds=tsAdd(wk,i);
   const rows=TS_HOL[ds]?`<div class="ts-ls"><span class="t"></span><div>${esc(t(TS_HOL[ds]))}. ${t('holNo')}</div></div>`
    :SL.map((sl,k)=>{if(sl.brk)return '';const z=cell(i,k,ds);return z?`<div class="ts-ls fm-ls${z.own?' mine':''}${z.other?' other':''}"><span class="t">${tsT(sl.s)} - ${tsT(sl.e)}</span><div class="fm-in">${z.html}</div></div>`:''}).join('')||`<div class="ts-ls"><span class="t"></span><div>${t('free')}</div></div>`;
   return `<details class="ts-dc ${ds===TS_NOW.d?'today':''}" open><summary><b>${tsDowName(i)} ${tsD(ds).getDate()}</b>${ds===TS_NOW.d?`<span class="ts-mute">${t('today')}</span>`:''}${TS_HOL[ds]?`<span class="ts-tag h">${esc(t(TS_HOL[ds]))}</span>`:''}</summary>${rows}</details>`}).join('');
 } else {
  let h=`<div class="ts-gh corner"></div>`+SL.map((x,i)=>`<div class="ts-gh${x.brk?' brk':''}">${tsLbl(i)}</div>`).join('');
  for(let i=0;i<5;i++){
   const ds=tsAdd(wk,i);
   h+=`<div class="ts-dl${ds===TS_NOW.d?' today':''}"><b>${tsDowName(i)} ${tsD(ds).getDate()}</b>${ds===TS_NOW.d?`<span class="ts-mute">${t('today')}</span>`:''}</div>`;
   const tr=ds===TS_NOW.d?' trow':'';
   if(TS_HOL[ds]){h+=`<div class="ts-gc hol${tr}" style="grid-column:2 / -1">${esc(t(TS_HOL[ds]))}. ${t('holNo')}</div>`;continue}
   SL.forEach((sl,k)=>{
    if(sl.brk){h+=`<div class="ts-gc lunch${tr}"></div>`;return}
    const z=cell(i,k,ds);
    h+=z?`<div class="ts-gc fm-gc${z.own?' mine':''}${z.other?' other':''}${ds<TS_NOW.d?' off':''}${tr}${z.canAdd?' fm-drop':''}"${z.canAdd?` ondragover="fmDragOver(event)" ondragleave="fmDragLeave(event)" ondrop="fmDrop(event,'${cls.id}','${ds}',${k})"`:''}>${z.html}</div>`:`<div class="ts-gc free${tr}"><span>${t('free')}</span></div>`;
   });
  }
  /* the two side strips stay empty until a tag is dragged; then they show ‹ and › : hold the tag over one to change week */
  const edge=(d,ico)=>`<div class="fm-edge" aria-hidden="true" ondragover="this.classList.add('over');fmDragHover(event,${d})" ondragleave="this.classList.remove('over');fmDragHoverEnd()">${ic(ico)}</div>`;
  body=`<div class="fm-gridwrap">${edge(-1,rtl?'next':'prev')}<div class="ts-wrap"><div class="ts-grid" style="grid-template-columns:${tsCols()}">${h}</div></div>${edge(1,rtl?'prev':'next')}</div>`;
 }
 const loose=c.L.filter(h=>h.slot<0);
 return `<div id="fm-week"><div class="fm-top"><div class="field cl-pick" style="margin:0"><label for="fm-cls">${t('fm_pickClass')}</label><select id="fm-cls" class="ctl" onchange="fmCls(this.value)">${fmClassList().map(x=>`<option value="${x.id}" ${x.id===cls.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div></div>
  ${fmWeekNav()}
  <div class="fm-qs">${fmMeter(t('fm_hwT'),c.hw,cfg.maxHw)}${fmMeter(t('fm_supT'),c.sup,cfg.maxSup)}</div>
  ${body}
  ${c.L.length?`<h2 class="fm-wkh">${t('fm_hw')}</h2>${c.L.map(h=>fmItem(h,me)).join('')}`:`<div class="empty" style="margin-top:var(--sp-04)">${t('fm_noWeek')(tsDayL(wk))}</div>`}
  ${loose.length?`<p class="label">${t('fm_unslotted')} : ${loose.length}</p>`:''}</div>`;
}
function vHomework(){
 const s=sch(),ad=S.role==='ad',cls=fmCurCls();
 let h=`${ad?crumbs([{t:s.name},{t:t('fm_hw')}]):''}${pgTitle(t('fm_h_title'))}`;
 if(ad)h+=fmRules()+fmMatrix();
 if(!cls)return h+`<div class="empty">${t('cl_none')}</div>`;
 h+=fmClassWeek(cls);
 if(ad)h+=fmTeachers();
 return h;
}
/* teacher: add homework or a supervised assignment */
/* teacher: tap one of his future lessons. That lesson is the due date + slot; the subject is his. */
function fmNewAt(cid,date,k){
 const s=sch(),cfg=s.hwCfg,c=fmCnt(s,cid,tsMon(date));
 S.tm={kind:'hwnew',cid,date,k,type:c.hw<cfg.maxHw?'hw':'sup',title:'',desc:'',err:''};render();
}
function fmHnChange(){fmSync();S.tm.err='';render()}
/* the teacher's own upcoming lessons with a class: the possible due dates */
function fmOwnLessons(cid){
 const s=sch(),me=tsMe(),out=[];if(!me)return out;
 const g=tsGrid(s,cid);
 for(let d=TS_NOW.d,i=0;d<=TS_END&&i<120;d=tsAdd(d,1),i++){
  if(tsWE(d)||TS_HOL[d])continue;
  s.tt.slots.forEach((sl,k)=>{const c=g[tsDow(d)][k];if(!sl.brk&&c&&c.teacher===me.id&&fmFuture(d,k))out.push({date:d,k})});
 }
 return out;
}
/* the due-lesson dropdown: one field, a list with two aligned columns (date, time) */
function fmDdToggle(){
 const l=document.querySelector('.fm-ddl'),b=document.getElementById('hn-lsn');if(!l)return;
 const open=l.hasAttribute('hidden');
 if(open){l.removeAttribute('hidden');b.setAttribute('aria-expanded','true');const on=l.querySelector('.on');if(on)l.scrollTop=on.offsetTop-l.clientHeight/2+on.offsetHeight/2}
 else fmDdClose();
}
function fmDdClose(){const l=document.querySelector('.fm-ddl'),b=document.getElementById('hn-lsn');if(l)l.setAttribute('hidden','');if(b)b.setAttribute('aria-expanded','false')}
function fmDdPick(date,k){fmSync();S.tm.date=date;S.tm.k=k;S.tm.err='';render()}
document.addEventListener('click',e=>{const l=document.querySelector('.fm-ddl:not([hidden])');if(l&&!e.target.closest('.fm-dd'))fmDdClose()});
/* edit one of his own items: same sheet, filled in */
function fmEdit(id){
 const h=sch().hw.find(x=>x.id===id);if(!h)return;
 S.tm={kind:'hwnew',id,cid:h.classId,date:h.due,k:h.slot,type:h.type,title:h.title,desc:h.desc||'',err:''};render();
}
function fmHwSheet(shell){
 const m=S.tm,s=sch(),cfg=s.hwCfg,L=fmOwnLessons(m.cid);
 if(!L.length)return '';
 /* the chosen lesson must be one of his upcoming lessons; a new day picks that day's first lesson */
 if(!L.some(x=>x.date===m.date&&x.k===m.k)){const f=L.find(x=>x.date===m.date)||L[0];m.date=f.date;m.k=f.k}
 const sl=s.tt.slots[m.k],cell=tsGrid(s,m.cid)[tsDow(m.date)][m.k];
 const mon=tsMon(m.date),c=fmCnt(s,m.cid,mon),ex=m.id?s.hw.find(x=>x.id===m.id):null;
 const others=c.L.filter(x=>!ex||x.id!==ex.id),nHw=others.filter(x=>x.type==='hw').length,nSup=others.filter(x=>x.type==='sup').length;
 const hwFull=nHw>=cfg.maxHw,supFull=nSup>=cfg.maxSup;
 if(m.type==='hw'&&hwFull&&!supFull)m.type='sup';else if(m.type==='sup'&&supFull&&!hwFull)m.type='hw';
 const sup=m.type==='sup',full=sup?supFull:hwFull;
 const info=`<div class="ts-notice ${full?'o':'b'}" style="margin-bottom:var(--sp-05)"><span><b>${nHw}/${cfg.maxHw} ${t('fm_hwShort')}, ${nSup}/${cfg.maxSup} ${t('fm_supShort')}</b></span></div>`;
 return shell(t(m.id?'fm_editHw':'fm_addHw'),
  `<div class="fm-ctx"><b>${esc(subj(cell.sub))} · ${esc(cname(m.cid))}</b></div>
   <div class="field fm-dd"><label for="hn-lsn">${t('fm_f_due')}</label>
    <button type="button" id="hn-lsn" class="ctl fm-ddb" aria-haspopup="listbox" aria-expanded="false" onclick="fmDdToggle()"><span>${esc(tsDayL(m.date))} · ${tsT(sl.s)} - ${tsT(sl.e)}</span>${ic('down')}</button>
    <ul class="fm-ddl" role="listbox" hidden>${L.map(x=>`<li role="option" aria-selected="${x.date===m.date&&x.k===m.k}"><button type="button" class="${x.date===m.date&&x.k===m.k?'on':''}" onclick="fmDdPick('${x.date}',${x.k})"><span class="d">${esc(tsDayL(x.date))}</span><span class="t">${tsT(s.tt.slots[x.k].s)} - ${tsT(s.tt.slots[x.k].e)}</span></button></li>`).join('')}</ul></div>
   <div class="field"><label for="hn-type">${t('fm_f_type')}</label><select id="hn-type" class="ctl" onchange="fmHnChange()"><option value="hw" ${!sup?'selected':''} ${hwFull?'disabled':''}>${t('fm_hwT')}${hwFull?' ('+t('fm_typeFull')+')':''}</option><option value="sup" ${sup?'selected':''} ${supFull?'disabled':''}>${t('fm_supT')}${supFull?' ('+t('fm_typeFull')+')':''}</option></select></div>
   ${info}
   <div class="field"><label for="hn-title">${t('fm_f_title')}</label><input id="hn-title" class="ctl" value="${esc(m.title)}" placeholder="${esc(t('fm_titlePh'))}" autocomplete="off"></div>
   <div class="field"><label for="hn-desc">${t('fm_f_desc')}</label><textarea id="hn-desc" class="ctl fm-ta" rows="3">${esc(m.desc)}</textarea></div>`,
  `<button class="btn sec" onclick="tsCloseTm()">${t('cancel')}</button><button class="btn" onclick="fmHwSave()">${t('save')}</button>`);
}
function fmHwSave(){
 fmSync();const m=S.tm,s=sch(),me=tsMe(),cfg=s.hwCfg,sup=m.type==='sup';
 const fail=k=>{m.err=t(k);render()},cell=me&&tsGrid(s,m.cid)[tsDow(m.date)][m.k];
 if(!cell||cell.teacher!==me.id||!fmFuture(m.date,m.k))return fail('fm_e_lesson');
 if(!m.title.trim())return fail('fm_e_title');
 const ex=m.id?s.hw.find(x=>x.id===m.id):null;
 if(m.id&&(!ex||ex.teacher!==me.id))return fail('fm_e_lesson');
 const mon=tsMon(m.date),c=fmCnt(s,m.cid,mon),max=sup?cfg.maxSup:cfg.maxHw,n=c.L.filter(x=>x.type===m.type&&(!ex||x.id!==ex.id)).length;
 if(n>=max){
  s.hwBlocked.push({tid:me.id,cid:m.cid,type:m.type,due:m.date,at:fmNow()});save();
  m.err=t('fm_e_limit')(t(sup?'fm_supP':'fm_hwP'),n,max,cname(m.cid),tsDayL(mon));render();return;
 }
 if(ex){
  if(ex.due!==m.date||ex.slot!==m.k)(ex.log=ex.log||[]).push({at:fmNow(),from:{due:ex.due,slot:ex.slot}});
  Object.assign(ex,{type:m.type,title:m.title.trim(),desc:m.desc.trim(),due:m.date,slot:m.k});
  S.hl=ex.id;save();S.cl={...S.cl,cid:m.cid,sid:''};S.ts.date=m.date;S.tm=null;render();toast(t('fm_edited'));return;
 }
 s.hw.push({id:fmId('h'),classId:m.cid,sub:me.subject,teacher:me.id,type:m.type,title:m.title.trim(),desc:m.desc.trim(),given:TS_NOW.d,due:m.date,slot:m.k});
 save();S.cl={...S.cl,cid:m.cid,sid:''};S.ts.date=m.date;S.tm=null;render();toast(t('fm_added'));
}
