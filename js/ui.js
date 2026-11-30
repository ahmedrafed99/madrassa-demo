/* ---------- components ---------- */
const tag = (txt,kind="") => `<span class="tag ${kind}">${esc(txt)}</span>`;
const btn = (txt,onclick,{kind="",sm=false,icon="",dis=false}={}) => `<button class="btn ${kind} ${sm?"sm":""}" ${dis?"disabled":""} onclick="${onclick}">${txt}${icon?ic(icon):""}</button>`;
const crumbs = items => `<nav class="crumbs">${items.map(x=>x.on?`<a onclick="${x.on}">${esc(x.t)}</a>`:`<span>${esc(x.t)}</span>`).join("<span>/</span>")}</nav>`;
const iconBtn = (icon,label,onclick,extra="") => `<button class="icon-btn ${extra}" title="${esc(label)}" aria-label="${esc(label)}" onclick="${onclick}">${ic(icon)}</button>`;
const rowActions = (kind,id) => `<td class="action">${iconBtn("edit",t("edit"),`openModal('${kind}','${id}')`)}${iconBtn("trash",t("del"),`askDelete('${kind}','${id}')`,"del")}</td>`;
const emptyRow = (cols) => `<tr><td colspan="${cols}" class="empty">${t("noResults")}</td></tr>`;
function toolbar(withFilter,addKind){
  const s=sch();
  return `<div class="toolbar"><label class="search">${ic("search")}<input id="q" type="search" value="${esc(S.q)}" placeholder="${t("search")}" oninput="setQ(this.value)" aria-label="${t("search")}"></label>
   ${withFilter?`<select id="fc" class="ctl" onchange="setFc(this.value)" aria-label="${t("classLbl")}"><option value="">${t("allClasses")}</option>${s.classes.map(c=>`<option value="${c.id}" ${S.fc===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select>`:""}
   ${btn(t("add_"+addKind),`openModal('${addKind}')`,{icon:"add"})}</div>`;
}
function pager(n){
  const pages=Math.max(1,Math.ceil(n/PS)); S.page=Math.min(S.page,pages);
  const a=n?(S.page-1)*PS+1:0, b=Math.min(n,S.page*PS), rtl=S.lang==="ar";
  return `<div class="pager"><span>${t("pageOf")(a,b,n)}</span><div class="pn"><span>${S.page} / ${pages}</span>
    <button class="icon-btn" title="${t("prev")}" aria-label="${t("prev")}" ${S.page<=1?"disabled":""} onclick="setPage(${S.page-1})">${ic(rtl?"next":"prev")}</button>
    <button class="icon-btn" title="${t("next")}" aria-label="${t("next")}" ${S.page>=pages?"disabled":""} onclick="setPage(${S.page+1})">${ic(rtl?"prev":"next")}</button></div></div>`;
}
const page = rows => { S.page=Math.max(1,Math.min(S.page,Math.ceil(rows.length/PS)||1)); return rows.slice((S.page-1)*PS,S.page*PS); };
