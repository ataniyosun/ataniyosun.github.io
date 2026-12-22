// Atanıyosun – açık kamu ilanlarını toplar ve data/kamu-ilan.js dosyasını yazar.
// GitHub Actions günde birkaç kez çalıştırır. Anahtar ya da şifre gerektirmez.
// Kaynaklar yalnızca resmî siteler: Kariyer Kapısı, Resmî Gazete, İŞKUR (kamu işçi), MSB Personel Temin, Diyanet, MEB, Sahil Güvenlik.
// kamuilan.sbb.gov.tr otomatik erişimi kabul etmediği için çağrılmaz; oradan elle alınmış ilanlar son günlerine kadar listede kalır.
// Bir kaynak açılmazsa o kaynağın önceki ilanları (süresi geçmeyenler) korunur.
import fs from "node:fs";
import path from "node:path";
import { createHash, X509Certificate } from "node:crypto";
import tls from "node:tls";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CIKTI = path.join(KOK, "data/kamu-ilan.js");
const YERLER = JSON.parse(fs.readFileSync(path.join(KOK, "scripts/kurum-il.json"), "utf8"));
const PROG = JSON.parse(fs.readFileSync(path.join(KOK, "data/programlar.js"), "utf8").replace(/^window\.ATN_PROG=/, "").replace(/;\s*$/, ""));
const SBB = "https://kamuilan.sbb.gov.tr/", ISK = "https://esube.iskur.gov.tr/Istihdam/";
const KIM = { "User-Agent": "AtaniyosunBot/1.0", "Accept-Language": "tr" };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const ARA = process.env.TEST ? 0 : 700;

/* ---------- ağ ----------
   Önce normal istek. Bağlantı kurulamazsa bir kez daha, sabırlı biçimde denenir. Bazı kurum siteleri sertifika zincirinin
   ara halkasını göndermiyor: halka, sertifikanın kendi gösterdiği adresten alınır ve zincir yine köke kadar doğrulanır (doğrulama kapatılmaz). */
const ZINCIR = /UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT/;
const ARACI = new Map(), neden = e => e?.cause?.code || e?.cause?.errors?.[0]?.code || e?.code || e?.cause?.message || e?.message || "bilinmiyor";
const KOKLER = () => tls.getCACertificates?.("default") ?? tls.rootCertificates;
const derPem = b => b.includes("BEGIN CERTIFICATE") ? b.toString() : new X509Certificate(b).toString();
async function araHalka(u) {
  const { hostname, port } = new URL(u), k = hostname + ":" + (port || 443); if (ARACI.has(k)) return ARACI.get(k);
  const pem = [];
  // Yalnızca sertifikayı okumak için açılır, bu bağlantıdan veri alınıp verilmez
  let c = await new Promise((ok, ret) => { const s = tls.connect({ host: hostname, port: port || 443, servername: hostname, rejectUnauthorized: false, timeout: 30000 }, () => { const x = s.getPeerX509Certificate(); s.destroy(); ok(x); }); s.on("error", ret); s.on("timeout", () => { s.destroy(); ret(new Error("zaman aşımı")); }); });
  for (let i = 0; i < 3 && c; i++) {
    const a = (c.infoAccess || "").match(/CA Issuers - URI:(http:\/\/\S+)/); if (!a) break;
    const r = await fetch(a[1], { signal: AbortSignal.timeout(20000) }); if (!r.ok) break;
    const p = derPem(Buffer.from(await r.arrayBuffer())); pem.push(p); c = new X509Certificate(p); if (c.issuer === c.subject) break;
  }
  ARACI.set(k, pem); return pem;
}
function sabirli(u, o, ca, tur = 0, cerez = new Map()) {
  return new Promise((ok, ret) => {
    const U = new URL(u), r = (U.protocol === "http:" ? http : https).request(U, { method: o.method || "GET", headers: { ...o.headers, ...(cerez.size && { Cookie: [...cerez].map(([a, b]) => a + "=" + b).join("; ") }), "Accept-Encoding": "identity", ...(o.body && { "Content-Length": Buffer.byteLength(o.body) }) }, timeout: 45000, family: 4, agent: false, ...(ca && { ca }) }, y => {
      for (const c of y.headers["set-cookie"] || []) { const [a, ...b] = c.split(";")[0].split("="); cerez.set(a.trim(), b.join("=")); }
      if (y.statusCode >= 300 && y.statusCode < 400 && y.headers.location && tur < 5) { y.resume(); const n = new URL(y.headers.location, U); return ok(n.host === U.host ? sabirli(n.href, o, ca, tur + 1, cerez) : istek(n.href, { ...o, signal: undefined })); }
      const p = []; y.on("data", d => p.push(d)); y.on("error", ret); y.on("end", () => ok(new Response([204, 304].includes(y.statusCode) ? null : Buffer.concat(p), { status: y.statusCode, headers: [["content-type", y.headers["content-type"] || ""], ...(y.headers["set-cookie"] || []).map(c => ["set-cookie", c])] })));
    });
    r.on("timeout", () => r.destroy(Object.assign(new Error("zaman aşımı"), { code: "ZAMAN_ASIMI" }))); r.on("error", ret); if (o.body) r.write(o.body); r.end();
  });
}
export async function istek(u, o = {}) {
  try { return await fetch(u, o); }
  catch (e) {
    const n = neden(e); if (/ENOTFOUND|ERR_INVALID/.test(n)) throw new Error("adres bulunamadı: " + n);
    try { return await sabirli(u, o, ZINCIR.test(n) ? [...KOKLER(), ...await araHalka(u)] : undefined); }
    catch (e2) {
      const n2 = neden(e2); if (!ZINCIR.test(n) && ZINCIR.test(n2)) try { return await sabirli(u, o, [...KOKLER(), ...await araHalka(u)]); } catch (e3) { throw new Error(`bağlanılamadı: ${n}, ${n2}, ${neden(e3)}`); }
      throw new Error(`bağlanılamadı: ${n}, ${n2}`);
    }
  }
}

/* ---------- metin ---------- */
const buyuk = s => String(s).replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
const VARLIK = { uuml: "ü", Uuml: "Ü", ouml: "ö", Ouml: "Ö", ccedil: "ç", Ccedil: "Ç", acirc: "â", Acirc: "Â", icirc: "î", Icirc: "Î", ucirc: "û", Ucirc: "Û", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", times: "×" };
const coz = s => String(s).replace(/<[^>]+>/g, " ").replace(/&([A-Za-z]+);/g, (m, a) => VARLIK[a] || m).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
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
const EK = { "BOĞAZİÇİ ÜNİ": "İstanbul", "ORTA DOĞU TEKNİK": "Ankara", "HACETTEPE": "Ankara", "GAZİ ÜNİVERSİTESİ": "Ankara", "ATATÜRK ÜNİVERSİTESİ": "Erzurum", "KAFKAS ÜNİ": "Kars", "SÜLEYMAN DEMİREL ÜNİ": "Isparta", "MARMARA ÜNİ": "İstanbul", "BANDIRMA": "Balıkesir", "ALANYA": "Antalya", "MUNZUR": "Tunceli", "İNÖNÜ ÜNİ": "Malatya", "AKDENİZ ÜNİ": "Antalya", "GEBZE": "Kocaeli", "KARADENİZ TEKNİK": "Trabzon", "KARAMANOĞLU": "Karaman", "SELÇUK ÜNİ": "Konya", "ÇUKUROVA ÜNİ": "Adana", "NECMETTİN ERBAKAN": "Konya", "ULUSLARARASI İSLAM, BİLİM": "İstanbul", "EMİRDAĞ": "Afyonkarahisar", "BOZKÖY": "Niğde", "ZEYTİNBURNU": "İstanbul", "SAFRANBOLU": "Karabük", "GEREDE": "Bolu", "MUCUR": "Kırşehir", "BAŞYAYLA": "Karaman", "MUDURNU": "Bolu", "AKSEKİ": "Antalya", "GÜNDOĞMUŞ": "Antalya", "ULA BELED": "Muğla", "TANOBA": "Tokat", "KTO KARATAY": "Konya", "KARATAY": "Konya", "YEDİTEPE": "İstanbul", "BİRUNİ": "İstanbul", "İBN HALDUN": "İstanbul", "İSTİNYE": "İstanbul", "HALİÇ ÜNİ": "İstanbul", "BAHÇEŞEHİR ÜNİ": "İstanbul", "KOÇ ÜNİ": "İstanbul", "SABANCI ÜNİ": "İstanbul", "ÖZYEĞİN": "İstanbul", "ACIBADEM": "İstanbul", "MALTEPE ÜNİ": "İstanbul", "IŞIK ÜNİ": "İstanbul", "KADİR HAS": "İstanbul", "FATİH SULTAN MEHMET": "İstanbul", "FENERBAHÇE ÜNİ": "İstanbul", "BEZM": "İstanbul", "MEF ÜNİ": "İstanbul", "PİRİ REİS": "İstanbul", "ÜSKÜDAR ÜNİ": "İstanbul", "DOĞUŞ ÜNİ": "İstanbul", "ALTINBAŞ": "İstanbul", "BEYKOZ ÜNİ": "İstanbul", "YILDIZ TEKNİK": "İstanbul", "GALATASARAY ÜNİ": "İstanbul", "MİMAR SİNAN": "İstanbul", "TÜRK-ALMAN": "İstanbul", "SAĞLIK BİLİMLERİ ÜNİVERSİTESİ REK": "İstanbul", "BİLKENT": "Ankara", "TOBB EKONOMİ": "Ankara", "YÜKSEK İHTİSAS ÜNİ": "Ankara", "ÇANKAYA ÜNİ": "Ankara", "ATILIM ÜNİ": "Ankara", "BAŞKENT ÜNİ": "Ankara", "TED ÜNİ": "Ankara", "OSTİM": "Ankara", "UFUK ÜNİ": "Ankara", "LOKMAN HEKİM": "Ankara", "DOKUZ EYLÜL": "İzmir", "EGE ÜNİ": "İzmir", "YAŞAR ÜNİ": "İzmir", "KATİP ÇELEBİ": "İzmir", "MUDANYA": "Bursa", "ULUDAĞ": "Bursa", "KAPADOKYA": "Nevşehir", "FIRAT ÜNİ": "Elazığ", "DİCLE ÜNİ": "Diyarbakır", "HARRAN ÜNİ": "Şanlıurfa", "PAMUKKALE": "Denizli", "ONDOKUZ MAYIS": "Samsun", "ERCİYES ÜNİ": "Kayseri", "ABDULLAH GÜL": "Kayseri", "NUH NACİ": "Kayseri", "TRAKYA ÜNİ": "Edirne", "HASAN KALYONCU": "Gaziantep", "SANKO": "Gaziantep", "TOROS ÜNİ": "Mersin", "TARSUS ÜNİ": "Mersin", "ÇAĞ ÜNİ": "Mersin", "AVRASYA ÜNİ": "Trabzon" };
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
      const r = await istek(url, { ...secenek, headers: { ...KIM, ...(secenek.headers || {}) }, signal: AbortSignal.timeout(45000) });
      if (r.status >= 400) { const e = new Error(`${new URL(url).host} HTTP ${r.status}`); e.red = r.status < 500; throw e; }
      return { metin: await r.text(), cerez: (r.headers.getSetCookie?.() || []).map(c => c.split(";")[0]).join("; ") };
    } catch (e) { son = e; if (e.red) break; await bekle(ARA * 5); }   // site "hayır" diyorsa ısrar edilmez
  }
  throw new Error(son.message + (son.cause?.code ? " " + son.cause.code : ""));
}
const gizli = t => Object.fromEntries([...t.matchAll(/<input[^>]*type="hidden"[^>]*>/g)].map(m => [(m[0].match(/name="([^"]*)"/) || [])[1], coz((m[0].match(/value="([^"]*)"/) || [])[1] || "")]).filter(x => x[0]));

/* ---------- 1) Kamu İlan (elle alınmış sayfadan) ---------- */
export function sbbSatir(t) {
  const i = t.indexOf('id="nav2"'); if (i < 0) throw new Error("Kamu İlan sayfa düzeni değişmiş");
  return [...t.slice(i).matchAll(/href=['"]ilanDetay\.aspx\?kod=([^'"]+)['"][\s\S]*?alt_p1['"]>([\s\S]*?)<\/p>[\s\S]*?alt_p2['"]>([\s\S]*?)<\/p>/g)].map(m => [coz(m[2]), coz(m[3]), "ilanDetay.aspx?kod=" + m[1]]);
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

/* ---------- 3) Resmî Gazete, çeşitli ilanlar ---------- */
const RG = "https://www.resmigazete.gov.tr/ilanlar/eskiilanlar/";
const gunEkle = (t, n) => new Date(Date.parse(t) + n * 864e5).toISOString().slice(0, 10);
const iso = (g, a, y) => { a = +a || AY.findIndex(x => buyuk(x) === buyuk(a)) + 1; return a && +g <= 31 ? `${y}-${String(a).padStart(2, "0")}-${String(g).padStart(2, "0")}` : ""; };
const AYR = "(?:" + AY.join("|") + ")", TR1 = "(\\d{1,2})\\s*[./]\\s*(\\d{1,2})\\s*[./]\\s*(20\\d\\d)", TR2 = `(\\d{1,2})\\s+(${AYR})\\s+(20\\d\\d)`;
/* İlandaki son başvuru günü. Bulunamazsa "kesin: false" döner, uygulama bunu kullanıcıya söyler. */
export function sonGun(metin, yayin, gunSay = true) {
  const t = metin.replace(/[\[\]]/g, " ").replace(/\s+/g, " "), uygun = d => d && d >= yayin && d <= gunEkle(yayin, 120);
  const D = `(?:${TR1}|${TR2})`;                                    // 14.12.2026 ya da 14 Aralık 2026
  const oku = (m, i) => m[i] ? iso(m[i], m[i + 1], m[i + 2]) : m[i + 3] ? iso(m[i + 3], m[i + 4], m[i + 5]) : "";
  const ilk = re => { for (const m of t.matchAll(re)) { const d = oku(m, 1); if (uygun(d) && d >= gunEkle(yayin, 3)) return d; } return ""; };
  const sonuc = (a, s) => ({ a: a && a >= gunEkle(yayin, -3) && a <= s ? a : yayin, s, kesin: true });
  let d = ilk(new RegExp(`(?:son\\s+başvuru\\s+(?:tarihi|günü)(?:\\s+olan)?|başvuru(?:ların|nun)?\\s+bitiş\\s+tarihi|başvuru\\s+bitiş)[^.\\d]{0,45}?${D}`, "gi"));
  const aralik = () => {
    for (const b of t.matchAll(/başvuru/gi)) {
      const g = t.slice(Math.max(0, b.index - 170), b.index + 230);
      for (const m of g.matchAll(new RegExp(`${D}([^]{0,80}?)${D}`, "gi"))) {
        const a = oku(m, 1), s = oku(m, 8); if (a && uygun(s) && s > a && /başla|[dt][ae]n\b|[-–—]|\bile\b|\bil[aâ]\b/i.test(m[7])) return [a, s];
      }
      for (const m of g.matchAll(new RegExp(`(\\d{1,2})(?:\\s*[./]\\s*(\\d{1,2})|\\s+(${AYR}))?\\s*(?:[-–—]|ile|ilâ|ila)\\s*${D}`, "gi"))) {
        const s = oku(m, 4); if (!uygun(s)) continue;
        let a = iso(m[1], m[2] || m[3] || s.slice(5, 7), s.slice(0, 4)); if (a > s) a = iso(m[1], m[2] || m[3] || s.slice(5, 7), s.slice(0, 4) - 1);
        if (a && a >= gunEkle(yayin, -3)) return [a, s];
      }
    }
  };
  const ar = aralik(); if (ar && (!d || ar[1] === d)) return sonuc(...ar);
  if (d) return sonuc("", d);
  for (const b of t.matchAll(/başvuru/gi)) { const m = t.slice(b.index, b.index + 260).match(new RegExp(`${D}[^.]{0,60}?(?:kadar|sona\\s+er|sonuna)`, "i")); const k = m && oku(m, 1); if (uygun(k) && k >= gunEkle(yayin, 3)) return sonuc("", k); }
  if (gunSay) for (const m of t.matchAll(/(?:yayı[mn]\p{L}*|ilan\p{L}*)[^.]{0,120}?(?:(?<!\d)(\d{1,2})\s*(?:\([^)]{1,16}\)|\)|[’'][a-zçğıöşü]{1,4})?\s*(?:takvim\s+)?gün(?:dür|lük)?|on\s?beş(?:inci)?\s+gün(?:ü|dür|lük)?)(?!\p{L})/giu)) {
    const n = +(m[1] || 15), yer = t.slice(Math.max(0, m.index - 160), m.index + m[0].length + 90);
    if (n >= 7 && n <= 60 && /başvur/i.test(yer)) return sonuc("", gunEkle(yayin, n - 1));
  }
  return { a: yayin, s: gunEkle(yayin, 20), kesin: false };
}
const ekSil = k => k.replace(/:\s*$/, "").replace(/\s*\([^)]*\)$/, "").replace(/\s*Rektörlüğünden$/i, "").replace(/([ıiuüae])n[dt][ae]n$/, "$1").trim();
export function rgIlan(gun, dosya, metin) {
  const L = metin.split("\n").map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean), bas = [];
  L.forEach((x, i) => { if (/(ndan|nden)(\s*\([^)]*\))?\s*:$/.test(x) && x.length < 170) bas.push(i); });
  const out = [];
  bas.forEach((i, j) => {
    let kur = L[i]; if (!/(Bakanlığı|Başkanlığı|Üniversitesi|Kurum|Müdürlüğü|Ajansı|Kurulu|Belediye)/i.test(kur) && i) kur = L[i - 1] + " " + kur;
    const b = []; for (let k = i + 1; k < L.length && b.length < 4; k++) { if (/[a-zçğıöşü]{2}/.test(L[k].replace(/’n[ıiuü]n|'n[ıiuü]n/g, ""))) break; b.push(L[k]); if (/İLANI?\b|İLÂNI?\b/.test(L[k])) break; }
    let ad = b.join(" ").replace(/İLÂN/g, "İLAN"); if (!/İLAN/.test(ad) || !/ALIM|ALINACAK|ALACAK|SINAV|TEMİN/.test(ad) || /İPTAL|DÜZELTME|UZATIM|YASAKLAMA|SONUÇ|İHALE|SATIŞ/.test(ad)) return;
    const gov = L.slice(i + 1 + b.length, bas[j + 1] ?? L.length).join("\n"), il1 = (kur.match(/^(\S+)\s+İli\s+/) || [])[1];
    kur = ekSil(kur.replace(/^\S+\s+İli\s+/, "").replace(/^.*Bakanlığı\s+(?=.*(?:Genel Müdürlüğü|Başkanlığı|Komutanlığı))/, ""));
    const K = buyuk(kur), n = +(ad.match(/(?:^|\s)(\d{1,4})\s+(?:ADET\s+)?(?=[A-ZÇĞİÖŞÜ])(?!YILI|SAYILI|GRUP)/) || [])[1] || null;
    ad = ad.replace(/\s*\([^)]*\)/g, "").replace(/İLK DEFA ATANMAK ÜZERE\s*/, "").replace(/^20\d\d YILI\s*/, "").replace(/^4\/B\s+(?=SÖZLEŞMELİ)/, "").replace(K + " ", "").trim(); if (/^4\/B PERSONEL/.test(ad)) ad = ad.replace("4/B", "SÖZLEŞMELİ");
    const g = /ÖĞRETİM|ARAŞTIRMA GÖREV|AKADEMİK/.test(ad) ? "akademik" : /İŞÇİ/.test(ad) ? "isci" : /SUBAY|ERBAŞ|SÖZLEŞMELİ ER\b|ASKER/.test(ad) ? "asker" : /SÖZLEŞMELİ|4\/B/.test(ad) || /AJANS/.test(K) || /4\s*\/\s*B|\(B\)\s*fıkrası/.test(gov.slice(0, 900)) ? "sozlesmeli" : "memur";
    const t = g === "akademik" ? (/ARAŞTIRMA/.test(ad) ? "Araştırma Görevlisi" : /ÜYESİ(?! DIŞINDA)/.test(ad) ? "Öğretim Üyesi" : "Öğretim Görevlisi") : g === "isci" ? "Sürekli İşçi" : g === "asker" ? "ASKERİ PERSONEL" : g === "sozlesmeli" ? (/AJANS/.test(K) ? "Kariyer Sözleşmeli Personel" : "4/B Sözleşmeli Personel") : /YARDIMCI|KONTROLÖR|DENETÇİ|STAJYER/.test(ad) ? "A Grubu Memur (Kariyer Meslek)" : "B Grubu Memur";
    const il = ILU.get(buyuk(il1 || "")) || ilBul(K), d = sonGun(gov, gun);
    const tk = /^Öğretim Üyesi$/.test(t) ? null : ilanPoz(gov, ad);   // öğretim üyesi doktora ister, uygulama eşleştirmez
    out.push({ i: "r" + dosya.replace(/\D/g, "") + (j ? "x" + j : ""), k: K, b: ad, g, t, c: kurumTur(K), il: il ? [il] : [], n, a: d.a, s: d.s, ...(d.kesin ? {} : { tb: 1 }), u: RG + gun.slice(0, 4) + "/" + gun.slice(5, 7) + "/" + dosya, x: "rg", yg: gun, ...(tk && { tk }), tv: TEK_SURUM });
  });
  return out;
}
let PDFO; const pdfOkuyucu = () => PDFO ??= pdfKur();
async function pdfKur() {
  const K = path.join(os.tmpdir(), "atn-pdf"), M = path.join(K, "node_modules/pdfjs-dist/legacy/build/pdf.mjs");
  if (!fs.existsSync(M)) { fs.mkdirSync(K, { recursive: true }); execFileSync("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts", "--prefix", K, "pdfjs-dist@4.10.38"], { stdio: "ignore" }); }
  const L = await import(pathToFileURL(M).href);
  return async (b, hepsi) => { const d = await L.getDocument({ data: b, verbosity: 0, isEvalSupported: false, useSystemFonts: true }).promise; let s = ""; for (let i = 1; i <= d.numPages; i++) { const c = await (await d.getPage(i)).getTextContent(); s += c.items.map(x => x.str + (x.hasEOL ? "\n" : "")).join("") + "\n"; if (!hepsi && i === 1 && !/ALIM|ALINACAK|ALACAK|SINAV|TEMİN/.test(s)) break; } await d.destroy(); return s; };
}
async function rgTopla(onceki, bugun, sonGunu) {
  const out = new Map(onceki.map(o => [o.i, o])); let oku, islenen = sonGunu || "";
  const eksik = onceki.filter(o => o.tv !== TEK_SURUM && o.s >= bugun && o.yg).map(o => o.yg).sort()[0];
  let bas = sonGunu ? gunEkle(sonGunu, 1) : gunEkle(bugun, -15); if (eksik && eksik < bas) bas = eksik < gunEkle(bugun, -40) ? gunEkle(bugun, -40) : eksik;
  for (let g = bas; g <= bugun; g = gunEkle(g, 1)) {
    const kok = `${RG}${g.slice(0, 4)}/${g.slice(5, 7)}/`; await bekle(ARA);
    const r = await istek(`${kok}${g.replace(/-/g, "")}-4.htm`, { headers: KIM, signal: AbortSignal.timeout(45000) });
    if (r.status === 404) { if (g < bugun) islenen = g; continue; }   // o gün ilan bölümü yok ya da henüz çıkmadı
    if (!r.ok) throw new Error("resmigazete.gov.tr HTTP " + r.status);
    const t = new TextDecoder("windows-1254").decode(await r.arrayBuffer());
    for (const m of t.matchAll(/href="(\d{8}-4-\d+\.pdf)"/g)) {
      await bekle(ARA / 3);
      const p = await istek(kok + m[1], { headers: KIM, signal: AbortSignal.timeout(60000) }); if (p.status === 404) continue; if (!p.ok) throw new Error("resmigazete.gov.tr PDF HTTP " + p.status);
      const b = new Uint8Array(await p.arrayBuffer()); if (b.length > 3e6) continue;   // taranmış ihale/kurul kararları
      oku ??= await pdfOkuyucu(); let metin = ""; try { metin = await oku(b); } catch { continue; }
      for (const o of rgIlan(g, m[1], metin)) out.set(o.i, o);
    }
    islenen = g;
  }
  return { l: [...out.values()], islenen };
}
/* ---------- 4) Kariyer Kapısı ---------- */
const KK = "https://kariyerkapisi.gov.tr/", KKA = "https://api.kariyerkapisi.gov.tr/api/";
const kkAl = async (yol, b) => { await bekle(ARA / 2); const r = await istek(KKA + yol, { method: "POST", headers: { ...KIM, "Content-Type": "application/json" }, body: JSON.stringify(b), signal: AbortSignal.timeout(45000) }); if (!r.ok) throw new Error("kariyerkapisi.gov.tr HTTP " + r.status); return r.status === 204 ? [] : r.json(); };
const sade = x => buyuk(x).replace(/\s+/g, " ").trim();
const ATLA = /Görevde Yükselme|Yurt Dışı Eğitim|Belge Başvuru|Tercih|Yeterlik|Merkezi Yerleştirme/i;
const cumle = k => k.replace(/^TÜRKİYE CUMHURİYETİ DEVLET DEMİRYOLLARI/, "TCDD").replace(/\s*\([^)]*\)$/, "").replace(/ REKTÖRLÜĞÜ$/, "").replace(/(KURULU|KURUMU|ENSTİTÜSÜ) BAŞKANLIĞI$/, "$1").trim();
/* alt: { guid: [{unvan, ilanBaslik, kontenjanList:[{il,kontenjan}]}] } */
/* Her pozisyonun şartları: eğitim düzeyi, bölüm metni, KPSS puan türü ve en düşük puan, yaş, cinsiyet, iller.
   Kariyer Kapısı her alt ilanda şartları serbest metin olarak verir; buradan okunabilenler okunur, gerisi uygulamada "kontrol et" olur. */
const PTD = { P3: "lisans", P93: "onlisans", P94: "ortaogretim" }, POZ_SURUM = 7; // ayrıştırıcı değişince artır: pozisyonlar yeniden okunur
export function pozisyon(x) {
  const ham = String(x.ilanMetni || "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
  const kes = ham.search(/\b\d\s*\.\s*(?=Ölçme|ÖSYM|Kamu Personeli|KPSS)|Ölçme,? Seçme/), m0 = (kes > 0 ? ham.slice(0, kes) : ham).trim();
  // Uzun metinlerde öğrenim şartı sonlarda kalabiliyor: o zaman yalnız öğrenimle ilgili cümleler saklanır
  const m = (m0.length <= 3000 ? m0 : m0.split(/(?<=\.)\s|\s[-–]\s|[•●*;\n]/).filter(c => /mezun|bölüm|program|fakülte|öğrenim|lisans|ortaöğretim|\blise|tablo|tıklayınız|herhangi/i.test(c)).join(" ")).slice(0, 3000).trim();
  // "… öğrenci kaydı olmamak" gibi olumsuz şartlar düzey sanılmasın
  const k = m.toLocaleLowerCase("tr").replace(/\s[-–]\s|●/g, "\n").replace(/[^.;•*\n]*kayd[ıi]\S*\s+(?:olmamak|bulunmamak)[^.;•*\n]*/g, " ")
    .replace(/[^.;•*\n]*(?:görev yap|görevlendiril|çalıştırıl)[^.;•*\n]*/g, s => /mezun/.test(s) ? s : " "), d = new Set();
  // Ortak metin + "Özel şartlar" varsa düzeyi önce pozisyona özel kısımdan oku
  const oz = k.lastIndexOf("özel şart"), ko = oz >= 0 && /lisans|lise|ortaöğretim|ilköğretim|okur ?yazar/.test(k.slice(oz)) ? k.slice(oz) : k;
  if (/ön ?lisans/.test(ko)) d.add("onlisans");
  if (/(^|[^ö]\s|[^ön])lisans/.test(ko.replace(/ön ?lisans/g, ""))) d.add("lisans");
  if (/lise|ortaöğretim|meslek lisesi/.test(ko)) d.add("ortaogretim");
  if (/ilköğretim|ilkokul|okur ?yazar/.test(ko)) d.add("ilkogretim");
  const bk = sade(x.ilanBaslik || x.unvan).toLocaleLowerCase("tr");
  if (!d.has("lisans") && /(?:fakülte|dört yıllık|4 yıllık|lisans programı)[^.;•*\n]{0,400}mezun|mezun[^.;•*\n]{0,60}fakülte/.test(k.replace(/ön ?lisans/g, "")) || /fakülte|dört yıllık|4 yıllık|lisans programı/.test(bk.replace(/ön ?lisans/g, ""))) d.add("lisans");
  if (/ön ?lisans/.test(bk)) d.add("onlisans");
  // Metinde birden çok puan türü geçiyorsa (ör. "lisans için P3, ön lisans için P93, lise için P94") hangisinin bu pozisyona ait olduğu belli değil
  const pts = new Set([...ham.matchAll(/KPSS\s*\(?[AB]?\)?\s*P\s*(\d{1,3})|KPSS\s*P(\d{1,3})|\bP(3|93|94)\b(?= puan|,| ve| veya| ya da)/gi)].map(q => "P" + (q[1] || q[2] || q[3]))), pt = pts.size === 1 ? [...pts][0] : "";
  const ptn = +pt.slice(1), ptd = ptn === 93 ? "onlisans" : ptn === 94 ? "ortaogretim" : ptn && ptn < 90 ? "lisans" : "";
  if (ptd) { d.clear(); d.add(ptd); } // puan türü düzeyi kesin belirler: P93 ön lisans, P94 lise, P1–P48 lisans
  const min = +(ham.match(/asgari\s*(\d{2,3})/i) || ham.match(/puan[ıi]?\s*en az\s*(\d{2,3})/i) || ham.match(/en az\s*(\d{2,3})\s*(?:\(.*?\)\s*)?puan/i) || ham.match(/(\d{2,3})\s*(?:\(.*?\)\s*)?ve (?:daha )?(?:yukarı|üzeri)/i) || [])[1] || 0;
  const y = +(ham.match(/(\d{2})\s*yaşını\s*(?:doldurmamış|bitirmemiş)|(\d{2})\s*yaşından gün almamış/i) || []).slice(1).find(Boolean) || 0;
  const c = /\berkek\s+(?:olmak|aday|olması)/i.test(ham) ? "E" : /\bkadın\s+(?:olmak|aday|olması)/i.test(ham) ? "K" : "";
  const h = !/aşağıda belirtilen|programından|programlarından|programlarının|bölümünden|bölümlerinden|alanı ve dal|dalından/i.test(m) || /herhangi bir (?:lisans |ön ?lisans |önlisans )?(?:programından|bölümünden)|herhangi bir alan/i.test(m);
  const il = new Set(); let n = 0;
  for (const q of x.kontenjanList || []) { n += +q.kontenjan || 0; const yy = sade(q.il); if (/BAKANLIK MERKEZ/.test(yy)) il.add("Ankara"); else for (const w of yy.split(/[^A-ZÇĞİÖŞÜ]+/)) if (ILU.has(w)) { il.add(ILU.get(w)); break; } }
  const bos = ham.length < 40 && !/mezun|lisans|\blise|ortaöğretim|bölüm|program/i.test(ham); // şart metni yok: uygulama "ilandan oku" der, uygun demez
  return { u: sade(x.unvan || x.ilanBaslik), b: sade(x.ilanBaslik || x.unvan), n, il: [...il], d: [...d], ...(pt && { pt }), ...(min && { min }), ...(y && { y }), ...(c && { c }), ...(bos ? { bos: 1 } : { m, ...(h && { h: 1 }) }) };
}
/* Kariyer Kapısı dışındaki kaynaklar (Resmî Gazete, kurum duyuruları, TUSAŞ) pozisyon listesi vermez. İlanın tüm metni
   tek bir "ilan geneli" şartı olarak okunur: düzey, puan türü, yaş, cinsiyet ve öğrenim cümleleri. Öğrenim cümlesi olmayan
   tablo satırlarından da program adı geçenler saklanır (akademik ilanlardaki bölüm/anabilim dalı tabloları gibi). */
export const TEK_SURUM = 1;
const nrm = s => String(s).replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase().replace(/[şçğıöüâîû]/g, c => ({ ş: "s", ç: "c", ğ: "g", ı: "i", ö: "o", ü: "u", â: "a", î: "i", û: "u" })[c]);
let PANAH; const progAnahlar = () => PANAH ??= [...new Set(Object.values(PROG).flatMap(n => nrm(n).split(/\s*[\/·]\s*/).map(a => " " + a.replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim() + " ").filter(a => a.length > 7)))];
const OGR = /mezun|bölüm|program|fakülte|öğrenim|lisans|ortaöğretim|\blise|herhangi|tablo|tıklayınız|anabilim|ana bilim/i;
export function ilanPoz(metin, baslik) {
  const ham = String(metin || "").replace(/\r/g, "");
  if (ham.replace(/\s+/g, "").length < 40) return null;
  const sat = ham.split(/\n|(?<=\.)\s+(?=[A-ZÇĞİÖŞÜ0-9-•])/).map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  const pa = progAnahlar(), tut = sat.filter(x => OGR.test(x) || (x.length < 300 && (() => { const t = " " + nrm(x).replace(/[^a-z0-9]+/g, " ") + " "; return pa.some(k => t.includes(k)); })()));
  const p = pozisyon({ ilanMetni: ham.replace(/\s+/g, " "), unvan: baslik, ilanBaslik: baslik });
  delete p.h; delete p.bos; delete p.il; delete p.n;
  p.m = tut.join(" • ").slice(0, 4000); p.tm = 1;
  if (!p.m) p.bos = 1;
  return p;
}
export function kkIlan(L, alt, eski = new Map()) {
  const out = [];
  for (const o of L) {
    if (ATLA.test(o.ilanTuru) || !o.bitTarih) continue;
    const ham = sade(o.kurumAdi), K = cumle(ham); let b = sade(o.ilanBaslik); if (/ÖSYM MERKEZİ YERLEŞTİRME|SÖZLÜ SINAV|SONUÇ|İPTAL|GÖREVDE YÜKSELME/.test(b)) continue;
    for (let d = 0; d < 3; d++) for (const on of [ham, K]) if (b.startsWith(on)) b = b.slice(on.length).replace(/^['’]?(?:NDEN|NDAN|DEN|DAN)?[\s\-–—:]+/, "");
    b = b.replace(/^REKTÖRLÜĞÜ(?:[’']?N?DEN)?[\s\-–]+/, "").replace(/\s*\/ SÖZLEŞMELİ PERSONEL İLANLAR$/, "").replace(/\(?\d{1,2}[. ](?:\d{1,2}|[A-ZÇĞİÖŞÜ]+)[. ]20\d\d\)?( TARİHLİ)?/g, "").replace(/\(657 SAYILI[^)]*\)\s*/, "").replace(/^20\d\d YILI\s+/, "").replace(/\s+20\d\d$/, "").replace(/ALIMII\b/, "ALIMI").replace(/\s+/g, " ").replace(/^[\s\-–]+|[\s\-–]+$/g, "") || "PERSONEL ALIMI";
    const g = /YARDIMCI|KONTROLÖR/.test(b) ? "memur" : /İşçi/i.test(o.ilanTuru) ? "isci" : /Asker/.test(o.ilanTuru) ? "asker" : /Öğretim|Araştırma/.test(o.ilanTuru) ? "akademik" : /Sözleşmeli/.test(o.ilanTuru) ? "sozlesmeli" : "memur";
    const t = g === "memur" ? (/YARDIMCI|KONTROLÖR/.test(b) || /A Grubu/.test(o.ilanTuru) ? "A Grubu Memur (Kariyer Meslek)" : /Hakim/.test(o.ilanTuru) ? "Hakim ve Savcı" : "B Grubu Memur") : g === "asker" ? "ASKERİ PERSONEL" : g === "isci" ? "Sürekli İşçi" : g === "akademik" ? (/Araştırma/.test(o.ilanTuru) ? "Araştırma Görevlisi" : /Üyesi/.test(o.ilanTuru) ? "Öğretim Üyesi" : "Öğretim Görevlisi") : /AJANS/.test(K) ? "Kariyer Sözleşmeli Personel" : "4/B Sözleşmeli Personel";
    const e = eski.get("k" + o.guid), A = alt[o.guid], il = new Set(), kd = new Map(); let top = 0;
    for (const x of A || []) { const u = sade(x.unvan || x.ilanBaslik); for (const k of x.kontenjanList || []) { const q = +k.kontenjan || 0; top += q; kd.set(u, (kd.get(u) || 0) + q); const y = sade(k.il); if (/BAKANLIK MERKEZ/.test(y)) il.add("Ankara"); else for (const w of y.split(/[^A-ZÇĞİÖŞÜ]+/)) { if (ILU.has(w)) il.add(ILU.get(w)); if (w === "İL" && il.size) break; } } }
    const n = top || (A ? null : e?.n) || (b.match(/(\d+) ENGELLİ - (\d+)/) ? +RegExp.$1 + +RegExp.$2 : +(b.match(/(?:^|\s)(\d{1,4}) (?:ADET |KİŞİLİK )?(?!YIL|DÖNEM)[A-ZÇĞİÖŞÜ]/) || [])[1]) || null;
    const ilk = ilBul(K), iller = A ? [...il] : e?.il || [];
    out.push({ i: "k" + o.guid, k: K, b, g, t, c: kurumTur(K), il: iller.length ? iller : ilk ? [ilk] : [], n, a: o.basTarih.slice(0, 10), s: o.bitTarih.slice(0, 10), u: o.ilanTipi === 1 ? KK + "IlanDetay?i=" + o.guid : /^https:/.test(o.basvuruLinki || "") ? o.basvuruLinki : KK + "isealim", x: "kk", ...(A ? kd.size && { kd: [...kd] } : e?.kd && { kd: e.kd }), ...(A ? A.length && { pz: A.map(pozisyon), pv: POZ_SURUM } : e?.pz && { pz: e.pz, pv: e.pv }) });
  }
  return out;
}
async function kkTopla(onceki) {
  const { searchIlan: L } = await kkAl("ilan/GetIseAlimPage", { krM_ID: 0, searchText: "", il: "0", ilanTuru: "0" }); if (!Array.isArray(L)) throw new Error("kariyerkapisi.gov.tr yanıtı değişmiş");
  const e = new Map(onceki.map(o => [o.i, o])), alt = {};
  for (const o of L) if (o.ilanTipi === 1 && !ATLA.test(o.ilanTuru) && e.get("k" + o.guid)?.pv !== POZ_SURUM) try { const a = await kkAl("altilan/GetAltIlanInfoByIlanIdPublic", { ilanGuid: o.guid }); if (Array.isArray(a)) alt[o.guid] = a; } catch { /* sayı ve il sonraki turda gelir */ }
  return kkIlan(L, alt, e);
}

/* ---------- 5) Kendi sitesinde ilan veren kurumlar ---------- */
const sayfa = async (u, ad) => { await bekle(ARA); const r = await istek(u, { headers: KIM, signal: AbortSignal.timeout(45000) }); if (!r.ok) throw new Error(`${ad} HTTP ${r.status}`); return r; };
export function msbIlan(h) {
  const m = h.match(/new vis\.DataSet\((\[[^]*?\])\)/); if (!m) throw new Error("personeltemin.msb.gov.tr sayfası değişmiş");
  const M = "https://personeltemin.msb.gov.tr", yol = new Map([...h.matchAll(/(\/AnaSayfa\/DuyuruDetay\/\?id=[\w-]+)[^]{0,400}?<h3>([^]*?)<\/h3>/g)].map(x => [sade(coz(x[2])), M + x[1]]));
  return JSON.parse(m[1]).filter(o => /^\d{4}-\d\d-\d\d/.test(o.end || "")).map(o => { const b = sade(coz(o.title || o.content)).replace(/\s*\d\d\/\d\d\/\d{4} - \d\d\/\d\d\/\d{4}$/, ""); return { i: "m" + o.id, k: "MİLLİ SAVUNMA BAKANLIĞI", b, g: /MEMUR/.test(b) ? "memur" : /İŞÇİ/.test(b) ? "isci" : "asker", t: /MEMUR/.test(b) ? "B Grubu Memur" : "ASKERİ PERSONEL", c: "bakanlik", il: [], n: null, a: o.start.slice(0, 10), s: o.end.slice(0, 10), u: yol.get(b) || M + "/AnaSayfa/Teminler", x: "msb" }; }).filter(o => !/SONUÇ|GEÇİŞ|ÇAĞRI|KESİN KAYIT|ÖĞRENCİ/.test(o.b));
}
/* Sitelerin robots.txt kuralına uyulur: yasaklı yollar (ör. /kurumlar altındaki PDF'ler) okunmaz, ilan yine linkiyle gösterilir. */
const ROBOT = new Map();
export const robotKural = t => { if (/<html|<!doctype/i.test(t)) return []; const K = []; let bende = false, kural = false; for (const x of t.split(/\r?\n/)) { const m = x.replace(/#.*/, "").match(/^\s*(user-agent|disallow|allow)\s*:\s*(.*?)\s*$/i); if (!m) continue; const a = m[1].toLowerCase(); if (a === "user-agent") { if (kural) { bende = false; kural = false; } if (m[2] === "*" || /ataniyosun/i.test(m[2])) bende = true; } else { kural = true; if (bende && m[2]) K.push([a === "allow", new RegExp("^" + m[2].replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\?\$$/, "$")), m[2].length]); } } return K; };
export const robotIzin = (K, yol) => { const u = K.filter(k => k[1].test(yol)).sort((a, b) => b[2] - a[2] || b[0] - a[0])[0]; return !u || u[0]; };
async function izinli(u) {
  const { origin, pathname, search } = new URL(u);
  if (!ROBOT.has(origin)) ROBOT.set(origin, istek(origin + "/robots.txt", { headers: KIM, signal: AbortSignal.timeout(20000) }).then(r => r.ok ? r.text() : "").catch(() => "").then(robotKural));
  return robotIzin(await ROBOT.get(origin), pathname + search);
}
/* ad: kaynak kodu, k: kurum, u: duyuru sayfası, yon: tarih başlıktan önce mi ("on") sonra mı ("son"), kesin: son günü yazmayan gösterilmez, alt: başlıktaki alt kurum adı kullanılır */
const BK = "BAKANLIĞI";
export const DUYURU = [
  { ad: "diy", k: "DİYANET İŞLERİ BAŞKANLIĞI", u: "https://insankaynaklari.diyanet.gov.tr/", yon: "son" },
  { ad: "meb", k: "MİLLİ EĞİTİM " + BK, u: "https://personel.meb.gov.tr/", kesin: true },
  { ad: "sg", k: "SAHİL GÜVENLİK KOMUTANLIĞI", u: "https://www.sg.gov.tr/duyurular", yon: "on" },
  { ad: "jan", k: "JANDARMA GENEL KOMUTANLIĞI", u: "https://www.jandarma.gov.tr/duyurular", yon: "on" },
  { ad: "egm", k: "EMNİYET GENEL MÜDÜRLÜĞÜ", u: "https://www.egm.gov.tr/duyurular", yon: "on" },
  { ad: "goc", k: "GÖÇ İDARESİ BAŞKANLIĞI", u: "https://www.goc.gov.tr/duyurular", yon: "on" },
  { ad: "afa", k: "AFET VE ACİL DURUM YÖNETİMİ BAŞKANLIĞI", u: "https://www.afad.gov.tr/duyurular", yon: "on" },
  { ad: "ici", k: "İÇİŞLERİ " + BK, u: "https://www.icisleri.gov.tr/duyurular", yon: "on" },
  { ad: "adl", k: "ADALET " + BK, u: "https://www.adalet.gov.tr/" },
  { ad: "ail", k: "AİLE VE SOSYAL HİZMETLER " + BK, u: "https://www.aile.gov.tr/duyurular" },
  { ad: "cal", k: "ÇALIŞMA VE SOSYAL GÜVENLİK " + BK, u: "https://www.csgb.gov.tr/duyurular/" },
  { ad: "dis", k: "DIŞİŞLERİ " + BK, u: "https://www.mfa.gov.tr/default.tr.mfa" },
  { ad: "cev", k: "ÇEVRE, ŞEHİRCİLİK VE İKLİM DEĞİŞİKLİĞİ " + BK, u: "https://csb.gov.tr/duyurular" },
  { ad: "ktb", k: "KÜLTÜR VE TURİZM " + BK, u: "https://www.ktb.gov.tr/TR-97181/duyurular.html", kesin: true },
  { ad: "tic", k: "TİCARET " + BK, u: "https://ticaret.gov.tr/duyurular" },
  { ad: "uab", k: "ULAŞTIRMA VE ALTYAPI " + BK, u: "https://www.uab.gov.tr/duyurular/", alt: true },
  { ad: "gsb", k: "GENÇLİK VE SPOR " + BK, u: "https://gsb.gov.tr/tr/duyurular" },
  { ad: "sgk", k: "SOSYAL GÜVENLİK KURUMU", u: "https://www.sgk.gov.tr/duyuru" },
  { ad: "tei", k: "TÜRKİYE ELEKTRİK İLETİM A.Ş. (TEİAŞ)", u: "https://www.teias.gov.tr/duyurular" },
  { ad: "eua", k: "ELEKTRİK ÜRETİM A.Ş. (EÜAŞ)", u: "https://www.euas.gov.tr/duyurular", yon: "on" },
  { ad: "bot", k: "BOTAŞ", u: "https://www.botas.gov.tr/Kategori/duyurular/2" },
  { ad: "ttk", k: "TÜRKİYE TAŞKÖMÜRÜ KURUMU", u: "https://www.taskomuru.gov.tr/ttk/tumduyurular/", yon: "on" },
  { ad: "tig", k: "TARIM İŞLETMELERİ GENEL MÜDÜRLÜĞÜ (TİGEM)", u: "https://www.tigem.gov.tr/Duyuru", yon: "son" },
  { ad: "tur", k: "TÜRASAŞ", u: "https://www.turasas.gov.tr/basin/duyurular" },
  { ad: "kiy", k: "KIYI EMNİYETİ GENEL MÜDÜRLÜĞÜ", u: "https://www.kiyiemniyeti.gov.tr/haberler_duyurular", yon: "son" },
  { ad: "eti", k: "ETİ MADEN İŞLETMELERİ GENEL MÜDÜRLÜĞÜ", u: "https://www.etimaden.gov.tr/duyurular" },
  { ad: "sek", k: "TÜRKİYE ŞEKER FABRİKALARI A.Ş. (TÜRKŞEKER)", u: "https://www.turkseker.gov.tr/?ModulID=9&MenuID=52", yon: "on" },
  { ad: "tmo", k: "TOPRAK MAHSULLERİ OFİSİ", u: "https://www.tmo.gov.tr/" },
  { ad: "cay", k: "ÇAY İŞLETMELERİ GENEL MÜDÜRLÜĞÜ (ÇAYKUR)", u: "https://www.caykur.gov.tr/Pages/Duyuru/TumDuyurular.aspx" },
  { ad: "dhm", k: "DEVLET HAVA MEYDANLARI İŞLETMESİ (DHMİ)", u: "https://www.dhmi.gov.tr/Sayfalar/DuyurularListesi.aspx" },
  { ad: "ilb", k: "İLLER BANKASI A.Ş.", u: "https://www.ilbank.gov.tr/duyurular" }];
const KISI = "PERSONEL|İŞÇİ|MEMUR|SÖZLEŞMELİ|MÜHENDİS|UZMAN|MÜFETTİŞ|DENETÇİ|DENETMEN|KONTROLÖR|AVUKAT|TEKNİKER|TEKNİSYEN|HEMŞİRE|MUHASEBECİ|PİLOT|ERBAŞ|SUBAY|\\bER\\b|BEKÇİ|GÜVENLİK GÖREVLİ|ŞOFÖR|ANTRENÖR|ÖĞRETMEN|HAKİM|KADRO|KİŞİLİK|ENGELLİ|POLİS";
const ALIM = new RegExp(`(?:${KISI}).{0,70}(?:ALIM|TEMİN|ALINACA|ALACAK)|(?:UZMAN|MÜFETTİŞ|DENETÇİ|DENETMEN|KONTROLÖR)\\S* YARDIMCI\\S*.{0,40}(?:SINAV|İLAN|DUYURU)|MEMURLU\\S*.{0,30}GİRİŞ SINAV|MURAKIPLIK SINAVI|HAZIRLIK EĞİTİMİ BAŞVURU|POMEM.{0,40}BAŞVURU|PMYO.{0,40}BAŞVURU`);
const DEGIL = /SONUÇ|SONUCU|GÖREVDE YÜKSELME|[UÜ]NVAN DEĞİŞİKLİĞİ|POZİSYON DEĞİŞİKLİĞİ|YER DEĞİŞTİRME|İPTAL|YEDEK|YERLEŞTİRME|YERLEŞEN|SÖZLÜ|UYGULAMALI SINAV|MÜLAKAT|GİRİŞ BELGE|TERCİH|GEÇİŞ|İTİRAZ|KESİN|İHALE|SATIN|HİZMET[İ]? ALIM|MAL ALIM|MALZEME|EVRAK|BELGELER|HAK KAZANAN|KAZANAN|ATAMA(?:LARI|SI)|KURA(?:SI)?\b.*(?:TARİH|DUYURU)|SINAV (?:YER|TARİH)|SORU VE CEVAP|SINAV SORU|GENELGE|SIKÇA SORULAN|BAŞVURU VE SONUÇ|STAJ|ETAP|İŞE BAŞLAT|BELGE TESLİM|PUANLARI|NOTER|AÇIKLANM|CEVAP ANAHTAR/;
const AYK = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const gunler = (t, bugun) => { const tam = gunlerTam(t); if (tam.length || !bugun) return tam; return [...t.matchAll(/(?<![\d.])(\d{1,2})\s+(Oca|Şub|Mar|Nis|May|Haz|Tem|Ağu|Eyl|Eki|Kas|Ara)(?![a-zçğıöşü])/gi)].map(q => { const a = AYK.findIndex(x => buyuk(x) === buyuk(q[2])) + 1, y = +bugun.slice(0, 4), d = iso(q[1], a, y); return d > bugun ? iso(q[1], a, y - 1) : d; }); };
const gunlerTam = t => [...t.replace(/(?<!\d)(20\d\d)-(\d\d)-(\d\d)(?!\d)/g, "$3.$2.$1").matchAll(/(?<!\d)(\d{1,2})\s*[.\/\s-]\s*(0?[1-9]|1[0-2]|Oca|Şub|Mar|Nis|May|Haz|Tem|Ağu|Eyl|Eki|Kas|Ara)(?:[a-zçğıöşü]*)\s*[.\/,\s-]\s*(20\d\d)/gi)].map(q => iso(q[1], +q[2] || AYK.findIndex(a => buyuk(a) === buyuk(q[2])) + 1, q[3])).filter(Boolean);
export function duyuruListe(S, h, bugun) {
  const out = new Map(), duz = h.replace(/<(script|style|svg)[^]*?<\/\1>/gi, " ").replace(/<!--[^]*?-->/g, " "), gecerli = l => l.filter(d => d <= bugun);
  for (const m of duz.matchAll(/<a\b([^>]*?)href=["']([^"']+)["']([^>]*)>([^]*?)<\/a>/gi)) {
    if (/^(?:#|javascript|mailto|tel)/i.test(m[2])) continue;
    const ic = coz(m[4]), ttl = coz(((m[1] + m[3]).match(/title=["']([^"']+)["']/i) || [])[1] || "");
    let on = coz(duz.slice(Math.max(0, m.index - 420), m.index));
    const bos = /^(?:İNDİR|DETAY|DEVAM|DAHA FAZLA|İNCELE|TIKLAY)/.test(sade(ic)) && duz.slice(Math.max(0, m.index - 900), m.index).split(/<[^>]+>/).map(coz).filter(x => x.length > 14).pop();   // "İndir" gibi düğmelerde başlık hemen üsttedir
    let b = bos ? sade(bos) : sade((/\.\.\.|…/.test(ic) || !ic) && ttl.length > ic.length ? ttl : ic).replace(/\[\.\.\.\]/g, " ");
    b = b.replace(/DUYURU DETAYI İÇİN TIKLAYIN\.?/g, "").replace(/^[-–•\s]*/, "").replace(/^\d{1,2}[.\s]+(?:\d\d|[A-ZÇĞİÖŞÜ]{3,8})[.\s]+20\d\d(?:\s+\d\d:\d\d)?(?:\s+(?:PAZARTESİ|SALI|ÇARŞAMBA|PERŞEMBE|CUMARTESİ|CUMA|PAZAR))?\s*/, "").replace(/[\s\-–]*\(?\d{1,2}[.\s]+(?:\d\d|[A-ZÇĞİÖŞÜ]{3,8})[.\s]+20\d\d\)?(?:\s*\/?\s*\d\d:\d\d)?(?:\s+PERSONEL GENEL MÜDÜRLÜĞÜ)?$/, "").replace(/\s*(?:\.\.\.|…)$/, "").replace(/\s+/g, " ").trim();
    const ilk3 = b.split(" ").slice(0, 3).join(" "); if (ilk3.length > 8 && b.lastIndexOf(ilk3) > 0) b = b.slice(b.lastIndexOf(ilk3));   // kısaltılmış başlık + tam başlık
    if (b.length < 17 || /^PERSONEL (?:TEMİNİ|ALIM)\S*$|ALIMLARI$/.test(b) || b.length > 260 || !ALIM.test(b) || DEGIL.test(b)) continue;
    let u; try { u = new URL(coz(m[2]).trim(), S.u).href; } catch { continue; } if (!/^https?:/.test(u)) continue;
    if (bos) on = on.slice(0, on.lastIndexOf(bos) + 1 || undefined);
    const son = coz(duz.slice(m.index + m[0].length, m.index + m[0].length + 700));
    const yg = gecerli(gunler(ic + " " + ttl))[0] || (S.yon === "on" ? gecerli(gunler(on.slice(-90), bugun)).pop() : S.yon === "son" ? gecerli(gunler(son.slice(0, 260)))[0] : "") || (u.match(/_(20\d\d)_(\d\d)_(\d\d)_/) || []).slice(1, 4).join("-") || "", v = out.get(u);
    if (!v || b.length > v.b.length || !v.yg) out.set(u, { id: u, b: v && v.b.length > b.length ? v.b : b, yg: yg || v?.yg || "", u });
  }
  return [...out.values()];
}
export function duyuruIlan(S, o, metin, bugun) {
  const yg = o.yg || bugun, d = sonGun(metin || "", yg, !!o.yg), g = S.g || (/İŞÇİ/.test(o.b) ? "isci" : /ERBAŞ|SUBAY|\bER TEMİN/.test(o.b) ? "asker" : /SÖZLEŞMELİ|4\/B/.test(o.b) ? "sozlesmeli" : "memur");
  let k = S.k, b = o.b; const alt = S.alt && b.match(/^(.*?(?:GENEL MÜDÜRLÜĞÜ|BAŞKANLIĞI))(?:NE|NA|NÜN|NIN)?\s+(?:BAĞLI İŞYERLERİNE\s+)?(?:TEFTİŞ KURULU BAŞKANLIĞI\s+)?(.{12,})$/); if (alt) { k = alt[1]; b = alt[2]; }
  b = b.replace(/^T\.C\. /, ""); for (const on of [k, k.replace(/ \(.*/, "")]) if (b.startsWith(on)) b = b.slice(on.length).replace(/^['’]?(?:NA|NE|NDAN|NDEN|NIN|NİN)?[\s\-–]+/, ""); b = b.replace(/^20\d\d YILI\s+/, "") || o.b;
  const n = +(sade(metin || "").replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2").match(/TOPLAM(?:DA)?\s+(\d{1,5})\s*(?:\([^)]*\)\s*)?(?:ADET |KİŞİ|KADRO|PERSONEL|MUHASEBECİ|UZMAN|SÖZLEŞMELİ|ÖĞRETMEN|İŞÇİ)/) || b.match(/^(\d{1,4}) (?:ADET |KİŞİLİK )?(?:SÜREKLİ |DAİMİ |SÖZLEŞMELİ )?(?:İŞÇİ|PERSONEL|MEMUR|MÜHENDİS|UZMAN|AVUKAT)/) || [])[1] || null;
  const tk = ilanPoz(metin, b);
  return { i: S.ad + createHash("md5").update(o.id).digest("hex").slice(0, 8), ...(tk && { tk }), tv: TEK_SURUM, k, b, g, t: g === "asker" ? "ASKERİ PERSONEL" : g === "isci" ? "Sürekli İşçi" : g === "sirket" ? "Kamu şirketi personeli" : g === "sozlesmeli" ? "4/B Sözleşmeli Personel" : /YARDIMCI/.test(b) ? "A Grubu Memur (Kariyer Meslek)" : "B Grubu Memur", c: kurumTur(k), il: [], n, a: d.a, s: d.s, ...(d.kesin ? {} : { tb: 1 }), u: o.u, x: S.ad, yg };
}
async function duyuruTopla(S, onceki, bugun) {
  const ad = new URL(S.u).hostname; if (!await izinli(S.u)) throw new Error(ad + " otomatik okumaya kapalı (robots.txt)");
  const e = new Map(onceki.map(o => [o.u, o])), h = await (await sayfa(S.u, ad)).text(), out = []; let yeni = 0;
  if ((h.match(/<a\b/gi) || []).length < 5) throw new Error(ad + " sayfası okunamadı");
  for (const o of duyuruListe(S, h, bugun)) {
    const es = e.get(o.u); if (es && (es.tv === TEK_SURUM || es.s < bugun)) { out.push(es); continue; }
    if (es) { if (++yeni > 16) { out.push(es); continue; } }
    else if ((o.yg && o.yg < gunEkle(bugun, -60)) || ++yeni > 8) continue;
    let m = "";
    try {
      const pdfOku = async u => { if (!await izinli(u)) return ""; const b = new Uint8Array(await (await sayfa(u, ad)).arrayBuffer()); return b.length < 6e6 ? (await pdfOkuyucu())(b, true) : ""; };
      if (/\.pdf(?:$|\?)/i.test(o.u)) m = await pdfOku(o.u);
      else if (await izinli(o.u)) {
        const t = (await (await sayfa(o.u, ad)).text()).replace(/<(script|style|svg)[^]*?<\/\1>/gi, " "); m = coz(t);
        const pdf = [...t.matchAll(/href=["']([^"']+\.pdf)["'][^>]*>([^]*?)<\/a>/gi)].find(x => !/KVKK|AYDINLATMA|GİZLİLİK|ÇEREZ|POLİTİKA/.test(buyuk(coz(x[2]) + x[1])));
        if (pdf) m += "\n" + await pdfOku(new URL(coz(pdf[1]).trim(), o.u).href);
      }
    } catch { /* tarih "ilanda" diye gösterilir */ }
    const q = duyuruIlan(S, o, m, bugun); if (!q.tb || (o.yg && !S.kesin && !/UZAT/.test(q.b))) out.push(q);   // ne yayın günü ne son günü belli olan eski duyuru gösterilmez
  }
  return out;
}
/* TUSAŞ'ın kariyer sayfası: son gün sayfada açık yazıyor. Genel başvuru havuzları ilan sayılmaz. */
export function tusasIlan(h) {
  const out = new Map();
  for (const m of h.replace(/<(script|style|svg)[^]*?<\/\1>/gi, " ").matchAll(/<a\b[^>]*href=["'](https:\/\/kariyer\.tusas\.com\/ilan-detay\/([^"']+))["'][^>]*>([^]*?)<\/a>/gi)) {
    const x = m[3].match(/<h\d[^>]*>([^]*?)<\/h\d>/i), t = coz(m[3]), s = t.match(/Son başvuru:\s*([A-ZÇŞa-zçğıöşü]{3})\S*\s+(\d{1,2})\s+(20\d\d)/); if (!s) continue;
    const ay = AYK.findIndex(a => buyuk(a) === buyuk(s[1].slice(0, 3))) + 1, b = sade(x ? coz(x[1]) : (t.match(/(?:Mühendis|Teknisyen|İdari İşler)\s+(.+?)\s+(?:Ankara|Kocaeli|İstanbul|İzmir|Eskişehir)\b/) || [])[1] || ""); if (!ay || !b || /GENEL BAŞVURU|BEYİN GÖÇÜ/.test(b)) continue;
    const il = IL.filter(i => new RegExp(`(?<!\\p{L})${i}(?!\\p{L})`, "u").test(t.replace(x ? coz(x[1]) : "", ""))).slice(0, 3);
    out.set(m[2], { i: "tus" + createHash("md5").update(m[2]).digest("hex").slice(0, 8), k: "TUSAŞ", b, g: "sirket", t: "Kamu şirketi personeli", c: "diger", il, n: null, a: "", s: iso(s[2], ay, s[3]), u: m[1], x: "tus" });
  }
  return [...out.values()];
}

/* Aynı ilan birden çok kaynakta varsa en ayrıntılısı kalır */
const kAnahtar = k => buyuk(k).replace(/CUMHURBAŞKANLIĞI\s+/, "").replace(/\([^)]*\)/g, "").replace(/T\.C\.|TÜRKİYE CUMHURİYETİ|BAŞKANLIĞI|REKTÖRLÜĞÜ|GENEL MÜDÜRLÜĞÜ|İŞLETMESİ/g, "").replace(/DEVLET DEMİRYOLLARI/, "TCDD").replace(/[^A-ZÇĞİÖŞÜ]/g, "");
const BOS = /^(YILI?|DÖNEM|TEMİNİ?|ALIM|ALIMI|ALACAK|İLANI?|DUYURU|DUYURUSU|SINAVI?|SINAV|GİRİŞ|YARIŞMA|PERSONEL|ADET|MSB|VE|VEYA|İLE|EN|AZ|İÇİN)$/;
const kok = b => new Set(buyuk(b).split(/[^A-ZÇĞİÖŞÜ]+/).filter(w => w.length > 1 && !BOS.test(w)).map(w => w.slice(0, 5)));
const benzer = (a, b) => { const A = kok(a), B = kok(b), k = Math.min(A.size, B.size); return k > 0 && [...A].filter(w => B.has(w)).length / k >= .7; };
const SIRA = ["iskur", "kk", "sbb", "msb", "rg"], SR = x => { const i = SIRA.indexOf(x); return i < 0 ? 3.5 : i; };
export function rgAyikla(l) {
  const fark = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5, iskur = l.filter(o => o.x === "iskur").map(o => o.k).join(" "), al = [];
  for (const o of [...l].sort((a, b) => SR(a.x) - SR(b.x))) {
    if (o.x !== "iskur" && o.x !== "sbb" && o.g === "isci" && [/TCDD|DEMİRYOL/, /PETROL/].some(q => q.test(o.k) && q.test(iskur))) continue;   // İŞKUR'da kadro kadro var
    const ayni = al.some(v => {
      if (v.x === o.x && o.x === "rg" && v.k === o.k && v.b === o.b && v.s === o.s && v.u === o.u) return true;   // tek PDF içinde aynı başlık
      if (o.x === "rg" && v.x === "kk" && v.g === o.g && o.k.length > 12 && v.b.includes(o.k) && (o.tb || fark(v.s, o.s) <= 2)) return true;   // bakanlığın alt birimi adına verilmiş ilan
      if (v.x === o.x || kAnahtar(v.k) !== kAnahtar(o.k) || !(v.g === o.g || /AJANS/.test(v.k))) return false;
      const yakin = fark(v.s, o.s) <= 2 || (o.tb && fark(v.a, o.yg) <= 21); if (!yakin) return false;
      if (o.x === "rg") return true;
      if (SR(o.x) >= 3 || o.g === "asker") return benzer(v.b, o.b);
      return v.n && o.n ? v.n === o.n : true;
    });
    if (!ayni) al.push(o);
  }
  return al;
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
    out.push({ i: "s" + createHash("md5").update(k + b + a).digest("hex").slice(0, 10), k, b, g, t: kat || "Sözleşmeli Personel", c: kurumTur(k), il: il ? [il] : [], n, a, s, u: SBB + u, x: "sbb" });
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
  const kaynak = { ...eski.kaynak }, hata = [], l = [];
  const dene = async (ad, enAz, f) => {
    const onceki = eski.ilanlar.filter(o => o.x === ad);
    try { const y = await f(onceki); if (y.length < enAz) throw new Error(`beklenenden az ilan: ${y.length}`); l.push(...y); kaynak[ad] = { ...kaynak[ad], t: simdi.t, s: simdi.s }; console.log(`✓ ${ad}: ${y.length} ilan`); }
    catch (e) { hata.push(ad); l.push(...onceki); console.log(`::warning::${ad} okunamadı (${e.message}). Önceki ${onceki.length} ilan korundu.`); }
  };
  // İŞKUR ve MSB otomatik okumayı reddediyor (İŞKUR: "Request Rejected"); bu kaynaklar okunmaz, uygulama resmî sayfalarına bağlantı verir.
  delete kaynak.iskur; delete kaynak.msb;
  l.push(...eski.ilanlar.filter(o => o.x === "sbb"));
  await dene("kk", 5, kkTopla);
  await dene("rg", 1, async once => { const r = await rgTopla(once, simdi.t, kaynak.rg?.gun); kaynak.rg = { ...kaynak.rg, gun: r.islenen }; return r.l; });
  await dene("tus", 0, async once => { const u = "https://kariyer.tusas.com/acik-pozisyonlarimiz", h = await (await sayfa(u, "kariyer.tusas.com")).text(); if (!/ilan-detay/.test(h)) throw new Error("kariyer.tusas.com sayfası değişmiş"); const e = new Map(once.map(o => [o.i, o])), l = tusasIlan(h); for (const o of l) { const es = e.get(o.i); if (es?.tv === TEK_SURUM) { if (es.tk) o.tk = es.tk; o.tv = TEK_SURUM; continue; } try { if (!await izinli(o.u)) continue; await bekle(ARA / 2); const t = coz((await (await sayfa(o.u, "kariyer.tusas.com")).text()).replace(/<(script|style|svg)[^]*?<\/\1>/gi, " ")); const tk = ilanPoz(t, o.b); if (tk) o.tk = tk; o.tv = TEK_SURUM; } catch { /* sonraki turda */ } } return l; });
  await Promise.all(DUYURU.map(S => dene(S.ad, 0, once => duyuruTopla(S, once, simdi.t))));
  const gor = new Set(), son = rgAyikla(tekle(l)).filter(o => o.s >= simdi.t && !gor.has(o.i) && gor.add(o.i));
  fs.writeFileSync(CIKTI, yazdir(son, kaynak, ["kk", "rg"].every(x => hata.includes(x)) ? { t: eski.guncelleme, s: eski.saat } : simdi));
  console.log(`Toplam ${son.length} ilan yazıldı.`);
  // Denetim: yeni gelen ilanların pozisyonları ayrıştırılabildi mi? (kayit.log'a yazılır)
  const eskiId = new Set(eski.ilanlar.map(o => o.i)), yeni = son.filter(o => !eskiId.has(o.i));
  const poz = son.flatMap(o => (o.pz || []).map(p => ({ o, p }))), duzeysiz = poz.filter(x => !x.p.d.length && !x.p.pt), metinsiz = poz.filter(x => x.p.bos);
  const ogr = /mezun|bölüm|program|fakülte|öğrenim|lisans|ortaöğretim|\blise/i, sartsiz = poz.filter(x => !x.p.bos && !ogr.test(x.p.m || ""));
  console.log(`Denetim: ${yeni.length} yeni ilan, ${poz.length} pozisyon; düzeyi okunamayan ${duzeysiz.length}, şartı metinde olmayan ${metinsiz.length + sartsiz.length}.`);
  for (const { o, p } of [...duzeysiz, ...metinsiz, ...sartsiz].filter(x => !eskiId.has(x.o.i)).slice(0, 10)) console.log(`  kontrol: ${o.k} / ${p.u} → ${o.u}`);
  if (["kk", "rg"].every(x => hata.includes(x))) { console.log("::error::Ana kaynakların hiçbiri okunamadı."); process.exitCode = 1; }
  return son;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await calistir();
