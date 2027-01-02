/* Atlas jazyků – glóbus, police jazyků a karty. Build sem vkládá data i texty rozhraní. */
(function(){
"use strict";
/* Na webu nese jádro jen češtinu a angličtinu; texty dalšího jazyka stránky jsou v js/texty-<jazyk>.js (window.ATLAS_TEXTY)
   a tady se vracejí na místo – stejným průchodem, jakým je build vyjmul (rozdel() v build.mjs; oba musí zůstat shodné). */
function __dopln(nazev, h){
  const X = window.ATLAS_TEXTY, p = X && X.d && X.d[nazev];
  if (!p) return h;
  const l = X.lang; let k = 0;
  (function jdi(o){
    if (Array.isArray(o)) { o.forEach(jdi); return; }
    if (!o || typeof o !== "object") return;
    const kl = Object.keys(o);
    if ("en" in o) { const v = p[k++]; if (v !== null && v !== undefined) o[l] = v; }
    kl.forEach(function(x){ jdi(o[x]); });
  })(h);
  return h;
}
const UI = /*__UI__*/null;             // texty rozhraní obou jazyků {cs, en}
const VYCHOZI = /*__VYCHOZI__*/"cs";   // jazyk, ve kterém stránka startuje
const ARTEFAKT = /*__ARTEFAKT__*/false;
const SVET = /*__SVET__*/null;
const JAZYKY = /*__JAZYKY__*/null;
const VERZE = /*__VERZE__*/null;                 // kdy byla stažena data (stránka O datech)
const STATY_VSE = /*__STATY__*/null;
const REJSTRIK = /*__REJSTRIK__*/null;
const STAROVEK_DATA = /*__STAROVEK__*/null || {civilizace: [], foto: {}};   // stránky o civilizacích starověku (data/starovek.json)
const VYMYSLENE = /*__VYMYSLENE__*/null; // jazyky z knih a filmů, jen v Bráně do jiných světů („mellon“)
const PD = /*__PODROBNOSTI__*/null;   // podrobnosti k tečkám (Glottolog, WALS, PHOIBLE, UDHR, CLDR)
if (!ARTEFAKT && window.ATLAS_TEXTY) { __dopln("PDstaty", PD.staty); __dopln("PDpisma", PD.pisma);
  PD.nazvy[window.ATLAS_TEXTY.lang] = window.ATLAS_TEXTY.nazvy || {}; PD.vetveJ[window.ATLAS_TEXTY.lang] = window.ATLAS_TEXTY.vetveJ || {}; }
const IKONY = /*__IKONY__*/null || {};     // obrázky medailonů pod glóbem (static/ikony/)
document.querySelectorAll(".med-obr[data-ikona]").forEach(function(i){ const u = IKONY[i.dataset.ikona]; if (u) i.style.backgroundImage = "url(" + u + ")"; });
const PUTOVANI = /*__PUTOVANI__*/null || [];   // putování jazyka (data/putovani.json): etapy s oblastmi a proudy na glóbu
const CESTY = /*__CESTY__*/null || [];     // cesty slov na glóbu (data/cesty-slov.json): kroky jako strom, oblouk od rodiče k jazyku
const TYP = /*__TYPOLOGIE__*/null;      // typologické mapy: vybrané vlastnosti WALS, texty a hodnota pro každou tečku
/* další jazyky webu (italština od 2. 10. 2026): v datech, kde je překlad jen česky a anglicky, se místo chybějícího
   překladu ukáže anglický – {cs, en} dostane it = en, částečný překlad se doplní po klíčích. Build totéž dělá s texty rozhraní. */
const DALSI_JAZYKY = Object.keys(UI).filter(function(l){ return l !== "cs" && l !== "en"; });
function spojJ(pod, nad){
  if (nad == null) return pod;
  if (!pod || typeof pod !== "object" || Array.isArray(pod) || typeof nad !== "object" || Array.isArray(nad)) return nad;
  const v = Object.assign({}, pod); Object.keys(nad).forEach(function(k){ v[k] = spojJ(pod[k], nad[k]); }); return v;
}
function doplnJazyky(o){
  if (!o || typeof o !== "object") return o;
  if (Array.isArray(o)) { o.forEach(doplnJazyky); return o; }
  const jazykove = "cs" in o && "en" in o;
  if (jazykove) DALSI_JAZYKY.forEach(function(l){ o[l] = spojJ(o.en, o[l]); });
  Object.keys(o).forEach(function(k){ if (!(jazykove && (k === "cs" || k === "en" || DALSI_JAZYKY.indexOf(k) >= 0))) doplnJazyky(o[k]); });
  return o;
}
[STAROVEK_DATA.civilizace, VYMYSLENE, PUTOVANI, CESTY, TYP].forEach(doplnJazyky);
let T = UI[VYCHOZI];
let denni = document.documentElement.getAttribute("data-theme") === "light";   // denní vzhled (viz níž)
let STATY = STATY_VSE[VYCHOZI];

const SKUPINY = ["ie", "st", "an", "afro", "nk", "ost"];   // pořadí je součást ověření palety
const R = Math.PI / 180;
const $ = function(id){ return document.getElementById(id); };
const bezPohybu = window.matchMedia("(prefers-reduced-motion: reduce)");
const nazevZeme = function(en){ return STATY[en] || en; };
const bezDiakritiky = function(s){ return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[\u0591-\u05C7]/g, "").replace(/[\u05F3`]/g, "'").replace(/\u05F4/g, '"'); };   // ivrit: bez niqqudu, geresh ׳ = apostrof (צ׳כית i צ'כית)   // ß kvůli němčině (größte → grosste), œ kvůli francouzštině
const cislo = function(n, des){
  return n.toLocaleString(T.locale, {maximumFractionDigits: des || 0, minimumFractionDigits: des || 0});
};
/* čínsky plnošířková interpunkce: 汉藏语系（518）, 拉丁文、西里尔文, 句号 */
const zavorka = function(x){ return T.lang === "zh" ? "（" + x + "）" : " (" + x + ")"; };
const vycet = function(a){ return a.join(T.lang === "zh" ? "、" : ", "); };
const tecka = function(){ return T.lang === "zh" ? "。" : "."; };
/* text rozhraní; ve dne má pár textů vlastní znění („bod“ místo „světélka“) s příponou Den */
function tx(klic){ return denni && T[klic + "Den"] != null ? T[klic + "Den"] : T[klic]; }
function t(klic, promenne){
  return String(tx(klic)).replace(/\{(\w+)\}/g, function(_, k){ return promenne && k in promenne ? promenne[k] : ""; });
}
function tvar(n, tvary){ /* [1, 2–4, 5+, desetinné] – čeština je potřebuje, angličtině stačí dva */
  if (!Array.isArray(tvary)) return tvary;
  if (Math.floor(n) !== n) return tvary[3] || tvary[2];     // 1,6 milionu
  if (n === 1) return tvary[0];
  if (T.lang === "cs" && n >= 2 && n <= 4 && Math.floor(n) === n) return tvary[1];
  return tvary[2];
}
function plynule(t2){ return ((t2 *= 2) <= 1 ? t2 * t2 * t2 : (t2 -= 2) * t2 * t2 + 2) / 2; }

/* ---------- mapa (smí selhat, stránka přežije) ---------- */
let ZEME = [], SOUS = null, globusOk = false;
try {
  if (typeof d3 === "undefined" || !d3.geoOrthographic) throw new Error("chybí d3-geo");
  if (typeof topojson === "undefined") throw new Error("chybí topojson");
  ZEME = topojson.feature(SVET, SVET.objects.countries).features;
  SOUS = topojson.feature(SVET, SVET.objects.land);
  globusOk = true;
} catch (e) { console.error("Glóbus se nepodařilo připravit:", e); }
const ZEME_PODLE_JMENA = {};
ZEME.forEach(function(f){ ZEME_PODLE_JMENA[f.properties.name] = f; });

/* ---------- rejstříky ---------- */
const PODLE_ID = {}, V_ZEMI = {};
JAZYKY.forEach(function(j){
  PODLE_ID[j.id] = j;
  j.zeme.forEach(function(z){ (V_ZEMI[z] = V_ZEMI[z] || []).push(j); });
});
/* texty jazyků v aktuálním jazyce rozhraní; hledat jde oběma jazyky */
/* jiná běžná jména jazyků atlasu (jednoslovná, bez diakritiky): hledání i otázky („Where is Mandarin spoken?“) */
const DOTAZ_ALIASY_JAZYKU = {zh: ["mandarin", "mandarinstina", "mandarino", "mandarinisch", "putonghua", "guoyu"], fa: ["farsi"],
  el: ["novorectina"], my: ["myanmar"], nl: ["holandstina", "flemish", "vlamstina"], fil: ["pilipino"], ro: ["moldovan", "moldavstina"]};
function prelozData(){
  JAZYKY.forEach(function(j){
    const p = j.t[T.lang];
    j.n = p.n; j.prep = p.prep; j.rod = p.rod; j.fakt = p.fakt; j.pis = p.pis || j.pis0;
    j.hledat = bezDiakritiky([j.t.cs.n, j.t.en.n, j.dom, j.pis, j.prep, j.rod].concat(DALSI_JAZYKY.map(function(l){ return j.t[l].n; }), DOTAZ_ALIASY_JAZYKU[j.id] || [])
      .concat(j.zeme.map(function(z){ return STATY_VSE.cs[z] + " " + STATY_VSE.en[z] + DALSI_JAZYKY.map(function(l){ return " " + (STATY_VSE[l][z] || ""); }).join(""); })).join(" "));
  });
  REJSTRIK.rr = REJSTRIK.r[T.lang];
  REJSTRIK.mm = REJSTRIK.m[T.lang];
}
prelozData();
const B = REJSTRIK.b, POCET_B = B.length;
const bLon = new Float64Array(POCET_B), bSinLat = new Float64Array(POCET_B), bCosLat = new Float64Array(POCET_B);
const bPx = new Float32Array(POCET_B), bPy = new Float32Array(POCET_B), bVid = new Uint8Array(POCET_B);
const bHledat = new Array(POCET_B);
const radek = function(i){ return PD.radky[i] || []; };
const velke = function(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
const sourozenci = new Map();                     // skupina → tečky, které do ní patří
for (let i = 0; i < POCET_B; i++) {
  const lat = B[i][2] * R;
  bLon[i] = B[i][1] * R; bSinLat[i] = Math.sin(lat); bCosLat[i] = Math.cos(lat);
  const nar = PD.nareci[i] ? PD.nareci[i].split("|") : [];          // hledání najde jazyk i podle jeho nářečí
  bHledat[i] = bezDiakritiky(B[i][0] + " " + (radek(i)[9] || "") + " " + nar.join(" ") + " " + nar.map(function(n){ return PD.nareciCs[n] || ""; }).join(" "));
  const sk = radek(i)[2];
  if (sk >= 0) { if (!sourozenci.has(sk)) sourozenci.set(sk, []); sourozenci.get(sk).push(i); }
}
const BEZ_RODU = new Set(REJSTRIK.nr);
const BEZ_POLOHY = new Uint8Array(REJSTRIK.b.length);    // esperanto a spol.: v seznamu jsou, na glóbu ne
REJSTRIK.bp.forEach(function(i){ BEZ_POLOHY[i] = 1; });           // umělé jazyky, pidžiny, smíšené jazyky, zvláštní mluvy: nejsou rodina
const BOD_ATLASU = {};                            // jazyk z atlasu → jeho tečka v rejstříku
for (let i = POCET_B - 1; i >= 0; i--) if (B[i][5]) BOD_ATLASU[B[i][5]] = i;
const POLOZEK_SEZNAMU = JAZYKY.length + POCET_B - Object.keys(BOD_ATLASU).length;   // jazyky atlasu + tečky bez jazyka atlasu
/* rodina a světadíl jazyka z atlasu pro řazení police; tři jazyky atlasu (srbština, chorvatština, hmongština) tečku nemají:
   rodinu vezmu z jejího českého popisu, světadíl od nejbližší tečky */
const RODINA_ATLASU = {}, OBLAST_ATLASU = {};
JAZYKY.forEach(function(j){
  const i = BOD_ATLASU[j.id];
  if (i >= 0) { RODINA_ATLASU[j.id] = B[i][3]; OBLAST_ATLASU[j.id] = B[i][4]; return; }
  RODINA_ATLASU[j.id] = REJSTRIK.r.cs.indexOf((j.t.cs.rod || "").split(" – ")[0]);
  let nej = -1, d = Infinity;
  for (let k = 0; k < POCET_B; k++) {
    const dx = (B[k][1] - j.stred[0]) * Math.cos(j.stred[1] * R), dy = B[k][2] - j.stred[1], dd = dx * dx + dy * dy;
    if (dd < d) { d = dd; nej = k; }
  }
  OBLAST_ATLASU[j.id] = nej >= 0 ? B[nej][4] : -1;
});
/* ---------- znakové jazyky: všechny / bez nich / jen ony ---------- */
const ZNAKOVY = new Uint8Array(POCET_B);
REJSTRIK.zn.forEach(function(i){ ZNAKOVY[i] = 1; });
const skryty = new Uint8Array(POCET_B);   // tečka, kterou filtr schovává
let rezimZnak = "vse", povolenych = POCET_B;
/* tečky s polohou: esperanto, interlingua a interslovanština jsou v rejstříku, ale na glóbu ne (audit 2. 1. 2027: 7 964, ne 7 967) */
function naGlobu(){ let n = 0; for (let i = 0; i < POCET_B; i++) if (!BEZ_POLOHY[i]) n++; return n; }
function jeZnakovyJazyk(j){ const i = BOD_ATLASU[j.id]; return i >= 0 && ZNAKOVY[i] === 1; }
/* vitalita: 0–5 = šest stupňů UNESCO (bezpečný … vymřelý), 6 = probouzený, -1 = bez údaje */
const VSECHNY_STUPNE = [0, 1, 2, 3, 4, 5, 6, -1], OHROZENE = [1, 2, 3, 4];
let povoleneStupne = new Set(VSECHNY_STUPNE);
let barvitVitalitu = false;              // tečky v barvách vitality (stránka Vitalita nebo okno Mapy)
let typVlastnost = -1, typIzolace = -1, typTr = null;   // typologická mapa: vlastnost WALS (index do TYP.vlastnosti), zvýrazněná skupina, skupina každé tečky
function barvit(){ return barvitVitalitu || typVlastnost >= 0; }   // tečky v barvách vrstvy (vitalita nebo typologie): pevnina jednolitá, bez třpytu
let vitalitaZap = false;                 // tlačítko „Vitalita“ v liště (pamatuje se, atlas-barvy-vitality)
function promennaVitality(v){ return "var(--" + (v < 0 ? "vit-nic" : "vit-" + v) + ")"; }
function vitalitaBodu(i){ const v = radek(i)[0]; return v == null ? -1 : v; }
/* největší jazyky (29. 12. 2026, podnět čtenáře: glóbus je tak hustý, že se dnešní velké jazyky špatně hledají): volba 50 / 100 / 300
   v Nastavení nechá jen tečky s nejvyšším odhadem mluvčích. Odhad: u jazyka atlasu údaj karty, jinak vyšší z CLDR a Wikidat;
   vymřelé jazyky se nepočítají. Údaj má jen asi čtvrtina teček, proto jen tři pevné hranice – u vyšších by rozhodovalo, kdo údaj má. */
const NEJVETSI_VOLBY = [0, 50, 100, 300];
let nejvetsi = 0, PORADI_MLUVCICH = null, PRAH_MLUVCICH = null;
function mluvcichBodu(i){
  const id = B[i][5], r = radek(i);
  if (r[0] === 5) return 0;
  if (id && PODLE_ID[id] && PODLE_ID[id].mlu > 0) return PODLE_ID[id].mlu * 1e6;
  return Math.max(r[8] > 0 ? r[8] : 0, Array.isArray(r[10]) ? r[10][0] || 0 : 0);
}
function poradiMluvcich(){
  if (PORADI_MLUVCICH) return PORADI_MLUVCICH;
  const m = new Float64Array(POCET_B), idx = [];
  for (let i = 0; i < POCET_B; i++) { m[i] = mluvcichBodu(i); if (m[i] > 0) idx.push(i); }
  idx.sort(function(a, b){ return m[b] - m[a] || a - b; });
  PORADI_MLUVCICH = new Uint16Array(POCET_B).fill(65535);
  idx.forEach(function(i, k){ PORADI_MLUVCICH[i] = k; });
  PRAH_MLUVCICH = {};
  NEJVETSI_VOLBY.forEach(function(n){ if (n) PRAH_MLUVCICH[n] = idx.length >= n ? m[idx[n - 1]] : 0; });
  return PORADI_MLUVCICH;
}
function atlasSkryty(j){
  const i = BOD_ATLASU[j.id];
  if (nejvetsi) {                           // jazyk atlasu bez tečky (srbština, chorvatština, hmongština) se měří stejnou hranicí
    if (i >= 0 ? poradiMluvcich()[i] >= nejvetsi : !(j.mlu * 1e6 >= (poradiMluvcich(), PRAH_MLUVCICH[nejvetsi]))) return true;
  }
  if (!povoleneStupne.has(i >= 0 ? vitalitaBodu(i) : -1)) return true;
  return rezimZnak === "bez" ? jeZnakovyJazyk(j) : rezimZnak === "jen" ? !jeZnakovyJazyk(j) : false;
}
function jmenoBodu(i){
  const id = B[i][5];
  if (id && PODLE_ID[id]) return PODLE_ID[id].n;
  const jm = T.lang === "cs" ? radek(i)[9] : PD.nazvy && PD.nazvy[T.lang] ? PD.nazvy[T.lang][i] : "";   // jinak anglické jméno z Glottologu
  return jm ? velke(jm) : B[i][0];
}

try { localStorage.removeItem("atlas-sbirka"); } catch (e) {}   // úklid po zrušené sbírce pozdravů

/* ---------- denní a noční vzhled: podle nastavení počítače, přepínač má přednost ---------- */
const svetlySystem = window.matchMedia("(prefers-color-scheme: light)");
function ulozenyMotiv(){ try { return localStorage.getItem("atlas-motiv"); } catch (e) { return null; } }
function obnovPrepinacMotivu(){
  $("ikona-rezim").setAttribute("href", denni ? "#i-mesic" : "#i-slunce");
  $("prepinac").setAttribute("aria-pressed", denni ? "true" : "false");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", denni ? "#E4EEFF" : "#02030A");
}
function nastavMotiv(den){
  if (!!den === denni) return;
  denni = !!den;
  document.documentElement.setAttribute("data-theme", denni ? "light" : "dark");
  obnovPrepinacMotivu();
  obnovTexty();
  kresliHvezdy();
  if (globusOk && ctx) {
    nactiBarvy(); koule.klic = ""; koule.kandidat = ""; SVETLA = null;
    potrebaKresli = true; teckyZmeneny = true; popiskyZmeneny = true; ozivit();
  }
}
$("prepinac").addEventListener("click", function(){
  nastavMotiv(!denni);
  /* volba shodná s počítačem se nepamatuje – stránka se pak zase řídí počítačem */
  try {
    if (denni === svetlySystem.matches) localStorage.removeItem("atlas-motiv");
    else localStorage.setItem("atlas-motiv", denni ? "light" : "dark");
  } catch (e) {}
});
svetlySystem.addEventListener("change", function(){ if (!ulozenyMotiv()) nastavMotiv(svetlySystem.matches); });
obnovPrepinacMotivu();

/* ---------- police ---------- */
const seznam = $("seznam");
function tlacitko(nazev, podtitul, barva, trida){
  const tl = document.createElement("button");
  tl.type = "button"; tl.className = "jaz" + (trida ? " " + trida : "");
  if (barva) tl.style.setProperty("--r-barva", barva);
  const pruh = document.createElement("span"); pruh.className = "pruh";
  const txt = document.createElement("span"); txt.className = "txt";
  const nm = document.createElement("span"); nm.className = "nm"; nm.textContent = nazev;
  const sub = document.createElement("span"); sub.className = "sub"; sub.textContent = podtitul;
  txt.appendChild(nm); txt.appendChild(sub); tl.appendChild(pruh); tl.appendChild(txt);
  return tl;
}
/* dlaždice jazyka z atlasu: hlavní je pozdrav ve vlastním písmu, pod ním název */
function dlazdice(j){
  const tl = document.createElement("button");
  tl.type = "button"; tl.className = "jaz s-pozdravem";
  tl.style.setProperty("--r-barva", "var(--r-" + j.sk + ")");
  const pz = prvek("span", "pz", j.pis);
  if (j.kod) pz.lang = j.kod;
  tl.appendChild(pz); tl.appendChild(prvek("span", "nm", j.n));
  tl.dataset.id = j.id;
  tl.setAttribute("aria-pressed", vybrany && vybrany.typ === "atlas" && vybrany.id === j.id ? "true" : "false");
  tl.addEventListener("click", function(){ vyber(j.id); });
  return tl;
}
/* jazyk dne: každý den jiný, stejný pro všechny */
/* ---------- Jazyk dne má vždy důvod (přání uživatele 25. 9. 2026) ----------
   Význačné dny (data/dny-jazyku.json: den jazyka, státní svátek, výročí) mají svůj jazyk a vysvětlení.
   Ostatní dny Jazyk dne cestuje kolem světa: pořadí CESTA vede od češtiny vždy k nejbližšímu dosud
   nenavštívenému jazyku a karta řekne, o kolik kilometrů a kterým směrem jsme se od včerejška posunuli. */
const DNY = doplnJazyky(/*__DNY__*/null);
function stredJazyka(j){                     /* i tečka rejstříku jako Jazyk dne (latina, esperanto) – ta nemá stred, jen bod */
  const i = j.bod != null ? j.bod : BOD_ATLASU[j.id];
  return i >= 0 && !BEZ_POLOHY[i] ? [B[i][1], B[i][2]] : j.stred;
}
const CESTA = (function(){
  const zbyva = JAZYKY.slice(), c = [];
  let ted = zbyva.splice(Math.max(0, zbyva.findIndex(function(j){ return j.id === "cs"; })), 1)[0];
  while (ted) {
    c.push(ted);
    const p = stredJazyka(ted);
    let nej = -1, d = Infinity;
    zbyva.forEach(function(j, k){ const x = d3.geoDistance(p, stredJazyka(j)); if (x < d) { d = x; nej = k; } });
    ted = nej >= 0 ? zbyva.splice(nej, 1)[0] : null;
  }
  return c;
})();
function mistniDen(d){ return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }   // místní den, ať sedí s datem na kartě
const DNY_TYDNE = ["ne", "po", "ut", "st", "ct", "pa", "so"];
function klicDne(d){ return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function klicPohyblivy(d){ return String(d.getMonth() + 1).padStart(2, "0") + "-" + DNY_TYDNE[d.getDay()] + Math.ceil(d.getDate() / 7); }
function dataPohyblivehoDne(k, rok){          /* „09-so2“ → datum druhé soboty v září daného roku */
  const m = +k.slice(0, 2) - 1, wd = DNY_TYDNE.indexOf(k.slice(3, 5)), n = +k.slice(5);
  const prvni = new Date(rok, m, 1), posun = (wd - prvni.getDay() + 7) % 7;
  return new Date(rok, m, 1 + posun + (n - 1) * 7);
}
function bodDne(s){ return s && s.kod && PODLE_KODU.has(s.kod) ? PODLE_KODU.get(s.kod) : -1; }
function platnyDen(s){
  if (!s) return false;
  if (s.kod) { const i = bodDne(s); return i >= 0 && !skryty[i]; }
  return !!PODLE_ID[s.id] && !atlasSkryty(PODLE_ID[s.id]);
}
function svatekDne(d){
  if (!DNY) return null;
  const s = DNY[klicDne(d)], s2 = DNY[klicPohyblivy(d)];
  return platnyDen(s) ? s : platnyDen(s2) ? s2 : null;
}
/* tečka rejstříku jako Jazyk dne (esperanto, latina): jméno z rejstříku, pozdrav a výslovnost z dny-jazyku.json */
function jazykZDne(s){
  if (!s.kod) return PODLE_ID[s.id];
  const i = bodDne(s);
  return {id: s.kod, n: jmenoBodu(i), pis: s.pozdrav, prep: s.vyslovnost ? s.vyslovnost[T.lang] : "", kod: s.jazyk || "", bod: i};
}
function jazykCesty(den){
  for (let n = 0; n < CESTA.length; n++) { const j = CESTA[((den - n) % CESTA.length + CESTA.length) % CESTA.length]; if (!atlasSkryty(j)) return j; }
  return null;
}
function smerCesty(a, b){                  /* směr a vzdálenost z bodu a do bodu b (délka, šířka) */
  const r = Math.PI / 180, f1 = a[1] * r, f2 = b[1] * r, dl = (b[0] - a[0]) * r;
  const az = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / r + 360) % 360;
  return {km: d3.geoDistance(a, b) * 6371, smer: Math.round(az / 45) % 8};
}
function jazykDne(){
  const dnes = new Date(), den = mistniDen(dnes), s = svatekDne(dnes);
  if (s) return {j: jazykZDne(s), duvod: s[T.lang]};
  const j = jazykCesty(den);
  if (!j) return null;
  /* v běžný den bez důvodu (uživatel 25. 11. 2026: „Postup kolem světa… o 260 km dál na jih“ je „totálně pitomé a nesmyslné“):
     odstavec „Proč dnes?“ je jen u dne opravdu spojeného s jazykem; pořadí jazyků (CESTA) zůstává. Nevracet. */
  return {j: j, duvod: null};
}
let razeni = "rodiny";
try { razeni = localStorage.getItem("atlas-razeni") || "rodiny"; } catch (e) {}
const tlRazeni = Array.prototype.slice.call(document.querySelectorAll("[data-razeni]"));
function nastavRazeni(r2){
  razeni = ["rodiny", "abeceda", "svetadil"].indexOf(r2) >= 0 ? r2 : "rodiny";
  tlRazeni.forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.razeni === razeni ? "true" : "false"); });
  try { localStorage.setItem("atlas-razeni", razeni); } catch (e) {}
}
tlRazeni.forEach(function(b){ b.addEventListener("click", function(){ nastavRazeni(b.dataset.razeni); postavPolici($("hledej").value); }); });
function nadpis(text, barva){
  const h2 = document.createElement("h2");       // nadpis skupiny v seznamu (karta jazyka má h2 pro název, oddíly h3)
  if (barva) { const s = document.createElement("span"); s.className = "tecka"; s.style.background = barva; h2.appendChild(s); }
  h2.appendChild(document.createTextNode(text));
  return h2;
}
/* Evropský den jazyků (26. září, Rada Evropy od roku 2001): ten den je místo Jazyka dne karta „Evropské jazyky“
   s vysvětlením a se všemi evropskými jazyky atlasu najednou (přání uživatele 25. 9. 2026); tlačítko je rozsvítí
   na glóbu (spustEU("evropa")). Vyzkoušet jde kdykoli adresou s ?den-jazyku. Zavřená karta se do dalšího roku
   neukáže a místo ní je zase Jazyk dne. */
const EVROPSKE = ["cs", "sk", "pl", "de", "en", "fr", "es", "it", "pt", "nl", "sv", "da", "no", "fi", "is", "ga", "cy", "el", "hu", "ro",
  "bg", "hr", "sr", "sl", "uk", "ru", "be", "lt", "lv", "et", "sq", "mk", "mt", "ca", "eu", "gl", "lb", "fo", "br", "gd", "se", "hy", "ka", "tr",
  "fy", "oc", "sc", "rom", "yi", "czj", "ce", "os"];
let denJazykuZavren = false;
function denJazyku(){
  const d = new Date(), klic = "atlas-den-jazyku-" + d.getFullYear();
  if (denJazykuZavren) return false;
  try { if (localStorage.getItem(klic)) return false; } catch (e) {}
  return (d.getMonth() === 8 && d.getDate() === 26) || /(^|[?&])den-jazyku/.test(location.search);
}
function kartaDneJazyku(){
  const razic = new Intl.Collator(T.locale);
  const jazyky = EVROPSKE.map(function(id){ return PODLE_ID[id]; }).filter(function(j){ return j && !atlasSkryty(j); })
    .sort(function(a, b){ return razic.compare(a.n, b.n); });
  const k = prvek("section", "den-jazyku");
  k.setAttribute("aria-labelledby", "dj-nadpis");
  const x = prvek("button", "dj-zavrit"); x.type = "button"; x.setAttribute("aria-label", T.denJazykuZavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>';
  x.addEventListener("click", function(){
    denJazykuZavren = true;
    try { localStorage.setItem("atlas-den-jazyku-" + new Date().getFullYear(), "1"); } catch (e) {}
    postavPolici($("hledej").value);           // místo karty se vrátí Jazyk dne
  });
  k.appendChild(x);
  k.appendChild(prvek("span", "dj-stitek", T.denJazykuDatum));
  const h = prvek("h2", "dj-nadpis", T.denJazykuNadpis); h.id = "dj-nadpis"; k.appendChild(h);
  k.appendChild(prvek("p", "dj-text", t("denJazykuText", {n: cislo(jazyky.length)})));
  const akce = prvek("div", "dj-akce");
  const b1 = prvek("button", "dj-tl hlavni", T.denJazykuGlobus); b1.type = "button";
  b1.addEventListener("click", function(){ spustEU("evropa"); });
  const b2 = prvek("button", "dj-tl", T.denJazykuEU); b2.type = "button";
  b2.addEventListener("click", function(){ spustEU(); });
  akce.appendChild(b1); akce.appendChild(b2); k.appendChild(akce);
  const m = prvek("div", "dj-jazyky");
  jazyky.forEach(function(j){
    const b = prvek("button", "dj-j"); b.type = "button";
    b.style.setProperty("--r-barva", "var(--r-" + j.sk + ")");
    const pz = prvek("span", "dj-pz", j.pis); if (j.kod) pz.lang = j.kod; pz.dir = "auto";
    b.appendChild(pz); b.appendChild(prvek("span", "dj-jm", j.n));
    b.addEventListener("click", function(){ vyber(j.id); });
    m.appendChild(b);
  });
  k.appendChild(m);
  return k;
}
/* ---------- Chytré hledání: otázky v běžné větě (1. 10. 2026, uživatel: „postupně“ – nejdřív bez AI) ----------
   Hledání rozumí třem druhům otázek a odpovídá daty atlasu, nic nedomýšlí: jazyky státu („jakými jazyky se mluví
   v Brazílii“), jazyky rodiny nebo větve Glottologu („najdi všechny slovanské jazyky“) a srovnání dvou jazyků atlasu
   („co má společného němčina s italštinou“). Tvary slov se porovnávají podle kmene (Brazílie – v Brazílii).
   Stejné akce (ukazZemi, ukazSkupinu, srovnání) mají později sloužit i AI jako nástroje. */
let DOTAZ_IX = null, dotazSkupina = null, dotazAkce = null;
const DOTAZ_SPUSTE = /^(jazyk|language|mluv|rec|speak|spoken|rodin|famil|vetev|vetv|branch|nareci|dialect|lingu|parla|ramo|rami|sprach|sprech|sprich|gesproch|zweig|dialekt|mundart|langu|parl|patois|[והבלמשכ]{0,2}(?:שפ|דובר|מדבר|ניב|משפח|ענף|语言|语系|语族|语支|方言|说|讲|使用))/;   // i hebrejsky (26. 10. 2026)   // i francouzsky (17. 10. 2026)   // i italsky (2. 10.) a německy (3. 10. 2026)
const DOTAZ_PREDLOZKY = {v: 1, ve: 1, na: 1, in: 1, of: 1, del: 1, della: 1, dell: 1, dello: 1, di: 1, nel: 1, nella: 1, nello: 1, negli: 1, nei: 1, degli: 1, im: 1, von: 1, aus: 1, der: 1, en: 1, au: 1, aux: 1, du: 1, des: 1, de: 1, "של": 1, "在": 1};
const DOTAZ_ALIASY_ZEMI = {"United States of America": ["usa", "us", "amerika", "america"], "United Kingdom": ["britanie", "britain", "uk", "anglie", "england"],
  "Netherlands": ["holandsko", "holland"], "Czechia": ["ceska republika", "czech republic", "tschechische republik", "捷克共和国"], "Dem. Rep. Congo": ["kongo kinshasa", "drc", "刚果民主共和国", "刚果金"], "Congo": ["刚果共和国", "刚果布"], "Central African Rep.": ["中非共和国"],
  "Germany": ["brd"]};
const DOTAZ_ALIASY_UZLU = {"Uralic": ["ugrofinska", "finno-ugric", "finnougric", "ugrofinniche", "finnougrisch", "finno-ugrisch"],
  /* italské názvy hlavních větví (české jsou v PD.vetve): „lingue slave“, „lingue romanze“… */
  "Slavic": ["slava"], "Germanic": ["germanica"], "Romance": ["romanza", "neolatina"], "Celtic": ["celtica"], "Eastern Baltic": ["baltica"],
  "Indo-Aryan": ["indoaria", "indoarya"], "Iranian": ["iranica"], "Semitic": ["semitica"], "Narrow Bantu": ["bantu", "bantusprachen"], "Italic": ["italica"]};
/* čínština nepíše mezery: dotaz se rozdělí kolem pomocných a tázacích slov (巴西的语言 → 巴西 的 语言, 说波斯语 → 说 波斯语),
   názvy se pak hledají jako celé úseky (shodaSlova1).
   Jen u dotazu, ne u názvů: 和 je i v 共和国 (republika), proto se 共和国 před dělením schová. */
const ZH_CASTICE = /(哪些|哪种|哪个|哪里|哪儿|什么|为什么|多少|怎么|所有|全部|列出|显示|比较|对比|区别|不同|共同|之间|欧盟|官方|成员国|语言|方言|使用|的|在|和|与|跟|有|说|讲|用|是|吗|呢)/g;
function zhRozdel(s){ return s.replace(/[\u3400-\u9FFF]+/g, function(r){ return " " + r.replace(/共和国/g, "\u0001").replace(ZH_CASTICE, " $1 ").replace(/\u0001/g, "共和国") + " "; }); }
function dotazSlova(s, nazev){ return (nazev ? bezDiakritiky(s) : zhRozdel(bezDiakritiky(s))).replace(/[’‘]/g, "'").replace(/\b(l|d|qu|j|n|s|c|dell|all|nell|dall|sull)'/g, "$1 ").replace(/[()]/g, " ")   /* francouzské a italské elize: l'italien → l italien */.split(/[^a-z0-9'\u05D0-\u05EA\u3400-\u9FFF-]+/).filter(function(w){ return w.length >= 1; }); }   // i hebrejská písmena
/* slovo dotazu odpovídá slovu názvu: shodný kmen (bez koncových samohlásek), u krátkých kmenů jen malá odchylka */
/* ivrit: předložky a členy se píšou dohromady se slovem (בישראל = v Izraeli, השפות = ty jazyky, ובצרפת = a ve Francii) –
   když slovo nesedí, zkusí se bez jedné až dvou předpon ו ה ב ל מ ש כ */
function shodaSlova(q, n){
  if (shodaSlova1(q, n)) return true;
  if (!/^[\u05D0-\u05EA]/.test(q)) return false;
  for (let k = 1; k <= 2 && q.length - k >= 2 && "והבלמשכ".indexOf(q.charAt(k - 1)) >= 0; k++) if (shodaSlova1(q.slice(k), n)) return true;
  return false;
}
function shodaSlova1(q, n){
  if (/[\u3400-\u9FFF]/.test(q) || /[\u3400-\u9FFF]/.test(n)) {   // čínsky: celý název, koncovky 语系/语族/语支/语 se nepočítají (斯拉夫 = 斯拉夫语族)
    const k = function(w){ return w.replace(/(语系|语族|语支|语群|语言|语|人)$/, ""); }, a = k(q), b = k(n);
    return q === n || (b.length >= 2 && a === b);
  }
  if (/^[\u05D0-\u05EA]/.test(q) && /^[\u05D0-\u05EA]/.test(n)) {   // ivrit: jednotné a množné číslo přídavného jména (סלאבית × סלאביות)
    const k = function(w){ return w.replace(/(יות|ית|ים|ות|י)$/, ""); }, a = k(q), b = k(n);
    return q === n || (b.length >= 3 && a === b);
  }
  const s = n.replace(/[aeiouy]$/, "");     // jen jedna koncová samohláska: Romania ≠ Romance, Turkey ≠ turkické
  /* kmen musí tvořit aspoň 60 % slova dotazu: „Mandarin“ ani „Mandinka“ nejsou tvar slova Mande (audit 2. 1. 2027 –
     hledání vydávalo mandarínštinu za západoafrickou rodinu); skloňování („slovanských“, „Brazílii“) se vejde */
  if (s.length >= 4) return q.indexOf(s) === 0 && q.length <= s.length + 4 && s.length * 5 >= q.length * 3;
  return q === n || (n.length >= 4 && q.indexOf(s) === 0 && q.length <= n.length + 1);   // krátké názvy (Taa, Čad) jen celé: „tam“ ≠ Taa
}
function shodaNazvu(slova, nazev){              // všechna podstatná slova názvu musí v dotazu být
  const ns = dotazSlova(nazev, true).filter(function(w){ return (w.length >= 3 || w.length === 2 && /[\u3400-\u9FFF]/.test(w)) && !/^(and|of|the|a|republika?|jazyk[a-z]*|languages?|group|branch|family|rodina|skupina|vetev)$/.test(w); });   // „jazyky že“ nesmí sedět na každé „jazyky“
  if (!ns.length) return false;
  return ns.every(function(n){ return slova.some(function(q){ return shodaSlova(q, n); }); });
}
function pripravDotazy(){
  if (DOTAZ_IX) return DOTAZ_IX;
  /* jazyky pod každým uzlem stromu Glottologu */
  const podUzlem = new Map();
  for (let i = 0; i < POCET_B; i++) for (let u = radek(i)[2]; u >= 0; u = PD.nad[u]) { if (!podUzlem.has(u)) podUzlem.set(u, []); podUzlem.get(u).push(i); }
  const uzly = [];
  podUzlem.forEach(function(body, u){
    if (body.length < 2) return;
    const n = PD.uzly[u], jm = [n];
    if (PD.vetve && PD.vetve[n]) jm.push(PD.vetve[n]);
    DALSI_JAZYKY.forEach(function(l){ if (PD.vetveJ && PD.vetveJ[l][n]) jm.push(PD.vetveJ[l][n]); });
    const r = REJSTRIK.r.en.findIndex(function(x){ return x.toLowerCase() === n.toLowerCase(); });
    if (r >= 0 && PD.nad[u] < 0) { jm.push(REJSTRIK.r.cs[r]); DALSI_JAZYKY.forEach(function(l){ jm.push(REJSTRIK.r[l][r]); }); }
    (DOTAZ_ALIASY_UZLU[n] || []).forEach(function(a){ jm.push(a); });
    uzly.push({u: u, jmena: jm.map(function(x){ return x.replace(/\s*\(.*\)\s*/g, " ").trim(); }), body: body, koren: PD.nad[u] < 0});
  });
  const zeme = ZEME.map(function(f){ const n = f.properties.name; return {f: f, jmena: [n, STATY_VSE.cs[n] || n, STATY_VSE.en[n] || n].concat(DALSI_JAZYKY.map(function(l){ return STATY_VSE[l][n] || n; }), DOTAZ_ALIASY_ZEMI[n] || [])}; });
  /* jazyky atlasu: jméno česky i anglicky a české příslovce (italština → italsky, němčina → německy) */
  const jazyky = JAZYKY.map(function(j){
    const cs = bezDiakritiky(j.t.cs.n), prisl = cs === "nemcina" ? "nemecky" : /stina$/.test(cs) ? cs.replace(/stina$/, "sky") : /ctina$/.test(cs) ? cs.replace(/ctina$/, "cky") : null;
    return {j: j, jmena: [j.t.cs.n, j.t.en.n].concat(DALSI_JAZYKY.map(function(l){ return j.t[l].n; }), DOTAZ_ALIASY_JAZYKU[j.id] || []), prisl: prisl};
  });
  return (DOTAZ_IX = {uzly: uzly, zeme: zeme, jazyky: jazyky});
}
/* porozumění dotazu → {typ, …} nebo null; přednost má srovnání, pak stát, pak rodina či větev, nakonec jeden jazyk */
function rozumejDotazu(text){
  const slova = dotazSlova(text || "");
  if (slova.filter(function(w){ return w.length >= 2; }).length < 2 && !(slova.length === 1 && (slova[0].length >= 6 || slova[0].length >= 3 && /[\u3400-\u9FFF]/.test(slova[0])))) return null;   // čínsky stačí 3 znaky (印欧语系)
  const IX = pripravDotazy(), spoust = slova.some(function(w){ return DOTAZ_SPUSTE.test(w) || /^eu-/.test(w) && DOTAZ_SPUSTE.test(w.slice(3)); });
  const eu = dotazEU(slova, spoust);
  if (eu) return eu;
  const jazyky = IX.jazyky.filter(function(x){
    if (atlasSkryty(x.j)) return false;
    return x.jmena.some(function(n){ return shodaNazvu(slova, n); }) || (x.prisl && slova.indexOf(x.prisl) >= 0);
  });
  if (jazyky.length >= 2) return {typ: "srovnani", a: jazyky[0].j, b: jazyky[1].j, jmena: jmenaJazyku(jazyky.slice(0, 2))};
  if (jazyky.length === 1 && slova.some(function(w){ return w === "kde" || w === "where" || w === "dove" || w === "wo" || w === "ou" || w === "איפה" || w === "היכן" || w === "哪里" || w === "哪儿"; })) return {typ: "jazyk", j: jazyky[0].j, jmena: jmenaJazyku(jazyky)};   // „kde se mluví německy“
  /* stát: s předložkou („v Brazílii“, „of India“) má přednost; bez ní jen tehdy, když nesedí rodina („germánské jazyky“ ≠ Německo) */
  let stat = null;
  for (let k = 0; k < IX.zeme.length && !(stat && stat.predlozka); k++) {
    const z = IX.zeme[k], hit = z.jmena.some(function(n){ return shodaNazvu(slova, n); });
    if (!hit) continue;
    const predlozka = slova.some(function(w, n){ return DOTAZ_PREDLOZKY[w] && n + 1 < slova.length && z.jmena.some(function(jm){ return shodaNazvu([slova[n + 1]], jm.split(" ")[0]); }); });
    if (spoust || predlozka) stat = {typ: "zeme", f: z.f, predlozka: predlozka, jmena: z.jmena};
  }
  if (stat && stat.predlozka) return stat;
  if (spoust || slova.length <= 2) {
    let nej = null;
    IX.uzly.forEach(function(x){
      if (!x.jmena.some(function(n){ return shodaNazvu(slova, n); })) return;
      if (!nej || x.body.length > nej.body.length) nej = x;
    });
    if (nej) return {typ: "skupina", u: nej.u, body: nej.body, koren: nej.koren, jmena: nej.jmena, alias: PD.uzly[nej.u] === "Uralic" && !shodaNazvu(slova, PD.uzly[nej.u]) && !shodaNazvu(slova, PD.vetve[PD.uzly[nej.u]] || "") ? PD.uzly[nej.u] : null};
  }
  if (stat) return stat;
  if (jazyky.length === 1 && spoust) return {typ: "jazyk", j: jazyky[0].j, jmena: jmenaJazyku(jazyky)};
  return null;
}
/* Evropská unie (5. 10. 2026): „jazyky EU“ → 24 úředních jazyků (panel jako „eulang“), „jazyky členských států EU“ → všechny
   jazyky, které rejstřík (Glottolog) uvádí v 27 členských státech. Dřív hledání EU neznalo a AI jen odmítla. */
const EU_STATY = "AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK".split(" ");
const EU_SLOVO = /^(欧盟|官方|成员国|eu|ue|eu-[a-z]+|evropsk[a-z]*|european|europea|europee|europeenne|europaisch[a-z]*|unie|unii|uniji|union|unione|clensk[a-z]*|zemi|zemich|zeme|statu|staty|statech|member|states|countries|paesi|stati|staaten|lander|mitglied[a-z]*|membres?|pays|etats|uredni|oficialni|official|ufficiali|officielles?|amtssprach[a-z]*|amtlichen?)$/;
function dotazEU(slova, spoust){
  const sl = slova.map(function(w){ return w.split("'").pop(); });
  const zkratka = sl.some(function(w){ return w === "eu" || w === "ue" || w === "欧盟" || /^eu-/.test(w); });
  const unie = sl.some(function(w){ return /^(evropsk|european|europea|europee|europaisch)/.test(w); }) && sl.some(function(w){ return /^(unie|unii|uniji|union|unione)$/.test(w); });
  const uredni = sl.some(function(w){ return /^(uredni|oficialni|official|ufficiali|officiel|amtssprach|amtlich|官方)/.test(w); });
  if (!(zkratka || unie) || !(spoust || uredni)) return null;
  const staty = !uredni && sl.some(function(w){ return /^(clensk|zemi|zemich|statu|staty|statech|member|membre|countr|paesi|pays|etats|stati$|staaten|lander|mitglied|成员国|国家)/.test(w.replace(/^eu-/, "")); });
  const d = {typ: "eu", staty: staty, jmena: sl.filter(function(w){ return EU_SLOVO.test(w); })};
  if (staty) d.body = bodyEU();
  return d;
}
function bodyEU(){                              // jazyky rejstříku, které Glottolog uvádí aspoň v jednom členském státě
  const m = new Set(EU_STATY), body = [];
  for (let i = 0; i < POCET_B; i++) if (!skryty[i] && (radek(i)[3] || "").split(" ").some(function(k){ return m.has(k); })) body.push(i);
  return body;
}
function jmenaJazyku(x){ const j = []; x.forEach(function(y){ j.push.apply(j, y.jmena); if (y.prisl) j.push(y.prisl); }); return j; }
/* rozumělo hledání celému dotazu? Každé slovo musí být buď součástí nalezeného názvu, nebo výplňové („jazyky“, „v“, „kde“…).
   S AI se pravidla použijí jen tehdy – jinak z otázky vytrhnou kousek („Je rumunština slovanský jazyk?“ → větev Slovanská) */
const DOTAZ_VYPLN = new Set(("jazyk jazyky jazyku jazycich jazykem jazyce language languages rec reci mluvi mluvit mluvy se v ve na do z ze s o " +
  "mi me mne prosim of in the a and i jake jakymi jaky jaka jakych ktere kterymi ktery kde where which what are is spoken speak speaks vsechny vsech najdi ukaz " +
  "find show all list seznam rodina rodiny rodin family families branch vetev vetve mezi between porovnej srovnej compare srovnani vs versus " +
  "co ma maji spolecneho have has common rozdil difference jsou " +
  "lingua lingue si parla parlano parlata parlate del della dello dell dei degli delle di nel nella nello nei negli quali quale che dove tutte " +
  "tutti mostra trova elenco famiglia famiglie ramo rami tra fra confronta confronto e ed il lo la le gli un una cosa hanno comune differenza sono " +
  "sprache sprachen gesprochen spricht sprechen man wird werden welche welcher welches wo alle zeige zeig finde liste familie familien zweig zweige " +
  "zwischen vergleiche vergleich und der die das den dem des ein eine einer im von aus mit was haben hat gemeinsam unterschied sind ist auf " +
  "langue langues parle parlee parlees parlent parler on se quelle quelles quel quels ou toutes tous montre montrez trouve trouvez liste " +
  "famille familles branche branches entre compare comparer comparaison et le les l un une du de d qu que qui ont a commun commune " +
  "difference est au aux en par avec parle-t-on parle-t-il parlent-ils trouve-t-on ecrit-on ecrit s " +
  "שפה שפות השפה השפות בשפה בשפות לשפה לשפות של את מדברים מדברות מדבר מדברת דוברים דוברי איפה היכן באיזו באיזה באילו איזו איזה אילו מה מהן מהם " +
  "语言 方言 语 的 在 和 与 跟 有 说 讲 用 使用 是 吗 呢 哪些 哪种 哪个 哪里 哪儿 什么 所有 全部 列出 显示 比较 对比 区别 不同 共同 之间 语系 语族 语支 家族 国家 地区 请 给 我 看 找 中 里 哪 种 点 " +
  "יש הן הם כל כל כלל רשימה הראו הצג הציגו מצא מצאו משפחה משפחת משפחות המשפחה ענף ענפי הענף בין השוואה השוו לעומת ו ה ב ל עם ניב ניבים במדינה").split(" "));
function celyDotaz(text, d){
  if (!d || !d.jmena) return false;
  const nazvy = []; d.jmena.forEach(function(n){ dotazSlova(n).forEach(function(w){ if (w.length >= 2) nazvy.push(w); }); });
  return dotazSlova(text).every(function(w){ const v = w.split("'").pop();      // „dell'UE“, „dell'Unione“
    return DOTAZ_VYPLN.has(w) || DOTAZ_VYPLN.has(v) || nazvy.some(function(n){ return shodaSlova(w, n) || shodaSlova(v, n); }); });
}
function nazevSkupiny(u){
  const n = PD.uzly[u];
  if (PD.nad[u] < 0) { const r = REJSTRIK.r.en.findIndex(function(x){ return x.toLowerCase() === n.toLowerCase(); }); if (r >= 0) return velke(REJSTRIK.rr[r]); }
  return prekladVetve(n) ? velke(prekladVetve(n)) : n;
}
/* přeložený název větve Glottologu: česky PD.vetve, další jazyky PD.vetveJ (italsky jen hlavní větve); jinak nic → anglicky */
function prekladVetve(n){ return T.lang === "cs" ? PD.vetve && PD.vetve[n] : PD.vetveJ && PD.vetveJ[T.lang] ? PD.vetveJ[T.lang][n] : ""; }
/* let nad skupinu bodů: střed jako průměr vektorů, přiblížení podle nejvzdálenějšího bodu */
function letNadBody(body){
  if (!globusOk || !body.length) return;
  let x = 0, y = 0, z = 0;
  body.forEach(function(i){ const v = vektor(B[i][1], B[i][2]); x += v[0]; y += v[1]; z += v[2]; });
  const d = Math.hypot(x, y, z) || 1; x /= d; y /= d; z /= d;
  let uhel = 0;
  body.forEach(function(i){ const v = vektor(B[i][1], B[i][2]); uhel = Math.max(uhel, Math.acos(Math.max(-1, Math.min(1, v[0] * x + v[1] * y + v[2] * z)))); });
  letKe([Math.atan2(y, x) / R, Math.asin(z) / R], Math.max(1, Math.min(4.5, 1.5 / (uhel + 0.22))));
}
function ukazZemi(f){                          /* stejné jako klepnutí na zemi, jen bez události myši */
  if (!globusOk) return;
  if (vybrany || srovnani) { vybrany = null; srovnani = null; zrusCekani(); karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); }
  dotazSkupina = null;
  zeme = {f: f, body: bodyVeStatu(f.properties.name) || []};
  obnovPriznaky(); spoctiPosun(); ozivit();
  $("tl-cely").hidden = false;
  ukazOknoZeme(f); okno.hidden = false;
  const sc = $("scena").getBoundingClientRect();
  umisti(okno, {clientX: sc.left + 4, clientY: sc.top + 4});
  const b = d3.geoBounds(f), sirkaZ = Math.max(1, (b[1][0] - b[0][0] + 360) % 360 || 360), vyskaZ = b[1][1] - b[0][1];
  const uhel = Math.max(sirkaZ * Math.cos(d3.geoCentroid(f)[1] * R), vyskaZ) * R / 2;
  letKe(d3.geoCentroid(f), Math.max(1, Math.min(4.5, 1.5 / (uhel + 0.22))));
}
function ukazSkupinu(u, body, eu){
  if (!globusOk) return;
  if (vybrany || srovnani) { vybrany = null; srovnani = null; zrusCekani(); karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); }
  zeme = null; okno.hidden = true;
  dotazSkupina = {u: u, eu: !!eu, body: body.filter(function(i){ return !skryty[i] && !BEZ_POLOHY[i]; })};
  obnovPriznaky(); spoctiPosun(); ozivit();
  $("tl-cely").hidden = false;
  letNadBody(dotazSkupina.body);
}
function ukazStaty(fs){                       /* několik států naráz (žebříček z AI): podbarvené, let nad jejich středy */
  if (!globusOk || !fs.length) return;
  if (vybrany || srovnani) { vybrany = null; srovnani = null; zrusCekani(); karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); }
  zeme = null; okno.hidden = true;
  dotazSkupina = {u: -1, body: [], staty: fs};
  obnovPriznaky(); spoctiPosun(); ozivit();
  $("tl-cely").hidden = false;
  const st = fs.map(function(f){ return vektor.apply(null, d3.geoCentroid(f)); });
  let x = 0, y = 0, z = 0;
  st.forEach(function(v){ x += v[0]; y += v[1]; z += v[2]; });
  const d = Math.hypot(x, y, z) || 1; x /= d; y /= d; z /= d;
  let uhel = 0.15;
  st.forEach(function(v){ uhel = Math.max(uhel, Math.acos(Math.max(-1, Math.min(1, v[0] * x + v[1] * y + v[2] * z)))); });
  letKe([Math.atan2(y, x) / R, Math.asin(z) / R], Math.max(1, Math.min(4.5, 1.5 / (uhel + 0.22))));
}
function provedDotaz(d){
  if (!d) return;
  if (d.typ === "ai") { d.karta.zeptej(); return; }
  if (d.typ === "zeme") ukazZemi(d.f);
  else if (d.typ === "eu") { if (d.staty) ukazSkupinu(-1, d.body, true); else spustEU(); }
  else if (d.typ === "skupina") ukazSkupinu(d.u, d.body);
  else if (d.typ === "jazyk") vyber(d.j.id);
  else if (d.typ === "presne") { if (d.p.j) vyber(d.p.j.id); else vyberBod(d.p.i); }
  else if (d.typ === "srovnani") { vyber(d.a.id); cekaNaDruhy = jazykZVyberu(); dokonciSrovnani(jazykAtlasu(d.b.id)); }
  if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
/* odpověď nahoře v polici: co hledání pochopilo, kolik jazyků to je a tlačítko (i klávesa Enter) */
function kartaDotazu(d){
  const U = T.dotaz, el = prvek("div", "dotaz-odpoved");
  el.appendChild(prvek("span", "do-stitek", "✦ " + U.stitek));
  let titul = "", popis = "", akce = U.ukaz;
  if (d.typ === "zeme") {
    const n = d.f.properties.name, body = bodyVeStatu(n) || [];
    titul = t("dotazZeme", {z: STATY_VSE[T.lang][n] || n});
    popis = body.length ? t("dotazPocet", {n: cislo(body.length) + " " + tvar(body.length, T.jazyk)}) : U.zemeBezKodu;
  } else if (d.typ === "skupina") {
    const n = d.body.filter(function(i){ return !skryty[i]; }).length + (d.koren && d.body.length ? atlasBezTecky(B[d.body[0]][3]).length : 0);
    titul = t(d.koren ? "dotazRodina" : "dotazVetev", {r: nazevSkupiny(d.u)});
    popis = t("dotazPocet", {n: cislo(n) + " " + tvar(n, T.jazyk)});
    if (!d.koren) { let k = d.u; while (PD.nad[k] >= 0) k = PD.nad[k]; popis += " · " + t("dotazVRodine", {r: nazevSkupiny(k)}); }
    if (d.alias) popis += " " + U.ugrofin;
  } else if (d.typ === "eu") {
    if (d.staty) { titul = U.euStaty; popis = t("dotazPocet", {n: cislo(d.body.length) + " " + tvar(d.body.length, T.jazyk)}) + " " + U.euStatyPopis; }
    else { titul = T.euNadpis; popis = U.euPopis; }
  } else if (d.typ === "srovnani") {
    titul = t("dotazSrovnani", {a: d.a.n, b: d.b.n}); popis = U.srovnaniPopis; akce = U.porovnej;
  } else if (d.typ === "jazyk") {
    titul = d.j.n; popis = U.jazykPopis; akce = U.otevri;
  }
  el.appendChild(prvek("b", "do-titul", titul));
  el.appendChild(prvek("span", "do-popis", popis));
  const b = prvek("button", "do-akce", akce); b.type = "button";
  b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
  b.addEventListener("click", function(){ provedDotaz(d); });
  el.appendChild(b);
  el.appendChild(prvek("small", "do-zdroj", U.zdroj));
  return el;
}
/* jazyky, které odpověď na dotaz zahrnuje (pro polici místo hledání podle textu) */
/* karty atlasu bez vlastní tečky (srbština, chorvatština, hmongština) patřící do rodiny f – počítají se k rodině všude stejně:
   v seznamu, v čipu rodiny i v odpovědi na dotaz (audit 12. 12. 2026: čip 586 × seznam 588) */
function atlasBezTecky(f){ return JAZYKY.filter(function(j){ return !(BOD_ATLASU[j.id] >= 0) && RODINA_ATLASU[j.id] === f && !atlasSkryty(j); }); }
function bodyDotazu(d){
  if (!d) return null;
  if (d.typ === "zeme") return {body: new Set(bodyVeStatu(d.f.properties.name) || []), atlas: new Set((V_ZEMI[d.f.properties.name] || []).map(function(j){ return j.id; }))};
  if (d.typ === "skupina") return {body: new Set(d.body), atlas: new Set(d.koren && d.body.length ? atlasBezTecky(B[d.body[0]][3]).map(function(j){ return j.id; }) : [])};
  if (d.typ === "eu") return d.staty ? {body: new Set(d.body), atlas: new Set()} : {body: new Set(), atlas: new Set(EU_JAZYKY)};
  if (d.typ === "srovnani") return {body: new Set(), atlas: new Set([d.a.id, d.b.id])};
  if (d.typ === "jazyk") return {body: new Set(), atlas: new Set([d.j.id])};
  return null;
}
/* ---------- Otázky na AI (krok 2 dotazů, 1. 10. 2026) ----------
   Když chytré hledání otázce nerozumí, karta nabídne „Zeptat se AI“. Prohlížeč posílá konverzaci serverové funkci
   /api/zeptej (netlify/functions/zeptej.mjs, klíč je jen tam), AI volá nástroje a ty se vykonají tady nad daty atlasu
   (naradiAI). Po odpovědi se provede akce posledního nástroje (glóbus, karta, srovnání). Zatím skryté: zapne se adresou
   #ai (pamatuje se, #ai-vyp vypne), porovnání modelů je #ai-test. Jen web, ne artefakt ani soubor z disku. */
const AI_MOZNE = !ARTEFAKT && /^https?:$/.test(location.protocol);
const SLOZITA_OTAZKA = /(nejvic|nejmin|nejvets|nejmens|kolik|ohrozen|vymrel|probouz|proc |proc$|jak |rozdil|spolecn|nareci|alespon|vic nez|mene nez|most|least|largest|smallest|how many|why|endangered|extinct|dialect|common|more than|at least|piu |meno |quant|perche|pericolo|estint|comune|differenz|dialett|almeno|meiste|wenigste|grosst|kleinst|wie viel|warum|bedroht|gefahrd|ausgestorb|gemeinsam|unterschied|dialekt|mindestens|mehr als|weniger als|le plus|plus de|moins de|combien|pourquoi|menace|eteint|au moins|differen|\d|הכי|כמה|בסכנה|נכחד|למה|מדוע|איך|הבדל|משות|ניבים|לפחות|יותר מ|最|多少|几|濒危|灭绝|为什么|怎么|区别|共同|方言|至少|超过|少于)/;   // i italsky a německy
let aiZap = false;
aiZap = AI_MOZNE;                               // od 1. 10. 2026 pro všechny; #ai-vyp vypne jen pro sebe
try { if (localStorage.getItem("atlas-ai") === "0") aiZap = false; } catch (e) {}
function najdiJazykAI(nazev){                   // jazyk atlasu podle jména (i v pádech), jinak tečka rejstříku podle přesného jména
  const IX = pripravDotazy(), slova = dotazSlova(nazev || "");
  const a = IX.jazyky.find(function(x){ return x.jmena.some(function(n){ return bezDiakritiky(n) === bezDiakritiky(nazev); }); })
    || IX.jazyky.find(function(x){ return x.jmena.some(function(n){ return shodaNazvu(slova, n); }) || (x.prisl && slova.indexOf(x.prisl) >= 0); });
  if (a) return jazykAtlasu(a.j.id);
  const hledane = bezDiakritiky(nazev || "").trim();
  for (let i = 0; i < POCET_B; i++) if (!skryty[i] && bezDiakritiky(jmenoBodu(i)) === hledane) return jazykBodu(i);
  return null;
}
function retez(i){ const u = []; for (let k = i >= 0 ? radek(i)[2] : -1; k >= 0; k = PD.nad[k]) u.unshift(k); return u; }
function popisJazykaAI(L){
  const i = L.i, r = i >= 0 ? radek(i) : [], u = cldrUdaje(i, L.j ? L.j.id : null), v = i >= 0 ? vitalitaBodu(i) : -1;
  const staty = L.j ? statyKarty(L.j) : i >= 0 ? (r[3] || "").split(" ").filter(Boolean).map(function(s){ return PD.staty[T.lang][s] || s; }) : [];
  return {
    jazyk: jmenoL(L),
    rodina_cesta: retez(i).map(function(k){ return nazevVetve(k, i >= 0 ? B[i][3] : -1); }).join(" › ") || (L.j ? L.j.rod : null),
    staty: staty.slice(0, 20),
    uredni_ve_statech: u.uredni.filter(function(s){ return s.slice(2) === "1"; }).map(function(s){ return PD.staty[T.lang][s.slice(0, 2)] || s.slice(0, 2); }),
    mluvcich_milionu_odhad_atlasu: L.j ? L.j.mlu : null,
    vitalita_unesco: v >= 0 ? nazevStupne(v) + dovetekRozsahu(L.j ? L.j.id : null, i) : null,
    pisma: u.pisma.map(function(k){ return PD.pisma[T.lang][k] || k; }),
    poznamka_atlasu: L.j ? L.j.fakt : null
  };
}
/* nástroje AI: vrací {data} pro AI a {akce} pro glóbus (provede se až po odpovědi) */
function naradiAI(nazev, vstup){
  const IX = pripravDotazy();
  if (nazev === "jazyky_statu") {
    const sl = dotazSlova(vstup.stat || ""), z = IX.zeme.find(function(x){ return x.jmena.some(function(n){ return bezDiakritiky(n) === bezDiakritiky(vstup.stat || ""); }); })
      || IX.zeme.find(function(x){ return x.jmena.some(function(n){ return shodaNazvu(sl, n); }); });
    if (!z) return {data: {chyba: "Stát v mapě atlasu nenalezen / country not found"}};
    const n = z.f.properties.name, body = bodyVeStatu(n) || [], atlas = (V_ZEMI[n] || []).map(function(j){ return j.n; });
    return {data: {stat: STATY_VSE[T.lang][n] || n, jazyku_na_globu: body.length, jazyky_atlasu_s_kartou: atlas,
      dalsi_priklady: body.filter(function(i){ return !B[i][5]; }).slice(0, 25).map(jmenoBodu), zdroj: "Glottolog (countries), Unicode CLDR",
      na_globu: "stát podbarvený, všechny jeho jazyky rozsvícené / country shaded, all its languages lit"},
      akce: {typ: "zeme", f: z.f}};
  }
  if (nazev === "jazyky_skupiny") {
    const sl = dotazSlova(vstup.nazev || ""), presne = bezDiakritiky(vstup.nazev || "").trim();
    let x = IX.uzly.filter(function(y){ return y.jmena.some(function(n){ return bezDiakritiky(n) === presne; }); });
    if (!x.length) x = IX.uzly.filter(function(y){ return y.jmena.some(function(n){ return shodaNazvu(sl, n); }); });
    if (!x.length) return {data: {chyba: "Rodina ani větev v Glottologu nenalezena / not found in Glottolog"}};
    const s = x.sort(function(a, b){ return b.body.length - a.body.length; })[0];
    let k = s.u; while (PD.nad[k] >= 0) k = PD.nad[k];
    const deti = [];
    PD.nad.forEach(function(nad, u){ if (nad === s.u) { const y = IX.uzly.find(function(q){ return q.u === u; }); if (y) deti.push(nazevSkupiny(u) + zavorka(y.body.length)); } });
    const atlas = JAZYKY.filter(function(j){ return BOD_ATLASU[j.id] >= 0 && s.body.indexOf(BOD_ATLASU[j.id]) >= 0; }).map(function(j){ return j.n; });
    return {data: {nazev: nazevSkupiny(s.u), typ: s.koren ? "rodina / family" : "větev / branch", rodina: nazevSkupiny(k), jazyku_na_globu: s.body.length,
      podskupiny: deti.slice(0, 12), jazyky_atlasu_s_kartou: atlas, zdroj: "Glottolog",
      na_globu: "rozsvícené všechny jazyky skupiny / all languages of the group lit"}, akce: {typ: "skupina", u: s.u, body: s.body}};
  }
  if (nazev === "texty_atlasu") {
    const sl = dotazSlova(vstup.dotaz || "").filter(function(w){ return w.length >= 4 && !DOTAZ_VYPLN.has(w); }).map(function(w){ return w.slice(0, Math.max(4, w.length - 2)); });
    if (!sl.length) return {data: {chyba: "Prázdný dotaz / empty query"}};
    const nalez = textyAtlasu().map(function(x){
      const b = bezDiakritiky(x.text + " " + x.nazev).toLowerCase(); let n = 0;
      sl.forEach(function(k){ if (b.indexOf(k) >= 0) n++; });
      return {x: x, n: n};
    }).filter(function(y){ return y.n >= Math.min(2, sl.length); }).sort(function(a, b){ return b.n - a.n; }).slice(0, 6);
    return {data: {nalezeno: nalez.length, useky: nalez.map(function(y){ return {stranka: y.x.nazev, sekce: y.x.sekce, text: y.x.text.slice(0, 900)}; }),
      zdroj: "texty atlasu (ověřené, se zdroji na stránkách) / atlas texts",
      na_globu: "nic / nothing"}};
  }
  if (nazev === "jazyky_eu") {
    if (vstup.druh === "clenske_staty") {
      const body = bodyEU(), m = new Set(EU_STATY), pocet = {};
      body.forEach(function(i){ (radek(i)[3] || "").split(" ").forEach(function(k){ if (m.has(k)) pocet[k] = (pocet[k] || 0) + 1; }); });
      const mn = new Set(body), atlas = JAZYKY.filter(function(j){ return BOD_ATLASU[j.id] >= 0 && mn.has(BOD_ATLASU[j.id]); }).map(function(j){ return j.n; });
      return {data: {pocet_clenskych_statu: EU_STATY.length, pocet_jazyku: body.length,
        staty: EU_STATY.slice().sort(function(a, b){ return (pocet[b] || 0) - (pocet[a] || 0); }).map(function(k){ return (PD.staty[T.lang][k] || k) + ": " + (pocet[k] || 0); }),
        jazyky_atlasu_s_kartou: atlas, uredni_jazyky_eu: EU_JAZYKY.length,
        zdroj: "Glottolog (countries of each language); a language counts once even if spoken in several member states",
        na_globu: "rozsvícené všechny jazyky členských států (" + body.length + ") / all " + body.length + " languages of the member states lit"},
        akce: {typ: "skupina", u: -1, body: body, eu: true}};
    }
    return {data: {pocet_uradnich_jazyku: EU_JAZYKY.length, pocet_clenskych_statu: EU_STATY.length,
      uredni_jazyky: EU_JAZYKY.map(function(x){ return PODLE_ID[x].n; }).sort(function(a, b){ return a.localeCompare(b, T.locale); }),
      clenske_staty: EU_STATY.map(function(k){ return PD.staty[T.lang][k] || k; }),
      zdroj: "Council Regulation No 1/1958 as amended (official languages of the EU)",
      na_globu: "panel s vlajkou EU a seznamem jazyků, zlaté hvězdy u 24 úředních jazyků / EU flag panel with the list, gold stars on the 24 official languages"},
      akce: {typ: "eu"}};
  }
  if (nazev === "info_o_jazyku") {
    const L = najdiJazykAI(vstup.jazyk);
    if (!L) return {data: {chyba: "Jazyk v atlasu nenalezen / language not found"}};
    return {data: Object.assign(popisJazykaAI(L), {na_globu: "otevřená karta jazyka, území vyznačené / language card open, area marked"}), akce: L.j ? {typ: "jazyk", j: L.j} : {typ: "bod", i: L.i}};
  }
  if (nazev === "srovnej_jazyky") {
    const a = najdiJazykAI(vstup.a), b = najdiJazykAI(vstup.b);
    if (!a || !b) return {data: {chyba: "Jazyk nenalezen / not found: " + (!a ? vstup.a : vstup.b)}};
    /* „moderní ivrit × biblická hebrejština“ vedlo na tutéž kartu a AI pak psala o srovnání na glóbu (uživatel 5. 10. 2026) */
    if ((a.j && b.j && a.j === b.j) || (!a.j && !b.j && a.i === b.i)) return {data: {chyba: "Oba názvy vedou na tentýž jazyk atlasu (" + (a.j ? a.j.n : jmenoBodu(a.i)) + "); jeho historické nebo moderní podoby atlas zvlášť nevede. / Both names lead to the same atlas language; the atlas has no separate data for its varieties or stages.", na_globu: "nic / nothing"}};
    const ra = retez(a.i), rb = retez(b.i);
    let spol = -1; for (let k = 0; k < Math.min(ra.length, rb.length) && ra[k] === rb[k]; k++) spol = ra[k];
    const pa = popisJazykaAI(a), pb = popisJazykaAI(b);
    return {data: {a: pa, b: pb, nejblizsi_spolecny_predek: spol >= 0 ? nazevVetve(spol, B[a.i][3]) : null,
      pribuznost: spol >= 0 ? "příbuzné / related" : "podle Glottologu nejsou příbuzné / not known to be related",
      spolecne_staty: pa.staty.filter(function(s){ return pb.staty.indexOf(s) >= 0; }), zdroj: "Glottolog, Unicode CLDR, atlas",
      na_globu: "srovnání: oba jazyky vyznačené, otevřené srovnávací okno / both languages marked, comparison open"},
      akce: {typ: "srovnani", a: a, b: b}};
  }
  if (nazev === "zebricek_statu") {
    const sk = najdiSkupinuAI(vstup.rodina), mnoz = sk ? new Set(sk.body) : null, pocet = {};
    for (let i = 0; i < POCET_B; i++) { if (skryty[i] || (mnoz && !mnoz.has(i))) continue;
      (radek(i)[3] || "").split(" ").forEach(function(k){ if (k) pocet[k] = (pocet[k] || 0) + 1; }); }
    let st = Object.keys(pocet).map(function(k){ return [k, pocet[k]]; }).filter(function(x){ return x[1] >= (vstup.min_jazyku || 0) && (!vstup.max_jazyku || x[1] <= vstup.max_jazyku); });
    st.sort(function(a, b){ return vstup.razeni === "nejmin" ? a[1] - b[1] : b[1] - a[1]; });
    const vypsane = st.slice(0, Math.max(1, Math.min(40, vstup.limit || 15))), kody = new Set(vypsane.map(function(x){ return x[0]; }));
    const fs = ZEME.filter(function(f){ return PD.mapaStatu && kody.has(PD.mapaStatu[f.properties.name]); });
    return {data: {pocet_statu: st.length, filtr_rodina: sk ? nazevSkupiny(sk.u) : null,
      staty: vypsane.map(function(x){ return (PD.staty[T.lang][x[0]] || x[0]) + ": " + x[1]; }),
      na_globu: fs.length ? "podbarveno " + fs.length + " vypsaných států (malé ostrovní státy na glóbu nemusí být vidět) / " + fs.length + " listed countries shaded" : "nic / nothing",
      zdroj: "Glottolog (countries of each language); a language counts in every country Glottolog lists for it"},
      akce: fs.length ? {typ: "staty", f: fs} : null};
  }
  if (nazev === "vyber_jazyky") {
    const VIT = {bezpecny: [0], ohrozeny: [1, 2, 3, 4], zranitelny: [1], jednoznacne_ohrozeny: [2], vazne_ohrozeny: [3], kriticky_ohrozeny: [4], vymrely: [5], probouzeny: [6]};
    let kod = null;
    if (vstup.stat) {
      const z = IX.zeme.find(function(x){ return x.jmena.some(function(n){ return bezDiakritiky(n) === bezDiakritiky(vstup.stat); }); }) || IX.zeme.find(function(x){ return x.jmena.some(function(n){ return shodaNazvu(dotazSlova(vstup.stat), n); }); });
      kod = z && PD.mapaStatu ? PD.mapaStatu[z.f.properties.name] : null;
      if (!kod) return {data: {chyba: "Stát nenalezen / country not found: " + vstup.stat}};
    }
    const sk = vstup.rodina ? najdiSkupinuAI(vstup.rodina) : null;
    if (vstup.rodina && !sk) return {data: {chyba: "Rodina nenalezena / family not found: " + vstup.rodina}};
    const mnoz = sk ? new Set(sk.body) : null, vit = VIT[vstup.vitalita] || null, vyber = [];
    for (let i = 0; i < POCET_B; i++) {
      if (skryty[i] || (mnoz && !mnoz.has(i))) continue;
      const r = radek(i), staty = (r[3] || "").split(" ").filter(Boolean);
      if (kod && staty.indexOf(kod) < 0) continue;
      if (vit && vit.indexOf(vitalitaBodu(i)) < 0) continue;
      const nar = PD.nareci[i] ? PD.nareci[i].split("|").length : 0, ml = Array.isArray(r[10]) ? r[10][0] : r[8] > 0 ? r[8] : 0;
      vyber.push({i: i, nar: nar, ml: ml, st: staty.length});
    }
    const kl = {nareci: "nar", mluvci: "ml", staty: "st"}[vstup.razeni];
    if (kl) vyber.sort(function(a, b){ return b[kl] - a[kl]; }); else vyber.sort(function(a, b){ return jmenoBodu(a.i).localeCompare(jmenoBodu(b.i), T.lang); });
    /* na glóbu jen vypsané jazyky, když je výběr velký: „nejvíc nářečí“ jinak rozsvítilo všech 7 742 (uživatel 2. 10. 2026) */
    const vypsano = vyber.slice(0, Math.max(1, Math.min(40, vstup.limit || 15))), naGlobu = vyber.length <= 400 ? vyber : vypsano;
    return {data: {pocet_jazyku: vyber.length, filtr: {stat: kod ? PD.staty[T.lang][kod] : null, rodina: sk ? nazevSkupiny(sk.u) : null, vitalita: vstup.vitalita},
      jazyky: vypsano.map(function(x){
        const o = {jazyk: jmenoBodu(x.i)}; if (vstup.razeni === "nareci") o.nareci = x.nar; if (vstup.razeni === "mluvci") o.mluvci = x.ml || null; if (vstup.razeni === "staty") o.staty = x.st;
        const v = vitalitaBodu(x.i); if (v >= 0) o.vitalita = nazevStupne(v); return o; }),
      zdroj: "Glottolog (jazyky, nářečí, státy, vitalita), Wikidata a Unicode CLDR (mluvčí; ne u všech jazyků)",
      na_globu: !vyber.length ? "nic / nothing" : naGlobu === vyber ? "rozsvícené všechny vybrané jazyky (" + vyber.length + ") / all " + vyber.length + " selected languages lit"
        : "rozsvícené jen vypsané jazyky (" + vypsano.length + ") / only the " + vypsano.length + " listed languages lit"},
      akce: vyber.length ? {typ: "skupina", u: -1, body: naGlobu.map(function(x){ return x.i; })} : null};
  }
  return {data: {chyba: "neznámý nástroj"}};
}
/* úseky vlastních textů atlasu pro AI: stránky Jazyků starověku a Příběhů, putování jazyků (5. 10. 2026) */
let TEXTY_AI = null;
function textyAtlasu(){
  if (TEXTY_AI && TEXTY_AI.lang === T.lang) return TEXTY_AI.useky;
  const useky = [], ciste = function(x){ return String(x).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); };
  const sber = function(o, nazev, sekce){
    if (typeof o === "string") { const c = ciste(o); if (c.length >= 60) useky.push({nazev: nazev, sekce: sekce, text: c}); return; }
    if (Array.isArray(o)) { o.forEach(function(y){ sber(y, nazev, sekce); }); return; }
    if (o && typeof o === "object") Object.keys(o).forEach(function(k){ if (!/^(typ|id|fotka|foto|klic|obrazek|font|barva|url)$/.test(k)) sber(o[k], nazev, sekce); });
  };
  (STAROVEK_DATA.civilizace || []).forEach(function(c){
    const x = c[T.lang] || c.en; if (!x || !proCtenare(c)) return;
    sber([x.perex, x.oddily.filter(function(o){ return !o.vynechat; })], x.nazev, c.sekce === "pribehy" ? T.medPribehy : T.medStarovek || "Jazyky starověku");
  });
  PUTOVANI.forEach(function(p){
    const nz = p.nazev && (p.nazev[T.lang] || p.nazev.en);
    if (p.uvod) sber(p.uvod[T.lang] || p.uvod.en, nz, "Putování jazyků");
    (p.etapy || []).forEach(function(e){ const t = e.text && (e.text[T.lang] || e.text.en); if (t) sber((e.nazev && (e.nazev[T.lang] || e.nazev.en) || "") + " (" + (e.doba && (e.doba[T.lang] || e.doba.en) || "") + "): " + t, nz, "Putování jazyků"); });
  });
  TEXTY_AI = {lang: T.lang, useky: useky};
  return useky;
}
function najdiSkupinuAI(nazev){
  if (!nazev) return null;
  const IX = pripravDotazy(), presne = bezDiakritiky(nazev).trim(), sl = dotazSlova(nazev);
  let x = IX.uzly.filter(function(y){ return y.jmena.some(function(n){ return bezDiakritiky(n) === presne; }); });
  if (!x.length) x = IX.uzly.filter(function(y){ return y.jmena.some(function(n){ return shodaNazvu(sl, n); }); });
  return x.sort(function(a, b){ return b.body.length - a.body.length; })[0] || null;
}
function provedAkciAI(a){
  if (!a) return;
  if (a.typ === "zeme") ukazZemi(a.f);
  else if (a.typ === "skupina") ukazSkupinu(a.u, a.body, a.eu);
  else if (a.typ === "staty") ukazStaty(a.f);
  else if (a.typ === "eu") spustEU();
  else if (a.typ === "jazyk") vyber(a.j.id);
  else if (a.typ === "bod") vyberBod(a.i);
  else if (a.typ === "srovnani") { if (a.a.j) vyber(a.a.j.id); else vyberBod(a.a.i); cekaNaDruhy = jazykZVyberu(); dokonciSrovnani(a.b); }
}
/* jedna otázka = smyčka přes /api/zeptej, nejvýš 4 kola nástrojů; vrací {text, akce, model, spotreba} */
async function zeptejSeAI(otazka, model, prubeh){
  const zpravy = [{role: "user", content: otazka}];
  let akce = null, spotreba = {vstup: 0, cache: 0, vystup: 0}, posl = null;
  for (let kolo = 0; kolo < 5; kolo++) {
    let r, d;
    if (prubeh) prubeh(kolo ? "odpoved" : "cte");   // stav pro kartu: čte otázku → hledá v datech → skládá odpověď
    for (let pokus = 0; pokus < 3; pokus++) {      // limit API (429 od Anthropicu) bývá krátký: chvíli počkat a zkusit znovu
      r = await fetch("/api/zeptej", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({zpravy: zpravy, model: model})});
      d = await r.json().catch(function(){ return {chyba: "json"}; });
      if (d.chyba !== "limit-api") break;
      await new Promise(function(ok){ setTimeout(ok, 4000 * (pokus + 1)); });
    }
    if (!r.ok || d.chyba) throw new Error(d.chyba || ("http " + r.status));
    posl = d; ["vstup", "cache", "vystup"].forEach(function(k){ spotreba[k] += d.spotreba[k] || 0; });
    zpravy.push({role: "assistant", content: d.obsah});             // beze změny, i s bloky přemýšlení
    if (d.stop === "pause_turn" && kolo < 4) { if (prubeh) prubeh("web"); continue; }   // hledání na webu běží dál na serveru Anthropicu
    const pouziti = d.obsah.filter(function(b){ return b.type === "tool_use"; });
    if (d.obsah.some(function(b){ return b.type === "server_tool_use"; }) && prubeh) prubeh("web");
    if (d.stop !== "tool_use" || !pouziti.length) break;
    if (kolo === 4) break;
    if (prubeh) prubeh("data");
    zpravy.push({role: "user", content: pouziti.map(function(b){
      const v = naradiAI(b.name, b.input || {});
      if (v.akce) akce = v.akce;
      return {type: "tool_result", tool_use_id: b.id, content: JSON.stringify(v.data).slice(0, 7900)};
    })});
  }
  /* s hledáním na webu je odpověď rozsekaná do bloků podle citací – lepí se bez zalomení */
  const bloky = posl.obsah.filter(function(b){ return b.type === "text"; });
  const text = bloky.map(function(b){ return b.text; }).join("").trim(), zdroje = [], videno = {};
  bloky.forEach(function(b){ (b.citations || []).forEach(function(c){ if (c.url && /^https?:/.test(c.url) && !videno[c.url]) { videno[c.url] = 1; zdroje.push({url: c.url, nazev: c.title || c.url}); } }); });
  return {text: posl.stop === "refusal" ? T.dotaz.aiOdmitnuto : (text || T.dotaz.aiNic), zdroje: zdroje.slice(0, 6), akce: akce, model: posl.model, spotreba: spotreba, zpravy: zpravy};
}
function kartaAI(otazka){
  const U = T.dotaz, el = prvek("div", "dotaz-odpoved dotaz-ai");
  el.appendChild(prvek("span", "do-stitek", "✦ " + U.aiStitek));
  el.appendChild(prvek("span", "do-popis", U.aiNabidka));
  const b = prvek("button", "do-akce", U.aiZeptat); b.type = "button";
  b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
  /* čekání na AI musí být vidět (uživatel 3. 10. 2026: „když přemýšlí AI, věci neznalý ani nepozná“): karta se rozsvítí, točí se
     hvězdička, text říká, co AI právě dělá, běží sekundy a pod tím probleskují řádky budoucí odpovědi */
  const zeptej = function(){
    if (el.classList.contains("ceka")) return;
    b.hidden = true;
    Array.prototype.forEach.call(el.querySelectorAll(".do-popis, .do-zdroj"), function(x){ x.remove(); });
    const ceka = prvek("div", "do-ceka"), hl = prvek("div", "do-ceka-hl"), stav = prvek("span", "do-ceka-stav", U.aiKrokCte), cas = prvek("span", "do-ceka-cas", "");
    hl.appendChild(prvek("span", "do-ceka-hvezda", "✦")); hl.appendChild(stav);
    const tecky = prvek("span", "do-ceka-tecky"); tecky.setAttribute("aria-hidden", "true"); tecky.innerHTML = "<i></i><i></i><i></i>"; hl.appendChild(tecky);
    ceka.appendChild(hl);
    ceka.appendChild(prvek("q", "do-ceka-otazka", otazka));
    const kostra = prvek("div", "do-ceka-kostra"); kostra.setAttribute("aria-hidden", "true"); kostra.innerHTML = "<i></i><i></i><i></i>"; ceka.appendChild(kostra);
    ceka.appendChild(cas);
    el.appendChild(ceka); el.classList.add("ceka"); el.setAttribute("aria-busy", "true");
    stav.setAttribute("role", "status"); stav.setAttribute("aria-live", "polite");
    const t0 = Date.now(), hodiny = setInterval(function(){ cas.textContent = (U.aiCas || "{s} s").replace("{s}", Math.round((Date.now() - t0) / 1000)); }, 1000);
    const konec = function(){ clearInterval(hodiny); el.classList.remove("ceka"); el.removeAttribute("aria-busy"); ceka.remove(); };
    zeptejSeAI(otazka, undefined, function(f){ stav.textContent = {cte: U.aiKrokCte, data: U.aiKrokData, web: U.aiKrokWeb, odpoved: U.aiKrokOdpoved}[f] || U.aiPremyslim; }).then(function(v){
      konec();
      el.textContent = "";
      el.appendChild(prvek("span", "do-stitek", "✦ " + U.aiStitek));
      vykresliOdpovedAI(el, v.text);
      if (v.zdroje.length) {                     // zdroje z hledání na webu (5. 10. 2026)
        const z = prvek("div", "do-ai-web"); z.appendChild(prvek("b", null, U.aiZdrojeWeb));
        const ul = prvek("ul");
        v.zdroje.forEach(function(q){ const li = prvek("li"), a = prvek("a", null, q.nazev); a.href = q.url; a.target = "_blank"; a.rel = "noopener noreferrer"; li.appendChild(a); ul.appendChild(li); });
        z.appendChild(ul); el.appendChild(z);
      }
      el.appendChild(prvek("small", "do-zdroj", v.zdroje.length ? U.aiPoznWeb : U.aiPozn));
      provedAkciAI(v.akce);
    }, function(e){
      konec(); b.hidden = false;
      el.appendChild(prvek("small", "do-zdroj", /bez-klice|klic/.test(e.message) ? U.aiVypnuto : /limit/.test(e.message) ? U.aiLimit : U.aiChyba));
    });
  };
  b.addEventListener("click", zeptej);
  el.appendChild(b);
  el.zeptej = zeptej;
  return el;
}
/* #ai-test: porovnání modelů na zkušební sadě – otázky po jedné, tři modely vedle sebe, odpověď, nástroje, tokeny, čas */
const AI_SADA = ["jakými jazyky se mluví v Brazílii?", "najdi všechny ugrofinské jazyky", "co má společného němčina s italštinou?",
  "proč je maďarština tak jiná než okolní jazyky?", "kolik jazyků se mluví v Papui-Nové Guineji?", "které jazyky jsou příbuzné s baskičtinou?",
  "jakým písmem se píše srbština?", "je rumunština slovanský jazyk?", "kde všude se mluví portugalsky?", "jak blízko má čeština k polštině?",
  "jaké jazyky patří mezi bantuské?", "je ohrožená velština?", "Which languages are spoken in Switzerland?", "What do Finnish and Estonian have in common?",
  "kolik lidí mluví svahilsky?", "jaký je nejlepší recept na guláš?"];
async function spustAITest(){
  const okno2 = document.createElement("dialog"); okno2.className = "ai-test";
  okno2.innerHTML = '<h2>Porovnání modelů AI</h2><p>Každá otázka jde postupně třem modelům přes /api/zeptej (nástroje běží nad daty atlasu). Glóbus se při tom nemění.</p><table><thead><tr><th>Otázka</th><th>Opus 5.5</th><th>Sonnet 5.5</th><th>Haiku 4.5</th></tr></thead><tbody></tbody></table><button type="button">Zavřít</button>';
  document.body.appendChild(okno2); okno2.showModal();
  okno2.querySelector("button").addEventListener("click", function(){ okno2.close(); okno2.remove(); });
  const tb = okno2.querySelector("tbody"), cena = {opus: [4, 20], sonnet: [2, 10], haiku: [1, 5]};
  for (const q of AI_SADA) {
    const tr = document.createElement("tr"); tr.appendChild(prvek("th", null, q)); tb.appendChild(tr);
    for (const m of ["opus", "sonnet", "haiku"]) {
      const td = prvek("td", null, "…"); tr.appendChild(td);
      const t0 = performance.now();
      try {
        const v = await zeptejSeAI(q, m), s = v.spotreba, usd = ((s.vstup + s.cache * 0.1) * cena[m][0] + s.vystup * cena[m][1]) / 1e6;
        const nastroje = v.zpravy.filter(function(z){ return z.role === "assistant"; }).flatMap(function(z){ return z.content.filter(function(b){ return b.type === "tool_use"; }).map(function(b){ return b.name + "(" + Object.values(b.input || {}).join(", ") + ")"; }); });
        td.textContent = "";
        td.appendChild(prvek("p", null, v.text));
        td.appendChild(prvek("small", null, (nastroje.join("; ") || "bez nástroje") + " · " + ((performance.now() - t0) / 1000).toFixed(1) + " s · " + (usd * 24).toFixed(2) + " Kč"));
      } catch (e) { td.textContent = "chyba: " + e.message; }
    }
  }
}
/* odpověď AI: jen bezpečné minimum Markdownu – odrážky (- nebo *) jako seznam a **tučně**; nic se nevkládá jako HTML */
function vykresliOdpovedAI(el, text){
  const tucne = function(kam, t){
    t.split(/(\*\*[^*\n]+\*\*)/).forEach(function(c){
      if (/^\*\*[^*\n]+\*\*$/.test(c)) kam.appendChild(prvek("b", null, c.slice(2, -2))); else if (c) kam.appendChild(document.createTextNode(c.replace(/\*\*/g, "")));
    });
  };
  let ul = null;
  text.split(/\n+/).forEach(function(r){
    const m = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(r);
    if (m) { if (!ul) { ul = prvek("ul", "do-ai-seznam"); el.appendChild(ul); } const li = prvek("li"); tucne(li, m[1]); ul.appendChild(li); return; }
    ul = null;
    const t = r.replace(/^\s*#+\s*/, ""); if (!t.trim()) return;
    const p = prvek("p", "do-ai-text"); tucne(p, t); el.appendChild(p);
  });
}
function postavPolici(filtr){
  /* s AI se pravidly řeší jen dotaz, kterému rozumí celému (celyDotaz); jinak jde AI – pravidla z vět vytrhávala nesmysly
     („budu se stěhovat do Bernu… jaký jazyk tam“ → větev Taa, „Je rumunština slovanský jazyk?“ → větev Slovanská) */
  let dotaz = rozumejDotazu(filtr);
  if (aiZap && dotaz && !celyDotaz(filtr, dotaz)) dotaz = null;
  const mnozina = bodyDotazu(dotaz);
  dotazAkce = dotaz;
  const hledane = mnozina ? "" : bezDiakritiky(filtr || "").trim();
  $("hledej-x").hidden = !$("hledej").value;
  if ($("hledej-tip")) $("hledej-tip").hidden = !!$("hledej").value;
  seznam.textContent = "";
  /* Jazyk dne (a karta Evropského dne jazyků) stojí úplně nahoře nad hledáním (uživatel 25. 11. 2026); roluje se s policí pryč,
     hledání zůstává přichycené. Při hledání a dotazech místo zmizí. */
  const jdMisto = $("jd-misto"); jdMisto.textContent = "";
  const evropskyDen = !hledane && !mnozina && denJazyku();
  if (evropskyDen) jdMisto.appendChild(kartaDneJazyku());
  let kartaAIzde = null;
  if (dotaz) {
    seznam.appendChild(kartaDotazu(dotaz));
    /* chytré hledání pochopilo jen část („ohrožené jazyky v Mexiku“ → jazyky Mexika): AI nabídnout i tak, Enter dál provede jeho akci */
    if (aiZap && SLOZITA_OTAZKA.test(bezDiakritiky(filtr || ""))) { kartaAIzde = kartaAI(filtr.trim()); seznam.appendChild(kartaAIzde); }
  } else if (aiZap && dotazSlova(filtr || "").length >= 3) { kartaAIzde = kartaAI(filtr.trim()); seznam.appendChild(kartaAIzde); dotazAkce = {typ: "ai", karta: kartaAIzde}; }
  if (!hledane && !evropskyDen && !dotaz) {            /* jazyk dne nahoře (na Evropský den jazyků místo něj evropské jazyky) */
    const dd = jazykDne(), d = dd && dd.j;
    if (d) {
      const tl = prvek("button", "jazyk-dne");
      tl.type = "button";
      const st = prvek("span", "jd-stitek");
      st.innerHTML = '<svg aria-hidden="true"><use href="#i-hvezda"/></svg>';
      st.appendChild(document.createTextNode(T.jazykDne + " · " + new Intl.DateTimeFormat(T.locale, {day: "numeric", month: "long"}).format(new Date())));
      tl.appendChild(st);
      const pz = prvek("span", "jd-pozdrav", d.pis); if (d.kod) pz.lang = d.kod; tl.appendChild(pz);
      tl.appendChild(prvek("span", "jd-nazev", d.prep ? d.n + " · " + d.prep : d.n));
      if (dd.duvod) { const pr = prvek("span", "jd-proc"); pr.appendChild(prvek("b", null, T.jazykDneProc + " ")); pr.appendChild(document.createTextNode(dd.duvod)); tl.appendChild(pr); }
      if (d.fakt) tl.appendChild(prvek("span", "jd-fakt", d.fakt));
      const cta = prvek("span", "jd-akce", T.jazykDneUkaz);
      cta.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
      tl.appendChild(cta);
      if (KRAJINY[d.id] && typeof AKVARELY !== "undefined") { const m = prvek("span", "jd-malba"); vlozMalbu(m, d.id); tl.insertBefore(m, tl.firstChild); tl.classList.add("s-malbou"); }
      tl.addEventListener("click", function(){ if (d.bod >= 0) vyberBod(d.bod); else vyber(d.id); });
      jdMisto.appendChild(tl);
    }
  }
  ["starovek", "pribehy"].forEach(function(sk){ const ks = hledane ? kartaStarovek(hledane, sk) : null; if (ks) seznam.appendChild(ks); });   /* jazyky starověku jen při hledání; jinak ikona chrámu v záhlaví */
  /* celý rejstřík: jazyky z atlasu jako dlaždice s pozdravem, ostatní tečky menší; kreslí se po dávkách */
  const polozky = [];
  JAZYKY.forEach(function(j){
    if (atlasSkryty(j) || (hledane && j.hledat.indexOf(hledane) === -1 && !(BOD_ATLASU[j.id] >= 0 && bHledat[BOD_ATLASU[j.id]].indexOf(hledane) !== -1))) return;
    if (mnozina && !mnozina.atlas.has(j.id) && !(BOD_ATLASU[j.id] >= 0 && mnozina.body.has(BOD_ATLASU[j.id]))) return;
    polozky.push({j: j, jm: j.n, rod: RODINA_ATLASU[j.id], mm: OBLAST_ATLASU[j.id]});
  });
  for (let i = 0; i < POCET_B; i++) {
    if (skryty[i] || (B[i][5] && PODLE_ID[B[i][5]]) || (hledane && bHledat[i].indexOf(hledane) === -1) || (mnozina && !mnozina.body.has(i))) continue;
    polozky.push({i: i, jm: jmenoBodu(i), rod: B[i][3], mm: B[i][4]});
  }
  const razic = new Intl.Collator(T.locale);
  /* hledání: napřed jazyk, jehož název je hledané slovo, pak názvy, které jím začínají nebo ho obsahují jako slovo, pak ostatní názvy
     a nakonec shody jen přes rodinu, stát nebo nářečí (audit 2. 1. 2027: „German“ byl až sedmý za afrikánštinou a bavorštinou) */
  if (hledane) polozky.forEach(function(p){
    const jm = p.j ? [p.j.t.cs.n, p.j.t.en.n].concat(DALSI_JAZYKY.map(function(l){ return p.j.t[l].n; }), DOTAZ_ALIASY_JAZYKU[p.j.id] || []) : [p.jm, B[p.i][0]];
    let sk = 3;
    jm.forEach(function(n){
      n = bezDiakritiky(n || "").trim(); if (!n) return;
      const cast = n.replace(/\s*\(.*$/, "");                     // „Čínština (mandarínská)“ → čínština
      const x = n === hledane || cast === hledane ? 0 : n.indexOf(hledane) === 0 || n.split(/[\s()\-–,]+/).indexOf(hledane) >= 0 ? 1 : n.indexOf(hledane) >= 0 ? 2 : 3;
      if (x < sk) sk = x;
    });
    p.sk = sk;
  });
  polozky.sort(function(a, b){ return (a.sk || 0) - (b.sk || 0) || razic.compare(a.jm, b.jm); });
  const presne = hledane ? polozky.filter(function(p){ return p.sk === 0; }).sort(function(a, b){ return (a.j ? 0 : 1) - (b.j ? 0 : 1); })[0] : null;
  if (presne && !dotazAkce) dotazAkce = {typ: "presne", p: presne};       // Enter otevře jazyk, jehož název se hledá
  const podle = new Map();
  polozky.forEach(function(p){
    const k = razeni === "abeceda" ? pismeno(p.jm) : razeni === "svetadil" ? p.mm : p.rod;
    if (!podle.has(k)) podle.set(k, {klic: k, s: [], bez: []});
    const g = podle.get(k);
    if (hledane && (g.sk == null || p.sk < g.sk)) g.sk = p.sk;
    (p.j ? g.s : g.bez).push(p);
    if (p.j && !g.barva) g.barva = "var(--r-" + p.j.sk + ")";
  });
  let skupiny = Array.from(podle.values());
  if (razeni === "abeceda") {
    skupiny.sort(function(a, b){ return (hledane ? (a.sk || 0) - (b.sk || 0) : 0) || (a.klic === "#") - (b.klic === "#"); });
    skupiny.forEach(function(g){ g.nazev = g.klic; g.barva = null; });
  } else {
    const izolat = REJSTRIK.r.en.findIndex(function(r){ return /^isolate/.test(r); }),
          znakove = REJSTRIK.r.en.indexOf("sign language");
    const nakonec = function(g){ return g.klic == null || g.klic < 0 || (razeni === "rodiny" && g.klic === izolat) ? 1 : 0; };
    skupiny.forEach(function(g){ g.konec = nakonec(g) || (razeni === "rodiny" && g.klic === znakove); });
    /* napřed rodina a světadíl jazyka, ve kterém čtenář stránku čte (čeština i angličtina: indoevropská, Eurasie) */
    const domov = PODLE_ID[T.lang] ? (razeni === "svetadil" ? OBLAST_ATLASU[T.lang] : RODINA_ATLASU[T.lang]) : null;
    const doma = function(g){ return g.klic === domov ? 0 : 1; };
    skupiny.sort(function(a, b){ return (hledane ? (a.sk || 0) - (b.sk || 0) : 0) || nakonec(a) - nakonec(b) || doma(a) - doma(b) || (b.s.length + b.bez.length) - (a.s.length + a.bez.length); });
    skupiny.forEach(function(g){
      if (razeni === "svetadil") { g.nazev = (g.klic >= 0 && REJSTRIK.mm[g.klic]) || T.svetadilOstatni; g.barva = null; }
      else g.nazev = g.klic === izolat ? T.izolovane : g.klic === znakove ? T.znakoveSkupina : g.klic >= 0 ? velke(REJSTRIK.rr[g.klic]) : T.nezarazene;
    });
  }
  let vymNalez = 0;
  if (hledane.length >= 3) {                 /* vymyšlené jazyky jen při hledání, zvlášť a jinak vypadají */
    const nalez = VYMYSLENE.jazyky.filter(function(v){
      return bezDiakritiky([v.cs.nazev, v.en.nazev, v.domaci || "", v.pozdrav, v.autor, v.cs.hledat, v.en.hledat, v.cs.dilo, v.en.dilo]
        .concat(DALSI_JAZYKY.map(function(l){ return v[l] ? [v[l].nazev, v[l].hledat || "", v[l].dilo || ""].join(" ") : ""; })).join(" ")).indexOf(hledane) !== -1;   // i italsky a německy („Elben“)
    });
    vymNalez = nalez.length;
    if (nalez.length) {
      const sekce = document.createElement("section"); sekce.className = "rodina z-jinych";
      sekce.appendChild(nadpis(T.zJinychSvetu, null));
      const m = document.createElement("div"); m.className = "mrizka";
      nalez.forEach(function(v){
        const tl = prvek("button", "jaz s-pozdravem vymysleny"); tl.type = "button";
        tl.appendChild(prvek("span", "pz", v.pozdrav));
        tl.appendChild(prvek("span", "nm", v[T.lang].nazev + " · " + v[T.lang].dilo));
        tl.addEventListener("click", function(){ otevriBranu(); ukazVymysleny(v.id); });
        m.appendChild(tl);
      });
      sekce.appendChild(m); seznam.appendChild(sekce);
    }
  }
  /* bez hledání je police rejstřík: skupiny jsou sbalené řádky, jazyky se ukážou až po rozbalení (uživatel 25. 11. 2026:
     nekonečný proud 8 000 dlaždic „je nepoužitelný“); výsledky hledání a dotazů se dál vypisují rovnou */
  if (!hledane && !mnozina && nejvetsi) { fronta = []; seznam.appendChild(zarazka); zarazka.hidden = true; poradiPolice(polozky); hlidej(); }   // filtr Největší jazyky: jeden seznam od největšího
  else if (!hledane && !mnozina) { fronta = []; seznam.appendChild(zarazka); zarazka.hidden = true; rejstrikPolice(skupiny); hlidej(); }
  else { fronta = skupiny; seznam.appendChild(zarazka); pridavej(true); hlidej(); }

  if (!polozky.length && !vymNalez && !kartaAIzde) {          // pod nabídkou AI hláška „nic nenalezeno“ jen mátla
    const p = document.createElement("p"); p.className = "prazdno"; p.textContent = T.nicNenalezeno; seznam.insertBefore(p, zarazka);
  }
  const sPozdravem = polozky.filter(function(p){ return p.j; }).length;
  $("pocet").textContent = !polozky.length && kartaAIzde ? "" : t(hledane ? "nalezeno" : "vychoziPocet",   // „Našlo se: 0 jazyků“ vedle odpovědi AI mátlo
    {a: cislo(polozky.length) + " " + tvar(polozky.length, T.jazyk), b: cislo(sPozdravem)});
  if (window.obnovCipy) window.obnovCipy();
}
/* filtr Největší jazyky (uživatel 29. 12. 2026: „funguje, ale kde je jejich seznam?“ – sbalené řádky rodin výběr schovávaly):
   jeden seznam seřazený od největšího, s pořadím a odhadem mluvčích; řazení podle rodin / abecedy / světadílů se tu neuplatní */
function poradiPolice(polozky){
  const pocet = function(p){ return p.j ? (p.j.mlu || 0) * 1e6 : mluvcichBodu(p.i); };
  const r = polozky.map(function(p){ return {p: p, n: pocet(p)}; }).sort(function(a, b){ return b.n - a.n; });
  const sekce = prvek("section", "rodina"), m = prvek("div", "mrizka drobne poradi");
  sekce.appendChild(nadpis(t("ovlNejvetsi", {n: nejvetsi}), null));
  r.forEach(function(x, k){
    const p = x.p, rod = p.rod >= 0 ? velke(REJSTRIK.rr[p.rod]) : "";
    const tl = tlacitko((k + 1) + ". " + p.jm, (x.n > 0 ? "≈ " + lidi(Math.round(x.n)) : "") + (rod ? " · " + rod : ""), p.j ? "var(--r-" + p.j.sk + ")" : null, "tecka-jaz");
    if (p.j) { tl.dataset.id = p.j.id; tl.addEventListener("click", function(){ vyber(p.j.id); }); }
    else tl.addEventListener("click", function(){ vyberBod(p.i); });
    m.appendChild(tl);
  });
  sekce.appendChild(m); seznam.insertBefore(sekce, zarazka);
  pripravKlavesnici();
}
/* rejstřík police: řádek skupiny (název, počet) → po rozbalení jazyky s pozdravem a tlačítko „Další jazyky (n)“,
   které přidává ostatní jazyky skupiny po 120. Rodiny pod 25 jazyků jsou pohromadě pod „Menší rodiny“.
   Co je rozbalené, se pamatuje do příštího překreslení (podle řazení). */
const SK_OTEVRENE = {}, SK_DAVKA = 120, SK_MALA = 25;
function rejstrikPolice(skupiny){
  const otevrene = SK_OTEVRENE[razeni] || (SK_OTEVRENE[razeni] = new Set());
  const radek = function(g, kam){
    const sekce = prvek("section", "rodina sk"), h = document.createElement("h2"), b = prvek("button", "sk-hlava"), telo = prvek("div", "sk-telo");
    b.type = "button"; b.setAttribute("aria-expanded", "false"); telo.hidden = true;
    if (razeni === "rodiny") { const tc = prvek("span", "sk-tecka"); tc.style.background = g.barva || "var(--linka2)"; b.appendChild(tc); }   // bez jazyka atlasu šedá tečka, ať názvy lícují
    b.appendChild(prvek("span", "sk-nazev", g.nazev));
    b.appendChild(prvek("span", "sk-pocet", cislo(g.pocet != null ? g.pocet : g.s.length + g.bez.length)));
    b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
    h.appendChild(b); sekce.appendChild(h); sekce.appendChild(telo);
    let postaveno = false;
    const prepni = function(ano){
      b.setAttribute("aria-expanded", ano ? "true" : "false"); telo.hidden = !ano;
      if (ano) otevrene.add(g.klic); else otevrene.delete(g.klic);
      if (ano && !postaveno) { postaveno = true; if (g.deti) g.deti.forEach(function(d){ radek(d, telo); }); else naplnSkupinu(g, telo); }
      pripravKlavesnici();
    };
    b.addEventListener("click", function(){ prepni(telo.hidden); });
    kam.appendChild(sekce);
    if (otevrene.has(g.klic)) prepni(true);
  };
  let hlavni = skupiny, male = [];
  if (razeni === "rodiny") {
    male = skupiny.filter(function(g){ return !g.konec && g.s.length + g.bez.length < SK_MALA; });
    if (male.length < 2) male = [];
    hlavni = skupiny.filter(function(g){ return male.indexOf(g) < 0; });
  }
  const obal = prvek("div", "sk-rejstrik");
  hlavni.filter(function(g){ return !g.konec; }).forEach(function(g){ radek(g, obal); });
  if (male.length) radek({klic: "mensi", nazev: T.prehled.mensi, pocet: male.reduce(function(a, g){ return a + g.s.length + g.bez.length; }, 0), deti: male}, obal);
  hlavni.filter(function(g){ return g.konec; }).forEach(function(g){ radek(g, obal); });
  seznam.insertBefore(obal, zarazka);
  pripravKlavesnici();
}
function naplnSkupinu(g, telo){
  if (g.s.length) {
    const m = prvek("div", "mrizka");
    g.s.forEach(function(p){ m.appendChild(dlazdice(p.j)); });
    telo.appendChild(m);
  }
  if (!g.bez.length) return;
  const m2 = prvek("div", "mrizka drobne"), vic = prvek("button", "sk-vic pilulka-ink"); vic.type = "button";
  let od = 0;
  const pridej = function(n){
    const do_ = Math.min(g.bez.length, od + n);
    for (; od < do_; od++) {
      const i = g.bez[od].i;
      const tl = tlacitko(g.bez[od].jm, razeni === "abeceda" ? velke(REJSTRIK.rr[B[i][3]]) : kdeBod(i), null, "tecka-jaz");
      tl.addEventListener("click", function(){ vyberBod(i); });
      m2.appendChild(tl);
    }
    if (od >= g.bez.length) vic.remove(); else vic.textContent = t("dalsiJazyky", {a: cislo(g.bez.length - od)});
    pripravKlavesnici();
  };
  telo.appendChild(m2); telo.appendChild(vic);
  vic.addEventListener("click", function(){ const prvni = m2.children.length; pridej(SK_DAVKA); if (m2.children[prvni]) zamerDlazdici(m2.children[prvni]); });
  pridej(g.s.length ? 0 : Math.min(40, SK_DAVKA));       // skupina bez jazyků s pozdravem ukáže rovnou prvních čtyřicet
}
/* dávkové kreslení police: dalších ~240 dlaždic, když se k jejímu konci doroluje */
const zarazka = document.createElement("div"); zarazka.className = "zarazka";
let fronta = [], hlidac = null;
const DAVKA = 240;
function pridavej(prvni){
  let n = 0;
  while (fronta.length && n < (prvni ? DAVKA / 2 : DAVKA)) {
    const g = fronta[0];
    if (!g.sekce) {
      g.sekce = document.createElement("section"); g.sekce.className = "rodina";
      g.sekce.appendChild(nadpis(g.nazev + zavorka(cislo(g.s.length + g.bez.length)), g.barva));
      if (g.s.length) {
        if (g.bez.length) g.sekce.appendChild(prvek("p", "dalsi s-kartou", t("seznamSKartou", {a: cislo(g.s.length)})));   // proč jsou některé dlaždice bohatší
        const m = document.createElement("div"); m.className = "mrizka";
        g.s.forEach(function(p){ m.appendChild(dlazdice(p.j)); });
        g.sekce.appendChild(m); n += g.s.length;
      }
      if (g.s.length && g.bez.length) g.sekce.appendChild(prvek("p", "dalsi", t("seznamZaznamy", {a: cislo(g.bez.length)})));
      g.m = document.createElement("div"); g.m.className = "mrizka drobne";
      g.sekce.appendChild(g.m); g.od = 0;
      seznam.insertBefore(g.sekce, zarazka);
    }
    const do_ = Math.min(g.bez.length, g.od + DAVKA - n);
    for (; g.od < do_; g.od++, n++) {
      const i = g.bez[g.od].i;
      const tl = tlacitko(g.bez[g.od].jm, razeni === "abeceda" ? velke(REJSTRIK.rr[B[i][3]]) : kdeBod(i), null, "tecka-jaz");
      tl.addEventListener("click", function(){ vyberBod(i); });
      g.m.appendChild(tl);
    }
    if (g.od >= g.bez.length) fronta.shift();
  }
  zarazka.hidden = !fronta.length;
  pripravKlavesnici();
}
/* ---------- seznam z klávesnice ----------
   Dlaždic je až 8 000, proto se tabulátorem do seznamu vstoupí jen jednou (na jednu dlaždici, tabindex 0)
   a mezi dlaždicemi se chodí šipkami: vlevo/vpravo o jednu, nahoru/dolů o řádek (nejbližší dlaždice pod/nad),
   Home/End na začátek a konec, PageUp/PageDown o deset řádků. Další Tab seznam opustí. */
const DLAZDICE = "#seznam .mrizka > button, #seznam button.jazyk-dne, #seznam .dj-jazyky > button, #seznam .sk-hlava, #seznam .sk-vic";
let aktivniDlazdice = null;
function pripravKlavesnici(){
  const vse = seznam.querySelectorAll(DLAZDICE);
  if (!aktivniDlazdice || !seznam.contains(aktivniDlazdice)) aktivniDlazdice = vse[0] || null;
  for (let k = 0; k < vse.length; k++) if (!vse[k].hasAttribute("tabindex")) vse[k].tabIndex = vse[k] === aktivniDlazdice ? 0 : -1;
  if (aktivniDlazdice) aktivniDlazdice.tabIndex = 0;
}
function zamerDlazdici(el){
  if (!el) return;
  if (aktivniDlazdice && aktivniDlazdice !== el) aktivniDlazdice.tabIndex = -1;
  aktivniDlazdice = el; el.tabIndex = 0; el.focus();
  el.scrollIntoView({block: "nearest"});
}
/* dlaždice o řádek níž (smer 1) nebo výš (-1): první jiný řádek ve směru, v něm vodorovně nejbližší */
function dlazdiceVRadku(vse, i, smer){
  const r0 = vse[i].getBoundingClientRect(), x0 = r0.left + r0.width / 2;
  let radek = null, nej = null, nejD = Infinity;
  for (let k = i + smer; k >= 0 && k < vse.length; k += smer) {
    const r = vse[k].getBoundingClientRect();
    if (radek === null) { if (smer > 0 ? r.top > r0.top + 2 : r.top < r0.top - 2) radek = r.top; else continue; }
    if (Math.abs(r.top - radek) > 2) break;
    const d = Math.abs(r.left + r.width / 2 - x0);
    if (d < nejD) { nejD = d; nej = vse[k]; }
  }
  return nej;
}
seznam.addEventListener("keydown", function(e){
  if (e.altKey || e.ctrlKey || e.metaKey || !e.target.matches || !e.target.matches(DLAZDICE)) return;
  const klic = e.key;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].indexOf(klic) < 0) return;
  e.preventDefault();
  let vse = Array.prototype.slice.call(seznam.querySelectorAll(DLAZDICE));
  let i = vse.indexOf(e.target), cil = null;
  const dolu = klic === "ArrowDown" || klic === "ArrowRight" || klic === "PageDown" || klic === "End";
  if (dolu && fronta.length && (klic === "End" || i > vse.length - 40)) {      // dokreslit další dávku, ať je kam jít
    if (klic === "End") while (fronta.length) pridavej(); else pridavej();
    vse = Array.prototype.slice.call(seznam.querySelectorAll(DLAZDICE)); i = vse.indexOf(e.target);
  }
  const rtl = getComputedStyle(seznam).direction === "rtl";
  if (klic === "ArrowRight") cil = vse[i + (rtl ? -1 : 1)];
  else if (klic === "ArrowLeft") cil = vse[i + (rtl ? 1 : -1)];
  else if (klic === "Home") cil = vse[0];
  else if (klic === "End") cil = vse[vse.length - 1];
  else {
    const smer = klic === "ArrowDown" || klic === "PageDown" ? 1 : -1, kroku = klic.indexOf("Page") === 0 ? 10 : 1;
    let k = i;
    for (let n = 0; n < kroku; n++) { const d = dlazdiceVRadku(vse, k, smer); if (!d) break; cil = d; k = vse.indexOf(d); }
  }
  zamerDlazdici(cil);
});
seznam.addEventListener("focusin", function(e){         // klik nebo Tab na dlaždici: ta se stane aktivní
  if (e.target.matches && e.target.matches(DLAZDICE) && e.target !== aktivniDlazdice) {
    if (aktivniDlazdice) aktivniDlazdice.tabIndex = -1;
    aktivniDlazdice = e.target; aktivniDlazdice.tabIndex = 0;
  }
});
function hlidej(){
  if (hlidac) hlidac.disconnect();
  if (!fronta.length) return;
  if (!("IntersectionObserver" in window)) { while (fronta.length) pridavej(); return; }
  const rol = $("police-rol"), vlastniRolovani = getComputedStyle(rol).overflowY !== "visible";
  hlidac = new IntersectionObserver(function(zaznamy){
    if (!zaznamy.some(function(z){ return z.isIntersecting; })) return;
    pridavej();
    hlidej();                  // znovu pozorovat: když je zarážka pořád na očích, přijde další dávka
  }, {root: vlastniRolovani ? rol : null, rootMargin: "900px 0px"});
  hlidac.observe(zarazka);
}
/* podtitul malé dlaždice: první stát (a kolik dalších), jinak světadíl */
function kdeBod(i){
  if (BEZ_POLOHY[i]) return T.bezDomova;
  const staty = (radek(i)[3] || "").split(" ").filter(Boolean);
  if (!staty.length) return REJSTRIK.mm[B[i][4]] || "";
  return (PD.staty[T.lang][staty[0]] || staty[0]) + (staty.length > 1 ? " +" + (staty.length - 1) : "");
}
/* první písmeno pro řazení podle abecedy; čeština má Č, Ch, Ř, Š, Ž jako samostatná písmena */
function pismeno(jm){
  if (T.lang === "cs" && /^ch/i.test(jm)) return "Ch";
  const c = jm.charAt(0).toUpperCase();
  if (T.lang === "cs" && "ČŘŠŽ".indexOf(c) >= 0) return c;
  const z = c.normalize("NFD").charAt(0);
  return /[A-Z]/.test(z) ? z : "#";
}
$("hledej").addEventListener("input", function(e){ postavPolici(e.target.value); obnovTipHledani(); });
/* pod polem příklad otázky (uživatel 1. 10. 2026: „nikdo nepochopí, že se lze ptát“): s AI otázky větou, bez ní krátké
   dotazy, kterým rozumí chytré hledání; klepnutí otázku vloží a položí */
const TIP_POR = Math.floor(Math.random() * 7);
function obnovTipHledani(){
  const b = $("hledej-tip"); if (!b) return;
  const pr = aiZap ? T.hledejPriklady : ({cs: ["jazyky v Brazílii", "slovanské jazyky", "němčina a italština"], it: ["lingue del Brasile", "lingue slave", "tedesco e italiano"], de: ["Sprachen in Brasilien", "slawische Sprachen", "Deutsch und Italienisch"], fr: ["langues du Brésil", "langues slaves", "allemand et italien"], he: ["השפות בברזיל", "שפות סלאביות", "גרמנית ואיטלקית"], zh: ["巴西的语言", "斯拉夫语言", "德语和意大利语"]}[T.lang] || ["languages of Brazil", "Slavic languages", "German and Italian"]);
  const q = pr[TIP_POR % pr.length];
  b.hidden = !!$("hledej").value;
  b.textContent = "✦ " + T.hledejTip + " ";
  b.appendChild(prvek("i", null, q));
  b.onclick = function(){
    const h = $("hledej"); h.value = q; postavPolici(q); obnovTipHledani();
    if (dotazAkce) provedDotaz(dotazAkce);
  };
}
obnovTipHledani();
$("hledej").addEventListener("keydown", function(e){ if (e.key === "Enter" && dotazAkce) { e.preventDefault(); provedDotaz(dotazAkce); } });
$("hledej-x").addEventListener("click", function(){ const h = $("hledej"); h.value = ""; postavPolici(""); obnovTipHledani(); h.focus(); });
/* odkaz „Přeskočit na seznam“ pro klávesnici: jen přesune fokus, adresu (#jazyk) nemění */
document.querySelector(".preskocit").addEventListener("click", function(e){ e.preventDefault(); $("hledej").focus(); });

/* ---------- glóbus: čtyři vrstvy nad sebou ----------
   #podklad  – atmosféra, moře, pevnina, území vybraného jazyka, hranice (2D, jen když se pohne pohled)
   #gl       – světélka jazyků (WebGL; když chybí, kreslí se 2D)
   #popisky  – jména jazyků
   #globus   – oblouky k příbuzným a zaměřovač vybraného místa; bere myš a prsty */
const scena = $("scena"), platno = $("globus"), podklad = $("podklad"), platnoPopisky = $("popisky");
let platnoGl = $("gl");   // při ztrátě kontextu WebGL se vymění za nové (hlidejGl)
let ctx = null, ctxPodklad = null, ctxPopisky = null, ctxBody = null;
const proj = globusOk ? d3.geoOrthographic().clipAngle(90).precision(0.9) : null;
const sit = globusOk ? d3.geoGraticule().step([20, 20])() : null;
let cestaPodklad = null;
const ZOOM_MAX = 8;
let stredY = 0, sirka = 0, vyska = 0, polomer = 0, polomerZaklad = 0, zoom = 1, dpr = 1;
let posun = 0, posunCil = 0;          // střed glóbu se odsune doprava, aby ho nezakrývala karta
let rot = [-14, -48];
let autoOtaceni = false, tahne = false, prechod = null;
let pulsDo = 0, potrebaKresli = true, teckyZmeneny = true, popiskyZmeneny = true;
let zvyraznenyBod = -1;
let vybrany = null;
const barvy = {};

function rgb(hex){
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}
function nactiBarvy(){
  const s = getComputedStyle(document.documentElement);
  ["vit-0", "vit-1", "vit-2", "vit-3", "vit-4", "vit-5", "vit-6", "vit-nic",
   "typ-1", "typ-2", "typ-3", "typ-4", "typ-5", "typ-jine", "typ-nic", "typ-r0", "typ-r1", "typ-r2", "typ-r3", "typ-r4", "typ-r5", "typ-r6",
   "pevnina", "pobrezi", "stin-koule", "tecka-jazyk", "tecka-lem", "tecka-bod", "cyan", "fialova", "cervena", "hvezda", "koule1", "koule2", "popisek", "popisek-lem",
   "atmosfera", "atmosfera2", "sit", "hranice", "okraj-koule", "zamerovac-lem",
   "r-ie", "r-st", "r-an", "r-afro", "r-nk", "r-ost", "more1", "more2", "souse1", "souse2", "souse-vit", "uzemi",
   "podlaha", "podlaha-2", "obzor", "text2", "stin-plochy", "stin-plochy-2",
   "put-ie", "put-bs", "put-sl", "put-zsl", "put-jsl", "put-vsl", "put-cs", "put-ii", "put-ir", "put-ku", "put-kmr", "put-ckb", "put-sdh", "put-ur", "put-ug", "put-hu", "put-in", "put-rom", "put-bal", "put-vla", "put-cen", "put-svy", "put-szap", "put-ko", "put-an", "put-mp", "put-pap", "put-oc", "put-pol", "put-mi", "put-mg", "put-ptu", "put-ogr", "put-gok", "put-ogz", "put-tr", "put-pri", "put-gm", "put-en", "put-en2", "put-kel", "put-non", "put-fr", "put-cr", "put-jen", "put-nd", "put-apa", "put-nv", "put-jid", "put-rmn", "put-zjd", "put-ztr", "put-psa", "put-sin", "put-fen", "put-rek", "put-etr", "put-lat", "put-ara", "put-heb", "put-arb", "put-kha", "put-hla", "put-cyr", "put-sem", "put-sar", "put-mt", "put-itm", "put-enm", "put-ita", "put-osu", "put-etq", "put-lgb", "put-byz", "put-vlg", "put-sic", "put-tos", "put-it", "put-emi", "put-itx", "put-hbr", "put-kna", "put-dia", "put-ziv", "put-aram", "put-asy", "put-nab", "put-pal", "put-syr", "put-neo", "put-gal", "put-aqu", "put-frk", "put-oil", "put-frp", "put-bre", "put-kre", "put-frx",
   "put-ahd", "put-de", "put-dex", "put-zan", "put-ibe", "put-bsk", "put-ibr", "put-cas", "put-esx", "put-ind", "put-lad",
   "put-sit", "put-tb", "put-och", "put-kla", "put-ri", "put-jih", "put-zhn", "put-wu", "put-gan", "put-xia", "put-hak", "put-min", "put-yue", "put-sx", "put-jap", "put-hq"].forEach(function(k){ barvy[k] = s.getPropertyValue("--" + k).trim(); });
}

const fJaz = new Float32Array(POCET_B), zakladJaz = new Float32Array(POCET_B);   // příznaky teček: 0 obyčejná, 1 vybraná, 2 příbuzná, 3 pod myší

/* ---------- WebGL ---------- */
let gl = null, glProg = null, glU = {}, glA = {}, glJaz = null;
/* příznak tečky: 0 obyčejná, 1 vybraná, 2 příbuzná, 3 pod myší, 4 schovaná filtrem, 5 v zvýrazněné zemi */
const VS = [
  "attribute vec2 a_pos; attribute float a_flag; attribute float a_vit; attribute float a_hust; uniform float u_hust, u_lem;",
  "uniform float u_l0, u_sf0, u_cf0, u_r, u_dpr, u_jadro, u_barvit, u_cas;",
  "uniform vec2 u_stred, u_rozliseni;",
  "uniform vec4 u_b[6]; uniform float u_vel[6]; uniform float u_mek[6];",
  "uniform vec4 u_vit[8];",                    // barvy vitality: 0 = bez údaje, 1–6 = stupně UNESCO, 7 = probouzený
  "varying vec4 v_barva; varying float v_mek; varying float v_jadro; varying float v_lem;",
  "void main(){",
  "  v_jadro = u_jadro;",
  "  float dl = a_pos.x - u_l0, sl = sin(a_pos.y), cl = cos(a_pos.y), cdl = cos(dl);",
  "  float z = sl * u_sf0 + cl * u_cf0 * cdl;",
  "  vec2 p = u_stred + vec2(cl * sin(dl), -(u_cf0 * sl - u_sf0 * cl * cdl)) * u_r;",
  "  vec2 c = p / u_rozliseni * 2.0 - 1.0;",
  "  int f = int(a_flag + 0.5);",
  "  vec4 b = u_b[f];",
  "  if (f == 0 && u_barvit > 0.5) b = u_vit[int(a_vit + 1.5)];",
  "  v_mek = u_mek[f];",
  "  float trpyt = u_cas > 0.0 && f == 0 ? 0.72 + 0.28 * sin(u_cas * 1.7 + fract(sin(dot(a_pos, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832) : 1.0;",
  "  float h = f == 0 ? a_hust * u_hust : 0.0;",
  "  v_lem = f == 0 ? u_lem : 0.0;",
  "  v_barva = vec4(b.rgb, b.a * trpyt * (0.3 + 0.7 * z) * (1.0 - 0.62 * h));",
  "  gl_PointSize = u_vel[f] * (0.6 + 0.4 * z) * u_dpr * (1.0 - 0.4 * h) * (v_lem > 0.5 ? 1.45 : 1.0);",
  "  gl_Position = (z < 0.0 || f == 4) ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.x, -c.y, 0.0, 1.0);",
  "}"].join("\n");
const FS = [
  "precision mediump float;",
  "varying vec4 v_barva; varying float v_mek; varying float v_jadro; varying float v_lem; uniform vec3 u_lemB;",
  "void main(){",
  "  vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q);",
  "  if (d > 1.0) discard;",
  "  if (v_lem > 0.5) { float a2 = (1.0 - smoothstep(0.78, 1.0, d)) * min(1.0, v_barva.a * 1.1); vec3 c2 = mix(u_lemB, v_barva.rgb, smoothstep(0.5, 0.38, d)); gl_FragColor = vec4(c2 * a2, a2); return; }",
  "  float a = mix(1.0 - smoothstep(0.45, 1.0, d), exp(-d * 4.0), v_mek) * v_barva.a;",
  "  vec3 c = mix(v_barva.rgb, vec3(1.0), v_mek * smoothstep(0.14, 0.0, d) * v_jadro);",
  "  gl_FragColor = vec4(c * a, a);",
  "}"].join("\n");
function pripravGl(){
  try { gl = platnoGl.getContext("webgl", {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false}); }
  catch (e) { gl = null; }
  if (!gl) return false;
  const shader = function(typ, zdroj){
    const s = gl.createShader(typ); gl.shaderSource(s, zdroj); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  try {
    glProg = gl.createProgram();
    gl.attachShader(glProg, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(glProg, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(glProg);
    if (!gl.getProgramParameter(glProg, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(glProg));
  } catch (e) { console.error("WebGL shader:", e); gl = null; return false; }
  gl.useProgram(glProg);
  ["u_l0", "u_sf0", "u_cf0", "u_r", "u_dpr", "u_stred", "u_rozliseni", "u_b", "u_vel", "u_mek", "u_jadro", "u_barvit", "u_vit", "u_cas", "u_hust", "u_lem", "u_lemB"]
    .forEach(function(k){ glU[k] = gl.getUniformLocation(glProg, k); });
  glA.pos = gl.getAttribLocation(glProg, "a_pos"); glA.flag = gl.getAttribLocation(glProg, "a_flag");
  glA.vit = gl.getAttribLocation(glProg, "a_vit"); glA.hust = gl.getAttribLocation(glProg, "a_hust");
  const vrstva = function(lon, lat, priznaky){
    const poz = new Float32Array(lon.length * 2);
    for (let i = 0; i < lon.length; i++) { poz[2 * i] = lon[i]; poz[2 * i + 1] = lat[i]; }
    const bPoz = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bPoz); gl.bufferData(gl.ARRAY_BUFFER, poz, gl.STATIC_DRAW);
    const bFlag = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bFlag); gl.bufferData(gl.ARRAY_BUFFER, priznaky, gl.DYNAMIC_DRAW);
    return {poz: bPoz, flag: bFlag, n: lon.length, data: priznaky};
  };
  const jLon = new Float32Array(POCET_B), jLat = new Float32Array(POCET_B);
  for (let i = 0; i < POCET_B; i++) { jLon[i] = bLon[i]; jLat[i] = B[i][2] * R; }
  glJaz = vrstva(jLon, jLat, fJaz);
  const vit = new Float32Array(POCET_B);
  for (let i = 0; i < POCET_B; i++) vit[i] = vitalitaBodu(i);
  glJaz.vit = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, glJaz.vit); gl.bufferData(gl.ARRAY_BUFFER, vit, gl.STATIC_DRAW);
  /* hustota: kolik jiných teček leží do 1,5° (mřížka po 1,5°) */
  const hust = new Float32Array(POCET_B), mr = new Map(), K = 1.5;
  for (let i = 0; i < POCET_B; i++) { const k = Math.floor(B[i][1] / K) + ":" + Math.floor(B[i][2] / K); (mr.get(k) || mr.set(k, []).get(k)).push(i); }
  for (let i = 0; i < POCET_B; i++) { const gx = Math.floor(B[i][1] / K), gy = Math.floor(B[i][2] / K); let n = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) (mr.get((gx + dx) + ":" + (gy + dy)) || []).forEach(function(j){ const a = B[j][1] - B[i][1], c = B[j][2] - B[i][2]; if (j !== i && a * a + c * c < K * K) n++; });
    hust[i] = Math.max(0, Math.min(1, (n - 2) / 18)); }
  glJaz.hust = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, glJaz.hust); gl.bufferData(gl.ARRAY_BUFFER, hust, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  return true;
}
/* Safari (iPhone, Mac po probuzení) umí kontext WebGL zahodit a obnovení často nepošle – glóbus pak zůstal bez teček
   (uživatel 27. 10. 2026). Když se kontext do 1,5 s neobnoví, plátno teček se vymění za nové; bez WebGL kreslí tečky 2D. */
function hlidejGl(c){
  c.addEventListener("webglcontextlost", function(e){
    e.preventDefault();
    setTimeout(function(){ if (c === platnoGl && gl && gl.isContextLost()) novePlatnoGl(); }, 1500);
  });
  c.addEventListener("webglcontextrestored", function(){ if (c === platnoGl && pripravGl()) obnovTecky(); });
}
function novePlatnoGl(){
  const n = platnoGl.cloneNode(false);
  platnoGl.replaceWith(n); platnoGl = n; gl = null; glJaz = null; ctxBody = null;
  hlidejGl(n);
  if (!pripravGl()) ctxBody = n.getContext("2d");
  zmer(); obnovTecky();
}
function obnovTecky(){
  if (gl) { nahrajPriznaky(glJaz); nahrajTypologii(); }
  teckyZmeneny = true; potrebaKresli = true; ozivit();
}
function nahrajPriznaky(v){ if (!gl) return; gl.bindBuffer(gl.ARRAY_BUFFER, v.flag); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v.data); }
function barvaGl(u, hex, alfa){ const c = rgb(hex); gl.uniform4f(u, c[0], c[1], c[2], alfa); }

/* velikost světélek v CSS pixelech; s přiblížením mírně roste */
function velikosti(){
  return {jaz: Math.max(5, Math.min(13, 3.6 + polomer / 170))};
}
function barvaVyberu(){
  if (!vybrany) return barvy.cyan;
  return vybrany.typ === "atlas" ? barvy["r-" + vybrany.sk] : barvy.cervena;
}
/* barvy teček pro příznaky 0–5 a velikosti (násobky základní velikosti) */
function nastaveniTecek(){
  const vb = barvaVyberu();
  return {
    barvy: [[barvy["tecka-jazyk"], denni ? 0.9 : 0.8], [vb, 1], [barvy.fialova, 1], [barvy["tecka-bod"], 1], [vb, 0], [barvy.cyan, 1]],
    vel: barvit() ? (typZobrazena() ? (denni ? [1.4, 1.9, 1.6, 2, 0, 1.9] : [1.55, 2.6, 2.1, 2.8, 0, 1.9]) : denni ? [1.05, 1.9, 1.6, 2, 0, 1.9] : [1.25, 2.6, 2.1, 2.8, 0, 1.9]) : denni ? [0.62, 1.9, 1.6, 2, 0, 1.9] : [1, 2.6, 2.1, 2.8, 0, 1.9],
    mek: barvit() ? (denni ? [0.25, 0.55, 0.55, 0.4, 0, 0.45] : [1, 1, 1, 1, 0, 1]) : denni ? [0, 0.55, 0.55, 0.4, 0, 0.45] : [0, 1, 1, 1, 0, 1]
  };
}
/* barvy vitality v pořadí pro shader: bez údaje, stupně 0–5, probouzený */
function barvyVitality(){ return ["vit-nic", "vit-0", "vit-1", "vit-2", "vit-3", "vit-4", "vit-5", "vit-6"].map(function(k){ return barvy[k]; }); }
/* barvy a průhlednost vrstvy v pořadí pro shader: [0] bez údaje, [1…7] skupiny (vitalita: stupně; typologie: skupiny vlastnosti) */
function typZobrazena(){ return typVlastnost >= 0 && !!typTr; }
function nahrajTypologii(){ if (!gl || !glJaz || !typTr) return; if (!glJaz.typ) glJaz.typ = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, glJaz.typ); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from(typTr), gl.STATIC_DRAW); glJaz.typVl = typVlastnost; }
function barvyVrstvy(){
  if (!typZobrazena()) return barvyVitality().map(function(b){ return [b, 0.95]; });
  const v = typVl(typVlastnost), out = [[barvy["typ-nic"], denni ? 0.3 : 0.28]];
  typBarvy(v).forEach(function(k, c){ out.push([barvy[k.slice(2)], typIzolace < 0 || typIzolace === c ? 0.95 : 0.12]); });
  while (out.length < 8) out.push([barvy["typ-nic"], 0]);
  return out;
}
function hodnotaVrstvy(i){ return typZobrazena() ? typTr[i] : vitalitaBodu(i); }   // -1 = bez údaje
function kresliBodyGl(){
  const v = velikosti(), l0 = -rot[0] * R, f0 = -rot[1] * R, n = nastaveniTecek();
  gl.viewport(0, 0, platnoGl.width, platnoGl.height);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(glProg);
  gl.uniform1f(glU.u_l0, l0); gl.uniform1f(glU.u_sf0, Math.sin(f0)); gl.uniform1f(glU.u_cf0, Math.cos(f0));
  gl.uniform1f(glU.u_r, polomer); gl.uniform1f(glU.u_dpr, platnoGl.width / sirka);
  gl.uniform2f(glU.u_stred, sirka / 2 + posun, stredY); gl.uniform2f(glU.u_rozliseni, sirka, vyska);
  const b = new Float32Array(24);
  n.barvy.forEach(function(x, k){ const c = rgb(x[0]); b.set([c[0], c[1], c[2], x[1]], k * 4); });
  gl.uniform4fv(glU.u_b, b);
  gl.uniform1fv(glU.u_vel, n.vel.map(function(k){ return k * v.jaz; }));
  gl.uniform1fv(glU.u_mek, n.mek);
  const vit = new Float32Array(32);
  barvyVrstvy().forEach(function(x, k){ const c = rgb(x[0]); vit.set([c[0], c[1], c[2], x[1]], k * 4); });
  gl.uniform4fv(glU.u_vit, vit);
  gl.uniform1f(glU.u_barvit, barvit() ? 1 : 0);
  gl.uniform1f(glU.u_cas, !denni && !barvit() && !bezPohybu.matches ? (casSnimku / 1000) % 1000 + 0.001 : 0);
  gl.uniform1f(glU.u_jadro, denni ? 0.35 : (barvit() ? 0.4 : 0.85));
  /* světélka jazyků: v noci se sčítají, takže hustá místa září víc; ve dne (a při barvení podle vitality,
     kde musí barva zůstat pravdivá) se kreslí obyčejně */
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);   // tečky s lemem se nesčítají (v noci by se husté oblasti slily do bílé skvrny)
  gl.bindBuffer(gl.ARRAY_BUFFER, glJaz.poz); gl.enableVertexAttribArray(glA.pos); gl.vertexAttribPointer(glA.pos, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, glJaz.flag); gl.enableVertexAttribArray(glA.flag); gl.vertexAttribPointer(glA.flag, 1, gl.FLOAT, false, 0, 0);
  if (typZobrazena() && glJaz.typVl !== typVlastnost) nahrajTypologii();
  gl.bindBuffer(gl.ARRAY_BUFFER, typZobrazena() ? glJaz.typ : glJaz.vit); gl.enableVertexAttribArray(glA.vit); gl.vertexAttribPointer(glA.vit, 1, gl.FLOAT, false, 0, 0);
  /* tečky jako teplý inkoust se světlým lemem, v hustých oblastech menší a průsvitnější (uživatel 28. 9. 2026 proti
     „modré kaši“); při barvení podle vitality nebo typologie bez lemu a bez ztenčení, barva tam musí zůstat pravdivá */
  /* ztenčení jen při pohledu na celý svět: od přiblížení 2× se tečky nepřekrývají a různá velikost by mátla (uživatel 28. 9. 2026) */
  gl.uniform1f(glU.u_hust, barvit() ? 0 : Math.max(0, Math.min(1, 2 - zoom)));
  gl.uniform1f(glU.u_lem, barvit() ? 0 : 1);
  { const c = rgb(barvy["tecka-lem"]); gl.uniform3f(glU.u_lemB, c[0], c[1], c[2]); }
  gl.bindBuffer(gl.ARRAY_BUFFER, glJaz.hust); gl.enableVertexAttribArray(glA.hust); gl.vertexAttribPointer(glA.hust, 1, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.POINTS, 0, glJaz.n);
}

/* ---------- reliéf: modré moře se dnem a stínovaná pevnina (WebGL 2, obrázek z scripts/relief.py) ----------
   Šedý obrázek v rovnoběžkové projekci: 0–0,45 moře (tmavší = hlubší), 0,55–1 pevnina (tmavší = stín svahu).
   Barvy dodá CSS (--more-*, --souse-*), takže z jednoho obrázku je denní i noční glóbus.
   Kreslí se do vlastního plátna mimo stránku a to se vloží do #podklad místo ploché koule a pevniny. */
const RELIEF = /*__RELIEF__*/null;
/* krajina na pohlednici jazyka (data/krajiny.json, malují src/akvarely.js) */
const KRAJINY = /*__KRAJINY__*/null || {};
STAROVEK_DATA.civilizace.forEach(function(c){ KRAJINY["civ-" + c.id] = c.krajina; });   // ilustrace civilizace (klíč „civ-<id>“)
function malbaJazyka(id){ return KRAJINY[id] && typeof AKVARELY !== "undefined" ? AKVARELY.obraz(id, KRAJINY[id]) : ""; }
/* Malba je SVG s desítkami filtrů. Vložená přímo do stránky se při každém pohybu glóbu počítala znovu a animace
   trhala (uživatel 24. 9. 2026: „všechno je trhané, pomalé“). Proto se jednou vykreslí do bitmapy a ukazuje se
   jen obrázek; když by převod selhal, zůstane obrázek ze SVG. */
const MALBY = {};
function malbaObrazek(id){
  if (MALBY[id]) return MALBY[id];
  const svg = malbaJazyka(id);
  if (!svg) return null;
  const zdroj = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg width="800" height="500" '));
  return (MALBY[id] = new Promise(function(hotovo){
    const obr = new Image();
    obr.onload = function(){
      try {
        const c = document.createElement("canvas"); c.width = 800; c.height = 500;
        c.getContext("2d").drawImage(obr, 0, 0, 800, 500);
        hotovo(c.toDataURL("image/jpeg", .9));
      } catch (e) { hotovo(zdroj); }
    };
    obr.onerror = function(){ hotovo(null); };
    obr.src = zdroj;
  }));
}
/* Převod jedné malby blokuje stránku (desetiny sekundy), proto se nedělá během letu glóbu, vlny území a oblouků:
   počká se, až animace doběhne a prohlížeč má volno. Hotová malba se pak jen plynule objeví. */
function vlozMalbu(el, id){
  const img = document.createElement("img");
  img.alt = ""; img.decoding = "async"; img.setAttribute("aria-hidden", "true");
  el.replaceChildren(img);
  /* na webu jsou malby hotové obrázky (static/malby, scripts/malby.mjs): hned, bez prázdné plochy nahoře na kartě
     (hodnocení webu 28. 9. 2026); v artefaktu a při chybě se malba kreslí živě jako dřív */
  if (!ARTEFAKT && location.protocol !== "file:" && KRAJINY[id] && id.indexOf("z-") !== 0) {   // malby tajemství hotové obrázky nemají
    img.onload = function(){ img.classList.add("ukazana"); ozivMalbu(el, img, id); };
    img.onerror = function(){ img.onerror = null; const cesta = malbaObrazek(id); if (cesta) cesta.then(function(url){ if (url && img.isConnected) img.src = url; }); };
    img.src = "/malby/" + id + ".jpg";
    return;
  }
  const ukaz = function(){ const cesta = malbaObrazek(id); if (cesta) cesta.then(function(url){ if (url && img.isConnected) { img.onload = function(){ img.classList.add("ukazana"); ozivMalbu(el, img, id); }; img.src = url; } }); };
  if (MALBY[id] || id.indexOf("z-") === 0) ukaz();     // karty tajemství hotový obrázek nemají: malovat hned
  else setTimeout(function(){ if (!img.isConnected) return; if (window.requestIdleCallback) requestIdleCallback(ukaz, {timeout: 1500}); else ukaz(); }, 2200);
}
/* ---------- živé akvarely (uživatel 28. 9. 2026: „lehce animovat, vítr, stromy, mraky“; síla „Výrazná“ z náhledu) ----------
   Stromy, keře a tráva se vlní v poryvech větru, mraky pomalu plují, voda se čeří; hory, stavby a pole stojí.
   Co se hýbe, určuje maska z kresby (části se značkou data-z v akvarely.js), ne barva. Masku kreslí SVG bez filtrů
   (pár ms) do 400 × 250, rozšíří ji a rozmaže, aby se hýbaly i okraje. Obrázek pak kreslí WebGL s posunem pixelů
   podle masky, asi 30 snímků za sekundu, jen když je malba na očích. Při omezeném pohybu nic. */
const MASKY = {}, ZIVE = {seznam: [], bezi: false, posl: 0};
function maskaMalby(id){
  if (MASKY[id]) return MASKY[id];
  const svg = malbaJazyka(id);
  if (!svg || svg.indexOf("data-z") < 0) return null;
  const styl = "<style>svg *{fill:#000!important;stroke:#000!important;filter:none!important;mix-blend-mode:normal!important;opacity:1!important;fill-opacity:1!important;stroke-opacity:1!important}" +
    "[data-z=veg],[data-z=veg] *{fill:#F00!important;stroke:#F00!important}[data-z=mrak],[data-z=mrak] *{fill:#0F0!important;stroke:#0F0!important}" +
    "[data-z=voda],[data-z=voda] *{fill:#00F!important;stroke:#00F!important}[fill=none]{fill:none!important}[stroke=none]{stroke:none!important}" +
    "svg>*:not(defs):not(:nth-child(2)){display:none!important}</style>";      // vinětace a papír přes celou malbu do masky nepatří
  const m = svg.replace("<svg ", '<svg width="400" height="250" ').replace("<defs>", "<defs>" + styl);   // styl v <defs>, aby zůstal 2. prvek krajinou
  return (MASKY[id] = new Promise(function(hotovo){
    const obr = new Image();
    obr.onload = function(){
      try {
        const c = document.createElement("canvas"); c.width = 400; c.height = 250;
        const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 400, 250); x.drawImage(obr, 0, 0, 400, 250);
        const d = x.getImageData(0, 0, 400, 250); upravMasku(d.data, 400, 250); x.putImageData(d, 0, 0);
        hotovo(c);
      } catch (e) { hotovo(null); }
    };
    obr.onerror = function(){ hotovo(null); };
    obr.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(m);
  }));
}
/* kanál masky: práh, rozšíření o r (maximum) a dvakrát rozmazání o b (průměr); stromy r 1, mraky r 7, voda bez rozšíření */
function upravMasku(px, w, h){
  const k = new Float32Array(w * h), t = new Float32Array(w * h);
  const prujezd = function(z, do_, r, max){
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {       // vodorovně
      let v = max ? 0 : 0, n = 0;
      for (let d = -r; d <= r; d++) { const xx = Math.min(w - 1, Math.max(0, x + d)); const a = z[y * w + xx]; if (max) v = a > v ? a : v; else { v += a; n++; } }
      t[y * w + x] = max ? v : v / n;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {       // svisle
      let v = 0, n = 0;
      for (let d = -r; d <= r; d++) { const yy = Math.min(h - 1, Math.max(0, y + d)); const a = t[yy * w + x]; if (max) v = a > v ? a : v; else { v += a; n++; } }
      do_[y * w + x] = max ? v : v / n;
    }
  };
  [[0, 1, 2], [1, 7, 4], [2, 0, 1]].forEach(function(p){
    for (let i = 0; i < w * h; i++) k[i] = px[i * 4 + p[0]] > 128 ? 1 : 0;
    if (p[1]) prujezd(k, k, p[1], true);
    prujezd(k, k, p[2], false); prujezd(k, k, p[2], false);
    for (let i = 0; i < w * h; i++) px[i * 4 + p[0]] = Math.round(k[i] * 255);
  });
}
const ZIVE_VS = "attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }";
const ZIVE_FS = ["precision mediump float; varying vec2 uv; uniform sampler2D img, msk; uniform float t; uniform vec4 vyrez;",
  "void main(){",
  " vec2 u = vyrez.xy + uv * vyrez.zw;",                                   // object-fit: cover jako u obrázku
  " vec3 m = texture2D(msk, u).rgb; vec2 d = vec2(0.);",
  " float naraz = .55 + .45 * sin(t * .55 - u.x * 3.2);",                  // poryvy běží zleva doprava
  " d.x += m.r * .0048 * naraz * sin(t * 1.8 + u.x * 22. + u.y * 9.);",     // koruny, keře a tráva
  " d.y += m.r * .0021 * naraz * sin(t * 2.3 + u.x * 17.);",
  " d.x += m.g * .0195 * sin(t * .34 + u.y * 3.);",                         // mraky a ptáci plují (dřív .16 – skoro nebylo vidět)
  " d.y += m.b * .0039 * sin(u.y * 320. + t * 1.4 + sin(u.x * 11. + t * .6) * 2.);",   // vlnky na vodě
  " d.x += m.b * .0027 * sin(u.y * 140. - t * .9);",
  " gl_FragColor = texture2D(img, clamp(u + d, .001, .999));",
  "}"].join("\n");
function ozivMalbu(el, img, id){
  if (bezPohybu.matches || !KRAJINY[id] || typeof AKVARELY === "undefined") return;
  const zacni = function(){
    if (!img.isConnected) return;
    const mp = maskaMalby(id); if (!mp) return;
    mp.then(function(maska){
      if (!maska || !img.isConnected || el.querySelector("canvas.zive")) return;
      const c = document.createElement("canvas"); c.className = "zive"; c.setAttribute("aria-hidden", "true");
      let gl = null; try { gl = c.getContext("webgl", {premultipliedAlpha: false, antialias: false}); } catch (e) {}
      if (!gl) return;
      const sh = function(typ, z){ const x = gl.createShader(typ); gl.shaderSource(x, z); gl.compileShader(x); return x; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, ZIVE_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, ZIVE_FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const tex = function(zdroj, j){ const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, zdroj); };
      try { tex(img, 0); tex(maska, 1); } catch (e) { return; }
      gl.uniform1i(gl.getUniformLocation(pr, "img"), 0); gl.uniform1i(gl.getUniformLocation(pr, "msk"), 1);
      const uT = gl.getUniformLocation(pr, "t"), uV = gl.getUniformLocation(pr, "vyrez");
      el.appendChild(c);
      const z = {c: c, vidim: true, prvni: true};
      if (window.IntersectionObserver) new IntersectionObserver(function(e){ z.vidim = e[0].isIntersecting; }).observe(c);
      z.kresli = function(t){
        const r = c.getBoundingClientRect();
        if (!z.vidim || r.width < 2 || r.height < 2) return;
        const dp = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * dp), h = Math.round(r.height * dp);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
        const ai = img.naturalWidth / img.naturalHeight || 1.6, ac = r.width / r.height;
        if (ac > ai) gl.uniform4f(uV, 0, .5 - ai / ac / 2, 1, ai / ac); else gl.uniform4f(uV, .5 - ac / ai / 2, 0, ac / ai, 1);
        gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (z.prvni) { z.prvni = false; requestAnimationFrame(function(){ c.classList.add("ukazana"); }); }
      };
      z.konec = function(){ const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); };
      ZIVE.seznam.push(z);
      if (!ZIVE.bezi) { ZIVE.bezi = true; requestAnimationFrame(zivaSmycka); }
    });
  };
  if (window.requestIdleCallback) requestIdleCallback(zacni, {timeout: 1500}); else setTimeout(zacni, 300);
}
function zivaSmycka(ted){
  ZIVE.seznam = ZIVE.seznam.filter(function(z){ if (z.c.isConnected) return true; z.konec(); return false; });
  if (!ZIVE.seznam.length || bezPohybu.matches) { ZIVE.bezi = false; return; }
  requestAnimationFrame(zivaSmycka);
  if (ted - ZIVE.posl < 32) return;                                        // stačí ~30 snímků za sekundu
  ZIVE.posl = ted;
  ZIVE.seznam.forEach(function(z){ z.kresli(ted / 1000); });
}
let malbaMinula = null;
function malbaNaKarte(id){
  const ma = !!(id && KRAJINY[id] && typeof AKVARELY !== "undefined"), el = $("k-malba");
  kartaHero.classList.toggle("s-malbou", ma);
  el.hidden = !ma;
  if (el.dataset.id !== (id || "")) {
    /* 12 · stará malba se „rozlije“ do nové; otevriKartu malbu nejdřív smaže (id null), proto si ji na chvíli pamatuje */
    const stara = el.querySelector("img.ukazana");
    let staraSrc = stara && !karta.hidden ? stara.src : "";
    if (!id && staraSrc) malbaMinula = {src: staraSrc, t: performance.now()};
    if (id && !staraSrc && malbaMinula && performance.now() - malbaMinula.t < 200) staraSrc = malbaMinula.src;
    if (id) malbaMinula = null;
    if (ma) vlozMalbu(el, id); else el.replaceChildren(); el.dataset.id = id || "";
    if (ma && staraSrc && typeof rozlijMalbu === "function") rozlijMalbu(el, staraSrc);
  }
}
const relief = {platno: null, gl: null, u: {}, hotovo: false, sirkaTex: 1, pokusy: 0};
function pripravRelief(){
  if (!RELIEF) return;
  const p = document.createElement("canvas");
  let g = null;
  try { g = p.getContext("webgl2", {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true}); } catch (e) {}
  if (!g) return;
  /* ztracený kontext (Safari): do obnovení plochá pevnina, pak nové plátno – nejvýš třikrát */
  p.addEventListener("webglcontextlost", function(e){
    e.preventDefault();
    if (relief.platno !== p) return;
    relief.hotovo = false; relief.gl = null; relief.platno = null; koule.klic = ""; potrebaKresli = true; ozivit();
    if (relief.pokusy++ < 3) setTimeout(pripravRelief, 1500);
  });
  const vs = "#version 300 es\nin vec2 a_p; void main(){ gl_Position = vec4(a_p, 0.0, 1.0); }";
  const fs = [
    "#version 300 es",
    "precision highp float;",
    "uniform sampler2D u_tex; uniform vec2 u_stred; uniform float u_r, u_l0, u_sf0, u_cf0, u_dpr, u_vyska, u_texw;",
    "uniform vec3 u_more1, u_more2, u_souse1, u_souse2;",
    "out vec4 barva;",
    "void main(){",
    "  vec2 px = vec2(gl_FragCoord.x, u_vyska - gl_FragCoord.y) / u_dpr;",
    "  vec2 d = (px - u_stred) / u_r; float rr = dot(d, d);",
    "  if (rr >= 1.0) { barva = vec4(0.0); return; }",
    "  float z = sqrt(1.0 - rr), X = d.x, Y = -d.y;",
    "  float lat = asin(clamp(z * u_sf0 + Y * u_cf0, -1.0, 1.0));",
    "  float lon = u_l0 + atan(X, z * u_cf0 - Y * u_sf0);",
    "  vec2 uv = vec2(lon / 6.2831853 + 0.5, 0.5 - lat / 3.1415927);",
    "  float lod = max(0.0, log2(u_texw / (6.2831853 * u_r * u_dpr) / max(z, 0.2)));",   // bez švu na 180. poledníku
    "  float v = textureLod(u_tex, uv, lod).r;",
    "  float souse = smoothstep(0.47, 0.53, v);",
    "  vec3 more = mix(u_more1, u_more2, clamp(v / 0.45, 0.0, 1.0));",
    "  vec3 zeme = mix(u_souse1, u_souse2, clamp((v - 0.55) / 0.45, 0.0, 1.0));",
    "  float a = clamp((1.0 - sqrt(rr)) * u_r * u_dpr, 0.0, 1.0);",           // hladký okraj koule
    "  barva = vec4(mix(more, zeme, souse) * a, a);",
    "}"].join("\n");
  const shader = function(typ, zdroj){
    const s = g.createShader(typ); g.shaderSource(s, zdroj); g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
    return s;
  };
  try {
    const prog = g.createProgram();
    g.attachShader(prog, shader(g.VERTEX_SHADER, vs)); g.attachShader(prog, shader(g.FRAGMENT_SHADER, fs));
    g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog));
    g.useProgram(prog);
    ["u_tex", "u_stred", "u_r", "u_l0", "u_sf0", "u_cf0", "u_dpr", "u_vyska", "u_texw", "u_more1", "u_more2", "u_souse1", "u_souse2"]
      .forEach(function(k){ relief.u[k] = g.getUniformLocation(prog, k); });
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(prog, "a_p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  } catch (e) { console.error("Reliéf:", e); return; }
  relief.platno = p; relief.gl = g;
  const obr = new Image();
  obr.onload = function(){
    if (relief.gl !== g || g.isContextLost()) return;
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
    g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, obr);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    relief.sirkaTex = obr.naturalWidth; relief.hotovo = true;
    koule.klic = ""; potrebaKresli = true;
  };
  obr.src = RELIEF;
}
function kresliRelief(cx, cy, r){
  const g = relief.gl, p = relief.platno, u = relief.u;
  if (p.width !== podklad.width || p.height !== podklad.height) { p.width = podklad.width; p.height = podklad.height; }
  g.viewport(0, 0, p.width, p.height);
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  const f0 = -rot[1] * R;
  g.uniform1i(u.u_tex, 0);
  g.uniform2f(u.u_stred, cx, cy); g.uniform1f(u.u_r, r);
  g.uniform1f(u.u_l0, -rot[0] * R); g.uniform1f(u.u_sf0, Math.sin(f0)); g.uniform1f(u.u_cf0, Math.cos(f0));
  g.uniform1f(u.u_dpr, p.width / sirka); g.uniform1f(u.u_vyska, p.height); g.uniform1f(u.u_texw, relief.sirkaTex);
  /* při barvení podle vitality je pevnina jednolitá (--souse-vit): na stínovaném reliéfu by světlé stupně na svazích zmizely */
  ["more1", "more2", "souse1", "souse2"].forEach(function(k){
    const c = rgb(barvit() && k.indexOf("souse") === 0 ? barvy["souse-vit"] : barvy[k]); g.uniform3f(u["u_" + k], c[0], c[1], c[2]); });
  g.drawArrays(g.TRIANGLES, 0, 3);
  return p;
}

/* ---------- záložní kreslení světélek bez WebGL ---------- */
function kresliBody2D(){
  const c = ctxBody, v = velikosti(), n = nastaveniTecek(), rj = v.jaz * 0.2;
  c.clearRect(0, 0, sirka, vyska);
  c.globalAlpha = 0.85;
  if (barvit()) {                         // obyčejné tečky po barvách vrstvy (vitalita, typologie)
    barvyVrstvy().forEach(function(x, k){
      if (!x[1]) return;
      c.fillStyle = x[0]; c.globalAlpha = x[1] * 0.9; c.beginPath();
      for (let i = 0; i < POCET_B; i++) if (bVid[i] && !fJaz[i] && hodnotaVrstvy(i) + 1 === k) c.rect(bPx[i] - rj, bPy[i] - rj, 2 * rj, 2 * rj);
      c.fill();
    });
  } else {
    c.fillStyle = n.barvy[0][0]; c.beginPath();
    for (let i = 0; i < POCET_B; i++) { if (bVid[i] && !fJaz[i]) c.rect(bPx[i] - rj, bPy[i] - rj, 2 * rj, 2 * rj); }
    c.fill();
  }
  c.globalAlpha = 1;
  [5, 2, 1, 3].forEach(function(f){
    const rr = rj * n.vel[f] * 1.1;
    c.fillStyle = n.barvy[f][0]; c.beginPath();
    for (let i = 0; i < POCET_B; i++) {
      if (!bVid[i] || fJaz[i] !== f) continue;
      c.moveTo(bPx[i] + rr, bPy[i]); c.arc(bPx[i], bPy[i], rr, 0, 6.283185);
    }
    c.fill();
  });
}

/* ---------- velikost a přiblížení ---------- */
const desktop = window.matchMedia("(min-width: 921px)");
/* tablet a menší notebook (uživatel 29. 9. 2026): otevřená karta nahradí seznam vpravo, glóbus dostane celou levou část */
const tabletKarta = window.matchMedia("(min-width: 921px) and (max-width: 1400px)");
function kartaVpravo(){ return tabletKarta.matches && !$("karta").hidden && !cekaNaDruhy; }   // při výběru druhého jazyka ke srovnání musí být seznam vidět
function spoctiPosun(){
  const karta = $("karta");
  if (desktop.matches && karta.hidden && (cesta || putovani)) {   /* panel cesty slova / putování vpravo: glóbus do volné plochy vlevo */
    const pan = $(putovani ? "putovani-panel" : "cesta-panel"), volno = pan.hidden ? sirka : pan.offsetLeft - 10;
    posunCil = Math.max(-sirka * 0.22, Math.min(0, volno / 2 - sirka / 2)); return;
  }
  if (!desktop.matches || karta.hidden) { posunCil = 0; return; }
  if (kartaVpravo()) { posunCil = Math.max(-sirka * 0.3, Math.min(0, (karta.offsetLeft - 10) / 2 - sirka / 2)); return; }
  const pravy = karta.offsetLeft + karta.offsetWidth + 10;
  posunCil = Math.max(0, Math.min(sirka * 0.2, pravy + polomerZaklad * 0.88 - sirka / 2));
}
function nastavPlatno(c, pomer){
  c.width = Math.round(sirka * pomer); c.height = Math.round(vyska * pomer);
}
function zmer(){
  const r = platno.getBoundingClientRect();
  sirka = Math.max(1, Math.round(r.width)); vyska = Math.max(1, Math.round(r.height));
  /* rasterizace 2D roste s plochou – u velkého plátna stačí nižší hustota pixelů */
  dpr = Math.min(window.devicePixelRatio || 1, sirka * vyska > 620000 ? 1.35 : 1.75);
  [platno, podklad, platnoPopisky].forEach(function(c){ nastavPlatno(c, dpr); });
  nastavPlatno(platnoGl, gl ? Math.min(window.devicePixelRatio || 1, 2) : dpr);
  [ctx, ctxPodklad, ctxPopisky, ctxBody].forEach(function(c){ if (c) c.setTransform(dpr, 0, 0, dpr, 0, 0); });
  /* na počítači leží lišta přes spodek plátna: glóbus se vejde nad ni (dřív ho lišta zakrývala) */
  const dok = desktop.matches ? $("dok").offsetHeight + 30 : 26;   // na telefonu místo pro řádek „vidíš … jazyků“
  /* pod koulí je místo na stín (sahá do 1,26 r pod střed), proto je koule o kus menší a výš */
  polomerZaklad = Math.max(40, Math.min(sirka / 2 - 18, (vyska - dok - 30) / 2.26));
  stredY = (vyska - dok - polomerZaklad * 0.26) / 2 + 6;
  spoctiPosun(); posun = posunCil;
  uplatniZoom();
}
let zobrazenyZoom = "";
let uvod = null, uvodK = 1, casSnimku = 0;
const trpyt = {naposled: 0};
function uplatniZoom(){
  polomer = polomerZaklad * zoom * uvodK;
  proj.scale(polomer).translate([sirka / 2 + posun, stredY]);
  potrebaKresli = true;
  const txt = cislo(Math.max(1, zoom), 1) + "×";
  if (txt !== zobrazenyZoom) {
    zobrazenyZoom = txt;
    $("zoom-hod").textContent = txt;
    $("tl-oddal").disabled = zoom <= 1.001;
    $("tl-priblizi").disabled = zoom >= ZOOM_MAX - 0.001;
  }
}
function nastavZoom(z){
  const novy = Math.max(1, Math.min(ZOOM_MAX, z));
  if (Math.abs(novy - zoom) < 0.0005) return;
  prechod = null; zoom = novy; uplatniZoom();
}
function plynulyZoom(z){
  const cil = Math.max(1, Math.min(ZOOM_MAX, z));
  if (bezPohybu.matches) { zoom = cil; uplatniZoom(); return; }
  prechod = {z: rot.slice(), k: rot.slice(), z2: zoom, k2: cil, zac: performance.now(), delka: 380};
}
/* jak blízko přiblížit, aby byl vidět celý jazyk */
function zoomProJazyk(j){
  const s = j.stred;
  let max = 0;
  j.ob.forEach(function(o){ max = Math.max(max, d3.geoDistance(s, [o[0], o[1]]) + o[2] * 1.3 * R); });
  j.zeme.forEach(function(nazev){
    const f = ZEME_PODLE_JMENA[nazev], g = f && f.geometry;
    if (!g) return;
    const kruhy = g.type === "Polygon" ? g.coordinates : g.type === "MultiPolygon" ? [].concat.apply([], g.coordinates) : [];
    kruhy.forEach(function(r){ for (let i = 0; i < r.length; i += 2) { const d = d3.geoDistance(s, r[i]); if (d > max) max = d; } });
  });
  if (!max) return 3.2;
  return Math.max(1, Math.min(3.2, 0.8 / Math.max(Math.sin(Math.min(max, 1.45)), 0.02)));
}

/* ---------- podklad: atmosféra, moře, pevnina, území vybraného jazyka, hranice ---------- */
/* koule s atmosférou a stín koule se při otáčení nemění – kreslí se jednou do zásoby a pak se jen kopírují */
const koule = {platno: null, stin: null, klic: "", kandidat: ""};
const kruh = globusOk ? d3.geoCircle() : null;
function kresliStin(c, cx, cy, r){          /* koule k okraji tmavne, ať vypadá kulatě */
  let g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.15, cx, cy, r);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, barvy["stin-koule"]);
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 6.283185); c.fill();
  /* odlesk světla vlevo nahoře: ve dne slunce, v noci jen slabý nádech */
  g = c.createRadialGradient(cx - r * 0.42, cy - r * 0.46, 0, cx - r * 0.42, cy - r * 0.46, r * 0.62);
  g.addColorStop(0, denni ? "rgba(255,255,255,.55)" : "rgba(150,210,255,.10)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 6.283185); c.fill();
}
function kresliUzemi(c){                    /* území vybraného jazyka jednou oranžovou (--uzemi): barva rodiny by na modrém moři splývala */
  if (dotazSkupina && dotazSkupina.staty) {  /* státy z odpovědi AI (žebříček): podbarvené stejně jako kliknutá země */
    c.beginPath(); dotazSkupina.staty.forEach(function(f){ cestaPodklad(f); });
    c.globalAlpha = 0.3; c.fillStyle = barvy.uzemi || barvy.cyan; c.fill(); c.globalAlpha = 0.95;
    c.lineWidth = 2; c.strokeStyle = barvy.uzemi || barvy.cyan; c.stroke(); c.globalAlpha = 1;
  }
  if (zeme) {                               /* kliknutá země: podbarvená a obtažená, dokud je otevřené její okno */
    c.beginPath(); cestaPodklad(zeme.f);
    c.globalAlpha = 0.3; c.fillStyle = barvy.uzemi || barvy.cyan; c.fill(); c.globalAlpha = 0.95;
    c.lineWidth = 2; c.strokeStyle = barvy.uzemi || barvy.cyan; c.stroke(); c.globalAlpha = 1;
  }
  if (!vybrany || vybrany.typ !== "atlas") return;
  const barva = barvy.uzemi || barvaVyberu(), p = odhaleni(casSnimku);
  if (!p) return;                           // ještě se letí
  c.save();
  if (p < 1) {                              /* území se rozlévá od domovské tečky jako vlna */
    const h = BOD_ATLASU[vybrany.id], stred = h >= 0 ? [B[h][1], B[h][2]] : vybrany.stred;
    c.beginPath(); cestaPodklad(kruh.center(stred).radius(3 + 110 * (1 - Math.pow(1 - p, 3)))()); c.clip();
  }
  if (vybrany.zeme.length) {
    c.beginPath();
    vybrany.zeme.forEach(function(n){ const f = ZEME_PODLE_JMENA[n]; if (f) cestaPodklad(f); });
    c.globalAlpha = 0.9; c.fillStyle = barva; c.fill(); c.globalAlpha = 1;
  }
  if (vybrany.ob.length) {                  /* areál: kruhy oříznuté na pevninu, s měkkým okrajem */
    c.save();
    c.beginPath(); cestaPodklad(SOUS); c.clip();
    c.fillStyle = barva;
    c.globalAlpha = 0.35; c.beginPath();
    vybrany.ob.forEach(function(o){ cestaPodklad(kruh.center([o[0], o[1]]).radius(o[2] * 1.75)()); });
    c.fill();
    c.globalAlpha = 0.9; c.beginPath();
    vybrany.ob.forEach(function(o){ cestaPodklad(kruh.center([o[0], o[1]]).radius(o[2] * 1.3)()); });
    c.fill();
    c.restore();
  }
  c.restore();
}
/* glóbus se vznáší nad hladkou plochou a vrhá na ni měkký stín (přání uživatele 25. 9. 2026: „stín, bez mřížky“).
   Kreslí se do zásoby spolu s koulí; při přiblížení plocha i stín zmizí (koule pak vyplní scénu). */
function kresliPlochu(c, cx, cy, r){
  const a = Math.max(0, Math.min(1, (1.5 - r / Math.max(1, polomerZaklad)) / 0.5));
  if (!a) return;
  c.save(); c.globalAlpha = a;
  const hy = cy + r * 0.55;                                      // odkud plocha začíná (linku obzoru uživatel nechtěl)
  let g;
  if (desktop.matches) {                  // na telefonu je plátno úzké a plocha by vypadala jako šedý obdélník: jen stín
  g = c.createLinearGradient(0, hy, 0, vyska);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.3, barvy.podlaha); g.addColorStop(0.75, barvy["podlaha-2"]); g.addColorStop(1, "rgba(0,0,0,0)");   // k okraji plátna vybledne (na telefonu nekončí hranou)
  c.fillStyle = g; c.fillRect(0, hy, sirka, vyska - hy);
  }
  const sy = cy + r * 1.14, sw = r * 0.95;                       // měkký stín: kruhový přechod zploštělý do elipsy
  c.translate(cx, sy); c.scale(1, 0.12);
  g = c.createRadialGradient(0, 0, 0, 0, 0, sw);
  g.addColorStop(0, barvy["stin-plochy"]); g.addColorStop(0.55, barvy["stin-plochy-2"]); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, sw, 0, 6.283185); c.fill();
  c.restore();
}
function kresliKouli(c, cx, cy, r){
  if (!bezPlochy) kresliPlochu(c, cx, cy, r);    // při převrácení glóbu (sedm kliknutí na logo) bez plochy a stínu
  let g = c.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.36);
  g.addColorStop(0, barvy.atmosfera); g.addColorStop(0.35, barvy.atmosfera2); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.36, 0, 6.283185); c.fill();
  g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, barvy.koule1); g.addColorStop(1, barvy.koule2);
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 6.283185); c.fill();
  c.beginPath(); c.arc(cx, cy, r, 0, 6.283185); c.strokeStyle = barvy["okraj-koule"]; c.lineWidth = 1.2; c.stroke();
}
function kresliPodklad(){
  const c = ctxPodklad, cx = sirka / 2 + posun, cy = stredY, r = polomer;
  const klic = [podklad.width, podklad.height, cx.toFixed(1), r.toFixed(1)].join();
  if (koule.klic !== klic && koule.kandidat === klic) {       // při plynulém přibližování se zásoba nevyplatí
    if (!koule.platno) koule.platno = document.createElement("canvas");
    koule.platno.width = podklad.width; koule.platno.height = podklad.height;
    const k = koule.platno.getContext("2d"); k.setTransform(dpr, 0, 0, dpr, 0, 0);
    kresliKouli(k, cx, cy, r);
    if (!koule.stin) koule.stin = document.createElement("canvas");
    koule.stin.width = podklad.width; koule.stin.height = podklad.height;
    const st = koule.stin.getContext("2d"); st.setTransform(dpr, 0, 0, dpr, 0, 0);
    kresliStin(st, cx, cy, r); koule.klic = klic;
  }
  koule.kandidat = klic;
  c.clearRect(0, 0, sirka, vyska);
  if (koule.klic === klic) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(koule.platno, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  } else kresliKouli(c, cx, cy, r);
  c.lineWidth = 1;
  if (relief.hotovo && relief.gl.isContextLost()) {   // pojistka, kdyby událost o ztrátě kontextu nepřišla
    relief.hotovo = false; relief.gl = null; relief.platno = null; koule.klic = "";
    if (relief.pokusy++ < 3) setTimeout(pripravRelief, 1500);
  }
  if (relief.hotovo) {                 /* reliéf nahradí plochou kouli i pevninu */
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(kresliRelief(cx, cy, r), 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.beginPath(); cestaPodklad(sit); c.strokeStyle = barvy.sit; c.stroke();
  } else {
    c.beginPath(); cestaPodklad(sit); c.strokeStyle = barvy.sit; c.stroke();
    c.beginPath(); cestaPodklad(SOUS); c.fillStyle = barvy.pevnina; c.fill();
  }
  kresliUzemi(c);
  if (zoom >= 1.4) {                   /* hranice států až při přiblížení – z dálky by jen rušily */
    c.beginPath(); ZEME.forEach(function(f){ cestaPodklad(f); });
    c.strokeStyle = "rgba(" + barvy.hranice + "," + Math.min(0.4, (zoom - 1.4) * 0.14).toFixed(3) + ")"; c.lineWidth = 0.8; c.stroke();
  }
  if (!relief.hotovo) { c.beginPath(); cestaPodklad(SOUS); c.strokeStyle = barvy.pobrezi; c.lineWidth = 0.9; c.stroke(); }
  if (koule.klic === klic) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(koule.stin, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  } else kresliStin(c, cx, cy, r);
}

/* ---------- jména jazyků malým písmem, bez překrývání ---------- */
const POPISKY_OD = 2, POPISKU_MAX = 450, BUNKA = 4;
let popiskyZapnute = false;   // výchozí vypnuté (uživatel 28. 9. 2026: v Evropě se jména překrývala)
function nastavPopisky(zapnout){
  popiskyZapnute = !!zapnout;
  $("tl-jmena").setAttribute("aria-pressed", popiskyZapnute ? "true" : "false");

  popiskyZmeneny = true;
}
$("tl-jmena").addEventListener("click", function(){
  nastavPopisky(!popiskyZapnute);
  try { localStorage.setItem("atlas-jmena", popiskyZapnute ? "1" : "0"); } catch (e) {}   // pamatuje se jen volba člověka (dřívější klíč atlas-popisky ukládal i výchozí stav)
});
const poradiPopisku = new Int32Array(POCET_B);   // napřed jazyky z atlasu, pak ostatní
(function(){ let k = 0;
  for (let i = 0; i < POCET_B; i++) if (B[i][5]) poradiPopisku[k++] = i;
  for (let i = 0; i < POCET_B; i++) if (!B[i][5]) poradiPopisku[k++] = i; })();
const sirka10 = new Float32Array(POCET_B);          // šířka popisku při písmu 10 px
const PISMO = "px Outfit, system-ui, sans-serif";
function zmerPopisky(){
  if (!ctxPopisky) return;
  ctxPopisky.save(); ctxPopisky.font = "600 10" + PISMO;
  for (let i = 0; i < POCET_B; i++) sirka10[i] = ctxPopisky.measureText(jmenoBodu(i)).width;
  ctxPopisky.restore(); popiskyZmeneny = true;
}
let obsazeno = new Uint8Array(0);
const umisteno = [];
let dulezite = [];                                   // vybraný jazyk a příbuzní: popisek mají i bez přiblížení
function kresliPopisky(){
  const c = ctxPopisky;
  c.clearRect(0, 0, sirka, vyska);
  if (eu || cesta) return;       // v režimu EU mají jména jen jazyky se zlatou hvězdičkou
  const vsechny = popiskyZapnute && zoom >= POPISKY_OD;   // vybraný jazyk a jeho příbuzní mají jméno i s vypnutými jmény
  if (!vsechny && !dulezite.length) return;
  const vel = Math.min(11.5, 9.5 + Math.max(0, zoom - POPISKY_OD) * 0.4);
  const k = vel / 10, vys = vel + 3, rb = velikosti().jaz * 0.25;
  const cw = Math.ceil(sirka / BUNKA) + 1, ch = Math.ceil(vyska / BUNKA) + 1;
  if (obsazeno.length < cw * ch) obsazeno = new Uint8Array(cw * ch); else obsazeno.fill(0, 0, cw * ch);
  umisteno.length = 0;
  const zkus = function(i, vetsi){
    if (!bVid[i] || (eu && EU_BOD[i])) return;       // jazyky EU mají jméno u zlaté hvězdičky
    const kk = vetsi ? k * 1.18 : k, w = sirka10[i] * kk, x = bPx[i] + (vetsi ? 23 : rb + 4), y = bPy[i];
    if (x < 2 || y < vys || y > vyska - vys || x + w > sirka - 2) return;
    const x0 = Math.max(0, ((bPx[i] - rb - 2) / BUNKA) | 0), x1 = ((x + w + 3) / BUNKA) | 0;
    const y0 = ((y - vys / 2) / BUNKA) | 0, y1 = ((y + vys / 2) / BUNKA) | 0;
    for (let yy = y0; yy <= y1; yy++) { const r = yy * cw; for (let xx = x0; xx <= x1; xx++) if (obsazeno[r + xx]) return; }
    for (let yy = y0; yy <= y1; yy++) { const r = yy * cw; for (let xx = x0; xx <= x1; xx++) obsazeno[r + xx] = 1; }
    umisteno.push(i, x, y, vetsi ? 1 : 0);
  };
  dulezite.forEach(function(i, n){ zkus(i, (n === 0 && zakladJaz[i] === 1) || (srovnani && srovnani.b.i === i)); });   // u kroužku druhého jazyka odsazené
  if (vsechny) for (let q = 0; q < POCET_B && umisteno.length < POPISKU_MAX * 4; q++) zkus(poradiPopisku[q], false);
  c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 3; c.strokeStyle = barvy["popisek-lem"]; c.fillStyle = barvy.popisek;
  [0, 1].forEach(function(velky){
    c.font = (velky ? "700 " + (vel * 1.18).toFixed(1) : "600 " + vel.toFixed(1)) + PISMO;
    for (let n = 0; n < umisteno.length; n += 4) if (umisteno[n + 3] === velky) c.strokeText(jmenoBodu(umisteno[n]), umisteno[n + 1], umisteno[n + 2]);
    for (let n = 0; n < umisteno.length; n += 4) if (umisteno[n + 3] === velky) c.fillText(jmenoBodu(umisteno[n]), umisteno[n + 1], umisteno[n + 2]);
  });
}

let videtJazyku = 0;
function spocitejBody(){
  const l0 = -rot[0] * R, f0 = -rot[1] * R, sf0 = Math.sin(f0), cf0 = Math.cos(f0);
  const cx = sirka / 2 + posun, cy = stredY;
  let n = 0;
  for (let i = 0; i < POCET_B; i++) {
    if (skryty[i] || BEZ_POLOHY[i]) { bVid[i] = 0; continue; }
    const dl = bLon[i] - l0, cdl = Math.cos(dl);
    if (bSinLat[i] * sf0 + bCosLat[i] * cf0 * cdl <= 0.002) { bVid[i] = 0; continue; }
    const x = cx + polomer * (bCosLat[i] * Math.sin(dl)), y = cy - polomer * (cf0 * bSinLat[i] - sf0 * bCosLat[i] * cdl);
    bPx[i] = x; bPy[i] = y;
    bVid[i] = 1;
    if (x > -4 && x < sirka + 4 && y > -4 && y < vyska + 4) n++;
  }
  videtJazyku = n;
}

/* ---------- HUD: souřadnice středu pohledu a počet světélek na očích ---------- */
function souradnice(lon, lat){
  lon = ((lon % 360) + 540) % 360 - 180;
  return cislo(Math.abs(lat), 1) + "°\u00a0" + T.strany[lat >= 0 ? 0 : 1] + " · " + cislo(Math.abs(lon), 1) + "°\u00a0" + T.strany[lon >= 0 ? 2 : 3];
}
const hudSouradnice = $("hud-souradnice"), hudStav = $("hud-stav");
let hudTxt = "", hudTxt2 = "";
function obnovHud(){
  const a = souradnice(-rot[0], -rot[1]), b = t("hudVidet", {n: cislo(videtJazyku), m: cislo(povolenych)});
  if (a !== hudTxt) { hudTxt = a; hudSouradnice.textContent = a; }
  if (b !== hudTxt2) { hudTxt2 = b; hudStav.textContent = b; }
}

/* ---------- oblouky k příbuzným ---------- */
let oblouky = [];                  // každý: body jako jednotkové vektory + výška nad povrchem
function vektor(lon, lat){ const f = lat * R, l = lon * R; return [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)]; }
function oblouk(a, b){
  const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), om = Math.acos(d), so = Math.sin(om);
  if (om < 0.004 || om > 3.1) return null;
  const kroku = Math.max(12, Math.min(64, Math.round(om * 40))), zdvih = Math.min(0.34, 0.22 * om), body = [];
  for (let k = 0; k <= kroku; k++) {
    const t2 = k / kroku, s1 = Math.sin((1 - t2) * om) / so, s2 = Math.sin(t2 * om) / so;
    body.push([a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2, 1 + zdvih * Math.sin(Math.PI * t2)]);
  }
  return body;
}
function nastavOblouky(odkud, kam){
  const a = vektor(odkud[0], odkud[1]);
  oblouky = kam.map(function(i){ return oblouk(a, vektor(B[i][1], B[i][2])); }).filter(Boolean);
}
/* příbuzní podle stromu Glottologu: čím hlubší společný předek, tím bližší */
function pribuzniBodu(i, jenAtlas, max){
  const u0 = radek(i)[2];
  if (!(u0 >= 0) || BEZ_RODU.has(B[i][3])) return [];   // umělé jazyky apod. spolu příbuzné nejsou
  const hloubka = new Map(), retez = [];
  for (let u = u0; u >= 0; u = PD.nad[u]) retez.push(u);
  retez.forEach(function(u, k){ hloubka.set(u, retez.length - k); });
  const kand = [], fam = B[i][3];
  for (let k = 0; k < POCET_B; k++) {
    if (k === i || B[k][3] !== fam || skryty[k]) continue;
    if (jenAtlas && (!B[k][5] || B[k][5] === B[i][5] || !PODLE_ID[B[k][5]])) continue;
    let u = radek(k)[2];
    while (u >= 0 && !hloubka.has(u)) u = PD.nad[u];
    if (u < 0) continue;
    kand.push([k, hloubka.get(u), -(bCosLat[i] * bCosLat[k] * Math.cos(bLon[i] - bLon[k]) + bSinLat[i] * bSinLat[k])]);
  }
  kand.sort(function(a, b){ return b[1] - a[1] || a[2] - b[2]; });
  return kand.slice(0, max).map(function(x){ return x[0]; });
}

/* ---------- popředí: oblouky a zaměřovač ---------- */
function svetylko(barva, vel){
  const c = document.createElement("canvas"); c.width = c.height = vel;
  const g = c.getContext("2d"), r = vel / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.2, barva); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, vel, vel); return c;
}
let SVETLA = null;
function kresliPopredi(cas){
  const c = ctx, cx = sirka / 2 + posun, cy = stredY;
  c.clearRect(0, 0, sirka, vyska);
  if (!SVETLA) SVETLA = {bila: svetylko(denni ? "rgba(10,119,173,.55)" : "rgba(255,255,255,.9)", 32)};
  const skladani = denni ? "source-over" : "lighter";

  const l0 = -rot[0] * R, f0 = -rot[1] * R, sf0 = Math.sin(f0), cf0 = Math.cos(f0), cl0 = Math.cos(l0), sl0 = Math.sin(l0);
  const vb = barvaVyberu();
  const promitni = function(v, vysl){
    const e = v[0] * cl0 + v[1] * sl0, x = v[1] * cl0 - v[0] * sl0, y = cf0 * v[2] - sf0 * e, z = sf0 * v[2] + cf0 * e;
    vysl[0] = cx + x * polomer * v[3]; vysl[1] = cy - y * polomer * v[3];
    return z > 0 || (x * x + y * y) * v[3] * v[3] > 1;     // nad povrchem je vidět i kousek za okrajem
  };
  const p = [0, 0], q = [0, 0];
  const od = odhaleniOd < 0 ? -1 : odhaleniOd;
  oblouky.forEach(function(body, k){
    const podil = od < 0 ? 0 : bezPohybu.matches || !od ? 1 : Math.max(0, Math.min(1, (cas - od - 250 - k * 150) / 480));
    if (!podil) return;
    const konec = Math.max(1, Math.round(podil * (body.length - 1)));
    promitni(body[0], p); promitni(body[konec], q);
    const gr = c.createLinearGradient(p[0], p[1], q[0], q[1]);
    gr.addColorStop(0, vb); gr.addColorStop(1, barvy.fialova);
    [[6, 0.16], [1.6, 0.95]].forEach(function(s){
      c.beginPath();
      let kresli = false;
      for (let n = 0; n <= konec; n++) {
        const vid = promitni(body[n], p);
        if (vid) { if (kresli) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
        kresli = vid;
      }
      c.globalAlpha = s[1]; c.lineWidth = s[0]; c.strokeStyle = gr; c.lineCap = "round"; c.stroke();
    });
    c.globalAlpha = 1;
    if (podil < 1) {                  // hlava letícího oblouku
      if (promitni(body[konec], p)) { c.globalCompositeOperation = skladani; c.drawImage(SVETLA.bila, p[0] - 12, p[1] - 12, 24, 24); c.globalCompositeOperation = "source-over"; }
    } else if (!bezPohybu.matches) {
      const f = ((cas * 0.00042) + k * 0.19) % 1, b = body[Math.floor(f * (body.length - 1))];
      if (promitni(b, p)) { c.globalCompositeOperation = skladani; c.drawImage(SVETLA.bila, p[0] - 10, p[1] - 10, 20, 20); c.globalCompositeOperation = "source-over"; }
    }
  });

  if (cesta) {                          /* cesta slova: oblouky jeden po druhém od výchozího jazyka, u tečky tvar slova */
    const cc = barvy.cervena, obsazene = [];
    cesta.kroky.forEach(function(x){ const v = x.v; if (sf0 * v[2] + cf0 * (v[0] * cl0 + v[1] * sl0) > 0.02) { promitni(v, q); obsazene.push([q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6]); } });
    cesta.kroky.forEach(function(x){
      const t0 = cesta.od < 0 ? -1 : bezPohybu.matches || !cesta.od ? 1e9 : cas - cesta.od - x.start;
      if (t0 < 0) return;
      if (x.oblouk) {
        const body = x.oblouk, podil = Math.min(1, t0 / CESTA_OBLOUK), konec = Math.max(1, Math.round(podil * (body.length - 1)));
        if (x.k.jistota === "sporna") c.setLineDash([5, 5]);
        [[6, 0.16], [2, 0.95]].forEach(function(st){
          c.beginPath(); let kresli = false;
          for (let n = 0; n <= konec; n++) { const vid = promitni(body[n], p); if (vid) { if (kresli) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } kresli = vid; }
          c.globalAlpha = st[1]; c.lineWidth = st[0]; c.strokeStyle = cc; c.lineCap = "round"; c.stroke();
        });
        c.setLineDash([]); c.globalAlpha = 1;
        if (podil < 1 && promitni(body[konec], p)) { c.globalCompositeOperation = skladani; c.drawImage(SVETLA.bila, p[0] - 12, p[1] - 12, 24, 24); c.globalCompositeOperation = "source-over"; }
      }
      const t1 = t0 - (x.oblouk ? CESTA_OBLOUK : 0);
      if (t1 < 0) return;
      const v = x.v;
      if (sf0 * v[2] + cf0 * (v[0] * cl0 + v[1] * sl0) <= 0.02) return;
      promitni(v, p);
      const vstup = Math.min(1, t1 / 300), e = 1 + 2.7 * Math.pow(vstup - 1, 3) + 1.7 * Math.pow(vstup - 1, 2);
      c.beginPath(); c.arc(p[0], p[1], Math.max(0.1, 5.5 * e), 0, 6.283185);
      c.fillStyle = cc; c.fill(); c.lineWidth = 2; c.strokeStyle = barvy["popisek-lem"]; c.stroke();
      if (vstup < 1) return;
      /* popisek: tvar slova tučně, pod ním jazyk; místo, kde nic nepřekrývá */
      const tvar = x.k.tvar, jaz = x.jazyk;
      c.textBaseline = "middle"; c.lineJoin = "round";
      c.font = "700 13" + PISMO; const w1 = c.measureText(tvar).width;
      c.font = "500 10.5" + PISMO; const w2 = c.measureText(jaz).width, w = Math.max(w1, w2);
      /* napřed tvar i jazyk, když se nevejdou, jen tvar; co se nevejde vůbec, se nekreslí (celé je to v panelu) */
      const zkus = function(sJazykem){
        const ww = sJazykem ? w : w1, vy = sJazykem ? 22 : 8;
        const moznosti = [[p[0] + 11, p[1] - (sJazykem ? 7 : 0)], [p[0] - 11 - ww, p[1] - (sJazykem ? 7 : 0)], [p[0] - ww / 2, p[1] - (sJazykem ? 32 : 17)], [p[0] - ww / 2, p[1] + 16]];
        for (let m2 = 0; m2 < moznosti.length; m2++) {
          const tx0 = moznosti[m2][0], ty = moznosti[m2][1], box = [tx0 - 3, ty - 9, tx0 + ww + 3, ty + vy];
          if (obsazene.some(function(o){ return box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]; })) continue;
          obsazene.push(box);
          c.font = "700 13" + PISMO; c.lineWidth = 3.4; c.strokeStyle = barvy["popisek-lem"]; c.strokeText(tvar, tx0, ty); c.fillStyle = barvy.popisek; c.fillText(tvar, tx0, ty);
          if (sJazykem) { c.font = "500 10.5" + PISMO; c.lineWidth = 3; c.strokeText(jaz, tx0, ty + 14); c.fillStyle = barvy.text2 || barvy.popisek; c.fillText(jaz, tx0, ty + 14); }
          return true;
        }
        return false;
      };
      if (!zkus(true)) zkus(false);
    });
  }
  if (typVlastnost === PISMO_K && !putovani && !cesta) kresliPismaSveta(c, promitni); else pismaStitky = [];
  if (putovani) kresliPutovani(c, cas, promitni);
  if (eu) {                             /* zlaté hvězdičky jazyků EU, vyskakují jedna po druhé */
    const obsazene = [];
    c.font = "700 11.5" + PISMO; c.textBaseline = "middle"; c.lineJoin = "round";
    EU.forEach(function(x, k){
      x.sx = -1;
      const v = x.v;
      if (sf0 * v[2] + cf0 * (v[0] * cl0 + v[1] * sl0) <= 0.03) return;
      const vstup = eu.od < 0 ? 0 : bezPohybu.matches || !eu.od ? 1 : Math.max(0, Math.min(1, (cas - eu.od - k * 55) / 420));
      if (!vstup) return;
      promitni(v, p);
      x.sx = p[0]; x.sy = p[1];
      const e = 1 + 2.7 * Math.pow(vstup - 1, 3) + 1.7 * Math.pow(vstup - 1, 2);     // mírné přeskočení
      const r = 8 * e;
      c.beginPath();
      for (let n = 0; n < 10; n++) {
        const rr = n % 2 ? r * 0.42 : r, a = -Math.PI / 2 + n * Math.PI / 5 + (1 - vstup) * 2.4;
        if (n) c.lineTo(p[0] + rr * Math.cos(a), p[1] + rr * Math.sin(a)); else c.moveTo(p[0] + rr * Math.cos(a), p[1] + rr * Math.sin(a));
      }
      c.closePath();
      if (eu.druh === "evropa") { c.fillStyle = barvy.cervena; c.fill(); c.lineWidth = 1.6; c.strokeStyle = barvy["popisek-lem"]; c.stroke(); }   // barvy vlajky EU patří jen EU
      else { c.fillStyle = "#FFCC00"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = "#003399"; c.stroke(); }
      if (vstup < 1) return;
      const jm = PODLE_ID[x.id].n, w = c.measureText(jm).width;
      const moznosti = [[p[0] + 12, p[1]], [p[0] - 12 - w, p[1]], [p[0] - w / 2, p[1] - 16], [p[0] - w / 2, p[1] + 16]];
      for (let m2 = 0; m2 < moznosti.length; m2++) {
        const tx0 = moznosti[m2][0], ty = moznosti[m2][1], box = [tx0 - 3, ty - 8, tx0 + w + 3, ty + 8];
        if (obsazene.some(function(o){ return box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]; })) continue;
        obsazene.push(box);
        c.lineWidth = 3.2; c.strokeStyle = barvy["popisek-lem"]; c.strokeText(jm, tx0, ty);
        c.fillStyle = barvy.popisek; c.fillText(jm, tx0, ty);
        break;
      }
    });
  }
  if (srovnani && !(srovnani.b.i >= 0 && BEZ_POLOHY[srovnani.b.i])) {   /* druhý jazyk srovnání: kroužek v jeho barvě */
    const v = vektor(srovnani.b.lon, srovnani.b.lat); v.push(1);
    if (sf0 * v[2] + cf0 * (v[0] * cl0 + v[1] * sl0) > 0.02) {
      promitni(v, p);
      c.beginPath(); c.arc(p[0], p[1], 10, 0, 6.283185);
      c.lineWidth = 4; c.strokeStyle = barvy["zamerovac-lem"]; c.stroke();
      c.lineWidth = 2; c.strokeStyle = srovnani.b.sk && srovnani.b.sk !== srovnani.a.sk ? barvy["r-" + srovnani.b.sk] : barvy.fialova; c.stroke();
    }
  }
  if (vybrany && !vybrany.bezPolohy) {  /* zaměřovač na vybraném místě */
    const hlavni = vybrany.typ === "atlas" ? BOD_ATLASU[vybrany.id] : vybrany.i;    // zaměřovač na domovské tečce jazyka
    const v = hlavni >= 0 ? vektor(B[hlavni][1], B[hlavni][2]) : vektor(vybrany.stred[0], vybrany.stred[1]); v.push(1);
    const e = v[0] * cl0 + v[1] * sl0;
    if (sf0 * v[2] + cf0 * e > 0.02) {
      promitni(v, p);
      const x = p[0], y = p[1];
      const faze = pulsDo > cas && !bezPohybu.matches ? ((cas % 1400) / 1400) : 0;
      if (faze) {
        c.beginPath(); c.arc(x, y, 10 + faze * 26, 0, 6.283185);
        c.strokeStyle = vb; c.globalAlpha = 1 - faze; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1;
      }
      c.globalCompositeOperation = skladani; c.drawImage(SVETLA.bila, x - 12, y - 12, 24, 24); c.globalCompositeOperation = "source-over";
      c.beginPath(); c.arc(x, y, 10, 0, 6.283185);
      c.lineWidth = 4; c.strokeStyle = barvy["zamerovac-lem"]; c.stroke();
      c.lineWidth = 2; c.strokeStyle = vb; c.stroke();
      c.beginPath();
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function(d){ c.moveTo(x + d[0] * 13, y + d[1] * 13); c.lineTo(x + d[0] * 19, y + d[1] * 19); });
      c.lineWidth = 1.6; c.stroke();
    }
  }
}
/* okrasný pohyb (světla na obloucích, obvod karty) po chvíli bez dotyku usne – šetří baterii */
let zivoDo = 0, spi = false;
function ozivit(){ zivoDo = performance.now() + 20000; }
function animujePopredi(cas){
  if (bezPohybu.matches) return false;
  return pulsDo > cas || (cas < zivoDo && oblouky.length > 0) || (odhaleniOd > 0 && cas - odhaleniOd < 1400) ||
    (eu && (eu.od < 0 || (eu.od > 0 && cas - eu.od < EU.length * 55 + 700))) ||
    (cesta && (cesta.od < 0 || (cesta.od > 0 && cas - cesta.od < cesta.konec + 800))) || !!(putovani && putovani.hraje);
}

/* ---------- hvězdné nebe za stránkou (kreslí se jen při změně velikosti) ---------- */
function kresliHvezdy(){
  const hv = $("hvezdy"), w = window.innerWidth, h = window.innerHeight, d = Math.min(window.devicePixelRatio || 1, 2);
  hv.width = Math.round(w * d); hv.height = Math.round(h * d);
  const g = hv.getContext("2d"); if (!g) return;
  g.setTransform(d, 0, 0, d, 0, 0);
  if (denni) return;                   // ve dne hvězdy nesvítí
  let semeno = 11;
  const nahoda = function(){ semeno = (semeno * 16807) % 2147483647; return semeno / 2147483647; };
  const pocet = Math.min(900, Math.round(w * h / 2400));
  for (let i = 0; i < pocet; i++) {
    const x = nahoda() * w, y = nahoda() * h, velka = nahoda() > 0.94;
    g.globalAlpha = 0.18 + nahoda() * 0.62;
    g.fillStyle = nahoda() > 0.82 ? "#B9E8FF" : nahoda() > 0.9 ? "#E4D2FF" : "#FFFFFF";
    g.beginPath(); g.arc(x, y, velka ? 1.25 : 0.65, 0, 6.283185); g.fill();
    if (velka) { g.globalAlpha *= 0.25; g.beginPath(); g.arc(x, y, 3.2, 0, 6.283185); g.fill(); }
  }
}
kresliHvezdy();
window.addEventListener("resize", kresliHvezdy);

/* ---------- příznaky teček podle výběru ---------- */
let bodyVybranehoJazyka = [];
function obnovPriznaky(){
  zakladJaz.fill(0);
  dulezite = []; oblouky = [];
  bodyVybranehoJazyka = [];
  if (vybrany && vybrany.typ === "atlas") {
    for (let i = 0; i < POCET_B; i++) if (B[i][5] === vybrany.id) { zakladJaz[i] = 1; bodyVybranehoJazyka.push(i); }
    const hlavni = BOD_ATLASU[vybrany.id], pribuzni = vybrany.pribuzni;
    pribuzni.forEach(function(k){ zakladJaz[k] = 2; });
    if (hlavni >= 0) { dulezite = [hlavni].concat(pribuzni); nastavOblouky([B[hlavni][1], B[hlavni][2]], pribuzni); }
  } else if (vybrany && vybrany.typ === "rejstrik") {
    zakladJaz[vybrany.i] = 1;
    const pribuzni = vybrany.pribuzni;
    pribuzni.forEach(function(k){ zakladJaz[k] = 2; });
    dulezite = [vybrany.i].concat(pribuzni);
    nastavOblouky([B[vybrany.i][1], B[vybrany.i][2]], pribuzni);
  }
  if (srovnani) {                          /* srovnání: jen poloha obou jazyků, žádná čára mezi nimi (přání uživatele) */
    if (vybrany && vybrany.pribuzni) vybrany.pribuzni.forEach(function(k){ if (zakladJaz[k] === 2) zakladJaz[k] = 0; });
    const b = srovnani.b;
    if (b.i >= 0 && !zakladJaz[b.i]) zakladJaz[b.i] = 2;
    oblouky = [];
    dulezite = [srovnani.a.i, b.i].filter(function(i){ return i >= 0; });
  }
  if (zeme) zeme.body.forEach(function(i){ if (!zakladJaz[i]) zakladJaz[i] = 5; });
  if (dotazSkupina) {
    const malo = dotazSkupina.body.length <= 40;    // pár jazyků (žebříček z AI): výrazné tečky se jmény, jinak by v moři teček zapadly
    dotazSkupina.body.forEach(function(i){ if (!zakladJaz[i]) zakladJaz[i] = malo ? 2 : 5; });
    if (malo && !dulezite.length) dulezite = dotazSkupina.body.slice();
  }
  if (eu) EU.forEach(function(x){ if (x.i >= 0 && !zakladJaz[x.i]) zakladJaz[x.i] = 5; });
  if (cesta) cesta.kroky.forEach(function(x){ if (!zakladJaz[x.i]) zakladJaz[x.i] = 5; });
  for (let i = 0; i < POCET_B; i++) if (skryty[i] || BEZ_POLOHY[i]) zakladJaz[i] = 4;
  fJaz.set(zakladJaz);
  if (zvyraznenyBod >= 0) fJaz[zvyraznenyBod] = 3;
  if (gl) nahrajPriznaky(glJaz);
  teckyZmeneny = true; popiskyZmeneny = true; potrebaKresli = true;
}
function nastavZvyrazneni(i){
  if (i === zvyraznenyBod) return;
  if (zvyraznenyBod >= 0) fJaz[zvyraznenyBod] = zakladJaz[zvyraznenyBod];
  zvyraznenyBod = i;
  if (i >= 0) fJaz[i] = 3;
  if (gl) nahrajPriznaky(glJaz);
  teckyZmeneny = true;
}

function kresliVse(cas, pohled){
  if (pohled) {
    proj.rotate(rot).translate([sirka / 2 + posun, stredY]).scale(polomer);
    spocitejBody(); kresliPodklad(); obnovHud(); polohaUkazatele();
    teckyZmeneny = true; popiskyZmeneny = true;
  }
  if (teckyZmeneny) { if (gl) kresliBodyGl(); else kresliBody2D(); teckyZmeneny = false; }
  if (popiskyZmeneny) { kresliPopisky(); popiskyZmeneny = false; }
}

/* ---------- pohyb ---------- */
function dlouheDo(a, b){ let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return a + d; }
function letKe(stred, cilZoom){
  const cil = [dlouheDo(rot[0], -stred[0]), Math.max(-80, Math.min(80, -stred[1]))];
  const zc = cilZoom == null ? zoom : Math.max(1, Math.min(ZOOM_MAX, cilZoom));
  if (bezPohybu.matches) { rot = cil; zoom = zc; uplatniZoom(); pulsDo = performance.now() + 2600; odhaleniOd = 0; return; }
  /* daleký let: kamera se cestou oddálí a zase přiblíží, jako letadlo */
  const vzd = d3.geoDistance([-rot[0], -rot[1]], stred);
  const skok = vzd > 0.35 ? Math.min(0.75, 0.32 * vzd) : 0;
  prechod = {z: rot.slice(), k: cil, z2: zoom, k2: zc, zac: performance.now(), delka: 1000 + 650 * Math.min(1, vzd / 2.2), skok: skok};
}
/* dok a panel „Zobrazení“ jezdí se středem glóbu (když karta odsune glóbus doprava) */
let dokX = -1;
function posunDok(){
  if (!desktop.matches) return;
  const w = $("dok").offsetWidth || 400;
  let x = Math.max(w / 2 + 12, Math.min(sirka - w / 2 - 12, sirka / 2 + posun));
  const k = $("karta");                      /* medailony nesmí zajet pod kartu vlevo: řada se odsune doprava, jak to jde */
  if (k && !k.hidden && kartaVpravo()) x = Math.max(w / 2 + 12, Math.min(x, k.offsetLeft - 10 - w / 2));
  else if (k && !k.hidden) x = Math.min(sirka - w / 2 - 12, Math.max(x, k.offsetLeft + k.offsetWidth + 10 + w / 2));
  x = Math.round(x);
  if (x !== dokX) { dokX = x; scena.style.setProperty("--dok-x", x + "px"); }
  hudNadDok(x, w);
}
/* souřadnice a počítadlo „v záběru …“ v dolních rozích: když na ně dojede řada medailonů (odsune ji otevřená karta),
   vyjedou nad ni (dřív ležely přes popisek „Nastavení“) */
function hudNadDok(x, w){
  const hud = $("hud"), dok = $("dok"), vyska = dok.offsetHeight + 12;
  [hudStav, hudSouradnice].forEach(function(el){
    el.classList.remove("nad-dokem");
    if (!desktop.matches || !el.offsetWidth) return;
    const l = hud.offsetLeft + el.offsetLeft, r = l + el.offsetWidth;
    if (r > x - w / 2 - 8 && l < x + w / 2 + 8) { el.classList.add("nad-dokem"); el.style.setProperty("--nad-dokem", vyska + "px"); }
  });
}
/* Nápověda za otazníkem vpravo nahoře: tři kroky (zatoč, přibliž, klikni), které se odškrtávají; po všech třech zmizí.
   Místo bubliny „Klikni na mě“ jedna tečka slabě pulzuje, dokud si člověk poprvé nevybere jazyk. */
const ukazatel = $("ukazatel"), napoveda = $("napoveda"), tlNapoveda = $("tl-napoveda");
let ukazatelBod = -1;
const pamet = function(k){ try { return localStorage.getItem(k); } catch (e) { return null; } };
const zapamatuj = function(k){ try { localStorage.setItem(k, "1"); } catch (e) {} };
function ukazUkazatel(){
  if (pamet("atlas-uvitano") || vybrany || !globusOk) return;
  ukazatelBod = BOD_ATLASU[T.lang] != null ? BOD_ATLASU[T.lang] : BOD_ATLASU.en;
  potrebaKresli = true;
}
function schovejUkazatel(trvale){
  ukazatelBod = -1; ukazatel.hidden = true;
  if (trvale) { zapamatuj("atlas-uvitano"); krokNapovedy("klikni"); }
}
function krokNapovedy(krok){
  if (napoveda.hidden) return;
  const li = napoveda.querySelector('[data-krok="' + krok + '"]');
  if (!li || li.classList.contains("hotovo")) return;
  li.classList.add("hotovo");
  if (napoveda.querySelectorAll("li[data-krok]:not(.hotovo)").length === 0) zavriNapovedu();   // odkaz na návod není krok
}
let mizeniNapovedy = 0;
function otevriNapovedu(){
  clearTimeout(mizeniNapovedy); napoveda.classList.remove("mizi");
  napoveda.querySelectorAll("li.hotovo").forEach(function(li){ li.classList.remove("hotovo"); });
  napoveda.hidden = false; tlNapoveda.setAttribute("aria-expanded", "true");
}
function zavriNapovedu(hned){
  if (napoveda.hidden) return;
  tlNapoveda.setAttribute("aria-expanded", "false");
  if (hned === true || bezPohybu.matches) { napoveda.hidden = true; return; }
  napoveda.classList.add("mizi");            // ať je chvilku vidět poslední odškrtnutí
  mizeniNapovedy = setTimeout(function(){ napoveda.hidden = true; napoveda.classList.remove("mizi"); }, 1100);
}
tlNapoveda.addEventListener("click", function(){ if (napoveda.hidden || napoveda.classList.contains("mizi")) otevriNapovedu(); else zavriNapovedu(true); });
$("napoveda-x").addEventListener("click", function(){ zavriNapovedu(true); });
document.addEventListener("keydown", function(e){ if (e.key === "Escape") zavriNapovedu(true); });
function polohaUkazatele(){
  if (ukazatelBod < 0) return;
  if (!bVid[ukazatelBod]) { ukazatel.hidden = true; return; }
  ukazatel.hidden = false;
  ukazatel.style.transform = "translate(" + bPx[ukazatelBod].toFixed(1) + "px," + bPy[ukazatelBod].toFixed(1) + "px)";
}

/* rozlití území a oblouky začnou až po doletu; -1 = čeká se na přílet */
let odhaleniOd = 0;
const ODHALENI = 950;
function odhaleni(cas){ return odhaleniOd < 0 ? 0 : Math.max(0.001, Math.min(1, (cas - odhaleniOd) / ODHALENI)); }
let posledni = 0, popredBezelo = true;
function smycka(cas){
  requestAnimationFrame(smycka);
  if ((strom && strom.zapnuto) || (brana && !prechodBrany)) { posledni = cas; return; }   // glóbus je schovaný
  let zmena = potrebaKresli;
  const dt = Math.min(64, cas - (posledni || cas));
  if (prechod) {
    const k = Math.max(0, Math.min(1, (cas - prechod.zac) / prechod.delka)), e = plynule(k);
    rot = [prechod.z[0] + (prechod.k[0] - prechod.z[0]) * e, prechod.z[1] + (prechod.k[1] - prechod.z[1]) * e];
    if (prechod.k2 !== prechod.z2 || prechod.skok) {
      zoom = prechod.z2 * Math.pow(prechod.k2 / prechod.z2, e) * Math.exp(-(prechod.skok || 0) * Math.sin(Math.PI * k));
      uplatniZoom();
    }
    if (k >= 1) { const let2 = prechod.delka > 500; prechod = null; if (let2) pulsDo = cas + 2600; if (odhaleniOd < 0) odhaleniOd = cas; if (eu && eu.od < 0) eu.od = cas; if (cesta && cesta.od < 0) cesta.od = cas; }
    zmena = true;
  } else if (autoOtaceni && !tahne) {
    rot[0] = (rot[0] + dt * 0.006 / zoom) % 360;
    zmena = true;
  }
  if (Math.abs(posunCil - posun) > 0.5) {
    posun = bezPohybu.matches ? posunCil : posun + (posunCil - posun) * Math.min(1, dt / 160);
    zmena = true;
  } else if (posun !== posunCil) { posun = posunCil; zmena = true; }
  if (odhaleniOd > 0 && cas - odhaleniOd < ODHALENI + 40) zmena = true;   // území se právě rozlévá
  if (uvod) {                                                            // úvodní přílet z vesmíru
    const k = Math.max(0, Math.min(1, (cas - uvod.od) / uvod.delka)), e = 1 - Math.pow(1 - k, 3);
    uvodK = 0.08 + 0.92 * e; rot[0] = uvod.rot - 150 * (1 - e);
    uplatniZoom(); zmena = true;
    if (k >= 1) { uvod = null; uvodK = 1; uplatniZoom(); ukazUkazatel(); }
  }
  if (trpyt && gl && !denni && !barvit() && !bezPohybu.matches && cas < zivoDo && cas - trpyt.naposled > 60) {
    trpyt.naposled = cas; teckyZmeneny = true;                          // světélka se jemně třpytí
  }
  posledni = cas; casSnimku = cas;
  potrebaKresli = false;
  kresliVse(cas, zmena);
  if (zmena) posunDok();
  const anim = animujePopredi(cas);
  if (spi !== (cas >= zivoDo)) { spi = !spi; scena.classList.toggle("spi", spi); }
  if (zmena || anim || popredBezelo) kresliPopredi(cas);
  popredBezelo = anim;                  // ještě jeden snímek po konci animace, ať nic nezůstane viset
}

/* ---------- 3 · lupa (14. 11. 2026): podržení prstu nebo tlačítka myši (380 ms bez pohybu) ukáže kruhovou lupu
   se zvětšenými tečkami a jmény; tažení ji posouvá, puštění vybere jazyk pod kroužkem uprostřed. Na hustých místech
   (Nová Guinea, Nigérie, Kamerun) se do správné tečky jinak netrefí. Na dotyku je lupa nad prstem, ať ji nezakrývá. ---------- */
const lupa = (function(){
  const NAS = 3.2, VEL = 176;
  let el = null, cv = null, c = null, casovac = 0, x = 0, y = 0, dotyk = false;
  const L = {zap: false};
  function priprav(){
    if (el) return;
    el = prvek("div", "lupa-globu"); el.setAttribute("aria-hidden", "true");
    cv = document.createElement("canvas"); el.appendChild(cv); c = cv.getContext("2d");
    $("scena").appendChild(el);
  }
  function barvaBodu(i, ink){
    if (barvitVitalitu) { const v = vitalitaBodu(i); return v < 0 ? cssVar("--vit-nic") : cssVar("--vit-" + v); }
    if (typVlastnost >= 0 && typTr) { const k = typTr[i]; return k < 0 ? cssVar("--typ-nic") : cssVar(typBarvy(typVl(typVlastnost))[k]); }
    return ink;
  }
  function kresli(){
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== VEL * dpr) { cv.width = cv.height = VEL * dpr; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, VEL, VEL);
    const r = platno.getBoundingClientRect(), pr = podklad.width / Math.max(1, r.width), polo = VEL / NAS / 2;
    c.imageSmoothingQuality = "high";
    try { c.drawImage(podklad, (x - polo) * pr, (y - polo) * pr, 2 * polo * pr, 2 * polo * pr, 0, 0, VEL, VEL); } catch (e) {}
    const ink = cssVar("--tecka-jazyk"), lem = cssVar("--tecka-lem"), txt = cssVar("--text");
    const blizko = [];
    for (let i = 0; i < POCET_B; i++) {
      if (!bVid[i] || skryty[i]) continue;
      const dx = bPx[i] - x, dy = bPy[i] - y;
      if (Math.abs(dx) > polo + 4 || Math.abs(dy) > polo + 4) continue;
      const px = VEL / 2 + dx * NAS, py = VEL / 2 + dy * NAS;
      c.beginPath(); c.arc(px, py, 4.2, 0, 6.2832); c.fillStyle = barvaBodu(i, ink); c.fill(); c.lineWidth = 1.4; c.strokeStyle = lem; c.stroke();
      blizko.push([i, px, py, dx * dx + dy * dy]);
    }
    blizko.sort(function(a, b){ return a[3] - b[3]; });
    L.cil = blizko.length && blizko[0][3] <= 100 ? blizko[0][0] : -1;     // vybere se tečka do 10 px od středu
    if (L.cil >= 0) { c.beginPath(); c.arc(blizko[0][1], blizko[0][2], 8, 0, 6.2832); c.lineWidth = 2.4; c.strokeStyle = cssVar("--akcent"); c.stroke(); }
    c.font = "600 11px " + getComputedStyle(document.body).fontFamily; c.textBaseline = "middle"; c.lineJoin = "round";
    const obs = [];
    blizko.slice(0, 16).forEach(function(b){
      const j = jmenoBodu(b[0]), w = c.measureText(j).width, box = [b[1] + 7, b[2] - 7, w, 14];
      if (box[0] + w > VEL - 2 && b[1] - 7 - w > 2) box[0] = b[1] - 7 - w;
      if (obs.some(function(o){ return box[0] < o[0] + o[2] && box[0] + box[2] > o[0] && box[1] < o[1] + o[3] && box[1] + box[3] > o[1]; })) return;
      obs.push(box);
      c.lineWidth = 3; c.strokeStyle = lem; c.strokeText(j, box[0], b[2]); c.fillStyle = txt; c.fillText(j, box[0], b[2]);
    });
  }
  function umisti(){
    el.style.left = x + "px"; el.style.top = (y - (dotyk ? 110 : 0)) + "px";
    kresli();
  }
  L.cekej = function(e){
    clearTimeout(casovac);
    if (!e.isPrimary) return;
    const r = platno.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; dotyk = e.pointerType === "touch";
    casovac = setTimeout(function(){
      priprav(); L.zap = true; bublinaBod.hidden = true;
      el.classList.add("zap"); umisti();
      if (navigator.vibrate && dotyk) { try { navigator.vibrate(8); } catch (x) {} }
    }, 380);
  };
  L.posun = function(e){ const r = platno.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; umisti(); };
  L.zrus = function(){ clearTimeout(casovac); if (L.zap) { L.zap = false; el.classList.remove("zap"); } };
  L.pust = function(vybrat){
    L.zrus();
    if (!vybrat) return;
    const i = L.cil;
    if (i >= 0) { okno.hidden = true; vyberBod(i); krokNapovedy("klikni"); }
  };
  return L;
})();
function cssVar(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
/* ---------- myš a prsty: tažení otáčí, dva prsty a kolečko přibližují ---------- */
if (globusOk) {
  let start = null, pinch = null;
  const prsty = new Map();
  const vzdalenostPrstu = function(){ const p = Array.from(prsty.values()); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
  platno.addEventListener("pointerdown", function(e){
    ozivit();
    /* První prst nového dotyku (isPrimary) znamená, že žádný jiný na displeji není. Telefon občas zvednutí prstu
       neohlásí (pod prstem se otevře karta nebo odroluje stránka) a v paměti zůstal „duch“; jeden prst se pak
       počítal jako dva a glóbus jen přibližoval, místo aby se otáčel (uživatel 24. 9. 2026). */
    if (e.isPrimary) { prsty.clear(); pinch = null; }
    try { platno.setPointerCapture(e.pointerId); } catch (x) {}
    prsty.set(e.pointerId, {x: e.clientX, y: e.clientY});
    prechod = null;
    if (prsty.size === 2) { pinch = {d: vzdalenostPrstu(), zoom: zoom}; start = null; }
    else if (prsty.size === 1) {
      start = {x: e.clientX, y: e.clientY, rot: rot.slice(), posun: 0};
      tahne = true; platno.classList.add("tahne");
      lupa.cekej(e);                              // 3 · podržení prstu (myši) otevře lupu
    }
    if (prsty.size > 1) lupa.zrus();
  });
  platno.addEventListener("pointermove", function(e){
    if (prsty.has(e.pointerId)) prsty.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (lupa.zap) { lupa.posun(e); return; }
    if (pinch && prsty.size >= 2) { const d = vzdalenostPrstu(); if (d > 0 && pinch.d > 0) { nastavZoom(pinch.zoom * d / pinch.d); krokNapovedy("pribliz"); } return; }
    ozivit();
    if (!start) { if (!prsty.size) najedNaBod(e); return; }
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start.posun = Math.max(start.posun, Math.abs(dx) + Math.abs(dy));
    if (start.posun > 6) lupa.zrus();
    if (start.posun > 40) krokNapovedy("zatoc");
    const k = 0.32 * (320 / Math.max(160, polomer));
    rot = [start.rot[0] + dx * k, Math.max(-88, Math.min(88, start.rot[1] - dy * k))];
    potrebaKresli = true;
  });
  const pustPrst = function(e, klik){
    if (lupa.zap) { prsty.delete(e.pointerId); start = null; pinch = null; tahne = false; platno.classList.remove("tahne"); lupa.pust(klik); return; }
    lupa.zrus();
    prsty.delete(e.pointerId);
    if (prsty.size < 2) pinch = null;
    if (prsty.size === 0) {
      const posun = start ? start.posun : 99;
      start = null; tahne = false; platno.classList.remove("tahne");
      if (klik && posun < 6) klikDoMapy(e);
    }
  };
  platno.addEventListener("pointerup", function(e){ pustPrst(e, true); });
  platno.addEventListener("pointercancel", function(e){ pustPrst(e, false); });
  platno.addEventListener("lostpointercapture", function(e){ if (prsty.has(e.pointerId)) pustPrst(e, false); });
  platno.addEventListener("pointerleave", function(){
    nastavZvyrazneni(-1);
    $("bublina-bod").hidden = true;
  });
  platno.addEventListener("wheel", function(e){
    e.preventDefault(); ozivit();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    nastavZoom(zoom * Math.exp(-d * 0.0015));
    krokNapovedy("pribliz");
  }, {passive: false});
  platno.addEventListener("dblclick", function(e){
    const r = platno.getBoundingClientRect();
    const bod = proj.invert([e.clientX - r.left, e.clientY - r.top]);
    if (bod && !isNaN(bod[0])) { letKe(bod, zoom * 2); krokNapovedy("pribliz"); }
  });
  $("tl-priblizi").addEventListener("click", function(){ plynulyZoom(zoom * 1.6); krokNapovedy("pribliz"); });
  $("tl-oddal").addEventListener("click", function(){ plynulyZoom(zoom / 1.6); krokNapovedy("pribliz"); });
  document.addEventListener("keydown", function(e){
    const c = e.target;
    if (c && (c.tagName === "INPUT" || c.tagName === "TEXTAREA")) return;
    if (e.key === "+" || e.key === "=") { plynulyZoom(zoom * 1.6); krokNapovedy("pribliz"); }
    else if (e.key === "-" || e.key === "_") { plynulyZoom(zoom / 1.6); krokNapovedy("pribliz"); }
  });
}

function nejblizsiBod(mx, my, limit){
  let nej = -1, nejd = limit * limit;
  for (let i = 0; i < POCET_B; i++) {
    if (!bVid[i]) continue;
    const dx = bPx[i] - mx, dy = bPy[i] - my, d = dx * dx + dy * dy;
    if (d < nejd) { nejd = d; nej = i; }
  }
  return nej;
}
function umisti(el, e){
  const sc = $("scena").getBoundingClientRect();
  el.style.left = Math.min(Math.max(8, e.clientX - sc.left + 14), sc.width - el.offsetWidth - 8) + "px";
  el.style.top = Math.min(Math.max(8, e.clientY - sc.top + 14), sc.height - el.offsetHeight - 8) + "px";
}
const bublinaBod = $("bublina-bod");
function najedNaBod(e){
  const r = platno.getBoundingClientRect();
  const i = nejblizsiBod(e.clientX - r.left, e.clientY - r.top, 9);
  if (i === zvyraznenyBod && (i < 0 || !bublinaBod.hidden)) return;
  nastavZvyrazneni(i);
  if (i < 0) { bublinaBod.hidden = true; return; }
  bublinaBod.textContent = jmenoBodu(i) + " · " + REJSTRIK.rr[B[i][3]];
  bublinaBod.hidden = false;
  umisti(bublinaBod, e);
}

const okno = $("zeme-okno");
/* ---------- země: všechny jazyky státu z rejstříku, na přání rozsvícené na glóbu ---------- */
let zeme = null;                          // {f: tvar státu, body: tečky jeho jazyků}
/* velikonoční vajíčko: napsáním „eulang“ se rozsvítí 24 úředních jazyků EU a objeví se vlajka EU */
const EU_JAZYKY = ["bg", "cs", "da", "de", "el", "en", "es", "et", "fi", "fr", "ga", "hr", "hu", "it", "lt", "lv", "mt", "nl", "pl", "pt", "ro", "sk", "sl", "sv"];
const EU_BOD = new Uint8Array(POCET_B);
/* hvězdičky na glóbu: 24 jazyků EU („eulang“), nebo na Evropský den jazyků všechny evropské jazyky atlasu */
function hvezdyJazyku(ids){
  EU_BOD.fill(0);
  return ids.filter(function(id){ return PODLE_ID[id]; }).map(function(id){
    const i = BOD_ATLASU[id], j = PODLE_ID[id];               // chorvatština tečku nemá (Glottolog ji vede se srbštinou jako jeden jazyk): poloha z atlasu
    if (i >= 0) EU_BOD[i] = 1;
    const v = i >= 0 ? vektor(B[i][1], B[i][2]) : vektor(j.stred[0], j.stred[1]); v.push(1);
    return {id: id, i: i, v: v, sx: -1, sy: -1};
  });
}
let EU = hvezdyJazyku(EU_JAZYKY);
var putovani = null;                      // putování jazyka: {j, stav (etapa + podíl), hraje, posl, cesty}
var cesta = null;                         // cesta slova na glóbu: {w: slovo z CESTY, od: začátek animace (-1 = čeká na přílet), kroky: […]}
let eu = null;                            // {od: kdy začaly vyskakovat hvězdičky (-1 = čeká se na přílet), druh: "eu" | "evropa"}
/* srovnání dvou jazyků: první je zároveň vybraný (vybrany), druhý se k němu jen přidá */
var srovnani = null;                      // {a: jazyk, b: jazyk} (viz jazykAtlasu / jazykBodu)
var cekaNaDruhy = null;                   // první jazyk, dokud se vybírá druhý
var brana = false, vymysleny = null, zvlastni = null;   // zvlastni: karta tajemství („velryby“, „babel“)      // Brána do jiných světů je otevřená / id vymyšleného jazyka na kartě
function bodyVeStatu(nazev){
  const kod = PD.mapaStatu && PD.mapaStatu[nazev];
  if (!kod) return null;
  const v = [];
  for (let i = 0; i < POCET_B; i++) if (!skryty[i] && (" " + (radek(i)[3] || "") + " ").indexOf(" " + kod + " ") >= 0) v.push(i);
  return v;
}
/* jak blízko přiblížit, aby byl vidět celý tvar (stát) kolem daného středu */
function zoomProTvar(g, s){
  let max = 0;
  const kruhy = g.type === "Polygon" ? g.coordinates : g.type === "MultiPolygon" ? [].concat.apply([], g.coordinates) : [];
  kruhy.forEach(function(r){ for (let i = 0; i < r.length; i += 2) { const d = d3.geoDistance(s, r[i]); if (d > max) max = d; } });
  return max ? Math.max(1, Math.min(4, 0.8 / Math.max(Math.sin(Math.min(max, 1.45)), 0.02))) : 3;
}
function zhasniZemi(){ if (!zeme) return; zeme = null; if (globusOk) obnovPriznaky(); }
function klikDoMapy(e){
  const r = platno.getBoundingClientRect();
  const mx = e.clientX - r.left, my = e.clientY - r.top;
  if (eu) {                                   // hvězdička jazyka EU má přednost (chorvatština tečku nemá)
    const h = EU.filter(function(x){ return x.sx >= 0 && Math.hypot(x.sx - mx, x.sy - my) < 13; })[0];
    if (h) { okno.hidden = true; vyber(h.id); return; }
  }
  if (typVlastnost === PISMO_K) {             // na mapě písem vede klepnutí na popisek i do barevné oblasti na kartu písma
    const k = stitekPismaNa(mx, my); if (k >= 0) { okno.hidden = true; ukazPismo(k); return; }
    const m = pismoNaMiste(mx, my); if (m) { okno.hidden = true; ukazPismo(m.k, m.i); return; }
  }
  const i = nejblizsiBod(mx, my, 11);
  if (i >= 0) { okno.hidden = true; vyberBod(i); return; }
  const bod = proj.invert([mx, my]);
  if (!bod || isNaN(bod[0])) { okno.hidden = true; return; }
  let nalezena = null;
  for (let k = 0; k < ZEME.length; k++) { if (d3.geoContains(ZEME[k], bod)) { nalezena = ZEME[k]; break; } }
  if (!nalezena) { okno.hidden = true; klikNaOcean(mx, my); return; }
  /* jedno kliknutí: stát se hned podbarví a jeho jazyky na glóbu rozsvítí; zavřením okna zvýraznění zmizí */
  if (vybrany) { vybrany = null; srovnani = null; zrusCekani(); karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); zapisOdkaz(); }
  zeme = {f: nalezena, body: bodyVeStatu(nalezena.properties.name) || []};
  obnovPriznaky(); spoctiPosun(); ozivit();
  $("tl-cely").hidden = false;
  ukazOknoZeme(nalezena);
  okno.hidden = false;
  umisti(okno, e);
  krokNapovedy("klikni");
}
new MutationObserver(function(){ if (okno.hidden && zeme) { zhasniZemi(); if (!vybrany) $("tl-cely").hidden = true; } }).observe(okno, {attributes: true, attributeFilter: ["hidden"]});
function ukazOknoZeme(f){
  const zde = (V_ZEMI[f.properties.name] || []).filter(function(j){ return !atlasSkryty(j); });
  const body = bodyVeStatu(f.properties.name);
  okno.textContent = "";
  okno.appendChild(prvek("h4", null, nazevZeme(f.properties.name)));
  if (body && body.length) {
    okno.appendChild(prvek("p", "zeme-pocet", t("zemeRejstrik", {n: cislo(body.length) + " " + tvar(body.length, T.jazyk)})));
  }
  if (!zde.length) {
    okno.appendChild(prvek("p", null, tx("zemeBezPozdravu")));
  } else {
    okno.appendChild(prvek("p", "zeme-pozn", T.zemeAtlas));
    const ul = document.createElement("ul");
    zde.slice(0, 12).forEach(function(j){
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = j.n; b.style.borderColor = "var(--r-" + j.sk + ")";
      b.addEventListener("click", function(){ okno.hidden = true; vyber(j.id); });
      li.appendChild(b); ul.appendChild(li);
    });
    okno.appendChild(ul);
  }
}
document.addEventListener("keydown", function(e){ if (e.key === "Escape") { okno.hidden = true; bublinaBod.hidden = true; } });

/* ---------- výběr ---------- */
function poVyberu(cilZoom){
  if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
  ozivit(); zapisOdkaz(); schovejUkazatel(true);
  odhaleniOd = bezPohybu.matches ? 0 : -1;
  if (autoOtaceni) nastavOtaceni(false);   // vybraný jazyk ať neujíždí z očí
  okno.hidden = true; bublinaBod.hidden = true;
  if (globusOk) { spoctiPosun(); if (!vybrany.bezPolohy) letKe(vybrany.stred, cilZoom); }   // jazyk bez polohy: glóbus zůstane
  $("tl-cely").hidden = false;
  if (strom) strom.poVyberu();
}
function nastavOtaceni(zapnout){
  autoOtaceni = !!zapnout;
  $("tl-otacet").setAttribute("aria-pressed", autoOtaceni ? "true" : "false");
  try { localStorage.setItem("atlas-otaceni", autoOtaceni ? "1" : "0"); } catch (e) {}
}
$("tl-otacet").addEventListener("click", function(){ nastavOtaceni(!autoOtaceni); });
function oznacTlacitka(id){
  Array.prototype.forEach.call(document.querySelectorAll(".jaz[data-id]"), function(el){
    const je = el.dataset.id === id;
    el.setAttribute("aria-pressed", je ? "true" : "false");
  });
}
function vyber(id){
  const j = PODLE_ID[id]; if (!j) return;
  if (cekaNaDruhy) { dokonciSrovnani(jazykAtlasu(id)); return; }   // vybírá se druhý jazyk ke srovnání
  if (brana) zavriBranu(true);
  if (putovani) ukonciPutovani(true);             // výběr jazyka ukončí putování, jinak by zůstalo kreslené pod kartou (uživatel 29. 9. 2026)
  if (srovnani) ukonciSrovnani();
  zeme = null; dotazSkupina = null;
  vybrany = {typ: "atlas", id: j.id, sk: j.sk, zeme: j.zeme, ob: j.ob, stred: j.stred,
             pribuzni: BOD_ATLASU[j.id] >= 0 ? pribuzniBodu(BOD_ATLASU[j.id], true, 6) : []};
  if (globusOk) obnovPriznaky();
  ukazKartu(j);
  poVyberu(globusOk ? zoomProJazyk(j) : 1);
  oznacTlacitka(id);
  const tl = document.querySelector('.jaz[data-id="' + id + '"]');
  if (tl && desktop.matches) tl.scrollIntoView({block: "center", behavior: bezPohybu.matches ? "auto" : "smooth"});   // na mobilu naopak nahoru ke glóbu
}
function vyberBod(i){
  if (cekaNaDruhy) { dokonciSrovnani(jazykBodu(i)); return; }
  if (brana) zavriBranu(true);
  if (putovani) ukonciPutovani(true);
  if (B[i][5] && PODLE_ID[B[i][5]]) { vyber(B[i][5]); return; }
  if (srovnani) ukonciSrovnani();
  zeme = null; dotazSkupina = null;
  vybrany = {typ: "rejstrik", i: i, zeme: [], ob: [], stred: [B[i][1], B[i][2]], pribuzni: pribuzniBodu(i, false, 6), bezPolohy: !!BEZ_POLOHY[i]};
  if (globusOk) obnovPriznaky();
  ukazKartuBodu(i);
  poVyberu(Math.max(zoom, 2.6));
  oznacTlacitka(null);
}
function odznac(){
  srovnani = null; zrusCekani(); vymysleny = null; zvlastni = null;
  vybrany = null; zeme = null; dotazSkupina = null; prechod = null; ozivit(); zapisOdkaz();
  if (eu) ukonciEU(true);
  if (cesta) ukonciCestu(true);
  if (putovani) ukonciPutovani(true);
  karta.hidden = true; delete karta.dataset.jazyk; $("tl-cely").hidden = true;
  if (globusOk) { obnovPriznaky(); spoctiPosun(); plynulyZoom(1); }
  okno.hidden = true; bublinaBod.hidden = true;
  oznacTlacitka(null);
  if (strom) strom.zavrenaKarta();
}
$("tl-cely").addEventListener("click", odznac);
/* logo = „domů“: zavře všechno (rodokmen, Bránu, EU, srovnání, panely, hledání) a vrátí glóbus do výchozího pohledu */
function domu(){
  zavriNapovedu(true);
  if (brana) zavriBranu(true);
  if (strom && strom.zapnuto) strom.prepni(false);
  otevriZobrazeni(false);
  odznac(); zhasniZemi();
  if ($("hledej").value) { $("hledej").value = ""; postavPolici(""); }
  seznam.scrollTop = 0; $("police-rol").scrollTop = 0;
  if (globusOk) letKe([15, 25], 1);
  if (!ARTEFAKT && history.replaceState) { try { history.replaceState(null, "", location.pathname); obnovOdkazJinam(); } catch (e) {} }
  window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
let logoKliku = 0, logoNaposled = 0;
$("domu").addEventListener("click", function(e){
  e.preventDefault();
  const ted = performance.now();                  // sedm rychlých kliknutí na logo: glóbus se převrátí a jazyky spadnou
  logoKliku = ted - logoNaposled < 1500 ? logoKliku + 1 : 1; logoNaposled = ted;
  if (logoKliku >= 7) { logoKliku = 0; prevrat(); return; }
  domu();
});
$("k-zavrit").addEventListener("click", odznac);
(function(){
  const k = $("karta"), m = $("obsah");
  const uprav = function(){ m.classList.toggle("karta-vpravo", kartaVpravo()); if (globusOk) { spoctiPosun(); ozivit(); } };
  window.upravKartuVpravo = uprav;
  new MutationObserver(uprav).observe(k, {attributes: true, attributeFilter: ["hidden"]});
  tabletKarta.addEventListener("change", uprav); uprav();
})();
/* náhodný jazyk: nejdřív konečná množina kandidátů po všech filtrech, teprve z ní se losuje (audit 12. 12. 2026: při kombinaci
   filtrů bez výsledku – jen znakové + jen probouzené – se losovalo donekonečna). Nic nezbylo → stavový ostrůvek nabízí zrušení filtrů. */
$("tl-nahoda").addEventListener("click", function(){
  if ($("hledej").value) { $("hledej").value = ""; postavPolici(""); }
  const los = function(a){ return a[Math.floor(Math.random() * a.length)]; };
  if (rezimZnak === "jen") {                  // v atlasu je jen jeden znakový jazyk, beru z celého rejstříku
    let k = REJSTRIK.zn.filter(function(i){ return !skryty[i]; });
    if (!k.length) { zadnyNahodny(); return; }
    const jine = k.filter(function(i){ return !(vybrany && vybrany.i === i); });
    vyberBod(los(jine.length ? jine : k)); return;
  }
  const k = JAZYKY.filter(function(j){ return !atlasSkryty(j); });
  if (!k.length) { zadnyNahodny(); return; }
  const jine = k.filter(function(j){ return !(vybrany && vybrany.id === j.id); });
  vyber(los(jine.length ? jine : k).id);
});
function zadnyNahodny(){
  const b = $("tl-nahoda"); b.classList.remove("nic"); void b.offsetWidth; b.classList.add("nic");
  const p = $("pocet"); if (p) p.textContent = T.ovlNahodaNic;
}

/* ---------- filtry teček: znakové jazyky a vitalita ---------- */
const tlZnak = Array.prototype.slice.call(document.querySelectorAll(".segment [data-znak]"));
function uplatniFiltry(start){
  povolenych = 0;
  const por = nejvetsi ? poradiMluvcich() : null;
  for (let i = 0; i < POCET_B; i++) {
    const znak = rezimZnak === "bez" ? ZNAKOVY[i] : rezimZnak === "jen" ? 1 - ZNAKOVY[i] : 0;
    skryty[i] = znak || !povoleneStupne.has(vitalitaBodu(i)) || (por && por[i] >= nejvetsi) ? 1 : 0;
    if (!skryty[i] && !BEZ_POLOHY[i]) povolenych++;
  }
  if (vybrany) {                            /* vybraný jazyk, který filtr schoval, se odznačí */
    const i = vybrany.typ === "atlas" ? BOD_ATLASU[vybrany.id] : vybrany.i;
    if ((vybrany.typ === "atlas" && atlasSkryty(PODLE_ID[vybrany.id])) || (i >= 0 && skryty[i])) odznac();
    else {
      vybrany.pribuzni = i >= 0 ? pribuzniBodu(i, vybrany.typ === "atlas", 6) : [];
      if (vybrany.typ === "atlas") ukazKartu(PODLE_ID[vybrany.id]); else ukazKartuBodu(vybrany.i);
      if (srovnani) ukazSrovnani();
    }
  }
  if (zeme) zeme.body = bodyVeStatu(zeme.f.properties.name) || [];
  okno.hidden = true; bublinaBod.hidden = true;
  if (start) return;                        // při startu se police a glóbus postaví samy
  postavPolici($("hledej").value);
  if (vybrany && vybrany.typ === "atlas") oznacTlacitka(vybrany.id);
  if (globusOk && ctx) { if (zvyraznenyBod >= 0 && skryty[zvyraznenyBod]) zvyraznenyBod = -1; obnovPriznaky(); hudTxt2 = ""; ozivit(); }
  if (strom) strom.obnov();
}
function nastavZnakove(rezim, ulozit){
  if (["vse", "bez", "jen"].indexOf(rezim) < 0) rezim = "vse";
  rezimZnak = rezim;
  tlZnak.forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.znak === rezim ? "true" : "false"); });
  if (ulozit) { try { localStorage.setItem("atlas-znakove", rezim); } catch (e) {} }
  obnovOdznakZobrazeni();
  obnovVitalituPanel();
  uplatniFiltry(!ulozit);
}
tlZnak.forEach(function(b){ b.addEventListener("click", function(){ nastavZnakove(b.dataset.znak, true); }); });
const tlNejvetsi = Array.prototype.slice.call(document.querySelectorAll(".segment [data-nejvetsi]"));
function oznacNejvetsi(){ tlNejvetsi.forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.nejvetsi === nejvetsi ? "true" : "false"); }); }
function nastavNejvetsi(n, ulozit){
  nejvetsi = NEJVETSI_VOLBY.indexOf(+n) >= 0 ? +n : 0;
  oznacNejvetsi();
  if (ulozit) { try { if (nejvetsi) localStorage.setItem("atlas-nejvetsi", nejvetsi); else localStorage.removeItem("atlas-nejvetsi"); } catch (e) {} }
  obnovOdznakZobrazeni();
  uplatniFiltry(!ulozit);
}
tlNejvetsi.forEach(function(b){ b.addEventListener("click", function(){ nastavNejvetsi(b.dataset.nejvetsi, true); }); });

/* ---------- stránka Vitalita (medailon pod glóbem, 27. 9. 2026): stupně UNESCO s počty a filtrem, oblasti světa,
   ohrožené jazyky atlasu, probouzené jazyky, metodika a zdroje. Filtr stupňů byl dřív podstránkou panelu Zobrazení. ---------- */
const vitOkno = $("vitalita-okno");
const POCTY_STUPNU = {};
for (let i = 0; i < POCET_B; i++) { const v = vitalitaBodu(i); POCTY_STUPNU[v] = (POCTY_STUPNU[v] || 0) + 1; }
const PORADI_V_PANELU = [0, 1, 2, 3, 4, 5, 6, -1];
function nazevStupne(v){ return v < 0 ? T.vitalitaBezUdaje : T.aes[v][0]; }
function procenta(n, z){ const p = 100 * n / z; return cislo(p < 10 ? Math.round(p * 10) / 10 : Math.round(p), p < 10 ? 1 : 0) + (T.lang === "cs" || T.lang === "de" || T.lang === "fr" ? "\u00A0%" : "%"); }   // česky a německy s pevnou mezerou, anglicky a italsky bez mezery
function obnovVitalituPanel(){
  const n = povoleneStupne.size, filtruje = n < VSECHNY_STUPNE.length;
  $("vitalita-pocet").hidden = !filtruje;
  $("vitalita-pocet").textContent = n + "/" + VSECHNY_STUPNE.length;
  obnovOdznakZobrazeni();
  if ($("vitalita-okno").open) obnovStupne();     // $(): volá se i při startu, před deklarací vitOkno
}
function nastavVitalitu(stupne, start){
  povoleneStupne = new Set(stupne.filter(function(v){ return VSECHNY_STUPNE.indexOf(v) >= 0; }));
  if (!start) { try { localStorage.setItem("atlas-vitalita", JSON.stringify(Array.from(povoleneStupne))); } catch (e) {} }
  obnovVitalituPanel();
  uplatniFiltry(!!start);
}
/* stupně: pruh podle počtu jazyků a zaškrtnutí, které stupně zůstanou na glóbu, v seznamu a v hledání */
function obnovStupne(){
  const ul = vitOkno.querySelector(".vs-stupne"); if (!ul) return;
  ul.textContent = "";
  const max = Math.max.apply(null, PORADI_V_PANELU.map(function(v){ return POCTY_STUPNU[v] || 0; }));
  PORADI_V_PANELU.forEach(function(v){
    const n = POCTY_STUPNU[v] || 0, li = prvek("li"), b = prvek("button", "vs-stupen");
    b.type = "button"; b.setAttribute("aria-pressed", povoleneStupne.has(v) ? "true" : "false");
    b.title = T.vitStranka.filtrTitulek;
    b.appendChild(prvek("span", "zatrzeni", povoleneStupne.has(v) ? "✓" : ""));
    const jm = prvek("span", "vs-jm"), bod = prvek("i", "vs-bod"); bod.style.background = promennaVitality(v);
    const nz = prvek("b"); nz.appendChild(bod); nz.appendChild(document.createTextNode(nazevStupne(v))); jm.appendChild(nz);
    jm.appendChild(prvek("small", null, v >= 0 ? T.aes[v][1] : T.vitStranka.bezUdajePopis));
    b.appendChild(jm);
    const pruh = prvek("span", "vs-pruh"), i = prvek("i"); i.style.width = (100 * n / max) + "%"; i.style.background = promennaVitality(v);
    pruh.appendChild(i); b.appendChild(pruh);
    const po = prvek("span", "vs-pocet"); po.appendChild(prvek("b", null, cislo(n))); po.appendChild(prvek("small", null, procenta(n, POCET_B))); b.appendChild(po);
    b.addEventListener("click", function(){
      if (povoleneStupne.has(v)) povoleneStupne.delete(v); else povoleneStupne.add(v);
      nastavVitalitu(Array.from(povoleneStupne));
    });
    li.appendChild(b); ul.appendChild(li);
  });
  const tl = vitOkno.querySelector(".vs-barvy");
  if (tl) { tl.textContent = vitalitaZap ? T.vitStranka.barvyVyp : T.vitStranka.barvyZap; tl.setAttribute("aria-pressed", vitalitaZap ? "true" : "false"); }
}
function vlozDoTextu(text, par){ return text.replace(/\{(\w+)\}/g, function(m, k){ return par[k] != null ? par[k] : m; }); }
/* tabulka oblastí nebo rodin: název s pruhem skladby stupňů (a odkazem do rodokmenu), počet, ohrožené, vymřelé */
function tabulkaVitality(radky, sloupce){
  const tab = prvek("table", "vs-oblasti"), thead = prvek("thead"), trh = prvek("tr");
  sloupce.forEach(function(s){ trh.appendChild(prvek("th", null, s)); });
  thead.appendChild(trh); tab.appendChild(thead);
  const tb = prvek("tbody");
  radky.sort(function(a, b){ return b.n - a.n; }).forEach(function(r){
    const tr = prvek("tr"), th = prvek("th"), oh = [1, 2, 3, 4].reduce(function(a, v){ return a + (r.v[v] || 0); }, 0);
    th.appendChild(prvek("span", null, r.nazev));
    const pruh = prvek("span", "vs-skladba"); pruh.setAttribute("aria-hidden", "true");
    PORADI_V_PANELU.forEach(function(v){ if (!r.v[v]) return; const i = prvek("i"); i.style.flexGrow = r.v[v]; i.style.background = promennaVitality(v); i.title = nazevStupne(v) + ": " + cislo(r.v[v]); pruh.appendChild(i); });
    th.appendChild(pruh);
    if (r.akce) {
      const b = prvek("button", "vs-do-stromu"); b.type = "button";
      b.innerHTML = '<svg aria-hidden="true"><use href="#i-strom"/></svg>'; b.appendChild(document.createTextNode(T.stromUkazat));
      b.addEventListener("click", r.akce); th.appendChild(b);
    }
    tr.appendChild(th);
    tr.appendChild(prvek("td", null, cislo(r.n)));
    tr.appendChild(prvek("td", null, cislo(oh) + zavorka(procenta(oh, r.n))));
    tr.appendChild(prvek("td", null, cislo(r.v[5] || 0)));
    tb.appendChild(tr);
  });
  tab.appendChild(tb);
  return tab;
}
function oddilStranky(h, uvod){
  const s = prvek("section", "vs-oddil"); s.appendChild(prvek("h3", null, h));
  if (uvod) s.appendChild(prvek("p", "vs-uvod", uvod));
  return s;
}
function postavStrankuVitality(){
  const V = T.vitStranka, ohr = [1, 2, 3, 4].reduce(function(a, v){ return a + (POCTY_STUPNU[v] || 0); }, 0);
  vitOkno.textContent = "";
  const hlava = prvek("div", "od-hlava");
  const hh = prvek("div"); const h = prvek("h2", null, V.nadpis); h.id = "vit-nadpis"; hh.appendChild(h); hh.appendChild(prvek("p", "vs-podtitul", V.podtitul));
  hlava.appendChild(hh);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", T.oDatech.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ vitOkno.close(); });
  hlava.appendChild(x); vitOkno.appendChild(hlava);
  const telo = prvek("div", "od-telo vs-telo");
  telo.appendChild(prvek("p", "od-uvod", vlozDoTextu(V.uvod, {n: cislo(POCET_B)})));
  /* čtyři hlavní čísla */
  const cisla = prvek("div", "vs-cisla");
  [[POCTY_STUPNU[0] || 0, V.cislaBezpecne, 0], [ohr, V.cislaOhrozene, 3], [POCTY_STUPNU[5] || 0, V.cislaVymrele, 5], [POCTY_STUPNU[6] || 0, V.cislaProbouzene, 6],
   [POCET_B - (POCTY_STUPNU[0] || 0) - ohr - (POCTY_STUPNU[5] || 0) - (POCTY_STUPNU[6] || 0), (/^[a-zà-ž]/.test(V.cislaBezpecne) ? T.vitalitaBezUdaje.charAt(0).toLowerCase() + T.vitalitaBezUdaje.slice(1) : T.vitalitaBezUdaje), -1]].forEach(function(c){   // součet pěti čísel = všechny jazyky (audit 2. 1. 2027)
    if (c[2] < 0 && !c[0]) return;
    const d = prvek("div", "vs-cislo"); d.style.setProperty("--vs-barva", c[2] < 0 ? "var(--vit-nic)" : promennaVitality(c[2]));
    d.appendChild(prvek("b", null, cislo(c[0]))); d.appendChild(prvek("span", null, c[1])); d.appendChild(prvek("small", null, procenta(c[0], POCET_B)));
    cisla.appendChild(d);
  });
  telo.appendChild(cisla);
  telo.appendChild(prvek("p", "vs-souhrn", vlozDoTextu(V.souhrn, {n: cislo(ohr), p: procenta(ohr, POCET_B)})));
  const barvy = prvek("button", "tl hlavni vs-barvy"); barvy.type = "button";
  barvy.addEventListener("click", function(){
    const zap = !vitalitaZap;
    nastavBarvyVitality(zap);
    if (zap) { vitOkno.close(); nahoruKeGlobu(); } else obnovStupne();
  });
  telo.appendChild(barvy);
  /* stupně s filtrem */
  const st = oddilStranky(V.stupneH, V.stupneUvod);
  const pr = prvek("div", "vp-predvolby");
  [[V.filtrVse, VSECHNY_STUPNE], [V.filtrOhrozene, OHROZENE]].forEach(function(d){
    const b = prvek("button", null, d[0]); b.type = "button"; b.addEventListener("click", function(){ nastavVitalitu(d[1]); }); pr.appendChild(b);
  });
  st.appendChild(pr); st.appendChild(prvek("ul", "vs-stupne")); telo.appendChild(st);
  /* oblasti světa (makrooblasti Glottologu) a velké jazykové rodiny: skladba stupňů a počty */
  const ob = oddilStranky(V.oblastiH, V.oblastiUvod), oblasti = REJSTRIK.mm.map(function(){ return {n: 0, v: {}}; });
  const rodiny = new Map();
  for (let i = 0; i < POCET_B; i++) {
    const v = vitalitaBodu(i), o = oblasti[B[i][4]];
    if (o) { o.n++; o.v[v] = (o.v[v] || 0) + 1; }
    const f = B[i][3];
    if (f >= 0 && f !== IZOLAT_R && !BEZ_RODU.has(f) && !ZNAKOVY[i]) {
      if (!rodiny.has(f)) rodiny.set(f, {n: 0, v: {}, i: i});
      const r = rodiny.get(f); r.n++; r.v[v] = (r.v[v] || 0) + 1;
    }
  }
  ob.appendChild(tabulkaVitality(oblasti.map(function(o, k){ return {nazev: REJSTRIK.mm[k], n: o.n, v: o.v}; }).filter(function(r){ return r.n; }), V.oblastiSloupce));
  telo.appendChild(ob);
  const orod = oddilStranky(V.rodinyH, V.rodinyUvod);
  orod.appendChild(tabulkaVitality(Array.from(rodiny.entries()).sort(function(a, b){ return b[1].n - a[1].n; }).slice(0, 15).map(function(e){
    const r = e[1];
    return {nazev: velke(REJSTRIK.rr[e[0]]), n: r.n, v: r.v, akce: strom.ma(r.i) ? function(){ vitOkno.close(); strom.otevriPro(r.i); } : null};
  }), V.rodinySloupce));
  telo.appendChild(orod);
  /* ohrožené a probouzené jazyky z atlasu (mají podrobnou kartu) */
  const atl = JAZYKY.map(function(j){ const i = BOD_ATLASU[j.id]; return {j: j, v: i >= 0 ? vitalitaBodu(i) : -1}; })
    .filter(function(r){ return r.v >= 1 && r.v !== 5; })
    .sort(function(a, b){ return (b.v === 6 ? 0.5 : b.v) - (a.v === 6 ? 0.5 : a.v) || a.j.n.localeCompare(b.j.n, T.lang); });
  if (atl.length) {
    const oa = oddilStranky(V.atlasH, V.atlasUvod), m = prvek("div", "vs-jazyky");
    atl.forEach(function(r){
      const b = prvek("button", "vs-jazyk"); b.type = "button";
      const bod = prvek("i", "vs-bod"); bod.style.background = promennaVitality(r.v); b.appendChild(bod);
      const s = prvek("span"); s.appendChild(prvek("b", null, r.j.n)); s.appendChild(prvek("small", null, nazevStupne(r.v) + dovetekRozsahu(r.j.id, BOD_ATLASU[r.j.id]))); b.appendChild(s);
      b.addEventListener("click", function(){ vitOkno.close(); vyber(r.j.id); nahoruKeGlobu(); });
      m.appendChild(b);
    });
    oa.appendChild(m); telo.appendChild(oa);
  }
  const prob = [];
  for (let i = 0; i < POCET_B; i++) if (vitalitaBodu(i) === 6) prob.push(i);
  prob.sort(function(a, b){ return jmenoBodu(a).localeCompare(jmenoBodu(b), T.lang); });
  const op = oddilStranky(V.probouzeneH, vlozDoTextu(V.probouzeneUvod, {n: cislo(prob.length)})), ul = prvek("ul", "vs-probouzene");
  prob.forEach(function(i){
    const li = prvek("li"), b = prvek("button", null, jmenoBodu(i)); b.type = "button"; b.title = REJSTRIK.mm[B[i][4]] || "";
    b.addEventListener("click", function(){ vitOkno.close(); vyberBod(i); nahoruKeGlobu(); });
    li.appendChild(b); ul.appendChild(li);
  });
  op.appendChild(ul);
  const pribeh = civilizace("obnova-jazyku");
  if (pribeh) {
    const b = prvek("button", "vs-pribeh"); b.type = "button";
    b.appendChild(malbaCivilizace(pribeh));
    const s = prvek("span"); s.appendChild(prvek("small", null, V.pribehStitek)); s.appendChild(prvek("b", null, pribeh[T.lang].nazev)); b.appendChild(s);
    b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
    b.addEventListener("click", function(){ vitOkno.close(); otevriCivilizaci(pribeh.id); });
    op.appendChild(b);
  }
  telo.appendChild(op);
  /* metodika a zdroje */
  const om = oddilStranky(V.metodikaH);
  V.metodika.forEach(function(p){ om.appendChild(prvek("p", null, vlozDoTextu(p, {n: cislo(POCTY_STUPNU[-1] || 0), d: VERZE.glottolog ? new Date(VERZE.glottolog + "T12:00:00").toLocaleDateString(T.locale, {day: "numeric", month: "long", year: "numeric"}) : "–"}))); });
  const zu = prvek("ul", "vs-zdroje"); V.zdroje.forEach(function(z){ zu.appendChild(prvek("li", null, z)); });
  om.appendChild(zu); telo.appendChild(om);
  vitOkno.appendChild(telo);
  obnovStupne();
}
function otevriStrankuVitality(){
  if (!panelZob.hidden) otevriZobrazeni(false);
  postavStrankuVitality();
  if (vitOkno.showModal) { if (!vitOkno.open || vitOkno.dataset.zavira) vitOkno.showModal(); } else vitOkno.setAttribute("open", "");
  vitOkno.querySelector(".od-telo").scrollTop = 0;
}
vitOkno.addEventListener("click", function(e){ if (e.target === vitOkno) vitOkno.close(); });
/* panel „Nastavení“ nad medailony: otáčení, jména, znakové jazyky */
const panelZob = $("panel-zobrazeni"), tlZob = $("tl-zobrazeni"), pzHlavni = $("pz-hlavni");
function obnovOdznakZobrazeni(){
  const n = (rezimZnak !== "vse" ? 1 : 0) + (nejvetsi ? 1 : 0);
  $("zobrazeni-pocet").hidden = !n; $("zobrazeni-pocet").textContent = n;
  $("tl-zobrazeni").setAttribute("aria-label", n ? T.zobrazeni + ", " + t("filtryZapnute", {n: n}) : T.zobrazeni);
}
function otevriZobrazeni(otevrit){
  panelZob.hidden = !otevrit;
  tlZob.setAttribute("aria-expanded", otevrit ? "true" : "false");
  obnovLegenduVitality();
}
tlZob.addEventListener("click", function(){ otevriZobrazeni(panelZob.hidden); });
$("zobrazeni-zavrit").addEventListener("click", function(){ otevriZobrazeni(false); tlZob.focus(); });
/* ---------- barvy vitality na glóbu (stránka Vitalita, okno Mapy): vysvětlivka stupňů jen po dobu zapnutí ----------
   (uživatel 25. 9. 2026: trvalou vysvětlivku na glóbu nechce, proto se ukazuje jen se zapnutými barvami a volba se pamatuje) */
const tlVitDok = $("tl-vitalita-dok"), legendaVit = $("vit-legenda");
function nastavBarvyVitality(zap, start){
  if (zap && typVlastnost >= 0) nastavTypologii(-1);   // jedna barevná vrstva naráz
  vitalitaZap = !!zap;
  tlVitDok.classList.toggle("zapnuto", vitalitaZap);
  if (!start) { try { if (vitalitaZap) localStorage.setItem("atlas-barvy-vitality", "1"); else localStorage.removeItem("atlas-barvy-vitality"); } catch (e) {} }
  barvitVitalitu = vitalitaZap;
  obnovLegenduVitality();
  if ($("mapy-okno").open) postavMapy();         // $(): volá se i při startu, před deklarací mapyOkno
  if (strom) strom.prekresli();                   // var strom: při startu ještě undefined
  teckyZmeneny = true; potrebaKresli = true; ozivit();
}
function postavLegenduVitality(){
  const tl = $("vit-legenda-tl");
  tl.textContent = "";
  tl.setAttribute("title", T.vitalitaLegendaPopis);
  tl.appendChild(prvek("span", "vl-krajni", T.aes[0][0]));
  const pruh = prvek("span", "vl-pruh");
  for (let v = 0; v <= 5; v++) { const i = prvek("i"); i.style.background = promennaVitality(v); i.title = T.aes[v][0]; pruh.appendChild(i); }
  tl.appendChild(pruh);
  tl.appendChild(prvek("span", "vl-krajni", T.aes[5][0]));
  [[6, T.aes[6] ? T.aes[6][0] : ""], [-1, T.vitalitaBezUdaje]].forEach(function(d){
    if (!d[1]) return;
    const s = prvek("span", "vl-dalsi"), i = prvek("i"); i.style.background = promennaVitality(d[0]);
    s.appendChild(i); s.appendChild(document.createTextNode(d[1])); tl.appendChild(s);
  });
}
function obnovLegenduVitality(){
  if (!legendaVit) return;
  legendaVit.hidden = !(vitalitaZap && panelZob.hidden);
  if (!legendaVit.hidden) postavLegenduVitality();
}
tlVitDok.addEventListener("click", function(){ if (this.getAttribute("aria-disabled") !== "true") otevriStrankuVitality(); });
$("vit-legenda-tl").addEventListener("click", otevriStrankuVitality);   // vysvětlivka otevře stránku Vitalita (stupně, filtr)
document.addEventListener("keydown", function(e){ if (e.key === "Escape" && !panelZob.hidden) otevriZobrazeni(false); });

/* ---------- typologické mapy (WALS, 25. 9. 2026) ----------
   Vlastnost z okna Mapy obarví tečky podle hodnoty ve WALS (data/typologie.json, texty a skupiny
   v data/typologie-popis.json). Nominální vlastnosti mají nejvýš 5 barev + „jiné“ (barva inkoustu), seřazené
   (počet pádů…) modrou stupnici o 7 krocích; obě sady prošly validátorem palet (dataviz) pro všechny dvojice na
   jednolité pevnině ve dne i v noci. Barvy nesou vždy i legendu s popisky a počty (druhotné rozlišení) a klepnutí
   na hodnotu v legendě zvýrazní jen ji. Jedna barevná vrstva naráz: typologie vypne barvy vitality a naopak. */
const RAMPA = {2: [1, 5], 3: [0, 3, 6], 4: [0, 2, 4, 6], 5: [0, 2, 3, 4, 6], 6: [0, 1, 2, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6]};
function typBarvy(v){                        /* CSS proměnná pro každou skupinu vlastnosti */
  const n = v.tridy.filter(function(t){ return t.barva !== "jine"; }).length;
  let k = 0, r = 0;
  return v.tridy.map(function(t){ return t.barva === "jine" ? "--typ-jine" : v.druh === "kat" ? "--typ-" + (++k) : "--typ-r" + RAMPA[n][r++]; });
}
/* vrstva Písmo (26. 9. 2026): stejná cesta jako typologie, ale skupiny plynou z hlavního písma podle CLDR – doložené
   písmo r[13], jinak odhad r[15] (likelySubtags). Znakové jazyky se nepočítají. PISMO_K je index mimo TYP.vlastnosti,
   takže se vrstva neukazuje v seznamu vlastností WALS, na kartě v záložce Stavba ani ve srovnání. */
const SKUPINY_PISEM = [
  ["Latn", "Latf"],
  ["Cyrl"],
  ["Arab", "Aran"],
  ["Deva", "Beng", "Guru", "Gujr", "Orya", "Taml", "Telu", "Knda", "Mlym", "Sinh", "Tibt", "Mymr", "Thai", "Laoo", "Khmr",
   "Bali", "Java", "Sund", "Batk", "Bugi", "Lepc", "Limb", "Cakm", "Lana", "Tavt", "Tale", "Talu", "Cham", "Saur", "Rjng", "Takr", "Sylo", "Tirh", "Shrd"],
  ["Hani", "Hans", "Hant", "Jpan", "Kana", "Hira", "Bopo"]
];
const PISMO_K = TYP.vlastnosti.length;
function pismoVl(){                        /* texty podle právě zvoleného jazyka stránky */
  return {id: "pismo", druh: "kat", nazev: {cs: T.pismoVrstva, en: T.pismoVrstva}, popis: {cs: T.pismoVrstvaPopis, en: T.pismoVrstvaPopis},
    tridy: T.pismoSkupiny.map(function(n, c){ return {cs: n, en: n, barva: c < SKUPINY_PISEM.length ? "" : "jine"}; })};
}
function hlavniPismo(i){ const r = radek(i); return ((r[13] || "").split(" ")[0]) || r[15] || ""; }
function skupinaPisma(i){
  if (ZNAKOVY[i]) return -1;
  const p = hlavniPismo(i); if (!p) return -1;
  for (let c = 0; c < SKUPINY_PISEM.length; c++) if (SKUPINY_PISEM[c].indexOf(p) >= 0) return c;
  return SKUPINY_PISEM.length;             // ostatní písma
}
function typVl(k){ return k === PISMO_K ? pismoVl() : TYP.vlastnosti[k]; }
function typSkupina(v, h){ for (let c = 0; c < v.tridy.length; c++) if (v.tridy[c].wals.indexOf(h) >= 0) return c; return -1; }
function typHodnota(v, i){ return v.h.charCodeAt(i) - 48; }          // 0 = WALS jazyk nepopisuje
const legendaTyp = $("typ-legenda"), mapyOkno = $("mapy-okno");
function nastavTypologii(k, start){
  typVlastnost = k; typIzolace = -1; typTr = null;
  if (k >= 0) {
    if (vitalitaZap) nastavBarvyVitality(false);
    const v = typVl(k);
    typTr = new Int8Array(POCET_B);
    if (k === PISMO_K) for (let i = 0; i < POCET_B; i++) typTr[i] = skupinaPisma(i);
    else for (let i = 0; i < POCET_B; i++) { const h = typHodnota(v, i); typTr[i] = h > 0 ? typSkupina(v, h) : -1; }
    nahrajTypologii();
  }
  if (!start) { try { if (k >= 0) localStorage.setItem("atlas-typologie", typVl(k).id); else localStorage.removeItem("atlas-typologie"); } catch (e) {} }
  if (mapyOkno.open) postavMapy();
  obnovLegenduTypologie();
  if (vybrany) { if (vybrany.typ === "atlas") ukazKartu(PODLE_ID[vybrany.id]); else if (vybrany.typ === "rejstrik") ukazKartuBodu(vybrany.i); }
  teckyZmeneny = true; potrebaKresli = true; ozivit();
}
/* ---------- okno Mapy (medailon pod glóbem): všechny barevné mapy s náhledem – písmo, vitalita a 24 vlastností WALS ----------
   jedna barevná vrstva naráz; výběr okno zavře, aby nezakrývalo mapu (uživatel 26. 9. 2026) */
function dlazdiceMapy(id, nazev, popis, zap, akce){
  const b = prvek("button", "starovek-tl mapa-polozka"); b.type = "button"; b.dataset.mapa = id; b.setAttribute("aria-pressed", zap ? "true" : "false");
  const o = prvek("span", "starovek-malba kulata"), u = IKONY["mapa-" + id];
  if (u) { const i = prvek("img"); i.alt = ""; i.className = "ukazana"; i.src = u; o.appendChild(i); }
  b.appendChild(o);
  const t = prvek("span"); t.appendChild(prvek("b", null, nazev)); t.appendChild(prvek("small", null, popis)); b.appendChild(t);
  b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
  b.addEventListener("click", function(){
    mapyOkno.close();
    if (!zap) akce();
    const f = legendaTyp.hidden ? null : legendaTyp.querySelector(".typ-jina"); if (f) f.focus({preventScroll: true});
    nahoruKeGlobu();
  });
  return b;
}
/* náhled mapy v rejstříku: snímek glóbu, popis vlastnosti a barvy jejích hodnot */
function popisMapy(b){
  const id = b.dataset.mapa, u = IKONY["mapa-" + id];
  if (id === "vitalita") return {url: u, kruh: true, per: T.vitStranka && T.vitStranka.uvod ? T.vitStranka.uvod : "",
    legenda: [0, 1, 2, 3, 4, 5, 6].map(function(k){ return ["var(--vit-" + k + ")", T.aes[k][0]]; })};
  const k = id === "pismo" ? PISMO_K : TYP.vlastnosti.findIndex(function(v){ return v.id === id; });
  const v = typVl(k); if (!v) return {url: u, kruh: true};
  const barvy = typBarvy(v);
  return {url: u, kruh: true, per: (v.popis[T.lang] || v.popis.cs || ""),
    legenda: v.tridy.map(function(tr, c){ return ["var(" + barvy[c] + ")", tr[T.lang] || tr.cs]; })};
}
function postavMapy(){
  mapyOkno.textContent = "";
  const hlava = prvek("div", "od-hlava");
  const h = prvek("h2", null, T.medMapy); h.id = "mapy-nadpis"; hlava.appendChild(h);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", T.oDatech.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ mapyOkno.close(); });
  hlava.appendChild(x); mapyOkno.appendChild(hlava);
  const telo = prvek("div", "od-telo");
  telo.appendChild(prvek("p", "od-uvod", T.mapyUvod));
  if (typVlastnost >= 0 || vitalitaZap) {
    const vyp = prvek("button", "typ-vypnout", T.mapyVypnout); vyp.type = "button";
    vyp.addEventListener("click", function(){ nastavTypologii(-1); nastavBarvyVitality(false); postavMapy(); mapyOkno.querySelector(".mapa-polozka").focus(); });
    telo.appendChild(vyp);
  }
  telo.appendChild(prvek("h3", "mapy-oblast pribehy-skupina", T.mapyPrehled));
  let m = prvek("div", "mapy-mriz");
  m.appendChild(dlazdiceMapy("pismo", T.pismoVrstva, T.mapyPismoPopis, typVlastnost === PISMO_K, function(){ nastavTypologii(PISMO_K); }));
  m.appendChild(dlazdiceMapy("vitalita", T.vitalita, T.mapyVitalitaPopis, vitalitaZap, function(){ nastavBarvyVitality(true); }));
  telo.appendChild(m);
  Object.keys(TYP.oblasti).forEach(function(o){
    telo.appendChild(prvek("h3", "mapy-oblast pribehy-skupina", TYP.oblasti[o][T.lang] + " · WALS"));
    m = prvek("div", "mapy-mriz");
    TYP.vlastnosti.forEach(function(v, k){
      if (v.oblast !== o) return;
      const b = dlazdiceMapy(v.id, v.nazev[T.lang], cislo(v.pocet) + " " + tvar(v.pocet, T.jazyk), k === typVlastnost, function(){ nastavTypologii(k); });
      b.title = t("typologieJazykuWals", {n: cislo(v.pocet) + " " + tvar(v.pocet, T.jazyk)});
      m.appendChild(b);
    });
    telo.appendChild(m);
  });
  telo.appendChild(prvek("p", "vp-zdroj", T.typologieZdroj));
  mapyOkno.appendChild(telo);
  rejstrik(mapyOkno, telo, popisMapy);
}
function otevriMapy(){
  if (!panelZob.hidden) otevriZobrazeni(false);
  postavMapy();
  if (mapyOkno.showModal) { if (!mapyOkno.open || mapyOkno.dataset.zavira) mapyOkno.showModal(); } else mapyOkno.setAttribute("open", "");
  const b = mapyOkno.querySelector('.mapa-polozka[aria-pressed="true"]'); if (b) b.focus();
}
$("tl-mapy").addEventListener("click", function(){ if (this.getAttribute("aria-disabled") !== "true") otevriMapy(); });
mapyOkno.addEventListener("click", function(e){ if (e.target === mapyOkno) mapyOkno.close(); });
function obnovLegenduTypologie(){
  legendaTyp.hidden = typVlastnost < 0;
  scena.classList.toggle("s-typologii", typVlastnost >= 0);
  if (typVlastnost < 0) { legendaTyp.textContent = ""; return; }
  const v = typVl(typVlastnost), barvyS = typBarvy(v), pocty = v.tridy.map(function(){ return 0; }), jePismo = typVlastnost === PISMO_K;
  let bez = 0;
  for (let i = 0; i < POCET_B; i++) { if (typTr[i] >= 0) pocty[typTr[i]]++; else bez++; }
  legendaTyp.textContent = "";
  const hl = prvek("div", "typ-leg-hlava");
  const h = prvek("h3", null, v.nazev[T.lang]); h.id = "typ-leg-nazev"; hl.appendChild(h);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", T.typologieVypnout); x.title = T.typologieVypnout;
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ nastavTypologii(-1); });
  hl.appendChild(x); legendaTyp.appendChild(hl);
  const jina = prvek("button", "typ-jina", T.typologieJina); jina.type = "button";
  jina.addEventListener("click", otevriMapy);
  legendaTyp.appendChild(jina);
  if (jePismo) {                                  // Písma světa: jak otevřít kartu písma a putování abecedy
    legendaTyp.appendChild(prvek("p", "typ-leg-tip", T.pismaSveta.tip));
    const pa = PUTOVANI.find(function(x){ return x.pisma; });
    if (pa) { const b = prvek("button", "typ-jina typ-putovani", pa.nazev[T.lang] + " ›"); b.type = "button"; b.addEventListener("click", function(){ spustPutovani(pa.id); }); legendaTyp.appendChild(b); }
  }
  const det = prvek("details", "typ-leg-popis"); det.appendChild(prvek("summary", null, jePismo ? T.pismoOMape : T.typologieOPopisu));
  det.appendChild(prvek("p", null, v.popis[T.lang])); legendaTyp.appendChild(det);
  const ul = prvek("ul", "typ-leg-hodnoty");
  v.tridy.forEach(function(tr, c){
    const li = prvek("li"), b = prvek("button");
    b.type = "button"; b.title = T.typologieIzolace;
    b.setAttribute("aria-pressed", typIzolace === c ? "true" : "false");
    if (typIzolace >= 0 && typIzolace !== c) b.classList.add("potlaceno");
    const i = prvek("i", "typ-bod"); i.style.background = "var(" + barvyS[c] + ")"; b.appendChild(i);
    b.appendChild(prvek("span", null, tr[T.lang]));
    b.appendChild(prvek("span", "pocet-st", cislo(pocty[c])));
    b.addEventListener("click", function(){ typIzolace = typIzolace === c ? -1 : c; obnovLegenduTypologie(); teckyZmeneny = true; potrebaKresli = true; });
    li.appendChild(b); ul.appendChild(li);
  });
  const li = prvek("li", "typ-bez"), s0 = prvek("span");
  const i0 = prvek("i", "typ-bod"); i0.style.background = "var(--typ-nic)"; s0.appendChild(i0);
  s0.appendChild(prvek("span", null, jePismo ? T.pismoBezUdaje : T.typologieBezUdaje)); s0.appendChild(prvek("span", "pocet-st", cislo(bez)));
  li.appendChild(s0); ul.appendChild(li);
  legendaTyp.appendChild(ul);
  const zdroj = prvek("p", "typ-leg-zdroj"), a = prvek("a", null, (jePismo ? T.pismoZdroj : t("typologieKapitola", {n: v.kapitola, autor: v.autor})) + " ↗");
  a.href = jePismo ? "https://cldr.unicode.org/" : "https://wals.info/feature/" + v.id; a.target = "_blank"; a.rel = "noopener"; zdroj.appendChild(a);
  legendaTyp.appendChild(zdroj);
}
/* na telefonu je panel Zobrazení pod lištou; po výběru mapy se stránka vrátí nahoru ke glóbu, aby byla mapa vidět */
function nahoruKeGlobu(){ if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"}); }
/* typologie na kartě jazyka: všechny vlastnosti, které WALS u jazyka popisuje, vybraná vlastnost zvýrazněná */
function oddilTypologie(i){
  if (!(i >= 0)) return null;
  const radky = [];
  TYP.vlastnosti.forEach(function(v, k){
    const h = typHodnota(v, i); if (!h) return;
    radky.push({v: v, k: k, text: v.hodnoty[h][T.lang], c: typSkupina(v, h)});
  });
  if (!radky.length) return null;
  const o = oddil(T.typologieKarta), dl = prvek("dl", "typ-karta");
  radky.forEach(function(r){
    const dt = prvek("dt"), b = prvek("button", "typ-karta-vl", r.v.nazev[T.lang]);
    b.type = "button"; b.title = T.typologieNaMape;
    b.addEventListener("click", function(){ nastavTypologii(r.k); });
    dt.appendChild(b);
    const dd = prvek("dd"), i = prvek("i", "typ-bod"); i.style.background = "var(" + typBarvy(r.v)[r.c] + ")";
    dd.appendChild(i); dd.appendChild(document.createTextNode(r.text));
    if (r.k === typVlastnost) { dt.classList.add("vybrana"); dd.classList.add("vybrana"); }
    dl.appendChild(dt); dl.appendChild(dd);
  });
  o.appendChild(dl);
  o.appendChild(prvek("p", "pozn", T.typologieKartaPozn));
  return o;
}
{ const ulozena = pamet("atlas-typologie"); if (ulozena) { const k = ulozena === "pismo" ? PISMO_K : TYP.vlastnosti.findIndex(function(v){ return v.id === ulozena; }); if (k >= 0) nastavTypologii(k, true); } }

/* ---------- odkaz na jazyk: #cs (jazyk z atlasu) nebo #corn1251 (glottocode tečky) ---------- */
const PODLE_KODU = new Map();
REJSTRIK.g.forEach(function(g, i){ if (g) PODLE_KODU.set(g, i); });
function kodVyberu(){
  if (civOtevrena) return civilizace(civOtevrena).adresa[T.lang];
  if (cesta) return "cesta-" + cesta.w.id;
  if (putovani) return putovani.j.adresa[T.lang];
  if (brana) return vymysleny ? "mellon~" + vymysleny : "mellon";
  if (zvlastni && /^pismo:/.test(zvlastni)) return "pismo-" + zvlastni.slice(6).toLowerCase();
  if (zvlastni) return zvlastni === "velryby" ? (T.lang === "cs" ? "kytovci" : "cetaceans") : "babel";
  if (srovnani) return srovnani.a.kod + "~" + srovnani.b.kod;          // #cs~ar = srovnání dvou jazyků
  return !vybrany ? "" : vybrany.typ === "atlas" ? vybrany.id : REJSTRIK.g[vybrany.i] || "";
}
function zapisOdkaz(){
  const k = kodVyberu();
  if (decodeURIComponent(location.hash.slice(1)) === k) return;
  /* nový výběr (karta, srovnání) i jeho zavření je krok v historii, takže Zpět a Vpřed v prohlížeči vracejí předchozí výběr
     (audit 12. 12. 2026; dřív replaceState – Zpět vedlo rovnou pryč ze stránky). V artefaktu se historie nemění. */
  try { history[ARTEFAKT || ctuOdkaz ? "replaceState" : "pushState"](null, "", location.pathname + location.search + (k ? "#" + k : "")); obnovOdkazJinam(); } catch (e) {}
}
let ctuOdkaz = false;
function zrusFiltry(){                    /* odkaz na jazyk, který filtr schovává: filtry pryč */
  rezimZnak = "vse"; povoleneStupne = new Set(VSECHNY_STUPNE); nejvetsi = 0; oznacNejvetsi(); obnovOdznakZobrazeni();
  try { localStorage.removeItem("atlas-znakove"); localStorage.removeItem("atlas-vitalita"); localStorage.removeItem("atlas-nejvetsi"); } catch (e) {}
  tlZnak.forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.znak === "vse" ? "true" : "false"); });
  obnovVitalituPanel(); uplatniFiltry(false);
}
function prectiOdkaz(){
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === kodVyberu()) return;
  if (h.toLowerCase() === "eulang") { spustEU(); return; }
  if (/^(velryby|whales|kytovci|cetaceans)$/i.test(h)) { ukazZvlastni("velryby"); return; }
  if (/^pismo-[a-z]{4}$/i.test(h)) { const kod = h.slice(6, 7).toUpperCase() + h.slice(7).toLowerCase(); if (KOD_PISMA[kod] != null) { if (typVlastnost !== PISMO_K) nastavTypologii(PISMO_K); ukazZvlastni("pismo:" + kod); return; } }
  if (/^babel$/i.test(h)) { spustBabel(); return; }
  if (/^(o-datech|about-data)$/i.test(h)) { otevriODatech(); return; }
  if (/^(kalendar|language-days)$/i.test(h)) { otevriKalendar(); return; }
  if (/^(navod|guide)$/i.test(h)) { otevriNavod(); return; }
  if (/^(starovek|ancient)$/i.test(h)) { otevriStarovek(); return; }
  if (/^(pribehy|stories)$/i.test(h)) { otevriSekci("pribehy"); return; }
  if (/^ai(-vyp|-test)?$/i.test(h) && AI_MOZNE) {        // skryté zapnutí otázek na AI a porovnání modelů
    aiZap = !/-vyp$/i.test(h); try { localStorage.setItem("atlas-ai", aiZap ? "1" : "0"); } catch (e) {}
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (/-test$/i.test(h)) spustAITest();
    return;
  }
  if (/^(vitalita|vitality)$/i.test(h)) { otevriStrankuVitality(); return; }
  if (/^cesta-/i.test(h)) { spustCestu(h.slice(6)); return; }
  { const pj = PUTOVANI.find(function(x){ return x.adresa.cs === h || x.adresa.en === h || x.adresa[T.lang] === h; }); if (pj) { spustPutovani(pj.id); return; } }
  if (/^mapa-/i.test(h)) { ukazMapu(h.slice(5)); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} return; }
  if (civilizace(h)) { if (civOtevrena !== civilizace(h).id) otevriCivilizaci(h); return; }
  if (/^mellon(~|$)/i.test(h)) { otevriBranu(); const v = h.split("~")[1]; if (v) ukazVymysleny(v); return; }
  if (h.indexOf("~") > 0) {
    const d = h.split("~"), najdi = function(k){ return PODLE_ID[k] ? jazykAtlasu(k) : PODLE_KODU.has(k) ? jazykBodu(PODLE_KODU.get(k)) : null; };
    const a = najdi(d[0]), b = najdi(d[1]);
    if (!a || !b) return;
    if ((a.i >= 0 && skryty[a.i]) || (b.i >= 0 && skryty[b.i])) zrusFiltry();
    if (a.j) vyber(a.kod); else vyberBod(a.i);
    cekaNaDruhy = jazykZVyberu(); dokonciSrovnani(b);
    return;
  }
  if (PODLE_ID[h]) { if (atlasSkryty(PODLE_ID[h])) zrusFiltry(); vyber(h); }
  else if (PODLE_KODU.has(h)) { const i = PODLE_KODU.get(h); if (skryty[i]) zrusFiltry(); vyberBod(i); }
}
window.addEventListener("hashchange", function(){ ctuOdkaz = true; try { prectiOdkaz(); } finally { ctuOdkaz = false; } });
window.addEventListener("popstate", function(){          // Zpět na adresu bez výběru: zavřít kartu
  { const h = decodeURIComponent(location.hash.slice(1)), c = h ? civilizace(h) : null;       // článek, který adrese neodpovídá, se zavře
    if (civOkno.open && !(c && c.id === civOtevrena)) { civTise = true; civOtevrena = null; civOkno.close(); } }   // civOtevrena hned: událost close přijde až po přečtení adresy
  if (location.hash.length > 1 || !kodVyberu()) return;
  ctuOdkaz = true; try { odznac(); } finally { ctuOdkaz = false; }
});
const tlSdilet = $("k-sdilet"), zkopirovano = $("k-zkopirovano");
if (ARTEFAKT) tlSdilet.hidden = true;       // v náhledu artefaktu by odkaz vedl na náhled, ne na web
let casZkopirovano = 0;
tlSdilet.addEventListener("click", function(){
  const url = location.href;
  const hotovo = function(text){
    zkopirovano.textContent = text; zkopirovano.hidden = false;
    clearTimeout(casZkopirovano); casZkopirovano = setTimeout(function(){ zkopirovano.hidden = true; }, 4000);
  };
  try { navigator.clipboard.writeText(url).then(function(){ hotovo(T.sdiletHotovo); }, function(){ hotovo(url); }); }
  catch (e) { hotovo(url); }
});

/* ---------- karty ---------- */
function pocetMluvcich(m){          /* m = miliony, jak jsou v data/languages.json */
  const n = Math.round(m * 1e6);
  return n < 100 ? T.hrstka : lidi(n);
}
const tlPrehraj = $("k-prehraj"), popisPrehraj = tlPrehraj.querySelector("span");
const karta = $("karta"), kartaTelo = $("k-telo"), kartaStitky = $("k-stitky"), kartaHero = $("k-hero");
/* karta jako pohlednice: barevné záhlaví, štítky s hlavními údaji, zbytek v záložkách */
function otevriKartu(barva, textBarva, novyJazyk){
  karta.hidden = false; zvlastni = null;
  kartaHero.classList.remove("srovnani", "vymysleny");    // karta srovnání a vymyšleného jazyka mají vlastní záhlaví
  malbaNaKarte(null);
  const dvojice = kartaHero.querySelector(".k-dvojice"); if (dvojice) dvojice.remove();
  $("k-porovnat").hidden = false;
  kartaHero.style.setProperty("--r-barva", barva);
  kartaHero.style.setProperty("--r-text", textBarva);
  kartaTelo.textContent = ""; kartaStitky.textContent = "";
  $("k-stav").hidden = true;
  if (novyJazyk) {                          // nový jazyk: karta vjede znovu a začne sbalená (na mobilu)
    karta.classList.remove("vjezd"); void karta.offsetWidth; karta.classList.add("vjezd");
    velikostKarty(""); karta.scrollTop = 0;
  }
}
function stitek(nazev, hodnota, vit, pozn, cil){   /* cil = název záložky, kterou štítek otevře (štítek je souhrn, podrobnosti jsou v záložce) */
  const d = prvek(cil ? "button" : "div", "stitek");
  if (cil) { d.type = "button"; d.classList.add("st-odkaz"); d.dataset.cil = cil; d.addEventListener("click", function(){
    if (!zalozkaPodleNazvu) return;
    zalozkaPodleNazvu(cil);
    /* podrobnosti začínají pod malbou a pozdravem: po klepnutí na souhrnný údaj kartu posunout k záložkám (kontrola designu 13. 12. 2026) */
    const z = kartaTelo.querySelector(".zalozky");
    if (z && !karta.classList.contains("mala")) setTimeout(function(){ karta.scrollTo({top: Math.max(0, z.getBoundingClientRect().top - karta.getBoundingClientRect().top + karta.scrollTop - 8), behavior: bezPohybu.matches ? "auto" : "smooth"}); }, 30);
  }); }
  d.appendChild(prvek("span", "st-nazev", nazev));
  const h = prvek("span", "st-hodnota");
  if (vit != null) { const t2 = prvek("i", "st-tecka"); t2.style.background = promennaVitality(vit); h.appendChild(t2); }
  h.appendChild(document.createTextNode(hodnota));
  if (pozn) h.appendChild(prvek("small", "st-pozn", pozn));
  d.appendChild(h);
  kartaStitky.appendChild(d);
}
let zalozkaVybrana = 0, zalozkaPodleNazvu = null;
function zalozky(skupiny){                  /* [{nazev, uzly: [prvky]}]; prázdné skupiny se vynechají */
  skupiny = skupiny.filter(function(g){ return g.uzly.filter(Boolean).length; });
  zalozkaPodleNazvu = null;
  if (!skupiny.length) return;
  const panely = [], tlacitka = [];
  zalozkaPodleNazvu = function(nazev){
    const k = skupiny.findIndex(function(g){ return g.nazev === nazev; });
    if (k < 0) return;
    zalozkaVybrana = k; ukaz(k);
    if (karta.classList.contains("mala")) velikostKarty("");
    const kam = tlacitka[k] || panely[k];
    if (kam && kam.scrollIntoView) kam.scrollIntoView({block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  };
  if (zalozkaVybrana >= skupiny.length) zalozkaVybrana = 0;
  if (skupiny.length > 1) {
    const lista = prvek("div", "zalozky"); lista.setAttribute("role", "tablist");
    skupiny.forEach(function(g, k){
      const b = prvek("button", null, g.nazev);
      b.type = "button"; b.setAttribute("role", "tab"); b.id = "k-zal-" + k; b.setAttribute("aria-controls", "k-panel-" + k);
      b.addEventListener("click", function(){ zalozkaVybrana = k; ukaz(k); });
      tlacitka.push(b); lista.appendChild(b);
    });
    /* šipky přecházejí mezi záložkami a rovnou je otevírají, Home a End skočí na první a poslední (audit 12. 12. 2026: bez myši
       se k dalším záložkám nedalo dostat – měly tabindex -1 a šipky nic nedělaly) */
    lista.addEventListener("keydown", function(e){
      const n = tlacitka.indexOf(e.target); if (n < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
      const rtl = getComputedStyle(lista).direction === "rtl", dal = rtl ? "ArrowLeft" : "ArrowRight", zpet = rtl ? "ArrowRight" : "ArrowLeft";
      const k = e.key === dal ? (n + 1) % tlacitka.length : e.key === zpet ? (n - 1 + tlacitka.length) % tlacitka.length
        : e.key === "Home" ? 0 : e.key === "End" ? tlacitka.length - 1 : -1;
      if (k < 0) return;
      e.preventDefault(); zalozkaVybrana = k; ukaz(k); tlacitka[k].focus();
    });
    kartaTelo.appendChild(lista);
  }
  skupiny.forEach(function(g, k){
    const panel = prvek("div", "podrobnosti"); panel.setAttribute("role", "tabpanel");
    if (skupiny.length > 1) { panel.id = "k-panel-" + k; panel.setAttribute("aria-labelledby", "k-zal-" + k); }
    g.uzly.forEach(function(u){ if (u) panel.appendChild(u); });
    panely.push(panel); kartaTelo.appendChild(panel);
  });
  /* štítek, jehož záložka na této kartě není (srbština nemá tečku, tedy ani záložku Rodina), zůstane obyčejným řádkem */
  Array.prototype.forEach.call(kartaStitky.querySelectorAll("button.stitek"), function(b){
    b.disabled = !skupiny.some(function(g){ return g.nazev === b.dataset.cil; });
  });
  function ukaz(k){
    panely.forEach(function(p2, n){ p2.hidden = n !== k; });
    tlacitka.forEach(function(b, n){ b.setAttribute("aria-selected", n === k ? "true" : "false"); b.tabIndex = n === k ? 0 : -1; });
  }
  ukaz(zalozkaVybrana);
}
/* mobil: karta je list zespodu ve třech velikostech – malá lišta („mala“), běžná a celá („plna“).
   Tažením za úchyt nebo barevné záhlaví jde nahoru a dolů (list jede za prstem), klepnutí na úchyt ji
   uklidí do lišty a zase vytáhne. Dotek glóbu nebo stromu ji uklidí sám, ať nezakrývá, na co se díváš. */
function velikostKarty(v){
  karta.classList.toggle("mala", v === "mala");
  karta.classList.toggle("plna", v === "plna");
  if (v === "mala") karta.scrollTop = 0;
}
function uklidKartu(){ if (!desktop.matches && !karta.hidden && !karta.classList.contains("mala")) velikostKarty("mala"); }
$("k-uchyt").addEventListener("click", function(e){
  if (e.detail === 0 || !tazeniKarty.posun) velikostKarty(karta.classList.contains("mala") ? "" : "mala");
});
const tazeniKarty = {y0: null, posun: false};
(function(){
  const start = function(e){
    if (desktop.matches || e.touches.length !== 1) return;
    if (e.target.closest("button") && e.currentTarget !== $("k-uchyt")) { tazeniKarty.y0 = e.touches[0].clientY; tazeniKarty.posun = false; return; }
    tazeniKarty.y0 = e.touches[0].clientY; tazeniKarty.posun = false;
  };
  const pohyb = function(e){
    if (tazeniKarty.y0 == null) return;
    const dy = e.touches[0].clientY - tazeniKarty.y0;
    if (Math.abs(dy) > 6) tazeniKarty.posun = true;
    if (tazeniKarty.posun) { e.preventDefault(); karta.style.transition = "none"; karta.style.transform = "translateY(" + Math.max(-12, dy) + "px)"; }
  };
  const konec = function(e){
    if (tazeniKarty.y0 == null) return;
    const dy = (e.changedTouches[0] || {clientY: tazeniKarty.y0}).clientY - tazeniKarty.y0;
    tazeniKarty.y0 = null;
    karta.style.transition = ""; karta.style.transform = "";
    if (!tazeniKarty.posun) return;
    const mala = karta.classList.contains("mala"), plna = karta.classList.contains("plna");
    if (dy < -35) velikostKarty(mala ? "" : "plna");
    else if (dy > 45) { if (plna) velikostKarty(""); else if (!mala) velikostKarty("mala"); else odznac(); }
    setTimeout(function(){ tazeniKarty.posun = false; }, 0);
  };
  [$("k-uchyt"), kartaHero].forEach(function(el){
    el.addEventListener("touchstart", start, {passive: true});
    el.addEventListener("touchmove", pohyb, {passive: false});
    el.addEventListener("touchend", konec);
    el.addEventListener("touchcancel", konec);
  });
  ["globus", "strom"].forEach(function(id){ $(id).addEventListener("pointerdown", uklidKartu); });
})();
function ukazKartu(j){
  const novy = !karta.dataset.jazyk || karta.dataset.jazyk !== j.id;
  if (novy) zalozkaVybrana = 0;
  karta.dataset.jazyk = j.id;
  otevriKartu("var(--r-" + j.sk + ")", "var(--t-" + j.sk + ")", novy);
  $("k-plne").hidden = false; $("k-odznak").hidden = true;
  malbaNaKarte(j.id);
  const domov = BOD_ATLASU[j.id] >= 0 ? B[BOD_ATLASU[j.id]] : [0, j.stred[0], j.stred[1]];
  $("k-kod").textContent = souradnice(domov[1], domov[2]); $("k-kod").classList.add("sour");
  $("k-nazev").textContent = j.n;
  $("k-domaci").textContent = t("domaciJmeno", {x: j.dom});
  const pz = $("k-pozdrav");
  pz.textContent = j.pis;
  pz.style.fontSize = j.pis.length > 20 ? "1.5rem" : j.pis.length > 14 ? "1.85rem" : j.pis.length > 10 ? "2.2rem" : "";
  if (j.kod) pz.setAttribute("lang", j.kod); else pz.removeAttribute("lang");
  $("k-prepis").textContent = t("vyslovnost", {x: j.prep});
  if (T.lang === "zh" && j.t.en.prep && j.t.en.prep !== j.prep) $("k-prepis").appendChild(prvek("span", "prepis-en", t("vyslovnostEn", {x: j.t.en.prep})));   // čínsky pinyinem i anglicky (uživatel 8. 11. 2026)
  tlPrehraj.hidden = !j.kod;
  popisPrehraj.textContent = T.poslechni;

  const znakAtlas = jeZnakovyJazyk(j);                 /* u znakového jazyka se nemluví, ale znakuje */
  const bodJ = BOD_ATLASU[j.id], stupenJ = bodJ >= 0 ? vitalitaBodu(bodJ) : -1;
  const cestaO = cestaRodokmenu(bodJ);
  const zalMluvci = T.zalozkaMluvci;
  stitek(znakAtlas ? T.uzivateluZnak : T.mluvcich, pocetMluvcich(j.mlu), null, T.odhad, zalMluvci);
  stitek(T.rodina, j.rod, null, null, T.rodina);
  const rz = rozsahKarty(j.id, bodJ);
  if (stupenJ >= 0) stitek(T.vitalita, (znakAtlas ? T.aesZnak : T.aes)[stupenJ][0], stupenJ, rz.souhrn ? T.vitVarietaStitek : null, zalMluvci);

  const fakt = prvek("section", "fakt-oddil");
  fakt.appendChild(prvek("p", "fakt", j.fakt));
  if (rz.souhrn) fakt.appendChild(prvek("p", "pozn k-rozsah", t("kartaVarieta", {x: jmenoZaznamu(bodJ)})));
  if (VYMYSLENE.stopy[j.id]) fakt.appendChild(prvek("p", "stopa", "✦ " + VYMYSLENE.stopy[j.id][T.lang]));   // stopa k Bráně („mellon“)
  let kde = null;
  const jmena = statyKarty(j);
  if (jmena.length || j.ob.length) {
    kde = oddil(znakAtlas ? T.kdeZnakuje : T.kdeMluvi);
    const ul = prvek("ul", "staty");
    naplnVycet(ul, jmena, 14);
    if (j.ob.length) ul.appendChild(prvek("li", "vic", T.areal));
    kde.appendChild(ul);
  }
  let pribuzni = null;
  const ids = vybrany && vybrany.id === j.id ? vybrany.pribuzni : [];
  if (ids.length) {
    pribuzni = oddil(T.pribuzniAtlas);
    const seznamP = prvek("ul", "pribuzni");
    ids.forEach(function(k){
      const jj = PODLE_ID[B[k][5]], li = prvek("li"), b = prvek("button", null, jj.n);
      b.type = "button"; b.style.setProperty("--r-barva", "var(--r-" + jj.sk + ")");
      b.addEventListener("click", function(){ vyber(jj.id); });
      li.appendChild(b); seznamP.appendChild(li);
    });
    pribuzni.appendChild(seznamP);
    pribuzni.appendChild(prvek("p", "pozn", T.pribuzniProc));      // proč zrovna tyto jazyky (uživatel 25. 11. 2026: „není jasné, proč je tam seznam zrovna těch jazyků“)
    if (globusOk) pribuzni.appendChild(prvek("p", "pozn", tx("pribuzniOblouky")));
  }
  /* přestavba karty (12. 12. 2026): Přehled (zajímavost, rozšíření) · Mluvčí a status (počet, vitalita, úřední status, písmo) ·
     Stavba · Rodina (cesta rodokmenem, příbuzní, nářečí). Dřív bylo skoro vše v záložce Zajímavost. */
  zalozky([
    {nazev: T.zalozkaPrehled, uzly: [fakt, tlacitkoPutovani(j.id), (function(){ const c = BOD_ATLASU[j.id] != null ? civPodleTecky(BOD_ATLASU[j.id]) : null; return c ? tlacitkoCivilizace(c) : null; })(),   /* jazyk z atlasu se stránkou civilizace (čeština → Slované) */
      kde]},
    {nazev: zalMluvci, uzly: [oddilMluvciAtlas(j, bodJ, znakAtlas), stupenJ >= 0 ? oddilVitality(stupenJ, znakAtlas, rz, bodJ) : null,
      oddilUredni(BOD_ATLASU[j.id], j.id), oddilPisma(BOD_ATLASU[j.id], j.id)]},
    {nazev: T.zalozkaStavba, uzly: [oddilTypologie(BOD_ATLASU[j.id])]},
    {nazev: T.rodina, uzly: [cestaO, pribuzni, tlacitkoRodokmenu(BOD_ATLASU[j.id]), oddilNareci(BOD_ATLASU[j.id])]}
  ]);
}
/* vitalita jazyka: pruh se šesti stupni UNESCO v barvě stupně, název, vysvětlení a zdroj */
function oddilVitality(stupen, znak, rz, bod){
  const o = oddil(T.ohrozeni), popis = (znak ? T.aesZnak : T.aes)[stupen];
  const m = prvek("div", "ohrozeni");
  m.style.setProperty("--vit-barva", promennaVitality(stupen));
  m.setAttribute("role", "img"); m.setAttribute("aria-label", popis[0] + " (" + Math.min(stupen + 1, 6) + "/6)");
  for (let k = 0; k < 6; k++) m.appendChild(prvek("i", k <= Math.min(stupen, 5) ? "plny" : null));
  const p = prvek("p"); p.appendChild(prvek("span", "ohrozeni-nazev", popis[0])); p.appendChild(document.createTextNode(" – " + popis[1]));
  o.appendChild(m); o.appendChild(p);
  if (rz) {          /* čeho se hodnocení týká: jen části variet, jedné variety souhrnné karty, užívání jen jako druhého jazyka; a původní komentář zdroje */
    if (rz.cast) o.appendChild(prvek("p", "pozn k-rozsah", T.vitCast));
    else if (rz.souhrn) o.appendChild(prvek("p", "pozn k-rozsah", t("kartaVarieta", {x: jmenoZaznamu(bod)})));
    if (/second language only/i.test(rz.komentar)) o.appendChild(prvek("p", "pozn k-rozsah", T.vitDruhy));
    if (rz.komentar) { const pk = prvek("p", "pozn k-podklad", t("vitPodklad", {x: rz.komentar})); o.appendChild(pk); }
  }
  o.appendChild(prvek("p", "pozn", T.vitalitaZdroj));
  const v = prvek("button", "odkaz-o-datech vs-odkaz", T.vitStranka.odkazKarta); v.type = "button";
  v.addEventListener("click", otevriStrankuVitality); o.appendChild(v);
  return o;
}
function prvek(tag, trida, text){
  const e = document.createElement(tag);
  if (trida) e.className = trida;
  if (text != null) e.textContent = text;
  return e;
}
/* dlouhý výčet (státy, nářečí, úřední status): prvních `limit` položek a skutečné tlačítko, které ukáže zbytek a zase ho sbalí
   (audit 13. 12. 2026: „a dalších N“ byl jen text, úplný seznam nebyl dostupný) */
function naplnVycet(ul, texty, limit){
  texty.forEach(function(x, k){ const li = prvek("li", null, x); if (k >= limit) { li.hidden = true; li.dataset.navic = "1"; } ul.appendChild(li); });
  if (texty.length <= limit) return;
  const li = prvek("li", "vic"), b = prvek("button", "vic-tl", t("aDalsich", {n: cislo(texty.length - limit)}));
  b.type = "button"; b.setAttribute("aria-expanded", "false");
  b.addEventListener("click", function(){
    const o = b.getAttribute("aria-expanded") !== "true";
    ul.querySelectorAll("li[data-navic]").forEach(function(x){ x.hidden = !o; });
    b.setAttribute("aria-expanded", o ? "true" : "false");
    b.textContent = o ? T.vycetMene : t("aDalsich", {n: cislo(texty.length - limit)});
  });
  li.appendChild(b); ul.appendChild(li);
}
/* státy na kartě jazyka z atlasu: `zeme` (státy vybarvené celé) spojené se státy tečky podle Glottologu – stejný podklad jako
   samostatná stránka jazyka. Samotné `zeme` je údaj pro kreslení (mandarínština tam má jen Tchaj-wan, Čína je kreslená areálem),
   proto jako výčet nestačí (audit 13. 12. 2026). Napřed stát, kde leží střed jazyka, pak `zeme`, pak ostatní podle abecedy. */
const STATY_KARTY = {};
function statyKarty(j){
  if (STATY_KARTY[j.id + T.lang]) return STATY_KARTY[j.id + T.lang];
  const i = BOD_ATLASU[j.id];
  /* souhrnná karta: tečka je jedna varieta a její státy nejsou státy celé skupiny (kečuánština by přišla o Peru) – jen `zeme` */
  const kody = i >= 0 && !BEZ_POLOHY[i] && !rozsahKarty(j.id, i).souhrn ? (PD.radky[i][3] || "").split(" ").filter(Boolean) : [];
  /* Glottolog u tečky neuvádí každý stát, kde je jazyk celostátně úřední (mandarínština a Singapur, audit 2. 1. 2027) – doplnit z CLDR */
  if (i >= 0 && !BEZ_POLOHY[i] && !rozsahKarty(j.id, i).souhrn) (PD.radky[i][14] || "").split(" ").forEach(function(x){ if (x && /[124]$/.test(x) && kody.indexOf(x.slice(0, 2)) < 0) kody.push(x.slice(0, 2)); });
  const jmK = function(k){ return PD.staty[T.lang][k] || k; }, ms = PD.mapaStatu || {};
  const videt = new Set(), ven = [];
  let doma = null;
  if (j.stred) { try { for (let k = 0; k < ZEME.length; k++) if (d3.geoContains(ZEME[k], j.stred)) { doma = ZEME[k].properties.name; break; } } catch (e) {} }
  const kodDoma = doma ? ms[doma] : null;
  if (doma && (j.zeme.indexOf(doma) >= 0 || (kodDoma && kody.indexOf(kodDoma) >= 0))) { ven.push(nazevZeme(doma)); videt.add(kodDoma || doma); }
  j.zeme.forEach(function(z){ const k = ms[z] || z; if (!videt.has(k)) { videt.add(k); ven.push(nazevZeme(z)); } });
  kody.filter(function(k){ return !videt.has(k); }).map(jmK).sort(function(a, b){ return a.localeCompare(b, T.locale); }).forEach(function(x){ ven.push(x); });
  return (STATY_KARTY[j.id + T.lang] = ven);
}
/* nářečí jazyka podle Glottologu (na glóbu nemají vlastní tečku); česky jen tam, kde máme překlad */
function oddilNareci(i){
  if (!(i >= 0) || !PD.nareci[i]) return null;
  const jmena = PD.nareci[i].split("|").map(function(n){ return T.lang === "cs" && PD.nareciCs[n] ? PD.nareciCs[n] : n; });
  const o = oddil(T.nareci + zavorka(cislo(jmena.length))), ul = prvek("ul", "staty");
  naplnVycet(ul, jmena, 24);
  o.appendChild(ul);
  o.appendChild(prvek("p", "pozn", T.nareciPozn));
  if (T.lang !== "en" && !(T.lang === "cs" && jmena.every(function(n, k){ return n !== PD.nareci[i].split("|")[k]; }))) o.appendChild(prvek("p", "pozn", T.nareciJmena));   // jména z Glottologu jsou anglická
  return o;
}
/* písmo a úřední status podle Unicode CLDR: kódy ISO 15924 („Cyrl Latn“) a státy se stupněm („CZ1 SK3“:
   1 úřední, 2 de facto, 3 regionálně). Jazyk atlasu bez tečky rejstříku (srbština…) je má v PD.atlasCldr. */
function cldrUdaje(i, id){
  const r = i >= 0 ? radek(i) : [], z = id && PD.atlasCldr[id] && !(r[13] || r[14]) ? PD.atlasCldr[id] : [r[13], r[14]];
  return {pisma: (z[0] || "").split(" ").filter(Boolean), uredni: (z[1] || "").split(" ").filter(Boolean)};
}
function nazvyPisem(kody){ return velke(vycet(kody.map(function(k){ return PD.pisma[T.lang][k] || k; }))); }
function oddilPisma(i, id){
  const kody = cldrUdaje(i, id).pisma;
  if (!kody.length && i >= 0 && radek(i)[15] && !ZNAKOVY[i]) {   // jen odhad CLDR (likelySubtags): ukázat jako odhad
    const o = oddil(T.pismo);
    o.appendChild(prvek("p", null, t("pismoOdhad", {p: nazvyPisem([radek(i)[15]])})));
    o.appendChild(prvek("p", "pozn", T.pismoOdhadPozn));
    return o;
  }
  if (!kody.length) return null;
  const o = oddil(T.pismo);
  o.appendChild(prvek("p", null, nazvyPisem(kody)));
  o.appendChild(prvek("p", "pozn", T.pismoPozn));
  return o;
}
function oddilUredni(i, id){
  const jmeno = function(x){ return PD.staty[T.lang][x.slice(0, 2)] || x.slice(0, 2); };
  const polozky = cldrUdaje(i, id).uredni.sort(function(x, y){ return x.slice(2) - y.slice(2) || jmeno(x).localeCompare(jmeno(y), T.locale); });
  if (!polozky.length) return null;
  const o = oddil(T.uredni), ul = prvek("ul", "staty");
  naplnVycet(ul, polozky.map(function(x){
    const stav = T.uredniStav[+x.slice(2)];
    return jmeno(x) + (stav ? (T.lang === "zh" ? zavorka(stav) : " · " + stav) : "");
  }), 16);
  o.appendChild(ul);
  o.appendChild(prvek("p", "pozn", polozky.some(function(x){ const n = +x.slice(2); return n === 2 || n === 3; }) ? T.uredniPozn : T.uredniZdroj));
  if (polozky.some(function(x){ return +x.slice(2) === 4; })) o.appendChild(prvek("p", "pozn", T.uredniZvlastni));
  return o;
}
function oddil(nadpisText){ const o = prvek("section"); o.appendChild(prvek("h3", null, nadpisText)); return o; }
/* počet mluvčích u jazyka z atlasu: odkud údaj je (hodnocení webu 28. 9. 2026: zdroj přímo u čísla) */
function oddilMluvciAtlas(j, i, znak){
  const o = oddil(znak ? T.znakuje : T.mluvci);
  o.appendChild(prvek("p", null, pocetMluvcich(j.mlu)));
  o.appendChild(prvek("p", "pozn", znak ? T.mluvciAtlasZnak : T.mluvciAtlas));
  const wdm = i >= 0 && Array.isArray(radek(i)[10]) ? radek(i)[10] : null;
  if (wdm) o.appendChild(prvek("p", "pozn", t(wdm[2] ? (znak ? "mluvciAtlasWdRodiliZnak" : "mluvciAtlasWdRodili") : "mluvciAtlasWd", {n: lidi(wdm[0]), rok: wdm[1] ? zavorka(wdm[1]) : ""})
    + (rozsahKarty(j.id, i).souhrn ? " " + t("mluvciWdVarieta", {x: jmenoZaznamu(i)}) : "")));   // souhrnná karta: číslo Wikidat patří jedné varietě
  return o;
}
function lidi(n){                  /* počet lidí: malá čísla přesně, velká zaokrouhleně, ale ne hrubě */
  if (n < 10000) return cislo(n);
  if (T.lang === "zh") {             // čínsky po deseti tisících (万) a stech milionech (亿): 25万, 1200万, 12亿
    if (n < 1e8) { const w = n < 1e6 ? Math.round(n / 1e3) / 10 : Math.round(n / 1e4); return cislo(w, Math.floor(w) === w ? 0 : 1) + "万"; }
    const y = Math.round(n / 1e7) / 10; return cislo(y, Math.floor(y) === y ? 0 : 1) + "亿";
  }
  if (n < 1e6) { const k = Math.round(n / 1000); return cislo(k) + " " + tvar(k, T.tisic); }
  if (n < 1e9) {
    const m = n < 1e7 ? Math.round(n / 1e5) / 10 : Math.round(n / 1e6);
    return cislo(m, Math.floor(m) === m ? 0 : 1) + " " + tvar(m, T.milionu);
  }
  const g = Math.round(n / 1e8) / 10;
  return cislo(g, Math.floor(g) === g ? 0 : 1) + " " + tvar(g, T.miliardy);
}
let hlaskyVzor = null;   // hlásky češtiny (nebo angličtiny) pro porovnání
function hlaskySrovnani(){
  const i = B.findIndex(function(b){ return b[5] === T.srovnavaciJazyk; });
  const h = i >= 0 ? radek(i)[6] : null;
  return Array.isArray(h) ? h : null;
}
/* cesta v rodokmenu jako řada štítků (rodina › větve › jazyk); klik otevře rodokmen */
/* cesta rodokmenem (rodina › větev › jazyk) jako oddíl záložky Rodina; dřív stála zvlášť pod štítky a zdvojovala štítek Rodina */
function cestaRodokmenu(i){
  $("k-cesta").hidden = true;
  if (!(i >= 0) || !strom || !strom.ma(i)) return null;
  const o = oddil(T.stromPlatno), nav = prvek("div", "k-cesta v-zalozce");
  const uzly = [];
  for (let u = radek(i)[2]; u >= 0; u = PD.nad[u]) uzly.unshift(u);
  let zobraz = uzly.map(function(u){ return nazevVetve(u, B[i][3]); });
  if (zobraz.length > 4) zobraz = [zobraz[0], "…"].concat(zobraz.slice(-2));
  zobraz.push(jmenoBodu(i));
  zobraz.forEach(function(n, k){
    if (k) nav.appendChild(prvek("span", "k-cesta-sip", "›"));
    if (n === "…") { nav.appendChild(prvek("span", "k-cesta-vynech", n)); return; }
    const b = prvek("button", k === zobraz.length - 1 ? "posledni" : null, n);
    b.type = "button";
    b.addEventListener("click", function(){ strom.otevriPro(i); });
    nav.appendChild(b);
  });
  o.appendChild(nav);
  return o;
}
function ukazKartuBodu(i){
  const r = radek(i), kodB = "b" + i;
  const novy = karta.dataset.jazyk !== kodB;
  if (novy) zalozkaVybrana = 0;
  karta.dataset.jazyk = kodB;
  otevriKartu("var(--cyan)", "var(--na-cyan)", novy);
  $("k-plne").hidden = true; tlPrehraj.hidden = true;
  const jmeno = jmenoBodu(i);
  $("k-kod").textContent = BEZ_POLOHY[i] ? T.bezDomova : souradnice(B[i][1], B[i][2]); $("k-kod").classList.add("sour");
  $("k-nazev").textContent = jmeno;
  $("k-domaci").textContent = jmeno !== B[i][0] ? t("teckaNazev", {x: B[i][0]}) : T.teckaMezinarodni;
  const od = $("k-odznak");
  const oblast = BEZ_POLOHY[i] ? "" : REJSTRIK.mm[B[i][4]];
  od.textContent = REJSTRIK.rr[B[i][3]] + (oblast ? " · " + oblast : "");
  od.hidden = false;

  const cestaO = cestaRodokmenu(i);
  const znak = ZNAKOVY[i] === 1;                       /* znakový jazyk: vlastní vysvětlení, ne „mluví se“ */
  const wdm = Array.isArray(r[10]) ? r[10] : null;     // [počet, rok, rodilí?] z Wikidat
  const zalMluvci = T.zalozkaMluvci;
  if (r[0] >= 0) stitek(T.vitalita, (znak ? T.aesZnak : T.aes)[r[0]][0], r[0], null, zalMluvci);
  if (wdm) stitek(znak ? T.znakuje : T.mluvci, lidi(wdm[0]), null, null, zalMluvci);
  else if (r[8] > 0) stitek(T.uzivatelu, lidi(r[8]), null, null, zalMluvci);
  if (r[4] > 0) stitek(T.nareci, cislo(r[4]), null, null, T.rodina);

  const prehled = [], mluvci = [], stavba = [], rod = [];
  { const c = civPodleTecky(i); if (c) prehled.push(tlacitkoCivilizace(c)); }   /* jazyk starověké civilizace: odkaz na její stránku */
  { const p = tlacitkoPutovaniBodu(i); if (p) prehled.push(p); }   /* tečka, ke které patří putování bez karty atlasu (aramejština) */
  if (znak) { const o = oddil(T.znakovyCo); o.appendChild(prvek("p", null, T.znakovyVysvetleni)); prehled.push(o); }
  const staty = BEZ_POLOHY[i] ? [] : (r[3] || "").split(" ").filter(Boolean);
  if (BEZ_POLOHY[i]) { const o = oddil(T.kdeMluviTecka); o.appendChild(prvek("p", null, t("bezDomovaText", {a: jmenoBodu(i)}))); prehled.push(o); }
  if (staty.length) {
    const o = oddil(znak ? T.kdeZnakuje : T.kdeMluviTecka), ul = prvek("ul", "staty");
    naplnVycet(ul, staty.map(function(k){ return PD.staty[T.lang][k] || k; }), 12);
    o.appendChild(ul); prehled.push(o);
  }
  if (wdm) {
    const o = oddil(znak ? T.znakuje : T.mluvci);
    o.appendChild(prvek("p", null, t("mluvciHodnota", {n: lidi(wdm[0])})));
    o.appendChild(prvek("p", "pozn", t(wdm[2] ? (znak ? "mluvciPoznRodiliZnak" : "mluvciPoznRodili") : "mluvciPozn", {rok: wdm[1] ? " " + wdm[1] : ""})));
    mluvci.push(o);
  } else if (r[8] > 0) {
    const o = oddil(T.uzivatelu);
    o.appendChild(prvek("p", null, t("uzivateluHodnota", {n: lidi(r[8])})));
    o.appendChild(prvek("p", "pozn", T.uzivateluPozn));
    mluvci.push(o);
  }
  if (r[0] >= 0) mluvci.push(oddilVitality(r[0], znak, rozsahKarty(null, i), i));
  { const u = oddilUredni(i); if (u) mluvci.push(u); }
  { const p = oddilPisma(i); if (p) mluvci.push(p); }
  const narO = oddilNareci(i);
  if (r[7] >= 0) {                                     /* ukázka textu: článek 1 deklarace */
    const u = PD.udhr[r[7]], o = oddil(T.ukazka);
    const q = prvek("blockquote", "ukazka", u[0]);
    if (u[1]) q.dir = "rtl";
    o.appendChild(q); o.appendChild(prvek("p", "pozn", T.ukazkaPopis)); prehled.push(o);
  }

  { const ot = oddilTypologie(i); if (ot) stavba.push(ot); }   /* typologie z WALS (odborné názvy a hodnoty) */
  if (Array.isArray(r[6])) {                           /* hlásky z PHOIBLE */
    const h = r[6], o = oddil(T.hlasky);
    let txt = t("hlaskyHodnota", {c: h[0], cs: tvar(h[0], T.souhlaska), v: h[1], vs: tvar(h[1], T.samohlaska)});
    if (h[2] > 0) txt += t("hlaskyTony", {t: h[2], ts: tvar(h[2], T.ton)});
    o.appendChild(prvek("p", null, txt + tecka()));
    if (!hlaskyVzor || hlaskyVzor.lang !== T.lang) hlaskyVzor = {lang: T.lang, h: hlaskySrovnani()};
    if (hlaskyVzor.h) o.appendChild(prvek("p", "pozn", t("hlaskySrovnani", {c: hlaskyVzor.h[0], v: hlaskyVzor.h[1]})));
    stavba.push(o);
  }
  if (r[1] >= 0) { const o = oddil(T.popsanost); o.appendChild(prvek("p", null, velke(T.med[r[1]]) + tecka())); stavba.push(o); }

  if (BEZ_RODU.has(B[i][3])) {                         /* umělý jazyk, pidžin…: žádná rodina, žádní příbuzní */
    const o = oddil(T.pribuzenstvo);
    o.appendChild(prvek("p", null, t("bezRodu", {a: jmenoBodu(i), druh: REJSTRIK.rr[B[i][3]]})));
    rod.push(o);
  } else if (r[2] >= 0) {                              /* příbuzenstvo a nejbližší příbuzní */
    const cesta = [];
    for (let u = r[2]; u >= 0; u = PD.nad[u]) cesta.unshift(PD.uzly[u]);
    cesta[0] = velke(REJSTRIK.rr[B[i][3]] || cesta[0]);
    const zobrazit = cesta.length > 4 ? [cesta[0], "…", cesta[cesta.length - 2], cesta[cesta.length - 1]] : cesta;
    const o = oddil(T.pribuzenstvo), p = prvek("p", "cesta");
    zobrazit.forEach(function(x, k){
      if (k) p.appendChild(prvek("span", "sipka", "›"));
      p.appendChild(prvek("span", null, x));
    });
    o.appendChild(p); rod.push(cestaO || o);

    const oblouk = vybrany && vybrany.i === i ? vybrany.pribuzni : [];   // ti, ke kterým vede oblouk, jdou první
    const bratri = (sourozenci.get(r[2]) || []).filter(function(j){ return j !== i; })
      .sort(function(x, y){ return (oblouk.indexOf(x) < 0) - (oblouk.indexOf(y) < 0); });
    if (bratri.length) {
      const o2 = oddil(T.sourozenci + zavorka(bratri.length)), ul = prvek("ul", "pribuzni");
      bratri.slice(0, 8).forEach(function(j){
        const li = prvek("li"), b = prvek("button", null, jmenoBodu(j));
        b.type = "button";
        b.addEventListener("click", function(){ vyberBod(j); });
        li.appendChild(b); ul.appendChild(li);
      });
      if (bratri.length > 8) ul.appendChild(prvek("li", "vic", t("aDalsichPribuznych", {n: bratri.length - 8})));
      o2.appendChild(ul); rod.push(o2);
    }
  }
  rod.push(tlacitkoRodokmenu(i));
  if (narO) rod.push(narO);
  zalozky([{nazev: T.zalozkaPrehled, uzly: prehled}, {nazev: zalMluvci, uzly: mluvci}, {nazev: T.zalozkaStavba, uzly: stavba}, {nazev: T.rodina, uzly: rod}]);

  const o = oddil(T.odkazyPopis), odk = prvek("div", "odkazy");
  const jmL = T.lang !== "cs" && T.lang !== "en" && PD.nazvy && PD.nazvy[T.lang] ? PD.nazvy[T.lang][i] : "";   // italské jméno (CLDR)
  const hledat = T.lang === "cs" && r[9] ? r[9] : jmL ? (T.lang === "de" ? jmL + " Sprache" : T.lang === "fr" ? "langue " + jmL : T.lang === "he" || T.lang === "zh" ? jmL : "lingua " + jmL) : B[i][0] + " language";
  /* Wikidata říkají jen, jestli je článek česky (1) a anglicky (2); v italské a německé verzi proto hledání v tom jazyce, jinak anglický článek */
  let wiki = "https://" + T.wikiDomena + "/w/index.php?search=" + encodeURIComponent(hledat);
  const clanky = r[12] || 0;                            // 1 = článek na cs Wikipedii, 2 = na en
  if (r[11] && clanky && !(jmL && T.lang !== "en")) {
    const web = (T.lang === "cs" && (clanky & 1)) || !(clanky & 2) ? "cswiki" : "enwiki";
    wiki = "https://www.wikidata.org/wiki/Special:GoToLinkedPage/" + web + "/Q" + r[11];
  }
  [[T.odkazGlottolog, "https://glottolog.org/glottolog?search=" + encodeURIComponent(B[i][0])],
   [T.odkazWikipedie, wiki]].forEach(function(x){
    const a = prvek("a", null, x[0] + " ↗"); a.href = x[1]; a.target = "_blank"; a.rel = "noopener";
    odk.appendChild(a);
  });
  o.appendChild(odk); o.appendChild(prvek("p", "pozn", T.teckaPozn));
  const pata = prvek("div", "podrobnosti k-pata"); pata.appendChild(o);
  kartaTelo.appendChild(pata);
}

/* ---------- zvuk: rodilý hlas, jinak výslovnost hlasem stránky, jinak aspoň text ---------- */
let hlasy = [];
function nactiHlasy(){ try { hlasy = window.speechSynthesis.getVoices() || []; } catch (e) { hlasy = []; } }
if ("speechSynthesis" in window) { nactiHlasy(); window.speechSynthesis.addEventListener("voiceschanged", nactiHlasy); }
function najdiHlas(kod){
  if (!kod || !hlasy.length) return null;
  const k = kod.toLowerCase().replace("_", "-"), zaklad = k.split("-")[0];
  const norm = function(v){ return v.lang.toLowerCase().replace("_", "-"); };
  return hlasy.filter(function(v){ return norm(v) === k; })[0]
      || hlasy.filter(function(v){ return norm(v).split("-")[0] === zaklad; })[0] || null;
}
/* 9 · rychlost výslovnosti (1×, 0,75×, 0,5×, pamatuje se) a průběh přehrávání na tlačítku */
let rychlostHlasu = 1;
try { const r = parseFloat(localStorage.getItem("atlas-rychlost")); if ([1, 0.75, 0.5].indexOf(r) >= 0) rychlostHlasu = r; } catch (e) {}
const tlRychlost = $("k-rychlost");
function obnovRychlost(){
  Array.prototype.forEach.call(tlRychlost.querySelectorAll("[data-r]"), function(b){ const r = +b.dataset.r; b.textContent = cislo(r, r === 1 ? 0 : 2).replace(/0$/, "") + "×"; b.setAttribute("aria-pressed", r === rychlostHlasu ? "true" : "false"); });
}
tlRychlost.addEventListener("click", function(e){
  const b = e.target.closest("[data-r]"); if (!b) return;
  rychlostHlasu = +b.dataset.r; obnovRychlost();
  try { if (rychlostHlasu === 1) localStorage.removeItem("atlas-rychlost"); else localStorage.setItem("atlas-rychlost", String(rychlostHlasu)); } catch (x) {}
  if (window.speechSynthesis && window.speechSynthesis.speaking) tlPrehraj.click();     // hraje: znovu novou rychlostí
});
obnovRychlost();
let prubehId = 0;
function prubehHlasu(u, delka, rate){
  cancelAnimationFrame(prubehId); tlPrehraj.style.removeProperty("--prubeh"); tlPrehraj.classList.toggle("hraje", !!u);
  if (!u) return;
  const t0 = performance.now(), odhad = Math.max(700, delka * 95 / rate);
  let hranice = 0;
  u.onboundary = function(ev){ if (ev.charIndex >= 0) hranice = Math.min(1, (ev.charIndex + (ev.charLength || 1)) / Math.max(1, delka)); };
  const krok = function(){ const p = Math.max(hranice, Math.min(0.95, (performance.now() - t0) / odhad)); tlPrehraj.style.setProperty("--prubeh", p.toFixed(3)); prubehId = requestAnimationFrame(krok); };
  prubehId = requestAnimationFrame(krok);
}
tlPrehraj.addEventListener("click", function(){
  if (!vybrany || vybrany.typ !== "atlas") return;
  const j = PODLE_ID[vybrany.id], stav = $("k-stav");
  stav.hidden = false;
  if (!("speechSynthesis" in window)) { stav.textContent = t("zvukNeumi", {x: j.prep}); return; }
  nactiHlasy();
  /* čínsky: záložní hlas čte anglickou výslovnost anglickým hlasem – čínský hlas by pinyinový přepis cizího pozdravu četl špatně */
  const zh = T.lang === "zh", rodily = najdiHlas(j.kod), zalozni = najdiHlas(zh ? "en-GB" : T.hlasZalozni);
  let text, hlas, rychlost;
  if (rodily) { text = j.pis.replace(/[!¡?¿]/g, ""); hlas = rodily; rychlost = 0.8; stav.textContent = T.zvukRodily; }
  else if (zalozni) { text = T.lang === "en" || zh ? j.t.en.prep.toLowerCase() : j.prep; hlas = zalozni; rychlost = 0.75; stav.textContent = T.zvukZalozni; }
  else { stav.textContent = t("zvukZadny", {x: j.prep}); return; }
  /* 25. 11. 2026 (uživatel: „nefunguje přehrávání“): události starého hlášení (zrušeného cancel()) nesmějí přepsat stav nového;
     když hlas mlčí (nezačne, nebo skončí hned), zkusí se bez pevně zvoleného hlasu a pak výslovnost záložním hlasem;
     teprve potom se ohlásí chyba. Hlášení se drží v proměnné, jinak ho Safari může uklidit dřív, než domluví. */
  const ss = window.speechSynthesis, cislo1 = ++hlaseniC, rate = rychlost * rychlostHlasu;
  const pokusy = [{text: text, hlas: hlas, lang: hlas.lang}];
  if (rodily) { pokusy.push({text: text, hlas: null, lang: j.kod});
    if (zalozni) pokusy.push({text: T.lang === "en" || zh ? j.t.en.prep.toLowerCase() : j.prep, hlas: zalozni, lang: zalozni.lang, zprava: T.zvukZalozni, rate: 0.75 * rychlostHlasu}); }
  const selhalo = function(){ popisPrehraj.textContent = T.znovu; prubehHlasu(null); stav.textContent = t("zvukChyba", {x: j.prep}); };
  const zkus = function(k){
    if (cislo1 !== hlaseniC) return;
    const pk = pokusy[k]; if (!pk) { selhalo(); return; }
    let zacalo = false, hotovo = false; const t0 = performance.now();
    const dalsi = function(){ if (hotovo || cislo1 !== hlaseniC) return; hotovo = true; clearTimeout(hlidac); try { ss.cancel(); } catch (e) {} setTimeout(function(){ zkus(k + 1); }, 90); };
    let hlidac = 0;
    try {
      const u = hlaseni = new SpeechSynthesisUtterance(pk.text);
      if (pk.hlas) u.voice = pk.hlas; u.lang = pk.lang; u.rate = pk.rate || rate;
      if (pk.zprava) stav.textContent = pk.zprava;
      popisPrehraj.textContent = T.posloucha;
      prubehHlasu(u, pk.text.length, u.rate);
      const hranice = u.onboundary;
      u.onstart = function(){ zacalo = true; };
      u.onboundary = function(ev){ zacalo = true; if (hranice) hranice(ev); };
      u.onend = function(){ if (hotovo || cislo1 !== hlaseniC) return;
        if (performance.now() - t0 < 140 && pk.text.length > 1) { dalsi(); return; }      // „domluvil“ dřív, než mohl začít: hlas mlčí
        hotovo = true; clearTimeout(hlidac); popisPrehraj.textContent = T.znovu; prubehHlasu(null); };
      u.onerror = function(ev){ if (hotovo || cislo1 !== hlaseniC) return; if (ev && (ev.error === "interrupted" || ev.error === "canceled")) return; dalsi(); };
      try { ss.resume(); } catch (e) {}
      ss.speak(u);
      hlidac = setTimeout(function(){ if (!zacalo && !ss.speaking) dalsi(); }, 1600);
    } catch (e) { dalsi(); }
  };
  if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(function(){ zkus(0); }, 90); } else zkus(0);
});
let hlaseni = null, hlaseniC = 0;

/* ---------- přepnutí jazyka bez nového listu ---------- */
const adresa = location.pathname.replace(/index\.html$/, "");
const korenWebu = VYCHOZI !== "cs" ? adresa.replace(new RegExp(VYCHOZI + "\\/$"), "") : adresa;
/* na vlastních doménách leží každá verze na své: atlasjazyku.cz česky, thelanguageatlas.com anglicky (bez /en/),
   italsky thelanguageatlas.com/it/, německy thelanguageatlas.com/de/ */
const DOMENY = { cs: "https://atlasjazyku.cz/", en: "https://thelanguageatlas.com/", it: "https://thelanguageatlas.com/it/", de: "https://thelanguageatlas.com/de/", fr: "https://thelanguageatlas.com/fr/", he: "https://thelanguageatlas.com/he/", zh: "https://thelanguageatlas.com/zh/" };
const naDomene = /(^|\.)(atlasjazyku\.cz|thelanguageatlas\.com)$/.test(location.hostname);
function korenVerze(l){ return naDomene ? DOMENY[l] : (l === "cs" ? korenWebu : korenWebu + l + "/"); }
const odkazJinam = $("jazyk-prepinac");
/* ---------- O datech: odkud co je, co je odhad, verze dat a licence (texty T.oDatech, data VERZE z buildu) ---------- */
const oDatech = $("o-datech");
function postavODatech(){
  const O = T.oDatech, datum = function(d){ return d ? new Date(d + "T12:00:00").toLocaleDateString(T.locale, {day: "numeric", month: "long", year: "numeric"}) : "–"; };
  const dosad = function(s){ return s.replace(/\{(\w+)\}/g, function(_, k){
    return {g: cislo(POCET_B), n: cislo(POLOZEK_SEZNAMU), a: cislo(JAZYKY.length), gdat: datum(VERZE.glottolog), pdat: datum(VERZE.podrobnosti), wdat: datum(VERZE.wikidata)}[k] || ""; }); };
  oDatech.textContent = "";
  const hlava = prvek("div", "od-hlava");
  const h = prvek("h2", null, O.nadpis); h.id = "od-nadpis"; hlava.appendChild(h);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", O.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ oDatech.close(); });
  hlava.appendChild(x); oDatech.appendChild(hlava);
  const telo = prvek("div", "od-telo");
  telo.appendChild(prvek("p", "od-uvod", dosad(O.uvod)));
  O.oddily.forEach(function(o){
    const sekce = prvek("section"); sekce.appendChild(prvek("h3", null, dosad(o.h)));
    o.p.forEach(function(t){ sekce.appendChild(prvek("p", null, dosad(t))); });
    telo.appendChild(sekce);
  });
  const sekce = prvek("section"); sekce.appendChild(prvek("h3", null, O.verzeNadpis));
  const tab = prvek("table", "od-verze"), tb = document.createElement("tbody");
  O.verze.forEach(function(v){ const tr = document.createElement("tr"); v.forEach(function(b){ tr.appendChild(prvek("td", null, dosad(b))); }); tb.appendChild(tr); });
  tab.appendChild(tb); sekce.appendChild(tab); telo.appendChild(sekce);
  oDatech.appendChild(telo);
}
function otevriODatech(){
  postavODatech();
  if (oDatech.showModal) { if (!oDatech.open) oDatech.showModal(); } else oDatech.setAttribute("open", "");
  oDatech.querySelector(".od-telo").scrollTop = 0;
}
$("tl-o-datech").addEventListener("click", otevriODatech);
/* ---------- kalendář jazykových dnů: všechny význačné dny Jazyka dne, klik vybere jazyk (přání uživatele 25. 9. 2026) ---------- */
const kalendar = $("kalendar");
function postavKalendar(){
  const K = T.kalendar, dnes = new Date(), dnesKlic = String(dnes.getMonth() + 1).padStart(2, "0") + "-" + String(dnes.getDate()).padStart(2, "0");
  kalendar.textContent = "";
  const hlava = prvek("div", "od-hlava");
  const h = prvek("h2", null, K.nadpis); h.id = "kal-nadpis"; hlava.appendChild(h);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", T.oDatech.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ kalendar.close(); });
  hlava.appendChild(x); kalendar.appendChild(hlava);
  const telo = prvek("div", "od-telo");
  telo.appendChild(prvek("p", "od-uvod", K.uvod));
  const rok = dnes.getFullYear();
  const dny = Object.keys(DNY).concat(["09-26"]).map(function(k){       // pohyblivé dny („09-so2“) na letošní datum
    const d = /^\d\d-\d\d$/.test(k) ? new Date(rok, +k.slice(0, 2) - 1, +k.slice(3)) : dataPohyblivehoDne(k, rok);
    return {k: k, d: d, t: klicDne(d)};
  }).sort(function(a, b){ return a.d - b.d; });
  let mesic = -1, seznamM = null, cil = null;
  dny.forEach(function(x){
    const k = x.k, m = x.d.getMonth() + 1, den = x.d.getDate(), edl = k === "09-26", s = DNY[k];
    const j = edl ? null : s.kod ? (bodDne(s) >= 0 ? jazykZDne(s) : null) : PODLE_ID[s.id];
    if (!edl && !j) return;
    if (m !== mesic) {
      mesic = m;
      telo.appendChild(prvek("h3", null, new Date(2026, m - 1, 1).toLocaleDateString(T.locale, {month: "long"})));
      seznamM = prvek("ul", "kal-seznam"); telo.appendChild(seznamM);
    }
    const jeDnes = x.t === dnesKlic;
    const li = prvek("li"), b = prvek("button", "kal-den" + (jeDnes ? " dnes" : "")); b.type = "button";
    b.appendChild(prvek("span", "kal-datum", T.lang === "cs" ? den + ". " + m + "." : new Date(2026, m - 1, den).toLocaleDateString(T.locale, {day: "numeric", month: "short"})));
    const st = prvek("span", "kal-stred");
    if (edl) { st.appendChild(prvek("b", "kal-jazyk", T.denJazykuNadpis)); st.appendChild(prvek("span", "kal-proc", K.edl)); }
    else {
      const jm = prvek("b", "kal-jazyk"); const pz = prvek("span", "kal-pz", j.pis); if (j.kod) pz.lang = j.kod; pz.dir = "auto";
      jm.appendChild(pz); jm.appendChild(document.createTextNode(" " + j.n)); st.appendChild(jm);
      st.appendChild(prvek("span", "kal-proc", s[T.lang]));
    }
    if (jeDnes) st.appendChild(prvek("span", "kal-dnes", K.dnes));
    b.appendChild(st);
    b.addEventListener("click", function(){
      kalendar.close();
      if (edl) { spustEU("evropa"); return; }
      if (j.bod >= 0) { if (skryty[j.bod]) zrusFiltry(); vyberBod(j.bod); return; }
      if (atlasSkryty(j)) zrusFiltry();
      vyber(j.id);
    });
    li.appendChild(b); seznamM.appendChild(li);
    if (!cil && x.t >= dnesKlic) cil = b;        // otevře se u dnešního nebo nejbližšího dalšího dne
  });
  telo.appendChild(prvek("p", "kal-pozn", K.ostatni));
  kalendar.appendChild(telo);
  return cil;
}
function otevriKalendar(){
  const cil = postavKalendar();
  if (kalendar.showModal) { if (!kalendar.open) kalendar.showModal(); } else kalendar.setAttribute("open", "");
  const telo = kalendar.querySelector(".od-telo");
  telo.scrollTop = cil ? Math.max(0, cil.offsetTop - telo.offsetTop - 60) : 0;
}
$("tl-kalendar-pat").addEventListener("click", otevriKalendar);
/* ---------- podrobný návod (přání uživatele 25. 9. 2026): okno z patičky a z nápovědy pod otazníkem ---------- */
const navodOkno = $("navod");
const VEJCE_SVG = '<svg class="vejce" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1.2C6.6 1.2 2.6 10.8 2.6 18.3a9.4 9.4 0 0 0 18.8 0C21.4 10.8 17.4 1.2 12 1.2Z" fill="#F6EBD3" stroke="currentColor" stroke-width="1.1"/><path d="M3.6 14.6l2.1 2 2.1-2 2.1 2 2.1-2 2.1 2 2.1-2 2.1 2 2.1-2" fill="none" stroke="#D23A2B" stroke-width="1.5" stroke-linejoin="round"/><g fill="#D99A12"><circle cx="8.4" cy="8.6" r="1.1"/><circle cx="15.6" cy="8.6" r="1.1"/><circle cx="12" cy="5.4" r=".9"/><circle cx="7.4" cy="22" r="1.1"/><circle cx="12" cy="24.2" r="1.1"/><circle cx="16.6" cy="22" r="1.1"/></g></svg>';
function postavNavod(){
  const N = T.navod;
  navodOkno.textContent = "";
  const hlava = prvek("div", "od-hlava");
  const h = prvek("h2", null, N.nadpis); h.id = "nav-nadpis"; hlava.appendChild(h);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", T.oDatech.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ navodOkno.close(); });
  hlava.appendChild(x); navodOkno.appendChild(hlava);
  const telo = prvek("div", "od-telo");
  telo.appendChild(prvek("p", "od-uvod", N.uvod));
  N.oddily.forEach(function(o){
    const sekce = prvek("section"); sekce.appendChild(prvek("h3", null, o.h));
    o.p.forEach(function(t){ sekce.appendChild(prvek("p", null, t)); });
    telo.appendChild(sekce);
  });
  /* tajemství atlasu: malé vajíčko na konci návodu, klepnutím se rozbalí popis všech „velikonočních vajíček“ (uživatel 29. 9. 2026) */
  const TJ = N.tajemstvi, det = prvek("details", "navod-tajemstvi"), sum = prvek("summary");
  sum.title = TJ.tlacitko; sum.setAttribute("aria-label", TJ.tlacitko);
  sum.innerHTML = VEJCE_SVG; det.appendChild(sum);
  const ob = prvek("div", "tajemstvi-obsah"); ob.appendChild(prvek("h3", null, TJ.nadpis)); ob.appendChild(prvek("p", null, TJ.uvod));
  const dl = prvek("dl"); TJ.polozky.forEach(function(x){ dl.appendChild(prvek("dt", null, x[0])); dl.appendChild(prvek("dd", null, x[1])); });
  ob.appendChild(dl); det.appendChild(ob);
  det.addEventListener("toggle", function(){ if (det.open) ob.scrollIntoView({block: "nearest", behavior: bezPohybu.matches ? "auto" : "smooth"}); });
  telo.appendChild(det);
  navodOkno.appendChild(telo);
}
function otevriNavod(){
  zavriNapovedu(true);
  postavNavod();
  if (navodOkno.showModal) { if (!navodOkno.open) navodOkno.showModal(); } else navodOkno.setAttribute("open", "");
  navodOkno.querySelector(".od-telo").scrollTop = 0;
}
$("tl-navod-pat").addEventListener("click", otevriNavod);
$("napoveda-navod").addEventListener("click", otevriNavod);
navodOkno.addEventListener("click", function(e){ if (e.target === navodOkno) navodOkno.close(); });
/* ---------- jazyky starověku: stránka o civilizaci nad glóbem (šablona src/starovek.js, data data/starovek.json) ----------
   Vstupy: dlaždice „Jazyky starověku“ v seznamu, tlačítko na kartě tečky jazyka civilizace a odkaz #chetite / #hittites. */
const civOkno = $("civ-okno");
var civOtevrena = null;            // var: kodVyberu() se volá i dřív, než skript k deklaraci dojde
/* stránka s polem jazyky (např. Slova z češtiny ve světě: ["cs"]) patří jen čtenářům v těch jazycích – jinde není v nabídce,
   hledání, rozcestníku ani v textech pro AI (uživatel 25. 10. 2026: „ani tohle není v jiných jazycích potřeba“) */
function proCtenare(c){ return !c.jazyky || c.jazyky.indexOf(T.lang) >= 0; }
function civilizace(id){ return STAROVEK_DATA.civilizace.find(function(c){ return proCtenare(c) && (c.id === id || c.adresa.cs === id || c.adresa.en === id || c.adresa[T.lang] === id); }) || null; }
function civPodleTecky(i){ const k = REJSTRIK.g[i]; return k ? STAROVEK_DATA.civilizace.find(function(c){ return !c.sekce && (c.tecky || []).indexOf(k) >= 0; }) || null : null; }   // Příběhy tlačítko na kartě jazyka nedávají
/* stránky jedné sekce: Jazyky starověku (bez pole sekce) nebo Příběhy jazyků (sekce „pribehy“) */
function strankySekce(sekce){ return STAROVEK_DATA.civilizace.filter(function(c){ return (c.sekce || "starovek") === sekce && proCtenare(c); }); }
function textySekce(sekce){ return sekce === "pribehy" ? T.pribehy : T.starovek; }
/* odkaz z Příběhů na typologickou mapu (#mapa-138A): obarví glóbus podle vlastnosti WALS, nebo podle písma (#mapa-pismo) */
function ukazMapu(id){
  const k = id === "pismo" ? PISMO_K : TYP.vlastnosti.findIndex(function(v){ return v.id === id; });
  if (k < 0) return;
  if (civOkno.open) civOkno.close();
  if (typVlastnost !== k) nastavTypologii(k);
  nahoruKeGlobu();
}
function nactiPismaCivilizace(c){
  const url = STAROVEK.odkazPisma(c);
  if (!url || document.querySelector('link[data-civ="' + c.id + '"]')) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = url; l.dataset.civ = c.id; document.head.appendChild(l);
}
/* orientace v dlouhém článku: obsah s odkazy na oddíly a tlačítko zpět na začátek (kontrola designu 13. 12. 2026) */
function obsahClanku(svitek){
  const telo = svitek.querySelector(".civ-telo"); if (!telo) return;
  const h = Array.prototype.filter.call(telo.querySelectorAll("h2"), function(x){ return !x.closest(".civ-fakta, .civ-dalsi, .civ-obsah"); });
  if (h.length >= 4) {
    const nav = prvek("nav", "civ-obsah"), ol = prvek("ol"); nav.setAttribute("aria-label", T.civObsah);
    nav.appendChild(prvek("h2", null, T.civObsah));
    h.forEach(function(x){
      const li = prvek("li"), a = prvek("a", null, x.textContent); a.tabIndex = 0; a.setAttribute("role", "link");
      const jdi = function(){ svitek.scrollTo({top: x.getBoundingClientRect().top - svitek.getBoundingClientRect().top + svitek.scrollTop - 74, behavior: bezPohybu.matches ? "auto" : "smooth"}); x.tabIndex = -1; x.focus({preventScroll: true}); };
      a.addEventListener("click", jdi); a.addEventListener("keydown", function(e){ if (e.key === "Enter") { e.preventDefault(); jdi(); } });
      li.appendChild(a); ol.appendChild(li);
    });
    nav.appendChild(ol);
    const fakta = telo.querySelector(".civ-fakta");
    if (fakta && fakta.parentNode === telo) telo.insertBefore(nav, fakta.nextSibling); else telo.insertBefore(nav, telo.firstChild);
  }
  const nahoru = prvek("button", "civ-nahoru", "↑ " + T.civNahoru); nahoru.type = "button";
  nahoru.addEventListener("click", function(){ svitek.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"}); svitek.focus({preventScroll: true}); });
  svitek.addEventListener("scroll", function(){ nahoru.classList.toggle("videt", svitek.scrollTop > 900); }, {passive: true});
  svitek._nahoru = nahoru;
}
function postavCivilizaci(c){
  const F = STAROVEK_DATA.foto[c.id] || {};
  const svitek = prvek("div", "civ-svitek");
  svitek.tabIndex = -1; svitek.setAttribute("autofocus", "");     // fokus do textu: šipky a mezerník hned posouvají stránku
  svitek.innerHTML = STAROVEK.html(c, T.lang, {
    U: T.starovek,
    foto: function(k){ return F.zaklad ? F.zaklad + c.fotky[k].soubor : F[k]; },
    fotoMala: F.zaklad ? function(k){ return F.zaklad + k + "-720.jpg"; } : null,
    malba: F.zaklad ? '<img src="' + F.zaklad + 'malba.jpg" alt="" width="1200" height="630">' : '<img alt="" width="800" height="500">',
    tecka: function(k){ return PODLE_KODU.has(k) ? {nazev: jmenoBodu(PODLE_KODU.get(k))} : null; },
    vsechny: STAROVEK_DATA.civilizace,
    dalsi: strankySekce(c.sekce || "starovek"),
    cesty: CESTY
  });
  obsahClanku(svitek);
  if (!F.zaklad) { const img = svitek.querySelector(".civ-malba img"), cesta = malbaObrazek("civ-" + c.id); if (cesta) cesta.then(function(u){ if (u) img.src = u; }); }
  const x = prvek("button", "civ-zavrit"); x.type = "button"; x.setAttribute("aria-label", T.starovek.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>';
  x.addEventListener("click", function(){ civOkno.close(); });
  const zpet = prvek("button", "civ-zpet"); zpet.type = "button";      /* zpět do výběru civilizací (uživatel 26. 9. 2026) */
  zpet.innerHTML = '<svg aria-hidden="true"><use href="#i-zpet"/></svg>'; zpet.appendChild(document.createTextNode(textySekce(c.sekce || "starovek").stitek));
  zpet.addEventListener("click", function(){ civOkno.close(); otevriSekci(c.sekce || "starovek"); });
  civOkno.replaceChildren(x, zpet, svitek);
  if (svitek._nahoru) civOkno.appendChild(svitek._nahoru);
  svitek.addEventListener("click", function(e){
    const dc = e.target.closest && e.target.closest("[data-civ]");
    if (dc) { otevriCivilizaci(dc.dataset.civ); return; }
    const dm = e.target.closest && e.target.closest("[data-mapa]");
    if (dm) { ukazMapu(dm.dataset.mapa); return; }
    const dcs = e.target.closest && e.target.closest("[data-cesta]");
    if (dcs) { spustCestu(dcs.dataset.cesta); return; }
    const b = e.target.closest && e.target.closest("[data-tecka]");
    if (!b || !PODLE_KODU.has(b.dataset.tecka)) return;
    const i = PODLE_KODU.get(b.dataset.tecka);
    civOkno.close();
    if (skryty[i]) zrusFiltry();
    vyberBod(i);
  });
}
function otevriCivilizaci(id){
  const c = civilizace(id);
  if (!c) return;
  civOtevrena = c.id;
  nactiPismaCivilizace(c);
  postavCivilizaci(c);
  if (civOkno.showModal) { if (!civOkno.open) civOkno.showModal(); } else civOkno.setAttribute("open", "");
  civOkno.querySelector(".civ-svitek").scrollTop = 0;
  /* otevření článku je krok v historii (Zpět ho zavře); při čtení adresy a v artefaktu se historie jen přepíše */
  if (decodeURIComponent(location.hash.slice(1)) !== c.adresa[T.lang])
    try { history[ARTEFAKT || ctuOdkaz ? "replaceState" : "pushState"](null, "", location.pathname + location.search + "#" + c.adresa[T.lang]); obnovOdkazJinam(); } catch (e) {}
}
let civTise = false;                       // článek zavírá Zpět / Vpřed v prohlížeči: adresa už sedí, další krok historie se nepřidává
civOkno.addEventListener("close", function(){ civOtevrena = null; if (civTise) { civTise = false; return; } zapisOdkaz(); });
civOkno.addEventListener("click", function(e){ if (e.target === civOkno) civOkno.close(); });
/* dlaždice do seznamu jazyků (nahoře, pod jazykem dne; při hledání jen když hledání sedí) */
function kartaStarovek(hledane, sekce){
  const civ = strankySekce(sekce || "starovek").filter(function(c){ return !hledane || (c.hledat + " " + bezDiakritiky(c[T.lang].nazev)).indexOf(hledane) >= 0; });
  if (!civ.length) return null;
  const k = prvek("section", "starovek-karta"), U = textySekce(sekce || "starovek");
  k.setAttribute("aria-label", U.stitek);
  const st = prvek("p", "starovek-stitek"); st.innerHTML = '<svg aria-hidden="true" width="14" height="14"><use href="#i-kniha"/></svg>';
  st.appendChild(document.createTextNode(U.stitek)); k.appendChild(st);
  civ.forEach(function(c){
    const b = prvek("button", "starovek-tl"); b.type = "button";
    b.appendChild(malbaCivilizace(c));
    const t = prvek("span"); t.appendChild(prvek("b", null, c[T.lang].nazev)); t.appendChild(prvek("small", null, c[T.lang].podtitul)); b.appendChild(t);
    b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
    b.addEventListener("click", function(){ otevriCivilizaci(c.id); });
    k.appendChild(b);
  });
  return k;
}
/* nabídka Jazyky starověku pod ikonou chrámu v záhlaví (přání uživatele 26. 9. 2026: „schovat do menu, ikona v rohu“) */
const starovekOkno = $("starovek-okno");
function otevriStarovek(){ otevriSekci("starovek"); }
/* Jazyky starověku: přehledy v podbarveném bloku, předěl, civilizace. Příběhy jazyků: skupiny s nadpisy (Slova na cestách…). */
function otevriSekci(sekce){
  const U = textySekce(sekce);
  starovekOkno.textContent = ""; starovekOkno.dataset.sekce = sekce;
  const hlava = prvek("div", "od-hlava");
  const h = prvek("h2", null, U.stitek); h.id = "st-nadpis"; hlava.appendChild(h);
  const x = prvek("button", "zavrit"); x.type = "button"; x.setAttribute("aria-label", T.oDatech.zavrit);
  x.innerHTML = '<svg aria-hidden="true"><use href="#i-krizek"/></svg>'; x.addEventListener("click", function(){ starovekOkno.close(); });
  hlava.appendChild(x); starovekOkno.appendChild(hlava);
  const telo = prvek("div", "od-telo");
  telo.appendChild(prvek("p", "od-uvod", U.uvod));
  /* přehledy (rodokmen písem, slovníček) mají vlastní podbarvený blok, pod ním ozdobný předěl a pak civilizace */
  const prehledy = prvek("div", "starovek-prehledy");
  const predel = prvek("div", "starovek-predel"); predel.setAttribute("aria-hidden", "true"); predel.appendChild(prvek("span"));
  let skupina = null, putovaniVlozeno = false;
  /* Putování jazyků (uživatel 29. 9. 2026 vybral „skupinu v Příbězích“): dlaždice za skupinou Slova na cestách */
  const vlozPutovani = function(){
    if (putovaniVlozeno || sekce !== "pribehy" || !PUTOVANI.length) return; putovaniVlozeno = true;
    telo.appendChild(prvek("h3", "pribehy-skupina", (U.skupiny || {}).putovani || "Putování"));
    /* napřed putování jazyka čtenáře, pak ostatní podle abecedy – v anglické verzi nemá být první čeština */
    const poradi = PUTOVANI.slice().sort(function(a, b){
      return (b.atlas === T.lang) - (a.atlas === T.lang) || a.nazev[T.lang].localeCompare(b.nazev[T.lang], T.lang);
    });
    poradi.forEach(function(pj){
      const b = prvek("button", "starovek-tl"); b.type = "button";
      const civ = pj.obrazek && STAROVEK_DATA.civilizace.find(function(c){ return c.id === pj.obrazek; });
      b.dataset.put = pj.id;
      if (civ) { b.appendChild(malbaCivilizace(civ)); const t = prvek("span"); t.appendChild(prvek("b", null, pj.nazev[T.lang])); t.appendChild(prvek("small", null, pj.podtitul[T.lang])); b.appendChild(t);
        b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>'); b.addEventListener("click", function(){ starovekOkno.close(); spustPutovani(pj.id); }); telo.appendChild(b); return; }
      const m = prvek("span", "starovek-malba"), i = prvek("img"); i.alt = ""; i.decoding = "async"; m.appendChild(i);
      const ukaz = function(url){ if (url && i.isConnected) { i.onload = function(){ i.classList.add("ukazana"); }; i.src = url; } };
      if (!ARTEFAKT && location.protocol !== "file:") { i.onload = function(){ i.classList.add("ukazana"); }; i.onerror = function(){ i.onerror = null; const c = malbaObrazek(pj.atlas); if (c) c.then(ukaz); }; i.src = "/malby/" + pj.atlas + ".jpg"; }
      else { const c = malbaObrazek(pj.atlas); if (c) c.then(ukaz); }
      b.appendChild(m);
      const t = prvek("span"); t.appendChild(prvek("b", null, pj.nazev[T.lang])); t.appendChild(prvek("small", null, pj.podtitul[T.lang])); b.appendChild(t);
      b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
      b.addEventListener("click", function(){ starovekOkno.close(); spustPutovani(pj.id); });
      telo.appendChild(b);
    });
  };
  strankySekce(sekce).forEach(function(c){
    if (sekce === "pribehy" && c.skupina !== skupina) { if (skupina === "slova") vlozPutovani(); skupina = c.skupina; telo.appendChild(prvek("h3", "pribehy-skupina", (U.skupiny || {})[skupina] || skupina)); }
    const b = prvek("button", "starovek-tl"); b.type = "button"; b.dataset.civ = c.id;
    b.appendChild(malbaCivilizace(c));
    const t = prvek("span"); t.appendChild(prvek("b", null, c[T.lang].nazev)); t.appendChild(prvek("small", null, c[T.lang].podtitul)); b.appendChild(t);
    b.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#i-dal"/></svg>');
    b.addEventListener("click", function(){ starovekOkno.close(); otevriCivilizaci(c.id); });
    if (c.prehled) prehledy.appendChild(b);
    else { if (prehledy.childNodes.length && !prehledy.parentNode) { telo.appendChild(prehledy); telo.appendChild(predel); } telo.appendChild(b); }
  });
  vlozPutovani();                                // kdyby za Slovy na cestách žádná skupina nebyla
  starovekOkno.appendChild(telo);
  rejstrikSNahledem(telo);
  if (starovekOkno.showModal) { if (!starovekOkno.open || starovekOkno.dataset.zavira) starovekOkno.showModal(); } else starovekOkno.setAttribute("open", "");
}
/* 7 · rejstřík s náhledem (14. 11. 2026): na širokém okně je nabídka seznam jmen jako v rejstříku knihy a vpravo velká malba
   s podtitulem a úvodem stránky, která se mění podle toho, na čem je myš nebo fokus. Na úzkém okně zůstávají dlaždice. */
function rejstrikSNahledem(telo){ rejstrik(starovekOkno, telo, popisStranky); }
/* náhled stránky Jazyků starověku, Příběhů nebo putování: velká malba, podtitul a perex */
function popisStranky(b){
  const web = !ARTEFAKT && /^https?:$/.test(location.protocol);
  const c = b.dataset.civ && STAROVEK_DATA.civilizace.find(function(x){ return x.id === b.dataset.civ; });
  const pj = b.dataset.put && PUTOVANI.find(function(x){ return x.id === b.dataset.put; });
  const mala = b.querySelector(".starovek-malba img");
  let url = mala && mala.src || "";
  if (web && c) url = "/starovek/" + c.id + "/malba.jpg";
  else if (web && pj && !pj.obrazek) url = "/malby/" + pj.atlas + ".jpg";
  else if (web && pj && pj.obrazek) url = "/starovek/" + pj.obrazek + "/malba.jpg";
  return {url: url, zaloha: mala && mala.src, per: c && c[T.lang] && c[T.lang].perex ? c[T.lang].perex : pj && pj.uvod ? pj.uvod[T.lang] || "" : ""};
}
/* 7 · rejstřík (14.–15. 11. 2026): nabídky Jazyků starověku, Příběhů i Map vypadají stejně – seznam jmen jako v rejstříku knihy
   (v každé šířce okna, bez dlaždic s obrázky); od 980 px je vpravo velký náhled toho, na čem je myš nebo fokus.
   popis(b) vrací {url, zaloha, per, kruh, legenda: [[css barva, text]]}. */
function rejstrik(okno, telo, popis){
  okno.classList.remove("rejstrik-siroky"); okno.classList.add("rejstrik");
  if (!window.matchMedia("(min-width: 980px)").matches) return;
  okno.classList.add("rejstrik-siroky");
  const nah = prvek("aside", "st-nahled"); nah.setAttribute("aria-live", "polite");
  const ram = prvek("div", "st-nahled-obr"), img = prvek("img"); img.alt = ""; img.decoding = "async"; ram.appendChild(img);
  const h = prvek("h3"), pod = prvek("p", "st-nahled-pod"), per = prvek("p", "st-nahled-perex"), leg = prvek("ul", "st-nahled-leg");
  nah.appendChild(ram); nah.appendChild(h); nah.appendChild(pod); nah.appendChild(per); nah.appendChild(leg);
  const obal = prvek("div", "st-rejstrik"); obal.appendChild(nah);
  telo.parentNode.insertBefore(obal, telo); obal.insertBefore(telo, nah);
  let ted = null;
  function ukaz(b){
    if (!b || b === ted) return; ted = b;
    Array.prototype.forEach.call(telo.querySelectorAll(".starovek-tl.akt"), function(x){ x.classList.remove("akt"); });
    b.classList.add("akt");
    const d = popis(b);
    ram.classList.toggle("kruh", !!d.kruh);
    img.classList.remove("ukazana");
    if (d.url) { const nove = new Image(); nove.onload = function(){ if (ted === b) { img.src = d.url; img.classList.add("ukazana"); } };
      nove.onerror = function(){ if (d.zaloha && ted === b) { img.src = d.zaloha; img.classList.add("ukazana"); } }; nove.src = d.url; }
    h.textContent = (b.querySelector("b") || {}).textContent || "";
    pod.textContent = (b.querySelector("small") || {}).textContent || "";
    per.textContent = d.per || "";
    leg.textContent = "";
    (d.legenda || []).forEach(function(x){ const li = prvek("li"), i = prvek("i"); i.style.background = x[0]; li.appendChild(i); li.appendChild(document.createTextNode(x[1])); leg.appendChild(li); });
  }
  telo.addEventListener("pointerover", function(e){ ukaz(e.target.closest(".starovek-tl")); });
  telo.addEventListener("focusin", function(e){ ukaz(e.target.closest(".starovek-tl")); });
  ukaz(telo.querySelector('.starovek-tl[aria-pressed="true"]') || telo.querySelector(".starovek-tl[data-civ]:not(.starovek-prehledy .starovek-tl)") || telo.querySelector(".starovek-tl"));
}
$("tl-starovek").addEventListener("click", otevriStarovek);
$("tl-starovek").hidden = !strankySekce("starovek").length;
$("tl-pribehy").addEventListener("click", function(){ otevriSekci("pribehy"); });
$("tl-pribehy").hidden = !strankySekce("pribehy").length;
starovekOkno.addEventListener("click", function(e){ if (e.target === starovekOkno) starovekOkno.close(); });
/* tlačítko na kartě tečky, jejíž jazyk patří k civilizaci (chetitština, luvijština…) */
/* náhled ilustrace civilizace: hotový malý obrázek (nahled.jpg), jinak živě kreslený akvarel */
function malbaCivilizace(c){
  const m = prvek("span", "starovek-malba"), u = STAROVEK_DATA.nahled && STAROVEK_DATA.nahled[c.id];
  if (u) { const i = prvek("img"); i.alt = ""; i.decoding = "async"; i.className = "ukazana"; i.src = u; m.appendChild(i); }
  else vlozMalbu(m, "civ-" + c.id);
  return m;
}
function tlacitkoCivilizace(c){
  const b = prvek("button", "k-civ"); b.type = "button";
  b.appendChild(malbaCivilizace(c));
  const t = prvek("span"); t.appendChild(prvek("b", null, c[T.lang].nazev)); t.appendChild(prvek("small", null, T.starovek.karta)); b.appendChild(t);
  b.addEventListener("click", function(){ otevriCivilizaci(c.id); });
  return b;
}

kalendar.addEventListener("click", function(e){ if (e.target === kalendar) kalendar.close(); });
oDatech.addEventListener("click", function(e){ if (e.target === oDatech) oDatech.close(); });   // klik vedle okna zavře
const puvodniOdkaz = {};
Array.prototype.forEach.call(odkazJinam.querySelectorAll("a[data-l]"), function(a){ puvodniOdkaz[a.dataset.l] = a.getAttribute("href"); });
function prelozStranku(){
  document.documentElement.lang = T.lang;
  document.documentElement.dir = T.lang === "he" ? "rtl" : "ltr";   // ivrit zprava doleva (26. 10. 2026)
  document.title = T.nazev;
  Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function(el){ el.textContent = tx(el.dataset.t); });
  [["title", "tTitle"], ["aria-label", "tAriaLabel"], ["placeholder", "tPlaceholder"]].forEach(function(a){
    Array.prototype.forEach.call(document.querySelectorAll("[data-t-" + a[0] + "]"), function(el){ el.setAttribute(a[0], T[el.dataset[a[1]]]); });
  });
  const zpetna = $("zpetna-odkaz");        // e-mail se zpětnou vazbou (info@atlasjazyku.cz), předmět podle jazyka
  zpetna.setAttribute("href", "mailto:" + T.zpetnaAdresa + "?subject=" + encodeURIComponent(T.zpetnaPredmet));
  if (ARTEFAKT) { zpetna.target = "_blank"; zpetna.rel = "noopener"; }   // v náhledu artefaktu smí ven jen nové okno
  $("tl-o-datech-text").textContent = T.oDatech.odkaz;
  obnovLegenduVitality();
  /* samostatné stránky jazyků (jen na webu, artefakt ani soubor z disku je nemají) */
  { const zk = $("zaloha-katalog"); if (zk) zk.hidden = true; }      // program běží: záložní odkaz na textový katalog není potřeba
  const oj = $("odkaz-jazyky");
  oj.hidden = ARTEFAKT || location.protocol === "file:";
  oj.textContent = T.stranky.vsechnyOdkaz;
  oj.setAttribute("href", korenVerze(T.lang) + ({cs: "jazyky/", it: "lingue/", de: "sprachen/", fr: "langues/"}[T.lang] || "languages/"));
  if (oDatech.open) postavODatech();
  if (starovekOkno.open) otevriSekci(starovekOkno.dataset.sekce || "starovek");
  if (civOtevrena) { const c = civilizace(civOtevrena), y = civOkno.querySelector(".civ-svitek").scrollTop; postavCivilizaci(c); civOkno.querySelector(".civ-svitek").scrollTop = y; }
  if (kalendar.open) postavKalendar();
  if (navodOkno.open) postavNavod();
  obnovOdkazJinam();
}
/* odkaz na druhou jazykovou verzi nese i otevřený jazyk (#cs~sk), aby ho šlo otevřít i v novém listu */
/* přepínač jazyků v záhlaví (CS · EN · IT): aktuální jazyk označený, ostatní vedou na svou verzi s otevřeným jazykem (#cs~sk) */
function obnovOdkazJinam(){
  Array.prototype.forEach.call(odkazJinam.querySelectorAll("a[data-l]"), function(a){
    const l = a.dataset.l;
    if (l === T.lang) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    if (!ARTEFAKT && location.protocol !== "file:") a.setAttribute("href", korenVerze(l) + location.hash);
    else a.setAttribute("href", puvodniOdkaz[l] || "#");
    if (ARTEFAKT && !UI[l]) { a.target = "_blank"; a.rel = "noopener"; }   // artefakt nese jen cs a en, IT a DE vedou na web
  });
}
window.addEventListener("hashchange", obnovOdkazJinam);
/* texty na stránce po změně jazyka nebo vzhledu */
function obnovTexty(){
  prelozStranku();
  obnovVitalituPanel();
  postavPolici($("hledej").value);
  okno.hidden = true; bublinaBod.hidden = true;
  if (vybrany && vybrany.typ === "atlas") { ukazKartu(PODLE_ID[vybrany.id]); oznacTlacitka(vybrany.id); }
  else if (vybrany && vybrany.typ === "rejstrik") ukazKartuBodu(vybrany.i);
  if (srovnani) ukazSrovnani();
  if (cekaNaDruhy) $("sv-text").textContent = t("porovnatVyzva", {a: jmenoL(cekaNaDruhy)});
  if (strom) strom.texty();
  if (eu) postavEuPanel();
  if (cesta) { cesta.kroky.forEach(function(x){ x.jazyk = nazevKroku(x.k); }); postavCestaPanel(); }
  if (brana) { postavBranu(); if (vymysleny) ukazVymysleny(vymysleny); }
  if (zvlastni) ukazZvlastni(zvlastni);
  if (typeof obnovTipHledani === "function") obnovTipHledani();
  if (typVlastnost >= 0) obnovLegenduTypologie();
  if (mapyOkno.open) postavMapy();
}
function prepniJazyk(lang){
  T = UI[lang]; STATY = STATY_VSE[lang];
  prelozData(); zmerPopisky();
  obnovTexty();
  if (window.postavCipy) window.postavCipy();
  obnovRychlost();
  zobrazenyZoom = ""; if (globusOk) { uplatniZoom(); hudTxt = ""; }
  if (!ARTEFAKT && location.protocol !== "file:" && history.replaceState) {
    /* i na vlastních doménách musí adresa nést jazyk, jinak ho obnovení stránky a sdílený odkaz ztratí (audit 12. 12. 2026).
       Uvnitř téže domény (EN ↔ IT ↔ DE…) se adresa jen přepíše; čeština je na jiné doméně, tam je nutné přejít. */
    const cil = korenVerze(lang);
    try {
      if (!naDomene || new URL(cil, location.href).origin === location.origin) history.replaceState(null, "", cil + location.hash);
      else { location.href = cil + location.hash; return; }
    } catch (e) {}
  }
}
odkazJinam.addEventListener("click", function(e){
  const a = e.target.closest("a[data-l]");
  if (!a || !UI[a.dataset.l]) return;
  e.preventDefault();
  if (a.dataset.l !== T.lang) prepniJazyk(a.dataset.l);
});

/* ---------- start ---------- */
/* stránka začíná celým světem, bez vybraného jazyka (přání uživatele) */
(function(){
  let z = null, v = null;
  try { z = localStorage.getItem("atlas-znakove"); v = JSON.parse(localStorage.getItem("atlas-vitalita") || "null"); } catch (e) {}
  let bv = null; try { bv = localStorage.getItem("atlas-barvy-vitality"); } catch (e) {}
  if (bv === "1") nastavBarvyVitality(true, true);
  rezimZnak = ["vse", "bez", "jen"].indexOf(z) >= 0 ? z : "vse";
  tlZnak.forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.znak === rezimZnak ? "true" : "false"); });
  let nj = 0; try { nj = +localStorage.getItem("atlas-nejvetsi") || 0; } catch (e) {}
  nejvetsi = NEJVETSI_VOLBY.indexOf(nj) >= 0 ? nj : 0; oznacNejvetsi();
  nastavVitalitu(Array.isArray(v) && v.length ? v : VSECHNY_STUPNE, true);
})();
nastavRazeni(razeni); prelozStranku(); postavPolici("");

if (globusOk) {
  try {
    rot = [-15, -25];                 // pohled na Evropu, Afriku a Asii
    ctx = platno.getContext("2d"); ctxPodklad = podklad.getContext("2d"); ctxPopisky = platnoPopisky.getContext("2d");
    if (!ctx || !ctxPodklad || !ctxPopisky) throw new Error("plátno neumí 2D");
    if (!pripravGl()) { ctxBody = platnoGl.getContext("2d"); if (!ctxBody) throw new Error("plátno neumí kreslit tečky"); }
    hlidejGl(platnoGl);
    cestaPodklad = d3.geoPath(proj, ctxPodklad);
    nactiBarvy();
    pripravRelief();
    new ResizeObserver(zmer).observe(platno);
    zmer();
    obnovPriznaky();
    zmerPopisky();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ zmerPopisky(); });
    let ulozeneOtaceni = null;
    try { ulozeneOtaceni = localStorage.getItem("atlas-otaceni"); } catch (e) {}
    nastavOtaceni(ulozeneOtaceni === "1");
    let ulozenePopisky = null;
    try { ulozenePopisky = localStorage.getItem("atlas-jmena"); } catch (e) {}
    nastavPopisky(ulozenePopisky === "1");
    requestAnimationFrame(smycka);
    ozivit();
    /* úvod: glóbus přiletí z dálky a pootočí se; při odkazu na jazyk nebo omezeném pohybu se vynechá */
    if (!bezPohybu.matches && !location.hash) { uvod = {od: performance.now(), delka: 2200, rot: rot[0]}; uvodK = 0.08; uplatniZoom(); }
    else ukazUkazatel();
    posunDok();
  } catch (e) { console.error("Kreslení glóbu selhalo:", e); globusOk = false; }
}
/* ---------- rodokmen: strom jedné jazykové rodiny jako vějíř ----------
   Dole uprostřed je společný předek rodiny (kořen stromu Glottologu), větve se rozbíhají nahoru do půlkruhu
   a na jejich koncích jsou jednotlivé jazyky. Vzdálenost od kořene = hloubka ve stromu, úhel = pořadí listů.
   Tloušťka větve roste s počtem jazyků, které z ní vyrostly. Plochý obrázek: nic se neotáčí ani nepřekrývá,
   tažení posouvá, kolečko a dva prsty přibližují. (Dřívější 3D kornout uživatel zamítl: otáčení nedávalo smysl
   a větve se schovávaly za sebe.) */
var strom = (function(){   // var: filtry a texty se na něj ptají dřív, než vznikne
  const platnoS = $("strom"), cS = platnoS.getContext("2d"), scenaS = $("scena");
  const DETI = new Map();                                   // uzel → podřízené uzly
  PD.nad.forEach(function(n, u){ if (n >= 0) { if (!DETI.has(n)) DETI.set(n, []); DETI.get(n).push(u); } });
  const LISTY = new Map();                                  // uzel → tečky, které pod něj patří přímo
  for (let i = 0; i < POCET_B; i++) { const u = radek(i)[2]; if (u >= 0) { if (!LISTY.has(u)) LISTY.set(u, []); LISTY.get(u).push(i); } }
  const IZOLAT = REJSTRIK.r.en.findIndex(function(r){ return /^isolate/.test(r); });
  let OKRAJ = 0.07 * Math.PI;                               // vějíř nezačíná úplně vodorovně; na úzkém displeji je užší
  let zapnuto = false, rodina = -1, m = null, sw = 0, sh = 0, dprS = 1;
  let mer = 1, cil = [0, 0.5], let_ = null;                 // přiblížení a bod uprostřed pohledu (souřadnice stromu)
  let rustOd = 0, beziSmycka = false, posledniS = 0, najeto = null, podNajetym = null;
  let cxPosun = 0, barvy = null, barvyDen = null, prekreslit = true, tahneS = false;
  const RUST = 1300;

  function koren(i){ let u = radek(i)[2], k = -1; while (u >= 0) { k = u; u = PD.nad[u]; } return k; }
  function nazevUzlu(u){
    const n = PD.uzly[u];
    if (m && u === m.koren.u) return velke(REJSTRIK.rr[rodina] || n);
    return prekladVetve(n) ? velke(prekladVetve(n)) : n;
  }
  /* rodiny, které mají strom (aspoň tři jazyky; izolované jazyky strom nemají) */
  function rodinyStromu(){
    const pocet = new Map();
    for (let i = 0; i < POCET_B; i++) if (!skryty[i] && B[i][3] !== IZOLAT && !BEZ_RODU.has(B[i][3]) && radek(i)[2] >= 0) pocet.set(B[i][3], (pocet.get(B[i][3]) || 0) + 1);
    return Array.from(pocet.entries()).filter(function(x){ return x[1] >= 3; }).sort(function(a, b){ return b[1] - a[1]; });
  }
  function naplnVyber(){
    const s = $("strom-rodina"); s.textContent = "";
    rodinyStromu().forEach(function(x){
      const o = document.createElement("option"); o.value = x[0];
      o.textContent = velke(REJSTRIK.rr[x[0]]) + zavorka(cislo(x[1])); s.appendChild(o);
    });
    s.value = String(rodina);
  }
  function barvaRodiny(f){
    for (let k = 0; k < JAZYKY.length; k++) { const i = BOD_ATLASU[JAZYKY[k].id]; if (i >= 0 && B[i][3] === f) return "--r-" + JAZYKY[k].sk; }
    return "--r-ost";
  }
  /* model: uzly a listy s polohou ve vějíři */
  function postav(f){
    rodina = f;
    const uzly = new Map();
    let kor = -1;
    for (let i = 0; i < POCET_B; i++) {
      if (B[i][3] !== f || skryty[i] || radek(i)[2] < 0) continue;
      const k = koren(i); if (kor < 0) kor = k; if (k !== kor) continue;
      for (let u = radek(i)[2]; u >= 0; u = PD.nad[u]) { if (uzly.has(u)) break; uzly.set(u, null); }
    }
    if (kor < 0) { m = null; return; }
    const vsechny = [];
    function uzel(u, rodic){
      const n = {u: u, i: -1, rodic: rodic, deti: [], listu: 0, hl: rodic ? rodic.hl + 1 : 0};
      vsechny.push(n);
      (DETI.get(u) || []).forEach(function(d){ if (uzly.has(d)) n.deti.push(uzel(d, n)); });
      (LISTY.get(u) || []).forEach(function(i){
        if (B[i][3] !== f || skryty[i]) return;
        const l = {u: -1, i: i, rodic: n, deti: [], listu: 1, hl: n.hl + 1, atlas: !!(B[i][5] && PODLE_ID[B[i][5]])};
        vsechny.push(l); n.deti.push(l);
      });
      n.listu = n.deti.reduce(function(s, d){ return s + d.listu; }, 0);
      return n;
    }
    const k0 = uzel(kor, null);
    let D = 1; vsechny.forEach(function(n){ if (n.hl > D) D = n.hl; });
    (function rozloz(n, a0, a1){
      n.a = (a0 + a1) / 2;
      let a = a0;
      n.deti.forEach(function(d){ const da = (a1 - a0) * d.listu / n.listu; rozloz(d, a, a + da); a += da; });
    })(k0, 0, 1);
    m = {koren: k0, uzly: vsechny, D: D, barva: barvaRodiny(f), podle: new Map()};
    vsechny.forEach(function(n){ if (n.i >= 0) m.podle.set(n.i, n); });
    rozmisti();
    rustOd = bezPohybu.matches ? -1e9 : performance.now();
    najeto = null; podNajetym = null;
    mer = 1; cil = m.stred.slice(); let_ = null;
  }
  /* poloha uzlů ve vějíři; volá se znovu, když se změní šířka displeje (telefon ↔ počítač) */
  function rozmisti(){
    const D = m.D;
    OKRAJ = (sw && sw < 600 ? 0.2 : 0.07) * Math.PI;
    m.uzky = !!(sw && sw < 600);
    m.sx = m.uzky ? 0.85 : 1; m.sy = m.uzky ? 1.6 : 1;           // na telefonu je vějíř elipsa protažená nahoru
    m.uzly.forEach(function(n){
      /* vzdálenost od kořene = hloubka; jazyk je o krok za svou větví (sourozenci střídavě o kousek dál,
         ať nesplývají). Stáhnout všechny jazyky na obvod dělalo stovky dlouhých paprsků, které splynuly v plochu. */
      n.r = n.hl / D + (n.i >= 0 ? 0.022 * (n.rodic.deti.indexOf(n) % 3) : 0);
      n.f = Math.PI - OKRAJ - n.a * (Math.PI - 2 * OKRAJ);
      n.x = n.r * Math.cos(n.f) * m.sx; n.y = n.r * Math.sin(n.f) * m.sy;
      n.sila = n.i >= 0 ? 0.8 : Math.min(5.5, 0.9 + Math.log2(n.listu) * 0.55);   // tloušťka čáry k uzlu
      n.jm = n.i >= 0 ? jmenoBodu(n.i) : null;
    });
    let x0 = 0, x1 = 0, y1 = 0;
    m.uzly.forEach(function(n){ x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
    m.sirka = x1 - x0 + (m.uzky ? 0.75 : 0.3); m.vyska = y1 + 0.08; m.stred = [(x0 + x1) / 2, y1 / 2];   // rezerva na popisky po stranách
  }
  function letNa(mer2, cil2){
    let_ = {z: [mer, cil.slice()], k: [mer2, cil2], od: performance.now(), delka: 800};
    if (bezPohybu.matches) { mer = mer2; cil = cil2; let_ = null; }
    probud();
  }
  function celek(){ if (m) letNa(1, m.stred.slice()); }
  /* „Celý strom“ je nečinný, když je celý strom na očích – jinak klik nic viditelného neudělal (uživatel 27. 9. 2026) */
  function stavCelku(){
    const b = $("strom-cely"), cely = !!m && !let_ && Math.abs(mer - 1) < 0.01 && Math.hypot(cil[0] - m.stred[0], cil[1] - m.stred[1]) < 0.002;
    if (b.disabled !== cely) b.disabled = cely;
  }
  function zaostri(n){
    let x0 = n.x, x1 = n.x, y0 = n.y, y1 = n.y;
    (function sber(u){ u.deti.forEach(function(d){ x0 = Math.min(x0, d.x); x1 = Math.max(x1, d.x); y0 = Math.min(y0, d.y); y1 = Math.max(y1, d.y); sber(d); }); })(n);
    const z = zaklad();
    const mer2 = Math.max(1, Math.min(40, Math.min((z.w - 60) / Math.max(0.02, x1 - x0) / z.k, (z.h - 120) / Math.max(0.02, y1 - y0) / z.k)));
    letNa(mer2, [(x0 + x1) / 2, (y0 + y1) / 2]);
  }
  /* cesta vybraného jazyka ke kořeni */
  function vybranyList(){
    if (!m || !vybrany) return null;
    const i = vybrany.typ === "atlas" ? BOD_ATLASU[vybrany.id] : vybrany.i;
    return i >= 0 ? m.podle.get(i) || null : null;
  }
  function nactiBarvyS(){
    const st = getComputedStyle(document.documentElement), v = function(n){ return st.getPropertyValue(n).trim(); };
    barvy = {cara: v("--tecka-jazyk"), text: v("--text"), text2: v("--text2"), plocha: v("--plocha"), rodina: v(m ? m.barva : "--r-ost"),
             krouzek: denni ? "#B07A10" : "#F2C25A", zvyrazneni: denni ? "#0E1838" : "#FFFFFF",
             druha: v(srovnani && srovnani.b.sk && srovnani.b.sk !== srovnani.a.sk ? "--r-" + srovnani.b.sk : "--fialova"),
             vit: [0, 1, 2, 3, 4, 5, 6].map(function(k){ return v("--vit-" + k); }), vitNic: v("--vit-nic")};
    barvyDen = klicBarev();
  }
  function klicBarev(){ return denni + (m ? m.barva : "") + (srovnani ? srovnani.a.sk + "/" + srovnani.b.sk : ""); }
  function velikost(){
    const r = platnoS.getBoundingClientRect();
    dprS = Math.min(window.devicePixelRatio || 1, 1.5);
    if (Math.round(r.width) !== sw || Math.round(r.height) !== sh) {
      sw = Math.round(r.width); sh = Math.round(r.height);
      platnoS.width = Math.round(sw * dprS); platnoS.height = Math.round(sh * dprS);
      if (m && m.uzky !== (sw < 600)) { rozmisti(); cil = m.stred.slice(); mer = 1; }
    }
  }
  function posunKarty(){
    const k = $("karta");
    if (!desktop.matches || k.hidden) return 0;
    if (kartaVpravo()) return -Math.min(sw * 0.3, (sw - k.offsetLeft + 10) / 2);
    return Math.max(0, Math.min(sw * 0.22, (k.offsetLeft + k.offsetWidth + 10) / 2));
  }
  /* měřítko, při kterém se celý vějíř vejde (2,2 × 1,15 jednotky), a střed volné plochy */
  function zaklad(){
    const w = sw - 2 * Math.abs(cxPosun), h = sh;          // karta vlevo posouvá doprava, na tabletu vpravo doleva
    const sirka = m ? m.sirka : 2.3, vyska = m ? m.vyska : 1.1;
    if (desktop.matches) {                          // medailony (a vysvětlivka vitality) leží přes spodek plátna: strom se vejde nad ně
      const lg = $("vit-legenda"), dole = $("dok").offsetHeight + 22 + (lg && !lg.hidden ? lg.offsetHeight + 10 : 0), nahore = 84;
      return {w: w, h: h, k: Math.max(40, Math.min((w - 60) / sirka, (h - nahore - dole - 40) / vyska)), cx: sw / 2 + cxPosun, cy: (nahore + h - dole) / 2 + 6};
    }
    return {w: w, h: h, k: Math.max(40, Math.min((w - 60) / sirka, (h - 120) / vyska)), cx: sw / 2 + cxPosun, cy: sh / 2 + 26};
  }
  function kresli(cas){
    velikost();
    if (!m || !sw) return;
    if (barvyDen !== klicBarev()) nactiBarvyS();
    const c = cS, B_ = barvy, z = zaklad(), k = z.k * mer;
    c.setTransform(dprS, 0, 0, dprS, 0, 0); c.clearRect(0, 0, sw, sh);
    const rust = Math.min(1, (cas - rustOd) / RUST) * 1.12;
    m.uzly.forEach(function(n){
      n.sx = z.cx + k * (n.x - cil[0]); n.sy = z.cy - k * (n.y - cil[1]);
      n.vid = n.sx > -40 && n.sx < sw + 40 && n.sy > -40 && n.sy < sh + 40;
      if (!n.rodic) n.ukaz = 1;
      else n.ukaz = n.rodic.ukaz < 1 ? 0 : Math.max(0, Math.min(1, (rust - n.rodic.r) / Math.max(0.001, n.r - n.rodic.r)));
    });
    const vyber_ = vybranyList(), cesta = new Set();
    for (let n = vyber_; n; n = n.rodic) cesta.add(n);
    const druhy_ = srovnani && srovnani.b.i >= 0 ? m.podle.get(srovnani.b.i) || null : null, cesta2 = new Set();   // srovnání: cesta druhého jazyka
    for (let n = druhy_; n; n = n.rodic) cesta2.add(n);
    const podNaj = podNajetym || new Set();
    const ox = z.cx - k * cil[0], oy = z.cy + k * cil[1];      // kořen = střed oblouků
    /* hrana jako v kruhovém rodokmenu: po oblouku rodiče k úhlu potomka, pak paprskem ven */
    function hrana(n, q){
      const r = n.rodic;
      c.moveTo(r.sx, r.sy);
      if (r.r > 0 && Math.abs(r.f - n.f) > 1e-4) c.ellipse(ox, oy, r.r * k * m.sx, r.r * k * m.sy, 0, -r.f, -n.f, n.f > r.f);
      const bx = ox + r.r * k * m.sx * Math.cos(n.f), by = oy - r.r * k * m.sy * Math.sin(n.f);
      c.lineTo(bx + (n.sx - bx) * q, by + (n.sy - by) * q);
    }
    /* větve: od kmene k listům tenčí */
    c.lineCap = "round";
    const tloustky = new Map();
    m.uzly.forEach(function(n){
      if (!n.rodic || !n.ukaz || cesta.has(n) || cesta2.has(n) || podNaj.has(n)) return;   // i mimo obraz: oblouk může vést přes něj
      const t = Math.round(n.sila * 2) / 2;
      if (!tloustky.has(t)) tloustky.set(t, []);
      tloustky.get(t).push(n);
    });
    c.strokeStyle = B_.cara; c.globalAlpha = (denni ? 0.6 : 0.5) * (cesta.size || cesta2.size ? 0.6 : 1);
    tloustky.forEach(function(seznam, t){
      c.beginPath();
      seznam.forEach(function(n){ hrana(n, n.ukaz); });
      c.lineWidth = t; c.stroke();
    });
    c.globalAlpha = 1;
    if (podNaj.size) {
      c.beginPath();
      podNaj.forEach(function(n){ if (n.rodic && n.ukaz) hrana(n, n.ukaz); });
      c.strokeStyle = B_.krouzek; c.lineWidth = 1.6; c.stroke();
    }
    if (cesta2.size) {
      c.beginPath();
      cesta2.forEach(function(n){ if (n.rodic && n.ukaz && !cesta.has(n)) hrana(n, n.ukaz); });
      c.shadowColor = B_.druha; c.shadowBlur = 14; c.strokeStyle = B_.druha; c.lineWidth = 5; c.stroke();
      c.shadowBlur = 0; c.strokeStyle = B_.zvyrazneni; c.lineWidth = 1.6; c.stroke();
    }
    if (cesta.size) {
      c.beginPath();
      cesta.forEach(function(n){ if (n.rodic && n.ukaz) hrana(n, n.ukaz); });
      c.shadowColor = B_.rodina; c.shadowBlur = 14; c.strokeStyle = B_.rodina; c.lineWidth = 5; c.stroke();
      c.shadowBlur = 0; c.strokeStyle = B_.zvyrazneni; c.lineWidth = 1.6; c.stroke();
    }
    /* uzly: rozvětvení jako kroužky, jazyky jako tečky; jazyky s pozdravem navrch */
    const tecky = [], velke_ = [];
    m.uzly.forEach(function(n){
      if (!n.vid || n.ukaz < 1) return;
      if (n.i < 0) {
        if (n.deti.length < 2 && n !== m.koren && !cesta.has(n) && n !== najeto) return;   // průchozí uzel bez rozvětvení
        const r = n === m.koren ? Math.max(5, Math.min(11, k * 0.018)) : Math.max(2, Math.min(6, k * 0.006));
        c.beginPath(); c.arc(n.sx, n.sy, r, 0, Math.PI * 2); c.fillStyle = B_.plocha; c.fill();
        c.lineWidth = cesta.has(n) || n === najeto ? 2.4 : 1.5; c.strokeStyle = cesta.has(n) ? B_.rodina : B_.krouzek; c.stroke();
      } else if (n.atlas || n === vyber_ || n === druhy_) velke_.push(n);
      else tecky.push(n);
    });
    /* se zapnutými barvami vitality mají jazyky barvu stupně ohrožení (uživatel 27. 9. 2026: vidět, které větve vymírají) */
    const rt = Math.max(1.5, Math.min(4, k * 0.0035)) * (vitalitaZap ? 1.3 : 1);
    const barvaVit = function(n){ const v = vitalitaBodu(n.i); return v < 0 ? B_.vitNic : B_.vit[v]; };
    if (vitalitaZap) {
      const skupiny = new Map();
      tecky.forEach(function(n){ const b = barvaVit(n); if (!skupiny.has(b)) skupiny.set(b, []); skupiny.get(b).push(n); });
      skupiny.forEach(function(ns, b){ c.beginPath(); ns.forEach(function(n){ c.moveTo(n.sx + rt, n.sy); c.arc(n.sx, n.sy, rt, 0, Math.PI * 2); }); c.fillStyle = b; c.fill(); });
    } else {
      c.beginPath();
      tecky.forEach(function(n){ c.moveTo(n.sx + rt, n.sy); c.arc(n.sx, n.sy, rt, 0, Math.PI * 2); });
      c.fillStyle = B_.cara; c.fill();
    }
    velke_.forEach(function(n){
      const r = Math.max(4, Math.min(9, k * 0.01)) * (n === vyber_ || n === druhy_ ? 1.35 : 1);
      c.beginPath(); c.arc(n.sx, n.sy, r, 0, Math.PI * 2);
      c.fillStyle = vitalitaZap ? barvaVit(n) : n === druhy_ ? B_.druha : B_.rodina; c.fill(); c.lineWidth = 1.6; c.strokeStyle = B_.zvyrazneni; c.stroke();
      if (n === vyber_) { c.beginPath(); c.arc(n.sx, n.sy, r + 5, 0, Math.PI * 2); c.strokeStyle = B_.rodina; c.lineWidth = 2; c.stroke(); }
    });
    /* popisky: najetý, cesta vybraného, kořen, jazyky s pozdravem, přeložené velké větve, při přiblížení ostatní jazyky */
    const obsazeno = [];
    const volno = function(x0, y0, x1, y1){
      for (let q = 0; q < obsazeno.length; q++) { const o = obsazeno[q]; if (x0 < o[2] && x1 > o[0] && y0 < o[3] && y1 > o[1]) return false; }
      return true;
    };
    const kandidati = [];
    if (najeto) kandidati.push([najeto, 3]);
    if (vyber_) cesta.forEach(function(n){ if (n.i >= 0 || n.deti.length > 1 || n === m.koren) kandidati.push([n, n === vyber_ ? 3 : 2]); });
    if (druhy_) cesta2.forEach(function(n){ if (n.i >= 0 || n.deti.length > 1) kandidati.push([n, n === druhy_ ? 3 : 2]); });
    kandidati.push([m.koren, 3]);
    velke_.forEach(function(n){ kandidati.push([n, 1]); });
    m.uzly.filter(function(n){ return n.i < 0 && n.vid && n.deti.length > 1 && n !== m.koren; })   // bez překladu anglický název z Glottologu
      .sort(function(a, b){ return b.listu - a.listu; }).forEach(function(n){ kandidati.push([n, 0]); });
    if (mer >= 2.5) tecky.forEach(function(n){ kandidati.push([n, 0]); });
    let pocet = 0;
    const videno = new Set();
    c.textBaseline = "middle";
    kandidati.forEach(function(x){
      const n = x[0], vaha = x[1];
      if (videno.has(n) || !n.vid || n.ukaz < 1 || pocet > 220) return;
      videno.add(n);
      const text = n.i >= 0 ? n.jm : nazevUzlu(n.u) + (n === m.koren || n === najeto ? " · " + cislo(n.listu) + " " + tvar(n.listu, T.jazyk) : "");
      const vel = vaha >= 3 ? 13 : vaha === 2 ? 12 : 11.5;
      c.font = (vaha >= 1 || n.i < 0 ? "600 " : "500 ") + vel + "px Outfit, system-ui, sans-serif";
      const tw = c.measureText(text).width;
      let x0, y = n.sy;
      if (n.i >= 0) x0 = Math.cos(n.f) < 0 ? n.sx - 9 - tw : n.sx + 9;          // jazyk: popisek ven od kořene
      else if (n === m.koren) { x0 = n.sx - tw / 2; y = n.sy + 22; }
      else { x0 = n.sx - tw / 2; y = n.sy - 14; }                                   // větev: nad kroužkem
      const box = [x0 - 5, y - vel / 2 - 3, x0 + tw + 5, y + vel / 2 + 3];
      if (vaha < 3 && !volno(box[0], box[1], box[2], box[3])) return;
      obsazeno.push(box); pocet++;
      if (vaha >= 2 || n.i < 0) {
        c.fillStyle = B_.plocha; c.globalAlpha = vaha >= 2 ? 0.94 : 0.8;
        c.beginPath(); if (c.roundRect) c.roundRect(box[0] - 2, box[1], box[2] - box[0] + 4, box[3] - box[1], 7); else c.rect(box[0] - 2, box[1], box[2] - box[0] + 4, box[3] - box[1]);
        c.fill(); c.globalAlpha = 1;
      } else { c.lineWidth = 3; c.strokeStyle = B_.plocha; c.globalAlpha = 0.85; c.strokeText(text, x0, y); c.globalAlpha = 1; }
      c.fillStyle = n.i < 0 && vaha < 2 ? B_.text2 : B_.text;
      c.fillText(text, x0, y);
    });
  }
  function smyckaS(cas){
    if (!zapnuto) { beziSmycka = false; return; }
    const dt = Math.min(64, cas - (posledniS || cas)); posledniS = cas;
    let hybe = false;
    if (let_) {
      const q = Math.max(0, Math.min(1, (cas - let_.od) / let_.delka)), e = plynule(q);
      mer = let_.z[0] * Math.pow(let_.k[0] / let_.z[0], e);
      cil = [let_.z[1][0] + (let_.k[1][0] - let_.z[1][0]) * e, let_.z[1][1] + (let_.k[1][1] - let_.z[1][1]) * e];
      if (q >= 1) let_ = null;
      hybe = true;
    }
    const cilPosun = posunKarty();
    if (Math.abs(cilPosun - cxPosun) > 0.5) { cxPosun = bezPohybu.matches ? cilPosun : cxPosun + (cilPosun - cxPosun) * Math.min(1, dt / 160); hybe = true; }
    else if (cxPosun !== cilPosun) { cxPosun = cilPosun; hybe = true; }
    if (cas - rustOd < RUST + 50) hybe = true;
    if (hybe || prekreslit) { prekreslit = false; kresli(cas); stavCelku(); }
    if (hybe || let_) requestAnimationFrame(smyckaS); else beziSmycka = false;   // v klidu se nic nepřekresluje
  }
  function probud(){ prekreslit = true; if (zapnuto && !beziSmycka) { beziSmycka = true; posledniS = 0; requestAnimationFrame(smyckaS); } }

  /* myš a prsty: tažení posouvá, kolečko a dva prsty přibližují k místu pod kurzorem */
  const prsty = new Map();
  let start = null, pinch = null;
  function najdi(x, y){
    if (!m) return null;
    let nej = null, d = 14 * 14;
    m.uzly.forEach(function(n){
      if (!n.vid || n.ukaz < 1 || (n.i < 0 && n.deti.length < 2 && n !== m.koren)) return;
      const dd = (n.sx - x) * (n.sx - x) + (n.sy - y) * (n.sy - y), v = n.atlas ? dd * 0.6 : dd;   // jazyk s pozdravem má přednost
      if (v < d) { d = v; nej = n; }
    });
    return nej;
  }
  function nastavNajeto(n){
    if (n === najeto) return;
    najeto = n; podNajetym = null;
    if (n && n.i < 0 && n !== m.koren) { podNajetym = new Set(); (function sber(x){ x.deti.forEach(function(d){ podNajetym.add(d); sber(d); }); })(n); }
    platnoS.style.cursor = n ? "pointer" : "grab";
    probud();
  }
  function priblizK(mer2, sx, sy){
    const z = zaklad(), k1 = z.k * mer;
    mer2 = Math.max(0.8, Math.min(40, mer2));
    const k2 = z.k * mer2, wx = cil[0] + (sx - z.cx) / k1, wy = cil[1] - (sy - z.cy) / k1;
    cil = [wx - (sx - z.cx) / k2, wy + (sy - z.cy) / k2]; mer = mer2;
  }
  platnoS.addEventListener("pointerdown", function(e){
    if (e.isPrimary) { prsty.clear(); pinch = null; }   // „duch“ neohlášeného prstu, viz glóbus
    try { platnoS.setPointerCapture(e.pointerId); } catch (x) {}
    prsty.set(e.pointerId, {x: e.clientX, y: e.clientY});
    let_ = null;
    if (prsty.size === 2) { const q = Array.from(prsty.values()); pinch = {d: Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y), mer: mer}; start = null; }
    else start = {x: e.clientX, y: e.clientY, cil: cil.slice(), pohyb: 0};
  });
  platnoS.addEventListener("pointermove", function(e){
    const r = platnoS.getBoundingClientRect();
    if (!prsty.has(e.pointerId)) { if (e.pointerType === "mouse") nastavNajeto(najdi(e.clientX - r.left, e.clientY - r.top)); return; }
    prsty.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (pinch && prsty.size === 2) {
      const q = Array.from(prsty.values());
      priblizK(pinch.mer * Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) / Math.max(20, pinch.d), (q[0].x + q[1].x) / 2 - r.left, (q[0].y + q[1].y) / 2 - r.top);
      probud(); return;
    }
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y, k = zaklad().k * mer;
    start.pohyb = Math.max(start.pohyb, Math.hypot(dx, dy));
    if (start.pohyb > 4) { tahneS = true; platnoS.classList.add("tahne"); }
    cil = [start.cil[0] - dx / k, start.cil[1] + dy / k];
    probud();
  });
  function konec(e){
    const r = platnoS.getBoundingClientRect();
    const klik = start && start.pohyb <= 4 && prsty.size === 1;
    prsty.delete(e.pointerId);
    if (prsty.size < 2) pinch = null;
    tahneS = false; platnoS.classList.remove("tahne");
    if (klik) {
      const n = najdi(e.clientX - r.left, e.clientY - r.top);
      if (n && n.i >= 0) vyberBod(n.i);
      else if (n) zaostri(n);
    }
    start = null;
  }
  platnoS.addEventListener("pointerup", konec);
  platnoS.addEventListener("pointercancel", konec);
  platnoS.addEventListener("lostpointercapture", function(e){ if (prsty.has(e.pointerId)) { prsty.delete(e.pointerId); if (prsty.size < 2) pinch = null; if (!prsty.size) { start = null; tahneS = false; platnoS.classList.remove("tahne"); } } });
  platnoS.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse" && !prsty.size) nastavNajeto(null); });
  platnoS.addEventListener("wheel", function(e){
    e.preventDefault(); let_ = null;
    const r = platnoS.getBoundingClientRect();
    priblizK(mer * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    probud();
  }, {passive: false});
  platnoS.addEventListener("dblclick", function(){ celek(); });
  $("strom-rodina").addEventListener("change", function(e){ prehledZap(false); postav(+e.target.value); nactiBarvyS(); cxPosun = posunKarty(); probud(); });
  $("strom-cely").addEventListener("click", celek);
  new ResizeObserver(function(){ if (zapnuto) probud(); }).observe(platnoS);

  /* ---------- kruhový přehled všech rodin (27. 9. 2026, uživatel: výseče „vyklikávat jako v DaisyDisk“) ----------
     Výchozí pohled Rodokmenu, když není vybraný jazyk. Šířka výseče = počet jazyků; klepnutí na výseč z ní udělá
     nový střed (plynulý přechod), klepnutí na střed vrátí o úroveň výš. Vedle je seznam větví s počty (obdoba
     tištěného seznamu). Strom se skládá z PD.uzly / PD.nad a teček (filtry platí), průchozí větve se přeskakují. */
  const prehledC = $("prehled"), cP = prehledC.getContext("2d"), panelP = $("prehled-panel");
  const TAU = Math.PI * 2, KRUHY = 5;
  const PSEUDO = {"Isolate": "izolovane", "Sign Language": "znakove", "Pidgin": "pidziny", "Mixed Language": "smisene", "Artificial Language": "umele",
    "Speech Register": "mluvy", "Unclassifiable": "nezarazene", "Bookkeeping": "nezarazene", "Unattested": "nedolozene"};
  let prehled = false, P = null, zamereno = null, pohledP = {x0: 0, x1: 1, d: 0}, najetoP = null, animP = 0, geo = null;
  function postavPrehled(){
    function vetev(u, korenRodiny){
      const c = [];
      (DETI.get(u) || []).forEach(function(x){ const t = vetev(x, false); if (t) c.push(t); });
      (LISTY.get(u) || []).forEach(function(i){ if (!skryty[i]) c.push({i: i}); });
      if (!c.length) return null;
      if (!korenRodiny && c.length === 1 && c[0].c) return c[0];          // průchozí větev
      return {u: u, c: c};
    }
    const rodiny = [], mimo = {};
    PD.nad.forEach(function(n, u){
      if (n !== -1) return;
      const t = vetev(u, true); if (!t) return;
      const g = PSEUDO[PD.uzly[u]];
      if (g) { (mimo[g] = mimo[g] || {g: g, c: []}).c.push.apply(mimo[g].c, t.c); return; }
      rodiny.push(t);
    });
    for (let i = 0; i < POCET_B; i++) if (radek(i)[2] < 0 && !skryty[i]) {   // izolované jazyky a jiné bez uzlu
      const g = B[i][3] === IZOLAT ? "izolovane" : PSEUDO[REJSTRIK.r.en[B[i][3]]] || (ZNAKOVY[i] ? "znakove" : "nezarazene");
      (mimo[g] = mimo[g] || {g: g, c: []}).c.push({i: i});
    }
    const vel = function(t){ return t.c ? (t.s = t.c.reduce(function(a, x){ return a + vel(x); }, 0)) : (t.s = 1); };
    const prvni = function(t){ return t.c ? prvni(t.c[0]) : t.i; };
    rodiny.forEach(function(r){ vel(r); r.f = B[prvni(r)][3]; r.k = barvaRodiny(r.f).slice(4); });
    rodiny.sort(function(a, b){ return b.s - a.s; });
    const koren = {g: "svet", c: rodiny.filter(function(r){ return r.s >= 25; })};
    const male = rodiny.filter(function(r){ return r.s < 25; });
    if (male.length) koren.c.push({g: "mensi", k: "ost", c: male});
    const mimoC = Object.keys(mimo).map(function(g){ return mimo[g]; });
    if (mimoC.length) koren.c.push({g: "mimo", k: "mimo", c: mimoC});
    vel(koren);
    const uzly = [], podleH = [];
    (function projdi(t, d, rodic){
      t.p = rodic; t.d = d; if (!t.k && rodic) t.k = rodic.k;
      if (t.c) { if (d > 0) t.c.sort(function(a, b){ return b.s - a.s; }); t.c.forEach(function(ch, i){ ch.ix = i; projdi(ch, d + 1, t); }); }
      uzly.push(t); (podleH[d] = podleH[d] || []).push(t);
    })(koren, 0, null);
    (function rozloz(t, x0){ t.x0 = x0; t.x1 = x0 + t.s / koren.s; let x = x0; if (t.c) t.c.forEach(function(ch){ rozloz(ch, x); x = ch.x1; }); })(koren, 0);
    podleH.forEach(function(a){ a.sort(function(p, q){ return p.x0 - q.x0; }); });
    (function ukazky(t){ if (!t.c) return BOD_JE_ATLAS(t.i) ? [t.i] : []; const r = []; t.c.forEach(function(ch){ ukazky(ch).forEach(function(i){ if (r.length < 12) r.push(i); }); }); t.a = r; return r; })(koren);
    P = {koren: koren, uzly: uzly, podleH: podleH};
  }
  function BOD_JE_ATLAS(i){ return !!(B[i][5] && PODLE_ID[B[i][5]]); }
  function nazevP(t){
    if (t.g) return T.prehled[t.g];
    if (t.i != null) return velke(jmenoBodu(t.i));
    if (t.f != null) return velke(REJSTRIK.rr[t.f] || PD.uzly[t.u]);
    const n = PD.uzly[t.u]; return prekladVetve(n) ? velke(prekladVetve(n)) : n;
  }
  const jePredekP = function(a, b){ for (let x = b.p; x; x = x.p) if (x === a) return true; return false; };
  const rodinaUzlu = function(t){ for (let x = t; x; x = x.p) if (x.f != null) return x.f; return null; };
  /* barvy z tokenů: rodina (odstín podle hloubky a sourozence), nebo vitalita */
  let BP = null;
  function nactiBarvyP(){
    const st = getComputedStyle(document.documentElement), v = function(n){ return st.getPropertyValue(n).trim(); };
    const pap = denni ? "#FBF9F4" : "#0A1024";
    BP = {pap: pap, text: v("--text"), text2: v("--text2"), akcent: v("--akcent") || "#D23A2B", ram1: v("--med-ram1"), ram2: v("--med-ram2"), mp: v("--med-papir"), mp2: v("--med-papir2"),
      vit: [0, 1, 2, 3, 4, 5, 6].map(function(k){ return v("--vit-" + k); }), nic: v("--vit-nic"),
      /* akvarel (uživatel vybral 27. 9. 2026 ze tří návrhů): tlumené zemité odstíny rodin, pořadí jako --r-*; validátor palet
         prošel ve dne na #FBF9F4 i v noci na #0A1024 (sousední dvojice, CVD). Neměnit bez nového ověření. */
      z: denni ? {ie: "#3D6CC0", st: "#C8553D", an: "#16968A", afro: "#C98A1A", nk: "#1F7448", ost: "#9055B0", mimo: "#9A9282"}
               : {ie: "#5B82C8", st: "#CF6450", an: "#239A8C", afro: "#B8892A", nk: "#2A7F4E", ost: "#9B6CC4", mimo: "#6E6A60"},
      sepie: denni ? "#B9A57F" : "#6B5B45"};
  }
  const hexP = function(h){ h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); return [0, 2, 4].map(function(i){ return parseInt(h.slice(i, i + 2), 16); }); };
  const michP = function(a, b, t){ const x = hexP(a), y = hexP(b); return "#" + x.map(function(c, i){ return Math.round(c + (y[i] - c) * t).toString(16).padStart(2, "0"); }).join(""); };
  const jasP = function(c){ const m = hexP(c); return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255; };
  function barvaP(t){
    if (vitalitaZap) {
      if (t.i != null) { const v = radek(t.i)[0]; return v != null && v >= 0 ? BP.vit[v] : BP.nic; }
      return michP(BP.text2, BP.pap, 0.55 + Math.min(0.25, (t.d - pohledP.d) * 0.06));
    }
    const rel = Math.max(1, Math.round(t.d - pohledP.d)), zak = michP(BP.z[t.k] || BP.z.ost, BP.sepie, 0.12);   // vybledne k okraji kruhu
    return michP(zak, BP.pap, Math.min(0.84, [0, 0.3, 0.48, 0.6, 0.7, 0.78][Math.min(5, rel)] + ((t.ix || 0) % 2 ? 0.07 : 0)));
  }
  /* tečka a proužek v seznamu: plná barva rodiny (výseče jsou světlejší) */
  function barvaBodu(t){ return vitalitaZap ? barvaP(t) : michP(BP.z[t.k] || BP.z.ost, BP.pap, 0.15); }
  /* geometrie: volná plocha mezi kartou, panelem a medailony */
  function geometrie(){
    const r = prehledC.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(r.width), h = Math.round(r.height);
    if (prehledC.width !== Math.round(w * dpr) || prehledC.height !== Math.round(h * dpr)) { prehledC.width = Math.round(w * dpr); prehledC.height = Math.round(h * dpr); }
    cP.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = $("karta"), lg = $("vit-legenda");
    let vlevo = 8, vpravo = w - 8, nahore = 62, dole = h - 8;
    if (desktop.matches) {
      if (!k.hidden && kartaVpravo()) vpravo = Math.min(vpravo, k.offsetLeft - 12);    // tablet: karta vpravo místo seznamu
      else if (!k.hidden) vlevo = Math.max(vlevo, k.offsetLeft + k.offsetWidth + 12);
      if (!panelP.hidden) vpravo = Math.min(vpravo, panelP.offsetLeft - 14);
      dole = h - $("dok").offsetHeight - 22 - (lg && !lg.hidden ? lg.offsetHeight + 10 : 0);
    }
    const R = Math.max(80, Math.min(vpravo - vlevo, dole - nahore) / 2 - 4), RS = R * 0.27;
    const sirky = [0.2, 0.165, 0.135, 0.11, 0.09], sum = 0.7, hr = [RS];
    sirky.forEach(function(s){ hr.push(hr[hr.length - 1] + (R - RS) * s / sum); });
    geo = {w: w, h: h, cx: (vlevo + vpravo) / 2, cy: (nahore + dole) / 2, R: R, RS: RS, hr: hr};
  }
  const polomerP = function(k){ const hr = geo.hr; if (k <= 0) return geo.RS; if (k >= KRUHY) return geo.R; const a = Math.floor(k); return hr[a] + (hr[Math.ceil(k)] - hr[a]) * (k - a); };
  function kresliP(){
    if (!prehled || !P) return;
    geometrie(); nactiBarvyP();
    const g = geo, cx = g.cx, cy = g.cy, rozsah = pohledP.x1 - pohledP.x0, popisky = [];
    cP.clearRect(0, 0, g.w, g.h);
    for (const t of P.uzly) {
      const rel = t.d - pohledP.d; if (rel <= 0.001 || rel > KRUHY + 0.999) continue;
      if (t.x1 <= pohledP.x0 || t.x0 >= pohledP.x1) continue;
      const a0 = (Math.max(t.x0, pohledP.x0) - pohledP.x0) / rozsah * TAU, a1 = (Math.min(t.x1, pohledP.x1) - pohledP.x0) / rozsah * TAU;
      if (a1 - a0 < 0.003) continue;
      const r0 = polomerP(rel - 1) + 1, r1 = Math.min(g.R, polomerP(rel)) - 1; if (r1 <= r0) continue;
      const mez = Math.min(0.006, (a1 - a0) * 0.12), s0 = a0 + mez / 2 - Math.PI / 2, s1 = a1 - mez / 2 - Math.PI / 2;
      cP.beginPath(); cP.arc(cx, cy, r1, s0, s1); cP.arc(cx, cy, r0, s1, s0, true); cP.closePath();
      let f = barvaP(t);
      if (najetoP && (t === najetoP || jePredekP(t, najetoP))) f = michP(f, denni ? "#000000" : "#FFFFFF", t === najetoP ? 0.14 : 0.06);
      if (!vitalitaZap && (a1 - a0) * r1 > 6) {       // akvarel: barva se k okraji výseče sytí a okraj ztmavne jako zaschlá barva
        const gg = cP.createRadialGradient(cx, cy, r0, cx, cy, r1); gg.addColorStop(0, michP(f, BP.pap, 0.35)); gg.addColorStop(1, f);
        cP.fillStyle = gg; cP.fill(); cP.lineWidth = 2; cP.strokeStyle = BP.pap; cP.stroke();
        cP.beginPath(); cP.arc(cx, cy, r1 - 1, s0, s1); cP.lineWidth = 1.2; cP.strokeStyle = michP(f, BP.z[t.k] || BP.z.ost, 0.45); cP.globalAlpha = 0.7; cP.stroke(); cP.globalAlpha = 1;
      } else { cP.fillStyle = f; cP.fill(); cP.lineWidth = 1; cP.strokeStyle = BP.pap; cP.stroke(); }
      if (vybrany && t.i != null && t.i === (vybrany.typ === "atlas" ? BOD_ATLASU[vybrany.id] : vybrany.i)) { cP.lineWidth = 2.5; cP.strokeStyle = BP.akcent; cP.stroke(); }
      if (rel <= 3.2) popisky.push([t, a0, a1, r0, r1, f]);
    }
    cP.textBaseline = "middle";
    for (const p of popisky) {
      const t = p[0], a0 = p[1], a1 = p[2], r0 = p[3], r1 = p[4], rm = (r0 + r1) / 2, oblouk = (a1 - a0) * rm, tl = r1 - r0, vel = rm < g.R * 0.55 ? 12.5 : 11.5;
      cP.font = t.d - pohledP.d <= 1.2 ? "600 " + (vel + 1.5) + "px 'Playfair Display', Georgia, serif" : "500 " + vel + "px Outfit, system-ui, sans-serif";
      let s = nazevP(t), w = cP.measureText(s).width;
      cP.fillStyle = jasP(p[5]) > 0.6 ? "#15192B" : denni ? "#FFFFFF" : "#EAF4FF";
      const am = (a0 + a1) / 2 - Math.PI / 2;
      if (oblouk > w + 14 && tl > vel + 4) {
        cP.save(); cP.translate(cx + Math.cos(am) * rm, cy + Math.sin(am) * rm);
        cP.rotate(am + Math.PI / 2 + (Math.sin(am) > 0.05 ? Math.PI : 0)); cP.textAlign = "center"; cP.fillText(s, 0, 0); cP.restore();
      } else if (oblouk > vel + 2 && tl > 26) {
        while (w > tl - 8 && s.length > 3) { s = s.slice(0, -2) + "…"; w = cP.measureText(s).width; }
        if (w > tl - 8) continue;
        cP.save(); cP.translate(cx + Math.cos(am) * rm, cy + Math.sin(am) * rm);
        cP.rotate(am + (Math.cos(am) < 0 ? Math.PI : 0)); cP.textAlign = "center"; cP.fillText(s, 0, 0); cP.restore();
      }
    }
    /* střed jako medailon pod glóbem */
    const RS = g.RS, gr = cP.createLinearGradient(cx - RS, cy - RS, cx + RS, cy + RS); gr.addColorStop(0, BP.mp); gr.addColorStop(1, BP.mp2);
    cP.beginPath(); cP.arc(cx, cy, RS - 6, 0, TAU); cP.fillStyle = gr; cP.fill();
    cP.lineWidth = 6; cP.strokeStyle = BP.ram1; cP.stroke(); cP.lineWidth = 1; cP.strokeStyle = BP.ram2; cP.beginPath(); cP.arc(cx, cy, RS - 2.5, 0, TAU); cP.stroke();
    const u = najetoP || zamereno, n = u.s, vel = Math.min(26, RS * 0.24), fv = Math.max(11, Math.min(17, RS * 0.17)), fm = Math.max(10, vel * 0.5), mez = 3;
    const nahoru = !najetoP && zamereno.p, vyska = fv + mez + vel + mez + fm + (nahoru ? mez + fm + 2 : 0);
    let y = cy - vyska / 2 + fv / 2, jm = nazevP(u);
    cP.textAlign = "center"; cP.fillStyle = BP.text; cP.font = "600 " + fv + "px 'Playfair Display', Georgia, serif";
    while (cP.measureText(jm).width > (RS - 16) * 2 && jm.length > 4) jm = jm.slice(0, -2) + "…";
    cP.fillText(jm, cx, y); y += fv / 2 + mez + vel / 2;
    cP.font = "600 " + vel + "px 'JetBrains Mono', ui-monospace, monospace"; cP.fillText(cislo(n), cx, y); y += vel / 2 + mez + fm / 2;
    cP.font = "500 " + fm + "px Outfit, system-ui, sans-serif"; cP.fillStyle = BP.text2; cP.fillText(tvar(n, T.jazyk), cx, y);
    if (nahoru) { y += fm + mez + 2; cP.font = "600 " + fm + "px Outfit, system-ui, sans-serif"; cP.fillStyle = BP.akcent; cP.fillText(T.prehled.vyse, cx, y); }
  }
  function zasahP(e){
    const r = prehledC.getBoundingClientRect(), x = e.clientX - r.left - geo.cx, y = e.clientY - r.top - geo.cy, d = Math.hypot(x, y);
    if (d < geo.RS) return "stred";
    if (d > geo.R) return null;
    let k = 1; while (k < KRUHY && d > geo.hr[k]) k++;
    const uhel = (Math.atan2(x, -y) + TAU) % TAU, xx = pohledP.x0 + uhel / TAU * (pohledP.x1 - pohledP.x0), a = P.podleH[Math.round(pohledP.d) + k];
    if (!a) return null;
    let lo = 0, hi = a.length - 1;
    while (lo <= hi) { const m2 = (lo + hi) >> 1; if (a[m2].x1 <= xx) lo = m2 + 1; else if (a[m2].x0 > xx) hi = m2 - 1; else return jePredekP(zamereno, a[m2]) ? a[m2] : null; }
    return null;
  }
  function zamerP(t, bezAnimace){
    if (!t || !t.c) return;
    const z = {x0: pohledP.x0, x1: pohledP.x1, d: pohledP.d}, k = {x0: t.x0, x1: t.x1, d: t.d};
    zamereno = t; najetoP = null; panel();
    cancelAnimationFrame(animP);
    if (bezAnimace || bezPohybu.matches) { pohledP = k; kresliP(); return; }
    const t0 = performance.now(), D = 520;
    const krok = function(cas){ let q = Math.min(1, (cas - t0) / D); q = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      pohledP = {x0: z.x0 + (k.x0 - z.x0) * q, x1: z.x1 + (k.x1 - z.x1) * q, d: z.d + (k.d - z.d) * q}; kresliP();
      if (q < 1) animP = requestAnimationFrame(krok); };
    animP = requestAnimationFrame(krok);
  }
  function panel(){
    nactiBarvyP();
    const t = zamereno, deti = t.c, vetvi = deti.filter(function(x){ return x.c; }).length, jaz = deti.length - vetvi;
    const cesta = $("prehled-cesta"); cesta.textContent = "";
    const rada = []; for (let x = t; x; x = x.p) rada.unshift(x);
    rada.forEach(function(x, i){
      if (i) cesta.appendChild(prvek("span", "sip", "›"));
      if (i === rada.length - 1) { const s = prvek("span", "ted", nazevP(x)); s.setAttribute("aria-current", "location"); cesta.appendChild(s); }
      else { const b = prvek("button", null, nazevP(x)); b.type = "button"; b.addEventListener("click", function(){ zamerP(x); }); cesta.appendChild(b); }
    });
    $("prehled-nazev").textContent = nazevP(t);
    const V = T.prehled.vetve, tv = function(n){ return n === 1 ? V[0] : n >= 2 && n <= 4 ? V[1] : V[2]; };
    $("prehled-meta").textContent = cislo(t.s) + " " + tvar(t.s, T.jazyk) + (vetvi ? " · " + cislo(vetvi) + " " + tv(vetvi) : "") + (vetvi && jaz ? " · " + T.prehled.primo.replace("{n}", cislo(jaz) + " " + tvar(jaz, T.jazyk)) : "");
    const f = rodinaUzlu(t), tl = $("prehled-strom");
    tl.hidden = f == null || !rodinyStromu().some(function(x){ return x[0] === f; });
    tl.dataset.f = f == null ? "" : f;
    const ol = $("prehled-radky"); ol.textContent = "";
    const max = Math.max.apply(null, deti.map(function(x){ return x.s; })), LIMIT = 80;
    deti.slice(0, LIMIT).forEach(function(ch){
      const li = prvek("li"), b = prvek("button", "prehled-radek"); b.type = "button"; b._u = ch;
      const bod = prvek("i", "bod"); bod.style.background = barvaBodu(ch); b.appendChild(bod);
      const jm = prvek("span", "jm", nazevP(ch));
      const pod = ch.c ? (ch.a && ch.a.length ? vycet(ch.a.slice(0, 5).map(function(i){ return velke(jmenoBodu(i)); })) : "") : kdeBod(ch.i);
      if (pod) jm.appendChild(prvek("small", null, pod));
      b.appendChild(jm);
      b.appendChild(prvek("span", "n", ch.c ? cislo(ch.s) : ""));
      const dal = prvek("span", "dal", ch.c ? "›" : ""); dal.setAttribute("aria-hidden", "true"); b.appendChild(dal);
      if (ch.c) { const pr = prvek("span", "pruh"), i = prvek("i"); i.style.width = (100 * ch.s / max) + "%"; i.style.background = barvaBodu(ch); pr.appendChild(i); b.appendChild(pr); }
      b.addEventListener("click", function(){ if (ch.c) zamerP(ch); else vyberBod(ch.i); });
      b.addEventListener("pointerenter", function(e){ if (e.pointerType === "mouse") { najetoP = ch; kresliP(); } });
      b.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse") { najetoP = null; kresliP(); } });
      li.appendChild(b); ol.appendChild(li);
    });
    $("prehled-vic").hidden = deti.length <= LIMIT; $("prehled-vic").textContent = T.prehled.dalsich.replace("{n}", cislo(deti.length - LIMIT));
    const lg = $("prehled-legenda"); lg.textContent = ""; lg.hidden = vitalitaZap;   // barvy vitality vysvětluje #vit-legenda
    if (!vitalitaZap) { nactiBarvyP(); T.prehled.legenda.forEach(function(x){ const s = prvek("span"), i = prvek("i"); i.style.background = BP.z[x[0]]; s.appendChild(i); s.appendChild(document.createTextNode(x[1])); lg.appendChild(s); }); }
  }
  function prehledZap(z){
    prehled = !!z;
    prehledC.hidden = !prehled; panelP.hidden = !prehled;
    platnoS.hidden = prehled || !zapnuto; $("strom-napoveda").hidden = prehled || !zapnuto;
    $("strom-cely").hidden = prehled;
    const tv = $("strom-vse"); tv.hidden = !zapnuto; tv.dataset.t = prehled ? "stromZpet" : "stromVse"; tv.textContent = T[tv.dataset.t];
    tv.setAttribute("aria-pressed", prehled ? "true" : "false");
    scenaS.classList.toggle("rezim-prehled", prehled);
    if (!prehled) return;
    if (!P) { postavPrehled(); zamereno = P.koren; pohledP = {x0: 0, x1: 1, d: 0}; }
    panel(); kresliP();
  }
  prehledC.addEventListener("pointermove", function(e){
    if (e.pointerType !== "mouse" || !P) return;
    const t = zasahP(e), n = t && t !== "stred" ? t : null;
    if (n !== najetoP) { najetoP = n; kresliP(); document.querySelectorAll(".prehled-radek").forEach(function(b){ b.classList.toggle("najeto", !!n && (b._u === n || jePredekP(b._u, n))); }); }
    prehledC.style.cursor = t ? "pointer" : "default";
  });
  prehledC.addEventListener("pointerleave", function(){ if (najetoP) { najetoP = null; kresliP(); } });
  prehledC.addEventListener("click", function(e){ if (!P) return; const t = zasahP(e); if (t === "stred") { if (zamereno.p) zamerP(zamereno.p); } else if (t) { if (t.c) zamerP(t); else vyberBod(t.i); } });
  prehledC.addEventListener("keydown", function(e){ if ((e.key === "Escape" || e.key === "Backspace") && zamereno && zamereno.p) { e.preventDefault(); e.stopPropagation(); zamerP(zamereno.p); } });
  new ResizeObserver(function(){ if (prehled) kresliP(); }).observe(prehledC);
  $("prehled-strom").addEventListener("click", function(){
    const f = +this.dataset.f; prehledZap(false); postav(f); naplnVyber(); nactiBarvyS(); cxPosun = posunKarty(); probud();
  });
  $("strom-vse").addEventListener("click", function(){
    if (prehled) { prehledZap(false); postav(rodina); naplnVyber(); nactiBarvyS(); cxPosun = posunKarty(); probud(); return; }   // zpět na vějíř
    prehledZap(true);
    const t = [].concat.apply(P.koren.c, P.koren.c.map(function(x){ return x.f == null && x.c ? x.c : []; })).find(function(x){ return x.f === rodina; });
    if (t) zamerP(t);
  });

  function prepni(zapnout, f){
    zapnuto = !!zapnout;
    scenaS.classList.toggle("rezim-strom", zapnuto);
    platnoS.hidden = !zapnuto; $("strom-hlava").hidden = !zapnuto; $("strom-napoveda").hidden = !zapnuto;
    const tl = $("tl-strom");
    tl.setAttribute("aria-pressed", zapnuto ? "true" : "false");
    const obr = tl.querySelector(".med-obr"), ik = IKONY[zapnuto ? "mapy" : "rodokmen"];   // medailon: v rodokmenu ukazuje glóbus a vede zpět
    if (obr && ik) obr.style.backgroundImage = "url(" + ik + ")";
    const popisek = tl.querySelector("span"); popisek.dataset.t = zapnuto ? "globus" : "rodokmen"; popisek.textContent = zapnuto ? T.globus : T.rodokmen;
    /* Mapy barví jen tečky glóbu, v rodokmenu nedávají smysl: šedé a nečinné (uživatel 27. 9. 2026); Vitalita barví i strom */
    ["tl-mapy"].forEach(function(id){
      const m = $(id);
      if (!m.dataset.tTitlePuv) m.dataset.tTitlePuv = m.dataset.tTitle;
      m.dataset.tTitle = zapnuto ? "medVRodokmenu" : m.dataset.tTitlePuv;
      m.title = T[m.dataset.tTitle];
      if (zapnuto) m.setAttribute("aria-disabled", "true"); else m.removeAttribute("aria-disabled");
    });
    if (!zapnuto) { prehledZap(false); if (globusOk && ctx) { potrebaKresli = true; teckyZmeneny = true; popiskyZmeneny = true; ozivit(); } return; }
    const vl = vybranyList(), i = vybrany ? (vybrany.typ === "atlas" ? BOD_ATLASU[vybrany.id] : vybrany.i) : -1;
    const cilova = f != null ? f : i >= 0 && B[i][3] !== IZOLAT && !BEZ_RODU.has(B[i][3]) && radek(i)[2] >= 0 ? B[i][3] : rodina >= 0 ? rodina : B[BOD_ATLASU[T.lang]][3];
    if (brana) zavriBranu(true);
    uklidKartu();                              // na mobilu karta do lišty, ať je strom vidět
    prehledZap(false);                         // Rodokmen začíná vějířem; kruhový přehled je jen volba (uživatel 27. 9. 2026)
    if (cilova !== rodina || !m || !vl) postav(cilova);
    naplnVyber(); nactiBarvyS();
    cxPosun = posunKarty();
    probud();
  }
  $("tl-strom").addEventListener("click", function(){ prepni(!zapnuto); });
  return {
    get zapnuto(){ return zapnuto; },
    prepni: prepni,
    /* po výběru jazyka: když je strom otevřený, přepne se na jeho rodinu */
    poVyberu: function(){
      if (!zapnuto || !vybrany) return;
      if (prehled) { kresliP(); return; }                 // v přehledu jazyk jen zvýraznit, kruh zůstává
      const i = vybrany.typ === "atlas" ? BOD_ATLASU[vybrany.id] : vybrany.i;
      if (i >= 0 && B[i][3] !== rodina && B[i][3] !== IZOLAT && !BEZ_RODU.has(B[i][3]) && radek(i)[2] >= 0) { postav(B[i][3]); naplnVyber(); nactiBarvyS(); }
      probud();
    },
    /* má tečka strom? (izolované jazyky ne) */
    ma: function(i){ return i >= 0 && B[i][3] !== IZOLAT && !BEZ_RODU.has(B[i][3]) && radek(i)[2] >= 0; },
    otevriPro: function(i){ prepni(true, B[i][3]); if (!desktop.matches) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"}); },
    obnov: function(){ P = null; if (zapnuto) { barvyDen = null; if (prehled) { prehledZap(true); return; } if (m && rodina >= 0) { postav(rodina); naplnVyber(); } probud(); } else m = null; },
    texty: function(){
      if (prehled) { naplnVyber(); $("strom-rodina").value = ""; panel(); kresliP(); }
      if (!m) return;
      m.uzly.forEach(function(n){ if (n.i >= 0) n.jm = jmenoBodu(n.i); });
      naplnVyber(); probud();
    },
    zavrenaKarta: function(){ if (zapnuto) { if (prehled) kresliP(); else probud(); } },
    prekresli: function(){ if (zapnuto) { if (prehled) { panel(); kresliP(); } else probud(); } },      // barvy vitality zapnuté nebo vypnuté
    /* srovnání: přiblíží nejbližšího společného předka obou jazyků */
    zaostriNaDvojici: function(i1, i2){
      if (!m) return;
      velikost();                                   // plátno se právě ukázalo, ať je známá jeho velikost
      const x = m.podle.get(i1), y = m.podle.get(i2);
      if (!x || !y) return;
      const predci = new Set();
      for (let n = x; n; n = n.rodic) predci.add(n);
      let n = y; while (n && !predci.has(n)) n = n.rodic;
      if (n && n !== m.koren) zaostri(n);
    }
  };
})();
/* ---------- velikonoční vajíčko „eulang“ ---------- */
function postavEuPanel(){
  const evropa = eu && eu.druh === "evropa";
  $("eu-panel").classList.toggle("evropa", evropa);
  $("eu-nadpis").textContent = evropa ? t("evropaNadpis", {n: cislo(EU.length)}) : T.euNadpis;
  $("eu-panel").querySelector(".eu-text p").textContent = evropa ? T.evropaText : T.euText;
  const el = $("eu-jazyky"); el.textContent = "";
  EU.map(function(x){ return PODLE_ID[x.id]; }).sort(function(a, b){ return a.n.localeCompare(b.n, T.locale); }).forEach(function(j){
    const b = prvek("button", null, j.n); b.type = "button";
    b.addEventListener("click", function(){ vyber(j.id); });
    el.appendChild(b);
  });
}
function spustEU(druh){
  if (strom && strom.zapnuto) strom.prepni(false);
  if (brana) zavriBranu(true);
  if (vybrany) { vybrany = null; karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); }
  zeme = null; okno.hidden = true; bublinaBod.hidden = true;
  schovejUkazatel(true);
  EU = hvezdyJazyku(druh === "evropa" ? EVROPSKE : EU_JAZYKY);
  eu = {od: -1, druh: druh === "evropa" ? "evropa" : "eu"};
  postavEuPanel();
  $("eu-panel").hidden = false; scena.classList.add("rezim-eu");
  $("tl-cely").hidden = false;
  if (globusOk && ctx) {
    obnovPriznaky(); spoctiPosun();
    letKe(desktop.matches ? [22, 54] : [14, 54], desktop.matches ? 2.4 : 2.6);   // Evropa mimo panel s vlajkou
    if (bezPohybu.matches) eu.od = 0;
    ozivit(); potrebaKresli = true;
  }
  if (!desktop.matches) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
function ukonciEU(bezZoomu){
  eu = null;
  $("eu-panel").hidden = true; scena.classList.remove("rezim-eu");
  if (globusOk && ctx) { obnovPriznaky(); potrebaKresli = true; ozivit(); }
  if (!bezZoomu && !vybrany) odznac();
}
$("eu-zavrit").addEventListener("click", function(){ ukonciEU(); });
$("tl-eu").addEventListener("click", function(){ if (eu && eu.druh === "eu") ukonciEU(); else spustEU(); });   // malé logo EU u ovládání glóbu
/* ---------- cesty slov na glóbu (Příběhy jazyků, 26. 9. 2026) ----------
   Data data/cesty-slov.json: kroky slova tvoří strom; každý krok má oblouk od tečky rodiče. Oblouky se kreslí jeden po druhém
   v pořadí kroků (CESTA_KROK ms), přerušovaně, když je krok sporný; u tečky naskočí tvar slova a jazyk. Glóbus předtím
   doletí nad střed všech teček a přiblíží se tak, aby byly vidět. Panel vpravo nahoře vypisuje kroky, přepíná slova. */
const CESTA_KROK = 850, CESTA_OBLOUK = 620;
function nazevKroku(k){ return k.jazyk ? k.jazyk[T.lang] : velke(jmenoBodu(PODLE_KODU.get(k.kod))); }
function spustCestu(id){
  const w = CESTY.find(function(x){ return x.id === id; });
  if (!w || !globusOk) return;
  if (civOkno.open) civOkno.close();
  if (starovekOkno.open) starovekOkno.close();
  if (strom && strom.zapnuto) strom.prepni(false);
  if (brana) zavriBranu(true);
  if (eu) ukonciEU(true);
  if (putovani) ukonciPutovani(true);   // jinak zůstal panel putování otevřený pod cestou slova (27. 10. 2026)
  if (vybrany || srovnani) { srovnani = null; vybrany = null; karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); }
  zeme = null; okno.hidden = true; bublinaBod.hidden = true;
  schovejUkazatel(true);
  const podle = {};
  const kroky = w.kroky.map(function(k, n){
    const i = PODLE_KODU.get(k.kod), v = vektor(B[i][1], B[i][2]);
    podle[k.id] = n;
    return {k: k, i: i, v: v.concat(1), rodic: k.rodic ? podle[k.rodic] : -1, start: 0, jazyk: nazevKroku(k)};
  });
  let t = 0;
  kroky.forEach(function(x){
    x.oblouk = x.rodic >= 0 ? oblouk(kroky[x.rodic].v, x.v) : null;
    x.start = t; t += x.rodic >= 0 ? CESTA_KROK : 350;
  });
  cesta = {w: w, od: -1, kroky: kroky, konec: t + CESTA_OBLOUK};
  postavCestaPanel();
  $("cesta-panel").hidden = false; scena.classList.add("rezim-cesta");
  $("tl-cely").hidden = false;
  /* let nad střed teček; přiblížení podle největší úhlové vzdálenosti od středu */
  const s = [0, 0, 0]; kroky.forEach(function(x){ s[0] += x.v[0]; s[1] += x.v[1]; s[2] += x.v[2]; });
  const d = Math.hypot(s[0], s[1], s[2]) || 1, u = [s[0] / d, s[1] / d, s[2] / d];
  let r = 0; kroky.forEach(function(x){ r = Math.max(r, Math.acos(Math.max(-1, Math.min(1, u[0] * x.v[0] + u[1] * x.v[1] + u[2] * x.v[2])))); });
  const stred = [Math.atan2(u[1], u[0]) / R, Math.asin(u[2]) / R];
  obnovPriznaky(); spoctiPosun();
  letKe(stred, Math.max(1, Math.min(3, 0.72 / Math.sin(Math.min(1.4, r + 0.12)))));
  if (bezPohybu.matches) cesta.od = 0;
  ozivit(); potrebaKresli = true; teckyZmeneny = true;
  zapisOdkaz();
  if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
function postavCestaPanel(){
  if (!cesta) return;
  const w = cesta.w;
  $("cesta-nadpis").textContent = t("cestaNadpis", {s: w.nazev[T.lang]});
  $("cesta-uvod").textContent = w.uvod[T.lang];
  const ol = $("cesta-kroky"); ol.textContent = "";
  cesta.kroky.forEach(function(x){
    const li = prvek("li", x.k.jistota === "sporna" ? "sporna" : null);
    if (!bezPohybu.matches) li.style.animationDelay = (x.start + (x.oblouk ? CESTA_OBLOUK : 0) + 700) + "ms";
    const b = prvek("button"); b.type = "button";
    b.appendChild(prvek("b", null, x.k.tvar));
    b.appendChild(prvek("span", null, x.jazyk));
    const dop = [x.k.doba && x.k.doba[T.lang], x.k.pozn && x.k.pozn[T.lang]].filter(Boolean).join(" · ");
    if (dop) b.appendChild(prvek("small", null, dop));
    b.addEventListener("click", function(){ const k = cesta; vyberBod(x.i); cesta = k; teckyZmeneny = true; potrebaKresli = true; });
    li.appendChild(b); ol.appendChild(li);
  });
  const dalsi = $("cesta-dalsi"); dalsi.textContent = "";
  const znovu = prvek("button", "cesta-znovu", T.cestaZnovu); znovu.type = "button";
  znovu.addEventListener("click", function(){ spustCestu(w.id); });
  dalsi.appendChild(znovu);
  CESTY.forEach(function(x){
    if (x.id === w.id) return;
    const b = prvek("button", null, x.nazev[T.lang]); b.type = "button";
    b.addEventListener("click", function(){ spustCestu(x.id); });
    dalsi.appendChild(b);
  });
  const pr = civilizace(w.pribeh);
  if (pr) { const a = prvek("button", "cesta-pribeh", t("cestaPribeh", {n: pr[T.lang].nazev})); a.type = "button"; a.addEventListener("click", function(){ ukonciCestu(true); otevriCivilizaci(pr.id); }); dalsi.appendChild(a); }
}
/* ---------- putování jazyka (29. 9. 2026, nápad uživatele: „pouť vývoje jazyka … tah Slovanů, široké šipky, rozlité řeči“) ----------
   Etapy z data/putovani.json jdou po sobě na časové ose; v každé se rozlévají proudy (široké průsvitné šipky po povrchu
   glóbu) a podbarvují oblasti. Dřívější etapy zůstávají slabě vidět jako vrstvy dějin. Sporné výklady přerušovaně. */
const PUT_ETAPA = 4000;                         // ms na etapu při přehrávání
let putCesta = null;
function tlacitkoPutovani(id, pj){
  pj = pj || PUTOVANI.find(function(x){ return x.atlas === id; }); if (!pj) return null;
  const b = prvek("button", "tl-rodokmen tl-putovani", pj.nazev[T.lang]); b.type = "button";
  b.addEventListener("click", function(){ spustPutovani(pj.id); });
  return b;
}
/* putování může patřit i tečkám rejstříku („tecky“: glottocody) – aramejština nemá kartu atlasu, tlačítko je na kartách jejích teček */
function tlacitkoPutovaniBodu(i){
  const g = REJSTRIK.g[i], pj = PUTOVANI.find(function(x){ return x.tecky && x.tecky.indexOf(g) >= 0; });
  return pj ? tlacitkoPutovani(null, pj) : null;
}
function hustaCesta(body){                      /* body [délka, šířka] → hustá cesta po povrchu (vektory) s délkami */
  const v = body.map(function(b){ return vektor(b[0], b[1]); }), out = [];
  for (let k = 0; k < v.length - 1; k++) {
    const a = v[k], b = v[k + 1], om = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), n = Math.max(4, Math.round(om * 90)), so = Math.sin(om) || 1;
    for (let i = k ? 1 : 0; i <= n; i++) { const t2 = i / n, s1 = Math.sin((1 - t2) * om) / so, s2 = Math.sin(t2 * om) / so; out.push([a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2, 1]); }
  }
  return out;
}
function spustPutovani(id){
  const j = PUTOVANI.find(function(x){ return x.id === id; });
  if (!j || !globusOk) return;
  if (civOkno.open) civOkno.close();
  if (starovekOkno.open) starovekOkno.close();
  if (strom && strom.zapnuto) strom.prepni(false);
  if (brana) zavriBranu(true);
  if (eu) ukonciEU(true);
  if (cesta) ukonciCestu(true);
  if (vybrany || srovnani || zvlastni) { srovnani = null; vybrany = null; zvlastni = null; karta.hidden = true; delete karta.dataset.jazyk; oznacTlacitka(null); }
  zeme = null; okno.hidden = true; bublinaBod.hidden = true; schovejUkazatel(true);
  j.etapy.forEach(function(e){ (e.proudy || []).forEach(function(p){ if (!p.cesta) p.cesta = hustaCesta(p.body); }); });
  nactiZnakyPutovani(j);
  putovani = {j: j, stav: 0, hraje: !bezPohybu.matches, posl: 0, etapa: -1};
  if (!putCesta) putCesta = d3.geoPath(proj, ctx);
  postavPutovaniPanel();
  $("putovani-panel").hidden = false; scena.classList.add("rezim-putovani");
  $("tl-cely").hidden = false;
  jdiNaEtapu(0, true);
  if (bezPohybu.matches) putovani.stav = 0.999;
  obnovPriznaky(); spoctiPosun(); ozivit(); potrebaKresli = true; teckyZmeneny = true;
  zapisOdkaz();
  if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
/* znaky putování písma (hieroglyf, fénické, staroitalské…): Google Fonts jen s použitými znaky, každá rodina zvlášť */
function nactiZnakyPutovani(j){
  if (j.fontyNacteny) return; j.fontyNacteny = true;
  const rody = {};
  j.etapy.forEach(function(e){ (e.oblasti || []).forEach(function(o){ if (o.znak && o.znak.font) rody[o.znak.font] = (rody[o.znak.font] || "") + o.znak.text; }); });
  Object.keys(rody).forEach(function(f){
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + f.replace(/ /g, "+") + "&text=" + encodeURIComponent(rody[f]) + "&display=swap";
    l.onload = function(){ if (document.fonts && document.fonts.load) document.fonts.load('30px "' + f + '"', rody[f]).then(function(){ potrebaKresli = true; ozivit(); }, function(){}); };
    document.head.appendChild(l);
  });
}
function jdiNaEtapu(k, hned){
  const e = putovani.j.etapy[k]; if (!e) return;
  putovani.etapa = k;
  if (hned) putovani.stav = k;
  letKe([e.pohled[0], e.pohled[1]], e.pohled[2]);
  obnovPutovaniPanel();
}
function ukonciPutovani(bezZoomu){
  putovani = null;
  $("putovani-panel").hidden = true; scena.classList.remove("rezim-putovani");
  if (globusOk && ctx) { obnovPriznaky(); spoctiPosun(); potrebaKresli = true; teckyZmeneny = true; ozivit(); }
  zapisOdkaz();
  if (!bezZoomu && !vybrany) odznac();
}
function postavPutovaniPanel(){
  const j = putovani.j;
  $("put-nadpis").textContent = j.nazev[T.lang];
  $("put-uvod").textContent = j.uvod[T.lang];
  $("put-osa").max = j.etapy.length * 100 - 1;       // posuvník má 100 kroků na etapu, ať je etap kolik chce
  const ol = $("put-etapy"); ol.textContent = "";
  j.etapy.forEach(function(e, k){
    const li = prvek("li"), b = prvek("button", "put-etapa"); b.type = "button";
    b.appendChild(prvek("span", "put-doba", e.doba[T.lang])); b.appendChild(prvek("strong", null, e.nazev[T.lang]));
    b.addEventListener("click", function(){ putovani.hraje = false; jdiNaEtapu(k, true); putovani.stav = k + 0.999; obnovPutovaniPanel(); ozivit(); potrebaKresli = true; });
    const telo = prvek("div", "put-telo"), vnitr = prvek("div"); vnitr.appendChild(prvek("p", "put-text", e.text[T.lang])); telo.appendChild(vnitr);
    li.appendChild(b); li.appendChild(telo); ol.appendChild(li);
  });
  const z = $("put-zdroje"); z.textContent = ""; z.appendChild(prvek("strong", null, T.putZdroje + " "));
  z.appendChild(document.createTextNode(j.zdroje.join(" · ")));
}
function obnovPutovaniPanel(){
  if (!putovani) return;
  const k = putovani.etapa;
  Array.prototype.forEach.call($("put-etapy").children, function(li, n){
    const byla = li.classList.contains("aktivni");
    li.classList.toggle("aktivni", n === k); li.classList.toggle("minula", n < k);
    const b = li.firstChild; if (n === k) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    if (n === k && !byla) {                 // 6 · aktivní etapu posunout do panelu (jen panel, ne stránku)
      const pan = $("putovani-panel");
      setTimeout(function(){ if (pan.scrollHeight > pan.clientHeight + 4) { const pr = pan.getBoundingClientRect(), lr = li.getBoundingClientRect();
        if (lr.top < pr.top + 60 || lr.bottom > pr.bottom - 10) pan.scrollTo({top: pan.scrollTop + lr.top - pr.top - 70, behavior: bezPohybu.matches ? "auto" : "smooth"}); } }, bezPohybu.matches ? 0 : 460);   // až se karty přeskládají
    }
  });
  const tl = $("put-hraj"); tl.textContent = putovani.hraje ? "❚❚" : "▶"; tl.setAttribute("aria-label", putovani.hraje ? T.putPauza : T.putHraj);
  $("put-osa").value = Math.round(putovani.stav * 100);
}
$("put-zavrit").addEventListener("click", function(){ ukonciPutovani(); });
$("put-hraj").addEventListener("click", function(){
  if (!putovani) return;
  if (!putovani.hraje && putovani.stav >= putovani.j.etapy.length - 0.01) { putovani.stav = 0; jdiNaEtapu(0, true); }
  putovani.hraje = !putovani.hraje; putovani.posl = 0; obnovPutovaniPanel(); ozivit(); potrebaKresli = true;
});
$("put-osa").addEventListener("input", function(e){
  if (!putovani) return;
  putovani.hraje = false; putovani.stav = Math.min(putovani.j.etapy.length - 0.001, +e.target.value / 100);
  const k = Math.floor(putovani.stav); if (k !== putovani.etapa) jdiNaEtapu(k); else obnovPutovaniPanel();
  potrebaKresli = true; ozivit();
});
document.addEventListener("keydown", function(e){ if (e.key === "Escape" && putovani && !civOkno.open) ukonciPutovani(); });
let putMaleC = null;
function putMale(c){                            /* malé pomocné plátno v 1/6 rozlišení vrstvy popředí (CSS pixely) */
  const w = Math.ceil(sirka / 6) + 2, h = Math.ceil(vyska / 6) + 2;
  if (!putMaleC) { const k = document.createElement("canvas"); putMaleC = {c: k, x: k.getContext("2d")}; }
  if (putMaleC.c.width !== w || putMaleC.c.height !== h) { putMaleC.c.width = w; putMaleC.c.height = h; }
  putMaleC.w = sirka; return putMaleC;
}
function kresliPutovani(c, cas, promitni){
  const pv = putovani, et = pv.j.etapy;
  if (pv.hraje) {                               // čas běží: posun v etapách, při přechodu do další etapy let glóbu
    if (pv.posl) pv.stav = Math.min(et.length - 0.001, pv.stav + (cas - pv.posl) / PUT_ETAPA);
    pv.posl = cas;
    const k = Math.floor(pv.stav);
    if (k !== pv.etapa) jdiNaEtapu(k);
    if (pv.stav >= et.length - 0.001) { pv.hraje = false; obnovPutovaniPanel(); }
    else if (Math.round(pv.stav * 100) !== +$("put-osa").value) $("put-osa").value = Math.round(pv.stav * 100);
  }
  const barva = function(k){ return barvy["put-" + k] || barvy.cervena; };
  const s = pv.stav, akt = Math.floor(s), p = s - akt, p2 = [0, 0], q2 = [0, 0];
  const W = Math.max(5, Math.min(22, polomer * 0.034)), popisky = [], znaky = [];   // při velkém přiblížení (Malta) šipky dál nerostou
  const kruh = d3.geoCircle();
  et.forEach(function(e, k){
    if (k > akt) return;
    const pe = k < akt ? 1 : p, stara = k < akt ? (k === akt - 1 ? 0.55 : 0.3) : 1;
    if (k < akt - 1 && !(e.oblasti || []).length) return;        // starší proudy už nekreslit, jen oblasti jako vrstvy dějin
    const hotovo = {};
    (e.proudy || []).forEach(function(pr, n){ hotovo[pr.id] = Math.max(0, Math.min(1, (pe - n * 0.08) / 0.62)); });
    /* oblasti: měkká plocha ze sjednocených kruhů; ta s „po“ se objeví, až k ní dorazí proud */
    (e.oblasti || []).forEach(function(o){
      const vstup = o.po ? Math.max(0, Math.min(1, (hotovo[o.po] - 0.85) / 0.15)) : Math.min(1, pe / 0.22);
      if (!vstup) return;
      /* měkká „rozlitá“ plocha: sjednocené kruhy se vyplní do malého plátna (1/6 rozlišení) a roztáhnou – okraj se tím
         rozmaže bez drahého ctx.filter a uvnitř nejsou vidět hranice jednotlivých kruhů; sporná oblast je bledší */
      const m = putMale(c);
      m.x.clearRect(0, 0, m.c.width, m.c.height); m.x.save(); m.x.scale(1 / 6, 1 / 6);
      m.x.beginPath(); const cp = d3.geoPath(proj, m.x); o.kruhy.forEach(function(kr){ cp(kruh.center([kr[0], kr[1]]).radius(kr[2] * 1.12)()); });
      m.x.fillStyle = barva(o.barva); m.x.fill(); m.x.restore();
      c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.globalAlpha = (o.sporna ? 0.24 : 0.5) * vstup * stara; c.drawImage(m.c, 0, 0, m.c.width * 6, m.c.height * 6); c.restore();
      if (k === akt && (o.popisek || o.znak) && vstup > 0.5) { const v = vektor(o.kruhy[0][0], o.kruhy[0][1]).concat(1);
        if (promitni(v, p2)) {                  // „znak“ (putování písma): velké písmeno samo nad popiskem, v barvě oblasti
          if (o.znak) znaky.push([o.znak, p2[0], p2[1] - 10, barva(o.barva), Math.min(1, (vstup - 0.5) * 2)]);
          if (o.popisek) popisky.push([o.popisek[T.lang], p2[0], p2[1] + (o.znak ? 24 : 0), o.sporna]);
        } }
    });
    /* proudy: široká průsvitná šipka, která se rozlévá od počátku k cíli */
    (e.proudy || []).forEach(function(pr){
      const f = hotovo[pr.id]; if (!f || k < akt - 1 || (k === akt - 1 && et[akt].predel)) return;   // „predel“: etapa bez šipek té předchozí
      const body = pr.cesta, konec = Math.max(1, Math.round(f * (body.length - 1)));
      if (pr.sporna) c.setLineDash([W * 0.9, W * 0.7]);
      [[2.2, 0.14], [1, 0.5]].forEach(function(st){
        c.beginPath(); let kresli = false;
        for (let n = 0; n <= konec; n++) { const vid = promitni(body[n], p2); if (vid) { if (kresli) c.lineTo(p2[0], p2[1]); else c.moveTo(p2[0], p2[1]); } kresli = vid; }
        c.globalAlpha = st[1] * stara; c.lineWidth = W * st[0] * (pr.sirka || 1); c.strokeStyle = barva(pr.barva); c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
      });
      c.setLineDash([]);
      /* hrot šipky na čele proudu */
      if (promitni(body[konec], p2) && promitni(body[Math.max(0, konec - 3)], q2)) {
        const ux = p2[0] - q2[0], uy = p2[1] - q2[1], d = Math.hypot(ux, uy) || 1, nx = ux / d, ny = uy / d, h = W * 1.5 * Math.sqrt(pr.sirka || 1);
        c.beginPath(); c.moveTo(p2[0] + nx * h * 0.9, p2[1] + ny * h * 0.9); c.lineTo(p2[0] - ny * h, p2[1] + nx * h); c.lineTo(p2[0] + ny * h, p2[1] - nx * h); c.closePath();
        c.globalAlpha = 0.7 * stara; c.fillStyle = barva(pr.barva); c.fill();
      }
      if (k === akt && pr.popisek && f > 0.9 && promitni(body[Math.floor(body.length * 0.55)], p2)) popisky.push([pr.popisek[T.lang], p2[0], p2[1] - W * 1.2, pr.sporna]);
    });
  });
  c.globalAlpha = 1;
  /* popisky oblastí a proudů aktuální etapy */
  c.textBaseline = "middle"; c.textAlign = "center"; c.lineJoin = "round";
  const obsaz = [];
  znaky.forEach(function(x){                   // znak na papírovém kolečku s linkou v barvě oblasti; zabere místo dřív než popisky
    const r = 19, px = 26; c.font = px + 'px ' + (x[0].font ? '"' + x[0].font + '", ' : "") + '"Noto Sans", "Noto Serif", system-ui, serif';
    obsaz.push([x[1] - r, x[2] - r, x[1] + r, x[2] + r]);
    c.globalAlpha = x[4]; c.beginPath(); c.arc(x[1], x[2], r, 0, 6.2832);
    c.fillStyle = barvy["popisek-lem"]; c.fill(); c.lineWidth = 2; c.strokeStyle = x[3]; c.stroke();
    c.fillStyle = x[3]; c.fillText(x[0].text, x[1], x[2] + 1); c.globalAlpha = 1;
  });                            // popisek, který by překryl jiný, se posune nahoru nebo dolů, jinak vynechá
  popisky.forEach(function(x){
    c.font = (x[3] ? "italic " : "") + "600 12.5" + PISMO;
    const w = c.measureText(x[0]).width;
    const y = [0, -17, 17, -34, 34].map(function(d){ return x[2] + d; }).find(function(yy){
      const b = [x[1] - w / 2 - 4, yy - 9, x[1] + w / 2 + 4, yy + 9];
      return !obsaz.some(function(o){ return b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]; });
    });
    if (y == null) return;
    obsaz.push([x[1] - w / 2 - 4, y - 9, x[1] + w / 2 + 4, y + 9]);
    c.lineWidth = 3.6; c.strokeStyle = barvy["popisek-lem"]; c.strokeText(x[0], x[1], y);
    c.fillStyle = barvy.popisek; c.fillText(x[0], x[1], y);
  });
  c.textAlign = "start";
}
function ukonciCestu(bezZoomu){
  cesta = null;
  $("cesta-panel").hidden = true; scena.classList.remove("rezim-cesta");
  if (globusOk && ctx) { obnovPriznaky(); spoctiPosun(); potrebaKresli = true; teckyZmeneny = true; ozivit(); }
  zapisOdkaz();
  if (!bezZoomu && !vybrany) odznac();
}
$("cesta-zavrit").addEventListener("click", function(){ ukonciCestu(); });
document.addEventListener("keydown", function(e){ if (e.key === "Escape" && cesta && !civOkno.open) ukonciCestu(); });
/* spouštěč: „eulang“ napsané kdekoli na stránce, nebo do hledání (na telefonu jiná klávesnice není) */
(function(){
  let napsano = "";
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape" && eu) { ukonciEU(); return; }
    const c = e.target;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (c && (c.tagName === "INPUT" || c.tagName === "TEXTAREA" || c.tagName === "SELECT" || c.isContentEditable)) return;
    napsano = (napsano + e.key.toLowerCase()).slice(-6);
    if (napsano === "eulang") { napsano = ""; spustEU(); }
    if (napsano === "mellon") { napsano = ""; otevriBranu(); }      // „přítel“ elfsky: heslo Durinových dveří
    if (napsano.slice(-5) === "babel") { napsano = ""; spustBabel(); }   // zmatení jazyků
  });
  $("hledej").addEventListener("input", function(e){
    const h = bezDiakritiky(e.target.value).trim();
    if (h !== "eulang" && h !== "mellon" && h !== "babel") return;
    e.target.value = ""; postavPolici(""); e.target.blur();
    if (h === "eulang") spustEU(); else if (h === "babel") spustBabel(); else otevriBranu();
  });
})();
/* ---------- tři drobná tajemství (28. 9. 2026, nápady uživatele) ----------
   Tři klepnutí na oceán: karta „Mluví kytovci?“ (kody vorvaňů, zpěv keporkaků, jména delfínů, nářečí kosatek, proč to zatím není jazyk).
   Sedm rychlých kliknutí na logo: glóbus se převrátí, tečky jazyků spadnou na zem, pak se vše vrátí (bez nápisu).
   „babel“ napsané kdekoli (nebo do hledání, odkaz #babel): texty na obrazovce se rozsypou do cizích písem a otevře se
   karta o Babylónské věži. Texty karet jsou v T.tajemstvi a jsou ověřené jako ostatní údaje atlasu. */
KRAJINY["z-velryby"] = "ocean"; KRAJINY["z-babel"] = "mezopotamie";
function pocetRodin(){                          /* rodiny a izolované jazyky mezi tečkami atlasu (pro kartu Babylónu) */
  const nerod = new Set(["Sign Language", "Unclassifiable", "Bookkeeping", "Unattested"]), r = new Set();
  let izol = 0;
  for (let k = 0; k < POCET_B; k++) { const f = B[k][3]; if (f === IZOLAT_R) izol++; else if (!BEZ_RODU.has(f) && !nerod.has(REJSTRIK.r.en[f])) r.add(f); }
  return {r: r.size, i: izol};
}
/* ---------- Písma světa (30. 9. 2026, nápad uživatele: „písma na mapě, kde se jakým písmem píše, jako už máme jazyky“) ----------
   Když je zapnutá mapa Písmo, kreslí se pod popisky měkké oblasti živých písem. Oblast je sjednocení kruhů kolem teček jazyků,
   které se tím písmem píší podle Unicode CLDR (doložené r[13], jinak odhad r[15]); barva je skupina písma jako v legendě.
   Popisky jsou ukázky znaků psané písmem samým; klepnutí na popisek otevře kartu písma. Data jsou v data/pisma.json. */
const PISMA_SVETA = doplnJazyky(/*__PISMA__*/null || []);
/* rozsah údajů karet (audit 12. 12. 2026): u kterých karet se vitalita týká jen části variet, které karty shrnují skupinu,
   ale rejstříkové údaje berou od jedné variety, a původní komentáře Glottologu k hodnocení vitality */
const ROZSAH = /*__ROZSAH__*/null || {vitalitaCast: [], souhrnne: [], komentare: {}};
function rozsahKarty(id, i){
  return {cast: ROZSAH.vitalitaCast.indexOf(id) >= 0, souhrn: i >= 0 && ROZSAH.souhrnne.indexOf(id) >= 0,
          komentar: i >= 0 ? ROZSAH.komentare[REJSTRIK.g[i]] || "" : ""};
}
/* dovětek ke stupni vitality všude, kde se stupeň vypisuje mimo kartu (srovnání, stránka Vitalita, odpovědi AI) */
function dovetekRozsahu(id, i){
  const rz = rozsahKarty(id, i);
  return rz.souhrn ? zavorka(T.vitVarietaStitek) : "";   // část variet: stupeň je už opravený na jazyk jako celek (build), dovětek netřeba
}
function jmenoZaznamu(i){ const a = jmenoBodu(i), b = B[i][0]; return a !== b ? a + zavorka(b) : b; }
const KOD_PISMA = {};
PISMA_SVETA.forEach(function(p, k){ p.kody.forEach(function(c){ KOD_PISMA[c] = k; }); });
let pismaTecek = null, pismaStitky = [], fontyPisem = false;
function skupinaKodu(c){ for (let g = 0; g < SKUPINY_PISEM.length; g++) if (SKUPINY_PISEM[g].indexOf(c) >= 0) return g; return SKUPINY_PISEM.length; }
function barvaSkupinyPisma(g){ return g < SKUPINY_PISEM.length ? barvy["typ-" + (g + 1)] : barvy["typ-jine"]; }
function pripravPismaTecek(){
  if (pismaTecek) return pismaTecek;
  const seznam = [], vek = new Array(POCET_B), pocty = PISMA_SVETA.map(function(){ return {dolozene: 0, odhad: 0}; });
  for (let g = 0; g <= SKUPINY_PISEM.length; g++) seznam.push([]);
  for (let i = 0; i < POCET_B; i++) {
    if (ZNAKOVY[i] || BEZ_POLOHY[i]) continue;
    const r = radek(i), dol = (r[13] || "").split(" ").filter(Boolean), kody = dol.length ? dol : (r[15] ? [r[15]] : []);
    if (!kody.length) continue;
    vek[i] = vektor(B[i][1], B[i][2]); vek[i].push(1);
    const videno = {};
    kody.forEach(function(c){
      const g = skupinaKodu(c); if (!videno["g" + g]) { videno["g" + g] = 1; seznam[g].push(i); }
      const k = KOD_PISMA[c]; if (k != null && !videno[k]) { videno[k] = 1; pocty[k][dol.length ? "dolozene" : "odhad"]++; }
    });
  }
  PISMA_SVETA.forEach(function(p){ p._vek = p.stitky.map(function(s){ const v = vektor(s[0], s[1]); v.push(1); return v; }); });
  return (pismaTecek = {seznam: seznam, vek: vek, pocty: pocty});
}
function pismoFont(p, px){ return px + "px " + (p.font ? '"' + p.font + '", ' : "") + '"Noto Sans", system-ui, sans-serif'; }
/* písma, která systém nemusí mít (N'Ko, vai, ji…): Google Fonts jen se znaky ukázky, každé zvlášť (chybná rodina by shodila celý odkaz) */
function nactiFontyPisem(){
  if (fontyPisem) return; fontyPisem = true;
  PISMA_SVETA.filter(function(p){ return p.font; }).forEach(function(p){
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + p.font.replace(/ /g, "+") + "&text=" + encodeURIComponent(p.ukazka.replace(/\s/g, "")) + "&display=swap";
    l.onload = function(){ if (document.fonts && document.fonts.load) document.fonts.load(pismoFont(p, 20), p.ukazka).then(function(){ potrebaKresli = true; ozivit(); }, function(){}); };
    document.head.appendChild(l);
  });
}
function kresliPismaSveta(c, promitni){
  const P = pripravPismaTecek(), m = putMale(c), q = [0, 0], rPx = Math.max(3, polomer * 1.5 * Math.PI / 180);
  nactiFontyPisem();
  m.x.clearRect(0, 0, m.c.width, m.c.height); m.x.save(); m.x.scale(1 / 6, 1 / 6);
  P.seznam.forEach(function(ind, g){
    if (typIzolace >= 0 && typIzolace !== g) return;
    m.x.beginPath();
    for (let n = 0; n < ind.length; n++) { const v = P.vek[ind[n]]; if (!promitni(v, q)) continue; m.x.moveTo(q[0] + rPx, q[1]); m.x.arc(q[0], q[1], rPx, 0, 6.2832); }
    m.x.fillStyle = barvaSkupinyPisma(g); m.x.fill();
  });
  m.x.restore();
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.globalAlpha = denni ? .42 : .44;
  c.drawImage(m.c, 0, 0, m.c.width * 6, m.c.height * 6); c.restore();
  /* popisky: ukázka znaků písmem samým a pod ní český (anglický) název; důležitější písma dřív, co by se překrylo, vynechat */
  pismaStitky = [];
  const obsazeno = [], velke = zoom > 1.6 ? 21 : 17, male = 10.5;
  c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  PISMA_SVETA.forEach(function(p, k){
    const g = skupinaKodu(p.kod); if (typIzolace >= 0 && typIzolace !== g) return;
    p._vek.forEach(function(v){
      if (!promitni(v, q)) return;
      const x = q[0], y = q[1], nazev = p[T.lang].nazev;
      c.font = pismoFont(p, velke); const w1 = p.smer === "ttb" ? velke * 1.2 : c.measureText(p.ukazka).width;
      const h1 = p.smer === "ttb" ? c.measureText(p.ukazka).width : velke * 1.25;
      c.font = "600 " + male + "px Outfit, system-ui, sans-serif"; const w2 = c.measureText(nazev).width;
      const w = Math.max(w1, w2) + 8, h = h1 + male + 8, box = [x - w / 2, y - h1 / 2 - 4, w, h];
      if (obsazeno.some(function(o){ return box[0] < o[0] + o[2] && o[0] < box[0] + box[2] && box[1] < o[1] + o[3] && o[1] < box[1] + box[3]; })) return;
      obsazeno.push(box); pismaStitky.push({k: k, box: box});
      c.save(); c.translate(x, y); if (p.smer === "ttb") c.rotate(Math.PI / 2);
      c.font = pismoFont(p, velke); c.lineWidth = 4; c.strokeStyle = barvy["popisek-lem"]; c.strokeText(p.ukazka, 0, 0);
      c.fillStyle = barvaSkupinyPisma(g); c.fillText(p.ukazka, 0, 0); c.restore();
      c.font = "600 " + male + "px Outfit, system-ui, sans-serif"; c.lineWidth = 3; c.strokeStyle = barvy["popisek-lem"];
      const yn = y + h1 / 2 + male / 2 + 2; c.strokeText(nazev, x, yn); c.fillStyle = barvy.popisek; c.fillText(nazev, x, yn);
    });
  });
  c.restore();
}
function stitekPismaNa(mx, my){
  for (let n = pismaStitky.length - 1; n >= 0; n--) { const b = pismaStitky[n].box; if (mx >= b[0] && mx <= b[0] + b[2] && my >= b[1] && my <= b[1] + b[3]) return pismaStitky[n].k; }
  return -1;
}
/* písmo pod kurzorem na mapě písem: nejbližší tečka s údajem o písmu v dosahu barevné oblasti (u zvýrazněné skupiny jen z ní);
   vrátí jedno z písem Písem světa, jinak null (klepnutí pak vybere jazyk jako obvykle) */
function pismoNaMiste(mx, my){
  const P = pripravPismaTecek(), lim = Math.max(12, polomer * 1.5 * Math.PI / 180), mnoz = typIzolace >= 0 ? P.seznam[typIzolace] : null;
  let nej = -1, nejd = lim * lim;
  const zkus = function(i){ if (!bVid[i] || !P.vek[i]) return; const dx = bPx[i] - mx, dy = bPy[i] - my, d = dx * dx + dy * dy; if (d < nejd) { nejd = d; nej = i; } };
  if (mnoz) mnoz.forEach(zkus); else for (let i = 0; i < POCET_B; i++) zkus(i);
  if (nej < 0) return null;
  const r = radek(nej), dol = (r[13] || "").split(" ").filter(Boolean), kody = dol.length ? dol : (r[15] ? [r[15]] : []);
  const c = kody.find(function(c){ return KOD_PISMA[c] != null && (typIzolace < 0 || skupinaKodu(c) === typIzolace); });
  return c ? {k: KOD_PISMA[c], i: nej} : null;
}
function ukazPismo(k, bodMista){
  const p = PISMA_SVETA[k]; if (!p) return;
  const U = T.pismaSveta, P = pripravPismaTecek();
  if (brana) zavriBranu(true);
  if (eu) ukonciEU(true);
  if (cesta) ukonciCestu(true);
  if (putovani) ukonciPutovani(true);
  vybrany = null; srovnani = null; zrusCekani(); vymysleny = null; zhasniZemi(); okno.hidden = true;
  const klic = "p:" + p.kod, novy = karta.dataset.jazyk !== klic;
  if (novy) zalozkaVybrana = 0;
  karta.dataset.jazyk = klic;
  const barva = barvaSkupinyPisma(skupinaKodu(p.kod));
  otevriKartu(barva, "#FFFFFF", novy);
  zvlastni = "pismo:" + p.kod;
  $("k-porovnat").hidden = true; $("k-cesta").hidden = true; $("k-plne").hidden = false; $("k-odznak").hidden = true;
  $("k-kod").textContent = "✦ " + U.stitek; $("k-kod").classList.remove("sour");
  $("k-nazev").textContent = p[T.lang].nazev; $("k-domaci").textContent = "";
  const pz = $("k-pozdrav"); pz.textContent = p.ukazka; pz.style.fontSize = ""; pz.removeAttribute("lang");
  pz.style.fontFamily = p.font ? '"' + p.font + '", "Noto Sans", system-ui, sans-serif' : "";
  pz.dir = p.smer === "rtl" ? "rtl" : "ltr";
  $("k-prepis").textContent = U.typy[p.typ];
  tlPrehraj.hidden = true;
  malbaNaKarte(null);
  const pocet = P.pocty[k];
  stitek(U.typ, U.typy[p.typ]);
  stitek(U.smer, U.smery[p.smer]);
  stitek(U.jazyku, cislo(pocet.dolozene + pocet.odhad), null, pocet.odhad ? U.zToho.replace("{n}", cislo(pocet.odhad)) : null);
  /* jazyky atlasu psané tímto písmem a státy, kde je některý z nich úřední (stupeň 1 podle CLDR) */
  const jazyky = [], staty = {};
  Object.keys(PODLE_ID).forEach(function(id){
    const i = BOD_ATLASU[id] != null ? BOD_ATLASU[id] : -1, u = cldrUdaje(i, id);
    if (u.pisma.some(function(c){ return p.kody.indexOf(c) >= 0; })) jazyky.push(id);
  });
  for (let i = 0; i < POCET_B; i++) {
    const r = radek(i), dol = (r[13] || "").split(" ");
    if (!dol.some(function(c){ return p.kody.indexOf(c) >= 0; })) continue;
    (r[14] || "").split(" ").forEach(function(s){ if (s.length === 3 && s[2] === "1") staty[s.slice(0, 2)] = 1; });
  }
  const razeni = new Intl.Collator(T.lang);
  const o1 = oddil(U.oPismu); o1.appendChild(prvek("p", null, p[T.lang].text));
  const tr = prvek("button", "tl-rodokmen", U.rodokmen); tr.type = "button";
  tr.addEventListener("click", function(){ otevriCivilizaci("rodokmen-pisem"); }); o1.appendChild(tr);
  const put = PUTOVANI.find(function(x){ return x.pisma && x.pisma.indexOf(p.kod) >= 0; });
  if (put) { const b = prvek("button", "tl-rodokmen tl-putovani", put.nazev[T.lang]); b.type = "button"; b.addEventListener("click", function(){ spustPutovani(put.id); }); o1.appendChild(b); }
  if (bodMista >= 0) {                       // klepnutí do mapy: jazyk, na který se klepnulo, jde otevřít jedním klepnutím
    const b = prvek("button", "tl-rodokmen", U.naMiste.replace("{j}", jmenoBodu(bodMista))); b.type = "button";
    b.addEventListener("click", function(){ vyberBod(bodMista); }); o1.appendChild(b);
  }
  const o2 = oddil(U.jazykyAtlasu);
  if (jazyky.length) {
    const ul = prvek("ul", "pismo-jazyky");
    jazyky.sort(function(a, b){ return razeni.compare(PODLE_ID[a].n, PODLE_ID[b].n); }).forEach(function(id){
      const li = prvek("li"), b = prvek("button", null, PODLE_ID[id].n); b.type = "button";
      b.addEventListener("click", function(){ vyber(id); }); li.appendChild(b); ul.appendChild(li);
    });
    o2.appendChild(ul);
  } else o2.appendChild(prvek("p", "pozn", U.zadnyAtlas));
  o2.appendChild(prvek("p", "pozn", U.jazykyPozn));
  const o3 = oddil(U.uredni), sk = Object.keys(staty).map(function(s){ return PD.staty[T.lang][s] || s; }).sort(razeni.compare);
  if (sk.length) { const ul = prvek("ul"); sk.forEach(function(s){ ul.appendChild(prvek("li", null, s)); }); o3.appendChild(ul); }
  else o3.appendChild(prvek("p", "pozn", U.zadnyStat));
  o3.appendChild(prvek("p", "pozn", U.zdroj));
  zalozky([{nazev: U.oPismu, uzly: [o1]}, {nazev: U.jazyky, uzly: [o2]}, {nazev: U.uredniKratce, uzly: [o3]}]);
  velikostKarty(""); zapisOdkaz(); oznacTlacitka(null);
  if (globusOk) { obnovPriznaky(); spoctiPosun(); ozivit(); }
}
function ukazZvlastni(k){
  if (/^pismo:/.test(k)) { const n = KOD_PISMA[k.slice(6)]; if (n != null) ukazPismo(n); return; }
  const d = T.tajemstvi[k]; if (!d) return;
  if (brana) zavriBranu(true);
  if (eu) ukonciEU(true);
  if (cesta) ukonciCestu(true);
  if (putovani) ukonciPutovani(true);
  vybrany = null; srovnani = null; zrusCekani(); vymysleny = null; zhasniZemi(); okno.hidden = true;
  const klic = "z:" + k, novy = karta.dataset.jazyk !== klic;
  if (novy) zalozkaVybrana = 0;
  karta.dataset.jazyk = klic;
  otevriKartu(k === "velryby" ? "#1C4E7E" : "#8A5A2E", "#FFFFFF", novy);
  zvlastni = k;
  $("k-porovnat").hidden = true; $("k-cesta").hidden = true; $("k-plne").hidden = false; $("k-odznak").hidden = true;
  $("k-kod").textContent = "✦ " + d.stitek; $("k-kod").classList.remove("sour");
  $("k-nazev").textContent = d.nazev; $("k-domaci").textContent = "";
  const pz = $("k-pozdrav"); pz.textContent = d.pozdrav; pz.style.fontSize = "";
  if (k === "babel") pz.setAttribute("lang", "he"); else pz.removeAttribute("lang");
  $("k-prepis").textContent = d.prepis;
  tlPrehraj.hidden = true;
  malbaNaKarte("z-" + k);
  d.stitky.forEach(function(x){ stitek(x[0], x[1]); });
  const c = pocetRodin(), dosad = function(p){ return p.replace("{n}", cislo(POCET_B)).replace("{r}", cislo(c.r)).replace("{i}", cislo(c.i)); };
  zalozky(d.zalozky.map(function(z, n){
    const uzly = [];
    if (n === 0 && d.prehraj) {                 // rytmus kody „1+1+3“ ze cvaknutí vytvořených v prohlížeči
      const b = prvek("button", "tl-rodokmen tl-koda", d.prehraj); b.type = "button";
      b.addEventListener("click", prehrajKodu);
      const s = prvek("section"); s.appendChild(b); s.appendChild(prvek("p", "pozn", d.prehrajPozn)); uzly.push(s);
    }
    (z.oddily || []).forEach(function(o){ const s = oddil(o.h); o.p.forEach(function(p){ s.appendChild(prvek("p", null, dosad(p))); }); uzly.push(s); });
    if (z.zdroje) { const s = oddil(z.nazev), ul = prvek("ul", "tajemstvi-zdroje"); z.zdroje.forEach(function(x){ ul.appendChild(prvek("li", null, x)); }); s.appendChild(ul); uzly.push(s); }
    return {nazev: z.nazev, uzly: uzly};
  }));
  velikostKarty(""); zapisOdkaz(); oznacTlacitka(null);
  if (globusOk) { obnovPriznaky(); spoctiPosun(); ozivit(); }
}
function prehrajKodu(){
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const a = new AC(), n = Math.round(a.sampleRate * .03), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n / 7));
  [0, .34, .68, .82, .96].forEach(function(t){     // 1 + 1 + 3: dvě cvaknutí s odstupem, tři rychle za sebou
    const z = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    z.buffer = buf; f.type = "bandpass"; f.frequency.value = 2200; f.Q.value = 1.1; g.gain.value = .9;
    z.connect(f); f.connect(g); g.connect(a.destination); z.start(a.currentTime + .05 + t);
  });
  setTimeout(function(){ try { a.close(); } catch (e) {} }, 2000);
}
const oceanKliky = [];
function klikNaOcean(x, y){
  const ted = performance.now();
  while (oceanKliky.length && ted - oceanKliky[0].t > 1200) oceanKliky.shift();
  oceanKliky.push({t: ted, x: x, y: y});
  if (oceanKliky.length >= 3 && oceanKliky.every(function(k){ return Math.hypot(k.x - x, k.y - y) < 40; })) { oceanKliky.length = 0; ukazZvlastni("velryby"); }
}
/* zmatení jazyků: slova na obrazovce se postupně promění v cizí písma (každé slovo jiné) a zase vrátí */
function spustBabel(){ zmatJazyky(function(){ ukazZvlastni("babel"); }); }
let zmateni = false;
function zmatJazyky(hotovo){
  if (zmateni) return;
  if (bezPohybu.matches) { hotovo(); return; }
  zmateni = true;
  const PISMA = [[0x0430, 32], [0x03B1, 25], [0x05D0, 27], [0x10D0, 33], [0x0561, 38], [0x0915, 37], [0x0628, 20], [0x0E01, 46], [0x30A2, 60], [0xAC00, 2000]];
  const vw = innerWidth, vh = innerHeight, uzly = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode: function(u){
    if (!u.data.trim()) return NodeFilter.FILTER_REJECT;
    const p = u.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
    const r = p.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT; }});
  while (w.nextNode() && uzly.length < 800) uzly.push(w.currentNode);
  const polozky = uzly.map(function(u){
    const slova = u.data.split(/(\s+)/).map(function(sl){
      if (!sl.trim()) return {o: sl};
      const pis = PISMA[Math.floor(Math.random() * PISMA.length)];
      const z = Array.from(sl).map(function(ch){ return /[\p{L}\p{N}]/u.test(ch) ? String.fromCodePoint(pis[0] + Math.floor(Math.random() * pis[1])) : ch; }).join("");
      return {o: sl, z: z, od: Math.random() * 900, do_: 2300 + Math.random() * 900};
    });
    return {u: u, puvodni: u.data, slova: slova, naposled: u.data};
  });
  const zacatek = performance.now();
  (function krok(){
    const t = performance.now() - zacatek;
    polozky.forEach(function(p){
      if (p.u.data !== p.naposled) return;       // text mezitím přepsala aplikace: nesahat
      const nove = t > 3400 ? p.puvodni : p.slova.map(function(sl){ return sl.z && t > sl.od && t < sl.do_ ? sl.z : sl.o; }).join("");
      if (nove !== p.u.data) { p.u.data = nove; p.naposled = nove; }
    });
    if (t <= 3400) setTimeout(krok, 60); else { zmateni = false; hotovo(); }
  })();
}
/* sedm kliknutí na logo: glóbus se převrátí vzhůru nohama, tečky jazyků spadnou na zem, nahoře vtip; pak se vše vrátí */
let prevraceno = false, bezPlochy = false;
function prevrat(){
  if (prevraceno || !globusOk || !ctx || brana || (strom && strom.zapnuto)) return;
  prevraceno = true;
  if (bezPohybu.matches) { prevraceno = false; return; }   // bez pohybu se nic nepřevrací (nápis uživatel zrušil 29. 9. 2026)
  const cx = sirka / 2 + posun, cy = stredY, R = polomer, vrstvy = [podklad, platnoGl, platnoPopisky];
  bezPlochy = true; koule.klic = ""; koule.kandidat = ""; potrebaKresli = true; ozivit();   // plocha se stínem by se otočila nad kouli
  platno.style.pointerEvents = "none"; scena.classList.add("prevraceni");
  vrstvy.forEach(function(el){ el.style.transformOrigin = cx + "px " + cy + "px"; });
  requestAnimationFrame(function(){ vrstvy.forEach(function(el){ el.style.transform = "rotate(180deg)"; }); });
  setTimeout(function(){
    /* kopie viditelných teček v převrácené poloze; skutečné tečky se na chvíli schovají */
    const c = document.createElement("canvas"), dp = Math.min(2, window.devicePixelRatio || 1);
    c.className = "padani"; c.width = Math.round(sirka * dp); c.height = Math.round(vyska * dp);
    c.style.cssText = "left:" + platno.offsetLeft + "px;top:" + platno.offsetTop + "px;width:" + sirka + "px;height:" + vyska + "px";
    scena.appendChild(c);
    const x = c.getContext("2d"); x.setTransform(dp, 0, 0, dp, 0, 0);
    const zem = cy + R * 1.1, rr = Math.max(1.6, velikosti().jaz * .45), cast = [];
    for (let i = 0; i < POCET_B; i++) {
      if (!bVid[i]) continue;
      const x0 = 2 * cx - bPx[i], y0 = 2 * cy - bPy[i];
      if (x0 < -10 || x0 > sirka + 10 || y0 < -10 || y0 > vyska + 10) continue;
      cast.push({x0: x0, y0: y0, x: x0, y: y0, vx: (Math.random() - .5) * 60, vy: 0, zpozd: Math.random() * 700 + (cy + R - y0) * .5, cil: zem - Math.random() * 26 * Math.max(0, 1 - Math.pow((x0 - cx) / R, 2)) - 2, lezi: false});   // kopeček, uprostřed vyšší
    }
    platnoGl.style.opacity = "0"; platnoPopisky.style.opacity = "0"; platno.style.opacity = "0";   // i ukazatel a oblouky
    const barva = barvy["tecka-jazyk"], lem = barvy["tecka-lem"], zac = performance.now();
    let zpet = 0;
    (function snimek(ted){
      const t = ted - zac;
      x.clearRect(0, 0, sirka, vyska);
      /* stín na zemi, aby tečky dopadly na něco */
      const g = x.createRadialGradient(cx, zem + 4, 0, cx, zem + 4, R * .95);
      g.addColorStop(0, "rgba(0,0,0,.16)"); g.addColorStop(1, "rgba(0,0,0,0)");
      x.save(); x.translate(0, zem + 4); x.scale(1, .12); x.translate(0, -(zem + 4)); x.fillStyle = g; x.beginPath(); x.arc(cx, zem + 4, R * .95, 0, 6.2832); x.fill(); x.restore();
      if (t > 4300 && !zpet) { zpet = ted; cast.forEach(function(p){ p.sx = p.x; p.sy = p.y; }); }
      x.fillStyle = barva; x.strokeStyle = lem; x.lineWidth = 1;
      let hotovo = !!zpet;
      cast.forEach(function(p){
        if (zpet) {
          const q = Math.min(1, Math.max(0, (ted - zpet - p.zpozd * .4) / 900)), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
          p.x = p.sx + (p.x0 - p.sx) * e; p.y = p.sy + (p.y0 - p.sy) * e; if (q < 1) hotovo = false;
        } else if (t > p.zpozd && !p.lezi) {
          p.vy += 1900 * .016; p.y += p.vy * .016; p.x += p.vx * .016;
          if (p.y >= p.cil) { p.y = p.cil; if (p.vy > 250) { p.vy = -p.vy * .25; p.vx *= .5; } else { p.lezi = true; p.vy = 0; } }
        }
        x.beginPath(); x.arc(p.x, p.y, rr, 0, 6.2832); x.fill(); x.stroke();
      });
      if (!hotovo) { requestAnimationFrame(snimek); return; }
      c.remove(); platnoGl.style.opacity = ""; platnoPopisky.style.opacity = ""; platno.style.opacity = "";
      vrstvy.forEach(function(el){ el.style.transform = ""; });
      setTimeout(function(){
        vrstvy.forEach(function(el){ el.style.transformOrigin = ""; });
        bezPlochy = false; koule.klic = ""; koule.kandidat = ""; potrebaKresli = true; ozivit();
        platno.style.pointerEvents = ""; scena.classList.remove("prevraceni"); prevraceno = false;
      }, 950);
    })(zac);
  }, 950);
}
/* ---------- srovnání dvou jazyků ----------
   Jazyk = {kod, j (jazyk z atlasu nebo null), i (tečka, nebo -1), lon, lat, rod (rodina Glottologu), sk (barevná skupina)}.
   Příbuznost je ze stromu Glottologu (nejbližší společný předek), stavba z WALS, hlásky z PHOIBLE. Nic se nedomýšlí:
   když údaj u jednoho z jazyků chybí, vlastnost se nesrovnává. */
const IZOLAT_R = REJSTRIK.r.en.findIndex(function(r){ return /^isolate/.test(r); });
function jazykAtlasu(id){
  const j = PODLE_ID[id], i = BOD_ATLASU[id] >= 0 ? BOD_ATLASU[id] : -1;
  return {kod: id, j: j, i: i, lon: i >= 0 ? B[i][1] : j.stred[0], lat: i >= 0 ? B[i][2] : j.stred[1], rod: i >= 0 ? B[i][3] : RODINA_ATLASU[id], sk: j.sk};
}
function jazykBodu(i){
  if (B[i][5] && PODLE_ID[B[i][5]]) return jazykAtlasu(B[i][5]);
  return {kod: REJSTRIK.g[i] || "", j: null, i: i, lon: B[i][1], lat: B[i][2], rod: B[i][3], sk: null};
}
function jazykZVyberu(){ return !vybrany ? null : vybrany.typ === "atlas" ? jazykAtlasu(vybrany.id) : jazykBodu(vybrany.i); }
/* barva druhého jazyka: když je ze stejné barevné skupiny jako první, dostane fialovou, ať jdou rozlišit */
function barvaDruheho(){ const a = srovnani.a, b = srovnani.b; return b.sk && b.sk !== a.sk ? barvaL(b) : "var(--fialova)"; }
function barvaRole(L){ return srovnani && L === srovnani.b ? barvaDruheho() : barvaL(L); }
function jmenoL(L){ return L.j ? L.j.n : jmenoBodu(L.i); }
function barvaL(L){ return L.sk ? "var(--r-" + L.sk + ")" : "var(--cyan)"; }
function textL(L){ return L.sk ? "var(--t-" + L.sk + ")" : "var(--na-cyan)"; }
function nazevVetve(u, rod){
  if (PD.nad[u] < 0) return velke(REJSTRIK.rr[rod] || PD.uzly[u]);
  const n = PD.uzly[u];
  return prekladVetve(n) ? velke(prekladVetve(n)) : n;
}
/* příbuznost: nejbližší společný předek ve stromu Glottologu */
function vztah(a, b){
  if (a.rod == null || b.rod == null || a.rod < 0 || b.rod < 0) return {typ: "nevime"};
  if (a.rod === IZOLAT_R || b.rod === IZOLAT_R) return {typ: "izolat"};
  if (BEZ_RODU.has(a.rod) || BEZ_RODU.has(b.rod)) return {typ: "bezrodu"};
  if (a.rod !== b.rod) return {typ: "ne"};
  if (a.i < 0 || b.i < 0 || !(radek(a.i)[2] >= 0) || !(radek(b.i)[2] >= 0)) return {typ: "rodina"};
  const retezA = [];
  for (let u = radek(a.i)[2]; u >= 0; u = PD.nad[u]) retezA.push(u);
  const retezB = [];
  let spolecny = -1;
  for (let u = radek(b.i)[2]; u >= 0; u = PD.nad[u]) { if (retezA.indexOf(u) >= 0) { spolecny = u; break; } retezB.push(u); }
  if (spolecny < 0) return {typ: "rodina"};
  return {typ: "predek", u: spolecny, koren: PD.nad[spolecny] < 0,
          cestaA: retezA.slice(0, retezA.indexOf(spolecny)).reverse(), cestaB: retezB.reverse()};
}
function zacniSrovnani(){
  const a = jazykZVyberu(); if (!a) return;
  if (srovnani) ukonciSrovnani(true);
  cekaNaDruhy = a;
  $("sv-text").textContent = t("porovnatVyzva", {a: jmenoL(a)});
  $("srovnani-vyzva").hidden = false;
  uklidKartu();
  if (window.upravKartuVpravo) window.upravKartuVpravo();
}
function zrusCekani(){ const cekalo = !!cekaNaDruhy; cekaNaDruhy = null; $("srovnani-vyzva").hidden = true; if (cekalo && window.upravKartuVpravo) window.upravKartuVpravo(); }
$("sv-zrusit").addEventListener("click", zrusCekani);
$("k-porovnat").addEventListener("click", zacniSrovnani);
function dokonciSrovnani(b){
  const a = cekaNaDruhy;
  if (!a) return;
  if ((a.i >= 0 && a.i === b.i) || (a.j && a.j === b.j)) return;       // stejný jazyk: čeká se dál
  zrusCekani();
  srovnani = {a: a, b: b};
  zapisOdkaz();
  ukazSrovnani();
  velikostKarty("");
  if (globusOk && ctx) {
    obnovPriznaky(); spoctiPosun();
    const bezA = a.i >= 0 && BEZ_POLOHY[a.i], bezB = b.i >= 0 && BEZ_POLOHY[b.i];   // jazyk bez polohy: jen k tomu druhému
    const va = vektor(bezA ? b.lon : a.lon, bezA ? b.lat : a.lat), vb = vektor(bezB ? a.lon : b.lon, bezB ? a.lat : b.lat);
    const s2 = [va[0] + vb[0], va[1] + vb[1], va[2] + vb[2]], d = Math.hypot(s2[0], s2[1], s2[2]) || 1;
    const stred = [Math.atan2(s2[1], s2[0]) / R, Math.asin(s2[2] / d) / R];
    const uhel = Math.acos(Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
    odhaleniOd = bezPohybu.matches ? 0 : -1;
    letKe(stred, Math.max(1, Math.min(4.5, 1.5 / (uhel + 0.22))));
    ozivit();
  }
  if (strom) strom.poVyberu();
  if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
function ukonciSrovnani(tise){
  srovnani = null;
  if (tise) return;
  if (globusOk && ctx) { obnovPriznaky(); ozivit(); }
}
function zpetNaPrvni(){
  ukonciSrovnani();
  if (vybrany && vybrany.typ === "atlas") ukazKartu(PODLE_ID[vybrany.id]); else if (vybrany) ukazKartuBodu(vybrany.i);
  zapisOdkaz();
  if (strom) strom.poVyberu();
}
function radekSrovnani(L, text){
  const d = prvek("div", "sr-radek"), te = prvek("i", "sr-tecka");
  te.style.background = barvaRole(L);
  d.appendChild(te); d.appendChild(prvek("b", null, jmenoL(L) + ": ")); d.appendChild(document.createTextNode(text));
  return d;
}
function ukazSrovnani(){
  const a = srovnani.a, b = srovnani.b, klic = "srovnani:" + a.kod + "~" + b.kod;
  const novy = karta.dataset.jazyk !== klic;
  if (novy) zalozkaVybrana = 0;
  karta.dataset.jazyk = klic;
  otevriKartu(barvaL(a), textL(a), novy);
  kartaHero.classList.add("srovnani");
  $("k-porovnat").hidden = true;
  $("k-kod").textContent = "⇄ " + T.srovnani; $("k-kod").classList.remove("sour");
  const dv = prvek("div", "k-dvojice");
  [a, b].forEach(function(L, n){
    if (n) dv.appendChild(prvek("span", "k-mezi", "⇄"));
    const d = prvek("div", "k-strana");
    d.style.setProperty("--r-barva", barvaL(L)); d.style.setProperty("--r-text", textL(L));
    if (L.j) { const pz = prvek("span", "ks-pozdrav", L.j.pis); if (L.j.kod) pz.lang = L.j.kod; d.appendChild(pz); }
    d.appendChild(prvek("strong", "ks-nazev", jmenoL(L)));
    if (L.rod >= 0) d.appendChild(prvek("span", "ks-rodina", velke(REJSTRIK.rr[L.rod])));
    dv.appendChild(d);
  });
  kartaHero.appendChild(dv);

  const v = vztah(a, b);
  stitek(T.pribuzne, v.typ === "predek" || v.typ === "rodina" ? T.ano : v.typ === "nevime" ? "?" : T.ne);

  /* příbuznost */
  const rod = oddil(T.zalozkaPribuznost);
  if (v.typ === "ne" || v.typ === "izolat" || v.typ === "bezrodu") {
    rod.appendChild(prvek("p", "sr-verdikt", T.pribuzneNe));
    if (v.typ === "bezrodu") [a, b].forEach(function(L){ if (BEZ_RODU.has(L.rod)) rod.appendChild(prvek("p", null, t("bezRodu", {a: jmenoL(L), druh: REJSTRIK.rr[L.rod]}))); });
    else if (v.typ === "izolat") [a, b].forEach(function(L){ if (L.rod === IZOLAT_R) rod.appendChild(prvek("p", null, t("izolatText", {a: jmenoL(L)}))); });
    else rod.appendChild(prvek("p", null, T.pribuzneNeText));
    [a, b].forEach(function(L){ if (L.rod !== IZOLAT_R) rod.appendChild(radekSrovnani(L, velke(REJSTRIK.rr[L.rod]))); });
  } else if (v.typ === "rodina") {
    rod.appendChild(prvek("p", "sr-verdikt", T.pribuzneAno));
    rod.appendChild(prvek("p", null, t("pribuzneRodina", {r: REJSTRIK.rr[a.rod]})));
  } else if (v.typ === "predek") {
    rod.appendChild(prvek("p", "sr-verdikt", T.pribuzneAno));
    rod.appendChild(prvek("p", null, v.koren ? t("pribuzneKoren", {r: REJSTRIK.rr[a.rod]}) : t("pribuzneSpolecny", {v: prekladVetve(PD.uzly[v.u]) ? nazevVetve(v.u, a.rod).toLowerCase() : nazevVetve(v.u, a.rod)})));
    const mini = prvek("div", "strom-mini");
    mini.appendChild(prvek("div", "sm-predek", nazevVetve(v.u, a.rod)));
    [[a, v.cestaA], [b, v.cestaB]].forEach(function(x){
      const L = x[0], cesta = x[1].map(function(u){ return nazevVetve(u, L.rod); });
      const kratka = cesta.length > 4 ? [cesta[0], "…", cesta[cesta.length - 2], cesta[cesta.length - 1]] : cesta;
      const sl = prvek("div", "sm-vetev"); sl.style.setProperty("--r-barva", barvaRole(L));
      kratka.forEach(function(n){ sl.appendChild(prvek("span", null, "↓ " + n)); });
      sl.appendChild(prvek("b", null, "↓ " + jmenoL(L)));
      mini.appendChild(sl);
    });
    rod.appendChild(mini);
    if (strom.ma(a.i)) {
      const tl = prvek("button", "tl-rodokmen"); tl.type = "button";
      tl.innerHTML = '<svg aria-hidden="true"><use href="#i-strom"/></svg>';
      tl.appendChild(document.createTextNode(T.stromObe));
      tl.addEventListener("click", function(){ strom.otevriPro(a.i); strom.zaostriNaDvojici(a.i, b.i); });
      rod.appendChild(tl);
    }
  } else rod.appendChild(prvek("p", null, T.pribuzneNevime));

  /* stavba: jen vlastnosti, které mají zapsané oba jazyky */
  const stavba = [];
  const ra = a.i >= 0 ? radek(a.i) : [], rb = b.i >= 0 ? radek(b.i) : [];
  if (a.i >= 0 && b.i >= 0) {                /* typologie WALS: stejné hodnoty zvlášť, rozdílné vedle sebe */
    const stejne = prvek("ul", "vlastnosti"), jine = prvek("ul", "vlastnosti");
    TYP.vlastnosti.forEach(function(v){
      const x = typHodnota(v, a.i), y = typHodnota(v, b.i);
      if (!x || !y) return;
      const li = prvek("li"); li.appendChild(prvek("b", null, v.nazev[T.lang]));
      if (x === y) { li.appendChild(prvek("span", null, v.hodnoty[x][T.lang])); stejne.appendChild(li); }
      else { li.appendChild(radekSrovnani(a, v.hodnoty[x][T.lang])); li.appendChild(radekSrovnani(b, v.hodnoty[y][T.lang])); jine.appendChild(li); }
    });
    if (stejne.children.length) { const o = oddil(T.spolecne); o.appendChild(stejne); stavba.push(o); }
    if (jine.children.length) { const o = oddil(T.rozdily); o.appendChild(jine); stavba.push(o); }
    if (stejne.children.length || jine.children.length) stavba.push(prvek("p", "pozn", T.typologieKartaPozn));
  }
  if (Array.isArray(ra[6]) && Array.isArray(rb[6])) {
    const o = oddil(T.hlasky);
    [[a, ra[6]], [b, rb[6]]].forEach(function(x){
      const h = x[1];
      let txt = t("hlaskyHodnota", {c: h[0], cs: tvar(h[0], T.souhlaska), v: h[1], vs: tvar(h[1], T.samohlaska)});
      if (h[2] > 0) txt += t("hlaskyTony", {t: h[2], ts: tvar(h[2], T.ton)});
      o.appendChild(radekSrovnani(x[0], txt));
    });
    stavba.push(o);
  }
  if (!stavba.length) stavba.push(prvek("p", "pozn", T.bezUdaju));

  /* čísla */
  const cisla = [];
  const mluvci = function(L){
    if (L.j) return pocetMluvcich(L.j.mlu);
    const r = radek(L.i);
    return Array.isArray(r[10]) ? lidi(r[10][0]) : r[8] > 0 ? lidi(r[8]) : "?";
  };
  const oM = oddil(T.mluvcich); [a, b].forEach(function(L){ oM.appendChild(radekSrovnani(L, mluvci(L))); }); cisla.push(oM);
  const va = a.i >= 0 ? vitalitaBodu(a.i) : -1, vb = b.i >= 0 ? vitalitaBodu(b.i) : -1;
  if (va >= 0 || vb >= 0) {
    const oVi = oddil(T.vitalita);
    [[a, va], [b, vb]].forEach(function(x){ oVi.appendChild(radekSrovnani(x[0], x[1] >= 0 ? T.aes[x[1]][0] + dovetekRozsahu(x[0].j ? x[0].j.id : null, x[0].i) : "?")); });
    [a, b].forEach(function(L){
      const rz = rozsahKarty(L.j ? L.j.id : null, L.i);
      if (rz.cast) oVi.appendChild(prvek("p", "pozn k-rozsah", jmenoL(L) + ": " + T.vitCast));
      else if (rz.souhrn) oVi.appendChild(prvek("p", "pozn k-rozsah", jmenoL(L) + ": " + t("kartaVarieta", {x: jmenoZaznamu(L.i)})));
    });
    cisla.push(oVi);
  }
  const pismoL = function(L){ const k = cldrUdaje(L.i, L.j && L.j.id).pisma; return k.length ? nazvyPisem(k) : ""; };
  const pa = pismoL(a), pb = pismoL(b);
  if (pa || pb) { const oP = oddil(T.pismo); oP.appendChild(radekSrovnani(a, pa || "?")); oP.appendChild(radekSrovnani(b, pb || "?")); cisla.push(oP); }
  const statyA = (ra[3] || "").split(" ").filter(Boolean), statyB = (rb[3] || "").split(" ").filter(Boolean);
  const spolecneStaty = statyA.filter(function(k){ return statyB.indexOf(k) >= 0; });
  if (spolecneStaty.length) {
    const oS = oddil(T.spolecneStaty), ul = prvek("ul", "staty");
    spolecneStaty.slice(0, 12).forEach(function(k){ ul.appendChild(prvek("li", null, PD.staty[T.lang][k] || k)); });
    oS.appendChild(ul); cisla.push(oS);
  }
  zalozky([{nazev: T.zalozkaPribuznost, uzly: [rod]}, {nazev: T.zalozkaStavba, uzly: stavba}, {nazev: T.zalozkaCisla, uzly: cisla}]);

  const pata = prvek("div", "k-pata sr-pata");
  const zpet = prvek("button", "tl-rodokmen", t("zpetNa", {a: jmenoL(a)})); zpet.type = "button";
  zpet.addEventListener("click", zpetNaPrvni);
  const jiny = prvek("button", "tl-rodokmen", T.porovnatJiny); jiny.type = "button";
  jiny.addEventListener("click", function(){ zpetNaPrvni(); zacniSrovnani(); });
  pata.appendChild(zpet); pata.appendChild(jiny);
  kartaTelo.appendChild(pata);
}
/* ---------- Brána do jiných světů: vymyšlené jazyky z knih a filmů ----------
   Otevírá ji heslo „mellon“ (elfsky „přítel“, heslo Durinových dveří), odkaz #mellon nebo dlaždice z hledání.
   Glóbus se zmenší a zmizí, místo něj se ve hvězdách vznášejí vymyšlené světy s jazyky. Vymyšlený jazyk není
   „vybraný“ jako skutečný (vybrany zůstává null): nemá tečku, rodinu, vitalitu ani srovnání. */
let prechodBrany = false;
function svetVym(id){ return VYMYSLENE.svety.filter(function(s){ return s.id === id; })[0]; }
/* obrázky na koulích světů: vlastní kresby obecných motivů (čepele, elfský list, svítící rostliny, drak),
   žádné postavy, znaky ani loga z filmů – ty jsou chráněné autorským právem */
const OBRAZKY_SVETU = (function(){
const STIN = (id) => `<radialGradient id="st-${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`;
function koule(id, pozadi, obsah, defs){
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img">
<defs><clipPath id="kr-${id}"><circle cx="100" cy="100" r="96"/></clipPath>${STIN(id)}${defs||""}</defs>
<g clip-path="url(#kr-${id})">${pozadi}${obsah}<circle cx="100" cy="100" r="96" fill="url(#st-${id})"/></g>
<circle cx="100" cy="100" r="95.5" fill="none" stroke="#fff" stroke-opacity=".18"/></svg>`;
}
const hvezdy = (n, seed, barva) => { let s = seed, o = ""; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const x = s / 233280 * 200; s = (s * 9301 + 49297) % 233280; const y = s / 233280 * 110; o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + (i % 3) * 0.4).toFixed(1)}" fill="${barva}" opacity=".8"/>`; } return o; };

const QONOS = koule("qonos",
  `<rect width="200" height="200" fill="url(#qn-nebe)"/><ellipse cx="120" cy="70" rx="90" ry="45" fill="url(#qn-mlha)"/>${hvezdy(22, 7, "#ffd9cc")}
   <path d="M0 150 L22 118 L38 136 L58 96 L76 128 L96 104 L112 132 L134 92 L152 124 L170 106 L200 140 L200 200 L0 200Z" fill="#2a0906"/>
   <path d="M0 168 L30 146 L56 162 L84 140 L118 160 L150 142 L176 158 L200 150 L200 200 L0 200Z" fill="#170403"/>`,
  // dvě zkřížené zahnuté čepele – obecný válečnický motiv
  `<g transform="translate(100 104)" stroke="#1a0503" stroke-width="2" stroke-linejoin="round">
     <g transform="rotate(-35)"><path d="M-6 -58 C 14 -40 14 30 -6 52 C 4 30 4 -38 -6 -58Z" fill="url(#qn-kov)"/><rect x="-9" y="52" width="10" height="16" rx="3" fill="#5a1a10"/></g>
     <g transform="rotate(35) scale(-1 1)"><path d="M-6 -58 C 14 -40 14 30 -6 52 C 4 30 4 -38 -6 -58Z" fill="url(#qn-kov)"/><rect x="-9" y="52" width="10" height="16" rx="3" fill="#5a1a10"/></g>
   </g>`,
  `<linearGradient id="qn-nebe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0a07"/><stop offset=".6" stop-color="#8e2417"/><stop offset="1" stop-color="#d4502e"/></linearGradient>
   <radialGradient id="qn-mlha"><stop offset="0" stop-color="#ff9a6a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a6a" stop-opacity="0"/></radialGradient>
   <linearGradient id="qn-kov" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4e6dc"/><stop offset="1" stop-color="#9a8a84"/></linearGradient>`);

const STREDOZEM = koule("stredozem",
  `<rect width="200" height="200" fill="url(#sz-nebe)"/><circle cx="150" cy="58" r="15" fill="#fff6c8" opacity=".9"/>
   <path d="M0 122 L34 70 L50 92 L78 48 L104 94 L122 76 L148 112 L200 96 L200 200 L0 200Z" fill="#7d8fa8"/>
   <path d="M78 48 L88 64 L80 62 L72 66Z M34 70 L42 82 L36 80 L28 84Z" fill="#fff"/>
   <path d="M0 140 C 40 118 70 134 100 124 C 132 114 160 132 200 120 L200 200 L0 200Z" fill="#4f8a32"/>
   <path d="M0 162 C 50 146 90 170 130 154 C 160 142 180 154 200 150 L200 200 L0 200Z" fill="#2f6a22"/>
   <g transform="translate(128 96)"><rect x="-5" y="0" width="10" height="34" fill="#e9e2cf"/><path d="M-8 0 L0 -14 L8 0Z" fill="#6b4c8a"/><rect x="-1.5" y="10" width="3" height="5" fill="#34405a"/></g>`,
  // elfský list
  `<g transform="translate(62 118) rotate(-25)"><path d="M0 -34 C 22 -18 22 18 0 36 C -22 18 -22 -18 0 -34Z" fill="url(#sz-list)" stroke="#e9f7c0" stroke-width="1.5"/>
     <path d="M0 -30 L0 40 M0 -12 L10 -20 M0 -12 L-10 -20 M0 4 L12 -4 M0 4 L-12 -4 M0 20 L10 12 M0 20 L-10 12" stroke="#e9f7c0" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`,
  `<linearGradient id="sz-nebe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0e8"/><stop offset="1" stop-color="#e7f3c8"/></linearGradient>
   <linearGradient id="sz-list" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9e07a"/><stop offset="1" stop-color="#4f9a2f"/></linearGradient>`);

const PANDORA = koule("pandora",
  `<rect width="200" height="200" fill="url(#pd-nebe)"/>${hvezdy(18, 3, "#bff9ff")}
   <g fill="#0c3a4a"><path d="M40 60 C 60 50 88 52 92 62 C 86 74 70 86 58 84 C 50 80 44 70 40 60Z"/><path d="M120 40 C 140 34 164 38 168 46 C 162 58 146 64 136 62 C 128 58 122 50 120 40Z"/></g>
   <path d="M62 84 L60 100 M146 62 L148 80" stroke="#8ff5ff" stroke-width="1.5" opacity=".6"/>
   <path d="M0 150 C 40 136 70 150 110 140 C 150 130 176 146 200 138 L200 200 L0 200Z" fill="#06283a"/>`,
  // svítící rostliny a poletující semínka
  `<g stroke-linecap="round" fill="none">
     <path d="M70 200 C 66 170 78 150 70 128" stroke="#1fd0c8" stroke-width="4"/>
     <path d="M104 200 C 110 168 96 150 106 118" stroke="#1fd0c8" stroke-width="5"/>
     <path d="M140 200 C 136 176 148 162 142 142" stroke="#1fd0c8" stroke-width="4"/></g>
   <g fill="url(#pd-zar)"><circle cx="70" cy="126" r="11"/><circle cx="106" cy="114" r="14"/><circle cx="142" cy="140" r="10"/></g>
   <g fill="#e6ffe0"><circle cx="70" cy="126" r="3.5"/><circle cx="106" cy="114" r="4.5"/><circle cx="142" cy="140" r="3.2"/></g>
   <g fill="#d6fff2" opacity=".9"><circle cx="86" cy="94" r="1.8"/><circle cx="124" cy="88" r="1.5"/><circle cx="96" cy="76" r="1.2"/><circle cx="160" cy="112" r="1.6"/><circle cx="50" cy="108" r="1.4"/></g>`,
  `<linearGradient id="pd-nebe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#062a44"/><stop offset=".7" stop-color="#0d6d78"/><stop offset="1" stop-color="#23b3a8"/></linearGradient>
   <radialGradient id="pd-zar"><stop offset="0" stop-color="#b8fff0"/><stop offset=".5" stop-color="#3be0d0" stop-opacity=".8"/><stop offset="1" stop-color="#3be0d0" stop-opacity="0"/></radialGradient>`);

const ESSOS = koule("essos",
  `<rect width="200" height="200" fill="url(#es-nebe)"/><circle cx="58" cy="70" r="20" fill="#fff1c2" opacity=".95"/>
   <path d="M0 136 C 30 120 60 128 90 138 C 120 148 150 122 200 130 L200 200 L0 200Z" fill="#d99b52"/>
   <path d="M0 160 C 40 146 80 166 120 156 C 150 148 176 158 200 152 L200 200 L0 200Z" fill="#b8763a"/>
   <path d="M0 182 C 50 172 100 188 150 176 C 170 172 186 176 200 174 L200 200 L0 200Z" fill="#8f5526"/>`,
  // obecný drak
  `<g transform="translate(118 86) rotate(-8)" fill="#3a1a0c">
     <path d="M-40 6 C -24 0 -10 2 0 4 C 14 6 26 2 36 -6 L42 -4 L34 4 C 26 12 12 14 0 12 C -14 10 -28 12 -44 18 C -52 22 -60 20 -64 14 C -56 16 -48 12 -40 6Z"/>
     <path d="M-8 4 C -16 -18 -30 -32 -48 -38 C -40 -28 -40 -22 -44 -16 C -34 -18 -26 -12 -24 -4 C -18 -10 -10 -6 -8 4Z"/>
     <path d="M8 4 C 6 -20 16 -40 32 -50 C 28 -38 30 -30 36 -24 C 26 -24 22 -16 22 -6 C 16 -10 10 -4 8 4Z"/>
     <path d="M36 -6 L46 -12 L44 -4 L50 -2 L42 2Z"/></g>`,
  `<linearGradient id="es-nebe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2b25a"/><stop offset=".7" stop-color="#ffdca0"/><stop offset="1" stop-color="#ffe9c0"/></linearGradient>`);
  return {qonos: QONOS, stredozem: STREDOZEM, pandora: PANDORA, essos: ESSOS};
})();
function postavBranu(){
  const el = $("brana-svety"); el.textContent = "";
  const zeme = prvek("button", "svet zeme"); zeme.type = "button";
  zeme.appendChild(prvek("span", "koule"));
  zeme.appendChild(prvek("b", null, T.branaZeme));
  zeme.appendChild(prvek("small", null, t("branaZemePocet", {n: cislo(POCET_B)})));
  zeme.addEventListener("click", function(){ zavriBranu(); });
  el.appendChild(zeme);
  VYMYSLENE.svety.forEach(function(sv, k){
    const d = prvek("div", "svet"); d.dataset.svet = sv.id;
    d.style.setProperty("--k1", sv.barva[0]); d.style.setProperty("--k2", sv.barva[1]); d.style.setProperty("--k3", sv.barva[2]);
    d.style.setProperty("--i", k);
    const koule = prvek("span", "koule");
    if (OBRAZKY_SVETU[sv.id]) { koule.classList.add("obrazek"); koule.innerHTML = OBRAZKY_SVETU[sv.id]; koule.firstChild.setAttribute("aria-hidden", "true"); }
    d.appendChild(koule);
    d.appendChild(prvek("b", null, sv[T.lang].nazev));
    const jz = prvek("div", "svet-jazyky");
    VYMYSLENE.jazyky.filter(function(j){ return j.svet === sv.id; }).forEach(function(j){
      const b = prvek("button", null, j[T.lang].nazev); b.type = "button"; b.dataset.id = j.id;
      b.setAttribute("aria-pressed", vymysleny === j.id ? "true" : "false");
      b.addEventListener("click", function(){ ukazVymysleny(j.id); });
      jz.appendChild(b);
    });
    d.appendChild(jz); el.appendChild(d);
  });
}
function otevriBranu(){
  if (strom && strom.zapnuto) strom.prepni(false);
  if (eu) ukonciEU(true);
  zrusCekani();
  if (vybrany || srovnani) odznac();
  schovejUkazatel(true); okno.hidden = true; bublinaBod.hidden = true;
  if (brana) return;
  brana = true; prechodBrany = true;
  postavBranu();
  $("brana").hidden = false; scena.classList.add("rezim-brana");
  setTimeout(function(){ prechodBrany = false; }, 1000);         // glóbus dojede do dálky, pak se přestane kreslit
  zapisOdkaz();
  if (!desktop.matches && window.scrollY > 40) window.scrollTo({top: 0, behavior: bezPohybu.matches ? "auto" : "smooth"});
}
function zavriBranu(tise){
  if (!brana) return;
  brana = false; prechodBrany = false;
  $("brana").hidden = true; scena.classList.remove("rezim-brana");
  if (vymysleny) { vymysleny = null; karta.hidden = true; delete karta.dataset.jazyk; }
  if (globusOk && ctx) { potrebaKresli = true; teckyZmeneny = true; popiskyZmeneny = true; ozivit(); }
  if (!tise) zapisOdkaz();
}
$("brana-zpet").addEventListener("click", function(){ zavriBranu(); });
document.addEventListener("keydown", function(e){ if (e.key === "Escape" && brana && !vymysleny) zavriBranu(); });
function ukazVymysleny(id){
  const j = VYMYSLENE.jazyky.filter(function(x){ return x.id === id; })[0];
  if (!j) return;
  const tj = j[T.lang], sv = svetVym(j.svet), ts = sv[T.lang];
  vymysleny = id;
  const klic = "v:" + id, novy = karta.dataset.jazyk !== klic;
  if (novy) zalozkaVybrana = 0;
  karta.dataset.jazyk = klic;
  otevriKartu("#6B3FB8", "#FFFFFF", novy);
  kartaHero.classList.add("vymysleny");
  $("k-porovnat").hidden = true;
  $("k-cesta").hidden = true;                // rodokmen předchozího jazyka k vymyšlenému nepatří
  $("k-plne").hidden = false;
  $("k-kod").textContent = "✦ " + T.vymyslenyJazyk; $("k-kod").classList.remove("sour");
  $("k-nazev").textContent = tj.nazev;
  $("k-domaci").textContent = j.domaci ? t("domaciJmeno", {x: j.domaci}) : "";
  const od = $("k-odznak"); od.hidden = false; od.textContent = tj.dilo;
  const pz = $("k-pozdrav"); pz.textContent = j.pozdrav; pz.style.fontSize = j.pozdrav.length > 12 ? "1.85rem" : ""; pz.removeAttribute("lang");
  $("k-prepis").textContent = t("vyslovnost", {x: tj.vyslovnost});
  tlPrehraj.hidden = true;
  stitek(T.svet, ts.nazev);
  stitek(T.autorJazyka, j.autor);
  const fakt = prvek("section", "fakt-oddil"); fakt.appendChild(prvek("p", "fakt", tj.fakt));
  const vyznam = oddil(T.vyznamPozdravu); vyznam.appendChild(prvek("p", null, tj.vyznam));
  const svet = oddil(ts.nazev); svet.appendChild(prvek("p", null, ts.popis));
  zalozky([{nazev: T.zalozkaZajimavost, uzly: [fakt, vyznam, svet]}]);
  Array.prototype.forEach.call(document.querySelectorAll(".svet-jazyky button"), function(b){ b.setAttribute("aria-pressed", b.dataset.id === id ? "true" : "false"); });
  velikostKarty("");
  zapisOdkaz();
}
function tlacitkoRodokmenu(i){
  if (!strom.ma(i)) return null;
  const b = prvek("button", "tl-rodokmen");
  b.type = "button";
  b.innerHTML = '<svg aria-hidden="true"><use href="#i-strom"/></svg>';
  b.appendChild(document.createTextNode(T.stromUkazat));
  b.addEventListener("click", function(){ strom.otevriPro(i); });
  return b;
}

/* =====================================================================================================
   VYLEPŠENÍ OVLÁDÁNÍ (14. 11. 2026, náhled „bestdesignsonx“ – uživatel: „udělej všechno“)
   ===================================================================================================== */
const IK = function(id){ return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };

/* 1 · stavový ostrůvek: co je zapnuté, na jednom místě nahoře nad glóbem (srovnání má vlastní řádek #srovnani-vyzva).
   Stav se sbírá z proměnných aplikace; řádky se přestaví, jen když se jejich podpis změní (kontrola každých 400 ms). */
(function(){
  const misto = $("ostrov-dalsi"); let podpis = "";
  function radek(ikona, text, maly, tlacitka){
    const r = prvek("div", "ostrov-radek sklo");
    if (ikona === "dych") r.appendChild(prvek("i", "o-dych")); else r.insertAdjacentHTML("beforeend", IK(ikona));
    const sp = prvek("span", "o-text", text); if (maly) sp.appendChild(prvek("small", null, maly)); r.appendChild(sp);
    tlacitka.forEach(function(x){
      const b = prvek("button", x.krizek ? "o-x" : null, x.krizek ? null : x.text); b.type = "button";
      if (x.krizek) { b.innerHTML = IK("krizek"); b.setAttribute("aria-label", x.text); b.title = x.text; }
      b.addEventListener("click", x.akce); r.appendChild(b);
    });
    return r;
  }
  function stav(){
    const r = [];
    const filtrStupne = povoleneStupne.size < VSECHNY_STUPNE.length;
    if (rezimZnak !== "vse" || filtrStupne || nejvetsi) {
      const casti = [];
      if (nejvetsi) casti.push(t("ovlNejvetsi", {n: nejvetsi}));
      if (rezimZnak === "jen") casti.push(T.ovlZnakJen); else if (rezimZnak === "bez") casti.push(T.ovlZnakBez);
      if (filtrStupne) casti.push(t("ovlVitalita", {n: povoleneStupne.size, z: VSECHNY_STUPNE.length}));
      r.push({k: "f" + rezimZnak + nejvetsi + Array.from(povoleneStupne).join(""), ikona: "nastaveni", text: casti.join(" · "),
        maly: t("ovlPocet", {n: cislo(povolenych), z: cislo(naGlobu())}),
        tl: [{text: T.ovlZrusitFiltr, krizek: true, akce: function(){ zrusFiltry(); }}]});
    }
    if (dotazSkupina && !vybrany && !srovnani) {
      const d = dotazSkupina, n = d.staty ? d.staty.length : d.body.length;
      const nazev = d.staty ? t("ovlStaty", {n: cislo(n)}) : d.u >= 0 ? nazevSkupiny(d.u) : d.eu ? T.dotaz.euStaty : T.ovlVyber;   // obecný výběr (odpověď AI) není „jazyky EU“
      r.push({k: "s" + d.u + (d.eu ? "e" : "") + ":" + n, ikona: "lupa", text: t("ovlZvyrazneno", {r: nazev}),
        maly: d.staty ? "" : cislo(n) + " " + tvar(n, T.jazyk),
        tl: [{text: T.ovlZrusit, krizek: true, akce: function(){ odznac(); }}]});
    }
    if (!desktop.matches && (typVlastnost >= 0 || vitalitaZap)) {        // na telefonu je legenda mapy až pod glóbem
      const nazev = typVlastnost >= 0 ? typVl(typVlastnost).nazev[T.lang] : T.vitalita;
      r.push({k: "m" + typVlastnost + vitalitaZap, ikona: "typologie", text: t("ovlMapa", {m: nazev}), maly: "",
        tl: [{text: T.typologieJina, akce: otevriMapy},
             {text: T.ovlVypnout, krizek: true, akce: function(){ if (typVlastnost >= 0) nastavTypologii(-1); else nastavBarvyVitality(false); }}]});
    }
    const ai = document.querySelector(".dotaz-odpoved.ceka .do-ceka-stav");
    if (ai) r.push({k: "a" + ai.textContent, ikona: "dych", text: t("ovlAI", {k: ai.textContent}), maly: "", tl: []});
    return r;
  }
  function obnov(){
    const r = stav(), p = r.map(function(x){ return x.k + "|" + x.text + "|" + x.maly; }).join("¦") + T.lang;
    if (p === podpis) return;
    const stare = {}; Array.prototype.forEach.call(misto.children, function(el){ stare[el.dataset.k] = el; });
    podpis = p; misto.textContent = "";
    r.forEach(function(x){
      const el = radek(x.ikona, x.text, x.maly, x.tl); el.dataset.k = x.k;
      if (stare[x.k]) el.style.animation = "none";          // řádek, který už byl vidět, nevjíždí znovu
      misto.appendChild(el);
    });
  }
  window.obnovOstrov = obnov;
  setInterval(obnov, 400);
})();


/* 2 · hledání odkudkoli: „/“ nebo ⌘K / Ctrl+K skočí do pole hledání (na tabletu s kartou vpravo kartu zavře, na telefonu
   odroluje k poli); šipka dolů z pole vede na odpověď dotazu nebo na první dlaždici. Písmena se nepoužívají – patří heslům. */
(function(){
  const pole = $("hledej");
  function doHledani(){
    const zavrena = karta && !karta.hidden && $("obsah").classList.contains("karta-vpravo");
    if (zavrena) $("k-zavrit").click();                 // na tabletu je seznam schovaný pod kartou: kartu zavřít
    const fokus = function(){
      if (!desktop.matches) pole.scrollIntoView({block: "center", behavior: bezPohybu.matches ? "auto" : "smooth"});
      pole.focus({preventScroll: desktop.matches}); pole.select();
    };
    if (zavrena) setTimeout(fokus, 60); else fokus();   // seznam se ukáže až po zavření karty (MutationObserver)
  }
  document.addEventListener("keydown", function(e){
    const c = e.target, vPoli = c && (c.tagName === "INPUT" || c.tagName === "TEXTAREA" || c.tagName === "SELECT" || c.isContentEditable);
    const cmdK = (e.metaKey || e.ctrlKey) && !e.altKey && (e.key === "k" || e.key === "K");
    if (!cmdK && (vPoli || e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey)) return;
    if (document.querySelector("dialog[open]:not([data-zavira])")) return;            // nad otevřeným oknem ne
    e.preventDefault(); doHledani();
  });
  pole.addEventListener("keydown", function(e){
    if (e.key !== "ArrowDown") return;
    const akce = seznam.querySelector(".dotaz-odpoved .do-akce:not([disabled])");
    if (akce) { e.preventDefault(); akce.focus(); return; }
    const prvni = seznam.querySelector(DLAZDICE);
    if (prvni) { e.preventDefault(); zamerDlazdici(prvni); }
  });
  window.doHledani = doHledani;
})();


/* 4 · čipy největších rodin nad seznamem: počet jazyků (s filtry) v čipu, výběr se „vlije“ barvou od místa kliknutí
   a spustí totéž jako hledání názvu rodiny – police ukáže její jazyky a glóbus je rozsvítí. Druhé klepnutí zruší. */
(function(){
  const misto = $("rodiny-cipy"); if (!misto) return;
  const BARVA = {"Indo-European": "ie", "Sino-Tibetan": "st", "Austronesian": "an", "Afro-Asiatic": "afro", "Atlantic-Congo": "nk"};
  const pocty = {}; let poradi = [];
  for (let i = 0; i < POCET_B; i++) pocty[B[i][3]] = (pocty[B[i][3]] || 0) + 1;
  const nerodina = function(f){ const en = REJSTRIK.r.en[f] || ""; return BEZ_RODU.has(f) || /^isolate/.test(en) || en === "sign language"; };
  poradi = Object.keys(pocty).map(Number).filter(function(f){ return !nerodina(f); }).sort(function(a, b){ return pocty[b] - pocty[a]; }).slice(0, 6);
  let vybrana = -1;
  function postav(){
    misto.textContent = "";
    poradi.forEach(function(f){
      const b = prvek("button", "rc-cip"); b.type = "button"; b.dataset.f = f;
      b.style.setProperty("--rc", "var(--r-" + (BARVA[REJSTRIK.r.en[f]] || "ost") + ")");
      b.setAttribute("aria-pressed", f === vybrana ? "true" : "false");
      b.appendChild(prvek("i", "rc-inkoust"));
      b.appendChild(prvek("span", "rc-nazev", velke(REJSTRIK.rr[f])));
      b.appendChild(prvek("small", "rc-pocet", ""));
      b.addEventListener("click", function(e){
        const r = b.getBoundingClientRect();
        b.style.setProperty("--x", (e.clientX ? e.clientX - r.left : r.width / 2) + "px");
        b.style.setProperty("--y", (e.clientY ? e.clientY - r.top : r.height / 2) + "px");
        const pole = $("hledej");
        if (vybrana === f) { vybrana = -1; pole.value = ""; postavPolici(""); obnovTipHledani(); odznac(); return; }
        vybrana = f; pole.value = velke(REJSTRIK.rr[f]); postavPolici(pole.value); obnovTipHledani();
        if (dotazAkce && dotazAkce.typ === "skupina") provedDotaz(dotazAkce);
      });
      misto.appendChild(b);
    });
    obnov();
  }
  function obnov(){
    const n = {}; for (let i = 0; i < POCET_B; i++) if (!skryty[i]) n[B[i][3]] = (n[B[i][3]] || 0) + 1;
    poradi.forEach(function(f){ n[f] = (n[f] || 0) + atlasBezTecky(f).length; });
    const text = $("hledej").value.trim();
    if (vybrana >= 0 && text !== velke(REJSTRIK.rr[vybrana])) vybrana = -1;       // hledání se mezitím změnilo
    Array.prototype.forEach.call(misto.children, function(b){
      const f = +b.dataset.f; b.querySelector(".rc-pocet").textContent = cislo(n[f] || 0);
      b.setAttribute("aria-pressed", f === vybrana ? "true" : "false");
      b.setAttribute("aria-label", velke(REJSTRIK.rr[f]) + ": " + cislo(n[f] || 0) + " " + tvar(n[f] || 0, T.jazyk));
    });
  }
  window.obnovCipy = obnov; window.postavCipy = postav;
  postav();
})();


/* 5 · medailony: jedna bublina s popisem a číslem klávesy přejíždí mezi medailony (jen u myši); klávesy 1–6 medailon
   stisknou. Čísla, ne písmena: písmena napsaná kdekoli patří heslům (eulang, mellon, babel). */
(function(){
  const dok = $("dok"), scenaEl = $("scena"); if (!dok) return;
  const mysi = window.matchMedia("(hover: hover) and (pointer: fine)");
  const bub = prvek("div", "med-bublina"); bub.setAttribute("aria-hidden", "true");
  const txt = prvek("span"), kl = prvek("kbd"); bub.appendChild(txt); bub.appendChild(kl); scenaEl.appendChild(bub);
  let skryt = 0;
  const meds = function(){ return Array.prototype.filter.call(dok.querySelectorAll(".med"), function(m){ return m.offsetParent !== null; }); };
  function ukaz(m){
    if (!mysi.matches) return;
    clearTimeout(skryt);
    const popis = m.dataset.popis || m.title; if (m.title) { m.dataset.popis = m.title; m.removeAttribute("title"); }
    const i = meds().indexOf(m); if (i < 0) return;
    txt.textContent = popis; kl.textContent = String(i + 1);
    const r = m.getBoundingClientRect(), sc = scenaEl.getBoundingClientRect();
    bub.style.left = (r.left - sc.left + r.width / 2) + "px"; bub.style.top = (r.top - sc.top - 10) + "px";
    bub.classList.add("zap");
  }
  function schovej(m){ skryt = setTimeout(function(){ bub.classList.remove("zap"); }, 140); if (m && m.dataset.popis && !m.title) m.title = m.dataset.popis; }
  dok.addEventListener("pointerover", function(e){ const m = e.target.closest(".med"); if (m) ukaz(m); });
  dok.addEventListener("pointerout", function(e){ const m = e.target.closest(".med"); if (m && !m.contains(e.relatedTarget)) schovej(m); });
  dok.addEventListener("focusin", function(e){ const m = e.target.closest(".med"); if (m && m.matches(":focus-visible")) ukaz(m); });
  dok.addEventListener("focusout", function(e){ schovej(e.target.closest(".med")); });
  document.addEventListener("keydown", function(e){
    if (e.metaKey || e.ctrlKey || e.altKey || !/^[1-6]$/.test(e.key)) return;
    const c = e.target;
    if (c && (c.tagName === "INPUT" || c.tagName === "TEXTAREA" || c.tagName === "SELECT" || c.isContentEditable)) return;
    if (document.querySelector("dialog[open]:not([data-zavira])")) return;
    const m = meds()[+e.key - 1]; if (!m) return;
    e.preventDefault();
    m.classList.add("stisk"); setTimeout(function(){ m.classList.remove("stisk"); }, 160);
    m.click();
  });
})();


/* 8 · okna vyrůstají z medailonu (Jazyky starověku, Příběhy, Mapy, Vitalita): otevřené klepnutím na medailon se
   rozvinou z jeho kolečka a při zavření (křížek, Escape, klik vedle) se do něj schovají. Otevřené jinak (odkaz, legenda)
   se ukážou jako dřív. Při omezení pohybu bez animace. */
(function(){
  let zdroj = null, kdy = 0;
  $("dok").addEventListener("click", function(e){ const m = e.target.closest(".med"); if (m) { zdroj = m; kdy = performance.now(); } }, true);
  function animuj(d, m, otevrit){
    const o = (m.querySelector(".med-obr") || m).getBoundingClientRect(), r = d.getBoundingClientRect();
    const dx = o.left + o.width / 2 - (r.left + r.width / 2), dy = o.top + o.height / 2 - (r.top + r.height / 2);
    const z = "translate(" + dx + "px," + dy + "px) scale(" + (o.width / r.width) + "," + (o.height / r.height) + ")";
    const k = [{transform: z, borderRadius: "50%", opacity: 0.4}, {transform: "none", borderRadius: getComputedStyle(d).borderRadius, opacity: 1}];
    const a = d.animate(otevrit ? k : k.slice().reverse(), {duration: otevrit ? 440 : 340, easing: otevrit ? "cubic-bezier(.3,1.12,.5,1)" : "cubic-bezier(.55,0,.8,.3)"});
    try { d.animate(otevrit ? [{opacity: 0}, {opacity: 1}] : [{opacity: 1}, {opacity: 0}], {duration: otevrit ? 300 : 340, pseudoElement: "::backdrop", fill: "forwards"}); } catch (x) {}
    return a;
  }
  ["starovek-okno", "mapy-okno", "vitalita-okno"].forEach(function(id){
    const d = $(id); if (!d || !d.showModal) return;
    const ukaz = HTMLDialogElement.prototype.showModal, zavri = HTMLDialogElement.prototype.close;
    d.showModal = function(){
      if (d._anim) { d._anim.cancel(); d._anim = null; delete d.dataset.zavira; zavri.call(d); }
      ukaz.call(d);
      d._z = performance.now() - kdy < 700 && zdroj && zdroj.offsetParent ? zdroj : null;
      if (d._z && !bezPohybu.matches) animuj(d, d._z, true);
    };
    d.close = function(v){
      if (!d.open || d._anim) return;
      const m = d._z; d._z = null;
      if (!m || bezPohybu.matches || !m.offsetParent) { zavri.call(d, v); return; }
      d._anim = animuj(d, m, false); d.dataset.zavira = "1";       // zavírá se: klávesové zkratky už platí
      d._anim.onfinish = function(){ d._anim = null; delete d.dataset.zavira; zavri.call(d, v); };
    };
    d.addEventListener("cancel", function(e){ if (d._z) { e.preventDefault(); d.close(); } });
  });
})();


/* 10 · fotografie na stránkách Jazyků starověku a Příběhů přes celou obrazovku: klik na fotku ji plynule zvětší,
   dole je pruh s ostatními fotkami stránky, šipky a přejetí prstem listují, Escape nebo klik vedle ji vrátí na místo.
   Popisek i s autorem a licencí zůstává (u CC BY-SA povinný). */
(function(){
  const okno = $("civ-okno"); if (!okno) return;
  let sv = null, fotky = [], ted = 0;
  function letec(src, z, na, hotovo){
    if (bezPohybu.matches || !z.width || !na.width) { hotovo(); return; }
    const l = prvek("img", "svetlo-letec"); l.src = src; l.alt = ""; okno.appendChild(l);
    const a = l.animate([{left: z.left + "px", top: z.top + "px", width: z.width + "px", height: z.height + "px"},
                         {left: na.left + "px", top: na.top + "px", width: na.width + "px", height: na.height + "px"}],
                        {duration: 380, easing: "cubic-bezier(.3,1.05,.5,1)", fill: "forwards"});
    a.onfinish = function(){ l.remove(); hotovo(); };
  }
  function nastav(){
    const f = fotky[ted], img = sv.querySelector(".svetlo-plocha img");
    img.src = f.src; img.alt = f.alt;
    const cap = f.closest("figure").querySelector("figcaption");
    sv.querySelector(".svetlo-popisek").innerHTML = cap ? cap.innerHTML : "";
    Array.prototype.forEach.call(sv.querySelectorAll(".svetlo-pas button"), function(b, k){ b.setAttribute("aria-current", k === ted ? "true" : "false"); if (k === ted) b.scrollIntoView({block: "nearest", inline: "center"}); });
    sv.querySelector(".svetlo-pocet").textContent = (ted + 1) + " / " + fotky.length;
  }
  function posun(d){ ted = (ted + d + fotky.length) % fotky.length; nastav(); }
  function otevri(img){
    fotky = Array.prototype.slice.call(okno.querySelectorAll("figure.civ-foto img")); ted = Math.max(0, fotky.indexOf(img));
    sv = prvek("div", "svetlo"); sv.setAttribute("role", "dialog"); sv.setAttribute("aria-modal", "true"); sv.setAttribute("aria-label", T.ovlFotka);
    sv.innerHTML = '<div class="svetlo-plocha"><img alt=""></div><p class="svetlo-popisek"></p><div class="svetlo-pata"><span class="svetlo-pocet"></span><div class="svetlo-pas"></div></div>';
    [["svetlo-zpet", "zpet", T.ovlPredchozi, -1], ["svetlo-dal", "dal", T.ovlDalsi, 1]].forEach(function(x){
      const b = prvek("button", "svetlo-sipka " + x[0]); b.type = "button"; b.innerHTML = IK(x[1]); b.setAttribute("aria-label", x[2]); b.addEventListener("click", function(){ posun(x[3]); }); sv.querySelector(".svetlo-plocha").appendChild(b); });
    const zav = prvek("button", "svetlo-zavrit"); zav.type = "button"; zav.innerHTML = IK("krizek"); zav.setAttribute("aria-label", T.ovlZavritFotku); zav.addEventListener("click", zavri); sv.appendChild(zav);
    const pas = sv.querySelector(".svetlo-pas");
    fotky.forEach(function(f, k){ const b = prvek("button"); b.type = "button"; b.setAttribute("aria-label", f.alt); const i = prvek("img"); i.src = f.currentSrc || f.src; i.alt = ""; b.appendChild(i); b.addEventListener("click", function(){ ted = k; nastav(); }); pas.appendChild(b); });
    if (fotky.length < 2) sv.classList.add("jedna");
    okno.appendChild(sv);
    const velka = sv.querySelector(".svetlo-plocha img"); velka.style.visibility = "hidden"; nastav();
    const z = img.getBoundingClientRect();
    (velka.decode ? velka.decode() : Promise.resolve()).catch(function(){}).then(function(){ letec(velka.src, z, velka.getBoundingClientRect(), function(){ velka.style.visibility = ""; }); });
    sv.addEventListener("click", function(e){ if (e.target.classList.contains("svetlo-plocha")) zavri(); });
    let sx = null;
    sv.addEventListener("pointerdown", function(e){ sx = e.clientX; });
    sv.addEventListener("pointerup", function(e){ if (sx !== null && Math.abs(e.clientX - sx) > 50 && fotky.length > 1) posun((e.clientX < sx) !== (document.documentElement.dir === "rtl") ? 1 : -1); sx = null; });
    zav.focus();
  }
  function zavri(){
    if (!sv) return;
    const s = sv, velka = s.querySelector(".svetlo-plocha img"), z = velka.getBoundingClientRect(), cil = fotky[ted];
    sv = null; s.classList.add("zavira"); velka.style.visibility = "hidden";
    cil.scrollIntoView({block: "nearest"});
    letec(velka.src, z, cil.getBoundingClientRect(), function(){ s.remove(); cil.closest("figure").querySelector("img").focus && cil.focus(); });
  }
  okno.addEventListener("click", function(e){
    const img = e.target.closest && e.target.closest("figure.civ-foto img");
    if (img && !sv) { e.preventDefault(); otevri(img); }
  });
  okno.addEventListener("keydown", function(e){
    if (!sv) { const img = e.target.matches && e.target.matches("figure.civ-foto img") && e.target; if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); otevri(img); } return; }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); zavri(); }
    else if (e.key === "ArrowRight") posun(document.documentElement.dir === "rtl" ? -1 : 1);
    else if (e.key === "ArrowLeft") posun(document.documentElement.dir === "rtl" ? 1 : -1);
  }, true);
  okno.addEventListener("cancel", function(e){ if (sv) { e.preventDefault(); zavri(); } });
  new MutationObserver(function(){                      // fotky dostupné z klávesnice a s kurzorem lupy
    Array.prototype.forEach.call(okno.querySelectorAll("figure.civ-foto img:not([tabindex])"), function(i){ i.tabIndex = 0; i.setAttribute("role", "button"); });
  }).observe(okno, {childList: true, subtree: true});
})();


/* 11 · zdroje vysunuté zpoza lístku: pod kartou jazyka tlačítko „Odkud jsou údaje“ vysune druhý lístek se zdroji
   (plochý výsuv, ne 3D otočka – otáčení uživatel u rodokmenu odmítl). Jen u karty jazyka, ne u srovnání a tajemství. */
(function(){
  const obal = $("k-zdroje"), tl = $("k-zdroje-tl"); if (!obal) return;
  function obnov(){
    const ukaz = !!vybrany && !srovnani && !zvlastni && !vymysleny && !karta.hidden;
    if (obal.hidden !== !ukaz) obal.hidden = !ukaz;
  }
  const rub = $("k-rub");
  function nastavRub(o){        // sbalený obsah nesmí jít zaostřit klávesnicí ani číst čtečkou (audit 13. 12. 2026)
    if (!o && rub.contains(document.activeElement)) tl.focus();
    rub.inert = !o; if (o) rub.removeAttribute("aria-hidden"); else rub.setAttribute("aria-hidden", "true");
  }
  nastavRub(false);
  tl.addEventListener("click", function(){ const o = obal.classList.toggle("otevreno"); tl.setAttribute("aria-expanded", o ? "true" : "false"); nastavRub(o);
    if (o) setTimeout(function(){ obal.scrollIntoView({block: "nearest", behavior: bezPohybu.matches ? "auto" : "smooth"}); }, 380); });
  $("k-rub-vic").addEventListener("click", function(){ const b = $("tl-o-datech"); if (b) b.click(); });
  new MutationObserver(function(){ obal.classList.remove("otevreno"); tl.setAttribute("aria-expanded", "false"); nastavRub(false); obnov(); }).observe($("k-telo"), {childList: true});
  new MutationObserver(obnov).observe(karta, {attributes: true, attributeFilter: ["hidden"]});
  setInterval(obnov, 500);
})();

/* 12 · akvarel na kartě se při změně jazyka vymění „rozlitím“: stará malba zmizí v kruhu s rozmytým okrajem, který se
   šíří od strany, kde se klepalo (tečka na glóbu, dlaždice vpravo…), a odkryje novou. Při omezení pohybu naráz. */
let posledniKlep = null;
document.addEventListener("pointerdown", function(e){ posledniKlep = {x: e.clientX, y: e.clientY, t: performance.now()}; }, true);
function rozlijMalbu(el, staraSrc){
  if (!staraSrc || bezPohybu.matches || el.hidden) return;
  const nova = el.querySelector("img"); if (!nova) return;
  const st = prvek("img", "malba-stara"); st.src = staraSrc; st.alt = ""; st.setAttribute("aria-hidden", "true"); el.appendChild(st);
  const r = el.getBoundingClientRect();
  let x = r.width / 2, y = r.height / 2;
  if (posledniKlep && performance.now() - posledniKlep.t < 3000) { x = Math.max(0, Math.min(r.width, posledniKlep.x - r.left)); y = Math.max(0, Math.min(r.height, posledniKlep.y - r.top)); }
  st.style.setProperty("--mx", x + "px"); st.style.setProperty("--my", y + "px"); st.style.setProperty("--r", "0px");
  const max = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 90;
  let start = 0, konec = setTimeout(function(){ if (!start) { st.style.transition = "opacity .5s"; st.style.opacity = "0"; setTimeout(function(){ st.remove(); }, 520); } }, 5000);
  const spust = function(){
    if (start || !st.isConnected) return; start = performance.now(); clearTimeout(konec); nova.style.transition = "none";
    const krok = function(t){ const p = Math.min(1, (t - start) / 1050), e = 1 - Math.pow(1 - p, 2.2);
      st.style.setProperty("--r", (e * max) + "px"); if (p < 1) requestAnimationFrame(krok); else { st.remove(); nova.style.transition = ""; } };
    requestAnimationFrame(krok);
  };
  if (nova.classList.contains("ukazana")) spust();
  else new MutationObserver(function(_, o){ if (nova.classList.contains("ukazana")) { o.disconnect(); spust(); } }).observe(nova, {attributes: true, attributeFilter: ["class"]});
}

/* 13 · ikonky se pohnou jen při najetí (styly .ik-*); tady jen označení tlačítek, kterých se to týká */
(function(){
  [["tl-zobrazeni", "ik-posuvniky"], ["tl-cely", "ik-svet"], ["tl-nahoda", "ik-kostka"], ["tl-napoveda", "ik-otaznik"]].forEach(function(x){ const b = $(x[0]); if (b) b.classList.add(x[1]); });
})();


/* tekutý jezdec v přepínačích (15. 11. 2026, uživatel: „něco efektního s pilulkami v celém Atlasu“): pod aktivní volbou leží
   jeden podklad (.jezdec), který při změně k nové volbě dojede; okraj ve směru pohybu jede rychleji, zadní dobíhá, takže se
   cestou protáhne. Sleduje aria-pressed / aria-selected / aria-current, velikost skupiny a nově vzniklé záložky karty. */
(function(){
  const AKT = '[aria-pressed="true"],[aria-selected="true"],[aria-current]:not([aria-current="false"])';
  function pripoj(sk){
    if (!sk || sk.classList.contains("s-jezdcem")) return;
    sk.classList.add("s-jezdcem");
    const j = prvek("span", "jezdec bez"); j.setAttribute("aria-hidden", "true"); sk.insertBefore(j, sk.firstChild);
    let posl = null;
    function umisti(hned){
      const a = Array.prototype.find.call(sk.children, function(c){ return c !== j && c.matches(AKT); });
      if (!a || !a.offsetWidth) { j.style.opacity = "0"; posl = null; return; }
      j.style.opacity = "";
      const l = a.offsetLeft, r = sk.clientWidth - l - a.offsetWidth;
      const doprava = posl && l > posl.l, doleva = posl && l < posl.l;
      j.style.setProperty("--jdl", doprava ? ".46s" : ".26s");      // zadní okraj dobíhá
      j.style.setProperty("--jdr", doleva ? ".46s" : ".26s");
      j.classList.toggle("bez", !!hned || !posl);
      j.style.setProperty("--jl", l + "px"); j.style.setProperty("--jr", r + "px");
      j.style.setProperty("--jt", a.offsetTop + "px"); j.style.setProperty("--jh", a.offsetHeight + "px");
      posl = {l: l};
      if (j.classList.contains("bez")) { void j.offsetWidth; requestAnimationFrame(function(){ j.classList.remove("bez"); }); }
    }
    new MutationObserver(function(){ umisti(false); }).observe(sk, {subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected", "aria-current"]});
    if (window.ResizeObserver) new ResizeObserver(function(){ umisti(true); }).observe(sk);
    umisti(true);
  }
  function vse(){
    Array.prototype.forEach.call(document.querySelectorAll(".razeni, .volba-oddil .segment, #jazyk-prepinac, #k-rychlost, .zalozky"), pripoj);
  }
  vse();
  new MutationObserver(vse).observe($("k-telo"), {childList: true, subtree: true});    // záložky se staví s každou kartou
})();


/* pilulky: barva se při najetí rozlije od místa vstupu kurzoru (u dotyku od prstu), při odjetí se stáhne zpátky k místu odchodu */
(function(){
  const SEL = ".segment button, .zalozky button, .jazyk-prepinac a, .tl-rodokmen, .k-porovnat, .typ-jina, .k-zdroje-tl, .ostrov-radek button, .k-rychlost button, .rc-cip, .hledej-tip, .vp-predvolby button, .do-akce, .pilulka-ink";
  function misto(el, e){ const r = el.getBoundingClientRect(); el.style.setProperty("--ix", (e.clientX - r.left) + "px"); el.style.setProperty("--iy", (e.clientY - r.top) + "px"); }
  document.addEventListener("pointerover", function(e){
    const el = e.target.closest && e.target.closest(SEL); if (!el || el.contains(e.relatedTarget)) return;
    if (el.matches('[aria-pressed="true"],[aria-selected="true"],a[aria-current]') && el.closest(".s-jezdcem")) return;
    el.classList.add("inkoust-hover"); misto(el, e); void el.offsetWidth; el.classList.add("vlity");
  });
  document.addEventListener("pointerout", function(e){
    const el = e.target.closest && e.target.closest(SEL); if (!el || el.contains(e.relatedTarget)) return;
    misto(el, e); el.classList.remove("vlity");
  });
  document.addEventListener("click", function(e){ const el = e.target.closest && e.target.closest(SEL); if (el && el.closest(".s-jezdcem")) el.classList.remove("vlity"); }, true);
})();

ctuOdkaz = true; try { prectiOdkaz(); } finally { ctuOdkaz = false; }       // otevřeno přes odkaz na jazyk (čtení adresy nepřidává krok do historie)
if (!globusOk) {
  [platno, podklad, platnoGl, platnoPopisky].forEach(function(c){ c.hidden = true; });
  $("hud").hidden = true; $("napoveda").hidden = true; $("vypadek").hidden = false; }
})();
