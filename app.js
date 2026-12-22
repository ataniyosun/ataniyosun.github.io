{
"use strict";
/* ---------- yardımcılar ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kucult=s=>s.replace(/I/g,"ı").replace(/İ/g,"i").toLowerCase();
const bas=w=>w?(w[0]==="i"?"İ":w[0]==="ı"?"I":w[0].toUpperCase())+w.slice(1):w;
const KUCUK=new Set(["ve","veya","ile","için","ya","da"]);
const KORU=new Set(["KİT","TCDD","DHMİ","SGK","PTT","TRT","AFAD","BOTAŞ","MTA","DSİ","TÜİK","TİGEM","TTK","KKTC","İŞKUR","TMY","KPSS","(TPAO)","(TCDD)","4/B","(4/B)","HÜKÜMLÜ/TMY","İSU","DOKA","TÜRKAK","(TÜRKAK)","(DOKA)","TUSAŞ","TÜRASAŞ","EGM","(TEİAŞ)","(EÜAŞ)","(TİGEM)","(TÜRKŞEKER)","(ÇAYKUR)","(DHMİ)"]);
const bb=new Map();
const baslik=s=>{if(!s)return"";if(bb.has(s))return bb.get(s);
  const t=s.replace(/^T\.C\.\s*/,"").split(" ").map((w,i)=>KORU.has(w)||/\.\S/.test(w)?w:i&&KUCUK.has(kucult(w))?kucult(w):kucult(w).split("-").map(bas).join("-")).join(" ").replace(/(\S)\(/g,"$1 (").replace(/([(/])(\S)/g,(m,a,c)=>a+bas(c));
  bb.set(s,t);return t};
const TR={ş:"s",ç:"c",ğ:"g",ı:"i",ö:"o",ü:"u",â:"a",î:"i",û:"u"};
const norm=s=>kucult(String(s)).replace(/[şçğıöüâîû]/g,c=>TR[c]);
const sayi=s=>{s=String(s??"").trim().replace(",",".");return/^\d{1,3}(\.\d{1,6})?$/.test(s)&&+s>0&&+s<=100?+s:null};
const yaz=(n,h=2)=>n.toFixed(h).replace(".",",");
const AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const gunNo=t=>{const[y,a,g]=t.split("-").map(Number);return Date.UTC(y,a-1,g)/864e5};
const bugun=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
const tarih=t=>{const[y,a,g]=t.split("-").map(Number);return g+" "+AY[a-1]+" "+y};
const b=t=>`<span class="b ${t}" aria-hidden="true"></span>`;

/* ---------- sabitler ---------- */
const TERCIH={ad:"KPSS-2026/2",bas:"2026-12-17",son:"2026-12-24"};
const TUR={memur:["Memur ve sözleşmeli","4/A, 4/B, akademik ve askerî kadrolar"],isci:["İşçi","Bakanlık, belediye, üniversite ve kamu şirketleri"]};
const KENDIN=[["Bankalar ve şirketler",[["Ziraat Bankası","https://www.ziraatbank.com.tr/"],["Halkbank","https://kariyer.halkbank.com.tr/"],["VakıfBank","https://www.vakifbank.com.tr/tr/bankamiz/hakkimizda/insan-kaynaklari/kariyer"],["Merkez Bankası","https://www.tcmb.gov.tr/"],["Türk Hava Yolları","https://careers.turkishairlines.com/tr-TR/acik-pozisyonlar"],["TRT","https://kariyer.trt.net.tr/acik-pozisyonlar.html"],["PTT","https://www.ptt.gov.tr/duyurular"],["TÜRKSAT","https://www.turksat.com.tr/yetenek-yonetimi"],["MKE","https://kariyer.mke.gov.tr/ilanlar"],["HAVELSAN","https://www.havelsan.com/"],["STM","https://www.stm.com.tr/tr"],["TCDD Taşımacılık","https://www.tcddtasimacilik.gov.tr/"],["Türkiye Kömür İşletmeleri","https://www.tki.gov.tr/"]]],["Bakanlıklar ve kurumlar",[["Polis Akademisi","https://www.pa.edu.tr/duyurular"],["TÜBİTAK","https://kariyer.tubitak.gov.tr/"],["Sağlık Bakanlığı","https://yhgm.saglik.gov.tr/"],["Hazine ve Maliye Bakanlığı","https://www.hmb.gov.tr/"],["Sanayi ve Teknoloji Bakanlığı","https://www.sanayi.gov.tr/"],["Tarım ve Orman Bakanlığı","https://www.tarimorman.gov.tr/"],["Enerji Bakanlığı","https://enerji.gov.tr/"]]]];
const YER={bakanlik:"Bakanlıklar",belediye:"Belediyeler",universite:"Üniversiteler",diger:"Diğer kurumlar"};
const DUZ={lisans:["Lisans","P3","bölüm"],onlisans:["Ön lisans","P93","program"],ortaogretim:["Ortaöğretim (lise)","P94","alan"],ilkogretim:["İlkokul ya da ortaokul","",""]};
const DS=["ortaogretim","onlisans","lisans"],ONEK={lisans:"lis-",onlisans:"onl-",ortaogretim:"ort-"};
const PLAKA="Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis Osmaniye Düzce".split(" ");
const DONEM=Object.fromEntries(window.KPSS_DONEMLER.map(d=>[d.id,d]));
const PROG={};for(const[id,ad]of Object.entries(window.ATN_PROG))PROG[id]={id,ad:baslik(ad),n:norm(ad),duzey:DS.find(d=>id.startsWith(ONEK[d]))};
const progAd=p=>p.startsWith("genel-")?"Bölümüm listede yok":PROG[p]?.ad||p;

/* ---------- durum (yalnızca bu cihazda) ---------- */
const ANAHTAR="atn-v1";
const ILK=()=>({tamam:false,adim:0,tur:Object.keys(TUR),sinav:"kpss",duzey:"",puan:{},prog:[],il:[],plus:false,belge:{},sert:[],cins:"",dil:"",dogum:"",liste:[],ilan:[],bil:{tercih:true,kilavuz:true,sonuc:true}});
let S=ILK();try{S=Object.assign(S,JSON.parse(localStorage.getItem(ANAHTAR)||"{}"))}catch(e){}
["7257","7248","7247"].forEach(c=>delete S.belge[c]);
if(S.tur.includes("sozlesmeli"))S.tur=[...new Set(S.tur.map(t=>t==="sozlesmeli"?"memur":t))];
/* eski akademik / askerî / kamu şirketi seçimleri "memur ve sözleşmeli"ye ve "işçi"ye taşınır */
if(S.tur.some(t=>!["memur","isci"].includes(t))){const e=S.tur;S.tur=[...new Set(e.map(t=>t==="sirket"?"isci":["akademik","asker"].includes(t)?"memur":t))];if(e.includes("sirket"))S.tur.push("memur")}S.tur=[...new Set(S.tur)];
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(S))}catch(e){}};
const G={sekme:"ilan",donem:null,suz:"hepsi",sira:"puan",goster:30,ara:""};
const pAnahtar=()=>S.sinav==="ekpss"?"ekpss-"+S.duzey:S.duzey;
const puanim=()=>S.sinav==="yok"?null:sayi(S.puan[pAnahtar()]);
const sonDonem=()=>S.sinav==="ekpss"?"ekpss-2026":"2026-2";
const puanTuru=()=>S.sinav==="yok"?"":S.sinav==="ekpss"?"EKPSS":DUZ[S.duzey]?.[1]||"";
const osymVar=()=>!!S.duzey&&S.sinav!=="yok"&&S.duzey!=="ilkogretim";
/* bilgi vermeden gezen kişi: bütün ilanları görür, eşleşme yapılmaz */
const misafir=()=>!S.duzey||S.duzey!=="ilkogretim"&&!S.prog.length;

/* ---------- veri ---------- */
const VERI={},bekle={};
const yukle=id=>bekle[id]||(bekle[id]=new Promise((ok,ret)=>{const s=document.createElement("script");s.src="data/"+DONEM[id].dosya;
  s.onload=()=>{(window.KPSS_ARSIV||[]).splice(0).forEach(ac);ok()};s.onerror=()=>{delete bekle[id];s.remove();ret(Error("veri"))};document.head.append(s)}));
function ac(a){const Z=a.sozluk,K=a.kodlar,id=a.donem.id;Object.values(K).forEach(d=>{if(d.programlar)d.programlar=d.programlar.map(p=>p==="ort-6038-1 M"?"ort-6038-1":p)});
  VERI[id]={K,meta:Object.assign(DONEM[id],a.donem),kadro:a.kadrolar.map(r=>{const kk=r[12].split(" ").filter(c=>K[c]);const hamIl=Z.il[r[6]];
    const k={id:id+":"+r[0],kod:r[0],donem:id,duzey:DS[r[1]],kurum:baslik(Z.kurum[r[3]]),unvan:baslik(Z.unvan[r[5]]),istihdam:baslik(Z.istihdam[r[4]]),
      il:hamIl==="MERKEZ"?"Merkez":bas(kucult(hamIl.replace(/\s*\(.*$/,""))),ilce:baslik(Z.ilce[r[7]]),adet:r[11],yerlesen:r[14],taban:sayi(r[16]),tavan:sayi(r[17]),kodlar:kk,
      mez:kk.filter(c=>["genel","program","metin"].includes(K[c].tur)),belge:kk.filter(c=>K[c].tur==="belge"),info:kk.filter(c=>K[c].tur==="bilgi"),
      cins:(kk.map(c=>K[c]).find(c=>c.tur==="cinsiyet")||{}).deger||"",birim:typeof r[19]==="string"?baslik(r[19]):"",not:r[20]!=null&&Z.not?Z.not[r[20]]:""};
    k.genis=[k.duzey,norm(k.kurum),norm(k.unvan),k.il].join("|");k.tam=k.genis+"|"+norm(k.ilce)+"|"+[...kk].sort().join();return k})};
  IX=null}
let IX=null;
const dizin=()=>{if(IX)return IX;IX=new Map;for(const v of Object.values(VERI))for(const k of v.kadro){if(!IX.has(k.genis))IX.set(k.genis,[]);IX.get(k.genis).push(k)}return IX};
/* aynı kurum + unvan + ildeki önceki dönemler; birebir olanlar (ilçe ve nitelik kodları da aynı) ayrı işaretlenir */
const gecmis=k=>(dizin().get(k.genis)||[]).filter(x=>DONEM[x.donem].sira<DONEM[k.donem].sira&&x.taban).map(x=>({k:x,tam:x.tam===k.tam})).sort((a,c)=>DONEM[c.k.donem].sira-DONEM[a.k.donem].sira||c.tam-a.tam);
/* karşılaştırılan taban: kadronun kendi sonucu, yoksa birebir aynı kadronun son sonucu */
const esas=k=>{if(k.taban)return{t:k.taban,d:k.donem};const g=gecmis(k).find(x=>x.tam);return g?{t:g.k.taban,d:g.k.donem}:null};
/* tercihi süren dönemde kadronun kendi tabanı yok: birebir aynısı, o da yoksa en yakın tarihli benzeri gösterilir */
const acikDonem=id=>DONEM[id].tamamlandi===false;
const olcu=k=>{const e=esas(k);if(e)return e;if(!acikDonem(k.donem))return null;const g=gecmis(k)[0];return g?{t:g.k.taban,d:g.k.donem,benzer:true}:null};

/* ---------- uygunluk ---------- */
/* 2026/2 kılavuzu bu kodlarda günü gününe doğum tarihi veriyor: [en erken, en geç] */
const YASKOD={"2026-2":{7303:["","2005-12-24"],7304:["","2005-12-24"],7315:["1996-12-17",""],7328:["1996-12-17",""]}};
const kodYas=(k,c)=>{const x=YASKOD[k.donem]?.[c];if(!x||!parseInt(S.dogum))return 0;const[en,ec]=x,y=S.dogum.slice(0,4),t=tamDogum();if(en&&(t?S.dogum<en:y<en.slice(0,4))||ec&&(t?S.dogum>ec:y>ec.slice(0,4)))return-1;return t||(y!==en.slice(0,4)&&y!==ec.slice(0,4))?1:0};
function bak(k){
  if(k.duzey!==S.duzey)return null;const K=VERI[k.donem].K,es=[];
  for(const c of k.mez){const d=K[c];for(const p of S.prog){
    if(d.tur==="genel"){if(d.duzey===S.duzey)es.push({c,p})}
    else if(d.tur==="program"){if(d.program===p||(d.programlar||[]).includes(p))es.push({c,p})}
    else if(PROG[p]&&d.duzey===S.duzey){const n=PROG[p].n;if((d.tam||[]).some(t=>n.split(" / ").includes(t))||(d.anahtar||[]).some(t=>n.includes(t)))es.push({c,p,metin:true})}}}
  if(!es.length)return null;
  const belge=k.belge.map(c=>{const ys=kodYas(k,c);return{c,ys,d:ys<0?"yok":S.belge[c]||""}});
  const cins=!k.cins?"":!S.cins?"kontrol":S.cins===k.cins?"var":"yok";
  const yok=belge.some(x=>x.d==="yok")||cins==="yok";
  const metin=es.every(x=>x.metin);
  const eksik=belge.filter(x=>!x.d).length+(cins==="kontrol")+metin;
  return{k,es,belge,cins,metin,durum:yok?"yok":eksik?"kontrol":"uygun",eksik}}
/* ---------- açık ilanlar ---------- */
const ILAN=window.ATN_ILAN,BOL=ILAN.bolumler.map(([ad,d,ids])=>({ad:baslik(ad),d,ids:new Set(ids)}));
/* Vakıf (özel) üniversiteleri devlet kadrosu vermez; ilanları listeden çıkarılır. */
const VAKIF=/\b(atilim|bahcesehir|baskent|beykent|bezmialem|bilkent|biruni|cag universitesi|cankaya|dogus|fenerbahce|halic|hasan kalyoncu|isik universitesi|ibn haldun|arel|atlas|istanbul aydin|beykoz|istanbul bilgi|esenyurt|galata|gedik|gelisim|istanbul kent|istanbul kultur|medipol|nisantasi|okan|rumeli|sabahattin zaim|saglik ve sosyal bilimler|topkapi|yeni yuzyil|istanbul ticaret|istinye|izmir ekonomi|kadir has|kapadokya|koc universitesi|kto karatay|lokman hekim|maltepe|mef universitesi|nuh naci yazgan|ostim teknik|ozyegin|piri reis|sabanci|ted universitesi|tobb ekonomi|toros|ufuk universitesi|uskudar|yasar universitesi|yeditepe|yuksek ihtisas|mudanya|antalya belek|antalya bilim|alanya universitesi|avrasya|kocaeli saglik ve teknoloji|tinaztepe|demiroglu|acibadem|altinbas|ankara medipol|ankara bilim|adiguzel|konya gida|sanko|final universitesi|istanbul 29 mayis|ibn sina|izmir kavram)\b/;
/* Türler yalnızca "Memur ve sözleşmeli" ve "İşçi". Akademik, askerî ve kamu şirketi alımları statüsüne göre bu ikisine dağılır;
   asıl türü i.alt’ta kalır. */
ILAN.ilanlar.forEach(i=>{if(i.g==="sozlesmeli"){i.g="memur";i.soz=true}
  if(i.g==="akademik"&&VAKIF.test(norm(i.k)))i.vakif=true;
  if(["akademik","asker","sirket"].includes(i.g)){i.alt=i.g;const t=norm(i.b+" "+(i.k||""));i.g=/isci/.test(t)?"isci":i.alt==="sirket"&&!/sozlesmeli|memur/.test(t)?"isci":"memur";if(i.g==="memur"&&/sozlesmeli/.test(t))i.soz=true}i.kurum=baslik(i.k);i.ad=baslik(i.b);i.ara=norm(i.kurum+" "+i.b+" "+i.il.join(" ")+" "+(i.ic||""))});
/* resmî kaynaklardan en eski okunanın saati: liste olduğundan yeni görünmesin */
const guncel=x=>{const k=ILAN.kaynak||{},a=(x?[k[x]]:[k.kk,k.rg]).filter(Boolean).sort((a,c)=>a.t+a.s<c.t+c.s?-1:1)[0]||{t:ILAN.guncelleme,s:ILAN.saat};return tarih(a.t)+", "+a.s};
const acikIlan=()=>{const g=bugun();return ILAN.ilanlar.filter(i=>!i.vakif&&gunNo(i.s)>=g)};
const basladi=i=>!i.a||gunNo(i.a)<=bugun();
/* "36 yaşından gün almamış": 35. yaş günü sınırdır. Son başvuru günü sınırdan önceyse 1. İlanlar yılbaşını da esas alabildiği için,
   ancak 1 Ocak'ta bile sınır geçilmişse -1; arada kalan ya da tarihi eksik olan kişi elenmez, 0 */
const tamDogum=()=>/^\d{4}-\d\d-\d\d$/.test(S.dogum);
const yasBak=i=>{if(!i.yas)return 1;const y=parseInt(S.dogum);if(!y)return 0;const s=/^\d{4}/.test(i.s||"")&&!i.tb?i.s:"",yil=s?+s.slice(0,4):new Date().getFullYear(),f=yil-y;
  if(!tamDogum()||!s)return f<=i.yas-2?1:f>i.yas?-1:0;const sinir=y+ +i.yas-1+S.dogum.slice(4);return s<sinir?1:sinir<`${(i.a||s).slice(0,4)}-01-01`?-1:0};
/* Pozisyon bazında eşleşme (Kariyer Kapısı alt ilanları). Her pozisyonun eğitim düzeyi, bölüm metni, puan türü ve
   en düşük puanı, yaş, cinsiyet ve illeri ayrı ayrı denetlenir. {ok:false,neden} uymuyor · {ok:true,durum,bol,not} uyuyor */
const PTD={P3:"lisans",P93:"onlisans",P94:"ortaogretim"},DAD={lisans:"Lisans",onlisans:"Ön lisans",ortaogretim:"Lise",ilkogretim:"İlköğretim"};
const benimDuzey=()=>new Set([S.duzey,...S.prog.map(x=>PROG[x]?.duzey)].filter(Boolean));
/* Bölüm adı eşleştirme. Bir programın birden çok adı olabilir ("İŞLETME / İŞLETMECİLİK", "İKTİSAT (AÇIKÖĞRETİM)"):
   her ad ayrı aranır. Metinde uzun adlar önce bulunur ve silinir; böylece "Sosyal Hizmet" içindeki "Sosyal",
   "İşletme Mühendisliği" içindeki "İşletme" ayrıca eşleşmez. Virgül ve noktalama sınır sayılır.
   "Elektrik, Elektronik ve Bilgisayar Mühendisliği" gibi ortak ekli listeler açılır. */
const progAnah=n=>[...new Set(String(n).split(/\s*[\/·]\s*/).map(a=>a.replace(/\([^)]*\)/g," ").replace(/[^a-z0-9]+/g," ").trim()).filter(a=>a.length>3))].map(a=>" "+a+" ");
let ANAHLAR=null;
const anahlar=()=>ANAHLAR||(ANAHLAR=[...new Set(Object.values(PROG).flatMap(x=>x&&x.n?progAnah(x.n):[]))].sort((a,b)=>b.length-a.length));
const metinHazirla=m=>{let t=" "+norm(m).replace(/(?:\S+\s+){1,3}bakanlig\S*/g," ").replace(/fen\W*edebiyat|fen ve edebiyat/g," | ").replace(/[,;:()\[\]•.\/\n]+/g," | ").replace(/[^a-z0-9|]+/g," ").replace(/\s+/g," ")+" ";
  return t.replace(/((?:[a-z]+ ){1,2}\| (?:(?:[a-z]+ ){1,2}\| )*(?:[a-z]+ ){1,2}(?:ve|veya|ile) )((?:[a-z]+ ){1,2})(muhendisligi|ogretmenligi|teknolojisi|programi) /g,(a,on,son,ek)=>a+on.split(/ \| | ve | veya | ile /).map(x=>x.trim()).filter(x=>x&&!/ (?:muhendisligi|ogretmenligi)$/.test(x)).map(x=>"| "+x+" "+ek+" ").join("")+"| ")};
const progBul=m=>{let t=metinHazirla(m);const r=new Set();for(const k of anahlar())if(t.includes(k)){r.add(k);t=t.split(k).join(" | ")}return r};
/* Yalnızca öğrenim şartı anlatan cümlelere bakılır; "…Fakültesinde görev yapacaktır", "güvenlik soruşturması",
   "… alanında deneyim" gibi cümlelerdeki kelimeler bölüm sanılmasın. */
const cumleler=m=>String(m||"").split(/\s[-–]\s|[•●*;\n]|\.\s|\s(?:[a-zçğıöşü]|\d{1,2})[-)]\s/i);
const ogrenimCumle=m=>cumleler(m).filter(c=>/mezun|bölüm|program|fakülte|öğrenim|lisans|ortaöğretim|\blise/i.test(c)&&(/mezun/i.test(c)||!/görev yap|görevlendiril|çalıştırıl|daire başkanlığ|hastanes|deneyim|tecrübe/i.test(c))).join(" | ");
const BOS_AD=new Set([" diger "," personel "," model "," uretim "," yabanci dil "]);
const progBul2=m=>{const r=progBul(m);for(const k of BOS_AD)r.delete(k);return r};
const HERKES=[/herhangi bir\s+(?:lisans|ön ?lisans|önlisans|yükseköğretim|ortaöğretim|lise|bölüm|program|alan|fakülte|okul)/i,
  /(?:ön ?lisans|lisans)\s+düzeyinde\s+eğitim\s+veren\s+(?:yükseköğretim kurumlarının\s+)?(?:bölüm|program)\S*[^.]{0,150}mezun/i];
const GENEL=/(?:ortaöğretim|lise(?: ve dengi)?|ön ?lisans|lisans)(?:\s+(?:kurumlarından|kurumu|okulundan|okul|ve dengi|\([^)]*\))){0,3}\s+mezunu?\s+olmak/i;
/* "İktisadi ve idari bilimler / siyasal bilgiler fakültelerinden" diyen ilanlar bu fakültelerin tüm bölümlerini kabul eder */
const IIBF=["iktisat","isletme","maliye","kamu yonetimi","siyaset bilimi ve kamu yonetimi","uluslararasi iliskiler","siyaset bilimi ve uluslararasi iliskiler","calisma ekonomisi ve endustri iliskileri","ekonometri","ekonomi","uluslararasi ticaret","uluslararasi ticaret ve isletmecilik","uluslararasi ticaret ve finans","uluslararasi isletmecilik","bankacilik ve finans","finans ve bankacilik","isletme yonetimi","yonetim bilisim sistemleri","siyaset bilimi","uluslararasi isletme yonetimi","saglik yonetimi","insan kaynaklari yonetimi","ekonomi ve finans","uluslararasi finans","bankacilik","finans","isletme enformatigi","isletme ekonomisi","kamu yonetimi ve siyaset bilimi"].map(x=>" "+x+" ");
const fakulteEk=(m,r)=>{for(const c of cumleler(m)){const t=norm(c);if(/fakulte/.test(t)&&/iktisadi ve idari bilimler|siyasal bilgiler/.test(t))for(const k of IIBF)r.add(k)}return r};
const PPA=new WeakMap();
/* Cümlenin hangi düzey için "herkes" dediği: "herhangi bir ortaöğretim…" yalnız lise mezunlarına açıktır */
const cumleDuzey=c=>/ortaöğretim|\blise/i.test(c)?"ortaogretim":/ön ?lisans|önlisans/i.test(c)?"onlisans":/lisans|fakülte|yükseköğretim/i.test(c)?"lisans":"*";
/* İlan geneli (Kariyer Kapısı dışı) metinlerde birden çok kadro olur: "herkese açık" cümleler düzeyine göre, bölüm adları tümüyle okunur. */
function bolumBakGenel(p){const m=p.m||"",C=cumleler(m),herD=new Set(C.map((c,i)=>HERKES.some(x=>x.test(c))&&!/aşağıda belirtilen|aşağıdaki/i.test(c)?cumleDuzey(c)!=="*"?cumleDuzey(c):cumleDuzey((C[i-1]||"")+" "+(C[i-2]||"")):"").filter(Boolean)),ar=fakulteEk(m,progBul2(m));
  if(!herD.size&&!ar.size)for(const c of C)if(GENEL.test(c)&&!/ilgili|aşağıda|tablo/i.test(c))herD.add(cumleDuzey(c));
  if(herD.size||ar.size)return{herD,ar};return{belirsiz:1,neden:DISTABLO.test(m)?"Bölüm listesi ayrı bir tabloda, ilandan kontrol et":"Bölüm şartını okuyamadık, ilandan kontrol et"}}
function bolumBak(p){if(PPA.has(p))return PPA.get(p);if(p.tm){const r=bolumBakGenel(p);PPA.set(p,r);return r}const m=p.m||"",dis=DISTABLO.test(m);let r;
  if(cumleler(m).some(c=>HERKES.some(x=>x.test(c))&&!/aşağıda belirtilen|aşağıdaki/i.test(c)))r={her:1};
  else{const arM=fakulteEk(m,progBul2(p.tm?m:ogrenimCumle(m))),arB=progBul2(p.b||""),bKul=arB.size>=3||/mezun|bölüm|lisans|mühendis|öğretmen/i.test(p.b||"");
    if(dis){const ar=new Set([...arB]);r=ar.size&&bKul?{ar,dis:1}:{belirsiz:1,neden:"Bölüm listesi ayrı bir tabloda, ilandan kontrol et"}}
    else if(arM.size)r={ar:bKul?new Set([...arM,...arB]):arM};
    else if(cumleler(m).some(c=>GENEL.test(c)&&!/ilgili|aşağıda|tablo/i.test(c)))r={her:1};
    else if(arB.size&&bKul)r={ar:arB};
    else r={belirsiz:1,neden:"Bölüm şartını okuyamadık, ilandan kontrol et"}}
  PPA.set(p,r);return r}
const progMetinde=(m,d)=>{const r=progBul(m);return S.prog.map(x=>PROG[x]).filter(x=>x&&(!d.length||d.includes(x.duzey))).find(x=>progAnah(x.n).some(k=>r.has(k)))};
/* KPSS puan türü varsa düzeyi o belirler: P3 lisans, P93 ön lisans, P94 lise */
const ptDuzey=pt=>{const n=+String(pt||"").replace(/^P/,"");return!n?null:n===93?"onlisans":n===94?"ortaogretim":n<90?"lisans":null};
const pozDuzey=p=>ptDuzey(p.pt)?[ptDuzey(p.pt)]:p.d||[];
/* Bölüm listesi ilan metninde değil de ayrı bir tabloda/bağlantıda ise "yok" demeyiz, kontrol isteriz. */
const DISTABLO=/tablo[\s-]*\d*\s*['’]?\s*(?:de|da|te|ta|nin|nın|in|ın)?\s+(?:belirtilen|yer alan)|tıklayınız|ilan bilgileri tablosunda/i;
function pozBak(i,p){
  if(S.il.length&&p.il.length&&!p.il.some(x=>S.il.includes(x)))return{ok:false,neden:"Seçtiğin illerde yok"};
  const bd=benimDuzey(),pd=pozDuzey(p);if(pd.length&&!pd.some(x=>bd.has(x)))return{ok:false,neden:pd.map(x=>DAD[x]).join(" ya da ")+" mezunu istiyor"};
  if(p.c&&S.cins&&S.cins!==p.c)return{ok:false,neden:p.c==="E"?"Yalnızca erkek aday alıyor":"Yalnızca kadın aday alıyor"};
  const not=[];
  if(p.y){const ya=yasBak({...i,yas:p.y});if(ya<0)return{ok:false,neden:`${p.y} yaş sınırını geçiyorsun`};if(ya===0)not.push(`${p.y} yaşından gün almamış olman gerek`)}
  if(p.pt){if(S.sinav==="yok")return{ok:false,neden:`KPSS ${p.pt} puanı istiyor`};
    const lv=ptDuzey(p.pt)||S.duzey,pu=sayi(S.puan[(S.sinav==="ekpss"?"ekpss-":"")+lv]);
    if(S.sinav==="ekpss")not.push(`KPSS ${p.pt} puanı istiyor`);else if(pu&&p.min&&pu<p.min)return{ok:false,neden:`En az ${p.min} KPSS ${p.pt} puanı istiyor`};else if(!pu)not.push(`En az ${p.min||50} KPSS ${p.pt} puanın olmalı`)}
  if(p.c&&!S.cins)not.push(p.c==="E"?"Yalnızca erkek aday alıyor":"Yalnızca kadın aday alıyor");
  let bol="";
  if(p.bos)return{ok:false,belirsiz:1,neden:"Şartları ilan metninde yazılı, oradan oku"};
  /* Bölüm: önce "herhangi bir …" gibi herkese açık ifadeler, sonra öğrenim cümlelerindeki ve başlıktaki program adları.
     Program adı bulunamıyorsa ve genel bir "… mezunu olmak" da yoksa "uygun" denmez, kontrol istenir. */
  const bb=bolumBak(p),bdz=benimDuzey();
  if(bb.her||bb.herD&&(bb.herD.has("*")||[...bb.herD].some(x=>bdz.has(x))))bol=" ";
  else if(bb.herD&&!bb.ar.size)return{ok:false,neden:"Bu ilan senin düzeyin için bölüm şartı yazmıyor"};
  else if(bb.belirsiz)return{ok:false,belirsiz:1,neden:bb.neden};
  else if(!S.prog.length)not.push("Bölüm şartı var, profiline bölümünü ekle");
  else{const e=S.prog.map(x=>PROG[x]).find(x=>x&&progAnah(x.n).some(k=>bb.ar.has(k)));
    if(!e)return bb.dis?{ok:false,belirsiz:1,neden:"Bölüm listesi ayrı bir tabloda, ilandan kontrol et"}:{ok:false,neden:"Bölümün aranan bölümler arasında yok"};bol=e.ad}
  return{ok:true,durum:not.length?"kontrol":"uygun",bol:bol.trim(),not}}
const ekA=n=>{const s=n%100===0&&n?"ü":n%10===0?{10:"u",20:"si",30:"u",40:"ı",50:"si",60:"ı",70:"i",80:"i",90:"ı"}[n%100]:{1:"i",2:"si",3:"ü",4:"ü",5:"i",6:"sı",7:"si",8:"i",9:"u"}[n%10];return`${n}’${s}`};
/* "Sana göre" listesine yalnızca şartı okunabilen ilanlar girer. Pozisyonu ya da bölüm listesi olmayan ve hiçbir
   şartı eşleşmeyen ilanlar (çoğu belediye ve Resmî Gazete duyurusu) "Tüm ilanlar"da kalır. */
function ilanBak(i){const r=ilanBak0(i);return r&&!r.top&&r.durum==="kontrol"&&!r.bol?null:r}
const belirsizIlan=i=>{const r=ilanBak0(i);return!!r&&!r.top&&r.durum==="kontrol"&&!r.bol};
/* null: sana göre değil · uygun: aranan bölümlerden birindensin · kontrol: şartı ilandan okumak gerek */
function ilanBak0(i){
  if(misafir())return null;
  if(!S.tur.includes(i.g))return null;
  if(i.oz==="hukumlu"||i.oz==="engelli"&&S.sinav!=="ekpss")return null;
  if(S.il.length&&i.il.length&&!i.il.some(x=>S.il.includes(x)))return null;
  if((i.alt==="akademik"||/^A Grubu/.test(i.t))&&S.duzey!=="lisans")return null;
  if(/LİSE MEZUNU|LİSANS MEZUNU/.test(i.b)&&S.duzey==="ilkogretim")return null;
  if(i.t==="Öğretim Üyesi")return null;   // doktora ister; profilde sorulmuyor
  /* Pozisyon listesi olmayan kaynaklar (Resmî Gazete, kurum duyuruları, TUSAŞ): ilanın tamamı tek şart gibi okunur. */
  if(i.tk){const q=pozBak(i,{...i.tk,il:i.il,n:i.n});if(!q.ok)return q.belirsiz?{durum:"kontrol",bol:"",not:[q.neden]}:null;
    return{durum:"kontrol",bol:q.bol||"Her bölümden alıyor",not:[...q.not,"İlanda birden çok kadro olabilir, sana uyanı ilandan kontrol et"]}}
  if(i.pz&&i.pz.length){const sn=i.pz.map(p=>({p,r:pozBak(i,p)})),uy=sn.filter(x=>x.r.ok);if(!uy.length)return null;
    const t=uy.find(x=>x.r.durum==="uygun")||uy[0],not=[...t.r.not];if(i.kap==="il"||i.kap==="ilce")not.push(`${i.kap==="ilce"&&i.ic?baslik(i.ic):i.il[0]||"İlan yeri"} içinde oturuyor olman gerek`);
    return{durum:uy.some(x=>x.r.durum==="uygun")&&!(i.kap==="il"||i.kap==="ilce")?"uygun":"kontrol",bol:t.r.bol,not,poz:uy.length,top:i.pz.length,sn}}
  const not=[];let bol="";
  if(i.y==="kpss"){const p=puanim();if(S.sinav==="yok"||S.duzey==="ilkogretim"||S.sinav==="kpss"&&p&&p<60)return null;if(S.sinav==="ekpss")not.push("KPSS puanı istiyor")}
  if(i.bl&&i.bl.length){const e=i.bl.map(x=>BOL[x]).find(x=>S.prog.some(p=>x.ids.has(p)));if(!e)return null;bol=e.ad}
  else if(i.en&&!/İlk/.test(i.en)&&S.duzey==="ilkogretim")return null;
  if(i.y==="kpss"&&S.sinav==="kpss"&&!puanim())not.push("KPSS puanının en az 60 olması gerek");
  const ya=yasBak(i);if(ya<0)return null;
  if(i.kap==="il"||i.kap==="ilce")not.push(`${i.kap==="ilce"&&i.ic?baslik(i.ic):i.il[0]||"İlan yeri"} içinde oturuyor olman gerek`);
  if(ya===0)not.push(tamDogum()?`Yaş sınırına çok yakınsın (${i.yas}), hangi tarihe bakıldığını ilandan oku`:`${i.yas} yaşından gün almamış olman gerek`);
  return{durum:bol&&!not.length?"uygun":"kontrol",bol,not}}
const ilanDurum=(i,r)=>r&&r.top?`${r.top} pozisyondan ${ekA(r.poz)} sana uygun`+(r.durum==="kontrol"&&r.not[0]?". "+r.not[0]:""):r?r.bol?`Bölümün aranıyor: ${r.bol}`+(r.not.length?". "+r.not[0]:""):r.not[0]||"Şartlarını ilandan kontrol et":i.oz==="engelli"?"Engelli adaylar için":i.oz==="hukumlu"?"Eski hükümlü ve TMY adayları için":i.bl&&i.bl.length&&S.tur.includes(i.g)?"Seçtiğin bölüm ya da il uymuyor":"Seçimlerine uymuyor";
/* ---------- Plus: ücretsiz sürümde uygunluk yalnızca bir ilanda ve bir kadroda açık ---------- */
try{const q=new URLSearchParams(location.search).get("plus");if(q!==null){S.plus=q==="1";localStorage.setItem(ANAHTAR,JSON.stringify(S))}}catch(e){}
const plus=()=>!!S.plus;
const serbestIlan=()=>{const l=sanaIlan().filter(x=>basladi(x.i)).sort((a,c)=>(a.r.durum==="uygun"?0:1)-(c.r.durum==="uygun"?0:1)||!!c.r.bol-!!a.r.bol||(a.i.s<c.i.s?-1:1));return l[0]?.i.i};
const ilanGor=i=>plus()||i.i===serbestIlan();
const KILIT=`<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
const plusKart=(n,ne)=>`<button class="plusKart" data-plus><span class="kilit">${KILIT}</span><span><small>Atanıyosun Plus</small><strong>${n} ${ne} daha seni bekliyor</strong><span>Şart şart uygunluk, geçmiş tabanlar ve sana özel bildirimler</span></span><span class="plusGit">Plus ile gör</span></button>`;
const sanaIlan=()=>acikIlan().map(i=>({i,r:ilanBak(i)})).filter(x=>x.r);
const ilanYer=(i,hepsi)=>i.il.length?esc(!hepsi&&i.il.length>3?`${i.il[0]}, ${i.il[1]} ve ${i.il.length-2} il daha`:i.il.join(", "))+(i.ic&&!/MERKEZ/.test(i.ic)&&norm(i.ic)!==norm(i.il[0])?" / "+esc(baslik(i.ic)):""):"Yeri ilanda yazıyor";
/* karttaki çizgi: yalnızca gerçekten bakılan şartlar; yeşil uyuyor, turuncu ilandan bakılacak */
const ilanSart=(i,r)=>{const l=[];if(!r)return l;const p=puanim();if(i.il.length&&S.il.length)l.push(1);if(i.bl&&i.bl.length)l.push(1);else if(i.en)l.push(1);
  if(i.y==="kpss")l.push(S.sinav==="kpss"&&p>=60?1:0);if(i.kap==="ulke")l.push(1);if(i.kap==="il"||i.kap==="ilce")l.push(0);if(i.yas)l.push(yasBak(i)>0?1:0);if(i.x!=="iskur"||!l.length)l.push(0);return l.sort((a,c)=>c-a)};
const cizgi=l=>`<span class="cizgi" aria-hidden="true">${l.map(x=>`<i class="${x===1?"e":x===-1?"h":""}"></i>`).join("")}</span>`;
const etiket=d=>`<span class="etiket ${d}">${d==="uygun"?"Uygun":d==="yok"?"Uymuyor":"Kontrol et"}</span>`;
const yaprak=i=>{const g=bugun(),ac=!basladi(i);if(i.tb&&!ac)return`<span class="yaprak bos2" aria-hidden="true"><small>Son gün</small><b>?</b></span>`;const[,a,n]=(ac?i.a:i.s).split("-").map(Number);return`<span class="yaprak ${!ac&&gunNo(i.s)-g<=7?"yakin":""}" aria-hidden="true"><small>${AY[a-1].slice(0,3)}</small><b class="num">${n}</b></span>`};
const kalanYazi=i=>{const g=bugun();if(!basladi(i)){const a=gunNo(i.a)-g;return["acilacak",a===1?"Yarın açılıyor":a+" gün sonra açılıyor"]}if(i.tb)return["","Son günü ilanda yazıyor"];const k=gunNo(i.s)-g;return[k<=7?"yakin":"",k===0?"Bugün son gün":k===1?"Yarın son gün":k+" gün kaldı"]};
const ilanSatir=({i,r})=>{const[c,t]=kalanYazi(i);return`<button class="ilan" data-ilan="${esc(i.i)}">${yaprak(i)}<span class="ic"><span class="kurum">${esc(i.kurum)}</span><h3>${esc(i.ad)}</h3><span class="kucuk">${ilanYer(i)}${i.n&&!/^\d/.test(i.b)?`, ${i.n} kişi`:""}${F.tur?"":", "+(i.g==="memur"?i.soz?"sözleşmeli":"memur":TUR[i.g][0].toLocaleLowerCase("tr"))}</span>${r&&ilanGor(i)?cizgi(ilanSart(i,r))+(r.bol||r.not.length?`<span class="neden">${esc(ilanDurum(i,r))}</span>`:""):""}<span class="altsatir"><span class="kalan ${c}">${t}</span>${S.ilan.some(x=>x.i===i.i&&x.b)?`<span class="etiket uygun">Başvurdun</span>`:r?ilanGor(i)?etiket(r.durum):`<span class="etiket kilitli">${KILIT}Plus</span>`:""}</span></span></button>`};
const ilTamam=k=>!S.il.length||S.il.includes(k.il)||k.il==="Merkez";
const eslesen=id=>!VERI[id]?[]:VERI[id].kadro.filter(ilTamam).map(bak).filter(Boolean);
const gecerli=id=>eslesen(id).filter(r=>r.durum!=="yok");

/* ---------- küçük parçalar ---------- */
const bilgiVer=m=>{const e=$("#bilgi");e.textContent=m;e.hidden=false;clearTimeout(bilgiVer.z);bilgiVer.z=setTimeout(()=>e.hidden=true,2600)};
const yuzde=p=>Math.max(0,Math.min(100,(p-50)*2));
function cetvel(k){const p=puanim(),h0=gecmis(k),ht=h0.filter(x=>x.tam),g=ht.length||!acikDonem(k.donem)?ht:h0,e=k.taban;let h="";for(let i=50;i<=100;i+=10)h+=`<i style="left:${yuzde(i)}%"></i>`;
  g.slice(0,4).forEach(x=>h+=`<i class="t" style="left:${yuzde(x.k.taban)}%"></i>`);if(e)h+=`<i class="t son" style="left:${yuzde(e)}%"></i>`;if(p)h+=`<i class="s" style="left:${yuzde(p)}%"></i>`;
  return`<div class="cetvel" aria-hidden="true">${h}</div>`}
function fark(k){const e=olcu(k),p=puanim();if(!e)return`<span>${acikDonem(k.donem)?"Geçmiş tabanı yok, ilk kez açılıyor olabilir":"Taban puan oluşmamış"}</span>`;
  const ad=DONEM[e.d].kisaAd.replace("KPSS-","").replace("2026-EKPSS","2026").replace("2025-EKPSS","2025");
  let s=`<span>${e.benzer?"Benzer kadro, ":""}${esc(ad)} tabanı <b class="num">${yaz(e.t)}</b></span>`;if(p){const f=p-e.t;s+=Math.abs(f)<.005?`<b class="num">Tabanla aynı</b>`:`<b class="num ${f<0?"alti":""}">${yaz(Math.abs(f))} puan ${f<0?"altındasın":"üstündesin"}</b>`}return s}
const kisaSart=(r)=>{const K=VERI[r.k.donem].K,a=r.belge.filter(x=>!x.d).map(x=>K[x.c].kisa||"Ek şart");if(r.cins==="kontrol")a.unshift(r.k.cins==="E"?"Yalnızca erkek":"Yalnızca kadın");if(r.metin)a.unshift("Mezuniyet şartı");return a};
const durumYazi=r=>r.durum==="uygun"?"Şartları karşılıyorsun":r.durum==="yok"?"Bir şartı karşılamıyorsun":"Kontrol et: "+(a=>a.slice(0,2).join(", ")+(a.length>2?` ve ${a.length-2} şart daha`:""))(kisaSart(r));
const yerYazi=k=>`<b>${esc(k.il)}</b>${k.ilce&&norm(k.ilce)!==norm(k.il)?" / "+esc(k.ilce):""}, ${k.adet} kişi`;
const listede=id=>S.liste.some(x=>x.id===id);
const kadroSart=r=>[r.metin?0:1,...(r.cins?[r.cins==="var"?1:r.cins==="yok"?-1:0]:[]),...r.belge.map(x=>x.d==="var"?1:x.d==="yok"?-1:0)].sort((a,c)=>c-a);
function kart(r){const k=r.k;return`<article class="kadro"><button data-ac="${esc(k.id)}"><span class="kurum">${esc(k.kurum)}</span><span class="ust2"><h3>${esc(k.unvan)}</h3>${etiket(r.durum)}</span><p class="yer">${yerYazi(k)}</p>${cizgi(kadroSart(r))}${r.durum==="uygun"?"":`<p class="neden">${esc(durumYazi(r))}</p>`}${cetvel(k)}<div class="puanlar">${fark(k)}</div></button>
  <div class="ekle"><button class="ikinci ${listede(k.id)?"var":""}" data-ekle="${esc(k.id)}">${listede(k.id)?"Listende":"Listeme ekle"}</button></div></article>`}

/* ---------- açılış ---------- */
const IK=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const RESIM={memur:"M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",isci:"M4 16a8 8 0 0 1 16 0M2.500 16h19v3h-19zM10 8.300V12M14 8.300V12",akademik:"M2 9l10-5 10 5-10 5zM6 11.500V16c3 3 9 3 12 0v-4.500M22 9v6",asker:"M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4",sirket:"M3 20V10l6 3.500V10l6 3.500V5h6v15zM7 17h2M12 17h2M17 17h1",
 kpss:"M6 3h12v18H6zM9 8h2M9 12h2M9 16h2M14 8h1M14 12h1M14 16h1",ekpss:"M12 5.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM12 6v7h5l2 6M9 10a5.500 5.500 0 1 0 6 8",yok:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
 ilkogretim:"M4 20l1-5L16 4l4 4L9 19zM13 7l4 4",ortaogretim:"M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6",onlisans:"M2 9l10-5 10 5-10 5zM6 11.500V16c3 3 9 3 12 0v-4.500",lisans:"M3 10l9-6 9 6zM6 10v7M12 10v7M18 10v7M3 20h18"};
let aramaMetni="",tumIl=false;
const sayacYaz=()=>{const id=sonDonem(),say=(n,t,c)=>`<span class="say ${c}"><b class="num">${n}</b> ${t}</span>`;if(misafir())return say(acikIlan().filter(i=>S.tur.includes(i.g)).length,"açık ilan","");
  const l=sanaIlan(),o=osymVar()&&VERI[id]?gecerli(id).length:null;return say(l.length,"ilan sana göre","uygun")+(o===null?"":say(o,"ÖSYM kadrosu","mavi"))};
const secBtn=(on,veri,ad,alt="",res="")=>`<button class="sec" aria-pressed="${on}" ${veri}>${res?`<span class="resim">${IK(RESIM[res])}</span>`:""}<span class="ad">${ad}${alt?`<small>${alt}</small>`:""}</span>${b(on?"dolu":"")}</button>`;
const progSonuc=()=>{const q=norm(aramaMetni.trim()),w=q.split(/\s+/).filter(Boolean);if(q.length<2)return`<p class="kucuk">En az 2 harf yaz. Çift diploman varsa hepsini ekleyebilirsin.</p>`;
  const puan=n=>n===q||n.split(" / ").includes(q)?0:n.startsWith(q)?1:n.split(/[\s/·(-]+/).some(x=>x.startsWith(q))?2:3;
  const l=Object.values(PROG).filter(p=>p.duzey===S.duzey&&w.every(x=>p.n.includes(x))).sort((a,c)=>puan(a.n)-puan(c.n)||a.ad.localeCompare(c.ad,"tr"));
  return(l.slice(0,40).map(p=>secBtn(S.prog.includes(p.id),`data-prog="${p.id}"`,esc(p.ad),"Kod "+esc(p.id.replace(/^\w+-/,"").replace(/--$/,"")))).join("")||`<p>Bu adla bir ${DUZ[S.duzey][2]} bulamadım. Daha kısa yazmayı dene.</p>`)+(l.length>40?`<p class="kucuk">${l.length-40} sonuç daha var, biraz daha yaz.</p>`:"")};
const cipler=(a,ad,veri)=>a.length?`<div class="cipler">${a.map(x=>`<button class="cip" ${veri}="${esc(x)}" aria-label="${esc(ad(x))} seçimini kaldır">${esc(ad(x))} <span aria-hidden="true">×</span></button>`).join("")}</div>`:"";
const progSecici=()=>`<input class="ara" id="progAra" type="search" autocomplete="off" aria-label="Bölüm ara" placeholder="Örneğin ${S.duzey==="lisans"?"işletme":S.duzey==="onlisans"?"büro yönetimi":"bilişim"}" value="${esc(aramaMetni)}"><div id="progCip">${cipler(S.prog,progAd,"data-prog")}</div><div class="sonuclar" id="progSonuc">${progSonuc()}</div>${secBtn(S.prog.includes("genel-"+S.duzey),`data-prog="genel-${S.duzey}"`,"Listede yok","Yalnızca bölüm ayırmayan kadroları gösterir")}`;
const ilSecici=()=>`${secBtn(!S.il.length,'data-il=""',"Tüm Türkiye")}<div class="iller">${PLAKA.map((x,i)=>[x,i+1]).sort((a,c)=>a[0].localeCompare(c[0],"tr")).map(([x,n])=>`<button class="sec" data-il="${x}" aria-pressed="${S.il.includes(x)}">${b(S.il.includes(x)?"dolu":"")}<span>${x}</span></button>`).join("")}</div>`;
const EHLIYET=[["6506","B","Otomobil, kamyonet"],["6510","C","Kamyon"],["6511","CE","Tır, çekici"],["6512","D1","Minibüs"],["6514","D","Minibüs, otobüs"],["6516","G","İş makinesi"]],EHK=EHLIYET.map(x=>x[0]);
/* üst sınıf alttakini de gösterebilir: işaretlenmeyen alt sınıf "yok" sayılmaz, boş kalır */
const ICINDE={6510:["6506"],6511:["6506","6510"],6512:["6506"],6514:["6506","6512"]};
const ORTAK={6225:"Bilgisayar işletmenliği sertifikası",6551:"Özel güvenlik kimlik kartı",6297:"Kalorifer ateşçiliği sertifikası",6251:"Doğalgaz kalorifer ateşçiliği sertifikası"};
/* kadrolarda koduyla aranan sertifikalar: seçilince doğrudan eşleşir */
const KODLU={...ORTAK,6205:"Aşçılık sertifikası",7163:"C sınıfı iş güvenliği uzmanlığı",7165:"B sınıfı iş güvenliği uzmanlığı",7183:"STCW denizcilik belgeleri",7184:"Telsiz operatörü (GOC ya da ROC)",7187:"Usta gemici belgesi",7205:"Avukatlık ruhsatı",7229:"EKAT, yüksek gerilimde çalışma izni",7263:"İki programlama dili belgesi",7267:"Sunucu işletim sistemi belgesi",7271:"Java ve J2EE belgesi",7273:"SQL ya da PL/SQL belgesi",7277:"Linux belgesi",7279:"Cisco ağ belgesi",7283:"Web tasarımı belgesi",7284:"ASP.NET ve C# belgesi",7288:"Spring Framework belgesi",7289:"Hibernate ORM belgesi",7290:"C# belgesi"};
const TAKMA={6205:"aşçı aşçılık ahçı",6551:"özel güvenlik kartı silahlı silahsız güvenlik görevlisi",6225:"bilgisayar operatörlüğü meb",6297:"kaloriferci",6251:"kaloriferci",7165:"isg",7163:"isg"};
/* sık alınan diğer sertifikalar: aramada çıkar, profile yazılır, bugünkü kadrolarda kodu yok */
const SERTGRUP={"Güvenlik ve acil durum":"Özel güvenlik kimlik kartı|Can kurtarma (cankurtaran)|Havuz suyu operatörlüğü|İlk yardımcı sertifikası|İlk yardım eğitmenliği|Yangın söndürme eğitimi|Arama ve kurtarma|Dalgıçlık belgesi|Sivil savunma eğitimi|Güvenlik kamerası (CCTV) operatörlüğü|X-ray cihazı operatörlüğü","Sürücülük ve iş makinesi":"SRC 1 belgesi|SRC 2 belgesi|SRC 3 belgesi|SRC 4 belgesi|SRC 5 belgesi|Psikoteknik belgesi|ADR tehlikeli madde sürücülüğü|ÜDY, ODY taşımacılık belgesi|Forklift operatörlüğü|İş makinesi operatörlüğü|Vinç operatörlüğü|Kule vinç operatörlüğü|Ekskavatör operatörlüğü|Beko loder operatörlüğü|Greyder operatörlüğü|Dozer operatörlüğü|Silindir operatörlüğü|Mobil vinç operatörlüğü|Platform operatörlüğü|Transpalet operatörlüğü|Traktör ve tarım makineleri|Drone (İHA) pilotluğu|Köprülü vinç operatörlüğü","Mutfak ve hizmet":"Aşçılık sertifikası|Aşçı yardımcılığı|Pastacılık|Ekmek ve fırıncılık|Hijyen eğitimi|Garsonluk|Barista|Kasaplık|Bulaşıkhane görevlisi|Kat hizmetleri (kat görevlisi)|Temizlik görevlisi sertifikası|Çay ocağı ve servis görevlisi|Resepsiyon görevlisi|Çamaşırhane ve ütü|Bina görevlisi (kapıcılık)","Teknik ve bakım":"Kalorifer ateşçiliği sertifikası|Doğalgaz kalorifer ateşçiliği sertifikası|Buhar kazanı işletmenliği|Kazan dairesi operatörlüğü|Doğalgaz tesisatçılığı|Sıhhi tesisatçılık|Elektrik tesisatçılığı|EKAT, yüksek gerilimde çalışma izni|Elektrik pano montajı|Jeneratör bakımı|Kaynakçılık|Çelik kaynakçılığı|Gaz altı (MIG-MAG) kaynakçılığı|Argon (TIG) kaynakçılığı|Boru kaynakçılığı|Klima bakım ve onarım|Soğutma ve iklimlendirme|Asansör bakım ve onarım|Asansör yetkili kişi belgesi|Hidrolik ve pnömatik|PLC programlama|CNC operatörlüğü|Torna ve freze|Makine bakımcılığı|Oto bakım ve onarım|Oto elektrikçiliği|LPG ve CNG sistemleri|Boyacılık|Alçı ve alçıpan|Duvarcılık|Betonarme demirciliği|Ahşap kalıpçılık|İskele kurulumu|Seramik ve fayans döşeme|Marangozluk ve mobilya|PVC ve alüminyum doğrama|Isı yalıtımı|Yüksekte çalışma eğitimi|Güneş enerjisi sistemleri|Su arıtma tesisi operatörlüğü|Atıksu arıtma tesisi operatörlüğü|Su ve kanalizasyon şebeke işçiliği|Patlayıcı madde ateşleyicisi","İş güvenliği":"A sınıfı iş güvenliği uzmanlığı|B sınıfı iş güvenliği uzmanlığı|C sınıfı iş güvenliği uzmanlığı|İşyeri hekimliği|Diğer sağlık personeli (işyeri hemşireliği)|Temel iş sağlığı ve güvenliği eğitimi|Risk değerlendirme|Çevre görevlisi belgesi|Enerji yöneticiliği","Sağlık ve bakım":"Hasta kabul işlemleri|Tıbbi sekreterlik|Hasta ve yaşlı bakımı|Evde bakım|Engelli bakımı|Refakatçilik|Acil tıp teknisyenliği sertifikası|Yoğun bakım hemşireliği|Diyaliz sertifikası|Ameliyathane hemşireliği|Acil bakım hemşireliği|Sterilizasyon|Çocuk yoğun bakım hemşireliği|Yenidoğan yoğun bakım hemşireliği|Palyatif bakım|Evde sağlık hizmetleri|Aile danışmanlığı|Bağımlılık danışmanlığı|Masörlük|Medikal cihaz satış elemanlığı|Optisyenlik|Laboratuvar teknikerliği|Biyolojik ajan ve enfeksiyon kontrolü","Eğitim ve çocuk":"Çocuk gelişimi ve eğitimi|Çocuk bakıcılığı|Oyun odası ablalığı|Oyun terapisi|Usta öğreticilik|Pedagojik formasyon|Eğiticinin eğitimi|Rehber ve psikolojik danışmanlık eğitimi|Özel eğitim (otizm, öğrenme güçlüğü)|Dil ve konuşma eğitimi|İşaret dili|Kur’an kursu öğreticiliği|Hafızlık belgesi|Antrenörlük belgesi|Yüzme antrenörlüğü|Fitness antrenörlüğü|Hakemlik belgesi|Masal anlatıcılığı|Öğrenci koçluğu|Arapça|İngilizce kurs belgesi|Almanca kurs belgesi","Büro ve yönetim":"Yönetici asistanlığı|Büro yönetimi|Resmî yazışma kuralları|Protokol ve yazışma kuralları|Arşivcilik ve dosyalama|EBYS (elektronik belge yönetimi)|F klavye bilgisayar kullanımı|Diksiyon|Halkla ilişkiler|Çağrı merkezi elemanlığı|İnsan kaynakları|Bordro ve özlük işleri|Ön muhasebe|Bilgisayarlı muhasebe|Logo programı|Luca programı|Mikro programı|SMMM ruhsatı|Dış ticaret ve gümrük|Gümrük müşavir yardımcılığı|Satın alma ve ihale mevzuatı|Depo ve stok yönetimi|Lojistik|Kasiyerlik|Satış danışmanlığı|Emlak danışmanlığı|Gayrimenkul değerleme (SPK)|Sigortacılık (SEGEM)|Arabuluculuk|Bilirkişilik|Uzlaştırmacılık|Avukatlık ruhsatı|Proje yönetimi|Kalite yönetimi (ISO 9001)|İç denetçilik","Bilgisayar ve tasarım":"Bilgisayar işletmenliği sertifikası|Microsoft Office|İleri Excel|Bilgisayar bakım ve onarım|Ağ ve sistem yöneticiliği|Cisco ağ belgesi|Sunucu işletim sistemi belgesi|Linux belgesi|Siber güvenlik|Veri analizi|Yapay zekâ eğitimi|Python programlama|C# belgesi|ASP.NET ve C# belgesi|Java ve J2EE belgesi|Spring Framework belgesi|Hibernate ORM belgesi|SQL ya da PL/SQL belgesi|İki programlama dili belgesi|Web tasarımı belgesi|Mobil uygulama geliştirme|Robotik kodlama|Grafik tasarım|Photoshop ve Illustrator|AutoCAD|SolidWorks|3ds Max|SketchUp|Coğrafi bilgi sistemleri (CBS)|Video kurgu ve montaj|Fotoğrafçılık|Kameramanlık|Sosyal medya uzmanlığı|Dijital pazarlama|E-ticaret","Tarım ve hayvancılık":"Bahçıvanlık|Peyzaj ve budama|Sera işçiliği|Arıcılık|Mantar yetiştiriciliği|Meyve ve sebze yetiştiriciliği|Sürü yönetimi elemanı (çobanlık)|Büyükbaş hayvan bakımı|Küçükbaş hayvan bakımı|Kanatlı hayvan yetiştiriciliği|Süt sağımı ve hijyeni|Suni tohumlama|Bitki koruma ürünü uygulayıcılığı|Biyosidal ürün (ilaçlama) uygulayıcılığı|Ormancılık ve ağaç kesimi|Motorlu testere kullanımı|Avcılık eğitimi","Denizcilik":"STCW denizcilik belgeleri|Usta gemici belgesi|Gemici belgesi|Telsiz operatörü (GOC ya da ROC)|Amatör denizci belgesi|Kısa mesafe telsiz operatörlüğü (KMT)","Güzellik ve el sanatları":"Kuaförlük|Berberlik|Güzellik uzmanlığı|Cilt bakımı|Kalıcı makyaj|Dikiş ve giyim|Makineci (tekstil)|Moda tasarımı|Nakış ve el sanatları|Halı ve kilim dokuma|Takı tasarımı|Seramik ve çömlekçilik|Ebru, hat ve tezhip|Ahşap oyma|Çiçek düzenleme|Bağlama ve müzik eğitimi","Ustalık ve yeterlilik":"Ustalık belgesi|Kalfalık belgesi|MYK mesleki yeterlilik belgesi|İşyeri açma belgesi|Turist rehberliği kokartı"};
const KODBUL=Object.fromEntries(Object.entries(KODLU).map(([c,a])=>[a,c])),DIGERSERT=Object.values(SERTGRUP).flatMap(x=>x.split("|")).filter(x=>!KODBUL[x]);
const YDS={7107:"A",7109:"B",7113:"D",7115:"E"},DIGERDIL=["6909","6953","6957"],DILK=[...Object.keys(YDS),...DIGERDIL];
const DIL=[["yok","Puanım yok"],["A","İngilizce 90 - 100"],["B","İngilizce 80 - 89"],["C","İngilizce 70 - 79"],["D","İngilizce 60 - 69"],["E","İngilizce 50 - 59"],["baska","Başka bir dil"]];
const CALIS=["7257","7248","7247"];
/* bu dönemde bölümüne uyan kadrolarda her belgenin kaç kez istendiği */
const belgeSay=()=>{const v=VERI[sonDonem()],n={};if(v&&osymVar())v.kadro.map(bak).forEach(x=>x&&x.k.belge.forEach(c=>n[c]=(n[c]||0)+1));return n};
const sertifikalar=()=>{const K=VERI[sonDonem()]?.K||{},n=belgeSay(),a=new Set(Object.keys(ORTAK));for(const c in n)if(!EHK.includes(c)&&!DILK.includes(c)&&/sertifika|belge|kart|ruhsat|deneyim/i.test(K[c]?.kisa||""))a.add(c);
  return[...a].map(c=>[c,KODLU[c]||K[c]?.kisa,n[c]||0]).sort((x,y)=>y[2]-x[2])};
const hicbiri=l=>l.every(c=>S.belge[c]==="yok"),etki=n=>n?`Bu dönem ${n} kadronda isteniyor`:"";
function cokluSec(l,c){const on=l.filter(x=>S.belge[x]==="var"),bos=hicbiri(l);if(c)degis(on,c);l.forEach(x=>delete S.belge[x]);
  if(!c){if(!bos)l.forEach(x=>S.belge[x]="yok")}else if(on.length)l.forEach(x=>{if(on.includes(x))S.belge[x]="var";else if(!on.some(o=>ICINDE[o]?.includes(x)))S.belge[x]="yok"});kaydet()}
let sertAra="",sertHepsi=false;
const SIKSERT=["Aşçılık sertifikası","Havuz suyu operatörlüğü","Can kurtarma (cankurtaran)","Hijyen eğitimi","İlk yardımcı sertifikası","SRC 2 belgesi","SRC 4 belgesi","Psikoteknik belgesi","Forklift operatörlüğü","İş makinesi operatörlüğü","Kaynakçılık","Elektrik tesisatçılığı","Temizlik görevlisi sertifikası","Hasta kabul işlemleri","Tıbbi sekreterlik","Hasta ve yaşlı bakımı","Çocuk gelişimi ve eğitimi","Pedagojik formasyon","Microsoft Office","F klavye bilgisayar kullanımı"];
const sertKod=()=>[...new Set([...sertifikalar().map(x=>x[0]),...Object.keys(KODLU)])].filter(c=>S.belge[c]==="var");
const sertAd=()=>[...sertKod().map(c=>KODLU[c]||sertifikalar().find(x=>x[0]===c)[1]),...S.sert];
const sertCevap=()=>S.sert.length>0||sertKod().length>0||hicbiri(sertifikalar().map(x=>x[0]));
/* koda bağlı olan S.belge'ye, diğerleri S.sert'e yazılır; seçim varsa listedeki seçilmeyenler "yok" olur */
function sertSec({kod,ad}){const l=sertifikalar().map(x=>x[0]),tum=[...new Set([...l,...Object.keys(KODLU)])],bos=hicbiri(l)&&!S.sert.length&&!sertKod().length;let on=sertKod();
  if(kod)degis(on,kod);else if(ad)degis(S.sert,ad);else{on=[];S.sert=[]}
  tum.forEach(c=>delete S.belge[c]);on.forEach(c=>S.belge[c]="var");
  if(kod||ad?on.length||S.sert.length:!bos)l.forEach(c=>S.belge[c]||(S.belge[c]="yok"));sertAra="";kaydet()}
const sertListe=()=>{const l=sertifikalar(),n=Object.fromEntries(l.map(x=>[x[0],x[2]])),q=norm(sertAra.trim().replace(/\s+/g," ")),w=q.split(" ").filter(Boolean);
  if(q.length<2)return secBtn(!S.sert.length&&!sertKod().length&&hicbiri(l.map(x=>x[0])),'data-sertifika=""',"Sertifikam yok")+l.map(([c,a,k])=>secBtn(S.belge[c]==="var",`data-sertifika="${c}"`,esc(a),etki(k))).join("")+(()=>{const dug=x=>{const c=KODBUL[x];return c&&c in n?"":`<button ${c?`data-sertifika="${c}"`:`data-sertad="${esc(x)}"`} aria-pressed="${c?S.belge[c]==="var":S.sert.includes(x)}">${esc(x)}</button>`},grup=(ad,l)=>{const h=l.map(dug).join("");return h?`<h2 class="grup">${ad}</h2><div class="uclu">${h}</div>`:""};
    return(sertHepsi?Object.entries(SERTGRUP).map(([a,l])=>grup(a,l.split("|"))).join(""):grup("Sık alınan sertifikalar",SIKSERT))+`<button class="ikinci" data-serthepsi>${sertHepsi?"Daha az göster":"Bütün sertifikaları göster"}</button>`})();
  const uy=a=>w.every(x=>norm(a).includes(x)),kod=Object.entries({...Object.fromEntries(l.map(x=>[x[0],x[1]])),...KODLU}).filter(([c,a])=>uy(a+" "+(TAKMA[c]||""))),dig=[...new Set([...DIGERSERT,...S.sert])].filter(uy),ham=sertAra.trim().replace(/\s+/g," ").slice(0,60),yeni=bas(ham),
  /* koda bağlı sertifika bulunduysa elle ekleme çıkmaz: yoksa kişi eşleşmeyen kopyayı seçer */
  ayni=kod.length&&w.length>1||w.length===1&&kod.length+dig.length>0||[...kod.map(x=>x[1]),...dig].some(a=>norm(a)===q);
  return kod.map(([c,a])=>secBtn(S.belge[c]==="var",`data-sertifika="${c}"`,esc(a),etki(n[c])||"KPSS kadrolarında aranıyor")).join("")+dig.slice(0,12).map(a=>secBtn(S.sert.includes(a),`data-sertad="${esc(a)}"`,esc(a))).join("")+(ayni?"":`<button class="sec" data-sertad="${esc(yeni)}"><span class="resim">${IK("M12 5v14M5 12h14")}</span><span class="ad">“${esc(yeni)}” ekle<small>Listede yoksa kendin ekle</small></span></button>`)};
const sertCip=()=>{const k=sertKod(),a=sertAd();return a.length?`<div class="cipler">${a.map((x,i)=>`<button class="cip" ${i<k.length?`data-sertifika="${k[i]}"`:`data-sertad="${esc(x)}"`} aria-label="${esc(x)} seçimini kaldır">${esc(x)} <span aria-hidden="true">×</span></button>`).join("")}</div>`:""};
function dilSec(v){S.dil=S.dil===v?"":v;DILK.forEach(c=>delete S.belge[c]);if(S.dil){for(const c in YDS)S.belge[c]=/^[A-E]$/.test(S.dil)&&S.dil<=YDS[c]?"var":"yok";if(S.dil==="yok")DIGERDIL.forEach(c=>S.belge[c]="yok")}kaydet()}
const uclu=(c,d,l)=>`<div class="uclu">${l.map(([v,ad])=>`<button data-belge="${c}" data-v="${v}" aria-pressed="${d===v}">${ad}</button>`).join("")}</div>`;
const yillar=()=>{const y=new Date().getFullYear();return Array.from({length:56},(_,i)=>y-15-i)},dt=()=>S.dogum.split("-");
const dogumSec=()=>{const[y="",a="",g=""]=dt(),son=new Date(+y||2000,+a||1,0).getDate(),o=(v,ad,x)=>`<option value="${v}" ${v===x?"selected":""}>${ad}</option>`,iki=n=>String(n).padStart(2,"0"),sec=(id,ad,l)=>`<label><span class="kucuk">${ad}</span><select class="donem" id="${id}"><option value="">Seç</option>${l}</select></label>`;
  return sec("dgGun","Gün",Array.from({length:son},(_,i)=>o(iki(i+1),i+1,g)).join(""))+sec("dgAy","Ay",AY.map((x,i)=>o(iki(i+1),x,a)).join(""))+sec("dgYil","Yıl",yillar().map(x=>o(""+x,x,y)).join(""))};
const dogumYaz=()=>{const[y,a,g]=dt();return!y?"":tamDogum()?`${+g} ${AY[a-1]} ${y}`:y};
const kpssli=()=>S.sinav==="kpss"&&S.duzey!=="ilkogretim";
const puanCetvel=()=>{const p=puanim();return`<div class="cetvel" aria-hidden="true">${[50,60,70,80,90,100].map(x=>`<i style="left:${yuzde(x)}%"></i><em style="left:${yuzde(x)}%">${x}</em>`).join("")}${p?`<i class="s" style="left:${yuzde(p)}%"></i>`:""}</div>`};
const YARDIM={tur:"Sadece seçtiğin türdeki ilanları gösteririz.",sinav:"KPSS ve EKPSS kadroları ayrıdır. Sınava girmediysen puan istemeyen alımlara bakarız.",duzey:"İlanlar ve kadrolar mezuniyet düzeyine göre ayrılır.",puan:"Kadroların geçmiş taban puanlarıyla karşılaştırmak için. Bazı ilanlar en az 60 puan ister.",bolum:"Çoğu kadro belli bölümleri ister. Birden fazla diploman varsa hepsini ekle.",ehliyet:"Şoför ve operatör kadroları ehliyet sınıfı ister.",sertifika:"Bazı kadrolar belge ister: özel güvenlik kartı, bilgisayar sertifikası gibi.",dil:"Bazı kadrolar YDS ya da denk bir dil puanı ister.",kisi:"Bazı ilanlarda yaş sınırı var, bazı kadrolar yalnızca erkek ya da kadın alıyor.",il:"Bildirimleri ve ilan sırasını bu illere göre ayarlarız."};
const SORUETK={tur:"İş tercihin",sinav:"Sınav bilgilerin",duzey:"Eğitim bilgilerin",puan:"Sınav bilgilerin",bolum:"Eğitim bilgilerin",ehliyet:"Belgelerin",sertifika:"Belgelerin",dil:"Yabancı dil",kisi:"Kişisel bilgilerin",il:"Çalışmak istediğin yer"};
const SORU=[
  ["tur",()=>["Ne tür iş arıyorsun?","Birden fazla seçebilirsin.",Object.entries(TUR).map(([k,d])=>secBtn(S.tur.includes(k),`data-tur="${k}"`,d[0],d[1],k)).join("")]],
  ["sinav",()=>["Hangi sınava girdin?","Girmediysen sağ üstten “Atla”ya bas, puan istemeyen alımlara bakalım.",secBtn(S.sinav==="kpss",'data-sinav="kpss"',"KPSS","Lisans, ön lisans ve lise","kpss")+secBtn(S.sinav==="ekpss",'data-sinav="ekpss"',"EKPSS","Engelli kamu personeli sınavı","ekpss")],()=>S.tur.includes("memur")],
  ["duzey",()=>["Mezuniyetin ne?","Başvuracağın düzeyi seç.",Object.entries(DUZ).map(([k,d])=>secBtn(S.duzey===k,`data-duzey="${k}"`,d[0],S.sinav==="kpss"&&S.tur.includes("memur")&&d[1]?d[1]+" puanı":"",k)).join("")]],
  ["puan",()=>[`${puanTuru()} puanın kaç?`,"Puanını geçmiş tabanlarla karşılaştırmak için soruyorum. Bilmiyorsan boş bırak.",`<div class="puanKart"><label for="puan">${puanTuru()} puanın</label><div class="puanSira"><input class="puan num" id="puan" inputmode="decimal" autocomplete="off" placeholder="78,45" value="${esc(S.puan[pAnahtar()]||"")}"><span>/ 100</span></div><div id="puanCetvel">${puanCetvel()}</div></div><p class="hata" id="puanHata" role="alert"></p>`],()=>S.tur.includes("memur")&&S.sinav!=="yok"&&S.duzey!=="ilkogretim"],
  ["bolum",()=>[{lisans:"Hangi bölümden mezunsun?",onlisans:"Hangi programdan mezunsun?",ortaogretim:"Hangi alandan mezunsun?"}[S.duzey],"Birden fazla seçebilirsin.",progSecici()],()=>S.duzey!=="ilkogretim"],
  ["ehliyet",()=>{const n=belgeSay();return["Ehliyetin var mı?","Sende olan bütün sınıfları seç.",`<div class="secenekler">${secBtn(hicbiri(EHK),'data-ehliyet=""',"Ehliyetim yok")}</div><div class="secenekler cift">${EHLIYET.map(([c,h,a])=>secBtn(S.belge[c]==="var",`data-ehliyet="${c}"`,h+" sınıfı",n[c]?`${a}, ${n[c]} kadro`:a)).join("")}</div>`]}],
  ["sertifika",()=>["Hangi sertifikaların var?","Ara ya da seç, bulamazsan kendin ekle. Seçmediklerini yok sayarım.",`<span class="araKutu sertAraKutu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5"/></svg><input class="ara" id="sertAra" type="search" enterkeyhint="search" maxlength="60" autocomplete="off" aria-label="Sertifika ara" placeholder="Örneğin özel güvenlik kartı" value="${esc(sertAra)}"></span>${sertCip()}<div class="sonuclar" id="sertSonuc">${sertListe()}</div>`]],
  ["dil",()=>["Yabancı dil puanın var mı?","YDS ya da YDS’ye denk bir sınav. Kadrolar son 5 yılda alınmış puan istiyor.",`<div class="secenekler">${DIL.map(([v,a])=>secBtn(S.dil===v,`data-dil="${v}"`,a,/^[A-E]$/.test(v)?v+" düzeyi":v==="baska"?"Kadroda “kontrol et” olarak görünür":"")).join("")}</div>`],kpssli],
  ["kisi",()=>["Doğum tarihin ve cinsiyetin?","Yaş sınırı bazen bir günle kaçıyor, o yüzden günü ve ayı da soruyorum.",`<div class="ayarlar"><div class="belge"><strong>Doğum tarihin</strong><div class="tarihSec" id="dogumSec">${dogumSec()}</div></div><div class="belge"><strong>Cinsiyetin</strong>${uclu("cins",S.cins,[["K","Kadın"],["E","Erkek"]])}</div></div>`]],
  ["il",()=>["Nerede çalışmak istersin?","İstediğin kadar il seç.",ilSecici()],()=>duzenle]];
const sorular=()=>SORU.filter(q=>!q[2]||q[2]());
const soruNo=ad=>Math.max(0,sorular().findIndex(q=>q[0]===ad));
const bilgiTam=()=>!!(S.duzey&&S.tur.length&&(S.duzey==="ilkogretim"||S.prog.length));
const GERI=`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TANIT=[["Sana uygun kamu ilanlarını bulalım","Mezuniyetini, puanını ve belgelerini bir kez gir. İlanları ve ÖSYM kadrolarını senin bilgilerine göre ayıralım.","M4 4h16v16H4zM8 9h8M8 13h8M8 17h4","Kayıt yok, TC ya da e-Devlet şifresi istemiyoruz."],
  ["İlanları biz okuyalım, sen sonucu gör","Resmî ilanların şartlarını tek tek profilinle karşılaştırırız. Uyanları yeşil, bakman gerekenleri turuncu gösteririz.","M5 12l4 4L19 6","Emin olamadığımız şartı sana söyleriz."],
  ["Fırsatı gör, son günü kaçırma","Resmî başvuru sayfasına tek dokunuşla geç. Başvurduklarını işaretle, son günlerini sırayla gör.","M6 4h12v16H6zM9 3v3M15 3v3M6 9h12","İlanlar ve resmî bağlantılar herkese açık."]];
function tanitim(){const n=S.tanitim||0,[h,a,ik,not]=TANIT[n],e=$("#acilis");$("#uyg").hidden=true;e.hidden=false;
  e.innerHTML=`<header class="adimUst"><div class="en"><span class="logo">${$("#uyg .logo").innerHTML}</span><span style="flex:1"></span><button class="atla" style="width:auto" data-tanitimbitti>Atla</button></div></header>
  <div class="soru en tanit"><div class="tanitResim" aria-hidden="true">${IK(ik)}</div><h1>${h}</h1><p class="ac">${a}</p><p class="tanitNot">${not}</p></div>
  <div class="alt"><div class="en"><div class="noktalar" aria-label="${n+1} / 3">${[0,1,2].map(i=>`<i class="${i===n?"d":""}"></i>`).join("")}</div><button class="ana" ${n<2?`data-tanitim="${n+1}"`:"data-tanitimbitti"}>${n<2?"Devam":"Başlayalım"}</button>${n===2?`<button class="metin" data-gezin>Önce ilanlara bakayım</button>`:""}</div></div>`}
/* anket bitince: taranan sayı yükselir, sonra damgalı sonuç */
async function tarama(){const e=$("#acilis");$("#uyg").hidden=true;e.hidden=false;try{await yukle(sonDonem())}catch(x){}
  const il=acikIlan(),id=sonDonem(),kd=osymVar()&&VERI[id]?VERI[id].kadro.length:0,top=il.length+kd,ad=il.map(i=>i.kurum),hiz=matchMedia("(prefers-reduced-motion:reduce)").matches;
  e.innerHTML=`<div class="tarama"><p class="soruEtk">Senin için tarıyoruz</p><b class="num" id="tSay">0</b><p>${il.length} ilan${kd?` ve ${kd.toLocaleString("tr")} ÖSYM kadrosu`:""} profilinle karşılaştırılıyor</p><p class="tKurum" id="tKurum"></p></div>`;
  const t0=performance.now(),sure=hiz?0:1800;await new Promise(son=>{const adim=t=>{const k=Math.min(1,(t-t0)/(sure||1));$("#tSay").textContent=Math.round(top*(1-Math.pow(1-k,3))).toLocaleString("tr");if(ad.length)$("#tKurum").textContent=ad[Math.floor(k*(ad.length-1))];k<1?requestAnimationFrame(adim):son()};requestAnimationFrame(adim)});
  const l=sanaIlan(),o=kd?gecerli(id):[],u=l.filter(x=>x.r.durum==="uygun").length+o.filter(r=>r.durum==="uygun").length,n=l.length+o.length,sb=l.find(x=>x.i.i===serbestIlan());
  e.innerHTML=`<div class="soru en sonucEkran"><span class="damga ${u?"yesil":""}">${u?"Uygun":"Kontrol et"}</span><h1>${n} pozisyonda şansın olabilir</h1><p class="ac">${u?`${u} tanesinde bütün bilinen şartları tutuyorsun. `:""}${n-u?`${n-u} tanesinde bakman gereken bir şart var, nedenini tek tek gösteriyoruz.`:""}</p>
  ${sb?`<div class="liste">${ilanSatir(sb)}</div>`:""}${!plus()&&n>1?plusKart(n-1,"pozisyon"):""}<p class="not">Profil’den belge, ehliyet ve dil bilgini eklersen “kontrol et” sonuçların azalır.</p></div>
  <div class="alt"><div class="en"><button class="ana" data-sonucgor>Sonuçlarımı gör</button></div></div>`}
function acilis(){if((S.tanitim||0)<9&&!duzenle&&!S.tamam&&!S.adim)return tanitim();const Q=sorular();S.adim=Math.min(S.adim,Q.length-1);const[h,a,g]=Q[S.adim][1](),ADIM=Q.length,ad=Q[S.adim][0],atla=ad==="sinav"||!["tur","duzey"].includes(ad)&&!duzenle;$("#uyg").hidden=true;const e=$("#acilis");e.hidden=false;
  e.innerHTML=`<header class="adimUst"><div class="en">${S.adim||duzenle?`<button class="yuvar" data-geri aria-label="Geri">${GERI}</button>`:`<span class="logo">${$("#uyg .logo").innerHTML}</span>`}<div class="adimlar" ${duzenle?'style="visibility:hidden"':""} role="img" aria-label="Soru ${S.adim+1} / ${ADIM}"><div>${Array.from({length:ADIM},(_,i)=>`<i class="${i<=S.adim?"d":""}"></i>`).join("")}</div><small>${S.adim+1} / ${ADIM}</small></div>${atla?`<button class="atla" data-atla>Atla</button>`:S.adim||duzenle?`<span class="atla"></span>`:""}</div></header>
  <div class="soru en"><p class="soruEtk">${SORUETK[ad]||""}</p><h1>${h}</h1><p class="ac">${a}</p>${/^<button class="sec"/.test(g)&&!/class="iller"/.test(g)?`<div class="secenekler">${g}</div>`:g}${S.adim||duzenle?"":`<p class="not">Kayıt yok. TC kimlik, e-Devlet ya da sağlık bilgisi istemiyorum. Cevapların yalnızca bu telefonda durur. Atanıyosun bir devlet kurumu değildir.</p>`}</div>
  <div class="alt"><div class="en"><div class="sayac" aria-live="polite">${sayacYaz()}</div><button class="ana" data-ileri ${ilerlenir()?"":"disabled"}>${duzenle&&bilgiTam()?"Kaydet":S.adim===ADIM-1?"Sonuçları göster":"Devam"}</button>${S.adim||duzenle?"":`<button class="metin" data-gezin>Önce ilanlara bakayım</button>`}</div></div>`}
const ilerlenir=()=>{const q=sorular()[S.adim][0];return q==="tur"?S.tur.length>0:q==="duzey"?!!S.duzey:q==="bolum"?S.prog.length>0:true};
function acilisTazele(){const s=$("#acilis .sayac");if(s)s.innerHTML=sayacYaz();const i=$("[data-ileri]");if(i)i.disabled=!ilerlenir()}

/* ---------- bugün ---------- */
function formCiz(rs){const p=puanim(),ts=rs.map(r=>olcu(r.k)?.t).filter(Boolean).sort((a,c)=>a-c);if(!ts.length)return"";
  const en=p?Math.min(ts[0],p):ts[0],A=Math.max(0,Math.floor(en/2)*2),Z=100,kova=2,n=(Z-A)/kova,kutu=Array.from({length:n},()=>[]);
  ts.forEach(t=>kutu[Math.min(n-1,Math.floor((t-A)/kova))].push(t));const mx=Math.max(...kutu.map(x=>x.length)),kat=Math.max(1,Math.ceil(mx/10)),R=Math.min(8,340/n/2-1),W=360,ad=R*2+2.2,sut=(W-20)/n,yuk=Math.ceil(mx/kat)*ad,y0=yuk+30;let s="";
  kutu.forEach((c,i)=>{const x=10+sut*(i+.5);for(let j=0;j*kat<c.length;j++){const t=c[Math.min(c.length-1,j*kat+(kat>>1))],d=p&&t<=p;s+=`<circle cx="${x.toFixed(1)}" cy="${(y0-R-3-j*ad).toFixed(1)}" r="${(R-.8).toFixed(1)}" fill="${d?"var(--kalem)":"none"}" stroke="${d?"var(--kalem)":"var(--formcizgi)"}" stroke-width="1.600"/>`}});
  for(let i=Math.ceil(A/10)*10;i<=Z;i+=10){const x=10+(W-20)*(i-A)/(Z-A);s+=`<path d="M${x} ${y0}v6" stroke="var(--formcizgi)" stroke-width="2"/><text x="${x}" y="${y0+20}" text-anchor="${i===Z?"end":"middle"}" ${i===Z?'dx="8"':""} font-size="13" fill="var(--ink)">${i}</text>`}
  s+=`<path d="M10 ${y0}H${W-10}" stroke="var(--formcizgi)" stroke-width="2"/>`;
  if(p){const x=10+(W-20)*(p-A)/(Z-A),u=x>W-70?"end":x<70?"start":"middle";s+=`<path d="M${x} 20V${y0+5}" stroke="var(--kir)" stroke-width="3"/><text x="${x}" y="14" text-anchor="${u}" font-size="15" font-weight="750" fill="var(--kir)">Sen ${esc(S.puan[pAnahtar()].replace(".",","))}</text>`}
  return`<svg viewBox="0 0 ${W} ${y0+26}" role="img" aria-label="Uygun kadroların taban puan dağılımı">${s}</svg><div class="okuma">${p?`<span>${b("dolu")} tabanını geçtiğin</span><span><span class="b" style="border-color:var(--formcizgi)"></span> tabanı senden yüksek</span>`:""}<span>${kat>1?`Her yuvarlak yaklaşık ${kat} kadro`:"Her yuvarlak bir kadro"}</span></div>`}
function tercihKart(){const g=bugun(),x=gunNo(TERCIH.bas)-g,y=gunNo(TERCIH.son)-g;if(y<0||S.sinav!=="kpss"||S.duzey==="ilkogretim")return"";
  const id=sonDonem(),l=osymVar()&&VERI[id]?gecerli(id):[],kal=x>0?`Tercihler ${x} gün sonra başlıyor`:y===0?"Bugün son gün, 23.59’a kadar":`Tercihlere ${y} gün kaldı`;
  return`<section class="kpssKart"><p class="kpssUst"><span class="ikonB">${IK(RESIM.memur)}</span>Merkezî atama · ${TERCIH.ad}</p><h2>${l.length?`${l.length} kadroya tercih yapabilirsin`:`${DONEM[id].kadroSayisi.toLocaleString("tr")} kadro tercihe açık`}</h2>
  <div class="kpssAlt"><span class="kpssTarih">${IK("M5 5h14v15H5zM8 3v4M16 3v4M5 10h14")}${kal}</span><button class="kpssGit" data-sekme="kadro">Kadroları gör</button></div></section>`}
function ozet(){if(misafir())return`<section class="ozet"><h2>Sana uyanları ayıralım mı?</h2><p>Mezuniyetini ve bölümünü söyle, uymayan ilanları listeden çıkarayım.</p><button class="ana" data-basla>Bilgilerimi gir</button></section>`;
  const l=sanaIlan(),u=l.filter(x=>x.r.durum==="uygun").length,id=sonDonem(),o=osymVar()&&VERI[id]?gecerli(id):null,ou=o?o.filter(r=>r.durum==="uygun").length:0,
  yan=(n,ad,uy,veri)=>`<button ${veri}><b class="num">${n}</b><strong>${ad}</strong><span>${uy?`<i class="e"></i>${uy} uygun`:""}${n-uy?`<i></i>${n-uy} kontrol et`:""}</span></button>`;
  return`<section class="ozet"><p>Bilgilerine göre</p><div class="iki ${o?"":"tek"}">${yan(l.length,"açık ilan",u,"data-ilanagit")}${o?yan(o.length,"ÖSYM kadrosu",ou,'data-sekme="kadro"'):""}</div></section>`}
function osymOzet(id){const g=gecerli(id),p=puanim(),ts=g.map(r=>olcu(r.k)?.t).filter(Boolean),gec=p?ts.filter(t=>t<=p).length:0;if(!ts.length)return"";
  return`<section class="kutu"><h2>${p?gec?`${gec} kadroda geçmiş tabanı geçiyorsun`:`Geçmiş tabanların en yakını senden ${yaz(Math.min(...ts)-p)} puan yüksek`:"Geçmiş tabanlar"}</h2><p class="kucuk">${acikDonem(id)?`Bu dönemin tabanları sonuçlar açıklanınca belli olacak. Sana uyan ${g.length} kadronun ${ts.length} tanesinin geçmiş tabanı var.`:`Sana uyan ${g.length} kadronun ${ts.length} tanesinde taban oluşmuş.`}</p>${formCiz(g)}</section>`}

/* ---------- ilanlar ---------- */
const F={kim:"sana",tur:"",yol:"",yer:"",ara:"",goster:30};
const ilanSayfa=()=>`<div class="en"><div class="baslik"><h1>Bugün ${acikIlan().length} açık kamu ilanı var</h1><p class="taze"><i></i>Son güncelleme ${guncel()}</p></div>${ozet()}${tercihKart()}<div id="ilanGovde">${ilanListe()}</div><p class="not">Atanıyosun bir devlet kurumu değildir. İlanlar Kariyer Kapısı, Resmî Gazete ve kurumların kendi sitelerinden, kadrolar ÖSYM kılavuzlarından alınır. Geçmiş tabanlar atanma garantisi vermez. Başvurmadan önce resmî ilanı oku.</p></div>`;
function ilanListe(){if(misafir())F.kim="hepsi";const hep=acikIlan().map(i=>({i,r:ilanBak(i)})),sana=hep.filter(x=>x.r);let l=F.kim==="sana"?sana:hep;const top=l.length,turler=Object.keys(TUR).map(t=>[t,l.filter(x=>x.i.g===t).length]).filter(x=>x[1]);
  const yollar=[["kpss","KPSS ile"],["kura","Kurayla"]].map(([v,a])=>[v,a,l.filter(x=>x.i.y===v).length]).filter(x=>x[2]);const hepYer=l;if(F.tur)l=l.filter(x=>x.i.g===F.tur);if(F.yol)l=l.filter(x=>x.i.y===F.yol);if(F.yer)l=l.filter(x=>x.i.c===F.yer);const q=norm(F.ara.trim());if(q)l=l.filter(x=>q.split(/\s+/).every(w=>x.i.ara.includes(w)));
  const g=bugun(),gr=[["Bölümünü arayanlar",x=>F.kim==="sana"&&x.r?.bol&&basladi(x.i)],["Bu hafta kapanıyor",x=>basladi(x.i)&&!x.i.tb&&gunNo(x.i.s)-g<=7],["Başvurusu açık",x=>basladi(x.i)&&(x.i.tb||gunNo(x.i.s)-g>7)],["Yakında açılacak",x=>!basladi(x.i)]];
  const bel=F.kim==="sana"&&!misafir()?hep.filter(x=>!x.r&&belirsizIlan(x.i)).length:0;
  let kalan=F.goster,h="";if(F.kim==="sana"&&!plus()&&!q&&!F.tur&&!F.yer&&!F.yol){const sb=l.find(x=>x.i.i===serbestIlan());if(sb){h=`<h2 class="grup">Sana en uygun ilan</h2><div class="liste">${ilanSatir(sb)}</div>${l.length>1?plusKart(l.length-1,"ilan"):""}`;kalan=0}}const gorulen=new Set;for(const[ad,f]of gr){const a=l.filter(x=>f(x)&&!gorulen.has(x));a.forEach(x=>gorulen.add(x));a.sort((a,c)=>{const k=basladi(a.i)?"s":"a";return a.i[k]<c.i[k]?-1:a.i[k]>c.i[k]?1:!!c.r?.bol-!!a.r?.bol});if(!a.length||kalan<=0)continue;h+=`<h2 class="grup">${ad} <span class="num">${a.length}</span></h2><div class="liste">`+a.slice(0,kalan).map(ilanSatir).join("")+"</div>";kalan-=a.length}
  const s=(v,k,ad,n,on)=>`<button data-f="${k}" data-v="${v}" aria-pressed="${on}">${ad} <span class="num">${n}</span></button>`;
  return`<div class="ustSabit"><div class="araSira"><span class="araKutu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5"/></svg><input class="ara" id="ilanAra" type="search" autocomplete="off" aria-label="Kurum, meslek ya da il ara" placeholder="Kurum, meslek ya da il ara" value="${esc(F.ara)}"></span></div>
  ${misafir()?"":`<div class="ikiSec" role="group" aria-label="Kimin ilanları">${s("sana","kim","Sana göre",sana.length,F.kim==="sana")}${s("hepsi","kim","Tüm ilanlar",hep.length,F.kim==="hepsi")}</div>`}
  <div class="suz ince" role="group" aria-label="İlan türü">${s("","tur","Hepsi",top,!F.tur)}${turler.map(([t,n])=>s(t,"tur",TUR[t][0],n,F.tur===t)).join("")}</div>${yollar.length?`<div class="suz ince ikinciSira" role="group" aria-label="Seçim yolu">${s("","yol","Her yol",top,!F.yol)}${yollar.map(([v,a,n])=>s(v,"yol",a,n,F.yol===v)).join("")}</div>`:""}</div>
  </div>${(()=>{const y=Object.entries(YER).map(([k,a])=>[k,a,hepYer.filter(x=>x.i.c===k).length]).filter(x=>x[2]);return y.length>1?`<div class="suz ince ikinciSira" role="group" aria-label="Kurum türü">${s("","yer","Tüm kurumlar",hepYer.length,!F.yer)}${y.map(([k,a,n])=>s(k,"yer",a,n,F.yer===k)).join("")}</div>`:""})()}<div>
  <div id="ilanlar">${h||`<div class="bos"><h3>${F.kim==="sana"&&!q&&!F.tur&&!F.yol&&!F.yer?"Şu an sana uyan açık ilan yok":"Bu seçimle ilan çıkmadı"}</h3><p>${F.kim==="sana"?"Bölümünü ve düzeyini tutan bir pozisyon çıkınca burada görürsün. Birden fazla diploman varsa hepsini profiline ekle.":"Aramayı ya da süzgeçleri temizlemeyi dene."}</p><button class="ikinci" data-ben>Bilgilerimi düzenle</button></div>`}${l.length>F.goster&&kalan>0||l.length>F.goster&&(plus()||F.kim!=="sana")?`<button class="ikinci" style="width:100%;margin-top:16px" data-ilandaha>${Math.min(30,l.length-F.goster)} ilan daha göster</button>`:""}${bel?`<p class="kucuk belNot">Şartlarını okuyamadığımız <b>${bel}</b> ilan daha var (çoğu belediye duyurusu). Sana uyup uymadığını bilemediğimiz için bu listede değil. <button class="link" data-f="kim" data-v="hepsi">Tüm ilanlar’da gör</button></p>`:""}</div>
  ${(()=>{const k=DISKAYNAK.filter(d=>!F.tur||d.tur.includes(F.tur));return k.length?`<section class="disKaynak"><h3>Bu ilanlara resmî sitesinden bak</h3><p class="kucuk">Bu kurumlar ilanlarının otomatik okunmasına izin vermiyor. Dokununca resmî sayfa açılır.</p>${k.map(d=>`<a class="disKart" href="${d.u}" target="_blank" rel="noopener"><span><b>${d.ad}</b><span class="kucuk">${d.ac}</span></span>${IK("M7 17 17 7M8 7h9v9")}</a>`).join("")}</section>`:""})()}<button class="ikinci" style="margin-top:18px" data-kendin>Kendi sitesinden bakılacak kurumlar</button>`}
const ilanBul=id=>ILAN.ilanlar.find(i=>i.i===id);
function kendinAc(){pencereAc(`<h2>Kendi sitesinden bak</h2><p>Bu kurumların sayfaları otomatik okunmuyor. Alımları Kariyer Kapısı, Resmî Gazete ya da İŞKUR’da çıkarsa listemizde görürsün. Sadece kendi sitelerinde duyurduklarını buradan kontrol et.</p>${KENDIN.map(([b,l])=>`<h3>${b}</h3>${l.map(([a,u])=>`<a class="kadroSay" href="${u}" target="_blank" rel="noopener"><span>${a}</span></a>`).join("")}`).join("")}`)}
const PAYLAS=`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.500 7.500 12 3l4.500 4.500M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const turAd=i=>({akademik:"akademik personel",asker:"askerî personel"}[i.alt])||(i.g==="memur"?i.soz?"4/B sözleşmeli personel":"memur":i.g==="isci"?"işçi":"personel");
/* ilanın verisinden kurulan sade anlatım; kesin olmayan yerde resmî ilana gönderir */
/* sık görülen unvanlar için genel tanım; ilanın kendisi değil, işin ne olduğu */
const ISNE=[[/MÜFETTİŞ YARDIMCI/,"Kurum adına denetim, inceleme ve soruşturma yaparsın. Birkaç yıl yetiştirilip yeterlik sınavını geçince müfettiş olursun."],[/DENETÇİ YARDIMCI|DENETMEN YARDIMCI/,"Kurumun işlem ve hesaplarını denetlersin. Yetiştirme döneminden sonra yeterlik sınavıyla denetçi olursun."],[/UZMAN YARDIMCI/,"Kurumun kendi alanında araştırma, rapor ve mevzuat işlerinde çalışırsın. Yaklaşık üç yıl sonra tez ve yeterlik sınavıyla uzman olursun."],[/AVUKAT/,"Kurumu davalarda temsil eder, hukuki görüş yazar, sözleşme ve işlemleri incelersin."],[/MÜHENDİS/,"Kurumun proje, yapım, bakım ve kontrol işlerini mesleğinin alanında yürütürsün."],[/TEKNİKER/,"Mühendislerle birlikte sahada ve atölyede kurulum, bakım ve kontrol işlerini yaparsın."],[/TEKNİSYEN/,"Alanındaki cihaz, tesisat ya da araçların bakım ve onarımını yaparsın."],[/BÜRO PERSONEL|MEMUR\b|VERİ HAZIRLAMA|BİLGİSAYAR İŞLETMEN/,"Yazışma, dosyalama, kayıt ve veri girişi gibi büro işlerini yürütürsün."],[/ŞOFÖR|SÜRÜCÜ/,"Kurumun araçlarını kullanır, personel ve malzeme taşırsın. Aracın günlük bakımından da sorumlusun."],[/KORUMA VE GÜVENLİK|GÜVENLİK GÖREVLİSİ/,"Kurumun binasını, girişlerini ve çalışanlarını korursun. Vardiyalı çalışma olabilir."],[/TEMİZLİK/,"Kurumun bina ve ortak alanlarının temizliğini yaparsın."],[/AŞÇI/,"Kurumun mutfağında yemek hazırlar, mutfak düzeni ve hijyeninden sorumlu olursun."],[/HEMŞİRE/,"Hastaların bakımını, ilaç ve tedavi uygulamalarını hekimle birlikte yürütürsün."],[/EBE/,"Gebelik, doğum ve doğum sonrası dönemde anne ve bebeğin bakımını yaparsın."],[/PSİKOLOG/,"Kurumdaki kişilere psikolojik destek, değerlendirme ve danışmanlık verirsin."],[/SOSYAL ÇALIŞMACI/,"Destek ihtiyacı olan kişi ve aileleri değerlendirir, sosyal hizmetlere yönlendirirsin."],[/PROGRAMCI|YAZILIM/,"Kurumun yazılımlarını geliştirir, bakımını yapar ve yeni ihtiyaçlara göre düzenlersin."],[/ZABITA/,"Belediye kurallarının uygulanmasını denetler, esnaf ve kamu düzeni işlerine bakarsın."],[/İTFAİYE ERİ/,"Yangın, kaza ve afetlerde müdahale eder, kurtarma çalışmalarına katılırsın. Vardiyalı ve fiziksel bir iştir."],[/BEKÇİ/,"Görev bölgende devriye gezer, kamu düzeninin korunmasına yardım edersin. Gece çalışması vardır."],[/İŞÇİ|BEDEN İŞÇİSİ/,"Kurumun sahadaki bakım, temizlik, taşıma ya da üretim işlerinde çalışırsın."],[/ARAŞTIRMA GÖREVLİSİ/,"Üniversitede derslere yardım eder, araştırma yapar ve lisansüstü eğitimini sürdürürsün."],[/ÖĞRETİM GÖREVLİSİ/,"Üniversitede ders verir, öğrencilerle uygulama çalışmaları yaparsın."],[/MİMAR/,"Kurumun binalarının tasarım, proje ve yapım kontrol işlerini yürütürsün."],[/ARŞİV/,"Kurumun belgelerini düzenler, saklar ve gerektiğinde ulaşılabilir hâle getirirsin."]];
const isNe=i=>{if(i.kd&&i.kd.length>1)return"";const t=(i.b+" "+(i.kd||[]).map(x=>x[0]).join(" ")).toLocaleUpperCase("tr");return(ISNE.find(([r])=>r.test(t))||[])[1]};
function ilanOzet(i){const yer=i.il.length?(i.il.length>3?`${i.il.length} ilde`:i.il.join(", ")+(i.il.length>1?" illerinde":"’da")):"",
  adim=[i.x==="kk"?"Başvuru Kariyer Kapısı’ndan, e-Devlet şifrenle yapılır.":i.x==="iskur"?"Başvuru İŞKUR’dan yapılır: esube.iskur.gov.tr ya da İŞKUR hizmet merkezi.":"Başvurunun nereden yapılacağı resmî ilanda yazıyor.",
    i.y==="kpss"?"Başvuranlar KPSS puanına göre sıralanır, kurum gerekirse sözlü ya da uygulamalı sınav yapar.":i.y==="kura"?"Şartları tutan başvurular arasından noter huzurunda kura çekilir.":"Seçimin sınavla mı, kurayla mı yapılacağı resmî ilanda yazıyor.",
    i.kap==="il"||i.kap==="ilce"?`Yalnızca ${i.kap==="il"?"ilde":"ilçede"} adresi kayıtlı olanlar başvurabilir.`:i.kap==="ulke"?"Türkiye’nin her yerinden başvurulabilir.":"",
    i.tb?"Son başvuru günü resmî ilanda yazıyor.":`Son başvuru ${tarih(i.s)}.`].filter(Boolean);
  return`<section class="ozetKutu"><h3><span class="ikonK">${IK("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.500v.500")}</span>Bu ilan ne?</h3><p>${esc(i.kurum)}${yer?", "+esc(yer)+",":""} ${i.n?i.n+" ":""}${turAd(i)} alıyor.${(i.pz||i.kd)&&(i.pz||i.kd).length>1?` ${(i.pz||i.kd).length} ayrı pozisyon var.`:""}</p>
  <div class="nasil"><p class="kucuk">Nasıl işliyor?</p><ol>${adim.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>${isNe(i)?`<div class="isNe"><p class="kucuk">Bu iş ne yapar?</p><p>${isNe(i)}</p></div>`:""}<p class="kucuk">Atanıyosun’un sade özeti. Bağlayıcı olan resmî ilandır.</p></section>`}
function tarihCizgi(i){const g=bugun(),ac=!basladi(i),a=i.a?gunNo(i.a):null,s=i.tb?null:gunNo(i.s),k=s===null?null:s-g;
  const ust=ac?[gunNo(i.a)-g===1?"Yarın açılıyor":`${gunNo(i.a)-g} gün sonra açılıyor`,"acilacak"]:k===null?["Son günü ilanda yazıyor",""]:k===0?["Bugün son gün","yakin"]:[`${k} gün kaldı`,k<=7?"yakin":""];
  const yz=a!==null&&s!==null&&s>a?Math.max(0,Math.min(100,(g-a)/(s-a)*100)):ac?0:100;
  return`<section class="cizgiKutu"><p class="kalan ${ust[1]}">${ust[0]}</p><div class="tcizgi"><i style="width:${yz}%"></i><b style="left:${yz}%"></b></div><div class="tuclar"><span><small>Başvuru açılışı</small>${i.a?tarih(i.a).replace(/ \d{4}$/,""):"Açık"}</span><span><small>Son gün</small>${i.tb?"İlanda":tarih(i.s).replace(/ \d{4}$/,"")}</span></div></section>`}
function ilanAc(id){const i=ilanBul(id);if(!i)return bilgiVer("Bu ilan listeden kalkmış");const gor=!ilanBak(i)||ilanGor(i),k=S.ilan.find(x=>x.i===id),s=(t,ad,alt)=>`<div class="sart">${b(gor?t:"")}<div>${ad}${alt?`<small>${alt}</small>`:""}</div></div>`,bl=(i.bl||[]).map(x=>BOL[x]),ben=x=>S.prog.some(p=>x.ids.has(p)),DA={lis:"Lisans",onl:"Ön lisans",ort:"Lise"};
  const r=ilanBak(i),bas=i.x==="kk"?"Kariyer Kapısı’nda başvur":i.x==="iskur"?"İŞKUR’da başvur":"Resmî ilanı aç";
  pencereAc(`<button class="yuvar paylas" data-paylas="${esc(id)}" aria-label="İlanı paylaş">${PAYLAS}</button><p class="kurum">${esc(i.kurum)}</p><h2>${esc(i.ad)}</h2>
  <div class="cipSira">${[TUR[i.g]?.[0]&&(i.g==="memur"?i.soz?"Sözleşmeli":"Memur":TUR[i.g][0]),i.n?i.n+" kişi":"",i.y==="kpss"?"KPSS ile":i.y==="kura"?"Kurayla":"",ilanYer(i)].filter(Boolean).map(x=>`<span>${x}</span>`).join("")}</div>
  ${r&&!gor?`<div style="margin-top:16px">${plusKart(sanaIlan().length-1,"ilan")}</div>`:""}${r&&gor?`<div class="detayDurum">${etiket(r.durum)}<span>${esc(ilanDurum(i,r))}</span></div>${cizgi(ilanSart(i,r))}`:""}
  ${/UZAT|DÜZELTME|DEĞİŞİKLİK/.test(i.b)?`<section class="guncelKutu"><strong>Bu ilan güncellendi</strong><span>Başvuru süresi ya da şartları değişti. Güncel tarihi resmî duyurudan kontrol et.</span></section>`:""}
  ${ilanOzet(i)}${tarihCizgi(i)}
  ${i.pz&&i.pz.length?(()=>{const r=ilanBak(i),sn=r?.sn||i.pz.map(p=>({p,r:misafir()?null:pozBak(i,p)})),gor=plus()||ilanGor(i);sn.sort((a,c)=>(c.r?.ok?1:0)-(a.r?.ok?1:0));
    return`<h3>Pozisyonlar <span class="say2 num">${i.pz.length}</span></h3>${r?`<p class="kucuk" style="margin-bottom:8px">${i.pz.length} pozisyondan ${ekA(r.poz)} sana uygun.</p>`:misafir()?"":`<p class="kucuk" style="margin-bottom:8px">Bu ${i.pz.length} pozisyonun hiçbiri bilgilerine uymuyor. Nedenleri aşağıda.</p>`}<div class="pozlar">${sn.map(({p,r:q})=>`<div class="poz ${q?q.ok?(q.durum==="uygun"?"pUy":"pKo"):"pYok":""}"><strong>${esc(baslik(p.b))}</strong><span class="kucuk">${p.n} kişi${pozDuzey(p).length?" · "+pozDuzey(p).map(x=>DAD[x]).join("/"):""}${p.pt?" · KPSS "+p.pt:""}</span>${q&&gor?`<span class="pDurum">${q.ok?(q.durum==="uygun"?"Sana uygun"+(q.bol?": "+esc(q.bol):""):"Kontrol et: "+esc(q.not[0])):esc(q.neden)}</span>`:""}</div>`).join("")}</div>`})():i.kd?`<h3>Pozisyonlar <span class="say2 num">${i.kd.length}</span></h3><div class="pozlar">${i.kd.map(([u,n])=>`<div class="poz"><strong>${esc(baslik(u))}</strong><span class="kucuk">${n} kişi</span></div>`).join("")}</div>`:""}
  <h3>Şartlar</h3>${gor?"":`<p class="kucuk">Hangisini karşıladığını Plus’ta gösteriyorum.</p>`}${i.oz==="engelli"?s(S.sinav==="ekpss"?"yarim":"yok","Engelli adaylar için","Engelli sağlık kurulu raporu isteniyor."):i.oz==="hukumlu"?s("yok","Eski hükümlü ve TMY adayları için","TMY: terörle mücadelede malul sayılmayacak şekilde yaralananlar."):""}
  ${i.y==="kpss"?s(S.sinav==="kpss"&&puanim()>=60?"dolu":"yarim","KPSS puanı en az 60","Puan sırasına göre sınava çağrılıyor."):i.y==="kura"?s("dolu","Kurayla alım","Başvuranlar arasından kura çekiliyor."):""}
  ${i.kap==="il"||i.kap==="ilce"?s("yarim","İkamet şartı",`İlan ${i.kap==="il"?"il":"ilçe"} düzeyinde. Adresin burada kayıtlı olmalı, sonradan taşımak geçmiyor.`):i.kap==="ulke"?s("dolu","Türkiye geneli başvuru","Nerede oturduğun fark etmiyor, çalışma yeri yukarıda yazıyor."):""}
  ${i.yas?s(yasBak(i)>0?"dolu":yasBak(i)<0?"yok":"yarim","Yaş sınırı",esc(i.yas)+" yaşından gün almamış olmak."):""}${i.en?s(S.duzey==="ilkogretim"&&!/İlk/.test(i.en)?"yok":"dolu","En az öğrenim: "+esc(i.en)):""}
  ${i.x!=="iskur"?s("yarim","Şartların tamamı resmî ilanda","Puan, bölüm, yaş ve belge şartlarını oradan oku."):`<p class="kucuk" style="margin-top:12px">Bu bir özet. Diğer şartları resmî ilandan oku.</p>`}
  ${bl.length?`<h3>Aranan bölümler</h3>${bl.sort((a,c)=>ben(c)-ben(a)).map(x=>s(ben(x)?"dolu":"",esc(x.ad),DA[x.d]+(ben(x)?", senin bölümün":""))).join("")}`:""}
  <p class="kucuk" style="margin-top:22px">${i.no?`İŞKUR ilan no ${esc(i.no)}. `:""}Kaynak: ${{kk:"Kariyer Kapısı, kariyerkapisi.gov.tr",msb:"MSB Personel Temin, personeltemin.msb.gov.tr",sbb:"Kamu İlan, kamuilan.sbb.gov.tr",iskur:"İŞKUR, esube.iskur.gov.tr",rg:"Resmî Gazete, "+(i.yg?tarih(i.yg):""),uab:"Ulaştırma ve Altyapı Bakanlığı sitesi"}[i.x]||esc(i.kurum)+" sitesi"}. Son kontrol: ${guncel(i.x)}. Atanıyosun bir devlet kurumu değildir, başvurmadan önce resmî ilanı mutlaka oku.</p>
  <div class="altBar"><a class="ana" href="${esc(i.u)}" target="_blank" rel="noopener">${bas}</a><div class="ekle"><button class="ikinci ${k?"var":""}" data-ilankaydet="${esc(id)}">${k?"Kaydedildi":"Kaydet"}</button><button class="ikinci ${k?.b?"var":""}" data-basvurdum="${esc(id)}">${k?.b?"Başvurdun":"Başvurdum"}</button></div></div>`)}
async function paylas(id){const i=ilanBul(id);if(!i)return;const u=location.origin+location.pathname+"#ilan="+id,t=`${i.kurum}: ${i.ad}`;
  try{if(navigator.share)return await navigator.share({title:t,text:t+" (Atanıyosun)",url:u});await navigator.clipboard.writeText(t+"\n"+u);bilgiVer("Bağlantı kopyalandı")}catch(e){if(e.name!=="AbortError")bilgiVer("Paylaşılamadı")}}
function ilanIsaret(id,bas2){const i=ilanBul(id);let k=S.ilan.find(x=>x.i===id);
  if(bas2){if(!k)S.ilan.push(k={i:id});k.b=!k.b;bilgiVer(k.b?"Başvurdum olarak işaretlendi":"İşaret kaldırıldı")}
  else if(k){S.ilan=S.ilan.filter(x=>x!==k);bilgiVer("Kaydettiklerinden çıkarıldı");k=null}else{S.ilan.push(k={i:id});bilgiVer("Kaydedildi")}
  if(k&&i)Object.assign(k,{ad:i.ad,kurum:i.kurum,s:i.s});kaydet()}

/* ---------- kadrolar ---------- */
function kadroSayfa(){if(!osymVar())return`<div class="en"><div class="baslik"><h1>ÖSYM kadroları</h1></div><div class="bos"><h3>${!S.duzey?"Önce mezuniyetini söyle":S.sinav==="yok"?"Bu kadrolar KPSS ya da EKPSS puanıyla":"Bu kadrolar en az lise mezuniyeti istiyor"}</h3><p>${!S.duzey?"ÖSYM kadrolarını bölümüne göre ayırıp geçmiş tabanlarla karşılaştırayım.":"Sınava girdiysen bilgilerine ekle, geçmiş tabanlarla karşılaştıralım. Diğer işler İlanlar’da."}</p>${!S.duzey?`<button class="ana" data-basla style="margin-top:14px">Bilgilerimi gir</button>`:`<button class="ikinci" data-ben>Bilgilerimi düzenle</button>`}</div></div>`;
  const id=G.donem||sonDonem();G.donem=id;
  const ds=window.KPSS_DONEMLER.filter(d=>S.sinav==="ekpss"?d.grup==="ekpss":d.grup!=="ekpss").sort((a,c)=>c.sira-a.sira),og=(g,ad)=>{const l=ds.filter(d=>d.grup===g);return l.length?`<optgroup label="${ad}">${l.map(d=>`<option value="${d.id}" ${d.id===id?"selected":""}>${esc(d.kisaAd)}</option>`).join("")}</optgroup>`:""};
  return`<div class="en"><div class="baslik"><h1>ÖSYM kadroları</h1><select class="donem" id="donem" aria-label="Dönem">${og("merkezi","Merkezî atamalar")}${og("bakanlik","Bakanlık alımları")}${og("ekpss","EKPSS")}</select></div>${VERI[id]?osymOzet(id):""}<div id="kadroGovde">${VERI[id]?kadroListe():`<p class="bos">Dönem yükleniyor…</p>`}</div></div>`}
function kadroListe(){const id=G.donem,hep=gecerli(id),u=hep.filter(r=>r.durum==="uygun"),q=norm(G.ara.trim());let l=G.suz==="uygun"?u:G.suz==="kontrol"?hep.filter(r=>r.durum==="kontrol"):hep;
  if(q)l=l.filter(r=>norm(r.k.unvan+" "+r.k.kurum+" "+r.k.ilce).includes(q));
  const p=puanim(),t=r=>olcu(r.k)?.t??0;l=[...l].sort(G.sira==="dusuk"?(a,c)=>(t(a)||999)-(t(c)||999):G.sira==="adet"?(a,c)=>c.k.adet-a.k.adet:G.sira==="il"?(a,c)=>a.k.il.localeCompare(c.k.il,"tr"):(a,c)=>{const s=r=>{const x=t(r);return!x?1e3:p?(x<=p?p-x:100+x-p):-x};return s(a)-s(c)});
  const sz=(k,ad,n,t)=>`<button data-suz="${k}" aria-pressed="${G.suz===k}">${ad} <span class="num">${n}</span></button>`,m=VERI[id].meta;
  return`<div class="suz" role="group" aria-label="Süz">${sz("hepsi","Hepsi",hep.length)}${sz("uygun","Uygun",u.length)}${sz("kontrol","Kontrol et",hep.length-u.length)}</div>
  <input class="ara" id="kadroAra" type="search" autocomplete="off" aria-label="Kurum veya unvan ara" placeholder="Kurum veya unvan ara" value="${esc(G.ara)}" style="margin-top:14px">
  <div class="siralama"><span class="kucuk" id="kadroSay">${l.length} kadro</span><select id="sira" aria-label="Sıralama">${[["puan",p?"Puanıma en yakın":"Tabanı en yüksek"],["dusuk","Tabanı en düşük"],["adet","En çok kişi alan"],["il","İle göre"]].map(([v,a])=>`<option value="${v}" ${G.sira===v?"selected":""}>${a}</option>`).join("")}</select></div>
  <div id="kartlar">${!l.length?`<div class="bos"><h3>Bu seçimle kadro çıkmadı</h3><p>${q?"Aramayı temizle ya da":"Daha fazla il seç ya da"} başka bir dönem dene.</p><button class="ikinci" data-ben>Bilgilerimi düzenle</button></div>`:plus()?l.slice(0,G.goster).map(kart).join(""):kart(l[0])+(l.length>1?plusKart(l.length-1,"kadro"):"")}${plus()&&l.length>G.goster?`<button class="ikinci" style="width:100%;margin-top:16px" data-daha>${Math.min(30,l.length-G.goster)} kadro daha göster</button>`:""}</div>
  <p class="kucuk" style="padding-top:20px">Kaynak: ÖSYM ${esc(m.kisaAd)} kılavuzu (${esc(m.kilavuzTarihi)})${m.sonucTarihi?` ve sonuçları (${esc(m.sonucTarihi)})`:`. Tercihler ${tarih(m.tercihSon)} günü 23.59’da bitiyor. Gösterilen tabanlar önceki dönemlere ait`}.</p>`}
const bul=kid=>{const[d]=kid.split(":");return VERI[d]?.kadro.find(k=>k.id===kid)};

/* ---------- kadro ayrıntısı ---------- */
const pencere=$("#pencere");
const pencereAc=h=>{pencere.innerHTML=`<header class="adimUst"><div class="en"><button class="yuvar" data-kapat aria-label="Geri">${GERI}</button></div></header><div class="govde en">${h}</div>`;if(!pencere.open)pencere.showModal();pencere.scrollTop=0};
const acikla=c=>c.aciklama||c.kisa||"";
function ayrinti(k){const r=bak(k)||{k,es:[],belge:k.belge.map(c=>({c,d:S.belge[c]||""})),cins:"",durum:"yok"},K=VERI[k.donem].K,m=VERI[k.donem].meta,g=gecmis(k);
  const sart=(t,ad,alt,det)=>`<div class="sart">${b(t)}<div>${ad}${alt?`<small>${alt}</small>`:""}${det?`<details><summary>Kılavuzdaki şartlar</summary><pre>${esc(det)}</pre></details>`:""}</div></div>`,dn=d=>d==="var"?"dolu":d==="yok"?"yok":"yarim",dy=d=>d==="var"?"Karşılıyorsun":d==="yok"?"Karşılamıyorsun":"Kontrol et";
  const kay=[[m.kaynaklar.tablo?.[k.duzey],"Kadro tablosu"],[m.kaynaklar.kilavuz,"Tercih kılavuzu"],[m.kaynaklar.sonuc?.[k.duzey],"En küçük ve en büyük puanlar"],[m.kaynaklar.ozel,"Özel koşullar"]].filter(x=>x[0]);
  pencereAc(`<p class="kurum">${esc(k.kurum)}</p><h2>${esc(k.unvan)}</h2><p>${k.birim?esc(k.birim)+"<br>":""}${yerYazi(k)}</p><p class="kucuk">${esc(k.istihdam)}, ÖSYM kodu ${esc(k.kod)}, ${esc(m.kisaAd)}</p><div class="detayDurum">${etiket(r.durum)}<span>${esc(r.es.length?durumYazi(r):"Seçtiğin bölüm uymuyor")}</span></div>${cizgi(r.es.length?kadroSart(r):[-1])}${cetvel(k)}<div class="puanlar">${fark(k)}</div>
  <button class="${listede(k.id)?"ikinci var":"ana"}" style="width:100%;margin-top:18px" data-ekle="${esc(k.id)}">${listede(k.id)?"Listende":"Listeme ekle"}</button>
  <h3>Şartlar</h3>${sart(r.es.length?(r.metin?"yarim":"dolu"):"yok",r.es.length?esc([...new Set(r.es.map(x=>progAd(x.p)))].join(", ")):"Seçtiğin bölüm uymuyor",esc([...new Set((r.es.length?r.es.map(x=>x.c):k.mez.slice(0,3)))].map(c=>acikla(K[c])).join(" ")))}
  ${k.cins?sart(dn(r.cins==="kontrol"?"":r.cins),k.cins==="E"?"Yalnızca erkek adaylar":"Yalnızca kadın adaylar",r.cins==="var"?"Uyuyor":r.cins==="yok"?"Uymuyor":"Cinsiyetini belirtmedin"):""}${r.belge.map(x=>sart(dn(x.d),esc(K[x.c].kisa||"Ek şart"),(x.ys<0?"Doğum tarihin bu şarta uymuyor":x.ys>0&&x.d!=="var"?"Yaş şartı uyuyor, diğer şartları kontrol et":dy(x.d))+". "+esc(acikla(K[x.c])),K[x.c].detay)).join("")}${k.info.map(c=>`<div class="sart"><span class="b" style="visibility:hidden"></span><div>${esc(K[c].kisa||"Bilgi")}<small>${esc(acikla(K[c]))}</small>${K[c].detay?`<details><summary>Kılavuzdaki şartlar</summary><pre>${esc(K[c].detay)}</pre></details>`:""}</div></div>`).join("")}
  <h3>Taban puanlar</h3>${k.taban?`<div class="gec"><span>${esc(m.kisaAd)}</span><b class="num">${yaz(k.taban,5)}</b><span>${k.yerlesen}/${k.adet} kişi</span></div>`:`<p>${acikDonem(k.donem)?`${esc(m.kisaAd)} tabanı, yerleştirme sonuçları açıklanınca belli olacak.${g.length?" Önceki dönemler:":" Bu kadronun önceki dönemlerde tabanı yok."}`:`${esc(m.kisaAd)} döneminde taban puan oluşmadı.`}</p>`}${g.slice(0,8).map(x=>`<div class="gec"><span>${esc(DONEM[x.k.donem].kisaAd)}</span><b class="num">${yaz(x.k.taban,5)}</b><span>${x.k.yerlesen}/${x.k.adet} kişi</span>${x.tam?"":`<small>Benzer kadro: ilçesi ya da şartları farklı</small>`}</div>`).join("")}<p class="kucuk" style="margin-top:10px">Taban puanlar her dönem değişir, atanma garantisi vermez.</p>
  <h3>Resmî kaynak</h3><div class="kaynak">${kay.map(([u,a])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${a} (ÖSYM)</a>`).join("")}</div><p class="kucuk" style="margin-top:10px">Kılavuz ${esc(m.kilavuzTarihi)}${m.sonucTarihi?`, sonuçlar ${esc(m.sonucTarihi)}`:", sonuçlar henüz açıklanmadı"}.</p>`)}

/* ---------- liste ---------- */
function listeSayfa(){const l=S.liste.map(x=>({x,k:bul(x.id)}));
  const il=S.ilan.map(x=>({...x,...(ilanBul(x.i)||{}),b:x.b})).sort((a,c)=>a.s<c.s?-1:1),g=bugun();
  const ilk=x=>`<div class="tercih"><span class="no num">${x.tb?"?":gunNo(x.s)<g?"–":gunNo(x.s)===g?"!":gunNo(x.s)-g}</span><div><button data-ilan="${esc(x.i)}"><h3>${esc(x.ad)}</h3><p class="yer">${esc(x.kurum)}</p></button><p class="kucuk">${gunNo(x.s)<g?"Başvuru bitti":x.tb?"Son günü ilandan kontrol et":"Son başvuru "+tarih(x.s)+(gunNo(x.s)===g?", bugün":`, ${gunNo(x.s)-g} gün kaldı`)}</p><div class="islem"><button data-basvurdum="${esc(x.i)}" aria-pressed="${!!x.b}">${b(x.b?"dolu":"")}Başvurdum</button><button data-ilankaydet="${esc(x.i)}">Çıkar</button></div></div></div>`,bas=il.filter(x=>x.b),kay=il.filter(x=>!x.b);
  return`<div class="en"><div class="baslik"><h1>Başvurularım</h1><p class="kucuk" style="margin-top:6px">İlanda “Başvurdum” dediklerin ve kaydettiklerin.</p></div>${il.length?(bas.length?`<h2 class="grup">Başvurdukların <span class="num">${bas.length}</span></h2>${bas.map(ilk).join("")}`:"")+(kay.length?`<h2 class="grup">Kaydettiklerin <span class="num">${kay.length}</span></h2>${kay.map(ilk).join("")}`:""):`<div class="bos"><h3>Başvurduğun ilanlar burada</h3><p>Bir ilana başvurunca o ilanın sayfasındaki “Başvurdum” düğmesine bas. Son günleri burada sırayla görürsün.</p><button class="ikinci" data-sekme="ilan">İlanlara göz at</button></div>`}
  <div class="baslik" style="margin-top:20px"><h1>ÖSYM tercih listem</h1><p class="kucuk" style="margin-top:6px">${l.length?`${l.length} / 30 tercih. Sırayı oklarla değiştir.`:"En çok 30 tercih ekleyebilirsin."}</p></div>${l.length?l.map(({x,k},i)=>`<div class="tercih"><span class="no num">${i+1}</span><div>${k?`<button data-ac="${esc(k.id)}"><h3>${esc(k.unvan)}</h3><p class="yer">${esc(k.kurum)}<br>${yerYazi(k)}</p></button><div class="puanlar" style="margin-top:6px">${fark(k)}</div>`:"<p>Yükleniyor…</p>"}<p class="kucuk">${esc(DONEM[x.id.split(":")[0]]?.kisaAd)}, kod ${esc(x.id.split(":")[1])}</p><div class="islem"><button data-yapti="${i}" aria-pressed="${!!x.yapti}">${b(x.yapti?"dolu":"")}Tercih ettim</button><button data-sil="${i}">Çıkar</button></div></div><div class="oklar"><button data-yukari="${i}" aria-label="Yukarı taşı" ${i?"":"disabled"}>↑</button><button data-asagi="${i}" aria-label="Aşağı taşı" ${i<l.length-1?"":"disabled"}>↓</button></div></div>`).join("")+`<p class="kucuk" style="padding-top:18px">Kadro kodları her dönem değişir. Tercihini ÖSYM Aday İşlemleri Sistemi’nden, o dönemin kılavuzundaki kodlarla yapmalısın.</p>`
    :`<div class="bos"><h3>Listen boş</h3><p>ÖSYM sekmesinde beğendiğin kadroya “Listeme ekle” de, burada sıralayalım.</p><button class="ikinci" data-sekme="kadro">Kadrolara bak</button></div>`}</div>`}

/* ---------- bildirim ---------- */
function plusAc(){G.paket=G.paket||"yil";const u=sanaIlan().length,o=osymVar()&&VERI[sonDonem()]?gecerli(sonDonem()).length:0,li=x=>`<li>${b("dolu")}<span>${x}</span></li>`;
  pencereAc(`<section class="ozel plusSayfa"><p class="kucuk">Atanıyosun Plus</p><h2>Sana uyan her alımı şart şart gör</h2><ul>${li(`${u} ilanın${o?` ve ${o} ÖSYM kadrosunun`:""} hepsinde uygunluk sonucu`)}${li("Hangi şartı tuttuğun, hangisine bakman gerektiği")}${li("Kadroların geçmiş taban puanları ve puanına göre sıralama")}${li("Seçtiğin il ve bölüme yeni alım çıkınca bildirim")}${li("Son başvuru günü yaklaşınca hatırlatma")}</ul><div class="paket" role="radiogroup" aria-label="Plus paketi">${[["yil","Yıllık","₺999","yılda","Ayda ₺83,25’e gelir","%58 daha ucuz"],["ay","Aylık","₺199","ayda","Her ay yenilenir",""]].map(([k,ad,f,bir,alt,rozet])=>`<button class="paketSec" role="radio" aria-checked="${G.paket===k}" data-paket="${k}">${rozet?`<span class="rozet">${rozet}</span>`:""}<span class="kucuk">${ad}</span><b>${f} <small>${bir}</small></b><span class="kucuk">${alt}</span></button>`).join("")}</div><button class="ana" data-satin>${G.paket==="yil"?"Yıllık Plus’a geç · ₺999":"Aylık Plus’a geç · ₺199"}</button><p class="kucuk" style="margin-top:12px">İstediğin zaman iptal edebilirsin. İlanların kendisi ve resmî bağlantılar herkese açık.</p></section>${window.ATN_YERLI?"":`<button class="ikinci" style="width:100%;margin-top:16px" data-plustest>${plus()?"Deneme: Plus’ı kapat":"Deneme: Plus’ı aç"}</button>`}<p class="kucuk" style="margin-top:8px">Bu düğme sadece senin denemen için, mağazaya çıkmadan kaldıracağım.</p>`)}
const DISKAYNAK=[{ad:"İŞKUR kamu işçi ilanları",ac:"Bakanlık, üniversite ve diğer kurumların sürekli ve geçici işçi alımları",u:"https://esube.iskur.gov.tr/Istihdam/AcikIsIlanAra.aspx",tur:["isci"]},{ad:"Belediye şirketlerinin işçi ilanları",ac:"İŞKUR’un kurum dışı kamu işçi alımları sayfası, il il",u:"https://www.iskur.gov.tr/ilanlar/kurumdisi-kamu-isci-alim-ilanlari/",tur:["isci"]},{ad:"MSB personel alımları",ac:"Uzman erbaş, sözleşmeli er, astsubay ve MSB sivil personel alımları",u:"https://personeltemin.msb.gov.tr/",tur:["memur","isci"]}];
const YASAL={hakkinda:["Atanıyosun hakkında",`<p>Atanıyosun, kamudaki iş ilanlarını ve ÖSYM tercih kadrolarını tek yerde toplar ve bilgilerine göre ayırır.</p><h3>Bir devlet kurumu değiliz</h3><p>Atanıyosun’un hiçbir kamu kurumuyla bağı yoktur. Başvuru almaz, atama yapmaz, atanma garantisi vermez. Başvurular yalnızca resmî kanallardan yapılır.</p><h3>Bilgiler nereden geliyor?</h3><p>İlanlar Kariyer Kapısı (kariyerkapisi.gov.tr), Resmî Gazete (resmigazete.gov.tr), Kamu İlan (kamuilan.sbb.gov.tr) ve kurumların kendi sitelerinden alınır. İŞKUR ve MSB ilanlarının otomatik okunmasına izin vermediği için onlara resmî sayfalarından bakmanı sağlarız. Kadrolar ve taban puanlar ÖSYM’nin yayımladığı kılavuz ve sonuç belgelerindendir (osym.gov.tr). Her ilanda resmî bağlantı ve son kontrol zamanı yazar.</p><h3>Eşleştirme nasıl yapılır?</h3><p>İlanın ve kadronun şartları, senin girdiğin bilgilerle karşılaştırılır. Emin olamadığımız şart “kontrol et” olarak gösterilir. Sonuç bir yardımdır, son karar için resmî ilanı oku.</p><h3>İletişim</h3><p>Uygulama sahibi: Şükrü Kara<br><a href="mailto:memurbultenisite@gmail.com">memurbultenisite@gmail.com</a></p>`],
  gizlilik:["Gizlilik ve KVKK",`<p>Bu metin, Atanıyosun’u kullanırken bilgilerinin nasıl işlendiğini anlatır.</p><h3>Hangi bilgileri istiyoruz?</h3><p>Mezuniyet, bölüm, puan, il, ehliyet, sertifika, yabancı dil, doğum tarihi ve cinsiyet. Hepsi isteğe bağlıdır. TC kimlik numarası, e-Devlet şifresi, ad soyad, telefon ya da sağlık bilgisi istemiyoruz. EKPSS seçimi yalnızca uygun kadroları göstermek için kullanılır.</p><h3>Nerede saklanıyor?</h3><p>Girdiğin bilgiler, listelerin ve işaretlerin yalnızca bu cihazda, tarayıcının ya da uygulamanın kendi deposunda tutulur. Bize gönderilmez, sunucumuzda saklanmaz, kimseyle paylaşılmaz.</p><h3>Silme hakkın</h3><p>Profil sayfasındaki “Tüm verilerimi sil” düğmesiyle bütün bilgilerini tek dokunuşla silebilirsin. Uygulamayı silmek de aynı sonucu verir.</p><h3>Ödemeler</h3><p>Plus aboneliği App Store ya da Google Play üzerinden alınır. Ödeme bilgilerin bu mağazalarda kalır, bize ulaşmaz.</p><h3>Barındırma</h3><p>Uygulama GitHub Pages üzerinde yayınlanır. GitHub, hizmetini sunarken teknik kayıtlar (IP adresi gibi) tutabilir.</p><h3>Başvuru ve iletişim</h3><p>6698 sayılı KVKK’nın 11. maddesindeki hakların için bize yazabilirsin.</p>`],
  kosullar:["Kullanım şartları",`<p>Atanıyosun’u kullanarak aşağıdakileri kabul etmiş olursun.</p><h3>Bilgilendirme amaçlıdır</h3><p>Uygulamadaki ilan, kadro, şart ve taban puan bilgileri resmî kaynaklardan derlenir. Kaynaklar değişebilir ya da hata içerebilir. Başvurmadan önce resmî ilanı okumak senin sorumluluğundadır. Gösterilen geçmiş tabanlar ve uygunluk sonuçları atanma garantisi değildir.</p><h3>Plus aboneliği</h3><p>Plus aylık ücretlidir ve mağaza hesabından iptal edilene kadar her ay yenilenir. İptal ettiğinde o ayın sonuna kadar Plus açık kalır. Ücret ve iade kuralları App Store ve Google Play koşullarına tabidir.</p><h3>Kullanım</h3><p>Uygulamayı kurallara aykırı amaçla, otomatik araçlarla toplu veri çekmek için ya da başkalarını yanıltmak için kullanamazsın.</p>`]};
function yasalAc(k){if(k==="tanitim"){pencere.close();S.tanitim=0;S.tamam=false;S.adim=0;kaydet();return acilis()}const[h,m]=YASAL[k];pencereAc(`<h2>${h}</h2><div class="yasal">${m}</div>`)}
function bildirimSayfa(){const izin=("Notification"in window)?Notification.permission:"yok",izk=izin==="granted"?"":`<section class="izinKart"><span class="ikonB">${IK("M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 22h4")}</span><h3>Yeni ilan çıkınca haber verelim mi?</h3><p>Profiline uyan bir ilan çıktığında telefonuna bildirim gelir. İstediğin zaman buradan kapatabilirsin.</p>${izin==="denied"?`<p class="kucuk">Bildirim izni kapalı. Telefonunun ayarlarından Atanıyosun için açabilirsin.</p>`:`<button class="ana" data-izin>Bildirimleri aç</button>`}</section>`,a=(k,ad,alt)=>`<button class="ayar" data-bil="${k}" aria-pressed="${!!S.bil[k]}"><span><strong>${ad}</strong><span class="kucuk">${alt}</span></span>${b(S.bil[k]?"dolu":"")}</button>`;
  const yer=S.il.length?S.il.length>3?S.il.slice(0,3).join(", ")+` ve ${S.il.length-3} il daha`:S.il.join(", "):"Tüm Türkiye",ne=S.tur.length===Object.keys(TUR).length?"Bütün alım türleri":S.tur.map(t=>TUR[t][0]).join(", ");
  return`<div class="en"><div class="baslik"><h1>Bildirimler</h1></div>${izk}<div class="baslik" style="padding-bottom:0"><p class="kucuk" style="margin-top:6px">Bu üçü herkese açık.</p></div><div class="ayarlar">${a("tercih","Tercih dönemi","Başladığında ve son gün")}${a("kilavuz","Yeni kılavuz","Uygulamaya eklendiğinde")}${a("sonuc","Yerleştirme sonuçları","Açıklandığında")}</div></div>
  <section class="ozel"><div class="en"><h2>Sana uyan alım çıkınca haberin olsun</h2><p>Yalnızca seçtiğin tür, yer ve bölümler için bildirim gelir.</p><ul><li>${b("dolu")}<span>${esc(ne)}</span></li><li>${b("dolu")}<span>${esc(yer)}</span></li>${S.prog.slice(0,3).map(p=>`<li>${b("dolu")}<span>${esc(progAd(p))}</span></li>`).join("")}${S.prog.length>3?`<li>${b("dolu")}<span>${S.prog.length-3} bölüm daha</span></li>`:""}</ul>${plus()?`<p class="fiyat">Açık</p>`:`<p class="fiyat">₺199 <small>ayda, Plus ile</small></p><button class="ana" data-plus>Plus’ı incele</button>`}</div></section>`}

/* ---------- profil ---------- */
function profilSayfa(){if(misafir())return`<div class="en"><div class="baslik"><h1>Profilim</h1></div>${ozet()}</div>`;
  const K=VERI[sonDonem()]?.K||{},n=belgeSay(),ser=sertifikalar(),kp=osymVar()&&S.sinav==="kpss",ayri=new Set([...EHK,...DILK,...ser.map(x=>x[0]),...CALIS]),bl=Object.keys(n).filter(c=>!ayri.has(c)).sort((a,c)=>n[c]-n[a]);
  const varlar=l=>l.filter(x=>S.belge[x[0]]==="var").map(x=>x[1]).join(", ");
  /* [adım, ad, değer, boş mu] */
  const ek=[...(osymVar()?[["puan",puanTuru()+" puanı",S.puan[pAnahtar()],!puanim()]]:[]),["ehliyet","Ehliyet",hicbiri(EHK)?"Yok":varlar(EHLIYET),!EHK.some(c=>S.belge[c])],["sertifika","Sertifika",sertAd().join(", ")||"Yok",!sertCevap()],
    ...(kp?[["dil","Yabancı dil",S.dil==="yok"?"Yok":/^[A-E]$/.test(S.dil)?`İngilizce, ${S.dil} düzeyi`:"Başka bir dil",!S.dil]]:[]),
    ["kisi","Doğum tarihi ve cinsiyet",[dogumYaz(),{K:"Kadın",E:"Erkek"}[S.cins]].filter(Boolean).join(", "),!tamDogum()||!S.cins]];
  const sat=([i,ad,d,bos])=>`<button class="ayar" data-duzenle="${i}"><span><span class="kucuk">${ad}${YARDIM[i]?`<span class="yardim" role="button" tabindex="0" data-yardim="${i}" aria-label="${ad} neden soruluyor">?</span>`:""}</span><strong ${bos?'class="eksik"':""}>${esc(d&&!(bos&&d==="Yok")&&!(bos&&i==="dil")?d:"Cevaplamadın")}</strong></span><span class="git">${bos?"Ekle":"Değiştir"}</span></button>`;
  const ok=belgeSay(),topla=l=>l.reduce((a,c)=>a+(ok[c]||0),0),sana=sanaIlan(),kd=osymVar()&&VERI[sonDonem()]?eslesen(sonDonem()):[],
    ETK={puan:[kd.length,"kadronun taban karşılaştırması"],ehliyet:[topla(EHK),"kadro"],sertifika:[topla(ser.map(x=>x[0])),"kadro"],dil:[topla(DILK),"kadro"],kisi:[sana.filter(x=>x.i.yas).length+kd.filter(r=>r.k.cins||r.k.belge.some(c=>YASKOD[r.k.donem]?.[c])).length,"ilan ve kadro"]},
    eks=ek.filter(x=>x[3]).map(([i,ad])=>`<button class="ayar" data-duzenle="${i}"><span><strong>${ad}</strong><span class="kucuk">${ETK[i]?.[0]?`${ETK[i][0]} ${ETK[i][1]} etkiliyor`:"Yeni ilanlarda gerekebilir"}</span></span><span class="doldur">Doldur</span></button>`).join("");
  const top=ek.length+bl.length,eksik=ek.filter(x=>x[3]).length+bl.filter(c=>!S.belge[c]).length,yz=Math.round((top-eksik)/top*100);
  return`<div class="en"><div class="baslik"><h1>Profilim</h1></div><section class="ozet doluluk"><div><h2>${eksik?`${eksik} bilgi eksik`:"Bilgilerin tamam"}</h2><b class="num">%${yz}</b></div><span class="bar"><i style="width:${yz}%"></i></span><p>Boş bıraktığın şart seni elemez, “kontrol et” olarak görünür.</p></section>${eks?`<h2 class="grup">Eksik bilgilerin</h2><div class="ayarlar eksikler">${eks}</div><h2 class="grup">Bilgilerin</h2>`:""}
  <div class="ayarlar">${[["tur","Aradığın iş",S.tur.length===Object.keys(TUR).length?"Hepsi":S.tur.map(t=>TUR[t][0]).join(", ")],...(S.tur.includes("memur")?[["sinav","Sınav",{kpss:"KPSS",ekpss:"EKPSS",yok:"Girmedim"}[S.sinav]]]:[]),["duzey","Mezuniyet",DUZ[S.duzey][0]],...(S.duzey==="ilkogretim"?[]:[["bolum","Bölüm",S.prog.map(progAd).join(", ")]]),...ek,["il","İl",S.il.join(", ")||"Tüm Türkiye"]].map(sat).join("")}</div>
  ${bl.length?`<h2 class="grup">Kurumların özel şartları <span class="num">${bl.length}</span></h2><p class="kucuk" style="margin-top:-4px">Sana uyan kadrolarda istenenler. Metnini kadronun içinde okuyabilirsin.</p><div class="ayarlar">${bl.map(c=>`<div class="belge"><strong>${esc(K[c].kisa)}</strong><span class="kucuk blok">${n[c]} kadroyu etkiliyor</span>${uclu(c,S.belge[c]||"",/şart|çalış|uygunluk/i.test(K[c].kisa)?[["var","Uyuyorum"],["yok","Uymuyorum"]]:[["var","Var"],["yok","Yok"]])}</div>`).join("")}</div>`:""}
  <button class="plusSerit" data-plus><span><small>Üyeliğin</small><strong>${plus()?"Atanıyosun Plus (deneme)":"Ücretsiz, Plus’a geç"}</strong></span>${GERI.replace("M14.500 5l-7 7 7 7","M9.500 5l7 7-7 7")}</button><h2 class="grup">Uygulama</h2><div class="ayarlar">${[["hakkinda","Atanıyosun hakkında","Kaynaklar, nasıl çalışır"],["gizlilik","Gizlilik ve KVKK","Hangi bilgiyi nerede tutuyoruz"],["kosullar","Kullanım şartları",""],["tanitim","İlk açılışı yeniden göster",""]].map(([k,a,b2])=>`<button class="ayar" data-yasal="${k}"><span><strong>${a}</strong>${b2?`<span class="kucuk">${b2}</span>`:""}</span><span class="git">Aç</span></button>`).join("")}</div><h2 class="grup">Verilerim</h2><p class="kucuk">Bilgilerin yalnızca bu cihazda duruyor. Silersen cevapların ve listelerin geri gelmez.</p><div id="silKutu"><button class="ikinci" style="margin-top:12px" data-silsor>Tüm verilerimi sil</button></div></div>`}

/* ---------- çizim ve olaylar ---------- */
const IKON={ilan:IK("M5 4h14v17H5zM9 9h6M9 13h6M9 17h3"),kadro:IK("M4 20V10M10 20V4M16 20v-8M21 20H3"),liste:IK("M6 3h12v18l-6-4-6 4z"),profil:IK("M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7")};
const SEKME=[["ilan","İlanlar",ilanSayfa],["kadro","ÖSYM",kadroSayfa],["liste","Başvurularım",listeSayfa],["profil","Profil",profilSayfa]],SAYFA={...Object.fromEntries(SEKME.map(x=>[x[0],x[2]])),bildirim:bildirimSayfa};
function ciz(ust=true){if(!S.tamam)return acilis();$("#acilis").hidden=true;$("#uyg").hidden=false;
  $("#menu").innerHTML=SEKME.map(([k,ad])=>`<button data-sekme="${k}" ${G.sekme===k?'aria-current="page"':""}><span class="simge">${IKON[k]}</span>${ad}${k==="liste"&&S.liste.length+S.ilan.length?` (${S.liste.length+S.ilan.length})`:""}</button>`).join("");
  $("#sayfa").innerHTML=SAYFA[G.sekme]();if(ust)scrollTo(0,0)}
const hataYaz=h=>`<div class="bos"><h3>Kadro verisi yüklenemedi</h3><p>İnternet bağlantını kontrol edip tekrar dene.</p><button class="ikinci" onclick="location.reload()">Tekrar dene</button></div>`;
async function hazirla(){const id=sonDonem();if(!VERI[id]){if(S.tamam)ciz();try{await yukle(id)}catch(e){if(S.tamam){$("#acilis").hidden=true;$("#uyg").hidden=false;$("#sayfa").innerHTML=`<div class="en">${hataYaz()}</div>`}return}}
  S.tamam?ciz():acilisTazele();
  const kalan=window.KPSS_DONEMLER.filter(d=>(S.sinav==="ekpss")===(d.grup==="ekpss")&&d.grup!=="bakanlik").map(d=>d.id).concat(S.liste.map(x=>x.id.split(":")[0]));
  for(const d of new Set(kalan))try{await yukle(d)}catch(e){}
  if(S.tamam&&!pencere.open&&document.activeElement?.tagName!=="INPUT")ciz(false)}
function donemSec(id){G.donem=id;G.goster=30;if(VERI[id])return ciz(false);ciz(false);yukle(id).then(()=>G.donem===id&&G.sekme==="kadro"&&ciz(false),()=>$("#kadroGovde").innerHTML=hataYaz())}
function listeEkle(id){const i=S.liste.findIndex(x=>x.id===id);if(i>=0){S.liste.splice(i,1);bilgiVer("Listenden çıkarıldı")}else if(S.liste.length>=30)return bilgiVer("Liste dolu: en çok 30 tercih");else{S.liste.push({id});bilgiVer("Listene eklendi")}kaydet()}
const degis=(a,v)=>{const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)};
let duzenle=false;
const puanKontrol=()=>{const v=(S.puan[pAnahtar()]||"").trim();if(v&&sayi(v)===null){$("#puanHata").textContent="Puanı 0 ile 100 arasında yaz, örneğin 78,45.";$("#puan").focus();return false}return true};
const hapGoster=()=>{const a=$(".suz.ince [aria-pressed=true]");if(a)a.parentElement.scrollLeft=a.offsetLeft-a.parentElement.offsetLeft-60};
const puanKontrol2=()=>{if(sayi(S.puan[pAnahtar()])===null)delete S.puan[pAnahtar()];return true};
document.addEventListener("click",e=>{const yd=e.target.closest("[data-yardim]");if(yd)return bilgiVer(YARDIM[yd.dataset.yardim]);const t=e.target.closest("button");if(!t)return;const d=t.dataset,y=scrollY;
  if("sekme"in d){G.sekme=d.sekme;G.goster=30;return ciz()}
  if("tur"in d){degis(S.tur,d.tur);kaydet();acilis();return scrollTo(0,y)}
  if("ilanagit"in d){Object.assign(F,{kim:"sana",tur:"",yer:"",ara:"",goster:30});$("#ilanGovde").innerHTML=ilanListe();return $("#ilanGovde").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
  if("f"in d){F[d.f]=d.v;F.goster=30;if(d.f==="kim"){F.tur="";F.yol=""}$("#ilanGovde").innerHTML=ilanListe();hapGoster();return}
  if("ilandaha"in d){F.goster+=30;$("#ilanGovde").innerHTML=ilanListe();return}
  if("paylas"in d)return paylas(d.paylas);
  if("ilan"in d)return ilanAc(d.ilan);
  if("kendin"in d)return kendinAc();
  if("ilankaydet"in d||"basvurdum"in d){const id=d.ilankaydet||d.basvurdum;ilanIsaret(id,"basvurdum"in d);return pencere.open?ilanAc(id):ciz(false)}
  if("sinav"in d){if(S.sinav!==d.sinav){S.sinav=d.sinav;G.donem=null}kaydet();acilis();return hazirla()}
  if("duzey"in d){if(S.duzey!==d.duzey){S.duzey=d.duzey;S.prog=[];aramaMetni=""}kaydet();return acilis()}
  if("prog"in d){degis(S.prog,d.prog);kaydet();$("#progCip").innerHTML=cipler(S.prog,progAd,"data-prog");$("#progSonuc").innerHTML=progSonuc();const g=$(`.soru>[data-prog^=genel-]`);if(g){const on=S.prog.includes(g.dataset.prog);g.setAttribute("aria-pressed",on);g.querySelector(".b").classList.toggle("dolu",on)}return acilisTazele()}
  if("il"in d){d.il?degis(S.il,d.il):S.il=[];kaydet();document.querySelectorAll("[data-il]").forEach(x=>{const on=x.dataset.il?S.il.includes(x.dataset.il):!S.il.length;x.setAttribute("aria-pressed",on);x.querySelector(".b").classList.toggle("dolu",on)});return acilisTazele()}
  if("geri"in d){if(duzenle&&(bilgiTam()||!S.adim)){if(!puanKontrol2())return;S.tamam=true;duzenle=false;kaydet();ciz();return hazirla()}S.adim--;kaydet();acilis();return scrollTo(0,0)}
  if("serthepsi"in d){sertHepsi=!sertHepsi;$("#sertSonuc").innerHTML=sertListe();return}
  if("sertifika"in d||"sertad"in d){const a=sertAra;sertSec({kod:d.sertifika,ad:d.sertad});acilis();return scrollTo(0,a?0:y)}
  if("ehliyet"in d||"dil"in d){"dil"in d?dilSec(d.dil):cokluSec(EHK,d.ehliyet);acilis();return scrollTo(0,y)}
  if("gezin"in d){S.tamam=true;S.duzey="";S.prog=[];S.tur=Object.keys(TUR);F.kim="hepsi";kaydet();ciz();return hazirla()}
  if("basla"in d){S.tamam=false;S.adim=0;duzenle=false;F.kim="sana";kaydet();acilis();return scrollTo(0,0)}
  if("atla"in d){const ad=sorular()[S.adim][0];if(ad==="sinav")S.sinav="yok";if(ad==="puan")delete S.puan[pAnahtar()];if(ad==="bolum"&&!S.prog.length)S.prog=["genel-"+S.duzey];if(ad==="il")S.il=[];kaydet();return $("[data-ileri]").disabled?(acilis(),$("[data-ileri]").click()):$("[data-ileri]").click()}
  if("ileri"in d){if(!S.tur.includes("memur"))S.sinav="yok";const Q=sorular();if(Q[S.adim][0]==="puan"&&!puanKontrol())return;if(duzenle&&bilgiTam()||S.adim===Q.length-1){const ilk=!duzenle;S.tamam=true;duzenle=false;G.sekme=G.sekme||"ilan";kaydet();if(ilk)return tarama();ciz();return hazirla()}S.adim++;sertAra="";kaydet();acilis();scrollTo(0,0);return}
  if("ben"in d){G.sekme="profil";return ciz()}
  if("duzenle"in d){pencere.close();duzenle=true;S.adim=soruNo(d.duzenle);S.tamam=false;aramaMetni="";sertAra="";acilis();return scrollTo(0,0)}
  if("kapat"in d){pencere.close();ciz(false);return scrollTo(0,y)}
  if("belge"in d){const v=d.v&&t.getAttribute("aria-pressed")!=="true"?d.v:"";d.belge==="cins"?S.cins=v:v?S.belge[d.belge]=v:delete S.belge[d.belge];kaydet();ciz(false);return scrollTo(0,y)}
  if("silsor"in d){$("#silKutu").innerHTML=`<p style="margin-top:12px;font-weight:650">Cevapların ve listelerin silinsin mi?</p><div class="ekle"><button class="ana" data-silevet>Evet, sil</button><button class="ikinci" data-silhayir>Vazgeç</button></div>`;return}
  if("silhayir"in d)return ciz(false);
  if("silevet"in d){try{localStorage.removeItem(ANAHTAR)}catch(e){}S=ILK();Object.assign(G,{sekme:"ilan",donem:null});duzenle=false;aramaMetni="";pencere.close();acilis();return bilgiVer("Verilerin silindi")}
  if("ac"in d){const k=bul(d.ac);return k&&ayrinti(k)}
  if("ekle"in d){listeEkle(d.ekle);const on=listede(d.ekle);t.textContent=on?"Listende":"Listeme ekle";if(pencere.open)t.className=on?"ikinci var":"ana";else{t.classList.toggle("var",on);const m=$('#menu [data-sekme=liste]');m.lastChild.textContent="Listem"+(S.liste.length+S.ilan.length?` (${S.liste.length+S.ilan.length})`:"")}return}
  if("suz"in d){G.suz=d.suz;G.goster=30;$("#kadroGovde").innerHTML=kadroListe();return}
  if("daha"in d){G.goster+=30;$("#kadroGovde").innerHTML=kadroListe();return}
  if("yapti"in d){S.liste[d.yapti].yapti=!S.liste[d.yapti].yapti;kaydet();return ciz(false)}
  if("sil"in d){S.liste.splice(+d.sil,1);kaydet();return ciz(false)}
  if("yukari"in d||"asagi"in d){const i=+(d.yukari??d.asagi),j=i+("yukari"in d?-1:1);[S.liste[i],S.liste[j]]=[S.liste[j],S.liste[i]];kaydet();return ciz(false)}
  if("bil"in d){S.bil[d.bil]=!S.bil[d.bil];kaydet();return ciz(false)}
  if("plustest"in d){S.plus=!S.plus;kaydet();pencere.close();ciz(false);return bilgiVer(S.plus?"Plus açık (deneme)":"Plus kapalı")}
  if("paket"in d){G.paket=d.paket;return plusAc()}
  if("izin"in d){if("Notification"in window)Notification.requestPermission().then(()=>ciz(false));return}
  if("sonucgor"in d){ciz();return hazirla()}
  if("yasal"in d)return yasalAc(d.yasal);
  if("tanitim"in d){S.tanitim=+d.tanitim;kaydet();return acilis()}
  if("tanitimbitti"in d){S.tanitim=9;kaydet();return acilis()}
  if("plus"in d)return plusAc();
  if("satin"in d)return bilgiVer("Satın alma mağaza sürümünde açılacak")});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="puan"){S.puan[pAnahtar()]=t.value;$("#puanHata").textContent="";kaydet();$("#puanCetvel").innerHTML=puanCetvel();acilisTazele()}
  if(t.id==="sertAra"){sertAra=t.value;$("#sertSonuc").innerHTML=sertListe()}
  if(t.id==="progAra"){aramaMetni=t.value;$("#progSonuc").innerHTML=progSonuc()}
  if(t.id==="ilanAra"){F.ara=t.value;F.goster=30;const x=document.createElement("div");x.innerHTML=ilanListe();$("#ilanlar").replaceWith($("#ilanlar",x))}
  if(t.id==="kadroAra"){G.ara=t.value;G.goster=30;const x=document.createElement("div");x.innerHTML=kadroListe();$("#kartlar").replaceWith($("#kartlar",x));$("#kadroSay").textContent=$("#kadroSay",x).textContent}});
document.addEventListener("change",e=>{if(e.target.id==="ilanYer"){F.yer=e.target.value;F.goster=30;$("#ilanGovde").innerHTML=ilanListe()}if(/^dg(Gun|Ay|Yil)$/.test(e.target.id)){const[y,a,g]=["#dgYil","#dgAy","#dgGun"].map(x=>$(x).value),son=new Date(+y||2000,+a||1,0).getDate();S.dogum=y||a||g?[y,a,+g>son?"":g].join("-"):"";kaydet();const id=e.target.id;$("#dogumSec").innerHTML=dogumSec();$("#"+id).focus();acilisTazele()}if(e.target.id==="donem")donemSec(e.target.value);if(e.target.id==="sira"){G.sira=e.target.value;$("#kadroGovde").innerHTML=kadroListe()}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="puan")$("[data-ileri]").click()});
pencere.addEventListener("cancel",()=>{const y=scrollY;setTimeout(()=>{ciz(false);scrollTo(0,y)})});
if(!S.tamam)acilis();hazirla();
/* paylaşılan bağlantı: #ilan=... */
const hashAc=()=>{const m=location.hash.match(/^#ilan=([\w-]+)/);if(m&&ilanBul(m[1])){if(!S.tamam){S.tamam=true;S.duzey=S.duzey||"";kaydet();ciz()}ilanAc(m[1]);history.replaceState(null,"",location.pathname+location.search)}};hashAc();addEventListener("hashchange",hashAc);
}
