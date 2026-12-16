// Atanıyosun – açık kamu ilanlarını toplar ve data/kamu-ilan.js dosyasını yazar.
// GitHub Actions günde birkaç kez çalıştırır. Anahtar ya da şifre gerektirmez.
// Kaynaklar yalnızca resmî siteler: kamuilan.sbb.gov.tr ve esube.iskur.gov.tr (kamu ilanları).
// Bir kaynak açılmazsa o kaynağın önceki ilanları (süresi geçmeyenler) korunur.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CIKTI = path.join(KOK, "data/kamu-ilan.js");
const YERLER = JSON.parse(fs.readFileSync(path.join(KOK, "scripts/kurum-il.json"), "utf8"));
const PROG = JSON.parse(fs.readFileSync(path.join(KOK, "data/programlar.js"), "utf8").replace(/^window\.ATN_PROG=/, "").replace(/;\s*$/, ""));
const SBB = "https://kamuilan.sbb.gov.tr/", ISK = "https://esube.iskur.gov.tr/Istihdam/";
const KIM = { "User-Agent": "AtaniyosunBot/1.0", "Accept-Language": "tr" };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const ARA = process.env.TEST ? 0 : 700;

/* ---------- metin ---------- */
const buyuk = s => String(s).replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
const VARLIK = { uuml: "ü", Uuml: "Ü", ouml: "ö", Ouml: "Ö", ccedil: "ç", Ccedil: "Ç", acirc: "â", Acirc: "Â", icirc: "î", Icirc: "Î", ucirc: "û", Ucirc: "Û", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", times: "×" };
const coz = s => String(s).replace(/<[^>]+>/g, " ").replace(/&([A-Za-z]+);/g, (m, a) => VARLIK[a] || m).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const tek = s => buyuk(s).replace(/[^A-ZÇĞİÖŞÜÂÎÛ0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const trGun = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(x => [x.type, x.value])); return { t: `${p.year}-${p.month}-${p.day}`, s: `${p.hour}:${p.minute}` }; };
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
/* Kaynakta yıl yazmıyor: bugüne en yakın yıl seçilir */
function tarih(gun, ay, bugun) {
  const m = AY.indexOf(ay) + 1; if (!m) return "";
  const y0 = +bugun.slice(0, 4), b = Date.parse(bugun);
  return [y0 - 1, y0, y0 + 1].map(y => `${y}-${String(m).padStart(2, "0")}-${String(gun).padStart(2, "0")}`).sort((a, c) => Math.abs(Date.parse(a) - b) - Math.abs(Date.parse(c) - b))[0];
}

/* ---------- il ve kurum ---------- */
const IL = "Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis Osmaniye Düzce".split(" ");
const ILU = new Map(IL.map(i => [buyuk(i), i]));
const EK = { "BOĞAZİÇİ ÜNİ": "İstanbul", "ORTA DOĞU TEKNİK": "Ankara", "HACETTEPE": "Ankara", "GAZİ ÜNİVERSİTESİ": "Ankara", "ATATÜRK ÜNİVERSİTESİ": "Erzurum", "KAFKAS ÜNİ": "Kars", "SÜLEYMAN DEMİREL ÜNİ": "Isparta", "MARMARA ÜNİ": "İstanbul", "BANDIRMA": "Balıkesir", "ALANYA": "Antalya", "MUNZUR": "Tunceli", "İNÖNÜ ÜNİ": "Malatya", "AKDENİZ ÜNİ": "Antalya", "GEBZE": "Kocaeli", "KARADENİZ TEKNİK": "Trabzon", "KARAMANOĞLU": "Karaman", "SELÇUK ÜNİ": "Konya", "ÇUKUROVA ÜNİ": "Adana", "NECMETTİN ERBAKAN": "Konya", "ULUSLARARASI İSLAM, BİLİM": "İstanbul", "EMİRDAĞ": "Afyonkarahisar", "BOZKÖY": "Niğde", "ZEYTİNBURNU": "İstanbul", "SAFRANBOLU": "Karabük", "GEREDE": "Bolu", "MUCUR": "Kırşehir", "BAŞYAYLA": "Karaman", "MUDURNU": "Bolu", "AKSEKİ": "Antalya", "GÜNDOĞMUŞ": "Antalya", "ULA BELED": "Muğla", "TANOBA": "Tokat", "KARATAY": "Konya" };
function ilBul(k) {
  for (const [a, b] of Object.entries(EK)) if (k.includes(a)) return b;
  if (!/ÜNİVERSİTE|BELEDİYE|İSTANBUL SU/.test(k)) return "";
  for (const w of k.split(/[\s-]+/)) if (ILU.has(w)) return ILU.get(w);
  const u = k.replace(/^T\.C\.\s*/, "").replace(/\s*REKTÖRLÜĞÜ.*$/, "");
  const ilce = k.replace(/\s*BELEDİYE.*$/, "").trim();
  return ILU.get(YERLER.uni[u]) || ILU.get(YERLER.ilce[ilce]) || "";
}
const kurumTur = k => /ÜNİV|ÜNV/.test(k) ? "universite" : /BELED|SU VE KANAL|İTFA/.test(k) ? "belediye" : /BAKANLI/.test(k) ? "bakanlik" : "diger";
const KURUM_AD = { "TÜRKİYE PETROLLERİ AO.": "TÜRKİYE PETROLLERİ ANONİM ORTAKLIĞI (TPAO)", "TCDD İŞLETMESİ GENEL MÜDÜRLÜĞÜ": "DEVLET DEMİRYOLLARI (TCDD)" };

/* ---------- sayfa okuma ---------- */
async function al(url, secenek = {}) {
  let son;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { ...secenek, headers: { ...KIM, ...(secenek.headers || {}) }, signal: AbortSignal.timeout(45000) });
      if (r.status >= 400) { const e = new Error(`${new URL(url).host} HTTP ${r.status}`); e.red = r.status < 500; throw e; }
      return { metin: await r.text(), cerez: (r.headers.getSetCookie?.() || []).map(c => c.split(";")[0]).join("; ") };
    } catch (e) { son = e; if (e.red) break; await bekle(ARA * 5); }   // site "hayır" diyorsa ısrar edilmez
  }
  throw new Error(son.message + (son.cause?.code ? " " + son.cause.code : ""));
}
const gizli = t => Object.fromEntries([...t.matchAll(/<input[^>]*type="hidden"[^>]*>/g)].map(m => [(m[0].match(/name="([^"]*)"/) || [])[1], coz((m[0].match(/value="([^"]*)"/) || [])[1] || "")]).filter(x => x[0]));

/* ---------- 1) Kamu İlan ---------- */
const DUGME = { Button1: "A Grubu Memur (Kariyer Meslek)", Button2: "B Grubu Memur", Button21: "Kariyer Sözleşmeli Personel", Button16: "4/B Sözleşmeli Personel", Button17: "KİT Sözleşmeli Personel", Button18: "Kurumsal Sözleşmeli Personel", Button19: "Öğretim Üyesi", Button20: "Öğretim Görevlisi", Button23: "Araştırma Görevlisi", Button22: "Kariyer İşçi", Button7: "Sürekli İşçi", Button8: "Geçici İşçi", Button9: "Engelli İşçi", Button11: "Eski Hükümlü İşçi", Button13: "ASKERİ PERSONEL", Button6: "YARGI MENSUBU (Hakim - Savcı)" };
export function sbbSatir(t) {
  const i = t.indexOf('id="nav2"'); if (i < 0) throw new Error("Kamu İlan sayfa düzeni değişmiş");
  return [...t.slice(i).matchAll(/href=['"]ilanDetay\.aspx\?kod=([^'"]+)['"][\s\S]*?alt_p1['"]>([\s\S]*?)<\/p>[\s\S]*?alt_p2['"]>([\s\S]*?)<\/p>/g)].map(m => [coz(m[2]), coz(m[3]), "ilanDetay.aspx?kod=" + m[1]]);
}
async function sbbTopla() {
  const { metin: t, cerez } = await al(SBB), h = cerez ? { Cookie: cerez } : {}, hepsi = sbbSatir(t), kat = new Map();
  for (const [id, ad] of Object.entries(DUGME)) {
    await bekle(ARA);
    const b = (t.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`)) || [])[0]; if (!b) continue;
    const r = await al(SBB, { method: "POST", headers: h, body: new URLSearchParams({ ...gizli(t), [id]: coz((b.match(/value="([^"]*)"/) || [])[1]) }) });
    for (const s of sbbSatir(r.metin)) kat.set(s[0] + "|" + s[1], ad);
  }
  return hepsi.map(([k, b, u]) => [k, b, kat.get(k + "|" + b) || "", u]);
}

/* ---------- 2) İŞKUR ---------- */
export function iskSatir(t) {
  return [...t.matchAll(/id="ctl04_ctlGridAcikIslerListeDetail_(ctl\d+)_flag_(\d+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => {
    const q = s => coz((t.match(new RegExp(`id="ctl04_ctlGridAcikIslerListeDetail_${m[1]}_${s}"[^>]*>([\\s\\S]*?)</span>`)) || [])[1] || "");
    return [coz(m[3]), q("ctlIsverenDL"), q("ctlCalismaPeriyotDL"), q("ctlCalismaSekliDL"), +q("Label9") || null, q("ctlCalismaYeriDL"), m[2], q("ctlSonBasvuruTarihi")];
  });
}
export function iskDetay(ham, isveren) {
  const al1 = (n, i) => coz((ham.match(new RegExp(`id="${i.replace("ctlGenelBolumAdiLabel", n)}"[^>]*>([\\s\\S]*?)</span>`)) || [])[1] || "");
  const bol = [...ham.matchAll(/id="([^"]*ctlGenelBolumAdiLabel)"[^>]*>([\s\S]*?)<\/span>/g)].map(m => coz(m[2]) + "|" + al1("ctlGenelOgrenimSeviyesiLabel", m[1]));
  const t = coz(ham.replace(/<(script|style)[\s\S]*?<\/\1>/g, " "));
  return [bol, /Sınava Tabi Talebe İlişkin/i.test(t) ? "kpss" : /Doğrudan Kuraya Tabi/i.test(t) ? "kura" : "",
    /Engelli Sağlık Kurulu Raporu/i.test(t) ? "engelli" : /İSTENİLEN BELGELER[\s\S]{0,1500}eski hükümlü/i.test(t) || /TCDD/.test(isveren) ? "hukumlu" : "",
    (t.match(/En Az Öğrenim Seviyesi : ([^:]+?) (?:En Fazla|×|Yabancı|Sürücü|Cinsiyet)/) || [])[1] || "",
    (t.match(/Adayların (\d{2}) yaşından gün almamış/i) || t.match(/(\d{2}) yaşından gün almamış/) || [])[1] || ""];
}
async function iskTopla(eski) {
  const U = ISK + "AcikIsIlanAra.aspx"; let cerez = "", r = await al(U); cerez = r.cerez; let t = r.metin;
  const gonder = async hedef => { await bekle(ARA); const x = await al(U, { method: "POST", headers: cerez ? { Cookie: cerez } : {}, body: new URLSearchParams({ ...gizli(t), "ctl04$IsyeriTuruRadios": "kamuRadio", __EVENTTARGET: hedef }) }); t = x.metin; if (x.cerez) cerez = x.cerez; };
  await gonder("ctl04$ctlAcikIsPageCommand$CommandItem_Search");
  const top = +(t.match(/Toplam Kayıt:\s*(\d+)/) || [])[1] || 0, hepsi = new Map();
  for (let s = 0; s < 80; s++) { const l = iskSatir(t), once = hepsi.size; l.forEach(x => hepsi.set(x[6], x)); if (!l.length || hepsi.size >= top || hepsi.size === once) break; await gonder("ctl04$ctlDataPagerDetay$btnNext"); }
  if (!hepsi.size || hepsi.size < top) throw new Error(`İŞKUR eksik okundu: ${hepsi.size}/${top}`);
  const det = {};
  for (const x of hepsi.values()) { if (eski.has(x[6])) continue; await bekle(ARA); det[x[6]] = iskDetay((await al(`${ISK}AcikIsIlanDetay.aspx?uiID=${x[6]}&isyeriTuru=Kamu`, { headers: cerez ? { Cookie: cerez } : {} })).metin, x[1]); }
  return { satir: [...hepsi.values()], det };
}

/* ---------- birleştirme ---------- */
const GRUP = k => /Memur|YARGI/.test(k) ? "memur" : /Sözleşmeli/.test(k) ? "sozlesmeli" : /Öğretim|Araştırma/.test(k) ? "akademik" : /İşçi/.test(k) ? "isci" : /ASKER/.test(k) ? "asker" : "";
export function sbbIlan(K, bugun) {
  const out = [];
  for (const [k, bs, kat, u] of K) {
    const m = bs.match(/^(.*)\(\s*(\d+) (\S+) - (\d+) (\S+?)\s*\)\s*$/); if (!m) continue;
    let b = m[1].trim(); if (/İPTAL|DÜZELTME/.test(b)) continue;
    if (b.startsWith(k)) b = b.slice(k.length).trim();
    let n = +(b.match(/^(\d+)\b/) || [])[1] || null; const iki = b.match(/^(\d+) ENGELLİ VE (\d+) /); if (iki) n = +iki[1] + +iki[2];
    if (/^\d+ ALACAK$/.test(b)) b = b.replace("ALACAK", kat === "Araştırma Görevlisi" ? "ARAŞTIRMA GÖREVLİSİ ALACAK" : "PERSONEL ALACAK");
    if (b === "SÜRE UZATIM İLANI") b = "SÖZLEŞMELİ PERSONEL ALIMINDA SÜRE UZATIMI";
    b = buyuk(b.replace("ü", "Ü")).replace("ALICAK", "ALACAK").replace(/\([İA-Z]+\) ADET /, "").replace(/ALINACAKTIR\.?/, "ALACAK");
    const g = GRUP(kat) || (/SÖZLEŞMELİ/.test(b) ? "sozlesmeli" : /İŞÇİ/.test(b) ? "isci" : /ÖĞRETİM|ARAŞTIRMA GÖR/.test(b) ? "akademik" : "memur"), a = tarih(m[2], m[3], bugun), s = tarih(m[4], m[5], bugun), il = ilBul(k);
    out.push({ i: "s" + crypto.createHash("md5").update(k + b + a).digest("hex").slice(0, 10), k, b, g, t: kat || "Sözleşmeli Personel", c: kurumTur(k), il: il ? [il] : [], n, a, s, u: SBB + u, x: "sbb" });
  }
  return out;
}
const DZ = { Lisans: "lis", "Önlisans": "onl" };
const AD = new Map(), koy = (d, a, i) => { const k = d + "|" + a; if (!AD.has(k)) AD.set(k, new Set()); AD.get(k).add(i); };
for (const [i, n] of Object.entries(PROG)) {
  const d = i.slice(0, 3);
  if (d === "ort") { const [alan, dal] = n.split(" · "), A = tek(alan); koy(d, A, i); for (const s of [" TEKNOLOJİSİ", " TEKNOLOJİLERİ"]) if (A.endsWith(s)) koy(d, A.slice(0, -s.length), i); if (dal) koy(d, tek(dal), i); }
  else for (const q of [n, ...n.split(" / ")]) koy(d, tek(q), i);
}
export function iskIlan(I, det, eski = new Map()) {
  return I.map(([ad, isv, per, sek, n, yer, no, son]) => {
    const m = yer.match(/Çalışma Yeri: ([^/]+) \/ ([^)]+)\)/), il = ILU.get((m?.[1] || "").trim()), [g, a, y] = son.split("."), d = det[no], e = eski.get(no);
    return { i: "i" + no, k: KURUM_AD[isv] || isv, b: ad, g: "isci", t: (per === "Daimi" ? "Sürekli" : per) + " işçi" + (/Kısmi/.test(sek) ? ", yarı zamanlı" : ""), c: kurumTur(buyuk(isv)), il: il ? [il] : [], n, a: "", s: `${y}-${a}-${g}`, u: `${ISK}AcikIsIlanDetay.aspx?uiID=${no}&isyeriTuru=Kamu`, x: "iskur", ic: (m?.[2] || "").trim(), kap: /Ülke Geneli/.test(yer) ? "ulke" : /İl Geneli/.test(yer) ? "il" : /İlçe/.test(yer) ? "ilce" : "", no,
      ...(d ? { _b: [...new Set(d[0])], y: d[1], oz: d[2], en: d[3], yas: d[4] } : e ? { _b: e._b, y: e.y, oz: e.oz, en: e.en, yas: e.yas } : { _b: [], y: "", oz: "", en: "", yas: "" }) };
  });
}
/* İŞKUR'da kadro kadro duran alımın Kamu İlan'daki özeti ikinci kez gösterilmez (kişi sayıları tutuyorsa) */
export function tekle(l) {
  const ESLE = [["PETROL", "PETROL"], ["DEMİRYOL", "DEMİRYOL"]], top = (x, p) => l.filter(o => o.x === x && o.g === "isci" && o.k.includes(p)).reduce((t, o) => t + (o.n || 0), 0);
  for (const p of new Set(l.filter(o => o.x === "iskur").map(o => o.k))) if (!ESLE.some(e => p.includes(e[0]))) ESLE.push([p, p]);
  for (const [a, b] of ESLE) if (top("iskur", b) && top("sbb", a) === top("iskur", b)) l = l.filter(o => !(o.x === "sbb" && o.g === "isci" && o.k.includes(a)));
  return l;
}
export function yazdir(l, kaynak, simdi) {
  const bol = [], ix = new Map();
  for (const o of l) { if (!o._b) continue; o.bl = o._b.map(b => { if (!ix.has(b)) { const j = b.lastIndexOf("|"), d = DZ[b.slice(j + 1)] || "ort"; ix.set(b, bol.length); bol.push([b.slice(0, j), d, [...(AD.get(d + "|" + tek(b.slice(0, j))) || [])], b.slice(j + 1)]); } return ix.get(b); }); delete o._b; }
  return "/* Otomatik yazılır: scripts/topla.mjs. Elle düzenlenmez. */\nwindow.ATN_ILAN=" + JSON.stringify({ guncelleme: simdi.t, saat: simdi.s, kaynak, bolumler: bol, ilanlar: l }) + ";\n";
}

/* ---------- çalıştır ---------- */
export async function calistir(simdi = trGun()) {
  let eski = { ilanlar: [], bolumler: [], kaynak: {} };
  try { eski = JSON.parse(fs.readFileSync(CIKTI, "utf8").replace(/^[\s\S]*?window\.ATN_ILAN=/, "").replace(/;\s*$/, "")); } catch { /* ilk çalışma */ }
  const ADIT = { lis: "Lisans", onl: "Önlisans", ort: "Ortaöğretim (Lise ve Dengi)" };
  for (const o of eski.ilanlar) if (o.bl) { o._b = o.bl.map(x => eski.bolumler[x][0] + "|" + (eski.bolumler[x][3] || ADIT[eski.bolumler[x][1]])); delete o.bl; }
  const { sbb, iskur } = eski.kaynak || {}, kaynak = { ...(sbb && { sbb }), ...(iskur && { iskur }) }, hata = [], l = [];
  const dene = async (ad, enAz, f) => {
    const onceki = eski.ilanlar.filter(o => o.x === ad);
    try { const y = await f(onceki); if (y.length < enAz) throw new Error(`beklenenden az ilan: ${y.length}`); l.push(...y); kaynak[ad] = { t: simdi.t, s: simdi.s }; console.log(`✓ ${ad}: ${y.length} ilan`); }
    catch (e) { hata.push(ad); l.push(...onceki); console.log(`::warning::${ad} okunamadı (${e.message}). Önceki ${onceki.length} ilan korundu.`); }
  };
  await dene("sbb", 10, async () => sbbIlan(await sbbTopla(), simdi.t));
  await dene("iskur", 1, async once => { const e = new Map(once.map(o => [o.no, o])), r = await iskTopla(e); return iskIlan(r.satir, r.det, e); });
  const gor = new Set(), son = tekle(l).filter(o => o.s >= simdi.t && !gor.has(o.i) && gor.add(o.i));
  fs.writeFileSync(CIKTI, yazdir(son, kaynak, hata.length === 2 ? { t: eski.guncelleme, s: eski.saat } : simdi));
  console.log(`Toplam ${son.length} ilan yazıldı.`);
  if (hata.includes("sbb") && hata.includes("iskur")) { console.log("::error::Resmî sitelerin ikisi de okunamadı."); process.exitCode = 1; }
  return son;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await calistir();
