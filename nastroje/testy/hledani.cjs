/* Zkušební sada hledání (audit 2. 1. 2027). Spuštění po `npm run check`:  node nastroje/testy/hledani.cjs
   Potřebuje Playwright (v prostředí Claude Code je předinstalovaný). Každý řádek: [jazyk webu, dotaz, co čekat].
   Očekávání: {karta: "text"} = karta „Rozumím“ obsahuje text; {karta: null} = žádná karta pravidel;
   {prvni: "text"} = první dlaždice seznamu obsahuje text; {enter: "#id"} = Enter otevře jazyk s tímto odkazem. */
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../../dist');
const SADA = [
  ["en/", "Mandarin", {karta: null, prvni: "Mandarin Chinese", enter: "#zh"}],
  ["en/", "Where is Mandarin spoken?", {karta: "Mandarin Chinese"}],
  ["en/", "Mandarin Chinese", {prvni: "Mandarin Chinese", enter: "#zh"}],
  ["en/", "Mandinka", {karta: null, prvni: "Mandinka"}],
  ["en/", "Mande languages", {karta: "Mande"}],
  ["en/", "German", {prvni: "German", enter: "#de"}],
  ["en/", "Czech", {prvni: "Czech", enter: "#cs"}],
  ["en/", "Farsi", {prvni: "Persian"}],
  ["en/", "Persian", {prvni: "Persian", enter: "#fa"}],
  ["en/", "Burmese", {prvni: "Burmese", enter: "#my"}],
  ["en/", "Greek", {prvni: "Greek", enter: "#el"}],
  ["en/", "Slavic languages", {karta: "Slavic"}],
  ["en/", "Germanic languages", {karta: "Germanic"}],
  ["en/", "Romance languages", {karta: "Romance"}],
  ["en/", "languages of India", {karta: "India"}],
  ["en/", "languages of Brazil", {karta: "Brazil"}],
  ["en/", "Where is Persian spoken?", {karta: "Persian"}],
  ["en/", "German and Italian", {karta: "German"}],
  ["en/", "EU languages", {karta: "24"}],
  ["", "němčina", {prvni: "Němčina", enter: "#de"}],
  ["", "čeština", {prvni: "Čeština", enter: "#cs"}],
  ["", "mandarínština", {prvni: "Čínština", enter: "#zh"}],
  ["", "slovanské jazyky", {karta: "lovansk"}],
  ["", "germánské jazyky", {karta: "ermánsk"}],
  ["", "jazyky Brazílie", {karta: "Brazíl"}],
  ["", "jazyky v Indii", {karta: "Indi"}],
  ["", "kde se mluví persky", {karta: "Perština"}],
  ["", "rozdíl mezi češtinou a slovenštinou", {karta: "lovenštin"}],
  ["", "ugrofinské jazyky", {karta: "ralsk"}],
  ["", "turkické jazyky", {karta: "urkick"}],
  ["", "hanáčtina", {prvni: "Čeština"}],
  ["it/", "lingue slave", {karta: "lav"}],
  ["it/", "lingue del Brasile", {karta: "Brasile"}],
  ["de/", "slawische Sprachen", {karta: "lawisch"}],
  ["fr/", "langues slaves", {karta: "lave"}],
  ["zh/", "斯拉夫语言", {karta: "斯拉夫"}],
  ["zh/", "巴西的语言", {karta: "巴西"}],
];
(async () => {
  const b = await chromium.launch(); let zle = 0; const strany = {};
  for (const [lang, q, cek] of SADA) {
    if (!strany[lang]) {
      const p = strany[lang] = await b.newPage({viewport: {width: 1500, height: 950}});
      await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname !== 'atlas.test') return r.abort();
        let f = path.join(D, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
        if (!fs.existsSync(f)) return r.fulfill({status: 404, body: ''}); r.fulfill({path: f}); });
      await p.goto('http://atlas.test/' + lang); await p.waitForTimeout(3500);
    }
    const p = strany[lang];
    await p.evaluate(() => { history.replaceState(null, '', location.pathname); });
    await p.fill('#hledej', q); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const s = document.getElementById('seznam'), k = s.querySelector('.dotaz-odpoved:not(.ai)');
      const d = s.querySelector('.mrizka > button'); return {karta: k ? k.innerText.replace(/\s+/g, ' ') : null, prvni: d ? d.innerText.replace(/\s+/g, ' ') : ''}; });
    const vady = [];
    if ('karta' in cek) { if (cek.karta === null ? r.karta && !/AI/.test(r.karta.slice(0, 40)) && /✦/.test(r.karta) && !/Zeptat|Ask/.test(r.karta) : !(r.karta && r.karta.includes(cek.karta))) vady.push('karta: ' + r.karta); }
    if (cek.prvni && !r.prvni.includes(cek.prvni)) vady.push('první: ' + r.prvni);
    if (cek.enter) { await p.press('#hledej', 'Enter'); await p.waitForTimeout(900); const h = await p.evaluate(() => location.hash); if (h !== cek.enter) vady.push('Enter → ' + h);
      await p.evaluate(() => { const x = document.querySelector('#karta .zavrit, #k-zavrit'); if (x) x.click(); }); await p.waitForTimeout(200); }
    if (vady.length) { zle++; console.log('✗', lang || 'cs/', JSON.stringify(q), '→', vady.join(' | ').slice(0, 260)); }
  }
  console.log(zle ? zle + ' z ' + SADA.length + ' dotazů neprošlo' : 'všech ' + SADA.length + ' dotazů prošlo');
  await b.close(); process.exit(zle ? 1 : 0);
})();
