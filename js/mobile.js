/* ---------- mobile shell: bottom tab bar (shown only inside the phone preview / on a phone) ---------- */
/* [key, icon, label, badge]. Parent and student open on the timetable; the parent also has Messages. */
function mItems(){
  if(S.role==="el") return [["tt","clock",t("tt_nav")],["hw","book",t("fm_hw")],["abs","warn",t("absences")]];
  if(S.role==="pa") return [["tt","clock",t("tt_nav")],["hw","book",t("fm_hw")],["msg","chat",t("fm_msg"),fmUnread()],["abs","warn",t("absences")]];
  if(S.role==="ad") return [["dash","dash",t("home")],["cl","classes",t("cl_nav")],["hw","book",t("fm_hw")],["msg","chat",t("fm_msg")],["just","inbox",t("just")]];
  if(S.role==="te") return [["cl","classes",t("cl_te")],["hw","book",t("fm_hw")],["msg","chat",t("fm_msg"),fmUnread()],["exam","scan",t("exams")]];
  return [];
}
function mNav(){
  const it=mItems(); if(it.length<2) return "";
  const cur = S.role==="ad" ? S.av : S.role==="te" ? (["exam","hw","msg"].includes(S.mv)?S.mv:"cl") : (S.mv || "tt");
  return `<nav class="bnav" aria-label="Navigation">${it.map(([k,i,l,b])=>`<button class="${cur===k?"on":""}" onclick="${S.role==="ad"?`setAV('${k}')`:`fmTab('${k}')`}" aria-current="${cur===k}"><span class="bi">${ic(i)}${fmBdg(b)}</span><span>${esc(l)}</span></button>`).join("")}</nav>`;
}
