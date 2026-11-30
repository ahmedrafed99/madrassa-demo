/* ---------- render ---------- */
const devToggle = () => `<div class="devseg" role="group" aria-label="${t("v_view")}">${["web","mobile"].map(k=>`<button aria-pressed="${S.dev===k}" onclick="setDev('${k}')">${t(k==="web"?"v_web":"v_mob")}</button>`).join("")}</div>`;
const roleOpts = () => ROLES.map(k=>`<option value="${k}" ${S.role===k?"selected":""}>${t(k)}</option>`).join("");
function render(){
  const mob=!EMBED&&S.dev==="mobile";
  document.body.classList.toggle("embed",EMBED);
  document.body.classList.toggle("client",!!CLIENT);
  clientGuard();
  applyBrand(sch());
  if(mob&&document.getElementById("phoneframe")) return;   /* keep the iframe alive; it syncs through localStorage */
  if(mob){
    document.getElementById("app").innerHTML=`<header class="shell">${brandMark(t("poc"))}<div class="grow"></div>${devToggle()}</header>
    <div class="stage"><div class="phoneframe"><iframe id="phoneframe" src="index.html?m=1${CLIENT?"&client="+CLIENT:""}" title="${t("v_mob")}"></iframe></div>${CLIENT?"":`<p class="label">390 × 844 · same app, same data, live</p>`}</div>`;
    return;
  }
  if(document.getElementById("modal") && S.modal && S.modal.mode!=="del") S.modal.data={...S.modal.data,...readForm()};
  const ae=document.activeElement, aid=ae&&ae.id, ss=ae&&ae.selectionStart;
  document.documentElement.lang=S.lang; document.documentElement.dir=S.lang==="ar"?"rtl":"ltr";
  tsEnsure(); fmEnsure();
  let body = S.role==="sa"?`<main>${vSuper()}</main>`: S.role==="ad"?vAdmin(): S.role==="pa"?`<main>${vParent()}</main>`: S.role==="el"?`<main>${vStudentRole()}</main>`: `<main>${vTeacher()}</main>`;
  if(EMBED){
    const nav=mNav();
    document.getElementById("app").innerHTML=`
    <header class="shell">${brandMark()}<div class="grow"></div>
      <select aria-label="Role (dev)" onchange="go({role:this.value,view:'list',mv:'',at:null,av:'dash',q:'',fc:'',page:1})">${roleOpts()}</select>
      <button class="hbtn lang" onclick="go({lang:S.lang==='fr'?'ar':'fr'})" aria-label="Langue">${ic("globe")}${S.lang==="fr"?"ع":"Fr"}</button></header>
    ${S.role==="ad"?vAdmin():S.role==="sa"?`<main>${vSuper()}</main>`:body}${nav}${vModal()}${vTsModal()}`;
    if(S.tm){ tsFocus(aid); }
    tsRibbonScroll();
    saveNav();
    return;
  }
  document.getElementById("app").innerHTML=`
  <header class="shell">${brandMark(t("poc"))}<div class="grow"></div>
    ${EMBED?"":devToggle()}${CLIENT?"":tag(t("simBadge"),"on-dark")}
    ${mySchools().length>1?`<select aria-label="${t("schoolCol")}" onchange="go({school:this.value,view:'list',copy:null,cl:{cid:'',sid:''},q:'',fc:'',page:1})" ${S.role==="sa"?"disabled":""}>
      ${mySchools().map(s=>`<option value="${s.id}" ${s.id===S.school?"selected":""}>${esc(s.name)}</option>`).join("")}</select>`:""}
    <button class="hbtn" onclick="resetDemo()" title="${t("reset")}" aria-label="${t("reset")}">${ic("reset")}</button>
    <button class="hbtn lang" onclick="go({lang:S.lang==='fr'?'ar':'fr'})">${ic("globe")}${S.lang==="fr"?"العربية":"Français"}</button></header>
  <div class="tabs" role="tablist">${ROLES.map(k=>`<button class="tab" role="tab" aria-selected="${S.role===k}" onclick="go({role:'${k}',view:'list',mv:'',at:null,q:'',fc:'',page:1})">${t(k)}</button>`).join("")}</div>
  ${body}${vModal()}${vTsModal()}`;
  if(S.tm){ tsFocus(aid); }
  else if(S.modal){ const m=document.getElementById("modal"); const bad=m&&m.querySelector(".invalid"); const el=bad||(m&&m.querySelector("[data-f]"));
    if(el && (!aid||!m.contains(document.getElementById(aid)))) el.focus(); else if(aid&&document.getElementById(aid)) document.getElementById(aid).focus(); }
  else if(aid){ const el=document.getElementById(aid); if(el){ el.focus(); try{ if(ss!=null) el.setSelectionRange(ss,ss); }catch(e){} } }
  tsRibbonScroll();
  saveNav();
}
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ if(S.tm) tsCloseTm(); else if(S.modal) closeModal(); } });
let navY=0; try{ navY=(JSON.parse(sessionStorage.getItem(NAV_KEY))||{}).y||0; }catch(e){}
render();
if(navY) window.scrollTo(0,navY);
