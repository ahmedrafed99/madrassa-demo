/* ---------- icons (16px, stroke) ---------- */
const IC = {
 add:'<path d="M8 2v12M2 8h12"/>', check:'<path d="M3 8.5l3.5 3.5L13 4.5"/>',
 warn:'<path d="M8 1.8L14.8 14H1.2z"/><path d="M8 6.5v3.5M8 11.8v.4"/>',
 left:'<path d="M14 8H2M6.5 3.5L2 8l4.5 4.5"/>', right:'<path d="M2 8h12M9.5 3.5L14 8l-4.5 4.5"/>',
 scan:'<path d="M2 5.5V2h3.5M10.5 2H14v3.5M14 10.5V14h-3.5M5.5 14H2v-3.5M2 8h12"/>',
 send:'<path d="M14.5 1.5L7 9M14.5 1.5L10 14.5l-3-5.5-5.5-3z"/>',
 globe:'<circle cx="8" cy="8" r="6.2"/><path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4"/>',
 circle:'<circle cx="8" cy="8" r="5.5"/>', dot:'<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/>',
 done:'<circle cx="8" cy="8" r="6"/><path d="M5 8.2l2 2L11 6"/>',
 edit:'<path d="M2 14l.7-3.3L11 2.4 13.6 5 5.3 13.3zM9.5 4l2.5 2.5"/>',
 trash:'<path d="M2.5 4.5h11M6 4.5V2.5h4v2M4 4.5l.6 9h6.800l.6-9M7 7v4M9 7v4"/>',
 search:'<circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4 4"/>',
 close:'<path d="M3 3l10 10M13 3L3 13"/>',
 open:'<path d="M9 2h5v5M14 2L7 9M12 9v5H2V4h5"/>',
 reset:'<path d="M13 8a5 5 0 1 1-1.6-3.7"/><path d="M12.6 1.8v3h-3"/>',
 dash:'<path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/>',
 classes:'<path d="M2 3h5a2 2 0 012 2v8a2 2 0 00-2-2H2zM14 3H9a2 2 0 00-2 2v8a2 2 0 012-2h5z"/>',
 teachers:'<circle cx="8" cy="5" r="3"/><path d="M2.5 14a5.5 5.5 0 0111 0"/>',
 students:'<circle cx="5.500" cy="5.500" r="2.500"/><circle cx="11.500" cy="6" r="2"/><path d="M1 13.500a4.500 4.500 0 019 0M10 10.500a4 4 0 015 3"/>',
 prev:'<path d="M10 3L5 8l5 5"/>', next:'<path d="M6 3l5 5-5 5"/>',
 down:'<path d="M3 6l5 5 5-5"/>',
 book:'<path d="M3 2h8a2 2 0 012 2v10H5a2 2 0 01-2-2zM3 12a2 2 0 012-2h8"/>', chat:'<path d="M2 3h12v8H7l-3 3v-3H2z"/>',
 clock:'<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.500 1.500"/>', inbox:'<path d="M2 9.500l2-6h8l2 6v4H2zM2 9.500h3.500l.5 1.500h4l.5-1.500H14"/>',
};
const ic = (n,c="") => `<svg class="i ${c}" viewBox="0 0 16 16" aria-hidden="true">${IC[n]}</svg>`;
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
