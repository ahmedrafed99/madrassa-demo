/* ---------- seed data (all fake, deterministic) ---------- */
let UID=1000; const nid=p=>p+(++UID);
function seed(){
  let x=7; const rnd=()=>(x=(x*1664525+1013904223)%4294967296)/4294967296, pick=a=>a[Math.floor(rnd()*a.length)];
  const FM=["Youssef","Omar","Hamza","Mehdi","Anas","Ayoub","Reda","Ilyas","Zakaria","Amine","Bilal","Yassine","Soufiane","Karim","Walid"];
  const FF=["Salma","Aya","Imane","Nada","Meryem","Hajar","Sara","Khadija","Lina","Yasmine","Kenza","Rania","Ghita","Hiba","Douae"];
  const LN=["Benali","Alaoui","Tazi","El Idrissi","Bennani","Berrada","Cherkaoui","Fassi","Lahlou","Mansouri","Ouazzani","Saidi","Zniber","Chraibi","Amrani","Kettani","Naciri"];
  const phone=()=>`06 ${String(10+Math.floor(rnd()*89))} ${String(10+Math.floor(rnd()*89))} ${String(10+Math.floor(rnd()*89))} ${String(10+Math.floor(rnd()*89))}`;
  const mk=(name,cfg)=>{
    const classes=cfg.classes.map(([n,l])=>({id:nid("c"),name:n,level:l,main:""}));
    const teachers=cfg.teachers.map(([nm,sj,cl])=>({id:nid("t"),name:nm,subject:sj,email:nm.toLowerCase().replace(/^(m\.|mme) /,"").replace(/\s+/g,".")+"@"+cfg.dom,phone:phone(),classIds:cl.map(i=>classes[i].id)}));
    classes.forEach((c,i)=>{ const t=teachers[i%teachers.length]; c.main=t.id; if(!t.classIds.includes(c.id)) t.classIds.push(c.id); });
    const students=[]; const used=new Set();
    classes.forEach((c,ci)=>{ for(let k=0;k<cfg.sizes[ci];k++){
      const f=rnd()<.5; const fn=pick(f?FF:FM); const ln=pick(LN); const full=`${fn} ${ln}`; if(used.has(full)){k--;continue;} used.add(full);
      students.push({id:nid("s"),name:full,cne:(pick("RGKJ".split(""))+String(100000000+Math.floor(rnd()*899999999))),classId:c.id,
        parent:`${rnd()<.6?"M.":"Mme"} ${pick(FM.concat(FF))} ${ln}`,phone:phone(),tpl:null});
    }});
    const c0=students.filter(s=>s.classId===classes[0].id); ["y","s","o"].forEach((k,i)=>{ if(c0[i]) c0[i].tpl=k; });
    return {...cfg.meta,id:cfg.id,name,classes,teachers,students};
  };
  return {schools:[
   /* demo prospect: Madariss Maria (two campuses). Teachers, pupils and figures are invented. brand = per-school theme, see BRANDS */
   mk("Madariss Maria · Témara",{id:"mm-temara",dom:"madarissmaria.com",meta:{city:"Témara",plan:"Pro",brand:"mm",errors:12,copies:148,fix:1.4,disputes:-38},
     classes:[["3AC-B","3AC"],["3AC-A","3AC"],["TC-S1","TC"],["1BAC-SE","1BAC"],["2BAC-PC","2BAC"],["2BAC-SM","2BAC"]],sizes:[12,11,10,9,9,8],
     teachers:[["Mme Karima Benali","math",[0,1,5]],["M. Rachid Alaoui","fra",[0,2]],["Mme Souad Fassi","ara",[1,3]],["M. Mohamed Lahlou","pc",[0,1,4]],["Mme Nadia Tazi","eng",[0,3]],["M. Hicham Ouazzani","svt",[2,3,4]]]}),
   mk("Madariss Maria · Tamesna",{id:"mm-tamesna",dom:"madarissmaria.com",meta:{city:"Tamesna",plan:"Pro",brand:"mm",errors:9,copies:96,fix:1.1,disputes:-22},
     classes:[["3AC-A","3AC"],["TC-S2","TC"],["2BAC-SVT","2BAC"]],sizes:[11,10,9],
     teachers:[["M. Youssef Tazi","math",[0,1]],["Mme Imane Berrada","svt",[0,2]],["M. Anas Cherkaoui","hg",[1,2]],["Mme Sara Naciri","fra",[0]]]}),
   mk("Lycée Al Amal",{id:"amal",dom:"alamal.ma",meta:{city:"Rabat",plan:"Essai",errors:3,copies:40,fix:0.9,disputes:-10},
     classes:[["3AC-C","3AC"],["1AC-A","1AC"]],sizes:[9,8],
     teachers:[["Mme Salwa El Idrissi","math",[0,1]],["M. Karim Amrani","ara",[0,1]],["Mme Ghita Kettani","eng",[0]]]}),
  ]};
}
const KEY="madrassa-poc-v3";   /* v3: Madariss Maria demo data */

/* ---------- per-school brand (white-label): logo + colour tokens laid over the design system ----------
   Buttons use a darker shade of the school blue so white text stays readable (contrast >= 4.5:1). */
const BRANDS={
 mm:{logo:"assets/schools/madariss-maria.png",short:"Madariss Maria",tokens:{
  "--interactive":"#0270bb","--interactive-hover":"#025d9c","--interactive-active":"#01497a","--link":"#0270bb","--focus":"#0270bb",
  "--now-bg":"#e8f5fe","--now-fill":"#c4e5fc","--now-ring":"#9dd3f8",
  "--shell-bg":"#ffffff","--shell-text":"#161616","--shell-field":"#f4f4f4","--shell-hover":"#e8e8e8","--shell-line":"#fa7e01"}}
};
const brandOf=s=>s&&BRANDS[s.brand]||null;
function applyBrand(s){
 const b=brandOf(s),r=document.documentElement.style,all=new Set(Object.values(BRANDS).flatMap(x=>Object.keys(x.tokens)));
 all.forEach(k=>r.removeProperty(k));
 if(b) Object.entries(b.tokens).forEach(([k,v])=>r.setProperty(k,v));
 document.body.classList.toggle("branded",!!b);
}
/* header mark: the school's logo when it has a brand, else the product name */
function brandMark(sub){
 const b=brandOf(sch());
 if(!b) return `<div class="brand">${t("app")}${sub?`<span>${sub}</span>`:""}</div>`;
 return `<div class="brand logo"><img src="${b.logo}" alt="${esc(b.short)}">${sub?`<span>${sub}</span>`:""}</div>`;
}
let DB; try{ DB=JSON.parse(localStorage.getItem(KEY)); }catch(e){}
if(!DB||!DB.schools||!DB.schools.length) DB=seed();
UID=Math.max(UID,...DB.schools.flatMap(s=>[...s.classes,...s.teachers,...s.students].map(o=>parseInt(String(o.id).replace(/\D/g,""))||0)));
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(DB)); }catch(e){} }

/* ---------- exam-copy templates (scripted AI results) ---------- */
const MAXES=[2,4,5,3,6];
const TPL={
 y:{marks:[0,4,3.5,1,4],written:11,
  read:[["Q1","0",true],["Q2","4",true],["Q3","3.5",false],["Q4","1",true],["Q5","4",true]],
  flags:[
   {q:0,type:"t_key",from:0,to:2,fr:"La réponse « x = 4 » est identique au corrigé, mais elle est notée 0/2.",ar:"الجواب «x = 4» مطابق للتصحيح النموذجي لكنه نال 0/2."},
   {q:3,type:"t_alt",from:1,to:2.5,fr:"Méthode par substitution valable, absente du corrigé (qui ne liste que l'élimination). Une seule faute de signe en fin de calcul.",ar:"طريقة التعويض صحيحة وغير مذكورة في التصحيح (الذي يذكر الجمع فقط). خطأ واحد في الإشارة في آخر الحساب."},
   {q:"t",type:"t_arith",from:11,to:null,fr:"La somme des notes par question fait 12,5 mais le total écrit est 11.",ar:"مجموع نقط الأسئلة هو 12.5 بينما المجموع المكتوب هو 11."}]},
 s:{marks:[2,4,5,2,5],written:16,
  read:[["Q1","2",true],["Q2","4",true],["Q3","5",true],["Q4","2",true],["Q5","5",true]],
  flags:[{q:"t",type:"t_arith",from:16,to:null,fr:"La somme des notes par question fait 18 mais le total écrit est 16.",ar:"مجموع نقط الأسئلة هو 18 بينما المجموع المكتوب هو 16."}]},
 o:{marks:[2,4,5,3,5],written:19,read:[["Q1","2",true],["Q2","4",true],["Q3","5",true],["Q4","3",true],["Q5","5",true]],flags:[]},
};
