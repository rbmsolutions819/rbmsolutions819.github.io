// Avisos al celular del CRM (Web Push), enviados desde GitHub Actions cada pocos minutos.
// · La llave VAPID se deriva de la llave de Firebase (secreto FIREBASE_SERVICE_ACCOUNT): nadie tiene que copiarla.
//   La parte pública queda en crm/avisos-clave.txt para que el CRM se suscriba.
// · Los celulares suscritos se guardan en Firestore (crm_avisos), solo el administrador los escribe.
// · Avisa: cuando un rol del equipo entrega su trabajo, cuando alguien escribe y cuando llegan muestras nuevas del buscador.
import nodeCrypto from "node:crypto"; import fs from "node:fs";
const { subtle } = globalThis.crypto;
const enc = new TextEncoder();
const b64u = b => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64u = s => new Uint8Array(Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64"));
const unir = (...p) => { const o = new Uint8Array(p.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
const sa = JSON.parse(process.env.LLAVE || "{}");
const ROLES = { estratega: "El Estratega", copywriter: "El Copywriter", creativo: "El Creativo", "media-buyer": "El Media Buyer", optimizador: "El Optimizador", analista: "La Analista", account: "El Account Manager" };
const APP = "https://rbmsolutionscr.com/crm/";

// ---------- llave VAPID derivada ----------
function vapid() {
  const n = BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551");
  const h = BigInt("0x" + nodeCrypto.createHmac("sha256", sa.private_key).update("rbm-crm-vapid-v1").digest("hex"));
  const d = (h % (n - 1n)) + 1n, dHex = d.toString(16).padStart(64, "0");
  const ecdh = nodeCrypto.createECDH("prime256v1"); ecdh.setPrivateKey(Buffer.from(dHex, "hex"));
  const pub = ecdh.getPublicKey();
  return { publica: b64u(pub), jwk: { kty: "EC", crv: "P-256", d: b64u(Buffer.from(dHex, "hex")), x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33)), ext: true } };
}
async function jwtVapid(v, endpoint) {
  const cab = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" })), cu = b64u(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://rbmsolutionscr.com" }));
  const k = await subtle.importKey("jwk", v.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return cab + "." + cu + "." + b64u(await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(cab + "." + cu)));
}
async function hmac(clave, datos) { const k = await subtle.importKey("raw", clave, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return new Uint8Array(await subtle.sign("HMAC", k, datos)); }
async function cifrar(texto, p256dh, auth) {
  const uaPub = deB64u(p256dh), secreto = deB64u(auth);
  const par = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await subtle.exportKey("raw", par.publicKey));
  const uaKey = await subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await subtle.deriveBits({ name: "ECDH", public: uaKey }, par.privateKey, 256));
  const ikm = await hmac(await hmac(secreto, ecdh), unir(enc.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])));
  const sal = nodeCrypto.randomBytes(16), prk = await hmac(sal, ikm);
  const cek = (await hmac(prk, unir(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, unir(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const k = await subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const c = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, unir(enc.encode(texto), new Uint8Array([2]))));
  return unir(sal, new Uint8Array([0, 0, 16, 0]), new Uint8Array([asPub.length]), asPub, c);
}

// ---------- Firestore con la cuenta de servicio ----------
let TK = "";
async function token() {
  const ahora = Math.floor(Date.now() / 1000);
  const cab = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" })), cu = b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: ahora, exp: ahora + 3000 }));
  const firma = b64u(nodeCrypto.sign("RSA-SHA256", Buffer.from(cab + "." + cu), sa.private_key));
  const j = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: cab + "." + cu + "." + firma }) })).json();
  if (!j.access_token) throw new Error("token: " + JSON.stringify(j)); TK = j.access_token;
}
const BASE = () => `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
const dec = v => v == null ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue : "timestampValue" in v ? v.timestampValue : "nullValue" in v ? null : "arrayValue" in v ? (v.arrayValue.values || []).map(dec) : "mapValue" in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([a, b]) => [a, dec(b)])) : null;
const val = v => v === null || v === undefined ? { nullValue: null } : typeof v === "number" ? { integerValue: String(Math.round(v)) } : typeof v === "boolean" ? { booleanValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(val) } } : typeof v === "object" ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([a, b]) => [a, val(b)])) } } : { stringValue: String(v) };
async function lista(col) {
  const out = []; let pt = "";
  do { const r = await fetch(`${BASE()}/${col}?pageSize=300${pt ? "&pageToken=" + pt : ""}`, { headers: { Authorization: "Bearer " + TK } }); const j = await r.json();
    for (const d of j.documents || []) out.push({ id: d.name.split("/").pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([a, b]) => [a, dec(b)])), _creado: d.createTime });
    pt = j.nextPageToken || ""; } while (pt);
  return out;
}
async function leer(ruta) { const r = await fetch(`${BASE()}/${ruta}`, { headers: { Authorization: "Bearer " + TK } }); if (r.status === 404) return null; const d = await r.json(); return Object.fromEntries(Object.entries(d.fields || {}).map(([a, b]) => [a, dec(b)])); }
async function guardar(ruta, obj) { const r = await fetch(`${BASE()}/${ruta}`, { method: "PATCH", headers: { Authorization: "Bearer " + TK, "Content-Type": "application/json" }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(obj).map(([a, b]) => [a, val(b)])) }) }); if (!r.ok) throw new Error("guardar " + ruta + ": " + (await r.text())); }
async function borrar(ruta) { await fetch(`${BASE()}/${ruta}`, { method: "DELETE", headers: { Authorization: "Bearer " + TK } }); }

// ---------- enviar ----------
async function enviarATodos(v, subs, aviso) {
  let ok = 0;
  for (const s of subs) {
    try {
      const cuerpo = await cifrar(JSON.stringify(aviso), s.p256dh, s.auth);
      const r = await fetch(s.endpoint, { method: "POST", body: cuerpo, headers: { Authorization: `vapid t=${await jwtVapid(v, s.endpoint)}, k=${v.publica}`, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high" } });
      if (r.status === 404 || r.status === 410) await borrar("crm_avisos/" + s.id); else if (r.ok) ok++; else console.log("push", r.status, await r.text());
    } catch (e) { console.log("push error", e.message); }
  }
  return ok;
}
const corta = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

async function revisar() {
  const v = vapid(); await token();
  const subs = (await lista("crm_avisos")).filter(s => /^https:\/\//.test(s.endpoint || "") && s.p256dh && s.auth);
  const est = (await leer("crm_config/avisos_estado")) || null;
  const nuevo = { equipo: { ...(est?.equipo || {}) }, buzon: { ...(est?.buzon || {}) }, prosp: { ...(est?.prosp || {}) }, prueba: est?.prueba || "" };
  const avisos = [];
  // 1. reportes del equipo (Firestore y archivos públicos del repo)
  const eqFS = await lista("crm_equipo");
  const fechas = {};
  for (const e of eqFS) fechas[e.id] = { fecha: e.fecha || "", titulo: e.titulo, pendiente: e.pendiente };
  for (const rol of Object.keys(ROLES)) { try { const j = JSON.parse(fs.readFileSync(`crm/equipo/${rol}.json`, "utf8")); if (String(j.fecha || "") > String(fechas[rol]?.fecha || "")) fechas[rol] = { fecha: j.fecha, titulo: j.titulo, pendiente: j.pendiente }; } catch {} }
  // 2. buzón (lo que todavía no procesó el CRM)
  const buzon = await lista("crm_buzon");
  for (const b of buzon) {
    if (b.tipo === "reporte" && b.datos?.rol && String(b.datos.fecha || "") > String(fechas[b.datos.rol]?.fecha || "")) fechas[b.datos.rol] = { fecha: b.datos.fecha, titulo: b.datos.titulo, pendiente: b.datos.pendiente };
  }
  for (const [rol, f] of Object.entries(fechas)) {
    if (!f.fecha || f.fecha === nuevo.equipo[rol]) continue;
    if (est && ROLES[rol]) avisos.push({ title: `✅ ${ROLES[rol]} terminó`, body: corta(f.titulo, 80) + (f.pendiente ? `\nTu parte: ${corta(f.pendiente, 90)}` : ""), tag: "eq-" + rol });
    nuevo.equipo[rol] = f.fecha;
  }
  // 3. personas y muestras nuevas
  const muestras = [], mensajes = [];
  const clave = d => String(d.ig || d.negocio || "").toLowerCase();
  for (const b of buzon) {
    if (b.tipo !== "prospecto" || nuevo.buzon[b.id]) continue;
    nuevo.buzon[b.id] = Date.now(); const d = b.datos || {};
    if (d.estado === "nuevo") muestras.push(d.negocio || d.ig); else mensajes.push(`${d.contacto || "@" + d.ig}: ${corta(d.mensaje, 60)}`);
    nuevo.prosp["k:" + clave(d)] = Date.now();
  }
  const pros = await lista("crm_prospectos");
  for (const p of pros) {
    const h = Array.isArray(p.historial) ? p.historial : [], n = h.length, antes = nuevo.prosp[p.id];
    nuevo.prosp[p.id] = n;
    if (antes === undefined && !est) continue;
    if (antes !== undefined && n <= antes) continue;
    const ult = String(h[n - 1]?.t || ""), k = "k:" + clave(p);
    if (nuevo.prosp[k] && Date.now() - nuevo.prosp[k] < 6 * 36e5) continue;   // ya avisado desde el buzón
    if (ult.startsWith("Encontrado por el buscador")) muestras.push(p.negocio);
    else if (ult.startsWith("Escribió:")) mensajes.push(`${p.contacto || p.negocio}: ${corta(ult.replace("Escribió: ", ""), 60)}`);
  }
  if (est) {
    if (mensajes.length) avisos.push({ title: mensajes.length === 1 ? "💬 Te escribieron en Instagram" : `💬 ${mensajes.length} personas te escribieron`, body: mensajes.slice(0, 4).join("\n"), tag: "msj" });
    if (muestras.length) avisos.push({ title: `🔎 ${muestras.length} muestra${muestras.length > 1 ? "s" : ""} nueva${muestras.length > 1 ? "s" : ""} para contactar`, body: muestras.slice(0, 6).join(" · "), tag: "muestras" });
  }
  // 4. aviso de prueba pedido desde el CRM
  const pr = await leer("crm_config/avisos_prueba");
  if (pr?.pedido && pr.pedido !== nuevo.prueba) { avisos.push({ title: "🔔 Avisos de RBM CRM activados", body: "Así te van a llegar los avisos de tu equipo, de quien te escribe y de las muestras nuevas.", tag: "prueba" }); nuevo.prueba = pr.pedido; }
  // limpiar memoria vieja del buzón
  for (const [k, t] of Object.entries(nuevo.buzon)) if (Date.now() - t > 7 * 864e5) delete nuevo.buzon[k];
  for (const [k, t] of Object.entries(nuevo.prosp)) if (k.startsWith("k:") && Date.now() - t > 2 * 864e5) delete nuevo.prosp[k];
  let enviados = 0;
  for (const a of avisos) enviados += await enviarATodos(v, subs, { ...a, url: APP });
  await guardar("crm_config/avisos_estado", nuevo);
  console.log(`${subs.length} celulares · ${avisos.length} avisos · ${enviados} enviados${est ? "" : " (primera vez: solo se guardó el estado)"}`);
}
function clavePublica() { const v = vapid(); const f = "crm/avisos-clave.txt"; if (!fs.existsSync(f) || fs.readFileSync(f, "utf8").trim() !== v.publica) { fs.writeFileSync(f, v.publica + "\n"); console.log("Clave pública de avisos actualizada"); } }
const modo = process.argv[2];
if (modo === "clave") clavePublica(); else if (modo === "revisar") await revisar(); else console.log("Uso: avisos.mjs clave|revisar");
