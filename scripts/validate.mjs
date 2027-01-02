// Kontrola dat Atlasu jazyků. Chyba = konec s kódem 1.
import fs from "node:fs";
import path from "node:path";
import { opravHranice } from "./hranice.mjs";

const KOREN = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
/* šablona stránek o civilizacích (src/starovek.js) – kvůli kontrole písem */
const STAROVEK_SABLONA = new Function(fs.readFileSync(path.join(KOREN, "src/starovek.js"), "utf8") + ";return STAROVEK")();
const json = p => JSON.parse(fs.readFileSync(path.join(KOREN, p), "utf8"));
/* další jazyky webu (ne cs, en) podle JAZYKY_WEBU v build.mjs – jeden zdroj pravdy */
const DALSI = JSON.parse(fs.readFileSync(path.join(KOREN, "scripts/build.mjs"), "utf8").match(/const JAZYKY_WEBU = (\[[^\]]*\])/)[1]).filter(l => l !== "cs" && l !== "en");
const chyby = [], varovani = [];
/* hranice: Krym k Ukrajině, Severní Kypr ke Kypru (scripts/hranice.mjs); když oprava selže, build spadne */
let svet = json("data/countries-110m.json");
try { svet = opravHranice(svet); } catch (e) { chyby.push("data/countries-110m.json: " + e.message); }

const jazyky = json("data/languages.json");
const nazvy = json("data/country-names.json");
const glottolog = json("data/glottolog.json");
const uiCs = json("src/ui/cs.json"), uiEn = json("src/ui/en.json");

const zeme = new Set(svet.objects.countries.geometries.map(g => g.properties.name));
const SKUPINY = new Set(["ie", "st", "an", "afro", "nk", "ost"]);
const ids = new Set();

for (const j of jazyky) {
  const kde = `jazyk „${j.id}“`;
  if (ids.has(j.id)) chyby.push(`${kde}: id je dvakrát`);
  ids.add(j.id);
  if (!SKUPINY.has(j.skupina)) chyby.push(`${kde}: neznámá barevná skupina „${j.skupina}“`);
  if (!j.pozdrav || !j.domaci) chyby.push(`${kde}: chybí pozdrav nebo vlastní jméno`);
  if (!(j.mluvcich > 0)) chyby.push(`${kde}: počet mluvčích musí být kladné číslo (v milionech)`);
  if (!Array.isArray(j.stred) || Math.abs(j.stred[0]) > 180 || Math.abs(j.stred[1]) > 90) chyby.push(`${kde}: špatný střed`);
  if (!j.zeme.length && !j.areal.length) chyby.push(`${kde}: nemá státy ani areál, na mapě by nebyl`);
  for (const z of j.zeme) if (!zeme.has(z)) chyby.push(`${kde}: stát „${z}“ na mapě není`);
  for (const a of j.areal) {
    if (a.length !== 3 || Math.abs(a[0]) > 180 || Math.abs(a[1]) > 90 || !(a[2] > 0 && a[2] <= 8))
      chyby.push(`${kde}: podezřelý kruh areálu ${JSON.stringify(a)} (délka, šířka, poloměr ve stupních 0–8)`);
  }
  for (const lang of ["cs", "en", ...DALSI]) {
    const p = j[lang];
    if (!p) { (DALSI.includes(lang) ? varovani : chyby).push(`${kde}: chybí verze ${lang}`); continue; }   // další jazyky: ukáže se anglicky
    for (const k of ["nazev", "vyslovnost", "rodina", "fakt"]) if (!p[k]) chyby.push(`${kde}: v ${lang} chybí „${k}“`);
    if (p.fakt && p.fakt.length > 240) varovani.push(`${kde}: zajímavost v ${lang} je dlouhá (${p.fakt.length} znaků)`);
  }
}
for (const lang of ["cs", "en"]) for (const z of zeme) if (!nazvy[lang][z]) chyby.push(`stát „${z}“ nemá název v ${lang}`);
const kCs = Object.keys(uiCs), kEn = Object.keys(uiEn);
for (const k of kCs) if (!(k in uiEn)) chyby.push(`text „${k}“ chybí v src/ui/en.json`);
for (const k of kEn) if (!(k in uiCs)) chyby.push(`text „${k}“ chybí v src/ui/cs.json`);
/* další jazyky webu (italština, němčina): texty, které chybí, build vezme z angličtiny – jen upozornit; navíc nesmí být nic */
const uiDalsi = Object.fromEntries(DALSI.map(l => [l, json(`src/ui/${l}.json`)]));
for (const [l, ui] of Object.entries(uiDalsi)) {
  for (const k of Object.keys(ui)) if (!(k in uiEn)) chyby.push(`src/ui/${l}.json: text „${k}“ v src/ui/en.json není`);
  for (const k of kEn) if (!(k in ui)) varovani.push(`src/ui/${l}.json: chybí „${k}“ (ukáže se anglicky)`);
  if (ui.lang !== l) chyby.push(`src/ui/${l}.json: „lang“ musí být „${l}“`);
  { const uzly = new Set(json("data/podrobnosti.json").uzly);
    for (const k of Object.keys(json(`data/glottolog-branches.${l}.json`))) if (!k.startsWith("_") && !uzly.has(k)) chyby.push(`data/glottolog-branches.${l}.json: větev „${k}“ v Glottologu není`); }
  for (const f of ["nazvy", "glottolog-families"]) { const s = f === "nazvy" ? `data/nazvy-${l}.json` : `data/glottolog-families.${l}.json`;
    if (!fs.existsSync(path.join(KOREN, s))) chyby.push(`chybí ${s} (scripts/nazvy.mjs ${l})`); }
}
if (!glottolog.body || glottolog.body.length < 5000) chyby.push("data/glottolog.json vypadá neúplně – spusť node scripts/glottolog.mjs");
const propojene = new Set(glottolog.body.map(b => b[5]).filter(Boolean));
for (const id of propojene) if (!ids.has(id)) chyby.push(`Glottolog odkazuje na neexistující jazyk „${id}“`);

const pd = json("data/podrobnosti.json");
if (pd.radky.length !== glottolog.body.length) chyby.push(`data/podrobnosti.json má ${pd.radky.length} řádků, rejstřík ${glottolog.body.length} – spusť node scripts/podrobnosti.mjs`);
let divnychMluvcich = 0;
for (const r of pd.radky) if (Array.isArray(r[10]) && !(r[10][0] > 0 && r[10][0] < 2e9 && (r[10][1] === 0 || (r[10][1] >= 1900 && r[10][1] <= new Date().getFullYear() + 1)))) divnychMluvcich++;
if (divnychMluvcich) chyby.push(`data/podrobnosti.json: ${divnychMluvcich} jazyků má nesmyslný počet mluvčích nebo rok (Wikidata)`);
if (pd.radky.some(r => !(Number.isInteger(r[0]) && r[0] >= -1 && r[0] <= 6))) chyby.push("data/podrobnosti.json: stupeň vitality musí být -1 až 6");
{ /* písmo a úřední status (CLDR): každý kód písma má název v obou jazycích, stát je známý, status 1–3 */
  let spatne = 0;
  for (const r of pd.radky.concat(Object.values(pd.atlasCldr || {}).map(x => [,,,,,,,,,,,,, x[0], x[1]]))) {
    for (const k of (r[13] || "").split(" ").filter(Boolean)) if (!pd.pisma || !pd.pisma.cs[k] || !pd.pisma.en[k]) spatne++;
    for (const x of (r[14] || "").split(" ").filter(Boolean)) if (!/^[A-Z]{2}[1234]$/.test(x) || !pd.staty.cs[x.slice(0, 2)]) spatne++;
  }
  if (spatne) chyby.push(`data/podrobnosti.json: ${spatne} neplatných údajů o písmu nebo úředním statusu – spusť node scripts/podrobnosti.mjs`);
}
if (pd.uzly.length !== pd.nad.length) chyby.push("data/podrobnosti.json: strom příbuzenstva je poškozený");
{ /* jazyky starověku (data/starovek.json): fotky s licencí a zdrojem, obě jazykové verze se stejnými oddíly, tečky v rejstříku */
  const st = json("data/starovek.json"), co = "data/starovek.json", kody = new Set(glottolog.body.map(b => b[6]));
  const volna = /^(CC0|Public domain|CC BY(-SA)? \d\.\d( [a-z]{2})?)$/;   // i jurisdikční verze, např. „CC BY-SA 2.0 de“
  for (const c of st.civilizace) {
    if (!c.adresa || !c.adresa.cs || !c.adresa.en) chyby.push(`${co}: ${c.id} nemá adresu stránky`);
    for (const [k, f] of Object.entries(c.fotky)) {
      for (const soubor of [f.soubor, k + "-720.jpg"]) if (!fs.existsSync(path.join(KOREN, "static/starovek", c.id, soubor))) chyby.push(`${co}: fotka ${c.id}/${soubor} chybí ve static/starovek/`);
      if (!fs.existsSync(path.join(KOREN, "artefakt/starovek", c.id, k + ".jpg"))) chyby.push(`${co}: fotka ${c.id}/${k} chybí v artefakt/starovek/ (spusť python3 scripts/fotky-artefakt.py)`);
      if (!volna.test(f.licence || "")) chyby.push(`${co}: fotka ${k} má licenci „${f.licence}“ (jen CC0, public domain, CC BY, CC BY-SA)`);
      if (f.licence !== "CC0" && f.licence !== "Public domain" && !f.autor) chyby.push(`${co}: fotka ${k} nemá autora (licence ho vyžaduje)`);
      if (!f.zdroj || !f.cs || !f.en) chyby.push(`${co}: fotka ${k} nemá zdroj nebo popisek v obou jazycích`);
    }
    if (!fs.existsSync(path.join(KOREN, "static/starovek", c.id, "nahled.jpg"))) chyby.push(`${co}: chybí static/starovek/${c.id}/nahled.jpg (spusť python3 scripts/fotky-artefakt.py)`);
    if (!fs.existsSync(path.join(KOREN, "static/starovek", c.id, "malba.jpg"))) chyby.push(`${co}: chybí static/starovek/${c.id}/malba.jpg (náhled ilustrace)`);
    const typy = l => (c[l].oddily || []).map(b => b.typ).join(",");
    if (typy("cs") !== typy("en")) chyby.push(`${co}: ${c.id} má v češtině a angličtině jiné oddíly`);
    for (const l of DALSI) if (c[l]) {   // překlad do dalšího jazyka (it od 2. 10., de od 3. 10. 2026): stejné oddíly jako anglicky, adresa a popisky fotek
      if (typy(l) !== typy("en")) chyby.push(`${co}: ${c.id} má v ${l} jiné oddíly než v angličtině`);
      if (!c.adresa[l]) chyby.push(`${co}: ${c.id} má text v ${l}, ale ne adresu`);
      for (const [k, f] of Object.entries(c.fotky || {})) if (!f[l]) chyby.push(`${co}: fotka ${k} nemá popisek v ${l}`);
    }
    for (const l of ["cs", "en"]) for (const b of c[l].oddily) for (const f of [].concat(b.f || [])) if (!c.fotky[f]) chyby.push(`${co}: ${c.id}/${l} odkazuje na neznámou fotku „${f}“`);
    if (c === st.civilizace[0]) { const css = fs.readFileSync(path.join(KOREN, "src/starovek.css"), "utf8");
      for (const t of fs.readFileSync(path.join(KOREN, "src/starovek.js"), "utf8").matchAll(/\[\s*"(civ-[a-z]+)", "[^"]*", "Noto/g)) if (!css.includes("." + t[1] + "{")) chyby.push(`src/starovek.css: písmo ${t[1]} je v PISMA, ale nemá pravidlo ve starovek.css (bez pravidla ve starovek.css se nenačte)`); }
    { const pot = STAROVEK_SABLONA.rodinyPisma(c), uv = c.pisma || [];
      for (const p of pot) if (!uv.includes(p)) varovani.push(`${co}: ${c.id} používá písmo ${p}, ale v „pisma“ chybí (stránka ho načte i tak)`);
      for (const p of uv) if (!pot.includes(p)) varovani.push(`${co}: ${c.id} má v „pisma“ ${p}, ale žádný jeho znak nepoužívá`); }
    for (const k of c.tecky || []) if (!kody.has(k)) chyby.push(`${co}: ${c.id} má tečku „${k}“, kterou rejstřík nezná`);
    /* Příběhy jazyků: sekce „pribehy“, skupina z nabídky, odkaz na mapu jen na známou vlastnost WALS (nebo „pismo“) */
    if (c.sekce !== undefined && c.sekce !== "pribehy") chyby.push(`${co}: ${c.id} má neznámou sekci „${c.sekce}“`);
    if (c.sekce === "pribehy" && !(uiCs.pribehy.skupiny[c.skupina] && uiEn.pribehy.skupiny[c.skupina])) chyby.push(`${co}: ${c.id} má skupinu „${c.skupina}“, kterou src/ui/*.json (pribehy.skupiny) nezná`);
    for (const l of ["cs", "en"]) for (const b of c[l].oddily) if (b.typ === "mapa" && b.vlastnost !== "pismo" && !json("data/typologie-popis.json").vlastnosti.some(v => v.id === b.vlastnost))
      chyby.push(`${co}: ${c.id} odkazuje na mapu „${b.vlastnost}“, kterou data/typologie-popis.json nemá`);
    const adresy = [c.adresa.cs, c.adresa.en];
    for (const x of st.civilizace) if (x !== c && adresy.some(a => a === x.adresa.cs || a === x.adresa.en || a === x.id)) chyby.push(`${co}: adresa ${c.id} se kryje se stránkou ${x.id}`);
  }
  /* jedna tečka = jedna civilizace (karta tečky ukazuje jen první); Příběhy se nepočítají, tlačítko na kartu nedávají */
  const majitel = {};
  for (const c of st.civilizace) if (!c.sekce) for (const k of c.tecky || []) { if (majitel[k]) chyby.push(`${co}: tečku ${k} mají ${majitel[k]} i ${c.id}`); majitel[k] = c.id; }
}
{ /* putování jazyka (data/putovani.json): jazyk atlasu, adresy, texty cs/en u etap, oblastí a proudů, barvy v styles.css, souřadnice */
  const co = "data/putovani.json", d = json(co), css = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "..", "src", "styles.css"), "utf8");
  /* glóbus čte barvy --put-* jen z výčtu v nactiBarvy (app.js); klíč, který tam chybí, se kreslí červeně */
  const app = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "..", "src", "app.js"), "utf8"), barvaOk = (k, kde) => {
    if (!css.includes("--put-" + k + ":")) chyby.push(`${co}: ${kde} – barva --put-${k} není v styles.css`);
    else if (!app.includes('"put-' + k + '"')) chyby.push(`${co}: ${kde} – barva put-${k} chybí ve výčtu barev v nactiBarvy (src/app.js)`); };
  /* deklarace --put-* mimo blok {} prohlížeč zahodí i s pravidlem za ní (25. 10. 2026 tak zmizely barvy němčiny, španělštiny a celá denní sada) */
  { let hloubka = 0, i = 0; const bezKom = css.replace(/\/\*[\s\S]*?\*\//g, m => " ".repeat(m.length));
    for (const m of bezKom.matchAll(/[{}]|--put-[a-z0-9]+\s*:/g)) { if (m[0] === "{") hloubka++; else if (m[0] === "}") { if (--hloubka < 0) { chyby.push("src/styles.css: nadbytečná } (kus pravidla bez selektoru) – prohlížeč zahodí pravidlo za ní"); hloubka = 0; } } else if (hloubka < 1) { chyby.push(`src/styles.css: ${m[0]} stojí mimo blok {} – prohlížeč ji zahodí`); if (++i > 3) break; } } }
  const atlas = new Set(jazyky.map(j => j.id)), dvojj = (x, kde) => { if (!x || !x.cs || !x.en) chyby.push(`${co}: ${kde} nemá text cs i en`); };
  const souradnice = (b, kde) => { if (!Array.isArray(b) || !(b[0] >= -180 && b[0] <= 180 && b[1] >= -90 && b[1] <= 90)) chyby.push(`${co}: ${kde} má chybné souřadnice`); };
  for (const j of d.jazyky) {
    if (j.pisma) {                              // putování písma: bez jazyka atlasu, s písmy mapy Písma světa a obrázkem civilizace
      const kody = new Set(json("data/pisma.json").pisma.map(p => p.kod));
      for (const k of j.pisma) if (!kody.has(k)) chyby.push(`${co}: ${j.id} – písmo „${k}“ není v data/pisma.json`);
      if (!json("data/starovek.json").civilizace.some(c => c.id === j.obrazek)) chyby.push(`${co}: ${j.id} – obrázek „${j.obrazek}“ není stránka v data/starovek.json`);
    } else if (!j.atlas && j.tecky) {         // putování jazyka bez karty atlasu (aramejština): tečky rejstříku a obrázek civilizace pro dlaždici
      if (!json("data/starovek.json").civilizace.some(c => c.id === j.obrazek)) chyby.push(`${co}: ${j.id} – obrázek „${j.obrazek}“ není stránka v data/starovek.json`);
    } else if (!atlas.has(j.atlas)) chyby.push(`${co}: ${j.id} – jazyk atlasu „${j.atlas}“ neexistuje`);
    if (j.tecky) { const kody = new Set(glottolog.body.map(b => b[6])); for (const k of j.tecky) if (!kody.has(k)) chyby.push(`${co}: ${j.id} – tečka „${k}“ není v rejstříku`); }
    dvojj(j.adresa, j.id + " adresa"); dvojj(j.nazev, j.id + " název"); dvojj(j.podtitul, j.id + " podtitul (dlaždice v Příbězích)"); dvojj(j.uvod, j.id + " úvod");
    if (!j.zdroje || !j.zdroje.length) chyby.push(`${co}: ${j.id} nemá zdroje`);
    for (const e of j.etapy) {
      const kde = j.id + "/" + e.id;
      dvojj(e.doba, kde + " doba"); dvojj(e.nazev, kde + " název"); dvojj(e.text, kde + " text");
      if (!Array.isArray(e.pohled) || e.pohled.length !== 3) chyby.push(`${co}: ${kde} potřebuje pohled [délka, šířka, přiblížení]`);
      const proudy = new Set((e.proudy || []).map(p => p.id));
      for (const o of e.oblasti || []) { (o.kruhy || []).forEach(k => souradnice(k, kde + "/" + o.id)); if (o.popisek) dvojj(o.popisek, kde + "/" + o.id);
        if (o.po && !proudy.has(o.po)) chyby.push(`${co}: ${kde}/${o.id} čeká na neexistující proud „${o.po}“`);
        barvaOk(o.barva, kde + "/" + o.id); }
      for (const p of e.proudy || []) { if (!p.body || p.body.length < 2) chyby.push(`${co}: ${kde}/${p.id} potřebuje aspoň dva body`); (p.body || []).forEach(b => souradnice(b, kde + "/" + p.id));
        if (p.popisek) dvojj(p.popisek, kde + "/" + p.id);
        barvaOk(p.barva, kde + "/" + p.id); }
    }
  }
}
{ /* cesty slov (data/cesty-slov.json): tečky v rejstříku, rodič existuje a stojí dřív, texty v obou jazycích, příběh existuje */
  const co = "data/cesty-slov.json", d = json(co), kody = new Set(glottolog.body.filter(b => b[1] != null).map(b => b[6]));
  const opravy = json("data/polohy-opravy.json"), stranky = new Set(json("data/starovek.json").civilizace.map(c => c.id)), idSlov = new Set();
  for (const w of d.slova) {
    if (idSlov.has(w.id)) chyby.push(`${co}: slovo ${w.id} je tam dvakrát`); idSlov.add(w.id);
    if (!stranky.has(w.pribeh)) chyby.push(`${co}: ${w.id} odkazuje na neznámý příběh „${w.pribeh}“`);
    for (const l of ["cs", "en"]) if (!w.nazev[l] || !w.uvod[l]) chyby.push(`${co}: ${w.id} nemá název nebo úvod (${l})`);
    const videne = new Set();
    for (const k of w.kroky) {
      if (!kody.has(k.kod) || (opravy[k.kod] && opravy[k.kod].poloha === null)) chyby.push(`${co}: ${w.id}/${k.id} má tečku „${k.kod}“, která na glóbu není`);
      if (k.rodic && !videne.has(k.rodic)) chyby.push(`${co}: ${w.id}/${k.id} má rodiče „${k.rodic}“, který nestojí před ním`);
      if (!k.tvar) chyby.push(`${co}: ${w.id}/${k.id} nemá tvar slova`);
      for (const pole of ["jazyk", "doba", "pozn"]) if (k[pole] && (k[pole].cs == null || k[pole].en == null)) chyby.push(`${co}: ${w.id}/${k.id} má „${pole}“ jen v jednom jazyce`);
      if (k.jistota && k.jistota !== "sporna") chyby.push(`${co}: ${w.id}/${k.id} má jistotu „${k.jistota}“ (jen „sporna“)`);
      videne.add(k.id);
    }
  }
  for (const c of json("data/starovek.json").civilizace) for (const l of ["cs", "en"]) for (const b of c[l].oddily) if (b.typ === "cesta")
    for (const s of b.slova) if (!idSlov.has(s)) chyby.push(`data/starovek.json: ${c.id} odkazuje na neznámou cestu slova „${s}“`);
}
{ /* typologické mapy: popis (ručně) a data (scripts/typologie.mjs) musí sedět; barvy mapy jsou ověřené jen pro 5 odstínů + „jiné“ a 7 stupňů */
  const p = json("data/typologie-popis.json"), d = json("data/typologie.json"), co = "data/typologie-popis.json";
  if (p.vlastnosti.length !== d.vlastnosti.length || p.vlastnosti.some((v, k) => v.id !== d.vlastnosti[k].id)) chyby.push("data/typologie.json neodpovídá popisu – spusť node scripts/typologie.mjs");
  for (const v of p.vlastnosti) {
    if (!p.oblasti[v.oblast]) chyby.push(`${co}: ${v.id} má neznámou oblast „${v.oblast}“`);
    if (v.druh !== "kat" && v.druh !== "rada") chyby.push(`${co}: ${v.id} má druh „${v.druh}“ (kat nebo rada)`);
    for (const l of ["cs", "en"]) {
      if (!v.nazev[l] || !v.popis[l]) chyby.push(`${co}: ${v.id} nemá název nebo popis (${l})`);
      for (const [k, h] of Object.entries(v.hodnoty)) if (!h[l]) chyby.push(`${co}: ${v.id} hodnota ${k} nemá text (${l})`);
      for (const t of v.tridy) if (!t[l]) chyby.push(`${co}: ${v.id} skupina bez textu (${l})`);
    }
    const kody = v.tridy.flatMap(t => t.wals).sort((a, b) => a - b), mame = Object.keys(v.hodnoty).map(Number).sort((a, b) => a - b);
    if (kody.join() !== mame.join()) chyby.push(`${co}: ${v.id} skupiny nepokrývají každou hodnotu právě jednou`);
    const barevne = v.tridy.filter(t => t.barva !== "jine").length;
    if (v.tridy.filter(t => t.barva === "jine").length > 1) chyby.push(`${co}: ${v.id} má víc skupin „jine“`);
    if (barevne > (v.druh === "kat" ? 5 : 7)) chyby.push(`${co}: ${v.id} má ${barevne} barevných skupin – ověřená paleta jich unese ${v.druh === "kat" ? 5 : 7}`);
  }
  const dv = d.vlastnosti.find(v => v.h.length !== glottolog.body.length);
  if (dv) chyby.push(`data/typologie.json: ${dv.id} nemá hodnotu pro každou tečku – spusť node scripts/typologie.mjs`);
}
{ const v = json("data/vymyslene.json"), svety = new Set(v.svety.map(s => s.id)), ids = new Set();   // vymyšlené jazyky („mellon“)
  for (const s of v.svety) for (const l of ["cs", "en"]) if (!s[l] || !s[l].nazev || !s[l].popis) chyby.push(`data/vymyslene.json: svět „${s.id}“ nemá ${l}`);
  for (const j of v.jazyky) {
    if (ids.has(j.id)) chyby.push(`data/vymyslene.json: „${j.id}“ je dvakrát`); ids.add(j.id);
    if (!svety.has(j.svet)) chyby.push(`data/vymyslene.json: „${j.id}“ má neznámý svět „${j.svet}“`);
    if (!j.pozdrav || !j.autor) chyby.push(`data/vymyslene.json: „${j.id}“ nemá pozdrav nebo autora`);
    for (const l of ["cs", "en"]) for (const k of ["nazev", "vyslovnost", "dilo", "vyznam", "fakt", "hledat"])
      if (!j[l] || !j[l][k]) chyby.push(`data/vymyslene.json: „${j.id}“ nemá ${l}.${k}`);
  }
  for (const id of Object.keys(v.stopy || {})) if (!ids.size || !jazyky.some(x => x.id === id)) chyby.push(`data/vymyslene.json: stopa u neznámého jazyka „${id}“`); }
{ const d = json("data/karty-rozsah.json"), ids = new Set(jazyky.map(j => j.id)), kody = new Set(glottolog.body.map(b => b[6]));   // rozsah údajů karet
  for (const id of d.vitalitaCast.concat(d.souhrnne)) if (!ids.has(id)) chyby.push(`data/karty-rozsah.json: jazyk „${id}“ v atlasu není`);
  for (const k of Object.keys(d.komentare)) if (!kody.has(k)) chyby.push(`data/karty-rozsah.json: tečka „${k}“ v rejstříku není`);
  const op = json("data/uredni-opravy.json");
  for (const [k, st] of Object.entries(op)) { if (k.startsWith("_")) continue;
    if (!kody.has(k)) chyby.push(`data/uredni-opravy.json: tečka „${k}“ v rejstříku není`);
    for (const [z, o] of Object.entries(st)) if (!/^[A-Z]{2}$/.test(z) || !(o.stav == null || [1, 2, 3, 4].includes(o.stav)) || !o.zdroj || !o.overeno) chyby.push(`data/uredni-opravy.json: ${k} ${z} – chybí stav, zdroj nebo datum ověření`); } }
{ const nareci = json("data/nareci.json"), jmena = new Set(Object.values(nareci).join("|").split("|"));   // nářečí a jejich české názvy
  for (const k of Object.keys(json("data/nareci-cs.json"))) if (!k.startsWith("_") && !jmena.has(k)) chyby.push(`data/nareci-cs.json: nářečí „${k}“ v Glottologu není`); }
{ const kody = new Set(glottolog.body.map(b => b[6]));   // opravy poloh jen pro tečky, které v Glottologu jsou
  for (const [k, o] of Object.entries(json("data/polohy-opravy.json"))) {
    if (k.startsWith("_")) continue;
    if (!kody.has(k)) chyby.push(`data/polohy-opravy.json: tečka „${k}“ v Glottologu není`);
    if (!o.proc || (o.poloha !== null && (!Array.isArray(o.poloha) || Math.abs(o.poloha[0]) > 180 || Math.abs(o.poloha[1]) > 90))) chyby.push(`data/polohy-opravy.json: „${k}“ potřebuje polohu [délka, šířka] nebo null a důvod`);
  } }
{ const rodiny = new Set(json("data/glottolog.json").rodiny);   // české názvy rodin: jen rodiny, které v Glottologu jsou (staré klíče po aktualizaci smazat)
  for (const k of Object.keys(json("data/glottolog-families.cs.json"))) if (!k.startsWith("_") && !rodiny.has(k)) chyby.push(`data/glottolog-families.cs.json: rodina „${k}“ v Glottologu není`); }
{ const uzly = new Set(pd.uzly);                // české názvy větví pro rodokmen: jen větve, které ve stromu opravdu jsou
  for (const k of Object.keys(json("data/glottolog-branches.cs.json"))) if (!uzly.has(k)) chyby.push(`data/glottolog-branches.cs.json: větev „${k}“ v Glottologu není`); }
{ const kody = new Set(json("data/glottolog.json").body.map(b => b[6]));   // česká jména teček (doplňky a opravy CLDR a Wikidat)
  for (const [k, v] of Object.entries(json("data/jazyky-cs.json"))) { if (k.startsWith("_")) continue;
    if (!kody.has(k)) chyby.push(`data/jazyky-cs.json: tečka „${k}“ v Glottologu není`);
    if (typeof v !== "string" || v !== v.trim()) chyby.push(`data/jazyky-cs.json: „${k}“ potřebuje české jméno (prázdné = zrušit chybné jméno z Wikidat)`); } }
/* Jazyk dne: význačné dny (MM-DD → jazyk atlasu a důvod česky i anglicky) */
{ const dny = json("data/dny-jazyku.json");
  for (const [k, d] of Object.entries(dny)) {
    if (k === "_pozn") continue;
    const m = k.match(/^(\d\d)-(\d\d|(po|ut|st|ct|pa|so|ne)[1-5])$/);
    if (!m || +m[1] < 1 || +m[1] > 12 || (!m[3] && (+m[2] < 1 || +m[2] > 31))) chyby.push(`data/dny-jazyku.json: „${k}“ není den ve tvaru MM-DD ani MM-soN`);
    if (d.kod) {
      if (!glottolog.body.some(b => b[6] === d.kod)) chyby.push(`data/dny-jazyku.json: ${k} odkazuje na neznámou tečku „${d.kod}“`);
      if (!d.pozdrav) chyby.push(`data/dny-jazyku.json: ${k} (tečka rejstříku) nemá pozdrav`);
    } else if (!ids.has(d.id)) chyby.push(`data/dny-jazyku.json: ${k} odkazuje na neznámý jazyk „${d.id}“`);
    if (!d.cs || !d.en) chyby.push(`data/dny-jazyku.json: ${k} nemá důvod česky i anglicky`);
  }
  if (dny["09-26"]) chyby.push("data/dny-jazyku.json: 26. 9. je Evropský den jazyků, Jazyk dne ten den není");
}
/* krajina na pohlednici: každý jazyk atlasu ji má a druh krajiny existuje v src/akvarely.js */
{ const druhy = new Set([...fs.readFileSync(path.join(KOREN, "src/akvarely.js"), "utf8").matchAll(/^    (\w+): function/gm)].map(m => m[1]));
  const krajiny = json("data/krajiny.json");
  for (const j of jazyky) {
    const k = krajiny[j.id];
    if (!k) chyby.push(`data/krajiny.json: jazyk „${j.id}“ nemá krajinu`);
    else if (!druhy.has(k.split(":")[0])) chyby.push(`data/krajiny.json: „${j.id}“ má neznámou krajinu „${k}“`);
  } }
for (const [l, ui] of [["cs", uiCs], ["en", uiEn], ...Object.entries(uiDalsi)]) {
  if (!Array.isArray(ui.aes) || ui.aes.length !== 7) chyby.push(`src/ui/${l}.json: „aes“ musí mít 7 položek (6 stupňů UNESCO + probouzený)`);
  if (!Array.isArray(ui.aesZnak) || ui.aesZnak.length !== 7) chyby.push(`src/ui/${l}.json: „aesZnak“ musí mít 7 položek jako „aes“`);
  if (!Array.isArray(ui.med) || ui.med.length !== 5) chyby.push(`src/ui/${l}.json: „med“ musí mít 5 stupňů popsanosti`);
  if (!Array.isArray(ui.strany) || ui.strany.length !== 4) chyby.push(`src/ui/${l}.json: „strany“ musí mít 4 světové strany (sever, jih, východ, západ)`);
}

for (const v of varovani) console.log("upozornění: " + v);
for (const c of chyby) console.log("CHYBA: " + c);
/* počty v textech rozhraní musí odpovídat datům (audit 2. 1. 2027: návod sliboval 164 jazyků na stránce, která jich má 163):
   7 9xx = jazyky rejstříku, položky seznamu nebo tečky s polohou; 16x = jazyky atlasu nebo jazyky se samostatnou stránkou */
{ const N = glottolog.body.length, bezPolohy = Object.values(json("data/polohy-opravy.json")).filter(o => o && typeof o === "object" && "poloha" in o && o.poloha === null).length;
  const sTeckou = new Set(glottolog.body.map(b => b[5]).filter(Boolean));
  const velke = new Set([N, N - bezPolohy, N + jazyky.filter(j => !sTeckou.has(j.id)).length]);
  const male = new Set([jazyky.length, jazyky.filter(j => !/znakov/i.test(j.cs.nazev)).length]);
  const projdi = (o, kde, f) => { if (typeof o === "string") f(o, kde); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) projdi(v, kde + "." + k, f); };
  for (const l of ["cs", "en"].concat(DALSI)) projdi(json("src/ui/" + l + ".json"), l, (t, kde) => {
    for (const m of t.matchAll(/(?<![\d.,])(\d{1,3}(?:[\s\u00a0\u202f.,’']\d{3})+|\d{3,4})(?![\d])/g)) {
      const n = Number(m[1].replace(/\D/g, ""));
      if (n >= 7900 && n <= 7999 && !velke.has(n)) chyby.push(`src/ui/${kde}: počet ${m[1]} neodpovídá datům (${[...velke].join(", ")})`);
      if (n >= 160 && n <= 169 && !male.has(n)) varovani.push(`src/ui/${kde}: počet ${m[1]} neodpovídá počtu jazyků atlasu (${[...male].join(", ")})`);
    }
  }); }
console.log(`${jazyky.length} jazyků v atlasu, ${glottolog.body.length} v rejstříku, ${propojene.size} propojených · ${chyby.length} chyb, ${varovani.length} upozornění`);
process.exit(chyby.length ? 1 : 0);
