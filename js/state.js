/* ---------- mode ---------- */
const QS = new URLSearchParams(location.search);
/* dev only: Web/Mobile toggle. Mobile shows this same app in a phone-sized iframe (?m=1) so media queries and the layout react like on a phone. */
/* a real phone (narrow screen) gets the app itself, never a phone frame inside the phone */
const EMBED = QS.has("m") || (()=>{ try{ return matchMedia("(max-width: 640px)").matches; }catch(e){ return false; } })();
/* client demo: ?client=<brand key> (e.g. ?client=mm) shows one client's schools only, without the platform owner
   (no Super-admin, no other clients in the school list, no dev badge). Opens on the parent, in the phone view. */
/* window.DEFAULT_CLIENT is set only in the published copy (tools/deploy-pages.sh), so the public site is always a client demo */
const CLIENT = window.DEFAULT_CLIENT || ((k=>k&&BRANDS[k]?k:null)(QS.get("client")));   /* the published copy ignores ?client= */
const ROLES = CLIENT ? ["ad","te","el","pa"] : ["sa","ad","te","el","pa"];
const mySchools = () => { const l=CLIENT?DB.schools.filter(s=>s.brand===CLIENT):DB.schools; return l.length?l:DB.schools; };
const DEV_KEY = "madrassa-dev"+(CLIENT?"-client":"");
function clientGuard(){ const l=mySchools(); if(!l.find(x=>x.id===S.school)) S.school=l[0].id; if(!ROLES.includes(S.role)) S.role=CLIENT?"pa":"sa"; }

/* ---------- state ---------- */
const S = { lang:"fr", role:CLIENT?"pa":"sa", school:mySchools()[0].id, av:"dash", view:"list", copy:null, teClass:null, step:1, busy:false, dec:{}, sent:null, hover:null,
            q:"", fc:"", page:1, modal:null, ts:{view:"week",date:TS_NOW.d,cls:"",err:""}, tm:null, cl:{cid:"",sid:""}, at:null, mv:"", child:"", hl:"", hw:{cid:"",wk:""}, mg:{open:"",t:"",st:"",q:""},
            dev:(()=>{ const d=CLIENT?"mobile":"web"; try{ return localStorage.getItem(DEV_KEY)||d; }catch(e){ return d; } })() };
function setDev(v){ S.dev=v; try{ localStorage.setItem(DEV_KEY,v); }catch(e){} render(); }
window.addEventListener("storage",e=>{ if(e.key===KEY&&e.newValue){ try{ DB=JSON.parse(e.newValue); render(); }catch(err){} } });

/* ---------- keep page + scroll across (hard) refresh ---------- */
const NAV_KEY="madrassa-nav-v1"+(CLIENT?"-"+CLIENT:""),NAV_FIELDS=["lang","role","school","av","view","copy","teClass","step","q","fc","page","ts","cl","at","mv","child","hw","mg"];
try{ const n=JSON.parse(sessionStorage.getItem(NAV_KEY)); if(n&&n.s){ NAV_FIELDS.forEach(k=>{ if(n.s[k]!==undefined) S[k]=n.s[k]; }); S.busy=false; } }catch(e){}
function saveNav(){ try{ const s={}; NAV_FIELDS.forEach(k=>s[k]=S[k]); sessionStorage.setItem(NAV_KEY,JSON.stringify({s,y:window.scrollY})); }catch(e){} }
try{ history.scrollRestoration="manual"; }catch(e){}
let navScrollT; window.addEventListener("scroll",()=>{ clearTimeout(navScrollT); navScrollT=setTimeout(saveNav,100); },{passive:true});
window.addEventListener("pagehide",saveNav);
const PS=10;
const t = k => (I18N[S.lang][k] ?? TSI18N[S.lang][k] ?? ATI18N[S.lang][k] ?? CLI18N[S.lang][k] ?? FMI18N[S.lang][k] ?? I18N.fr[k] ?? TSI18N.fr[k] ?? ATI18N.fr[k] ?? CLI18N.fr[k] ?? FMI18N.fr[k]);
const sch = () => DB.schools.find(s=>s.id===S.school) || mySchools()[0];
const fmt = n => String(n).replace(".",",");
const sum = a => a.reduce((x,y)=>x+y,0);
const subj = k => (SUBJECTS.find(s=>s.k===k)||{})[S.lang] || "—";
const lvl = k => t("lvl")[k] || k;
const cname = id => (sch().classes.find(c=>c.id===id)||{}).name || "—";
const tname = id => (sch().teachers.find(c=>c.id===id)||{}).name || "—";
const first = n => n.split(" ")[0];
function copyOf(stId){ const st=sch().students.find(x=>x.id===stId); return {...TPL[st.tpl],id:st.id,name:st.name}; }
const cur = () => copyOf(S.copy);
function demoMark(st){ let h=0; for(const ch of st.id) h=(h*31+ch.charCodeAt(0))>>>0; return 8+h%11; }
