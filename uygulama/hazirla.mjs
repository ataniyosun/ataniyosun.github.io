// Sitenin dosyalarını uygulamanın içine kopyalar. Uygulama açılınca ilanları
// her zaman sitedeki en güncel dosyadan alır; internet yoksa içindeki kopyayı kullanır.
import fs from "node:fs";
import path from "node:path";
const KOK = path.resolve(import.meta.dirname, ".."), WWW = path.join(import.meta.dirname, "www");
fs.rmSync(WWW, { recursive: true, force: true }); fs.mkdirSync(WWW, { recursive: true });
for (const f of ["index.html", "app.js", "stil.css", "gizlilik.html", "kosullar.html", "manifest.webmanifest", "data", "font", "icons"])
  fs.cpSync(path.join(KOK, f), path.join(WWW, f), { recursive: true });
const p = path.join(WWW, "index.html"); let h = fs.readFileSync(p, "utf8");
const eski = '<script src="data/kamu-ilan.js"></script>';
if (!h.includes(eski)) throw new Error("index.html içinde kamu-ilan satırı bulunamadı");
h = h.replace(eski, `<script src="https://ataniyosun.github.io/data/kamu-ilan.js"></script>
<script>window.ATN_ILAN||document.write('<script src="data/kamu-ilan.js"><\\/script>');window.ATN_YERLI=true;
(function(){var a=Date.now();document.addEventListener("visibilitychange",function(){if(!document.hidden&&Date.now()-a>36e5)location.reload()})})();</script>`);
fs.writeFileSync(p, h);
console.log("www hazır:", fs.readdirSync(WWW).join(", "));
