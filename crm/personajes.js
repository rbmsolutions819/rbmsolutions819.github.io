// RBM CRM · personajes anime originales, sus espíritus y la decoración de la oficina según la fecha (Costa Rica).
// Origen (0,0) de cada personaje = entre los pies. Alto ~ 214 unidades (se dibuja a escala en la oficina).
(function(){
const CH = {
  "estratega":  {piel:"#f3cfb3", pelo:"#1f2a44", pelo2:"#3d4f80", ojos:"#d99a2b", peinado:"largo-desordenado", ropa:"gabardina", c1:"#c9a77c", c2:"#8c6d4b", acc:"bufanda", accC:"#c0392b", objeto:"cuaderno"},
  "copywriter": {piel:"#e8b896", pelo:"#f08fb5", pelo2:"#ffc2da", ojos:"#7b4bb3", peinado:"bob", ropa:"sudadera", c1:"#b9a6ec", c2:"#8e79d6", acc:"audifonos", accC:"#2b2b38", objeto:"lapiz"},
  "creativo":   {piel:"#f1c7a5", pelo:"#ff8a2a", pelo2:"#ffc06a", ojos:"#2f9e5b", peinado:"puntas", ropa:"chaqueta", c1:"#ffcf3a", c2:"#2f6bff", acc:"gorra", accC:"#e5484d", objeto:"camara"},
  "media-buyer":{piel:"#8d5a3b", pelo:"#151515", pelo2:"#2fb37a", ojos:"#3b2414", peinado:"rizos", ropa:"traje", c1:"#2d3a66", c2:"#1e2848", acc:"corbata", accC:"#e5484d", objeto:"celular"},
  "optimizador":{piel:"#f6d9c0", pelo:"#c0392b", pelo2:"#e8685a", ojos:"#1f8a8a", peinado:"cola", ropa:"overol", c1:"#1aa39a", c2:"#127a73", acc:"gafas", accC:"#3a3a3a", objeto:"llave"},
  "analista":   {piel:"#dfa983", pelo:"#4a7bd0", pelo2:"#8db4f5", ojos:"#5a3a8a", peinado:"trenza", ropa:"bata", c1:"#f4f6fb", c2:"#cdd5e6", acc:"lentes", accC:"#262626", objeto:"tablet"},
  "account":    {piel:"#f2c6a0", pelo:"#2a1a14", pelo2:"#6a4636", ojos:"#b0396b", peinado:"mono", ropa:"blazer", c1:"#7a3cff", c2:"#5a28c7", acc:"diadema", accC:"#222", objeto:"carpeta"}
};
const osc=(h,k=.75)=>{const n=parseInt(h.slice(1),16),f=x=>Math.min(255,Math.round(x*k));return "#"+[f(n>>16&255),f(n>>8&255),f(n&255)].map(v=>v.toString(16).padStart(2,"0")).join("")};
const LN="#3b2a2a"; // línea de contorno estilo anime
const ln=(c,w=3)=>` stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
// ---------- pelo ----------
function peloAtras(p,vista){
  const H=p.pelo,H2=p.pelo2,s=ln(osc(H,.6));
  switch(p.peinado){
    case "largo-desordenado": return `<path d="M-50 -150 Q-58 -88 -44 -70 L-36 -86 L-30 -66 L-20 -84 L-8 -64 L4 -84 L16 -64 L26 -84 L36 -68 L44 -88 L48 -70 Q58 -100 50 -150 Z" fill="${H}"${s}/>`;
    case "bob": return `<path d="M-52 -150 Q-60 -92 -46 -84 Q-30 -78 -20 -86 L20 -86 Q30 -78 46 -84 Q60 -92 52 -150 Z" fill="${H}"${s}/>`;
    case "trenza": return `<path d="M-48 -150 Q-54 -100 -40 -92 L40 -92 Q54 -100 48 -150 Z" fill="${H}"${s}/>`+(vista!=="frente"?`<g fill="${osc(H,.9)}"${s}>${[0,1,2,3].map(i=>`<ellipse cx="${vista==="espalda"?0:-34}" cy="${-84+i*16}" rx="9" ry="10"/>`).join("")}</g>`:"");
    case "cola": return `<path d="M-48 -150 Q-52 -110 -40 -100 L40 -100 Q52 -110 48 -150 Z" fill="${H}"${s}/>`+(vista==="frente"?"":`<path d="M${vista==="espalda"?-6:-46} -150 q-30 40 -6 92 q6 -40 20 -86z" fill="${osc(H,.9)}"${s}/>`);
    case "mono": return `<circle cx="0" cy="-196" r="20" fill="${H}"${s}/><path d="M-48 -150 Q-52 -112 -40 -104 L40 -104 Q52 -112 48 -150 Z" fill="${H}"${s}/>`;
    default: return `<path d="M-48 -150 Q-52 -112 -40 -104 L40 -104 Q52 -112 48 -150 Z" fill="${H}"${s}/>`;
  }
}
function peloFrente(p){
  const H=p.pelo,H2=p.pelo2,s=ln(osc(H,.6)),brillo=`<path d="M-30 -178 q22 -12 48 -6" stroke="${H2}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
  switch(p.peinado){
    case "largo-desordenado": return `<path d="M-50 -142 Q-46 -190 0 -192 Q46 -190 50 -142 L42 -124 L36 -146 L26 -118 L18 -148 L6 -116 L-4 -150 L-14 -118 L-22 -148 L-32 -122 L-40 -146 Z" fill="${H}"${s}/>${brillo}`;
    case "bob": return `<path d="M-52 -140 Q-50 -194 0 -194 Q50 -194 52 -140 L44 -138 Q30 -166 6 -158 Q-6 -170 -30 -150 Q-40 -146 -44 -132 Z" fill="${H}"${s}/>${brillo}<rect x="22" y="-170" width="14" height="6" rx="3" fill="#ffd36b" transform="rotate(-20 29 -167)"/>`;
    case "puntas": return `<path d="M-50 -136 L-62 -168 L-38 -164 L-44 -198 L-16 -180 L-6 -214 L10 -184 L30 -206 L32 -176 L58 -184 L48 -156 L62 -140 L46 -142 L38 -126 L28 -150 L14 -124 L4 -152 L-10 -122 L-20 -150 L-32 -124 L-40 -148 Z" fill="${H}"${s}/><path d="M-24 -176 L-8 -186 M8 -182 L22 -190" stroke="${H2}" stroke-width="5" stroke-linecap="round"/>`;
    case "rizos": return `<g fill="${H}"${s}>${[[-46,-144],[-38,-160],[46,-146],[36,-164],[-22,-176],[18,-178],[-2,-182]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17"/>`).join("")}</g><g fill="${H2}"><circle cx="-4" cy="-190" r="6"/><circle cx="18" cy="-186" r="5"/></g>`;
    case "cola": return `<path d="M-50 -136 Q-48 -192 0 -192 Q48 -192 50 -136 Q40 -164 14 -160 L4 -146 L-4 -160 Q-30 -164 -42 -132 Z" fill="${H}"${s}/>${brillo}`;
    case "trenza": return `<path d="M-50 -132 Q-50 -194 0 -194 Q50 -194 50 -132 Q44 -170 0 -168 Q-30 -168 -44 -128 Z" fill="${H}"${s}/>${brillo}`;
    case "mono": return `<path d="M-50 -136 Q-48 -192 0 -192 Q48 -192 50 -136 Q44 -170 20 -166 Q0 -150 -24 -162 Q-42 -160 -46 -132 Z" fill="${H}"${s}/>${brillo}`;
  }
}
function peloLado(p){
  const H=p.pelo,s=ln(osc(H,.6));
  if(p.peinado==="puntas")return `<path d="M-48 -136 L-64 -160 L-44 -170 L-56 -200 L-24 -188 L-10 -214 L8 -188 L30 -204 L30 -176 L52 -170 L36 -150 L24 -134 L16 -156 Z" fill="${H}"${s}/>`;
  if(p.peinado==="rizos")return `<g fill="${H}"${s}>${[[-46,-128],[-40,-150],[-34,-172],[28,-170],[-12,-184],[10,-182]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17"/>`).join("")}</g>`;
  return `<path d="M-48 -140 Q-50 -194 2 -194 Q44 -192 46 -150 L34 -152 L24 -134 L18 -156 Z" fill="${H}"${s}/><path d="M-20 -182 q20 -10 40 -2" stroke="${p.pelo2}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
}
// ---------- cara ----------
function cara(p,expr){
  const O=p.ojos;
  if(expr==="duerme")return `<path d="M-28 -130 q10 7 20 0 M8 -130 q10 7 20 0" stroke="${LN}" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="-30" cy="-114" rx="8" ry="4" fill="#ff7a9a" opacity=".4"/><ellipse cx="30" cy="-114" rx="8" ry="4" fill="#ff7a9a" opacity=".4"/><ellipse cx="0" cy="-108" rx="4" ry="5" fill="#8a2f2f" opacity=".8"/>`;
  if(expr==="cansado")return `<g><path d="M-30 -130 h24 M6 -130 h24" stroke="${LN}" stroke-width="4" stroke-linecap="round"/><ellipse cx="-18" cy="-126" rx="8" ry="5" fill="${O}"/><ellipse cx="18" cy="-126" rx="8" ry="5" fill="${O}"/><path d="M-26 -118 q8 4 16 0 M10 -118 q8 4 16 0" stroke="#9a7aa8" stroke-width="2" fill="none" opacity=".6"/></g><ellipse cx="0" cy="-108" rx="5" ry="4" fill="#7a3b2e"/>`;
  const ojo=x=>`<g class="ojo"><ellipse cx="${x}" cy="-130" rx="12" ry="15" fill="#fff"/><ellipse cx="${x}" cy="-128" rx="9" ry="12.5" fill="${O}"/><ellipse cx="${x}" cy="-124" rx="7" ry="6" fill="${osc(O,1.35)}" opacity=".7"/><ellipse cx="${x}" cy="-127" rx="5" ry="7.5" fill="#151515"/><circle cx="${x+4}" cy="-135" r="4" fill="#fff"/><circle cx="${x-4}" cy="-121" r="2" fill="#fff" opacity=".85"/><path d="M${x-14} -142 q14 -10 28 -1" stroke="${LN}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M${x+(x<0?-13:13)} -140 l${x<0?-5:5} -4" stroke="${LN}" stroke-width="3" stroke-linecap="round"/></g>`;
  const triste=expr==="triste",enojado=expr==="enojado";
  const boca=triste?`<path d="M-8 -106 q8 -8 16 0" stroke="#7a3b2e" stroke-width="3" fill="none" stroke-linecap="round"/>`:enojado?`<path d="M-9 -106 q9 -7 18 0 z" fill="#8a2f2f"/>`:expr==="feliz"?`<path d="M-9 -112 q9 12 18 0 z" fill="#8a2f2f"/><path d="M-5 -106 q5 3 10 0" fill="#ff8a9a"/>`:`<path d="M-5 -110 q5 4 10 0" stroke="#7a3b2e" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  const cejas=triste?`<path d="M-30 -150 q10 -2 16 -10 M14 -160 q6 8 16 10" stroke="${LN}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-30 -116 q-3 8 0 12 q3 -4 0 -12z" fill="#7cc4ff"/>`:enojado?`<path d="M-32 -158 l20 9 M32 -158 l-20 9" stroke="${LN}" stroke-width="5" stroke-linecap="round"/>`:`<path d="M-30 -160 q8 -4 16 -2 M14 -162 q8 -2 16 2" stroke="${osc(p.pelo,.7)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `${ojo(-18)}${ojo(18)}${cejas}<ellipse cx="-31" cy="-113" rx="8" ry="4" fill="#ff7a9a" opacity=".4"/><ellipse cx="31" cy="-113" rx="8" ry="4" fill="#ff7a9a" opacity=".4"/>${boca}`;
}
function caraLado(p,expr){
  const O=p.ojos;
  if(expr==="duerme")return `<path d="M16 -130 q8 6 16 0" stroke="${LN}" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="28" cy="-114" rx="6" ry="3.5" fill="#ff7a9a" opacity=".4"/>`;
  return `<g class="ojo"><ellipse cx="22" cy="-130" rx="8" ry="14" fill="#fff"/><ellipse cx="25" cy="-128" rx="6" ry="11" fill="${O}"/><ellipse cx="26" cy="-127" rx="3.5" ry="6.5" fill="#151515"/><circle cx="28" cy="-134" r="2.6" fill="#fff"/><path d="M13 -144 q11 -7 22 0" stroke="${LN}" stroke-width="4" fill="none"/></g><path d="M38 -110 q4 ${expr==="feliz"?5:2} 7 -1" stroke="#7a3b2e" stroke-width="2.5" fill="none"/><ellipse cx="28" cy="-114" rx="6" ry="3.5" fill="#ff7a9a" opacity=".4"/>`;
}
// ---------- ropa ----------
function torso(p,vista,paso,sinPiernas){
  const A=p.c1,B=p.c2,s=ln(osc(A,.55),2.5);
  let piernas="";
  if(!sinPiernas){
    const pant=p.ropa==="overol"?A:p.ropa==="traje"?B:p.ropa==="bata"?"#3b4157":"#30323f",sp=ln(osc(pant,.6),2.5);
    if(vista==="lado"){const a=paso*24;
      piernas=`<g transform="rotate(${-a} 0 -40)"><rect x="-7" y="-42" width="14" height="40" rx="6" fill="${osc(pant,.8)}"${sp}/><ellipse cx="5" cy="-2" rx="12" ry="6" fill="#1d1d1d"/></g><g transform="rotate(${a} 0 -40)"><rect x="-7" y="-42" width="14" height="40" rx="6" fill="${pant}"${sp}/><ellipse cx="5" cy="-2" rx="12" ry="6" fill="#262626"/></g>`;}
    else{const l=paso*7,r=-paso*7;
      piernas=`<rect x="-17" y="${-42+Math.max(0,-l)}" width="14" height="${40-Math.abs(l)}" rx="6" fill="${pant}"${sp}/><rect x="3" y="${-42+Math.max(0,-r)}" width="14" height="${40-Math.abs(r)}" rx="6" fill="${pant}"${sp}/><ellipse cx="-10" cy="${-2-Math.max(0,-l)}" rx="10" ry="6" fill="#222"/><ellipse cx="10" cy="${-2-Math.max(0,-r)}" rx="10" ry="6" fill="#222"/>`;}
  }
  const w=vista==="lado"?26:34;
  let cuerpo=`<path d="M${-w} -38 Q${-w-2} -84 ${-w+12} -92 L${w-12} -92 Q${w+2} -84 ${w} -38 Z" fill="${A}"${s}/>`,det="";
  if(vista!=="lado"){
    if(p.ropa==="gabardina"){cuerpo=`<path d="M-38 -20 Q-40 -84 -24 -92 L24 -92 Q40 -84 38 -20 Z" fill="${A}"${s}/>`;det=vista==="frente"?`<path d="M0 -92 L-10 -20 M0 -92 L10 -20" stroke="${B}" stroke-width="3"/><path d="M-6 -92 L0 -60 L6 -92" fill="#f1efe8"/><circle cx="-14" cy="-62" r="2.5" fill="${B}"/><circle cx="-14" cy="-46" r="2.5" fill="${B}"/><rect x="-34" y="-50" width="68" height="5" fill="${B}"/>`:`<path d="M0 -92 L0 -20" stroke="${B}" stroke-width="3"/><rect x="-34" y="-50" width="68" height="5" fill="${B}"/>`;}
    if(p.ropa==="sudadera")det=vista==="frente"?`<path d="M-14 -92 q14 18 28 0" fill="${B}"/><rect x="-16" y="-58" width="32" height="14" rx="5" fill="${B}"/><path d="M-6 -86 v14 M6 -86 v14" stroke="#fff" stroke-width="2"/>`:`<path d="M-24 -92 q24 30 48 0 q-6 22 -24 26 q-18 -4 -24 -26z" fill="${B}"/>`;
    if(p.ropa==="chaqueta")det=`<path d="M-34 -70 L34 -54" stroke="${B}" stroke-width="10"/><path d="M-30 -48 L30 -62" stroke="#e5484d" stroke-width="7"/>`+(vista==="frente"?`<path d="M0 -92 V-38" stroke="#fff" stroke-width="2.5"/>`:"");
    if(p.ropa==="traje"&&vista==="frente")det=`<path d="M-8 -92 L0 -70 L8 -92 Z" fill="#f1efe8"/><path d="M-10 -92 L-2 -56 M10 -92 L2 -56" stroke="${osc(A,.6)}" stroke-width="3"/>`;
    if(p.ropa==="overol"){det=vista==="frente"?`<rect x="-20" y="-80" width="40" height="30" rx="4" fill="${B}"/><path d="M-20 -80 L-26 -92 M20 -80 L26 -92" stroke="${B}" stroke-width="6"/><rect x="-8" y="-72" width="16" height="10" rx="2" fill="#ffd36b"/>`:`<path d="M-24 -92 L20 -60 M24 -92 L-20 -60" stroke="${B}" stroke-width="6"/>`;cuerpo=`<path d="M-34 -38 Q-36 -84 -22 -92 L22 -92 Q36 -84 34 -38 Z" fill="#f1efe8"${s}/><path d="M-34 -38 Q-34 -60 -28 -70 L28 -70 Q34 -60 34 -38 Z" fill="${A}"/>`;}
    if(p.ropa==="bata"){cuerpo=`<path d="M-38 -24 Q-40 -84 -24 -92 L24 -92 Q40 -84 38 -24 Z" fill="${A}"${ln("#9aa6bf",2.5)}/>`;det=vista==="frente"?`<path d="M-8 -92 L0 -76 L8 -92 Z" fill="#7c6cf0"/><path d="M0 -76 V-24" stroke="${B}" stroke-width="2.5"/><rect x="14" y="-64" width="14" height="12" rx="2" fill="${B}"/><path d="M18 -66 v-6" stroke="#2f6bff" stroke-width="2.5"/>`:`<path d="M0 -92 V-24" stroke="${B}" stroke-width="2"/>`;}
    if(p.ropa==="blazer"&&vista==="frente")det=`<path d="M-10 -92 L0 -66 L10 -92 Z" fill="#f6e7f0"/><path d="M-12 -92 L-2 -48 M12 -92 L2 -48" stroke="${B}" stroke-width="4"/><circle cx="0" cy="-44" r="3" fill="#ffd36b"/>`;
  }else{
    if(p.ropa==="gabardina"||p.ropa==="bata")cuerpo=`<path d="M-24 -22 Q-28 -84 -14 -92 L14 -92 Q28 -84 26 -22 Z" fill="${A}"${s}/>`;
    det=`<path d="M-24 -60 L24 -60" stroke="${B}" stroke-width="4" opacity=".6"/>`;
  }
  return {piernas,cuerpo:cuerpo+det};
}
function brazos(p,vista,paso,objeto){
  const A=p.ropa==="overol"?"#f1efe8":p.c1,S=p.piel,s=ln(osc(A,.55),2.5);
  if(vista==="lado"){const a=-paso*32;
    return `<g class="brazo" transform="rotate(${a} 4 -86)"><rect x="-4" y="-90" width="14" height="40" rx="7" fill="${osc(A,.92)}"${s}/><circle cx="3" cy="-48" r="7" fill="${S}"/>${objeto}</g>`;}
  const a=paso*16;
  return `<g transform="rotate(${a} -34 -86)"><rect x="-44" y="-90" width="14" height="44" rx="7" fill="${A}"${s}/><circle cx="-37" cy="-44" r="7" fill="${S}"/></g><g class="brazo" transform="rotate(${-a} 34 -86)"><rect x="30" y="-90" width="14" height="44" rx="7" fill="${A}"${s}/><circle cx="37" cy="-44" r="7" fill="${S}"/>${objeto}</g>`;
}
function objetoDe(p,vista){
  const x=vista==="lado"?3:37,y=-44;
  switch(p.objeto){
    case "cuaderno":return `<rect x="${x-2}" y="${y-14}" width="18" height="24" rx="2" fill="#2b2f3a"/><rect x="${x+1}" y="${y-11}" width="12" height="2" fill="#ffd36b"/>`;
    case "lapiz":return `<rect x="${x-2}" y="${y-22}" width="5" height="26" rx="2" fill="#ffd36b" transform="rotate(20 ${x} ${y})"/>`;
    case "camara":return `<rect x="${x-6}" y="${y-4}" width="22" height="16" rx="3" fill="#2b2b2b"/><circle cx="${x+5}" cy="${y+4}" r="5" fill="#7cc4ff" stroke="#111" stroke-width="2"/>`;
    case "celular":return `<rect x="${x-3}" y="${y-18}" width="12" height="20" rx="2" fill="#111"/><rect x="${x-1}" y="${y-16}" width="8" height="14" fill="#7cc4ff"/>`;
    case "llave":return `<path d="M${x} ${y} l14 -22" stroke="#9aa3b2" stroke-width="5" stroke-linecap="round"/><circle cx="${x+15}" cy="${y-24}" r="6" fill="none" stroke="#9aa3b2" stroke-width="4"/>`;
    case "tablet":return `<rect x="${x-6}" y="${y-20}" width="24" height="30" rx="3" fill="#1d2433"/><path d="M${x-2} ${y+2} l5 -6 l5 3 l6 -10" stroke="#3fd68c" stroke-width="2.5" fill="none"/>`;
    case "carpeta":return `<rect x="${x-4}" y="${y-16}" width="22" height="26" rx="2" fill="#f5d27a" stroke="#b8902e"/>`;
  }
  return "";
}
function accesorio(p,vista){
  const C=p.accC;
  if(p.acc==="bufanda")return vista==="espalda"?`<rect x="-24" y="-98" width="48" height="14" rx="7" fill="${C}"/><rect x="6" y="-90" width="12" height="34" rx="4" fill="${C}"/>`:`<rect x="-24" y="-98" width="48" height="14" rx="7" fill="${C}"/><rect x="-18" y="-90" width="12" height="38" rx="4" fill="${C}"/>`;
  if(p.acc==="corbata"&&vista==="frente")return `<path d="M0 -88 l6 6 l-6 30 l-6 -30z" fill="${C}" transform="rotate(8 0 -88)"/>`;
  return "";
}
function accCabeza(p,vista,gorro){
  const C=p.accC;
  if(p.acc==="audifonos")return vista==="lado"?`<path d="M-18 -86 q22 10 40 0" stroke="${C}" stroke-width="5" fill="none"/><circle cx="2" cy="-84" r="8" fill="${C}"/>`:`<path d="M-26 -86 q26 14 52 0" stroke="${C}" stroke-width="5" fill="none"/><circle cx="-27" cy="-86" r="8" fill="${C}"/><circle cx="27" cy="-86" r="8" fill="${C}"/><circle cx="-27" cy="-86" r="3.5" fill="#f08fb5"/><circle cx="27" cy="-86" r="3.5" fill="#f08fb5"/>`;
  if(p.acc==="gorra"&&!gorro)return vista==="lado"?`<path d="M-46 -160 Q-40 -200 6 -198 Q44 -194 46 -160 Z" fill="${C}"/><path d="M46 -160 q24 0 30 6 l-30 0z" fill="${osc(C)}"/>`:`<path d="M-48 -158 Q-44 -204 0 -204 Q44 -204 48 -158 Z" fill="${C}"/>${vista==="frente"?`<rect x="-14" y="-196" width="28" height="12" rx="4" fill="#fff"/><text x="0" y="-186" text-anchor="middle" font-size="10" font-weight="800" fill="${C}" font-family="sans-serif">RBM</text>`:""}`;
  if(p.acc==="gafas")return vista==="lado"?`<rect x="-8" y="-176" width="30" height="12" rx="6" fill="#ffd36b" stroke="${C}" stroke-width="3"/>`:vista==="frente"?`<path d="M-48 -168 L48 -168" stroke="${C}" stroke-width="5"/><circle cx="-18" cy="-170" r="11" fill="#ffd36b" stroke="${C}" stroke-width="3"/><circle cx="18" cy="-170" r="11" fill="#ffd36b" stroke="${C}" stroke-width="3"/>`:`<path d="M-48 -168 L48 -168" stroke="${C}" stroke-width="5"/>`;
  if(p.acc==="lentes"&&vista==="frente")return `<circle cx="-18" cy="-130" r="16" fill="none" stroke="${C}" stroke-width="3"/><circle cx="18" cy="-130" r="16" fill="none" stroke="${C}" stroke-width="3"/><path d="M-3 -131 h6" stroke="${C}" stroke-width="3"/>`;
  if(p.acc==="lentes"&&vista==="lado")return `<circle cx="24" cy="-130" r="13" fill="none" stroke="${C}" stroke-width="3"/><path d="M11 -132 h-30" stroke="${C}" stroke-width="3"/>`;
  if(p.acc==="diadema")return vista==="lado"?`<path d="M-10 -194 q40 10 30 60" stroke="${C}" stroke-width="4" fill="none"/><circle cx="-8" cy="-130" r="10" fill="${C}"/>`:`<path d="M-48 -140 Q-48 -200 0 -200 Q48 -200 48 -140" stroke="${C}" stroke-width="4" fill="none"/><rect x="-56" y="-148" width="12" height="20" rx="5" fill="${C}"/><rect x="44" y="-148" width="12" height="20" rx="5" fill="${C}"/>${vista==="frente"?`<path d="M50 -128 q-6 22 -34 18" stroke="${C}" stroke-width="3" fill="none"/><circle cx="14" cy="-110" r="4" fill="${C}"/>`:""}`;
  return "";
}
function gorroDe(g,vista){
  const f=vista==="lado"?1:1;
  if(g==="santa")return `<path d="M-50 -172 Q-40 -236 22 -232 Q56 -228 66 -196 Q50 -214 30 -206 Q50 -190 50 -172 Z" fill="#d7263d"${ln("#8e1626",3)}/><circle cx="66" cy="-194" r="12" fill="#fff"/><rect x="-56" y="-184" width="112" height="20" rx="10" fill="#fff"${ln("#d9d9d9",2)}/>`;
  if(g==="bruja")return `<ellipse cx="0" cy="-180" rx="70" ry="13" fill="#3a2350"${ln("#1d1030",3)}/><path d="M-40 -182 Q-20 -232 8 -268 Q20 -246 28 -238 Q16 -236 40 -182 Z" fill="#4b2d6b"${ln("#1d1030",3)}/><rect x="-38" y="-198" width="78" height="12" fill="#ff8a2a"/>`;
  if(g==="fiesta")return `<path d="M-24 -186 L4 -262 L30 -188 Z" fill="#ff5c8a"${ln("#b3254f",3)}/><path d="M-14 -212 L22 -210 M-4 -238 L14 -236" stroke="#ffd36b" stroke-width="6"/><circle cx="4" cy="-264" r="9" fill="#ffd36b"/>`;
  if(g==="corona")return `<path d="M-30 -186 L-30 -216 L-15 -200 L0 -222 L15 -200 L30 -216 L30 -186 Z" fill="#ffd36b"${ln("#b8902e",3)}/>`;
  return "";
}
// opciones: vista frente|espalda|lado ; paso -1..1 ; expr normal|feliz|duerme ; gorro ; sinPiernas ; cabeza "abajo" (dormido en el escritorio)
function chibi(id,o={}){
  const p=CH[id];if(!p)return "";
  const vista=o.vista||"frente",paso=o.paso||0,expr=o.expr||"normal",S=p.piel,sp=ln(osc(S,.7),3);
  const t=torso(p,vista,paso,o.sinPiernas),obj=objetoDe(p,vista),bz=brazos(p,vista,paso,vista==="espalda"?"":(o.sinObjeto?"":obj));
  const bob=Math.abs(paso)*4;
  let cab;
  if(vista==="frente")cab=`${peloAtras(p,vista)}<ellipse cx="0" cy="-138" rx="46" ry="44" fill="${S}"${sp}/><ellipse cx="-45" cy="-130" rx="6" ry="9" fill="${S}"${sp}/><ellipse cx="45" cy="-130" rx="6" ry="9" fill="${S}"${sp}/><ellipse cx="0" cy="-138" rx="44" ry="42" fill="${S}"/>${cara(p,expr)}${peloFrente(p)}${accCabeza(p,vista,o.gorro)}${gorroDe(o.gorro,vista)}`;
  else if(vista==="espalda")cab=`<ellipse cx="0" cy="-138" rx="46" ry="44" fill="${S}"${sp}/><ellipse cx="-45" cy="-130" rx="6" ry="9" fill="${S}"${sp}/><ellipse cx="45" cy="-130" rx="6" ry="9" fill="${S}"${sp}/><path d="M-50 -126 Q-56 -194 0 -194 Q56 -194 50 -126 Q40 -98 0 -96 Q-40 -98 -50 -126Z" fill="${p.pelo}"${ln(osc(p.pelo,.6))}/>${peloAtras(p,vista)}${accCabeza(p,vista,o.gorro)}${gorroDe(o.gorro,vista)}`;
  else cab=`${p.peinado==="cola"||p.peinado==="trenza"?peloAtras(p,vista):""}<ellipse cx="2" cy="-138" rx="44" ry="44" fill="${S}"${sp}/><ellipse cx="-12" cy="-128" rx="6" ry="9" fill="${osc(S,.92)}"/>${caraLado(p,expr)}${peloLado(p)}${accCabeza(p,vista,o.gorro)}${gorroDe(o.gorro,vista)}`;
  const cabT=o.cabeza==="abajo"?` transform="translate(10,66) rotate(28 0 -100)"`:"";
  const esp=vista==="espalda";
  return `<g transform="translate(0,${-bob})">${o.sinSombra?"":`<ellipse cx="0" cy="${bob}" rx="34" ry="7" fill="#000" opacity=".16"/>`}${t.piernas}${esp?bz:""}${t.cuerpo}${accesorio(p,vista)}${esp?"":bz}<g class="cabeza"${cabT}>${cab}</g></g>`;
}
// ---------- espíritus (uno por personaje, criaturas originales) ----------
const ESP={
  "estratega":{n:"Gatito sombra",c:"#6b4fd8"},
  "copywriter":{n:"Fantasmita",c:"#ffffff"},
  "creativo":{n:"Llamita",c:"#ff8a2a"},
  "media-buyer":{n:"Diablillo verde",c:"#3fd68c"},
  "optimizador":{n:"Robofantasma",c:"#a9b4c6"},
  "analista":{n:"Medusa",c:"#5ab0ff"},
  "account":{n:"Conejita",c:"#c9a6ff"}
};
const colita=(c,s)=>`<path d="M-16 4 Q-18 -22 0 -24 Q18 -22 16 4 Q12 0 8 8 Q4 0 0 8 Q-4 0 -8 8 Q-12 0 -16 4Z" fill="${c}"${s}/>`;
const ojitos=(col="#1d2433",duerme)=>duerme?`<path d="M-9 -9 q3 3 6 0 M3 -9 q3 3 6 0" stroke="${col}" stroke-width="2" fill="none" stroke-linecap="round"/>`:`<ellipse cx="-6" cy="-9" rx="3" ry="4" fill="${col}"/><ellipse cx="6" cy="-9" rx="3" ry="4" fill="${col}"/><circle cx="-5" cy="-10.5" r="1.2" fill="#fff"/><circle cx="7" cy="-10.5" r="1.2" fill="#fff"/>`;
const mejillas=`<ellipse cx="-11" cy="-3" rx="3" ry="2" fill="#ff7a9a" opacity=".6"/><ellipse cx="11" cy="-3" rx="3" ry="2" fill="#ff7a9a" opacity=".6"/>`;
function espiritu(id,duerme){
  const e=ESP[id];if(!e)return "";const c=e.c,s=ln(osc(c==="#ffffff"?"#c9d2e3":c,.6),2);
  let cuerpo="";
  switch(id){
    case "estratega":cuerpo=`<path d="M-13 -16 l-5 -14 l12 8z M13 -16 l5 -14 l-12 8z" fill="${c}"${s}/>${colita(c,s)}<ellipse cx="-6" cy="-9" rx="3.4" ry="4" fill="#ffe27a"/><ellipse cx="6" cy="-9" rx="3.4" ry="4" fill="#ffe27a"/><rect x="-6.6" y="-12" width="1.4" height="6" fill="#2a1a4a"/><rect x="5.4" y="-12" width="1.4" height="6" fill="#2a1a4a"/><path d="M-3 -2 l3 2 l3 -2" stroke="#ffe27a" stroke-width="1.5" fill="none"/>`;break;
    case "copywriter":cuerpo=`${colita(c,s)}${ojitos("#1d2433",duerme)}${mejillas}<path d="M4 -24 l-8 -6 v10z M12 -24 l8 -6 v10z" fill="#ff6fa8"/><circle cx="8" cy="-24" r="3" fill="#ff6fa8"/>`;break;
    case "creativo":cuerpo=`<path d="M0 -34 Q8 -22 14 -24 Q20 -6 12 4 Q0 12 -12 4 Q-20 -8 -12 -20 Q-10 -12 -6 -12 Q-8 -26 0 -34Z" fill="${c}"${s}/><path d="M0 -14 Q6 -6 4 2 Q0 6 -4 2 Q-6 -6 0 -14Z" fill="#ffd36b"/>${ojitos("#5a2a00",duerme)}`;break;
    case "media-buyer":cuerpo=`<path d="M-12 -18 l-4 -12 l9 6z M12 -18 l4 -12 l-9 6z" fill="#e5484d"/>${colita(c,s)}${ojitos("#0b3d24",duerme)}${mejillas}<path d="M14 0 q10 2 8 -8 l3 -2 l-1 4" stroke="${osc(c,.6)}" stroke-width="2" fill="none"/>`;break;
    case "optimizador":cuerpo=`<path d="M0 -26 v-8" stroke="#6b778c" stroke-width="2"/><circle cx="0" cy="-35" r="3" fill="#ff5c6a"/><rect x="-16" y="-26" width="32" height="24" rx="8" fill="${c}"${s}/><path d="M-14 -4 Q-12 8 -6 6 Q0 10 6 6 Q12 8 14 -4Z" fill="${c}"${s}/>${duerme?`<path d="M-10 -14 h6 M4 -14 h6" stroke="#1d2433" stroke-width="2"/>`:`<rect x="-10" y="-18" width="7" height="6" rx="1" fill="#3fd6c8"/><rect x="3" y="-18" width="7" height="6" rx="1" fill="#3fd6c8"/>`}`;break;
    case "analista":cuerpo=`<path d="M-17 -8 Q-17 -30 0 -30 Q17 -30 17 -8 Z" fill="${c}"${s} opacity=".92"/>${[-12,-6,0,6,12].map((x,i)=>`<path d="M${x} -8 q${i%2?3:-3} 8 0 16" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".85"/>`).join("")}${ojitos("#0b2a55",duerme).replace(/-9/g,"-16").replace(/-10.5/g,"-17.5")}<ellipse cx="-11" cy="-11" rx="3" ry="2" fill="#ff7a9a" opacity=".6"/><ellipse cx="11" cy="-11" rx="3" ry="2" fill="#ff7a9a" opacity=".6"/>`;break;
    case "account":cuerpo=`<ellipse cx="-7" cy="-32" rx="4.5" ry="12" fill="${c}"${s}/><ellipse cx="7" cy="-32" rx="4.5" ry="12" fill="${c}"${s}/><ellipse cx="-7" cy="-31" rx="2" ry="8" fill="#ffc2da"/><ellipse cx="7" cy="-31" rx="2" ry="8" fill="#ffc2da"/>${colita(c,s)}${ojitos("#3a1a5a",duerme)}${mejillas}<path d="M-2 -4 l2 2 l2 -2" stroke="#3a1a5a" stroke-width="1.4" fill="none"/>`;break;
  }
  return `<circle cx="0" cy="-10" r="22" fill="${c==="#ffffff"?"#cfe3ff":c}" opacity=".22"/><g opacity=".96">${cuerpo}</g>`;
}
// ---------- fecha de Costa Rica (UTC-6) con prueba ?fecha=AAAA-MM-DD y ?hora=HH ----------
function ahoraCR(){
  const q=location.search,f=(q.match(/[?&]fecha=(\d{4})-(\d{2})-(\d{2})/)||[]),h=(q.match(/[?&]hora=(\d{1,2})/)||[])[1];
  const d=new Date(Date.now()-6*36e5);
  if(f[1])d.setUTCFullYear(+f[1],+f[2]-1,+f[3]);
  if(h!=null)d.setUTCHours(+h,0,0,0);
  return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes(),dia:d.getUTCDay(),t:Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())};
}
function pascua(y){ // domingo de Resurrección (algoritmo gregoriano)
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;
  return Date.UTC(y,mes-1,dia);
}
function temporada(F){
  const md=F.m*100+F.d,dia=864e5;
  if(F.m===7&&F.d===1)return "cumpleRicardo";
  if(F.m===1&&F.d<=2)return "anoNuevo";
  if(F.m===12&&F.d===31)return "anoNuevo";
  if(md>=1120||md<=106)return "navidad";
  if(F.m===2&&F.d<=14)return "amor";
  const P=pascua(F.y);if(F.t>=P-7*dia&&F.t<=P)return "semanaSanta";
  if(F.m===9)return "patria";
  if(F.m===10&&F.d>=20)return "halloween";
  return "";
}
// ---------- piezas de decoración ----------
const corazon=(x,y,s,c,cls="")=>`<path class="${cls}" d="M${x} ${y+s*.9} C${x-s*1.4} ${y-s*.1} ${x-s*.8} ${y-s*1.1} ${x} ${y-s*.35} C${x+s*.8} ${y-s*1.1} ${x+s*1.4} ${y-s*.1} ${x} ${y+s*.9}Z" fill="${c}"/>`;
const banderaCR=(x,y,w,h,cls="")=>{const u=h/6;return `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#002b7f"/><rect x="${x}" y="${y+u}" width="${w}" height="${u*4}" fill="#fff"/><rect x="${x}" y="${y+u*2}" width="${w}" height="${u*2}" fill="#ce1126"/></g>`};
function guirnalda(W,y0,caida,n,pieza,cuerda="#5a4a3a"){
  let s="",it="";const tramo=W/n;
  for(let i=0;i<n;i++){const x0=i*tramo,x1=x0+tramo,cx=(x0+x1)/2;
    s+=`<path d="M${x0} ${y0} Q${cx} ${y0+caida*2} ${x1} ${y0}" fill="none" stroke="${cuerda}" stroke-width="2.5"/>`;
    const m=7;for(let j=1;j<m;j++){const t=j/m,x=x0+t*tramo,y=(1-t)*(1-t)*y0+2*(1-t)*t*(y0+caida*2)+t*t*y0;it+=pieza(x,y,i*m+j);}}
  return s+it;
}
const regalo=(x,y,w,h,c,l)=>`<g><rect x="${x}" y="${y-h}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${x+w/2-3}" y="${y-h}" width="6" height="${h}" fill="${l}"/><rect x="${x}" y="${y-h*.6}" width="${w}" height="5" fill="${l}"/><path d="M${x+w/2} ${y-h} q-10 -10 -12 0 z M${x+w/2} ${y-h} q10 -10 12 0z" fill="${l}"/></g>`;
const arbol=(x,y)=>`<g><rect x="${x-9}" y="${y-28}" width="18" height="28" fill="#7a4e2d"/><path d="M${x} ${y-200} L${x+46} ${y-120} L${x+28} ${y-120} L${x+64} ${y-60} L${x+40} ${y-60} L${x+78} ${y-22} L${x-78} ${y-22} L${x-40} ${y-60} L${x-64} ${y-60} L${x-28} ${y-120} L${x-46} ${y-120} Z" fill="#1f8a4c" stroke="#13603a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M${x-36} ${y-112} Q${x} ${y-96} ${x+38} ${y-118} M${x-56} ${y-56} Q${x} ${y-36} ${x+58} ${y-60}" stroke="#ffd36b" stroke-width="3" fill="none"/>
  ${[[-14,-140,"#e5484d"],[18,-104,"#7cc4ff"],[-30,-80,"#ffd36b"],[26,-70,"#e5484d"],[-50,-34,"#c9a6ff"],[6,-44,"#ffd36b"],[52,-32,"#7cc4ff"],[-8,-170,"#ffd36b"]].map(([dx,dy,c],i)=>`<circle class="luz" style="animation-delay:${i*.27}s" cx="${x+dx}" cy="${y+dy}" r="6" fill="${c}"/>`).join("")}
  <path d="M${x} ${y-222} l6 12 l13 1 l-10 8 l4 13 l-13 -7 l-13 7 l4 -13 l-10 -8 l13 -1z" fill="#ffd36b" stroke="#d9a520" stroke-width="2"/></g>`;
const pastora=(x,y)=>`<g><path d="M${x-16} ${y-26} h32 l-5 26 h-22z" fill="#c9764b"/>${[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-52}" rx="7" ry="18" fill="#d7263d" transform="rotate(${a} ${x} ${y-40}) translate(0,-6)"/>`).join("")}<circle cx="${x}" cy="${y-40}" r="5" fill="#ffd36b"/><path d="M${x-14} ${y-28} q-10 -6 -14 -16 M${x+14} ${y-28} q10 -6 14 -16" stroke="#2f9e5b" stroke-width="5" fill="none"/></g>`;
const corona=(x,y,r)=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#1f8a4c" stroke-width="${r*.45}"/>${[...Array(8)].map((_,i)=>{const a=i/8*6.283;return `<circle cx="${(x+Math.cos(a)*r).toFixed(1)}" cy="${(y+Math.sin(a)*r).toFixed(1)}" r="${r*.13}" fill="${i%2?"#e5484d":"#ffd36b"}"/>`}).join("")}<path d="M${x-10} ${y+r} l10 -8 l10 8 l-4 14 l-6 -8 l-6 8z" fill="#d7263d"/></g>`;
const calabaza=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-22" rx="30" ry="22" fill="#ff8a2a" stroke="#c45a10" stroke-width="3"/><path d="M-10 -42 q10 22 0 40 M10 -42 q-10 22 0 40" stroke="#c45a10" stroke-width="2.5" fill="none"/><rect x="-3" y="-50" width="6" height="10" rx="2" fill="#4e7a2a"/><path d="M-16 -28 l6 -7 l6 7z M4 -28 l6 -7 l6 7z" fill="#3a1d00"/><path d="M-14 -14 q14 10 28 0 l-4 2 l-3 -3 l-4 3 l-4 -3 l-4 3 l-3 -3z" fill="#3a1d00"/></g>`;
const murcielago=(x,y,s,i)=>`<g class="vuela" style="animation-delay:${i*.7}s"><path transform="translate(${x},${y}) scale(${s})" d="M0 0 q-8 -8 -22 -6 q6 4 4 10 q-6 -2 -10 2 q10 2 14 8 q6 -6 14 -6 q8 0 14 6 q4 -6 14 -8 q-4 -4 -10 -2 q-2 -6 4 -10 q-14 -2 -22 6z" fill="#2a1d3a"/></g>`;
const telarana=(x,y,r,flip)=>{let s="";const sg=flip?-1:1;for(let i=0;i<=4;i++){const a=i/4*Math.PI/2;s+=`<line x1="${x}" y1="${y}" x2="${(x+sg*Math.cos(a)*r).toFixed(1)}" y2="${(y+Math.sin(a)*r).toFixed(1)}"/>`;}for(let k=1;k<=3;k++){const rr=r*k/3.4;let d="";for(let i=0;i<=4;i++){const a=i/4*Math.PI/2;d+=(i?"L":"M")+(x+sg*Math.cos(a)*rr).toFixed(1)+" "+(y+Math.sin(a)*rr).toFixed(1)+" ";}s+=`<path d="${d}" fill="none"/>`;}return `<g stroke="#fff" stroke-width="1.5" opacity=".75">${s}</g>`};
const farol=(x,y,c)=>`<g class="balancea"><line x1="${x}" y1="${y-60}" x2="${x}" y2="${y-34}" stroke="#5a4a3a" stroke-width="2.5"/><rect x="${x-16}" y="${y-36}" width="32" height="6" rx="2" fill="#5a4a3a"/><path d="M${x-14} ${y-30} h28 l-3 32 h-22z" fill="${c}" opacity=".9"/><rect x="${x-14}" y="${y+2}" width="28" height="6" rx="2" fill="#5a4a3a"/><circle cx="${x}" cy="${y-14}" r="6" fill="#fff6c2"/></g>`;
const palma=(x,y,s=1,flip)=>`<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})"><path d="M0 0 q20 -60 6 -130" stroke="#5e8a2a" stroke-width="5" fill="none"/>${[...Array(9)].map((_,i)=>{const t=i/9,yy=-14-t*110,xx=Math.sin(t*2.6)*10+4;return `<path d="M${xx} ${yy} q-24 -6 -34 6 M${xx} ${yy} q24 -10 32 0" stroke="#7fb03a" stroke-width="5" fill="none" stroke-linecap="round"/>`}).join("")}</g>`;
const lirio=(x,y)=>`<g><path d="M${x-14} ${y-30} h28 l-4 30 h-20z" fill="#e8e3f7"/><path d="M${x} ${y-30} v-50 M${x} ${y-50} l-18 -26 M${x} ${y-46} l18 -22" stroke="#4e7a2a" stroke-width="3"/>${[[x,y-86],[x-20,y-80],[x+20,y-72]].map(([a,b])=>`<path d="M${a} ${b+10} l-10 -14 l10 4 l10 -4z M${a} ${b+10} l-4 -18 l4 6 l4 -6z" fill="#fff" stroke="#d9d2ea" stroke-width="1.5"/><circle cx="${a}" cy="${b+4}" r="2" fill="#ffd36b"/>`).join("")}</g>`;
const globo=(x,y,c,i,piso)=>`<g class="globo" style="animation-delay:${i*.5}s"><line x1="${x}" y1="${y+22}" x2="${x+3}" y2="${piso}" stroke="#777"/><ellipse cx="${x}" cy="${y}" rx="17" ry="21" fill="${c}"/><ellipse cx="${x-6}" cy="${y-8}" rx="4" ry="6" fill="#fff" opacity=".5"/></g>`;
const pastel=(x,y)=>`<g><rect x="${x}" y="${y-30}" width="54" height="30" rx="5" fill="#f7d6e0"/><rect x="${x}" y="${y-16}" width="54" height="6" fill="#ff5c8a"/><path d="M${x} ${y-30} q9 8 18 0 q9 8 18 0 q9 8 18 0" fill="#fff"/>${[12,27,42].map(dx=>`<rect x="${x+dx-2}" y="${y-46}" width="4" height="16" fill="#7cc4ff"/><ellipse class="llama" cx="${x+dx}" cy="${y-50}" rx="3.2" ry="5" fill="#ffb02e"/>`).join("")}</g>`;
// A: {W,H,piso,L,noche,F, pared:[x,y,r] (adorno de pared), sala:[x,y] (árbol/adorno grande), sala2:[x,y], mesaYo:[x,y]}
function decoracion(A){
  const F=A.F,tema=temporada(F),W=A.W,r={tema,pared:"",items:[],encima:"",cartel:null,gorro:null,cumpleYo:false,frases:null,cielo:null};
  const gy=A.L?18:14,ca=A.L?14:12;
  const md=F.m*100+F.d;r.fiesta=[1224,1225,1231,101,214,915,1031,701].includes(md)||(tema==="semanaSanta"&&F.t===pascua(F.y));
  if(tema==="navidad"||tema==="anoNuevo"){
    const cols=["#e5484d","#3fd68c","#ffd36b","#5ab0ff","#ff8ad0"];
    r.pared+=guirnalda(W,gy,ca,A.L?6:3,(x,y,i)=>`<g><rect x="${x-2.5}" y="${y}" width="5" height="5" fill="#333"/><ellipse class="luz" style="animation-delay:${(i%7)*.3}s" cx="${x}" cy="${y+11}" rx="5" ry="8" fill="${cols[i%5]}"/></g>`,"#2f5a36");
    r.pared+=corona(A.pared[0],A.pared[1],A.pared[2]);
    if(tema==="navidad"){
      r.items.push({y:A.sala[1],svg:arbol(A.sala[0],A.sala[1])+regalo(A.sala[0]-62,A.sala[1]+6,30,24,"#e5484d","#ffd36b")+regalo(A.sala[0]+30,A.sala[1]+8,34,28,"#5ab0ff","#fff")+regalo(A.sala[0]-20,A.sala[1]+12,26,20,"#3fd68c","#e5484d")});
      r.items.push({y:A.sala2[1],svg:pastora(A.sala2[0],A.sala2[1])});
      if(F.m===12)r.gorro="santa";
      if(F.m===12&&(F.d===24||F.d===25))r.cartel={txt:"¡Feliz Navidad! Les desea el equipo de RBM",c:"#d7263d"};
      else if(F.m===1)r.cartel={txt:"¡Felices Reyes! Últimos días del portal",c:"#1f8a4c"};
      r.frases=[["¡Ya huele a tamal!","¡Y a rompope!"],["¿Ya armaste el portal?","¡Claro que sí!"],["¡Ya vienen los aguinaldos!","¡Pura vida!"]];
    }else{
      r.cartel={txt:`¡Feliz Año Nuevo ${F.m===12?F.y+1:F.y}! Gracias por todo`,c:"#b8902e"};r.gorro="fiesta";
      r.items.push({y:A.sala[1],svg:arbol(A.sala[0],A.sala[1])});
      r.encima=confeti(W,["#ffd36b","#fff","#c9a6ff","#5ab0ff"]);
      r.frases=[["¡Feliz año nuevo!","¡Que sea el mejor!"],["¡Este año rompemos récords!","¡Con todo!"]];
    }
  }else if(tema==="amor"){
    const cols=["#ff5c8a","#e5484d","#ff9ec0"];
    r.pared+=guirnalda(W,gy,ca,A.L?6:3,(x,y,i)=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+10}" stroke="#c45" stroke-width="1.5"/>`+corazon(x,y+18,9,cols[i%3],"late"),"#ff9ec0");
    r.pared+=corazon(A.pared[0],A.pared[1]+4,A.pared[2]*.85,"#ff5c8a","late");
    r.items.push({y:A.sala2[1],svg:`<g><rect x="${A.sala2[0]-14}" y="${A.sala2[1]-30}" width="28" height="30" rx="5" fill="#ffd6e4"/><path d="M${A.sala2[0]} ${A.sala2[1]-30} v-34" stroke="#2f9e5b" stroke-width="3"/>${corazon(A.sala2[0],A.sala2[1]-70,10,"#e5484d")}${corazon(A.sala2[0]-14,A.sala2[1]-52,7,"#ff5c8a")}${corazon(A.sala2[0]+14,A.sala2[1]-56,7,"#ff9ec0")}</g>`});
    r.encima=`<g pointer-events="none">${[...Array(14)].map((_,i)=>`<g class="sube" style="animation-delay:${(i*.9)%9}s;animation-duration:${8+i%5}s">${corazon((i*97+40)%W,A.H-10,6+i%4,cols[i%3])}</g>`).join("")}</g>`;
    if(F.d===14)r.cartel={txt:"¡Feliz Día del Amor y la Amistad!",c:"#e5487a"};
    r.frases=[["¡Sos un gran amigo!","¡Igualmente!"],["Te traje un chocolate","¡Qué lindo!"],["¡Feliz mes del amor!","¡Y la amistad!"]];
  }else if(tema==="semanaSanta"){
    const P=pascua(F.y);
    r.pared+=guirnalda(W,gy,ca,A.L?5:3,(x,y,i)=>i%2?`<path d="M${x-8} ${y} l8 18 l8 -18z" fill="${i%4===1?"#6a2c91":"#f3ecff"}"/>`:"","#6a2c91");
    r.pared+=palma(A.pared[0]-26,A.pared[1]+40,.45)+palma(A.pared[0]+26,A.pared[1]+40,.45,true);
    r.items.push({y:A.sala2[1],svg:lirio(A.sala2[0],A.sala2[1])});
    r.cartel=F.t===P?{txt:"¡Felices Pascuas de Resurrección!",c:"#b8902e"}:{txt:"Semana Santa · tiempo de descanso y reflexión",c:"#6a2c91"};
    r.frases=[["¿Hay chiverre este año?","¡Y miel de chiverre!"],["¿Se va para la playa?","¡Unos días nada más!"],["¿Probaste el arroz con leche?","¡Delicioso!"]];
  }else if(tema==="patria"){
    r.pared+=guirnalda(W,gy,ca,A.L?6:3,(x,y,i)=>i%2?banderaCR(x-11,y+1,22,15,"ondea"):`<path d="M${x-7} ${y} l7 14 l7 -14z" fill="${["#002b7f","#fff","#ce1126"][i%3]}"/>`,"#002b7f");
    r.pared+=`<g><line x1="${A.pared[0]-30}" y1="${A.pared[1]-30}" x2="${A.pared[0]-30}" y2="${A.pared[1]+46}" stroke="#7a4e2d" stroke-width="4"/>${banderaCR(A.pared[0]-28,A.pared[1]-30,62,40,"ondea")}</g>`;
    if(F.d===14||F.d===15){r.items.push({y:A.sala2[1],svg:farol(A.sala2[0]-30,A.sala2[1]-10,"#ce1126")+farol(A.sala2[0]+10,A.sala2[1]-4,"#002b7f")});r.gorro=null;}
    r.cartel=F.d<=15?{txt:"¡Viva Costa Rica! · 15 de setiembre",c:"#002b7f"}:{txt:"Mes de la Patria · ¡Pura vida!",c:"#002b7f"};
    r.frases=[["¿Ya hiciste tu farol?","¡Lo tengo listo!"],["¡Viva Costa Rica!","¡Pura vida!"],["¿Vas al desfile?","¡Claro!"]];
  }else if(tema==="halloween"){
    const cols=["#ff8a2a","#3a2350","#7fd34e"];
    r.pared+=guirnalda(W,gy,ca,A.L?6:3,(x,y,i)=>`<path d="M${x-8} ${y} l8 16 l8 -16z" fill="${cols[i%3]}"/>`,"#3a2350");
    r.pared+=telarana(0,0,A.L?110:80)+telarana(W,0,A.L?110:80,true);
    r.pared+=[...Array(A.L?5:3)].map((_,i)=>murcielago(A.pared[0]-120+i*70,70+(i%2)*40,1,i)).join("");
    r.items.push({y:A.sala[1],svg:calabaza(A.sala[0]-30,A.sala[1],1.1)+calabaza(A.sala[0]+34,A.sala[1]+6,.8)});
    r.items.push({y:A.sala2[1],svg:calabaza(A.sala2[0],A.sala2[1],.7)});
    if(F.d===31){r.gorro="bruja";r.cartel={txt:"¡Feliz Halloween! 🎃",c:"#3a2350"};}
    r.frases=[["¿Dulce o truco?","¡Dulce, porfa!"],["¡Buuu!","¡Qué susto!"],["¿De qué te vas a disfrazar?","¡Secreto!"]];
  }else if(tema==="cumpleRicardo"){
    r.cumpleYo=true;r.gorro="fiesta";
    const cols=["#ff5c8a","#ffd36b","#5ab0ff","#3fd68c","#c9a6ff"];
    r.pared+=guirnalda(W,gy,ca,A.L?6:3,(x,y,i)=>`<path d="M${x-9} ${y} l9 18 l9 -18z" fill="${cols[i%5]}"/>`,"#b8902e");
    const [mx,my]=A.mesaYo;
    r.items.push({y:my+1,svg:pastel(mx-80,my)+[[mx-100,my-110,"#ff5c8a"],[mx-70,my-135,"#ffd36b"],[mx+100,my-120,"#5ab0ff"],[mx+75,my-145,"#3fd68c"]].map(([x,y,c],i)=>globo(x,y,c,i,my)).join("")});
    r.cartel={txt:"¡Feliz cumpleaños, Ricardo! Gracias por guiar al equipo",c:"#ff5c8a"};
    r.encima=confeti(W,cols);
    r.frases=[["¡Feliz cumple, Ricardo!","¡Salud por el jefe!"],["¡Que cumplás muchos más!","¡Y con muchos clientes!"],["¿Quién trae el queque?","¡Ya está en su escritorio!"]];
  }
  return r;
}
function confeti(W,cols){let c="";for(let i=0;i<46;i++)c+=`<rect x="${(i*137)%W}" y="${-20-(i*53)%120}" width="${6+i%4}" height="${10+i%5}" fill="${cols[i%cols.length]}" style="animation-duration:${4+(i%7)*.7}s;animation-delay:${(i%11)*.45}s"/>`;return `<g class="confeti" pointer-events="none">${c}</g>`}
// Paleta de la oficina
function paleta(noche){
  return noche?{pared1:"#2b2d55",pared2:"#232548",zocalo:"#3a3d70",piso:"#5b4a6e",piso2:"#52425f",alfombra:"#3fb5a5",sofa:"#d86a7a",sofa2:"#bf5466",cafe:"#7a5a74",mesa:"#d9c2ff",mesa2:"#8e74b8",borde:"#1d1f3a"}
              :{pared1:"#fff6ea",pared2:"#ffe9dc",zocalo:"#bfe8df",piso:"#efc69b",piso2:"#e9bf93",alfombra:"#5fc9b6",sofa:"#ff8a7a",sofa2:"#f06d63",cafe:"#a77c63",mesa:"#fff1dc",mesa2:"#d9a87c",borde:"#e9d3bd"};
}
const ANIMOS={feliz:{n:"Feliz",c:"#3fd68c"},bien:{n:"Bien",c:"#7cc4ff"},cansado:{n:"Cansado",c:"#c9a6ff"},triste:{n:"Triste",c:"#5a8dee"},enojado:{n:"Enojado",c:"#ff5c5c"},dormido:{n:"Descansando",c:"#9aa7bd"}};
function iconoAnimo(k){const a=ANIMOS[k];if(!a)return "";const L="#2d2116";let cara="";
  if(k==="feliz")cara=`<path d="M-5 -2 q2 -3 4 0 M1 -2 q2 -3 4 0" stroke="${L}" stroke-width="1.6" fill="none"/><path d="M-5 3 q5 6 10 0z" fill="${L}"/>`;
  if(k==="bien")cara=`<circle cx="-3.5" cy="-2" r="1.4" fill="${L}"/><circle cx="3.5" cy="-2" r="1.4" fill="${L}"/><path d="M-4 3 q4 3 8 0" stroke="${L}" stroke-width="1.6" fill="none"/>`;
  if(k==="cansado")cara=`<path d="M-6 -2 h4 M2 -2 h4" stroke="${L}" stroke-width="1.6"/><ellipse cx="0" cy="4" rx="2" ry="1.6" fill="${L}"/>`;
  if(k==="triste")cara=`<circle cx="-3.5" cy="-2" r="1.4" fill="${L}"/><circle cx="3.5" cy="-2" r="1.4" fill="${L}"/><path d="M-4 5 q4 -4 8 0" stroke="${L}" stroke-width="1.6" fill="none"/><path d="M-6 0 q-1 3 0 4 q1 -1 0 -4z" fill="#1d5fd0"/>`;
  if(k==="enojado")cara=`<path d="M-6 -5 l4 2 M6 -5 l-4 2" stroke="${L}" stroke-width="1.6"/><circle cx="-3.5" cy="-1" r="1.3" fill="${L}"/><circle cx="3.5" cy="-1" r="1.3" fill="${L}"/><path d="M-4 5 q4 -4 8 0" stroke="${L}" stroke-width="1.6" fill="none"/>`;
  if(k==="dormido")cara=`<path d="M-6 -1 q2 2 4 0 M2 -1 q2 2 4 0" stroke="${L}" stroke-width="1.6" fill="none"/>`;
  return `<g class="animo-ic"><circle r="11" fill="${a.c}" stroke="#fff" stroke-width="2.5"/>${cara}</g>`;}
const enojo=()=>`<g class="enojo"><path d="M-6 -6 q4 2 2 6 M6 -6 q-4 2 -2 6 M-6 6 q4 -2 2 -6 M6 6 q-4 -2 -2 -6" stroke="#ff3b3b" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
const nube=()=>`<g class="nube"><ellipse cx="0" cy="0" rx="20" ry="10" fill="#8fa3c4"/><circle cx="-8" cy="-6" r="9" fill="#8fa3c4"/><circle cx="7" cy="-7" r="10" fill="#8fa3c4"/><g class="gotas"><path d="M-10 14 v6 M0 16 v6 M10 14 v6" stroke="#5ab0ff" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
window.ANIME={ANIMOS,iconoAnimo,enojo,nube,CH,chibi,espiritu,ESP,ahoraCR,temporada,decoracion,paleta,pascua,confeti};
})();
