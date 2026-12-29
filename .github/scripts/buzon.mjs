// Buzón privado del CRM para las tareas que corren en la nube (sin la computadora de Ricardo).
// · Las tareas escriben una lista [{ tipo:"prospecto"|"reporte", datos:{...} }] en un archivo JSON y corren:
//     node .github/scripts/buzon.mjs cifrar lista.json
//   Eso crea .github/buzon/<fecha>.enc CIFRADO (nadie lo puede leer en el repo público). Luego commit + push.
// · tipo "whatsapp": va al n8n de Ricardo, que le manda UN mensaje por negocio. La dirección (datos.gancho) solo viaja cifrada.
// · El workflow "Buzón del CRM" lo descifra con la llave de Firebase (secreto FIREBASE_SERVICE_ACCOUNT),
//   lo deja en la colección crm_buzon y borra el archivo. El CRM lo procesa al abrirse.
import crypto from "node:crypto"; import fs from "node:fs"; import path from "node:path";
const DIR = ".github/buzon", PUB = path.join(DIR, "clave-publica.pem");
const modo = process.argv[2];

function cifrar(archivo) {
  const items = JSON.parse(fs.readFileSync(archivo, "utf8"));
  if (!Array.isArray(items) || !items.length) throw new Error("La lista está vacía o no es un arreglo");
  for (const x of items) {
    if (!["prospecto", "reporte", "whatsapp"].includes(x.tipo) || typeof x.datos !== "object") throw new Error("Cada item necesita tipo (prospecto|reporte|whatsapp) y datos");
    if (Object.keys(x.datos).length > 12) throw new Error("datos admite máximo 12 campos");
  }
  const pub = fs.readFileSync(PUB, "utf8");
  const k = crypto.randomBytes(32), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", k, iv);
  const data = Buffer.concat([c.update(JSON.stringify(items), "utf8"), c.final()]);
  const out = { v: 1, k: crypto.publicEncrypt({ key: pub, oaepHash: "sha256" }, k).toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), data: data.toString("base64") };
  const nombre = path.join(DIR, new Date().toISOString().replace(/[:.]/g, "-") + "-" + crypto.randomBytes(3).toString("hex") + ".enc");
  fs.writeFileSync(nombre, JSON.stringify(out));
  console.log("Listo:", nombre, "(" + items.length + " cosas)");
}

const llave = () => JSON.parse(process.env.LLAVE || "{}");
function clave() {
  const sa = llave(); if (!sa.private_key) throw new Error("Falta FIREBASE_SERVICE_ACCOUNT");
  const pem = crypto.createPublicKey(sa.private_key).export({ type: "spki", format: "pem" });
  if (!fs.existsSync(PUB) || fs.readFileSync(PUB, "utf8") !== pem) { fs.writeFileSync(PUB, pem); console.log("Clave pública actualizada"); return true; }
  return false;
}
const b64u = b => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function token(sa) {
  const ahora = Math.floor(Date.now() / 1000);
  const cab = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" })), cu = b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: ahora, exp: ahora + 3000 }));
  const firma = b64u(crypto.sign("RSA-SHA256", Buffer.from(cab + "." + cu), sa.private_key));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: cab + "." + cu + "." + firma }) });
  const j = await r.json(); if (!j.access_token) throw new Error("No se pudo obtener el token: " + JSON.stringify(j)); return j.access_token;
}
const valor = v => v === null || v === undefined ? { nullValue: null } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : Array.isArray(v) ? { arrayValue: { values: v.map(valor) } } : typeof v === "object" ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([a, b]) => [a, valor(b)])) } } : { stringValue: String(v) };
async function enviar() {
  const sa = llave(); const archivos = fs.readdirSync(DIR).filter(f => f.endsWith(".enc")).sort();
  if (!archivos.length) { console.log("Nada en el buzón"); return; }
  const priv = sa.private_key, tk = await token(sa), base = `projects/${sa.project_id}/databases/(default)/documents`;
  for (const f of archivos) {
    const p = path.join(DIR, f), o = JSON.parse(fs.readFileSync(p, "utf8"));
    const k = crypto.privateDecrypt({ key: priv, oaepHash: "sha256" }, Buffer.from(o.k, "base64"));
    const d = crypto.createDecipheriv("aes-256-gcm", k, Buffer.from(o.iv, "base64")); d.setAuthTag(Buffer.from(o.tag, "base64"));
    const items = JSON.parse(Buffer.concat([d.update(Buffer.from(o.data, "base64")), d.final()]).toString("utf8"));
    const writes = items.filter(x => ["prospecto", "reporte"].includes(x.tipo) && x.datos && typeof x.datos === "object").map(x => ({
      update: { name: `${base}/crm_buzon/${crypto.randomBytes(10).toString("hex")}`, fields: { tipo: valor(x.tipo), datos: valor(Object.fromEntries(Object.entries(x.datos).slice(0, 12))) } },
      updateTransforms: [{ fieldPath: "creado", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }));
    if (writes.length) {
      const r = await fetch(`https://firestore.googleapis.com/v1/${base}:commit`, { method: "POST", headers: { Authorization: "Bearer " + tk, "Content-Type": "application/json" }, body: JSON.stringify({ writes }) });
      if (!r.ok) throw new Error(f + ": " + r.status + " " + (await r.text()));
    }
    // un aviso por negocio al n8n; si n8n no responde, el CRM igual queda al día
    let av = 0; for (const x of items.filter(x => x.tipo === "whatsapp" && /^https:\/\/n8n\.rbmsolutionscr\.com\/webhook\/[\w-]+$/.test(x.datos?.gancho || ""))) {
      const { gancho, ...datos } = x.datos;
      for (let i = 0; i < 4; i++) {
        try { const r = await fetch(gancho, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos), signal: AbortSignal.timeout(20000) }); if (r.ok) { av++; break; } console.log("n8n respondió", r.status); } catch (e) { console.log("n8n no contestó"); }
        await new Promise(r => setTimeout(r, 15000));
      }
      await new Promise(r => setTimeout(r, 12000));
    }
    fs.unlinkSync(p); console.log(f, "→", writes.length, "al buzón del CRM,", av, "avisos a n8n");
  }
}
if (modo === "cifrar") cifrar(process.argv[3]);
else if (modo === "clave") clave();
else if (modo === "enviar") await enviar();
else console.log("Uso: node .github/scripts/buzon.mjs cifrar lista.json");
