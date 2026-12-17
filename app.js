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
const TUR={memur:["Memur","KPSS ya da kurum sınavıyla"],sozlesmeli:["Sözleşmeli personel","4/B ve kurumsal sözleşmeli"],isci:["İşçi","Bakanlıklar, KİT’ler ve diğer kurumlar"],akademik:["Akademik","Öğretim üyesi, öğretim ve araştırma görevlisi"],asker:["Askerî","Subay, uzman erbaş, sözleşmeli er"],sirket:["Kamu şirketi","TUSAŞ gibi şirketlerin kendi alımları"]};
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
const ILK=()=>({tamam:false,adim:0,tur:Object.keys(TUR),sinav:"kpss",duzey:"",puan:{},prog:[],il:[],belge:{},cins:"",liste:[],ilan:[],bil:{tercih:true,kilavuz:true,sonuc:true}});
let S=ILK();try{S=Object.assign(S,JSON.parse(localStorage.getItem(ANAHTAR)||"{}"))}catch(e){}
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(S))}catch(e){}};
const G={sekme:"bugun",donem:null,suz:"hepsi",sira:"puan",goster:30,ara:""};
const pAnahtar=()=>S.sinav==="ekpss"?"ekpss-"+S.duzey:S.duzey;
const puanim=()=>S.sinav==="yok"?null:sayi(S.puan[pAnahtar()]);
const sonDonem=()=>S.sinav==="ekpss"?"ekpss-2026":"2026-2";
const puanTuru=()=>S.sinav==="yok"?"":S.sinav==="ekpss"?"EKPSS":DUZ[S.duzey]?.[1]||"";
const osymVar=()=>S.sinav!=="yok"&&S.duzey!=="ilkogretim";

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
function bak(k){
  if(k.duzey!==S.duzey)return null;const K=VERI[k.donem].K,es=[];
  for(const c of k.mez){const d=K[c];for(const p of S.prog){
    if(d.tur==="genel"){if(d.duzey===S.duzey)es.push({c,p})}
    else if(d.tur==="program"){if(d.program===p||(d.programlar||[]).includes(p))es.push({c,p})}
    else if(PROG[p]&&d.duzey===S.duzey){const n=PROG[p].n;if((d.tam||[]).some(t=>n.split(" / ").includes(t))||(d.anahtar||[]).some(t=>n.includes(t)))es.push({c,p,metin:true})}}}
  if(!es.length)return null;
  const belge=k.belge.map(c=>({c,d:S.belge[c]||""}));
  const cins=!k.cins?"":!S.cins?"kontrol":S.cins===k.cins?"var":"yok";
  const yok=belge.some(x=>x.d==="yok")||cins==="yok";
  const metin=es.every(x=>x.metin);
  const eksik=belge.filter(x=>!x.d).length+(cins==="kontrol")+metin;
  return{k,es,belge,cins,metin,durum:yok?"yok":eksik?"kontrol":"uygun",eksik}}
/* ---------- açık ilanlar ---------- */
const ILAN=window.ATN_ILAN,BOL=ILAN.bolumler.map(([ad,d,ids])=>({ad:baslik(ad),d,ids:new Set(ids)}));
ILAN.ilanlar.forEach(i=>{i.kurum=baslik(i.k);i.ad=baslik(i.b);i.ara=norm(i.kurum+" "+i.b+" "+i.il.join(" ")+" "+(i.ic||""))});
/* resmî kaynaklardan en eski okunanın saati: liste olduğundan yeni görünmesin */
const guncel=x=>{const k=ILAN.kaynak||{},a=(x?[k[x]]:[k.kk,k.rg,k.iskur]).filter(Boolean).sort((a,c)=>a.t+a.s<c.t+c.s?-1:1)[0]||{t:ILAN.guncelleme,s:ILAN.saat};return tarih(a.t)+", "+a.s};
const acikIlan=()=>{const g=bugun();return ILAN.ilanlar.filter(i=>gunNo(i.s)>=g)};
const basladi=i=>!i.a||gunNo(i.a)<=bugun();
/* null: sana göre değil · uygun: aranan bölümlerden birindensin · kontrol: şartı ilandan okumak gerek */
function ilanBak(i){
  if(!S.tur.includes(i.g))return null;
  if(i.oz==="hukumlu"||i.oz==="engelli"&&S.sinav!=="ekpss")return null;
  if(S.il.length&&i.il.length&&!i.il.some(x=>S.il.includes(x)))return null;
  if((i.g==="akademik"||/^A Grubu/.test(i.t))&&S.duzey!=="lisans")return null;
  if(/LİSE MEZUNU|LİSANS MEZUNU/.test(i.b)&&S.duzey==="ilkogretim")return null;
  const not=[];let bol="";
  if(i.y==="kpss"){const p=puanim();if(S.sinav==="yok"||S.duzey==="ilkogretim"||S.sinav==="kpss"&&p&&p<60)return null;if(S.sinav==="ekpss")not.push("KPSS puanı istiyor")}
  if(i.bl&&i.bl.length){const e=i.bl.map(x=>BOL[x]).find(x=>S.prog.some(p=>x.ids.has(p)));if(!e)return null;bol=e.ad}
  else if(i.en&&!/İlk/.test(i.en)&&S.duzey==="ilkogretim")return null;
  if(i.kap==="il"||i.kap==="ilce")not.push(`${i.kap==="ilce"&&i.ic?baslik(i.ic):i.il[0]||"İlan yeri"} içinde oturuyor olman gerek`);
  return{durum:bol&&!not.length?"uygun":"kontrol",bol,not}}
const ilanDurum=(i,r)=>r?r.bol?`Bölümün aranıyor: ${r.bol}`+(r.not.length?". "+r.not[0]:""):r.not[0]||"Şartlarını ilandan kontrol et":i.oz==="engelli"?"Engelli adaylar için":i.oz==="hukumlu"?"Eski hükümlü ve TMY adayları için":i.bl&&i.bl.length&&S.tur.includes(i.g)?"Seçtiğin bölüm ya da il uymuyor":"Seçimlerine uymuyor";
const sanaIlan=()=>acikIlan().map(i=>({i,r:ilanBak(i)})).filter(x=>x.r);
const ilanYer=(i,hepsi)=>i.il.length?esc(!hepsi&&i.il.length>3?`${i.il[0]}, ${i.il[1]} ve ${i.il.length-2} il daha`:i.il.join(", "))+(i.ic&&!/MERKEZ/.test(i.ic)&&norm(i.ic)!==norm(i.il[0])?" / "+esc(baslik(i.ic)):""):"Yeri ilanda yazıyor";
const gunKutu=i=>{if(i.tb)return`<span class="gun num belirsiz">?<small>son gün ilanda</small></span>`;const g=bugun(),k=gunNo(i.s)-g,a=i.a?gunNo(i.a)-g:0;return a>0?`<span class="gun num yakin">${a}<small>gün sonra açılıyor</small></span>`:`<span class="gun num">${k||"Son"}<small>${k?"gün kaldı":"gün"}</small></span>`};
const ilanSatir=({i,r})=>`<button class="ilan" data-ilan="${esc(i.i)}">${gunKutu(i)}<span><h3>${esc(i.ad)}</h3><span>${esc(i.kurum)}</span><span class="kucuk">${ilanYer(i)}${i.n&&!/^\d/.test(i.b)?`, ${i.n} kişi`:""}${S.ilan.some(x=>x.i===i.i&&x.b)?", başvurdun":""}</span><span class="durum">${b(r?r.durum==="uygun"?"dolu":"yarim":"yok")}<span>${esc(ilanDurum(i,r))}</span></span></span></button>`;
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
function kart(r){const k=r.k;return`<article class="kadro"><button data-ac="${esc(k.id)}"><h3>${esc(k.unvan)}</h3><p class="yer">${esc(k.kurum)}<br>${yerYazi(k)}</p>${cetvel(k)}<div class="puanlar">${fark(k)}</div><div class="durum">${b(r.durum==="uygun"?"dolu":r.durum==="yok"?"yok":"yarim")}<span>${esc(durumYazi(r))}</span></div></button>
  <div class="ekle"><button class="ikinci ${listede(k.id)?"var":""}" data-ekle="${esc(k.id)}">${listede(k.id)?"Listende":"Listeme ekle"}</button></div></article>`}

/* ---------- açılış ---------- */
let aramaMetni="",tumIl=false;
const sayacYaz=()=>{const id=sonDonem();if(!S.duzey)return`<span><b>${acikIlan().filter(i=>S.tur.includes(i.g)).length}</b> ilan</span><span>Cevapladıkça sana göre olanları sayacağım.</span>`;
  const o=osymVar()&&S.prog.length&&VERI[id]?gecerli(id).length:null;return`<span><b>${sanaIlan().length}</b> sana göre ilan</span>${o===null?"":`<span><b>${o}</b> ÖSYM kadrosu</span>`}`};
const secBtn=(on,veri,ad,alt="")=>`<button class="sec" aria-pressed="${on}" ${veri}>${b(on?"dolu":"")}<span>${ad}${alt?`<small>${alt}</small>`:""}</span></button>`;
const progSonuc=()=>{const q=norm(aramaMetni.trim()),w=q.split(/\s+/).filter(Boolean);if(q.length<2)return`<p class="kucuk">En az 2 harf yaz. Çift diploman varsa hepsini ekleyebilirsin.</p>`;
  const puan=n=>n===q||n.split(" / ").includes(q)?0:n.startsWith(q)?1:n.split(/[\s/·(-]+/).some(x=>x.startsWith(q))?2:3;
  const l=Object.values(PROG).filter(p=>p.duzey===S.duzey&&w.every(x=>p.n.includes(x))).sort((a,c)=>puan(a.n)-puan(c.n)||a.ad.localeCompare(c.ad,"tr"));
  return(l.slice(0,40).map(p=>secBtn(S.prog.includes(p.id),`data-prog="${p.id}"`,esc(p.ad),"Kod "+esc(p.id.replace(/^\w+-/,"").replace(/--$/,"")))).join("")||`<p>Bu adla bir ${DUZ[S.duzey][2]} bulamadım. Daha kısa yazmayı dene.</p>`)+(l.length>40?`<p class="kucuk">${l.length-40} sonuç daha var, biraz daha yaz.</p>`:"")};
const cipler=(a,ad,veri)=>a.length?`<div class="cipler">${a.map(x=>`<button class="cip" ${veri}="${esc(x)}" aria-label="${esc(ad(x))} seçimini kaldır">${esc(ad(x))} <span aria-hidden="true">×</span></button>`).join("")}</div>`:"";
const progSecici=()=>`<input class="ara" id="progAra" type="search" autocomplete="off" aria-label="Bölüm ara" placeholder="Örneğin ${S.duzey==="lisans"?"işletme":S.duzey==="onlisans"?"büro yönetimi":"bilişim"}" value="${esc(aramaMetni)}"><div id="progCip">${cipler(S.prog,progAd,"data-prog")}</div><div class="sonuclar" id="progSonuc">${progSonuc()}</div>${secBtn(S.prog.includes("genel-"+S.duzey),`data-prog="genel-${S.duzey}"`,"Listede yok","Yalnızca bölüm ayırmayan kadroları gösterir")}`;
const ilSecici=()=>`${secBtn(!S.il.length,'data-il=""',"Tüm Türkiye")}<div class="iller">${PLAKA.map((x,i)=>[x,i+1]).sort((a,c)=>a[0].localeCompare(c[0],"tr")).map(([x,n])=>`<button class="sec" data-il="${x}" aria-pressed="${S.il.includes(x)}">${b(S.il.includes(x)?"dolu":"")}<span>${x}</span></button>`).join("")}</div>`;
const SORU=[
  ["tur",()=>["Ne tür iş arıyorsun?","Birden fazla seçebilirsin.",Object.entries(TUR).map(([k,d])=>secBtn(S.tur.includes(k),`data-tur="${k}"`,d[0],d[1])).join("")]],
  ["sinav",()=>["Hangi sınava girdin?","Alımların bir kısmı sınav puanı istemiyor.",secBtn(S.sinav==="kpss",'data-sinav="kpss"',"KPSS","Lisans, ön lisans ve lise")+secBtn(S.sinav==="ekpss",'data-sinav="ekpss"',"EKPSS","Engelli kamu personeli sınavı")+secBtn(S.sinav==="yok",'data-sinav="yok"',"Sınava girmedim","ÖSYM kadrolarını gizler, ilanları gösterir")]],
  ["duzey",()=>["Mezuniyetin ne?","Başvuracağın düzeyi seç.",Object.entries(DUZ).map(([k,d])=>secBtn(S.duzey===k,`data-duzey="${k}"`,d[0],S.sinav==="kpss"&&d[1]?d[1]+" puanı":"")).join("")]],
  ["puan",()=>[`${puanTuru()} puanın kaç?`,"Puanını geçmiş tabanlarla karşılaştırmak için soruyorum. Bilmiyorsan boş bırak.",`<input class="puan num" id="puan" inputmode="decimal" autocomplete="off" aria-label="Puanın" placeholder="78,45" value="${esc(S.puan[pAnahtar()]||"")}"><p class="hata" id="puanHata" role="alert"></p>`],()=>osymVar()],
  ["bolum",()=>[{lisans:"Hangi bölümden mezunsun?",onlisans:"Hangi programdan mezunsun?",ortaogretim:"Hangi alandan mezunsun?"}[S.duzey],"Birden fazla seçebilirsin.",progSecici()],()=>S.duzey!=="ilkogretim"],
  ["il",()=>["Nerede çalışmak istersin?","İstediğin kadar il seç.",ilSecici()]]];
const sorular=()=>SORU.filter(q=>!q[2]||q[2]());
const soruNo=ad=>Math.max(0,sorular().findIndex(q=>q[0]===ad));
const bilgiTam=()=>!!(S.duzey&&S.tur.length&&(S.duzey==="ilkogretim"||S.prog.length));
function acilis(){const Q=sorular();S.adim=Math.min(S.adim,Q.length-1);const[h,a,g]=Q[S.adim][1](),ADIM=Q.length;$("#uyg").hidden=true;const e=$("#acilis");e.hidden=false;
  e.innerHTML=`<header class="ust"><div class="en"><div class="logo">${$("#uyg .logo").innerHTML}</div><div class="adimlar" role="img" aria-label="Soru ${S.adim+1} / ${ADIM}">${Array.from({length:ADIM},(_,i)=>`<i class="${i<=S.adim?"d":""}"></i>`).join("")}</div></div></header>
  <div class="soru en"><h1>${h}</h1><p class="ac">${a}</p>${/^<button class="sec"/.test(g)&&!/class="iller"/.test(g)?`<div class="secenekler">${g}</div>`:g}${S.adim?"":`<p class="kucuk" style="margin-top:22px">Kayıt yok. TC kimlik, e-Devlet ya da sağlık bilgisi istemiyorum. Cevapların yalnızca bu telefonda durur. Atanıyosun bir devlet kurumu değildir.</p>`}</div>
  <div class="alt"><div class="en"><div class="sayac" aria-live="polite">${sayacYaz()}</div><div class="sira">${S.adim?`<button class="geri" data-geri>Geri</button>`:""}<button class="ana" data-ileri ${ilerlenir()?"":"disabled"}>${S.adim===ADIM-1?"Kadrolarımı göster":duzenle&&bilgiTam()?"Kaydet":"Devam"}</button></div></div></div>`}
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
function takvim(){const g=bugun(),x=gunNo(TERCIH.bas)-g,y=gunNo(TERCIH.son)-g;if(y<0)return"";
  const[k,m]=x>1?[x+" gün",`${TERCIH.ad} tercihleri 17 Aralık’ta başlıyor.`]:x===1?["Yarın",`${TERCIH.ad} tercihleri başlıyor, 24 Aralık’ta bitiyor.`]:y===0?["Bugün",`${TERCIH.ad} tercihleri için son gün.`]:["Son "+(y+1)+" gün",`${TERCIH.ad} tercihleri 24 Aralık’ta bitiyor.`];
  return`<section class="takvim"><div class="en"><b>${k}</b><p>${m}</p></div></section>`}
function bugunSayfa(){const g0=bugun(),l=sanaIlan().sort((a,c)=>basladi(c.i)-basladi(a.i)||!!c.r.bol-!!a.r.bol||(a.i.s<c.i.s?-1:1)),hafta=l.filter(x=>basladi(x.i)&&!x.i.tb&&gunNo(x.i.s)-g0<=7).length,nt=t=>l.filter(x=>x.i.g===t).length,kat=Math.max(1,Math.ceil(Math.max(...S.tur.map(nt))/13));
  const sat=S.tur.map(t=>`<button class="turs" data-turgit="${t}"><span>${TUR[t][0]}</span><span class="toplar" aria-hidden="true">${'<i></i>'.repeat(Math.ceil(nt(t)/kat))}</span><b class="num">${nt(t)}</b></button>`).join("");
  let osym="";if(osymVar()){const id=sonDonem(),g=gecerli(id),p=puanim(),acik=acikDonem(id),ts=g.map(r=>olcu(r.k)?.t).filter(Boolean),gec=p?ts.filter(t=>t<=p).length:0,ad=DONEM[id].kisaAd;
    osym=`<section class="bol kutu"><h2>${!g.length?`${esc(ad)} kılavuzunda sana uyan kadro yok`:p&&ts.length?gec?acik?`Sana uyan ${g.length} kadro var, ${gec} tanesinde geçmiş tabanı geçiyorsun`:`Puanın ${ts.length} ÖSYM kadrosunun ${gec} tanesinde tabanı geçiyor`:acik?`Sana uyan ${g.length} kadro var, geçmiş tabanların en yakını senden ${yaz(Math.min(...ts)-p)} puan yüksek`:`ÖSYM kadrolarında en yakın taban senden ${yaz(Math.min(...ts)-p)} puan yüksek`:`Sana uyan ${g.length} ÖSYM kadrosu var`}</h2><p class="kucuk">${esc(ad)} kılavuzuna göre.${acik&&g.length?` Bu dönemin tabanları sonuçlar açıklanınca belli olacak. ${ts.length} kadronun geçmiş tabanı var.`:""}</p>${g.length?formCiz(g)+`<button class="ikinci" style="width:100%;margin-top:16px" data-sekme="kadro">${g.length} kadroyu gör</button>`:`<button class="ikinci" style="margin-top:14px" data-ben>Bilgilerimi düzenle</button>`}</section>`}
  return`${S.sinav==="kpss"&&osymVar()?takvim():""}<section class="kutu"><h1>Sana göre ${l.length} ilan var</h1><p>${hafta?`${hafta} tanesi bu hafta kapanıyor. `:""}Listede toplam ${acikIlan().length} ilan duruyor.</p><div class="turler">${sat}</div>${kat>1?`<p class="kucuk">Her yuvarlak yaklaşık ${kat} ilan</p>`:""}<button class="ana" style="margin-top:16px" data-turgit="">İlanları gör</button></section>
  <section class="bol kutu"><h2>Önce bunlara bak</h2><p class="kucuk">Bölümünü arayanlar ve süresi azalanlar. Son güncelleme: ${guncel()}.</p>${l.slice(0,5).map(ilanSatir).join("")||`<p class="bos">Seçimlerine uyan ilan yok. Bilgilerine tür ya da il eklemeyi dene.</p>`}</section>${osym}
  <p class="en kucuk" style="padding-block:26px">Atanıyosun bir devlet kurumu değildir. İlanlar Kariyer Kapısı, Resmî Gazete, İŞKUR ve kurumların kendi sitelerinden, kadrolar ÖSYM kılavuzlarından alınır. Geçmiş tabanlar atanma garantisi vermez. Başvurmadan önce resmî ilanı oku.</p>`}

/* ---------- ilanlar ---------- */
const F={kim:"sana",tur:"",yer:"",ara:"",goster:30};
const ilanSayfa=()=>`<div class="en"><div class="baslik"><h1>İlanlar</h1></div><div id="ilanGovde">${ilanListe()}</div></div>`;
function ilanListe(){const hep=acikIlan().map(i=>({i,r:ilanBak(i)})),sana=hep.filter(x=>x.r);let l=F.kim==="sana"?sana:hep;const top=l.length,turler=Object.keys(TUR).map(t=>[t,l.filter(x=>x.i.g===t).length]).filter(x=>x[1]);
  if(F.tur)l=l.filter(x=>x.i.g===F.tur);if(F.yer)l=l.filter(x=>x.i.c===F.yer);const q=norm(F.ara.trim());if(q)l=l.filter(x=>q.split(/\s+/).every(w=>x.i.ara.includes(w)));
  const g=bugun(),gr=[["Bu hafta kapanıyor",x=>basladi(x.i)&&!x.i.tb&&gunNo(x.i.s)-g<=7],["Başvurusu açık",x=>basladi(x.i)&&(x.i.tb||gunNo(x.i.s)-g>7)],["Yakında açılacak",x=>!basladi(x.i)]];
  let kalan=F.goster,h="";for(const[ad,f]of gr){const a=l.filter(f).sort((a,c)=>{const k=basladi(a.i)?"s":"a";return a.i[k]<c.i[k]?-1:a.i[k]>c.i[k]?1:!!c.r?.bol-!!a.r?.bol});if(!a.length||kalan<=0)continue;h+=`<h2 class="grup">${ad} <span class="num">${a.length}</span></h2><div class="liste">`+a.slice(0,kalan).map(ilanSatir).join("")+"</div>";kalan-=a.length}
  const s=(v,k,ad,on)=>`<button data-f="${k}" data-v="${v}" aria-pressed="${on}">${b(on?"dolu":"")}${ad}</button>`;
  return`<div class="suz" role="group" aria-label="Kimin ilanları">${s("sana","kim",`Sana göre ${sana.length}`,F.kim==="sana")}${s("hepsi","kim",`Tüm ilanlar ${hep.length}`,F.kim==="hepsi")}</div>
  <div class="suz ince" role="group" aria-label="İlan türü">${s("","tur",`Hepsi ${top}`,!F.tur)}${turler.map(([t,n])=>s(t,"tur",`${TUR[t][0].replace(" personel","")} ${n}`,F.tur===t)).join("")}</div>
  <div class="ikili"><input class="ara" id="ilanAra" type="search" autocomplete="off" aria-label="Kurum, meslek ya da il ara" placeholder="Kurum, meslek, il" value="${esc(F.ara)}"><select class="ara" id="ilanYer" aria-label="Kurum türü"><option value="">Tüm kurumlar</option>${Object.entries(YER).map(([k,a])=>`<option value="${k}" ${F.yer===k?"selected":""}>${a}</option>`).join("")}</select></div>
  <div id="ilanlar">${h||`<div class="bos"><h3>Bu seçimle ilan çıkmadı</h3><p>${F.kim==="sana"?"Tüm ilanlar’a geç ya da bilgilerine tür ve il ekle.":"Aramayı ya da süzgeçleri temizlemeyi dene."}</p><button class="ikinci" data-ben>Bilgilerimi düzenle</button></div>`}${l.length>F.goster?`<button class="ikinci" style="width:100%;margin-top:16px" data-ilandaha>${Math.min(30,l.length-F.goster)} ilan daha göster</button>`:""}</div>
  ${!F.tur||F.tur==="isci"?`<p class="kucuk" style="padding-top:20px">Belediye şirketlerinin işçi ilanları bu listede yok. Onları <a href="https://www.iskur.gov.tr/ilanlar/kurumdisi-kamu-isci-alim-ilanlari/" target="_blank" rel="noopener">İŞKUR’un sayfasında</a> il il görebilirsin.</p>`:""}<button class="ikinci" style="margin-top:18px" data-kendin>Kendi sitesinden bakılacak kurumlar</button><p class="kucuk" style="padding-top:12px">Son güncelleme: ${guncel()}.</p>`}
const ilanBul=id=>ILAN.ilanlar.find(i=>i.i===id);
function kendinAc(){pencereAc(`<h2>Kendi sitesinden bak</h2><p>Bu kurumların sayfaları otomatik okunmuyor. Alımları Kariyer Kapısı, Resmî Gazete ya da İŞKUR’da çıkarsa listemizde görürsün. Sadece kendi sitelerinde duyurduklarını buradan kontrol et.</p>${KENDIN.map(([b,l])=>`<h3>${b}</h3>${l.map(([a,u])=>`<a class="kadroSay" href="${u}" target="_blank" rel="noopener"><span>${a}</span></a>`).join("")}`).join("")}`)}
function ilanAc(id){const i=ilanBul(id);if(!i)return bilgiVer("Bu ilan listeden kalkmış");const k=S.ilan.find(x=>x.i===id),s=(t,ad,alt)=>`<div class="sart">${b(t)}<div>${ad}${alt?`<small>${alt}</small>`:""}</div></div>`,bl=(i.bl||[]).map(x=>BOL[x]),ben=x=>S.prog.some(p=>x.ids.has(p)),DA={lis:"Lisans",onl:"Ön lisans",ort:"Lise"};
  pencereAc(`<h2>${esc(i.ad)}</h2><p>${esc(i.kurum)}<br>${ilanYer(i,true)}${i.n?`, ${i.n} kişi`:""}</p><p class="kucuk">${esc(i.x==="iskur"?i.t:baslik(i.t))}${i.no?`, İŞKUR ilan no ${esc(i.no)}`:""}</p>
  <div class="tarihler"><div><span class="kucuk">Başvuru başlangıcı</span><b>${i.a?tarih(i.a):"Başladı"}</b></div><div><span class="kucuk">Son başvuru</span><b>${i.tb?"İlanda yazıyor":tarih(i.s)}</b></div></div>
  <a class="ana" href="${esc(i.u)}" target="_blank" rel="noopener">Resmî ilanı aç</a><div class="ekle"><button class="ikinci ${k?"var":""}" data-ilankaydet="${esc(id)}">${k?"Kaydedildi":"Kaydet"}</button><button class="ikinci ${k?.b?"var":""}" data-basvurdum="${esc(id)}">${k?.b?"Başvurdun":"Başvurdum"}</button></div>
  ${i.kd?`<h3>Kadrolar</h3>${i.kd.map(([u,n])=>`<div class="kadroSay"><span>${esc(baslik(u))}</span><b class="num">${n}</b></div>`).join("")}`:""}
  <h3>Şartlar</h3>${i.oz==="engelli"?s(S.sinav==="ekpss"?"yarim":"yok","Engelli adaylar için","Engelli sağlık kurulu raporu isteniyor."):i.oz==="hukumlu"?s("yok","Eski hükümlü ve TMY adayları için","TMY: terörle mücadelede malul sayılmayacak şekilde yaralananlar."):""}
  ${i.y==="kpss"?s("yarim","KPSS puanı en az 60","Puan sırasına göre sınava çağrılıyor."):i.y==="kura"?s("dolu","Kurayla alım","Başvuranlar arasından kura çekiliyor."):""}
  ${i.kap==="il"||i.kap==="ilce"?s("yarim","İkamet şartı",`İlan ${i.kap==="il"?"il":"ilçe"} düzeyinde. Adresin burada kayıtlı olmalı, sonradan taşımak geçmiyor.`):i.kap==="ulke"?s("dolu","Türkiye geneli başvuru","Nerede oturduğun fark etmiyor, çalışma yeri yukarıda yazıyor."):""}
  ${i.yas?s("yarim","Yaş sınırı",esc(i.yas)+" yaşından gün almamış olmak."):""}${i.en?s(S.duzey==="ilkogretim"&&!/İlk/.test(i.en)?"yok":"dolu","En az öğrenim: "+esc(i.en)):""}
  ${i.x!=="iskur"?s("yarim","Şartların tamamı resmî ilanda","Puan, bölüm, yaş ve belge şartlarını oradan oku."):`<p class="kucuk" style="margin-top:12px">Bu bir özet. Diğer şartları resmî ilandan oku.</p>`}
  ${bl.length?`<h3>Aranan bölümler</h3>${bl.sort((a,c)=>ben(c)-ben(a)).map(x=>s(ben(x)?"dolu":"",esc(x.ad),DA[x.d]+(ben(x)?", senin bölümün":""))).join("")}`:""}
  <p class="kucuk" style="margin-top:22px">Kaynak: ${{kk:"Kariyer Kapısı, kariyerkapisi.gov.tr",msb:"MSB Personel Temin, personeltemin.msb.gov.tr",sbb:"Kamu İlan, kamuilan.sbb.gov.tr",iskur:"İŞKUR, esube.iskur.gov.tr",rg:"Resmî Gazete, "+(i.yg?tarih(i.yg):""),uab:"Ulaştırma ve Altyapı Bakanlığı sitesi"}[i.x]||esc(i.kurum)+" sitesi"}. Son güncelleme: ${guncel(i.x)}.</p>`)}
function ilanIsaret(id,bas2){const i=ilanBul(id);let k=S.ilan.find(x=>x.i===id);
  if(bas2){if(!k)S.ilan.push(k={i:id});k.b=!k.b;bilgiVer(k.b?"Başvurdum olarak işaretlendi":"İşaret kaldırıldı")}
  else if(k){S.ilan=S.ilan.filter(x=>x!==k);bilgiVer("Kaydettiklerinden çıkarıldı");k=null}else{S.ilan.push(k={i:id});bilgiVer("Kaydedildi")}
  if(k&&i)Object.assign(k,{ad:i.ad,kurum:i.kurum,s:i.s});kaydet()}

/* ---------- kadrolar ---------- */
function kadroSayfa(){if(!osymVar())return`<div class="en"><div class="baslik"><h1>ÖSYM kadroları</h1></div><div class="bos"><h3>${S.sinav==="yok"?"Bu kadrolar KPSS ya da EKPSS puanıyla":"Bu kadrolar en az lise mezuniyeti istiyor"}</h3><p>Sınava girdiysen bilgilerine ekle, geçmiş tabanlarla karşılaştıralım. Diğer işler İlanlar’da.</p><button class="ikinci" data-ben>Bilgilerimi düzenle</button></div></div>`;
  const id=G.donem||sonDonem();G.donem=id;
  const ds=window.KPSS_DONEMLER.filter(d=>S.sinav==="ekpss"?d.grup==="ekpss":d.grup!=="ekpss").sort((a,c)=>c.sira-a.sira),og=(g,ad)=>{const l=ds.filter(d=>d.grup===g);return l.length?`<optgroup label="${ad}">${l.map(d=>`<option value="${d.id}" ${d.id===id?"selected":""}>${esc(d.kisaAd)}</option>`).join("")}</optgroup>`:""};
  return`<div class="en"><div class="baslik"><h1>ÖSYM kadroları</h1><select class="donem" id="donem" aria-label="Dönem">${og("merkezi","Merkezî atamalar")}${og("bakanlik","Bakanlık alımları")}${og("ekpss","EKPSS")}</select></div><div id="kadroGovde">${VERI[id]?kadroListe():`<p class="bos">Dönem yükleniyor…</p>`}</div></div>`}
function kadroListe(){const id=G.donem,hep=gecerli(id),u=hep.filter(r=>r.durum==="uygun"),q=norm(G.ara.trim());let l=G.suz==="uygun"?u:G.suz==="kontrol"?hep.filter(r=>r.durum==="kontrol"):hep;
  if(q)l=l.filter(r=>norm(r.k.unvan+" "+r.k.kurum+" "+r.k.ilce).includes(q));
  const p=puanim(),t=r=>olcu(r.k)?.t??0;l=[...l].sort(G.sira==="dusuk"?(a,c)=>(t(a)||999)-(t(c)||999):G.sira==="adet"?(a,c)=>c.k.adet-a.k.adet:G.sira==="il"?(a,c)=>a.k.il.localeCompare(c.k.il,"tr"):(a,c)=>{const s=r=>{const x=t(r);return!x?1e3:p?(x<=p?p-x:100+x-p):-x};return s(a)-s(c)});
  const sz=(k,ad,n,t)=>`<button data-suz="${k}" aria-pressed="${G.suz===k}">${b(G.suz===k?"dolu":"")}${ad} ${n}</button>`,m=VERI[id].meta;
  return`<div class="suz" role="group" aria-label="Süz">${sz("hepsi","Hepsi",hep.length)}${sz("uygun","Uygun",u.length)}${sz("kontrol","Kontrol et",hep.length-u.length)}</div>
  <input class="ara" id="kadroAra" type="search" autocomplete="off" aria-label="Kurum veya unvan ara" placeholder="Kurum veya unvan ara" value="${esc(G.ara)}" style="margin-top:14px">
  <div class="siralama"><span class="kucuk" id="kadroSay">${l.length} kadro</span><select id="sira" aria-label="Sıralama">${[["puan",p?"Puanıma en yakın":"Tabanı en yüksek"],["dusuk","Tabanı en düşük"],["adet","En çok kişi alan"],["il","İle göre"]].map(([v,a])=>`<option value="${v}" ${G.sira===v?"selected":""}>${a}</option>`).join("")}</select></div>
  <div id="kartlar">${l.slice(0,G.goster).map(kart).join("")||`<div class="bos"><h3>Bu seçimle kadro çıkmadı</h3><p>${q?"Aramayı temizle ya da":"Daha fazla il seç ya da"} başka bir dönem dene.</p><button class="ikinci" data-ben>Bilgilerimi düzenle</button></div>`}${l.length>G.goster?`<button class="ikinci" style="width:100%;margin-top:16px" data-daha>${Math.min(30,l.length-G.goster)} kadro daha göster</button>`:""}</div>
  <p class="kucuk" style="padding-top:20px">Kaynak: ÖSYM ${esc(m.kisaAd)} kılavuzu (${esc(m.kilavuzTarihi)})${m.sonucTarihi?` ve sonuçları (${esc(m.sonucTarihi)})`:`. Tercihler ${tarih(m.tercihSon)} günü 23.59’da bitiyor. Gösterilen tabanlar önceki dönemlere ait`}.</p>`}
const bul=kid=>{const[d]=kid.split(":");return VERI[d]?.kadro.find(k=>k.id===kid)};

/* ---------- kadro ayrıntısı ---------- */
const pencere=$("#pencere");
const pencereAc=h=>{pencere.innerHTML=`<header class="ust"><div class="en"><button class="kapat" data-kapat><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3l-7 7 7 7" fill="none" stroke="#fff" stroke-width="3"/></svg>Geri</button></div></header><div class="govde en">${h}</div>`;if(!pencere.open)pencere.showModal();pencere.scrollTop=0};
const acikla=c=>c.aciklama||c.kisa||"";
function ayrinti(k){const r=bak(k)||{k,es:[],belge:k.belge.map(c=>({c,d:S.belge[c]||""})),cins:"",durum:"yok"},K=VERI[k.donem].K,m=VERI[k.donem].meta,g=gecmis(k);
  const sart=(t,ad,alt,det)=>`<div class="sart">${b(t)}<div>${ad}${alt?`<small>${alt}</small>`:""}${det?`<details><summary>Kılavuzdaki şartlar</summary><pre>${esc(det)}</pre></details>`:""}</div></div>`,dn=d=>d==="var"?"dolu":d==="yok"?"yok":"yarim",dy=d=>d==="var"?"Karşılıyorsun":d==="yok"?"Karşılamıyorsun":"Kontrol et";
  const kay=[[m.kaynaklar.tablo?.[k.duzey],"Kadro tablosu"],[m.kaynaklar.kilavuz,"Tercih kılavuzu"],[m.kaynaklar.sonuc?.[k.duzey],"En küçük ve en büyük puanlar"],[m.kaynaklar.ozel,"Özel koşullar"]].filter(x=>x[0]);
  pencereAc(`<h2>${esc(k.unvan)}</h2><p>${esc(k.kurum)}${k.birim?"<br>"+esc(k.birim):""}<br>${yerYazi(k)}</p><p class="kucuk">${esc(k.istihdam)}, ÖSYM kodu ${esc(k.kod)}, ${esc(m.kisaAd)}</p>${cetvel(k)}<div class="puanlar">${fark(k)}</div>
  <button class="${listede(k.id)?"ikinci var":"ana"}" style="width:100%;margin-top:18px" data-ekle="${esc(k.id)}">${listede(k.id)?"Listende":"Listeme ekle"}</button>
  <h3>Şartlar</h3>${sart(r.es.length?(r.metin?"yarim":"dolu"):"yok",r.es.length?esc([...new Set(r.es.map(x=>progAd(x.p)))].join(", ")):"Seçtiğin bölüm uymuyor",esc([...new Set((r.es.length?r.es.map(x=>x.c):k.mez.slice(0,3)))].map(c=>acikla(K[c])).join(" ")))}
  ${k.cins?sart(dn(r.cins==="kontrol"?"":r.cins),k.cins==="E"?"Yalnızca erkek adaylar":"Yalnızca kadın adaylar",r.cins==="var"?"Uyuyor":r.cins==="yok"?"Uymuyor":"Cinsiyetini belirtmedin"):""}${r.belge.map(x=>sart(dn(x.d),esc(K[x.c].kisa||"Ek şart"),dy(x.d)+". "+esc(acikla(K[x.c])),K[x.c].detay)).join("")}${k.info.map(c=>`<div class="sart"><span class="b" style="visibility:hidden"></span><div>${esc(K[c].kisa||"Bilgi")}<small>${esc(acikla(K[c]))}</small>${K[c].detay?`<details><summary>Kılavuzdaki şartlar</summary><pre>${esc(K[c].detay)}</pre></details>`:""}</div></div>`).join("")}
  <h3>Taban puanlar</h3>${k.taban?`<div class="gec"><span>${esc(m.kisaAd)}</span><b class="num">${yaz(k.taban,5)}</b><span>${k.yerlesen}/${k.adet} kişi</span></div>`:`<p>${acikDonem(k.donem)?`${esc(m.kisaAd)} tabanı, yerleştirme sonuçları açıklanınca belli olacak.${g.length?" Önceki dönemler:":" Bu kadronun önceki dönemlerde tabanı yok."}`:`${esc(m.kisaAd)} döneminde taban puan oluşmadı.`}</p>`}${g.slice(0,8).map(x=>`<div class="gec"><span>${esc(DONEM[x.k.donem].kisaAd)}</span><b class="num">${yaz(x.k.taban,5)}</b><span>${x.k.yerlesen}/${x.k.adet} kişi</span>${x.tam?"":`<small>Benzer kadro: ilçesi ya da şartları farklı</small>`}</div>`).join("")}<p class="kucuk" style="margin-top:10px">Taban puanlar her dönem değişir, atanma garantisi vermez.</p>
  <h3>Resmî kaynak</h3><div class="kaynak">${kay.map(([u,a])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${a} (ÖSYM)</a>`).join("")}</div><p class="kucuk" style="margin-top:10px">Kılavuz ${esc(m.kilavuzTarihi)}${m.sonucTarihi?`, sonuçlar ${esc(m.sonucTarihi)}`:", sonuçlar henüz açıklanmadı"}.</p>`)}

/* ---------- liste ---------- */
function listeSayfa(){const l=S.liste.map(x=>({x,k:bul(x.id)}));
  const il=S.ilan.map(x=>({...x,...(ilanBul(x.i)||{}),b:x.b})).sort((a,c)=>a.s<c.s?-1:1),g=bugun();
  return`<div class="en"><div class="baslik"><h1>Kaydettiğim ilanlar</h1></div>${il.map(x=>`<div class="tercih"><span class="no num">${x.tb?"?":gunNo(x.s)<g?"–":gunNo(x.s)===g?"!":gunNo(x.s)-g}</span><div><button data-ilan="${esc(x.i)}"><h3>${esc(x.ad)}</h3><p class="yer">${esc(x.kurum)}</p></button><p class="kucuk">${gunNo(x.s)<g?"Başvuru bitti":x.tb?"Son günü ilandan kontrol et":"Son başvuru "+tarih(x.s)+(gunNo(x.s)===g?", bugün":`, ${gunNo(x.s)-g} gün kaldı`)}</p><div class="islem"><button data-basvurdum="${esc(x.i)}" aria-pressed="${!!x.b}">${b(x.b?"dolu":"")}Başvurdum</button><button data-ilankaydet="${esc(x.i)}">Çıkar</button></div></div></div>`).join("")||`<p class="kucuk" style="padding-bottom:8px">Beğendiğin ilanda “Kaydet” de, son günüyle burada dursun.</p>`}
  <div class="baslik"><h1>ÖSYM tercih listem</h1><p class="kucuk" style="margin-top:6px">${l.length?`${l.length} / 30 tercih. Sırayı oklarla değiştir.`:"En çok 30 tercih ekleyebilirsin."}</p></div>${l.length?l.map(({x,k},i)=>`<div class="tercih"><span class="no num">${i+1}</span><div>${k?`<button data-ac="${esc(k.id)}"><h3>${esc(k.unvan)}</h3><p class="yer">${esc(k.kurum)}<br>${yerYazi(k)}</p></button><div class="puanlar" style="margin-top:6px">${fark(k)}</div>`:"<p>Yükleniyor…</p>"}<p class="kucuk">${esc(DONEM[x.id.split(":")[0]]?.kisaAd)}, kod ${esc(x.id.split(":")[1])}</p><div class="islem"><button data-yapti="${i}" aria-pressed="${!!x.yapti}">${b(x.yapti?"dolu":"")}Tercih ettim</button><button data-sil="${i}">Çıkar</button></div></div><div class="oklar"><button data-yukari="${i}" aria-label="Yukarı taşı" ${i?"":"disabled"}>↑</button><button data-asagi="${i}" aria-label="Aşağı taşı" ${i<l.length-1?"":"disabled"}>↓</button></div></div>`).join("")+`<p class="kucuk" style="padding-top:18px">Kadro kodları her dönem değişir. Tercihini ÖSYM Aday İşlemleri Sistemi’nden, o dönemin kılavuzundaki kodlarla yapmalısın.</p>`
    :`<div class="bos"><h3>Listen boş</h3><p>ÖSYM sekmesinde beğendiğin kadroya “Listeme ekle” de, burada sıralayalım.</p><button class="ikinci" data-sekme="kadro">Kadrolara bak</button></div>`}</div>`}

/* ---------- bildirim ---------- */
function bildirimSayfa(){const a=(k,ad,alt)=>`<button class="ayar" data-bil="${k}" aria-pressed="${!!S.bil[k]}"><span><strong>${ad}</strong><span class="kucuk">${alt}</span></span>${b(S.bil[k]?"dolu":"")}</button>`;
  const yer=S.il.length?S.il.length>3?S.il.slice(0,3).join(", ")+` ve ${S.il.length-3} il daha`:S.il.join(", "):"Tüm Türkiye",ne=S.tur.length===Object.keys(TUR).length?"Bütün alım türleri":S.tur.map(t=>TUR[t][0]).join(", ");
  return`<div class="en"><div class="baslik"><h1>Bildirimler</h1><p class="kucuk" style="margin-top:6px">Bunlar herkese ücretsiz.</p></div><div class="ayarlar">${a("tercih","Tercih dönemi","Başladığında ve son gün")}${a("kilavuz","Yeni kılavuz","Uygulamaya eklendiğinde")}${a("sonuc","Yerleştirme sonuçları","Açıklandığında")}</div></div>
  <section class="ozel"><div class="en"><h2>Sana uyan alım çıkınca haberin olsun</h2><p>Yalnızca seçtiğin tür, yer ve bölümler için bildirim gelir.</p><ul><li>${b("dolu")}<span>${esc(ne)}</span></li><li>${b("dolu")}<span>${esc(yer)}</span></li>${S.prog.slice(0,3).map(p=>`<li>${b("dolu")}<span>${esc(progAd(p))}</span></li>`).join("")}${S.prog.length>3?`<li>${b("dolu")}<span>${S.prog.length-3} bölüm daha</span></li>`:""}</ul><p class="fiyat">₺199 <small>ayda, istediğin zaman iptal</small></p><button class="ana" data-satin>Özel bildirimi aç</button><p class="kucuk" style="margin-top:12px">İlanlar, kadrolar, taban puanlar ve listelerin ücretsizdir.</p></div></section>`}

/* ---------- profil ---------- */
function benPencere(){const id=sonDonem();const say={};if(osymVar())eslesen(id).forEach(r=>{r.k.belge.forEach(c=>say[c]=(say[c]||0)+1);if(r.k.cins)say.cins=(say.cins||0)+1});
  const K=VERI[id]?.K||{},bl=Object.keys(say).filter(c=>c!=="cins").sort((a,c)=>say[c]-say[a]),sat=(i,ad,d)=>`<button class="ayar" data-duzenle="${i}"><span><span class="kucuk">${ad}</span><strong>${esc(d)}</strong></span><span class="metin">Değiştir</span></button>`;
  const uc=(c,d,s)=>`<div class="uclu">${s.map(([v,ad])=>`<button data-belge="${c}" data-v="${v}" aria-pressed="${d===v}">${b(d===v?"dolu":"")}${ad}</button>`).join("")}</div>`;
  const y=pencere.open?pencere.scrollTop:0;
  pencereAc(`<h2>Bilgilerim</h2>${sat("tur","Aradığın iş",S.tur.map(t=>TUR[t][0]).join(", "))}${sat("sinav","Sınav",{kpss:"KPSS",ekpss:"EKPSS",yok:"Girmedim"}[S.sinav])}${sat("duzey","Mezuniyet",DUZ[S.duzey][0])}${osymVar()?sat("puan",puanTuru()+" puanı",S.puan[pAnahtar()]||"Girmedin"):""}${S.duzey==="ilkogretim"?"":sat("bolum","Bölüm",S.prog.map(progAd).join(", ")||"Seçmedin")}${sat("il","İl",S.il.join(", ")||"Tüm Türkiye")}
  ${bl.length||say.cins?`<h3>Belge ve şartlar</h3><p class="kucuk">Boş bıraktığın şart seni elemez, “kontrol et” olarak görünür.</p>`:""}${say.cins?`<div class="belge"><strong>Cinsiyet</strong> <span class="kucuk">${say.cins} kadroyu etkiliyor</span>${uc("cins",S.cins,[["","Belirtme"],["K","Kadın"],["E","Erkek"]])}</div>`:""}${bl.map(c=>`<div class="belge"><strong>${esc(K[c].kisa)}</strong> <span class="kucuk">${say[c]} kadroyu etkiliyor</span>${uc(c,S.belge[c]||"",/şart|çalış|uygunluk/i.test(K[c].kisa)?[["","Boş"],["var","Uyuyorum"],["yok","Uymuyorum"]]:[["","Boş"],["var","Var"],["yok","Yok"]])}</div>`).join("")}
  <h3>Verilerim</h3><p class="kucuk">Bilgilerin yalnızca bu cihazda duruyor. Silersen cevapların ve listelerin geri gelmez.</p><div id="silKutu"><button class="ikinci" style="margin-top:12px" data-silsor>Tüm verilerimi sil</button></div>`);pencere.scrollTop=y}

/* ---------- çizim ve olaylar ---------- */
const IK=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`,IKON={bugun:IK("M4 11l8-7 8 7v9h-5v-6H9v6H4z"),ilan:IK("M5 4h14v17H5zM9 9h6M9 13h6M9 17h3"),kadro:IK("M4 20V10M10 20V4M16 20v-8M21 20H3"),liste:IK("M6 3h12v18l-6-4-6 4z"),bildirim:IK("M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4")};
const SEKME=[["bugun","Bugün",bugunSayfa],["ilan","İlanlar",ilanSayfa],["kadro","ÖSYM",kadroSayfa],["liste","Listem",listeSayfa],["bildirim","Bildirim",bildirimSayfa]];
function ciz(ust=true){if(!S.tamam)return acilis();$("#acilis").hidden=true;$("#uyg").hidden=false;$("#benOzet").textContent=puanTuru()?puanTuru()+(puanim()?" "+S.puan[pAnahtar()]:""):"Bilgilerim";
  $("#menu").innerHTML=SEKME.map(([k,ad])=>`<button data-sekme="${k}" ${G.sekme===k?'aria-current="page"':""}>${IKON[k]}${ad}${k==="liste"&&S.liste.length+S.ilan.length?` (${S.liste.length+S.ilan.length})`:""}</button>`).join("");
  $("#sayfa").innerHTML=SEKME.find(x=>x[0]===G.sekme)[2]();if(ust)scrollTo(0,0)}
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
document.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;const d=t.dataset,y=scrollY;
  if("sekme"in d){G.sekme=d.sekme;G.goster=30;return ciz()}
  if("tur"in d){degis(S.tur,d.tur);kaydet();acilis();return scrollTo(0,y)}
  if("turgit"in d){G.sekme="ilan";Object.assign(F,{kim:"sana",tur:d.turgit,yer:"",ara:"",goster:30});ciz();return hapGoster()}
  if("f"in d){F[d.f]=d.v;F.goster=30;if(d.f==="kim")F.tur="";$("#ilanGovde").innerHTML=ilanListe();hapGoster();return}
  if("ilandaha"in d){F.goster+=30;$("#ilanGovde").innerHTML=ilanListe();return}
  if("ilan"in d)return ilanAc(d.ilan);
  if("kendin"in d)return kendinAc();
  if("ilankaydet"in d||"basvurdum"in d){const id=d.ilankaydet||d.basvurdum;ilanIsaret(id,"basvurdum"in d);return pencere.open?ilanAc(id):ciz(false)}
  if("sinav"in d){if(S.sinav!==d.sinav){S.sinav=d.sinav;G.donem=null}kaydet();acilis();return hazirla()}
  if("duzey"in d){if(S.duzey!==d.duzey){S.duzey=d.duzey;S.prog=[];aramaMetni=""}kaydet();return acilis()}
  if("prog"in d){degis(S.prog,d.prog);kaydet();$("#progCip").innerHTML=cipler(S.prog,progAd,"data-prog");$("#progSonuc").innerHTML=progSonuc();const g=$(`.soru>[data-prog^=genel-]`);if(g){const on=S.prog.includes(g.dataset.prog);g.setAttribute("aria-pressed",on);g.querySelector(".b").classList.toggle("dolu",on)}return acilisTazele()}
  if("il"in d){d.il?degis(S.il,d.il):S.il=[];kaydet();document.querySelectorAll("[data-il]").forEach(x=>{const on=x.dataset.il?S.il.includes(x.dataset.il):!S.il.length;x.setAttribute("aria-pressed",on);x.querySelector(".b").classList.toggle("dolu",on)});return acilisTazele()}
  if("geri"in d){if(duzenle&&bilgiTam()){if(!puanKontrol2())return;S.tamam=true;duzenle=false;kaydet();ciz();return hazirla()}S.adim--;kaydet();acilis();return scrollTo(0,0)}
  if("ileri"in d){const Q=sorular();if(Q[S.adim][0]==="puan"&&!puanKontrol())return;if(duzenle&&bilgiTam()||S.adim===Q.length-1){S.tamam=true;duzenle=false;G.sekme=G.sekme||"bugun";kaydet();ciz();return hazirla()}S.adim++;kaydet();acilis();scrollTo(0,0);return}
  if("ben"in d||t.id==="benAc")return benPencere();
  if("duzenle"in d){pencere.close();S.adim=soruNo(d.duzenle);S.tamam=false;duzenle=true;aramaMetni="";acilis();return scrollTo(0,0)}
  if("kapat"in d){pencere.close();ciz(false);return scrollTo(0,y)}
  if("belge"in d){d.belge==="cins"?S.cins=d.v:d.v?S.belge[d.belge]=d.v:delete S.belge[d.belge];kaydet();return benPencere()}
  if("silsor"in d){$("#silKutu").innerHTML=`<p style="margin-top:12px;font-weight:650">Cevapların ve listelerin silinsin mi?</p><div class="ekle"><button class="ana" data-silevet>Evet, sil</button><button class="ikinci" data-silhayir>Vazgeç</button></div>`;return}
  if("silhayir"in d)return benPencere();
  if("silevet"in d){try{localStorage.removeItem(ANAHTAR)}catch(e){}S=ILK();Object.assign(G,{sekme:"bugun",donem:null});duzenle=false;aramaMetni="";pencere.close();acilis();return bilgiVer("Verilerin silindi")}
  if("ac"in d){const k=bul(d.ac);return k&&ayrinti(k)}
  if("ekle"in d){listeEkle(d.ekle);const on=listede(d.ekle);t.textContent=on?"Listende":"Listeme ekle";if(pencere.open)t.className=on?"ikinci var":"ana";else{t.classList.toggle("var",on);const m=$('#menu [data-sekme=liste]');m.lastChild.textContent="Listem"+(S.liste.length+S.ilan.length?` (${S.liste.length+S.ilan.length})`:"")}return}
  if("suz"in d){G.suz=d.suz;G.goster=30;$("#kadroGovde").innerHTML=kadroListe();return}
  if("daha"in d){G.goster+=30;$("#kadroGovde").innerHTML=kadroListe();return}
  if("yapti"in d){S.liste[d.yapti].yapti=!S.liste[d.yapti].yapti;kaydet();return ciz(false)}
  if("sil"in d){S.liste.splice(+d.sil,1);kaydet();return ciz(false)}
  if("yukari"in d||"asagi"in d){const i=+(d.yukari??d.asagi),j=i+("yukari"in d?-1:1);[S.liste[i],S.liste[j]]=[S.liste[j],S.liste[i]];kaydet();return ciz(false)}
  if("bil"in d){S.bil[d.bil]=!S.bil[d.bil];kaydet();return ciz(false)}
  if("satin"in d)return bilgiVer("Satın alma mağaza sürümünde açılacak")});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="puan"){S.puan[pAnahtar()]=t.value;$("#puanHata").textContent="";kaydet()}
  if(t.id==="progAra"){aramaMetni=t.value;$("#progSonuc").innerHTML=progSonuc()}
  if(t.id==="ilanAra"){F.ara=t.value;F.goster=30;const x=document.createElement("div");x.innerHTML=ilanListe();$("#ilanlar").replaceWith($("#ilanlar",x))}
  if(t.id==="kadroAra"){G.ara=t.value;G.goster=30;const x=document.createElement("div");x.innerHTML=kadroListe();$("#kartlar").replaceWith($("#kartlar",x));$("#kadroSay").textContent=$("#kadroSay",x).textContent}});
document.addEventListener("change",e=>{if(e.target.id==="ilanYer"){F.yer=e.target.value;F.goster=30;$("#ilanGovde").innerHTML=ilanListe()}if(e.target.id==="donem")donemSec(e.target.value);if(e.target.id==="sira"){G.sira=e.target.value;$("#kadroGovde").innerHTML=kadroListe()}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="puan")$("[data-ileri]").click()});
pencere.addEventListener("cancel",()=>{const y=scrollY;setTimeout(()=>{ciz(false);scrollTo(0,y)})});
if(!S.tamam)acilis();hazirla();
}
