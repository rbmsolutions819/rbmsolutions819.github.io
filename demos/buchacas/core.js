/* Buchacas Sports Bar · motor de la demostración (reservas, tarjeta de cliente frecuente y panel).
   Lo usan las tres versiones de la página; cada una pone su propio diseño.
   Todo se guarda en este navegador: es una demostración, no llega nada al bar. */
(() => {
"use strict";
const V = (document.currentScript && document.currentScript.dataset.v) || "1";
const K = s => "bu" + V + "_" + s;
const TEL_BAR = "50683345009";
const CLAVE = "demo1234";
const META = 8;            // sellos para el premio
const PREMIO = "1 hora de pool gratis";

const TIPOS = [
  { id: "pool", nombre: "Pool", ic: "🎱", rec: ["Mesa 1", "Mesa 2", "Mesa 3", "Mesa 4", "Mesa 5", "Mesa 6", "Mesa 7", "Mesa 8", "Exclusiva 1.er piso", "Exclusiva 2.º piso"], nota: "8 mesas en el salón y 2 exclusivas cerradas con aire acondicionado." },
  { id: "dardos", nombre: "Dardos", ic: "🎯", rec: ["Diana 1", "Diana 2"], nota: "Dianas electrónicas, hasta 8 personas." },
  { id: "tejo", nombre: "Tejo", ic: "🥏", rec: ["Cancha de tejo"], nota: "Cancha para grupos, hasta 10 personas." },
  { id: "futbolin", nombre: "Futbolín", ic: "⚽", rec: ["Futbolín"], nota: "Partidos de 2 contra 2." },
  { id: "mesa", nombre: "Mesa para partido", ic: "📺", rec: ["Mesa frente a pantallas"], nota: "Para ver el partido con su grupo." }
];
// Horario: L a S de 3 p. m. a 12 a. m.; domingos de 3 p. m. a 10 p. m.
const horasDe = d => { const fin = d.getDay() === 0 ? 22 : 24; const h = []; for (let x = 15; x < fin; x++) h.push(x); return h; };
const h12 = h => { const x = h % 24; const s = x >= 12 ? "p. m." : "a. m."; const y = x % 12 || 12; return `${y}:00 ${s}`; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const deIso = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fechaLarga = s => { const d = deIso(s); return `${["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d.getDay()]} ${d.getDate()} de ${["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][d.getMonth()]}`; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lee = (k, def) => { try { const v = JSON.parse(localStorage.getItem(K(k))); return v ?? def; } catch { return def; } };
const guarda = (k, v) => { try { localStorage.setItem(K(k), JSON.stringify(v)); } catch {} };
const telLimpio = t => String(t || "").replace(/\D/g, "").slice(-8);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Ocupación de ejemplo: fija por fecha, más llena viernes y sábado de noche
function ejemploOcupado(fecha, tipo, rec, h) {
  let x = 2166136261; const s = fecha + "|" + tipo + "|" + rec + "|" + h; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; x = (x ^ (x >>> 12)) >>> 0;
  const d = deIso(fecha).getDay(); let p = 0.22 + (h >= 19 ? 0.2 : 0) + ((d === 5 || d === 6) ? 0.18 : 0) + (d === 2 && (tipo === "pool" || tipo === "dardos") && h >= 19 ? 0.35 : 0);
  return (x % 1000) / 1000 < p;
}
const reservas = () => lee("reservas", []);
// cierres para torneos o eventos: los crea el panel del bar (solo administradores)
function cierresDia(fecha) { const d = deIso(fecha).getDay(); return lee("cierres", []).filter(c => c.semanal ? c.dow === d && fecha >= c.desdeFecha : c.fecha === fecha); }
function cierreDe(fecha, rec, h) { return cierresDia(fecha).find(c => c.recs.includes(rec) && h >= c.desde && (c.hasta == null || h < c.hasta)); }
const POOL10 = ["Mesa 1", "Mesa 2", "Mesa 3", "Mesa 4", "Mesa 5", "Mesa 6", "Mesa 7", "Mesa 8", "Exclusiva 1.er piso", "Exclusiva 2.º piso"];
const recsTxt = rs => POOL10.every(m => rs.includes(m)) ? "Todas las mesas de pool" + (rs.length > 10 ? " y " + rs.filter(r => !POOL10.includes(r)).join(", ") : "") : rs.join(", ");
const corto = m => m.length > 12 ? m.split(" ")[0] : m;
function ocupado(fecha, tipo, rec, h) {
  if (cierreDe(fecha, rec, h)) return true;
  if (lee("bloqueos", []).some(b => b.fecha === fecha && b.rec === rec)) return true;   // mesa bloqueada desde el panel
  if (ejemploOcupado(fecha, tipo, rec, h)) return true;
  return reservas().some(r => r.estado !== "cancelada" && r.fecha === fecha && r.tipo === tipo && r.rec === rec && h >= r.h && h < r.h + r.dur);
}
function pasada(fecha, h) { const n = new Date(); return fecha === iso(n) && h <= n.getHours(); }

// ---------- estilos base del motor ----------
const css = `
.bu-modal{position:fixed;inset:0;z-index:999;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.6);backdrop-filter:blur(4px)}
.bu-modal.on{display:flex}
.bu-hoja{width:min(560px,100%);max-height:92svh;overflow:auto;background:var(--bu-card,#16181d);color:var(--bu-fg,#f4f4f4);border-radius:22px 22px 0 0;padding:22px 20px 28px;font-family:var(--bu-font,system-ui);box-shadow:0 -20px 60px rgba(0,0,0,.4)}
@media (min-width:700px){.bu-modal{align-items:center}.bu-hoja{border-radius:22px}}
.bu-hoja h3{font:700 22px var(--bu-tit,var(--bu-font,system-ui));margin:0 0 4px}
.bu-hoja p{margin:6px 0;color:var(--bu-mut,#a9adb7);font-size:14.5px;line-height:1.5}
.bu-x{float:right;background:none;border:0;color:inherit;font-size:26px;line-height:1;cursor:pointer;opacity:.7}
.bu-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:var(--bu-rad,12px);padding:13px 18px;font:700 15px var(--bu-font,system-ui);cursor:pointer;background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111);text-decoration:none}
.bu-btn.sec{background:transparent;color:inherit;border:1.5px solid var(--bu-line,rgba(255,255,255,.2))}
.bu-btn.wa{background:#1fae5b;color:#fff}
.bu-btn[disabled]{opacity:.45;cursor:not-allowed}
.bu-campo{display:grid;gap:6px;margin-top:12px;font-size:13px;font-weight:600;color:var(--bu-mut,#a9adb7)}
.bu-campo input,.bu-campo select{font:500 16px var(--bu-font,system-ui);padding:12px 13px;border-radius:10px;border:1.5px solid var(--bu-line,rgba(255,255,255,.18));background:var(--bu-in,rgba(255,255,255,.04));color:var(--bu-fg,#f4f4f4)}
.bu-campo select option{color:#111}
.bu-err{color:#ff6b6b;font-size:13.5px;min-height:18px;margin-top:8px}
.bu-fila{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.bu-fila>*{flex:1 1 140px}
.bu-codigo{font:800 34px var(--bu-tit,var(--bu-font,system-ui));letter-spacing:.08em;text-align:center;margin:12px 0;padding:14px;border-radius:14px;background:var(--bu-in,rgba(255,255,255,.05));border:1.5px dashed var(--bu-line,rgba(255,255,255,.25))}
.bu-res{display:grid;gap:4px;margin:12px 0;padding:14px;border-radius:14px;background:var(--bu-in,rgba(255,255,255,.05));font-size:15px}
.bu-res b{color:var(--bu-fg,#fff)}
.bu-tabs{display:flex;gap:6px;margin:14px 0 4px;flex-wrap:wrap}
.bu-tabs button{flex:1;padding:10px;border-radius:10px;border:1.5px solid var(--bu-line,rgba(255,255,255,.2));background:none;color:inherit;font:600 14px var(--bu-font,system-ui);cursor:pointer}
.bu-tabs button.on{background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111);border-color:transparent}
.bu-lista{display:grid;gap:8px;margin-top:12px}
.bu-it{display:grid;grid-template-columns:1fr auto;gap:6px 10px;padding:12px;border-radius:12px;background:var(--bu-in,rgba(255,255,255,.05));font-size:14px}
.bu-it small{color:var(--bu-mut,#a9adb7)}
.bu-it .acc{display:flex;gap:6px;grid-column:1/-1}
.bu-it .acc button{flex:1;padding:8px;border-radius:9px;border:1px solid var(--bu-line,rgba(255,255,255,.2));background:none;color:inherit;font:600 13px var(--bu-font,system-ui);cursor:pointer}
.bu-est{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.08);align-self:start}
.bu-est.llego{background:#1fae5b;color:#fff}.bu-est.cancelada{background:#7a2b2b;color:#fff}
.bu-toast{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translate(-50%,-30px);opacity:0;z-index:1000;background:#111;color:#fff;padding:12px 18px;border-radius:12px;font:600 14px var(--bu-font,system-ui);transition:.3s;pointer-events:none;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.bu-toast.on{opacity:1;transform:translate(-50%,0)}
/* disponibilidad */
.bu-dias{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}
.bu-dias::-webkit-scrollbar{display:none}
.bu-dias button{flex:0 0 auto;min-width:64px;padding:10px 8px;border-radius:var(--bu-rad,12px);border:1.5px solid var(--bu-line,rgba(255,255,255,.18));background:var(--bu-in,transparent);color:inherit;font:600 13px var(--bu-font,system-ui);cursor:pointer;text-align:center;line-height:1.2}
.bu-dias button b{display:block;font-size:20px}
.bu-dias button.on{background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111);border-color:transparent}
.bu-tipos{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 12px;scrollbar-width:none}
.bu-tipos::-webkit-scrollbar{display:none}
.bu-tipos button{flex:0 0 auto;padding:9px 14px;border-radius:999px;border:1.5px solid var(--bu-line,rgba(255,255,255,.18));background:none;color:inherit;font:600 14px var(--bu-font,system-ui);cursor:pointer}
.bu-tipos button.on{background:var(--bu-fg,#fff);color:var(--bu-bg,#111);border-color:transparent}
.bu-nota{font-size:13.5px;color:var(--bu-mut,#a9adb7);margin:0 0 10px}
.bu-ev{display:flex;flex-direction:column;gap:2px;margin:0 0 12px;padding:11px 14px;border-radius:12px;border:1.5px solid #e0a500;background:rgba(255,194,26,.12);font-size:13.5px}
.bu-ev b{font-size:15px}.bu-mh-ev{margin:8px 0 0;font-size:13px;font-weight:600;color:#c98a00}
.bu-m.cerrada .bu-m-borde{stroke:#e0a500;stroke-dasharray:5 3}.bu-m.cerrada .bu-m-l{fill:#e0a500}
.bu-mh-h span.oc.ev{text-decoration:none;border:1.5px dashed #e0a500;color:#c98a00}
.bu-grid{overflow-x:auto;border-radius:14px;border:1.5px solid var(--bu-line,rgba(255,255,255,.14))}
.bu-grid table{border-collapse:collapse;min-width:100%;font:600 12.5px var(--bu-font,system-ui)}
.bu-grid th,.bu-grid td{padding:0;border-bottom:1px solid var(--bu-line,rgba(255,255,255,.1));text-align:center}
.bu-grid th{padding:8px 6px;color:var(--bu-mut,#a9adb7);font-weight:600;white-space:nowrap}
.bu-grid th.r{text-align:left;position:sticky;left:0;background:var(--bu-card,#16181d);color:var(--bu-fg,#fff);padding:10px 12px;z-index:1}
.bu-grid td button{width:54px;height:40px;margin:3px;border-radius:9px;border:0;cursor:pointer;font:700 12px var(--bu-font,system-ui);background:var(--bu-libre,rgba(46,204,113,.18));color:var(--bu-libre-fg,#55e08f)}
.bu-grid td button.oc{background:var(--bu-oc,rgba(255,255,255,.05));color:var(--bu-mut,#6c707a);cursor:not-allowed;text-decoration:line-through}
.bu-grid td button.sel{background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111)}

.bu-croquis{border-radius:16px;background:var(--bu-plano,#0f1114);border:1.5px solid var(--bu-line,rgba(255,255,255,.14));padding:6px;margin-bottom:12px}
.bu-croquis svg{display:block;width:100%;height:auto;max-height:70svh}
.bu-z{fill:var(--bu-piso,#1a1c21);stroke:var(--bu-line,rgba(255,255,255,.2));stroke-width:1.5}
.bu-z.exc{fill:var(--bu-exc,rgba(255,106,26,.08));stroke:var(--bu-acc,#ff6a1a);stroke-dasharray:5 4}
.bu-z-t{font:700 8.5px var(--bu-font,system-ui);letter-spacing:.08em;fill:var(--bu-mut,#a9adb7)}
.bu-z-s{font:600 8px var(--bu-font,system-ui);fill:var(--bu-mut,#8a8f99)}
.bu-barra{fill:#6b4423;stroke:#3a240f}.bu-tv{fill:#2b8be8}
.bu-vidrio{stroke:#8fd3ff;stroke-width:3;opacity:.8}.bu-puerta{stroke:var(--bu-acc,#ff6a1a);stroke-width:4;stroke-linecap:round}.bu-esc{fill:none;stroke:var(--bu-mut,#a9adb7);stroke-width:1.5}
.bu-m{cursor:pointer;transform-box:fill-box;transform-origin:center;outline:none}
.bu-m-borde{fill:#8a5a2b;stroke:#4a2e12;stroke-width:1}
.bu-m-n{fill:rgba(0,0,0,.55)}.bu-m-t{font:800 11px var(--bu-font,system-ui);fill:#fff}
.bu-m-l{font:700 8px var(--bu-font,system-ui);fill:var(--bu-libre-fg,#55e08f)}
.bu-m.lleno{opacity:.45}.bu-m.lleno .bu-m-l{fill:var(--bu-mut,#a9adb7)}
.bu-m:hover .bu-m-borde,.bu-m:focus-visible .bu-m-borde{stroke:var(--bu-acc,#ff6a1a);stroke-width:2}
.bu-m.sel .bu-m-borde{stroke:var(--bu-acc,#ff6a1a);stroke-width:3.5;filter:drop-shadow(0 0 6px var(--bu-acc,#ff6a1a))}
.bu-m.sel .bu-m-n{fill:var(--bu-acc,#ff6a1a)}
.bu-mh{border:1.5px solid var(--bu-line,rgba(255,255,255,.14));border-radius:14px;padding:14px}
.bu-mh.vacio{text-align:center;color:var(--bu-mut,#a9adb7);font-size:14px;border-style:dashed}
.bu-mh-cab b{display:block;font:800 17px var(--bu-tit,var(--bu-font,system-ui));color:var(--bu-fg,#fff)}
.bu-mh-cab span{font-size:12.5px;color:var(--bu-mut,#a9adb7)}
.bu-mh-h{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:7px;margin-top:12px}
.bu-mh-h button,.bu-mh-h span{border:0;border-radius:9px;padding:10px 4px;font:700 13px var(--bu-font,system-ui);text-align:center}
.bu-mh-h button{cursor:pointer;background:var(--bu-libre,rgba(46,204,113,.18));color:var(--bu-libre-fg,#55e08f)}
.bu-mh-h button.sel{background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111)}
.bu-mh-h span.oc{background:var(--bu-oc,rgba(255,255,255,.05));color:var(--bu-mut,#6c707a);text-decoration:line-through}
.bu-horas{display:grid;border:1.5px solid var(--bu-line,rgba(255,255,255,.14));border-radius:14px;overflow:hidden}
.bu-hr{display:grid;grid-template-columns:86px 1fr;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--bu-line,rgba(255,255,255,.1))}
.bu-hr:last-child{border:0}
.bu-hr-t{font:700 13.5px var(--bu-font,system-ui);color:var(--bu-fg,#fff);white-space:nowrap}
.bu-hr-c{display:flex;flex-wrap:wrap;gap:6px}
.bu-hr-c button{border:0;border-radius:9px;padding:8px 11px;font:700 13px var(--bu-font,system-ui);cursor:pointer;background:var(--bu-libre,rgba(46,204,113,.18));color:var(--bu-libre-fg,#55e08f)}
.bu-hr-c button.sel{background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111)}
.bu-hr-c em{font-style:normal;font-size:13px;color:var(--bu-mut,#a9adb7)}
.bu-hr.lleno .bu-hr-t{color:var(--bu-mut,#a9adb7)}
.bu-ley{display:flex;gap:16px;font-size:12.5px;color:var(--bu-mut,#a9adb7);margin-top:10px;flex-wrap:wrap}
.bu-ley i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:6px;vertical-align:-1px}
/* tarjeta */
.bu-tj{border-radius:20px;padding:20px;background:var(--bu-tj-bg,linear-gradient(135deg,#1b1d22,#2a1a12));color:var(--bu-tj-fg,#fff);box-shadow:0 20px 50px -20px rgba(0,0,0,.6);position:relative;overflow:hidden}
.bu-tj-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.bu-tj-top small{display:block;font-size:11px;letter-spacing:.18em;text-transform:uppercase;opacity:.75}
.bu-tj-top b{display:block;font:800 21px var(--bu-tit,var(--bu-font,system-ui));margin-top:2px}
.bu-tj-num{font:700 13px ui-monospace,Menlo,monospace;opacity:.85;text-align:right}
.bu-sellos{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0 12px}
.bu-sello{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;border:2px dashed rgba(255,255,255,.3);font:800 15px var(--bu-font,system-ui);color:rgba(255,255,255,.5)}
.bu-sello.on{border:0;background:var(--bu-sello,radial-gradient(circle at 35% 30%,#fff 0 12%,#ff7a2a 13% 60%,#c2410c 61%));color:transparent;box-shadow:0 6px 14px -6px rgba(0,0,0,.6)}
.bu-sello.premio{border-style:solid;border-color:var(--bu-acc,#ff6a1a);color:var(--bu-acc,#ff6a1a);font-size:10px;text-align:center;line-height:1.1}
.bu-tj-pie{display:flex;justify-content:space-between;font-size:13px;opacity:.9;gap:10px}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

// ---------- piezas comunes ----------
const toastEl = Object.assign(document.createElement("div"), { className: "bu-toast" }); document.body.appendChild(toastEl);
let tT; const toast = m => { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => toastEl.classList.remove("on"), 2600); };
const modal = Object.assign(document.createElement("div"), { className: "bu-modal" });
modal.innerHTML = `<div class="bu-hoja" role="dialog" aria-modal="true"></div>`; document.body.appendChild(modal);
const hoja = $(".bu-hoja", modal);
const MO = () => window.Motion && !matchMedia("(prefers-reduced-motion: reduce)").matches ? window.Motion : null;
const abrir = html => { const ya = modal.classList.contains("on"); hoja.innerHTML = `<button class="bu-x" aria-label="Cerrar" data-bu-cerrar>×</button>` + html; modal.classList.add("on"); document.body.style.overflow = "hidden";
  const M = MO(); if (!M) return;
  if (!ya) { M.animate(modal, { opacity: [0, 1] }, { duration: .25 }); M.animate(hoja, { y: [80, 0], opacity: [0, 1] }, { type: "spring", stiffness: 320, damping: 28 }); }
  M.animate(hoja.querySelectorAll(".bu-lista > *, .bu-codigo, .bu-tj, .bu-seg span, .bu-chips button"), { opacity: [0, 1], y: [12, 0] }, { delay: M.stagger(.035), duration: .35 }); };
const cerrar = () => { const M = MO(); const fin = () => { modal.classList.remove("on"); modal.style.opacity = ""; hoja.style.transform = ""; document.body.style.overflow = ""; }; if (M && modal.classList.contains("on")) { M.animate(hoja, { y: [0, 60], opacity: [1, 0] }, { duration: .2 }); M.animate(modal, { opacity: [1, 0] }, { duration: .22 }).then(fin); } else fin(); };
modal.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-bu-cerrar]")) cerrar(); });
addEventListener("keydown", e => { if (e.key === "Escape") cerrar(); if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-bu-mesa]")) { e.preventDefault(); e.target.closest("[data-bu-mesa]").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
const waLink = t => `https://wa.me/${TEL_BAR}?text=${encodeURIComponent(t)}`;

// ---------- disponibilidad y reserva ----------
const estado = { fecha: iso(new Date()), tipo: "pool", rec: null, h: null, mesa: null };
(() => { const n = new Date(); if (n.getHours() >= horasDe(n).slice(-1)[0] - 1) { n.setDate(n.getDate() + 1); estado.fecha = iso(n); } })();
const tipoDe = id => TIPOS.find(t => t.id === id);

// ---------- croquis del salón (vista desde arriba) ----------
const MESAS_XY = { // x, y, ancho, alto  (viewBox 0 0 360 470)
  "Exclusiva 2.º piso": [150, 26, 96, 50],
  "Mesa 6": [140, 132, 46, 84], "Mesa 7": [212, 132, 46, 84], "Mesa 8": [284, 132, 46, 84],
  "Mesa 4": [176, 234, 46, 84], "Mesa 5": [248, 234, 46, 84],
  "Mesa 1": [140, 336, 46, 84], "Mesa 2": [212, 336, 46, 84], "Mesa 3": [284, 336, 46, 84],
  "Exclusiva 1.er piso": [44, 350, 46, 84]
};
function horasLibres(r) { return horasDe(deIso(estado.fecha)).filter(h => !pasada(estado.fecha, h) && !ocupado(estado.fecha, "pool", r, h)).length; }
function mesaSVG(r) {
  const [x, y, w, h] = MESAS_XY[r]; const exc = r.startsWith("Exclusiva"); const libres = horasLibres(r);
  const cie = cierresDia(estado.fecha).find(c => c.recs.includes(r)); const sel = estado.mesa === r; const num = exc ? (r.includes("1.er") ? "E1" : "E2") : r.replace("Mesa ", "");
  const fel = r.includes("1.er") ? "#3f9a52" : "#9fc0d3"; const b = 6;
  const bolsas = (w > h ? [[0, 0], [w / 2, 0], [w, 0], [0, h], [w / 2, h], [w, h]] : [[0, 0], [w, 0], [0, h / 2], [w, h / 2], [0, h], [w, h]]).map(([px, py]) => `<circle cx="${x + px + (px ? (px === w ? -b : 0) : b)}" cy="${y + py + (py ? (py === h ? -b : 0) : b)}" r="3.6" fill="#141414"/>`).join("");
  return `<g class="bu-m ${sel ? "sel" : ""} ${libres ? "" : "lleno"} ${cie && !libres ? "cerrada" : ""}" data-bu-mesa="${esc(r)}" role="button" tabindex="0" aria-label="${esc(r)}: ${libres ? libres + " horas libres" : "sin espacio"}">
    <rect class="bu-m-borde" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>
    <rect x="${x + b}" y="${y + b}" width="${w - 2 * b}" height="${h - 2 * b}" rx="2" fill="${fel}"/>${bolsas}
    <circle cx="${x + w / 2}" cy="${y + h / 2}" r="12" class="bu-m-n"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" class="bu-m-t">${num}</text>
    <text x="${x + w / 2}" y="${y + h + 13}" text-anchor="middle" class="bu-m-l">${libres ? libres + " h libres" : cie ? esc(corto(cie.motivo)) : "Lleno"}</text></g>`;
}
function croquisHTML() {
  return `<div class="bu-croquis"><svg viewBox="0 0 360 470" role="group" aria-label="Croquis del salón: toque una mesa">
    <rect x="128" y="8" width="140" height="92" rx="10" class="bu-z exc"/><text x="198" y="20" text-anchor="middle" class="bu-z-t">2.º PISO · EXCLUSIVA · A/C</text>
    <path d="M276 60h24v-8h10v-8h10v-8h10" class="bu-esc"/><text x="300" y="80" text-anchor="middle" class="bu-z-s">gradas</text>
    <rect x="10" y="108" width="340" height="352" rx="12" class="bu-z"/><text x="235" y="124" text-anchor="middle" class="bu-z-t">SALÓN PRINCIPAL</text>
    <rect x="22" y="132" width="26" height="160" rx="5" class="bu-barra"/><text x="35" y="216" text-anchor="middle" class="bu-z-s" transform="rotate(-90 35 216)">BARRA</text>
    <rect x="64" y="138" width="44" height="6" rx="2" class="bu-tv"/><rect x="64" y="236" width="44" height="6" rx="2" class="bu-tv"/><text x="86" y="160" text-anchor="middle" class="bu-z-s">pantallas</text>
    <rect x="26" y="318" width="96" height="136" rx="8" class="bu-z exc"/><path d="M122 322v128" class="bu-vidrio"/><text x="74" y="331" text-anchor="middle" class="bu-z-t">EXCLUSIVA</text><text x="74" y="342" text-anchor="middle" class="bu-z-s">1.er piso · vidrio · A/C</text>
    <path d="M170 460h60" class="bu-puerta"/><text x="200" y="454" text-anchor="middle" class="bu-z-s">entrada</text>
    ${Object.keys(MESAS_XY).map(mesaSVG).join("")}
  </svg></div>`;
}
function horasMesaHTML(hs) {
  const r = estado.mesa;
  if (!r) return `<div class="bu-mh vacio">Elija una mesa en el croquis.</div>`;
  const exc = r.startsWith("Exclusiva");
  return `<div class="bu-mh" data-bu-mh><div class="bu-mh-cab"><b>${esc(r)}</b><span>${exc ? "Sala cerrada con aire acondicionado" : "Salón principal"} · ${fechaLarga(estado.fecha)}</span></div>${(() => { const c = cierresDia(estado.fecha).find(c => c.recs.includes(r)); return c ? `<p class="bu-mh-ev">${esc(c.motivo)}: esta mesa no se puede reservar desde las ${h12(c.desde)}${c.hasta == null ? "" : ` hasta las ${h12(c.hasta)}`}</p>` : ""; })()}
    <div class="bu-mh-h">${hs.map(h => { const oc = pasada(estado.fecha, h) || ocupado(estado.fecha, "pool", r, h); const sel = estado.rec === r && estado.h === h;
      return oc ? `<span class="oc ${cierreDe(estado.fecha, r, h) ? "ev" : ""}">${h12(h)}</span>` : `<button type="button" class="${sel ? "sel" : ""}" data-bu-slot="${esc(r)}|${h}">${h12(h)}</button>`; }).join("")}</div></div>`;
}
function pintarDisp() {
  $$("[data-bu=disp]").forEach(box => {
    const hoy = new Date(); const dias = []; for (let i = 0; i < 8; i++) { const d = new Date(hoy); d.setDate(hoy.getDate() + i); dias.push(d); }
    const t = tipoDe(estado.tipo); const d0 = deIso(estado.fecha); const hs = horasDe(d0);
    box.innerHTML = `
      <div class="bu-dias" role="tablist" aria-label="Día">${dias.map((d, i) => `<button type="button" data-bu-dia="${iso(d)}" class="${iso(d) === estado.fecha ? "on" : ""}">${i === 0 ? "Hoy" : i === 1 ? "Mañana" : DIAS[d.getDay()]}<b>${d.getDate()}</b>${MESES[d.getMonth()]}</button>`).join("")}</div>
      <div class="bu-tipos" role="tablist" aria-label="Actividad">${TIPOS.map(x => `<button type="button" data-bu-tipo="${x.id}" class="${x.id === estado.tipo ? "on" : ""}">${x.nombre}</button>`).join("")}</div>
      <p class="bu-nota">${esc(t.nota)} ${t.id === "pool" ? "Toque una mesa en el croquis para ver sus horas libres." : "Toque una opción libre para reservarla."}</p>
      ${cierresDia(estado.fecha).map(c => `<div class="bu-ev"><b>${esc(c.motivo)}</b><span>${c.semanal ? "Todos los " + ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"][c.dow] : fechaLarga(estado.fecha)} desde las ${h12(c.desde)}${c.hasta == null ? "" : ` hasta las ${h12(c.hasta)}`}: ${esc(recsTxt(c.recs).replace(/^Todas/, "todas"))} quedan cerradas para reservas. ¡Venga a jugar o a verlo!</span></div>`).join("")}
      ${t.id === "pool" ? croquisHTML() + horasMesaHTML(hs) : `<div class="bu-horas">${hs.map(h => { const pas = pasada(estado.fecha, h); const libres = pas ? [] : t.rec.filter(r => !ocupado(estado.fecha, t.id, r, h)); return `<div class="bu-hr ${libres.length ? "" : "lleno"}"><span class="bu-hr-t">${h12(h)}</span><div class="bu-hr-c">${libres.length ? libres.map(r => { const sel = estado.rec === r && estado.h === h; return `<button type="button" class="${sel ? "sel" : ""}" data-bu-slot="${esc(r)}|${h}" aria-label="Reservar ${esc(r)} a las ${h12(h)}">${sel ? "✓ " : ""}${esc(t.rec.length > 1 ? r : "Libre")}</button>`; }).join("") : `<em>${pas ? "Ya pasó" : "Todo ocupado"}</em>`}</div></div>`; }).join("")}</div>`}
      `;
  });
  $$("[data-bu=sel]").forEach(el => {
    el.innerHTML = estado.rec ? `<b>${esc(estado.rec)}</b> · ${fechaLarga(estado.fecha)} · ${h12(estado.h)}` : "Elija una hora libre en la tabla de disponibilidad.";
  });
  $$("[data-bu=hoy-libres]").forEach(el => {
    const f = iso(new Date()); const hs = horasDe(new Date()).filter(h => !pasada(f, h));
    const libres = TIPOS[0].rec.filter(r => hs.some(h => !ocupado(f, "pool", r, h))).length;
    el.textContent = !hs.length ? "Hoy ya cerramos · reserve para mañana" : libres ? `${libres} de ${TIPOS[0].rec.length} mesas con espacio hoy` : "Hoy está lleno · reserve para mañana";
  });
}

document.addEventListener("click", e => {
  const d = e.target.closest("[data-bu-dia]"); if (d) { estado.fecha = d.dataset.buDia; estado.rec = estado.h = null; pintarDisp(); return; }
  const me = e.target.closest("[data-bu-mesa]"); if (me) { estado.mesa = me.dataset.buMesa; estado.rec = estado.h = null; pintarDisp();
    const M = window.Motion; const box = me.closest("[data-bu=disp]") || document; const g = box.querySelector(`[data-bu-mesa="${CSS.escape(estado.mesa)}"]`); const mh = box.querySelector("[data-bu-mh]");
    if (M && !matchMedia("(prefers-reduced-motion: reduce)").matches) { if (g) M.animate(g, { scale: [0.9, 1.06, 1] }, { duration: .45, ease: [.2, .7, .2, 1] }); if (mh) { M.animate(mh, { opacity: [0, 1], y: [16, 0] }, { duration: .4 }); M.animate(mh.querySelectorAll(".bu-mh-h > *"), { opacity: [0, 1], y: [8, 0] }, { delay: M.stagger(.03), duration: .3 }); } }
    if (mh && mh.getBoundingClientRect().top > innerHeight - 120) mh.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const t = e.target.closest("[data-bu-tipo]"); if (t) { estado.tipo = t.dataset.buTipo; estado.rec = estado.h = null; pintarDisp(); return; }
  const s = e.target.closest("[data-bu-slot]"); if (s) { const [r, h] = s.dataset.buSlot.split("|"); estado.rec = r; estado.h = +h; pintarDisp(); const f = $("[data-bu=form]"); if (f) { f.scrollIntoView({ behavior: "smooth", block: "center" }); } else abrirReserva(); return; }
  const a = e.target.closest("[data-bu-abrir]"); if (a) { e.preventDefault(); const q = a.dataset.buAbrir; if (q === "reserva") abrirReserva(a.dataset.buTipoIni); if (q === "tarjeta") abrirTarjeta(); if (q === "admin") abrirAdmin(); if (q === "pedido") abrirPedido(); if (q === "llamar") abrirLlamar(); if (q === "mispedidos") abrirMisPedidos(); return; }
});

function formHTML() {
  return `<div class="bu-res" data-bu="sel"></div>
    <label class="bu-campo">Su nombre<input name="nombre" autocomplete="name" maxlength="40" placeholder="Ej.: Andrés Mora" required></label>
    <label class="bu-campo">Teléfono<input name="tel" inputmode="tel" autocomplete="tel" maxlength="12" placeholder="8888 8888" required></label>
    <div class="bu-fila" style="margin-top:0"><label class="bu-campo">Personas<select name="personas">${[1,2,3,4,5,6,7,8,9,10].map(n => `<option ${n === 4 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <label class="bu-campo">Tiempo<select name="dur"><option value="1">1 hora</option><option value="2" selected>2 horas</option><option value="3">3 horas</option></select></label></div>
    <div class="bu-err" data-bu="err"></div>
    <button class="bu-btn" type="submit" style="width:100%;margin-top:6px">Confirmar reserva</button>`;
}
function montarForms() { $$("form[data-bu=form]").forEach(f => { if (!f.dataset.listo) { f.innerHTML = formHTML(); f.dataset.listo = 1; f.addEventListener("submit", enviar); } }); }
function abrirReserva(tipoIni) {
  if (tipoIni && tipoIni !== estado.tipo) { estado.tipo = tipoIni; estado.rec = estado.h = null; }
  abrir(`<h3>Reservar</h3><p>Elija el día, la actividad y la hora.</p><div data-bu="disp"></div><form data-bu="form" novalidate style="margin-top:16px"></form>`);
  montarForms(); pintarDisp();
}
function enviar(e) {
  e.preventDefault(); const f = e.target; const err = $("[data-bu=err]", f);
  const nombre = f.nombre.value.trim(), tel = telLimpio(f.tel.value), personas = +f.personas.value, dur = +f.dur.value;
  if (!estado.rec) { err.textContent = "Primero elija una hora libre en la tabla."; return; }
  if (nombre.length < 2) { err.textContent = "Escriba su nombre."; return; }
  if (tel.length !== 8) { err.textContent = "Escriba un teléfono de 8 dígitos."; return; }
  const hs = horasDe(deIso(estado.fecha));
  for (let i = 0; i < dur; i++) { const h = estado.h + i; if (!hs.includes(h) || ocupado(estado.fecha, estado.tipo, estado.rec, h)) { err.textContent = i === 0 ? "Esa hora ya no está libre." : `Solo hay ${i} hora${i > 1 ? "s" : ""} seguida${i > 1 ? "s" : ""} libre${i > 1 ? "s" : ""} desde esa hora. Elija menos tiempo.`; return; } }
  err.textContent = "";
  const r = { id: "R" + Date.now().toString(36).toUpperCase().slice(-5), fecha: estado.fecha, tipo: estado.tipo, rec: estado.rec, h: estado.h, dur, personas, nombre, tel, estado: "pendiente", creada: Date.now(), mio: true };
  guarda("reservas", [...reservas(), r]); guarda("yo", { nombre, tel });
  estado.rec = estado.h = null; pintarDisp(); pintarAdminBadge(); f.reset();
  const txt = `Hola Buchacas, reservé ${r.rec} (${tipoDe(r.tipo).nombre}) para el ${fechaLarga(r.fecha)} a las ${h12(r.h)}, ${r.dur} h, ${r.personas} personas. A nombre de ${r.nombre}. Código ${r.id}.`;
  abrir(`<h3>¡Reserva lista!</h3><p>Guarde este código y muéstrelo al llegar.</p>
    <div class="bu-codigo">${r.id}</div>
    <div class="bu-res"><span><b>${esc(r.rec)}</b> · ${tipoDe(r.tipo).nombre}</span><span>${fechaLarga(r.fecha)}</span><span>${h12(r.h)} a ${h12(r.h + r.dur)} · ${r.personas} personas</span><span>A nombre de ${esc(r.nombre)}</span></div>
    <p>La mesa se guarda 15 minutos después de la hora reservada.</p>
    <div class="bu-fila"><a class="bu-btn wa" href="${waLink(txt)}" target="_blank" rel="noopener">Avisar por WhatsApp</a><button class="bu-btn sec" data-bu-abrir="tarjeta">Ver mi tarjeta</button></div>
    <p style="font-size:12.5px;margin-top:14px">Demostración: la reserva se guarda solo en este celular y no llega al bar.</p>`);
}

// ---------- tarjeta de cliente frecuente ----------
const tarjetas = () => lee("tarjetas", {});
function tarjetaHTML(t) {
  const n = t.sellos % META || (t.sellos && t.sellos % META === 0 && t.premios > 0 ? 0 : t.sellos % META);
  const celdas = []; for (let i = 0; i < META; i++) celdas.push(i < n ? `<span class="bu-sello on" aria-label="Sello ${i + 1}"></span>` : i === META - 1 ? `<span class="bu-sello premio">1 h<br>gratis</span>` : `<span class="bu-sello">${i + 1}</span>`);
  return `<div class="bu-tj" data-bu-tj>
    <div class="bu-tj-top"><div><small>Cliente frecuente</small><b>${esc(t.nombre)}</b></div><div class="bu-tj-num">N.º ${t.num}<br>${t.tel.slice(0, 4)} ${t.tel.slice(4)}</div></div>
    <div class="bu-sellos">${celdas.join("")}</div>
    <div class="bu-tj-pie"><span>${n} de ${META} sellos</span><span>${t.premios ? `${t.premios} premio${t.premios > 1 ? "s" : ""} listo${t.premios > 1 ? "s" : ""}` : `Premio: ${PREMIO}`}</span></div></div>`;
}
function pintarTarjetas() {
  $$("[data-bu=tarjeta]").forEach(box => {
    const yo = lee("yo", null); const t = yo && tarjetas()[yo.tel];
    if (t) { box.innerHTML = tarjetaHTML(t) + `<p class="bu-nota" style="margin-top:12px">Muestre su número en caja: por cada visita o reserva le ponen un sello. Al completar ${META}, ${PREMIO}.</p>`; return; }
    box.innerHTML = `<form data-bu-crear novalidate>
      <label class="bu-campo">Su nombre<input name="nombre" maxlength="40" placeholder="Ej.: Andrés Mora" value="${esc(yo ? yo.nombre : "")}"></label>
      <label class="bu-campo">Teléfono<input name="tel" inputmode="tel" maxlength="12" placeholder="8888 8888" value="${esc(yo ? yo.tel : "")}"></label>
      <div class="bu-err"></div><button class="bu-btn" type="submit" style="width:100%">Crear mi tarjeta gratis</button></form>`;
  });
}
document.addEventListener("submit", e => {
  const f = e.target.closest("[data-bu-crear]"); if (!f) return; e.preventDefault();
  const nombre = f.nombre.value.trim(), tel = telLimpio(f.tel.value), err = $(".bu-err", f);
  if (nombre.length < 2) { err.textContent = "Escriba su nombre."; return; }
  if (tel.length !== 8) { err.textContent = "Escriba un teléfono de 8 dígitos."; return; }
  const all = tarjetas(); if (!all[tel]) all[tel] = { nombre, tel, num: String(1000 + Object.keys(all).length + 37), sellos: 1, premios: 0, creada: Date.now() };
  guarda("tarjetas", all); guarda("yo", { nombre, tel }); pintarTarjetas(); toast("¡Listo! Su primer sello va de regalo."); if (modal.classList.contains("on")) abrirTarjeta();
});
function abrirTarjeta() { abrir(`<h3>Mi tarjeta</h3><p>Cliente frecuente de Buchacas.</p><div data-bu="tarjeta" style="margin-top:14px"></div>`); pintarTarjetas(); }

// ---------- panel del bar ----------
let adminOk = false, adminTab = "pedidos";
function pintarAdminBadge() { const n = reservas().filter(r => r.estado === "pendiente").length + lee("pedidos", []).filter(p => p.estado === "nuevo").length; $$("[data-bu=admin-n]").forEach(el => { el.textContent = n; el.hidden = !n; }); }
function abrirAdmin() {
  if (!adminOk) {
    abrir(`<h3>Panel del bar</h3><p>Reservas del día y sellos de clientes frecuentes.</p><form data-bu-login novalidate><label class="bu-campo">Clave<input name="clave" type="password" autocomplete="off" placeholder="Demostración: demo1234"></label><div class="bu-err"></div><button class="bu-btn" style="width:100%">Entrar</button></form>`);
    return;
  }
  const rs = reservas().slice().sort((a, b) => (a.fecha + String(a.h).padStart(2, "0")).localeCompare(b.fecha + String(b.h).padStart(2, "0")));
  const tj = Object.values(tarjetas());
  abrir(`<h3>Panel del bar</h3><p>Lo que ve el personal de Buchacas.</p>
    <div class="bu-tabs"><button data-bu-tab="pedidos" class="${adminTab === "pedidos" ? "on" : ""}">Pedidos (${pedidos().filter(x => x.estado !== "entregado").length})</button><button data-bu-tab="reservas" class="${adminTab === "reservas" ? "on" : ""}">Reservas (${rs.length})</button><button data-bu-tab="sellos" class="${adminTab === "sellos" ? "on" : ""}">Sellos (${tj.length})</button></div>
    ${adminTab === "pedidos" ? panelPedidos() : adminTab === "reservas" ? `<div class="bu-lista">${rs.length ? rs.map(r => `<div class="bu-it"><div><b>${esc(r.rec)}</b> · ${tipoDe(r.tipo).nombre}<br><small>${fechaLarga(r.fecha)} · ${h12(r.h)} a ${h12(r.h + r.dur)} · ${r.personas} pers.<br>${esc(r.nombre)} · ${r.tel.slice(0, 4)} ${r.tel.slice(4)} · ${r.id}</small></div><span class="bu-est ${r.estado}">${r.estado}</span>${r.estado === "pendiente" ? `<div class="acc"><button data-bu-r="llego|${r.id}">Llegó (+1 sello)</button><button data-bu-r="cancelada|${r.id}">Cancelar</button></div>` : ""}</div>`).join("") : `<p>Todavía no hay reservas. Haga una de prueba en la página y aparece aquí.</p>`}</div>`
    : `<form data-bu-buscar class="bu-fila" style="margin-top:12px"><input name="tel" inputmode="tel" placeholder="Teléfono del cliente" style="flex:2;font:500 16px var(--bu-font,system-ui);padding:12px;border-radius:10px;border:1.5px solid var(--bu-line,rgba(255,255,255,.18));background:var(--bu-in,transparent);color:inherit"><button class="bu-btn" style="flex:1">Buscar</button></form>
       <div class="bu-lista">${tj.length ? tj.map(t => `<div class="bu-it"><div><b>${esc(t.nombre)}</b> · N.º ${t.num}<br><small>${t.tel.slice(0, 4)} ${t.tel.slice(4)} · ${t.sellos % META} de ${META} sellos${t.premios ? ` · ${t.premios} premio(s)` : ""}</small></div><span class="bu-est">${t.sellos} total</span><div class="acc"><button data-bu-s="mas|${t.tel}">+1 sello</button>${t.premios ? `<button data-bu-s="canje|${t.tel}">Canjear premio</button>` : ""}</div></div>`).join("") : `<p>Aún no hay tarjetas. Cree una en la página y aparece aquí.</p>`}</div>`}
    <div class="bu-fila"><button class="bu-btn sec" data-bu-salir>Salir del panel</button></div>`);
}
function sello(tel) { const all = tarjetas(); const t = all[tel]; if (!t) return false; t.sellos++; if (t.sellos % META === 0) { t.premios++; toast(`¡${t.nombre} completó la tarjeta! Ganó ${PREMIO}.`); } else toast(`Sello agregado a ${t.nombre}.`); guarda("tarjetas", all); pintarTarjetas(); return true; }
document.addEventListener("submit", e => {
  const l = e.target.closest("[data-bu-login]"); if (l) { e.preventDefault(); if (l.clave.value === CLAVE) { adminOk = true; abrirAdmin(); } else $(".bu-err", l).textContent = "Clave incorrecta. En la demostración es demo1234."; return; }
  const b = e.target.closest("[data-bu-buscar]"); if (b) { e.preventDefault(); const tel = telLimpio(b.tel.value); const t = tarjetas()[tel]; if (t) { sello(tel); abrirAdmin(); } else toast("No hay tarjeta con ese teléfono."); }
});
document.addEventListener("click", e => {
  const tb = e.target.closest("[data-bu-tab]"); if (tb) { adminTab = tb.dataset.buTab; abrirAdmin(); return; }
  const r = e.target.closest("[data-bu-r]"); if (r) { const [acc, id] = r.dataset.buR.split("|"); const all = reservas(); const x = all.find(y => y.id === id); if (x) { x.estado = acc; if (acc === "llego") x.inicio = Date.now(); guarda("reservas", all); if (acc === "llego") { const tjs = tarjetas(); if (tjs[x.tel]) sello(x.tel); else toast("Marcada como llegada."); } else toast("Reserva cancelada."); } pintarDisp(); pintarAdminBadge(); abrirAdmin(); return; }
  const s = e.target.closest("[data-bu-s]"); if (s) { const [acc, tel] = s.dataset.buS.split("|"); if (acc === "mas") sello(tel); else { const all = tarjetas(); if (all[tel] && all[tel].premios) { all[tel].premios--; guarda("tarjetas", all); toast("Premio canjeado: 1 hora de pool."); pintarTarjetas(); } } abrirAdmin(); return; }
  if (e.target.closest("[data-bu-salir]")) { adminOk = false; cerrar(); }
});

// ---------- estado abierto/cerrado ----------
function pintarEstado() {
  const n = new Date(); const hs = horasDe(n); const h = n.getHours(); const abierto = h >= hs[0] && h < hs[hs.length - 1] + 1;
  $$("[data-bu=estado]").forEach(el => { el.classList.toggle("abierto", abierto); el.textContent = abierto ? `Abierto ahora · hasta las ${h12(hs[hs.length - 1] + 1)}` : h < hs[0] ? "Hoy abrimos a las 3:00 p. m." : "Cerrado · abrimos mañana a las 3:00 p. m."; });
}

// ---------- pedidos a la mesa ----------
const UBIC = [["Mesas de pool", ["Mesa de pool 1", "Mesa de pool 2", "Mesa de pool 3", "Mesa de pool 4", "Mesa de pool 5", "Mesa de pool 6", "Mesa de pool 7", "Mesa de pool 8"]], ["Salas exclusivas", ["Exclusiva 1.er piso", "Exclusiva 2.º piso"]], ["Juegos", ["Diana 1", "Diana 2", "Cancha de tejo", "Futbolín"]], ["Área de mesas", ["Mesa 1", "Mesa 2", "Mesa 3", "Mesa 4", "Mesa 5", "Mesa 6", "Barra"]]];
const ESTADOS = [["nuevo", "Recibido"], ["cocina", "En cocina"], ["lista", "Listo, ya va"], ["entregado", "Entregado"]];
const BEBIDAS = new Set(["Cerveza bien fría", "Cócteles", "Café"]);   // salen de la barra, no pasan por cocina
const VIEJO = { preparando: "cocina", camino: "lista" };
const pedidos = () => lee("pedidos", []).map(p => (VIEJO[p.estado] ? { ...p, estado: VIEJO[p.estado] } : p));
const conComida = p => p.items.some(([n]) => !BEBIDAS.has(n));
let carrito = lee("carrito", {});
const nCarrito = () => Object.values(carrito).reduce((a, b) => a + b, 0);
const codigo = u => u.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace("mesa de pool", "pool").replace("cancha de ", "").replace(/[^a-z0-9]/g, "");
const QR = (() => { const m = new URLSearchParams(location.search).get("mesa"); if (!m) return ""; return UBIC.flatMap(x => x[1]).find(u => codigo(u) === codigo(m)) || ""; })();
const miUbic = () => QR || lee("ubic", "");
const selUbic = v => `<select name="ubic" required><option value="">Elija dónde está</option>${UBIC.map(([g, l]) => `<optgroup label="${g}">${l.map(u => `<option ${u === v ? "selected" : ""}>${u}</option>`).join("")}</optgroup>`).join("")}</select>`;
const pill = Object.assign(document.createElement("button"), { className: "bu-pill", type: "button" });
pill.dataset.buAbrir = "pedido"; document.body.appendChild(pill);
function pintarCarrito() {
  const n = nCarrito(); const antes = pill.hidden; pill.hidden = !n; pill.innerHTML = `<b>${n}</b> Ver mi pedido →`; const M = MO(); if (M && n) M.animate(pill, antes ? { y: [40, 0], opacity: [0, 1] } : { scale: [1.12, 1] }, { type: "spring", stiffness: 500, damping: 18 });
  $$("[data-bu-plato]").forEach(el => { const k = el.dataset.buPlato; const q = carrito[k] || 0; const b = $(".bu-add", el); if (b) { b.classList.toggle("on", !!q); b.textContent = q ? `${q} en el pedido` : "+ Agregar"; } });
  const act = pedidos().filter(p => p.mio && p.estado !== "entregado");
  $$("[data-bu=mis-pedidos]").forEach(el => { el.hidden = !act.length; el.innerHTML = act.length ? `Pedido ${act[act.length - 1].id} · ${ESTADOS.find(e => e[0] === act[act.length - 1].estado)[1]} · Ver` : ""; });
}
function sumar(k, d) { carrito[k] = Math.max(0, (carrito[k] || 0) + d); if (!carrito[k]) delete carrito[k]; guarda("carrito", carrito); pintarCarrito(); }
document.addEventListener("click", e => {
  const a = e.target.closest(".bu-add"); if (a) { const k = a.closest("[data-bu-plato]").dataset.buPlato; sumar(k, 1); toast(`${k} agregado al pedido`); return; }
  const m = e.target.closest("[data-bu-mas]"); if (m) { sumar(m.dataset.buMas, +m.dataset.d); abrirPedido(); return; }
  const est = e.target.closest("[data-bu-pe]"); if (est) { const [acc, id] = est.dataset.buPe.split("|"); const all = pedidos(); const x = all.find(y => y.id === id); if (x) { x.estado = acc; x.cambio = Date.now(); if (acc === "cocina") x.envCocina = Date.now(); if (acc === "lista") x.listaEn = Date.now(); guarda("pedidos", all); toast(acc === "entregado" ? (x.tipo === "llamado" ? "Llamado atendido." : "Pedido entregado.") : `Pedido ${x.id}: ${ESTADOS.find(e => e[0] === acc)[1].toLowerCase()}.`); } pintarCarrito(); abrirAdmin(); return; }
});
function platosHTML() {
  const ps = $$("[data-bu-plato]").map(el => el.dataset.buPlato).filter((v, i, a) => a.indexOf(v) === i);
  const en = ps.filter(k => carrito[k]), fuera = ps.filter(k => !carrito[k]);
  return `${en.length ? `<div class="bu-lista">${en.map(k => `<div class="bu-it" style="grid-template-columns:1fr auto;align-items:center"><b>${esc(k)}</b><span class="bu-cant"><button type="button" data-bu-mas="${esc(k)}" data-d="-1" aria-label="Quitar uno">−</button><b>${carrito[k]}</b><button type="button" data-bu-mas="${esc(k)}" data-d="1" aria-label="Agregar uno">+</button></span></div>`).join("")}</div>` : `<p style="margin-top:12px"><b>Su pedido está vacío.</b> Toque lo que quiere:</p>`}
    ${fuera.length ? `<p style="margin-top:14px;font-size:13px">Agregar:</p><div class="bu-chips">${fuera.map(k => `<button type="button" data-bu-mas="${esc(k)}" data-d="1">+ ${esc(k)}</button>`).join("")}</div>` : ""}`;
}
function abrirPedido() {
  const items = Object.entries(carrito);
  abrir(`<h3>Pedir a mi mesa</h3><p>Elija lo que quiere, diga en cuál mesa está y la mesera se lo lleva. No tiene que levantarse ni llamar a nadie.</p>
    ${platosHTML()}
    <form data-bu-pedido novalidate>
      <label class="bu-campo">¿Dónde está?${selUbic(miUbic())}</label>
      ${QR ? `<p style="font-size:13px">Mesa detectada por el código QR: <b>${esc(QR)}</b></p>` : ""}
      <label class="bu-campo">Notas para la cocina (opcional)<input name="notas" maxlength="120" placeholder="Ej.: alitas picantes, sin cebolla"></label>
      <div class="bu-err"></div>
      <div class="bu-fila"><button class="bu-btn" type="submit" ${items.length ? "" : "disabled"}>Enviar pedido${items.length ? ` (${nCarrito()})` : ""}</button><button class="bu-btn sec" type="button" data-bu-abrir="llamar">Mejor llamar a la mesera</button></div>
      <p style="font-size:12.5px;margin-top:12px">El total se paga en caja o con la mesera, como siempre.</p>
    </form>`);
}
function abrirLlamar() {
  abrir(`<h3>Llamar a la mesera</h3><p>Le avisamos que la necesita en su mesa. Puede ser para pedir, pagar o lo que ocupe.</p>
    <form data-bu-llamar novalidate><label class="bu-campo">¿Dónde está?${selUbic(miUbic())}</label>
    <label class="bu-campo">¿Para qué? (opcional)<select name="motivo"><option>Quiero pedir</option><option>La cuenta, por favor</option><option>Otra consulta</option></select></label>
    <div class="bu-err"></div><button class="bu-btn" type="submit" style="width:100%;margin-top:10px">Llamar a la mesera</button></form>`);
}
function seguimiento(p) {
  const i = ESTADOS.findIndex(e => e[0] === p.estado);
  return `<div class="bu-seg">${(p.tipo === "llamado" ? [["nuevo", "Avisada"], ["entregado", "Atendido"]] : conComida(p) ? ESTADOS : [["nuevo", "Recibido"], ["entregado", "En su mesa"]]).map(([k, t], j, arr) => { const idx = arr.findIndex(x => x[0] === p.estado); return `<span class="${j <= idx ? "on" : ""}"><i></i>${t}</span>`; }).join("")}</div>`;
}
function abrirMisPedidos() {
  const ps = pedidos().filter(p => p.mio).slice(-5).reverse();
  abrir(`<h3>Mis pedidos</h3><p>Se actualiza solo cuando el bar cambia el estado.</p><div class="bu-lista">${ps.length ? ps.map(p => `<div class="bu-it" style="grid-template-columns:1fr"><div><b>${p.tipo === "llamado" ? "Llamado a la mesera" : "Pedido " + p.id}</b> · ${esc(p.ubic)}<br><small>${p.tipo === "llamado" ? esc(p.motivo) : p.items.map(([k, q]) => `${q} × ${esc(k)}`).join(", ")}</small></div>${seguimiento(p)}</div>`).join("") : "<p>Todavía no ha hecho pedidos.</p>"}</div>
    <div class="bu-fila"><button class="bu-btn" data-bu-abrir="pedido">Pedir algo más</button></div>`);
}
function crearPedido(obj) {
  const n = pedidos().length + 1; const p = { id: "P-" + String(n).padStart(2, "0"), estado: "nuevo", hora: Date.now(), mio: true, ...obj };
  guarda("pedidos", [...pedidos(), p]); guarda("ubic", obj.ubic); return p;
}
document.addEventListener("submit", e => {
  const f = e.target.closest("[data-bu-pedido]"); if (f) { e.preventDefault(); const ubic = f.ubic.value; if (!ubic) { $(".bu-err", f).textContent = "Elija la mesa donde está."; return; }
    const p = crearPedido({ tipo: "pedido", ubic, items: Object.entries(carrito), notas: f.notas.value.trim() }); carrito = {}; guarda("carrito", carrito); pintarCarrito();
    abrir(`<h3>¡Pedido enviado!</h3><p>La mesera ya lo vio en el panel del bar. Se lo llevan a <b>${esc(ubic)}</b>.</p><div class="bu-codigo">${p.id}</div>${seguimiento(p)}
      <div class="bu-fila"><button class="bu-btn" data-bu-abrir="mispedidos">Ver cómo va</button><button class="bu-btn sec" data-bu-abrir="pedido">Pedir algo más</button></div>
      <p style="font-size:12.5px;margin-top:12px">Demostración: el pedido se guarda en este celular. Para ver lo que le aparece a la mesera, abra el «Panel del bar» con la clave demo1234.</p>`); return; }
  const l = e.target.closest("[data-bu-llamar]"); if (l) { e.preventDefault(); const ubic = l.ubic.value; if (!ubic) { $(".bu-err", l).textContent = "Elija la mesa donde está."; return; }
    const p = crearPedido({ tipo: "llamado", ubic, motivo: l.motivo.value, items: [] }); pintarCarrito();
    abrir(`<h3>Listo, ya le avisamos</h3><p>Una mesera va para <b>${esc(ubic)}</b>.</p>${seguimiento(p)}<div class="bu-fila"><button class="bu-btn sec" data-bu-cerrar>Cerrar</button></div>`); }
});
function panelPedidos() {
  const ps = pedidos().slice().sort((a, b) => (a.estado === "entregado") - (b.estado === "entregado") || b.hora - a.hora);
  const hora = t => { const d = new Date(t); return d.toLocaleTimeString("es-CR", { hour: "numeric", minute: "2-digit" }); };
  const sig = p => p.estado === "nuevo" ? (conComida(p) ? ["cocina", "Enviar a cocina"] : ["entregado", "Entregado (barra)"]) : p.estado === "lista" ? ["entregado", "Entregado"] : null;
  return `<div class="bu-lista">${ps.length ? ps.map(p => `<div class="bu-it ${p.estado === "nuevo" ? "nuevo" : ""}"><div><b style="font-size:16px">${esc(p.ubic)}</b><br><small>${p.tipo === "llamado" ? `Llama a la mesera: ${esc(p.motivo)}` : `${p.id} · ` + p.items.map(([k, q]) => `<b>${q} × ${esc(k)}</b>`).join(", ")}${p.notas ? `<br>Nota: ${esc(p.notas)}` : ""}<br>${hora(p.hora)}</small></div><span class="bu-est ${p.estado === "entregado" ? "llego" : ""}">${p.tipo === "llamado" ? (p.estado === "entregado" ? "atendido" : "llamando") : ESTADOS.find(x => x[0] === p.estado)[1]}</span>
    ${p.estado !== "entregado" ? `<div class="acc">${p.tipo === "llamado" ? `<button data-bu-pe="entregado|${p.id}">Ya fui</button>` : (sig(p) ? `<button data-bu-pe="${sig(p)[0]}|${p.id}">${sig(p)[1]}</button>` : `<small>La cocina lo está preparando</small>`)}</div>` : ""}</div>`).join("") : "<p>No hay pedidos. Haga uno desde el menú de la página y aparece aquí al instante.</p>"}</div>`;
}
const estMio = {}; pedidos().forEach(p => estMio[p.id] = p.estado);
function avisarMios() { pedidos().filter(p => p.mio && p.tipo !== "llamado").forEach(p => { if (estMio[p.id] && estMio[p.id] !== p.estado) { if (p.estado === "cocina") toast(`Su pedido ${p.id} ya está en la cocina.`); if (p.estado === "lista") toast(`¡Su pedido ${p.id} está listo! Ya se lo llevan a ${p.ubic}.`); if (p.estado === "entregado") toast(`Pedido ${p.id} entregado. ¡Buen provecho!`); } estMio[p.id] = p.estado; }); }
addEventListener("storage", e => { if (!e.key || !e.key.startsWith(K(""))) return; carrito = lee("carrito", {}); avisarMios(); pintarCarrito(); pintarDisp(); pintarAdminBadge(); });
setInterval(() => { const h = $(".bu-hoja h3", modal); if (modal.classList.contains("on") && h && h.textContent === "Mis pedidos") abrirMisPedidos(); }, 4000);
const css2 = document.createElement("style"); css2.textContent = `
.bu-pill{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(86px + env(safe-area-inset-bottom));z-index:60;border:0;border-radius:999px;padding:12px 18px;background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111);font:700 15px var(--bu-font,system-ui);box-shadow:0 12px 30px -8px rgba(0,0,0,.55);cursor:pointer;display:flex;gap:10px;align-items:center}
.bu-pill{white-space:nowrap}.bu-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.bu-chips button{border:1.5px solid var(--bu-line,rgba(255,255,255,.2));background:none;color:inherit;border-radius:999px;padding:7px 12px;font:600 13px var(--bu-font,system-ui);cursor:pointer}
.bu-pill b{display:grid;place-items:center;min-width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.2)}
.bu-pill[hidden]{display:none}
.bu-add{margin-top:8px;align-self:flex-start;border:1.5px solid var(--bu-acc,#ff6a1a);background:none;color:inherit;border-radius:999px;padding:6px 12px;font:700 13px var(--bu-font,system-ui);cursor:pointer}
.bu-add.on{background:var(--bu-acc,#ff6a1a);color:var(--bu-acc-fg,#111)}
.bu-cant{display:flex;align-items:center;gap:10px}.bu-cant button{width:34px;height:34px;border-radius:50%;border:1.5px solid var(--bu-line,rgba(255,255,255,.25));background:none;color:inherit;font:700 18px var(--bu-font,system-ui);cursor:pointer}
.bu-seg{display:flex;gap:6px;margin:12px 0}.bu-seg span{flex:1;font-size:11.5px;font-weight:700;text-align:center;color:var(--bu-mut,#a9adb7)}.bu-seg i{display:block;height:6px;border-radius:3px;background:var(--bu-line,rgba(255,255,255,.18));margin-bottom:6px}.bu-seg .on{color:var(--bu-fg,#fff)}.bu-seg .on i{background:var(--bu-acc,#ff6a1a)}
.bu-it.nuevo{outline:2px solid var(--bu-acc,#ff6a1a)}
[data-bu=mis-pedidos]{cursor:pointer}
`; document.head.appendChild(css2);

window.BU = { abrirReserva, abrirTarjeta, abrirAdmin, abrirPedido, TIPOS };
// ---------- tiempo de juego del cliente: cuenta regresiva y aviso a los 5 minutos ----------
(() => {
  const st = document.createElement("style");
  st.textContent = `.bu-crono{position:fixed;left:0;right:0;margin:0 auto;width:min(420px,calc(100vw - 24px));bottom:calc(86px + env(safe-area-inset-bottom));z-index:61;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 10px;border:0;border-radius:18px;background:#111317;color:#fff;font:600 13px var(--bu-font,system-ui);text-align:left;box-shadow:0 16px 40px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.08);cursor:pointer;transition:bottom .3s}
.bu-crono[hidden]{display:none}
.bu-crono svg{width:46px;height:46px;flex:none;transform:rotate(-90deg)}.bu-crono circle{fill:none;stroke-width:5}.bu-crono .fo{stroke:rgba(255,255,255,.12)}.bu-crono .an{stroke:#2fb6ff;stroke-linecap:round;transition:stroke-dashoffset 1s linear}
.bu-crono div{flex:1;min-width:0}.bu-crono small{display:block;color:#a9adb7;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bu-crono b{display:block;font:800 26px/1.05 var(--bu-font,system-ui);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.bu-crono em{font-style:normal;font-size:11.5px;font-weight:800;padding:5px 9px;border-radius:999px;background:rgba(47,182,255,.16);color:#8fd8ff;white-space:nowrap}
.bu-crono.poco .an{stroke:#ffc21a}.bu-crono.poco b{color:#ffc21a}.bu-crono.poco em{background:rgba(255,194,26,.16);color:#ffc21a}
.bu-crono.extra{background:#2a0f10}.bu-crono.extra .an{stroke:#ff5b5b}.bu-crono.extra b{color:#ff8a8a}.bu-crono.extra em{background:rgba(255,91,91,.2);color:#ff8a8a}
.bu-crono-big{text-align:center;margin:8px 0 4px}.bu-crono-big b{display:block;font:800 64px/1 var(--bu-font,system-ui);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.bu-crono-big.poco b{color:#e0a500}.bu-crono-big.extra b{color:#e53e3e}.bu-crono-big small{font-weight:700;opacity:.75}`;
  document.head.appendChild(st);
  const HORA = 3600000, AVISO = 5 * 60000, C = 2 * Math.PI * 19;
  const el = document.createElement("button"); el.className = "bu-crono"; el.type = "button"; el.hidden = true; el.setAttribute("aria-live", "polite"); document.body.appendChild(el);
  const mia = () => reservas().filter(r => r.mio && r.estado === "llego" && r.inicio && !r.fin).sort((a, b) => b.inicio - a.inicio)[0];
  const fin = r => r.inicio + r.dur * HORA;
  const fmt = ms => { const s = Math.floor(Math.abs(ms) / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : String(m).padStart(2, "0")) + ":" + String(x).padStart(2, "0"); };
  const horaDe = t => new Date(t).toLocaleTimeString("es-CR", { hour: "numeric", minute: "2-digit" });
  const avisos = () => lee("avisos", {});
  async function notificar(t, b) { if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, .25].forEach(d => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1046; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.0001, a.currentTime + d); g.gain.exponentialRampToValueAtTime(.3, a.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d + .35); o.start(a.currentTime + d); o.stop(a.currentTime + d + .4); }); } catch {}
    try { if ("Notification" in window && Notification.permission === "granted") { const reg = await navigator.serviceWorker?.getRegistration?.(); const op = { body: b, icon: (document.querySelector('link[rel="apple-touch-icon"]') || {}).href, tag: "bu-tiempo" }; if (reg) reg.showNotification(t, op); else new Notification(t, op); } } catch {} }
  let abierto = false;
  function tick() {
    const r = mia(); if (!r) { el.hidden = true; return; }
    const q = fin(r) - Date.now(), k = q <= 0 ? "extra" : q <= AVISO ? "poco" : "ok", ex = k === "extra";
    const av = avisos();
    if (q <= AVISO && q > 0 && !av[r.id + "5"]) { av[r.id + "5"] = 1; guarda("avisos", av); toast(`Le quedan 5 minutos en ${r.rec}.`); notificar("Buchacas: le quedan 5 minutos", `Su tiempo en ${r.rec} termina a las ${horaDe(fin(r))}. ¿Quiere más? Pídalo desde la página.`); }
    if (q <= 0 && !av[r.id + "0"]) { av[r.id + "0"] = 1; guarda("avisos", av); toast(`Se acabó su tiempo en ${r.rec}. Desde ahora corre el tiempo extra.`); notificar("Buchacas: se acabó su tiempo", `En ${r.rec} empieza a contar el tiempo extra.`); }
    const pct = Math.min(1, Math.max(0, (Date.now() - r.inicio) / (fin(r) - r.inicio)));
    el.hidden = false; el.className = "bu-crono " + k;
    const pill = $(".bu-pill"); el.style.bottom = pill && pill.offsetParent ? "calc(146px + env(safe-area-inset-bottom))" : "";
    el.innerHTML = `<svg viewBox="0 0 46 46"><circle class="fo" cx="23" cy="23" r="19"/><circle class="an" cx="23" cy="23" r="19" stroke-dasharray="${C}" stroke-dashoffset="${ex ? 0 : C * pct}"/></svg><div><small>${esc(r.rec)} · ${ex ? "tiempo extra" : "le queda"}</small><b>${ex ? "+" : ""}${fmt(q)}</b></div><em>${ex ? "Se pasó" : k === "poco" ? "¡5 min!" : "Jugando"}</em>`;
    if (abierto && modal.classList.contains("on")) { const g = $(".bu-crono-big", modal); if (g) { g.className = "bu-crono-big " + k; $("b", g).textContent = (ex ? "+" : "") + fmt(q); $("small", g).textContent = ex ? "de tiempo extra" : "le queda"; } } else abierto = false;
  }
  el.addEventListener("click", () => { const r = mia(); if (!r) return; abierto = true;
    const puede = "Notification" in window && Notification.permission === "default";
    abrir(`<h3>Su tiempo en ${esc(r.rec)}</h3><div class="bu-crono-big"><small>le queda</small><b>--:--</b></div>
      <p>Empezó a las <b>${horaDe(r.inicio)}</b> y termina a las <b>${horaDe(fin(r))}</b> (${r.dur === 1 ? "1 hora" : r.dur + " horas"}). Le avisamos en este teléfono cuando le queden 5 minutos. Si se pasa, el reloj sigue contando el tiempo extra.</p>
      ${puede ? `<button class="bu-btn" data-bu-avisos style="width:100%;margin-top:10px">Activar avisos en este teléfono</button>` : ""}
      <div class="bu-fila"><button class="bu-btn sec" data-bu-mas>Quiero más tiempo</button><button class="bu-btn sec" data-bu-cerrar>Cerrar</button></div>`); tick(); });
  document.addEventListener("click", e => {
    if (e.target.closest("[data-bu-avisos]")) Notification.requestPermission().then(p => { toast(p === "granted" ? "Listo, le avisamos cuando le queden 5 minutos." : "Sin permiso: igual le avisamos aquí en la página."); const b = $("[data-bu-avisos]"); if (b) b.remove(); });
    if (e.target.closest("[data-bu-mas]")) { const r = mia(); if (r) { crearPedido({ tipo: "llamado", ubic: r.rec.replace("Mesa ", "Mesa de pool ").replace("Mesa de pool de pool", "Mesa de pool"), motivo: "Quiero más tiempo de juego", items: [] }); toast("Listo, la mesera ya sabe que quiere más tiempo."); } }
  });
  setInterval(tick, 1000); tick();
})();
montarForms(); pintarDisp(); pintarTarjetas(); pintarAdminBadge(); pintarEstado(); pintarCarrito(); if (QR) toast(`Está en ${QR}. Pida desde el menú y se lo llevan.`); setInterval(pintarEstado, 60000);
})();
