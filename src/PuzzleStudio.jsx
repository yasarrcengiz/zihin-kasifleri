import React,{useEffect,useMemo,useRef,useState} from "react";
import "./PuzzleStudio.css";

/* ---------- yardımcılar ---------- */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuf=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const numOpts=(r,ans,near)=>{const s=[ans];for(const c of near)if(s.length<4&&c>=0&&!s.includes(c))s.push(c);let g=0;while(s.length<4&&g++<80){const c=ans+ri(r,-6,6);if(c>=0&&!s.includes(c))s.push(c)}const o=shuf(r,s);return{opts:o,ai:o.indexOf(ans)}};
const tier=n=>n<=5?"KEŞİF":n<=10?"USTALIK":n<=15?"UZMAN":"EFSANE";
const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const DR=[-1,0,1,0],DC=[0,1,0,-1];

/* ---------- 1. MANTIK: örüntü ---------- */
const SH=["●","▲","■","◆","★","⬟"];
function mkLogic(L,r){
  if(L<=9){
    const ps=ri(r,2,3),pc=L<=4?1:(ps===2?3:2),sh=shuf(r,[0,1,2,3,4,5]),co=shuf(r,[0,1,2,3,4]),len=L<=4?ps*2+1:8;
    const tok=i=>({s:sh[i%ps],c:co[i%pc]}),seq=Array.from({length:len},(_,i)=>tok(i)),a=tok(len);
    const colors=L<=4?[co[0]]:co.slice(0,pc).concat(co[pc]),shapes=sh.slice(0,ps).concat(sh[ps],sh[ps+1]),cands=[];
    shapes.forEach(s=>colors.forEach(c=>{if(s!==a.s||c!==a.c)cands.push({s,c})}));
    const opts=shuf(r,[a,...shuf(r,cands).slice(0,3)]);
    return{seq,opts,ai:opts.indexOf(a),
      hint:L<=4?`Şekiller her ${ps} adımda bir başa dönüyor.`:`Şekiller ${ps}'li, renkler ${pc}'li bir döngüyle tekrar ediyor. İkisini ayrı ayrı izle.`,
      why:L<=4?`Şekiller ${ps}'li bir döngüyle tekrar ediyor, sıradaki bu şekil.`:`Şekiller ${ps}, renkler ${pc} adımda bir tekrar ediyor. İki kuralı birleştirince doğru halka çıkar.`};
  }
  let arr,why,hint="Ardışık sayılar arasındaki farkları ve oranları incele.";
  if(L<=11){const a0=ri(r,2,15),d=ri(r,3,9);arr=Array.from({length:7},(_,i)=>a0+d*i);why=`Her adımda ${d} artıyor.`}
  else if(L<=13){const a0=ri(r,1,4),q=ri(r,2,3);arr=Array.from({length:6},(_,i)=>a0*q**i);why=`Her terim, öncekinin ${q} katı.`}
  else if(L<=15){
    if(r()<.5){const d0=ri(r,1,3),s=ri(r,1,2);arr=Array.from({length:7},(_,i)=>4+i*d0+s*i*(i-1)/2);why=`Farklar ${d0}, ${d0+s}, ${d0+2*s}… diye büyüyor.`}
    else{const k=ri(r,0,5);arr=Array.from({length:7},(_,i)=>(i+1)**2+k);why=`Sayılar 1, 2, 3… sayılarının karesine ${k} eklenerek bulunuyor.`}
  }else if(L<=17){const a=ri(r,6,12),b=ri(r,2,5),x=ri(r,5,20);arr=[x];for(let i=1;i<=7;i++)arr.push(arr[i-1]+(i%2?a:-b));why=`Sırayla +${a} ve −${b} işlemleri uygulanıyor.`;hint="Terimler bir artıp bir azalıyor olabilir. İşlemleri sırayla dene."}
  else{
    const k=ri(r,0,2);
    if(k===0){arr=[ri(r,1,4),ri(r,1,4)];for(let i=2;i<8;i++)arr.push(arr[i-1]+arr[i-2]);why="Her terim, kendinden önceki iki terimin toplamı."}
    else if(k===1){arr=[ri(r,1,5)];for(let i=1;i<6;i++)arr.push(2*arr[i-1]+1);why="Her terim, öncekinin 2 katının 1 fazlası."}
    else{const p=ri(r,2,5),q=ri(r,2,6),s1=ri(r,1,10),s2=ri(r,20,40);arr=Array.from({length:9},(_,i)=>i%2===0?s1+p*(i/2):s2+q*((i-1)/2));why=`İki dizi iç içe: tek sıradakiler +${p}, çift sıradakiler +${q} artıyor.`;hint="Terimleri bir atlayarak oku. İki ayrı dizi görürsün."}
  }
  const ans=arr[arr.length-1],seq=arr.slice(0,-1),last=seq[seq.length-1],{opts,ai}=numOpts(r,ans,[last+(last-seq[seq.length-2]),ans+1,ans-1,ans+ri(r,2,5)]);
  return{seq:seq.map(n=>({n})),opts:opts.map(n=>({n})),ai,hint,why};
}
const Tok=({t})=>t.n!==undefined?<span className="ps-tok n">{t.n}</span>:<span className={"ps-tok c"+t.c}>{SH[t.s]}</span>;
function Choices({opts,ai,render,onSolve,onWrong,why,cols=2}){
  const [bad,setBad]=useState([]),[ok,setOk]=useState(-1);
  const go=i=>{if(ok>=0||bad.includes(i))return;if(i===ai){setOk(i);onSolve(why)}else{setBad(b=>[...b,i]);onWrong(false)}};
  return <div className={"ps-opts c"+cols}>{opts.map((o,i)=><button key={i} disabled={ok>=0&&i!==ai} className={"ps-opt"+(ok===i?" good":"")+(bad.includes(i)?" bad":"")} onClick={()=>go(i)}>{render(o,i)}</button>)}</div>;
}
const LogicView=({ch,onSolve,onWrong})=><div className="ps-center"><div className="ps-seq">{ch.seq.map((t,i)=><Tok key={i} t={t}/>)}<span className="ps-tok q">?</span></div><Choices opts={ch.opts} ai={ch.ai} cols={4} render={o=><Tok t={o}/>} onSolve={onSolve} onWrong={onWrong}/></div>;

/* ---------- 2. STRATEJİ: labirent ---------- */
function mkMaze(L,r){
  const n=Math.min(15,5+Math.ceil(L*.55)),N=n*n,w=Array.from({length:N},()=>[1,1,1,1]);
  const nb=(i,d)=>{const R=Math.floor(i/n)+DR[d],C=i%n+DC[d];return R<0||C<0||R>=n||C>=n?-1:R*n+C};
  const open=(i,d)=>{const j=nb(i,d);if(j>=0){w[i][d]=0;w[j][(d+2)%4]=0}};
  const seen=new Set([0]),st=[0];
  while(st.length){const i=st[st.length-1],o=[0,1,2,3].filter(d=>{const j=nb(i,d);return j>=0&&!seen.has(j)});if(!o.length){st.pop();continue}const d=pick(r,o);open(i,d);seen.add(nb(i,d));st.push(nb(i,d))}
  for(let k=Math.floor(N*.07);k>0;k--)open(ri(r,0,N-1),ri(r,0,3));
  const dist=Array(N).fill(-1);dist[0]=0;const q=[0];
  for(let h=0;h<q.length;h++){const i=q[h];for(let d=0;d<4;d++)if(!w[i][d]){const j=nb(i,d);if(j>=0&&dist[j]<0){dist[j]=dist[i]+1;q.push(j)}}}
  const opt=dist[N-1],mult=L<=5?2.2:L<=10?1.8:L<=15?1.55:1.4;
  return{n,w,opt,limit:Math.ceil(opt*mult)+2,fog:L>=12,hint:`Çıkışa en kısa yol ${opt} adım. Çıkmaz sokaklara girmemeye çalış.`,why:""};
}
function MazeView({ch,onSolve,onWrong}){
  const {n,w,opt,limit,fog}=ch,N=n*n,[s,setS]=useState({pos:0,moves:0,seen:[0],done:false}),ref=useRef(s),touch=useRef(null);
  const go=d=>{const c=ref.current;if(c.done||w[c.pos][d])return;const j=(Math.floor(c.pos/n)+DR[d])*n+c.pos%n+DC[d],m=c.moves+1,nx={pos:j,moves:m,seen:c.seen.includes(j)?c.seen:[...c.seen,j],done:j===N-1||m>=limit};ref.current=nx;setS(nx);
    if(j===N-1)onSolve(m<=opt+2?`Mükemmel rota! En kısa yol ${opt} adımdı, sen ${m} adımda çıktın.`:`Çıkışı ${m} adımda buldun. En kısa yol ${opt} adımdı.`);
    else if(m>=limit)onWrong(true,"Hamle hakkın bitti! Yeni bir labirent hazırlandı.")};
  useEffect(()=>{const M={ArrowUp:0,w:0,W:0,ArrowRight:1,d:1,D:1,ArrowDown:2,s:2,S:2,ArrowLeft:3,a:3,A:3},f=e=>{if(e.key in M){e.preventDefault();go(M[e.key])}};window.addEventListener("keydown",f);return()=>window.removeEventListener("keydown",f)},[]);
  const pr=Math.floor(s.pos/n),pc=s.pos%n;
  return <div className="ps-center">
    <div className="ps-mstat"><span>Hamle <b>{s.moves}</b> / {limit}</span><i><u style={{width:Math.min(100,s.moves/limit*100)+"%"}}/></i>{fog&&<span className="ps-fogtag">☁ SİS VAR</span>}</div>
    <div className="ps-maze" style={{gridTemplateColumns:`repeat(${n},1fr)`}} onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{const t=touch.current;if(!t)return;const dx=e.changedTouches[0].clientX-t[0],dy=e.changedTouches[0].clientY-t[1];if(Math.max(Math.abs(dx),Math.abs(dy))>24)go(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))}}>
      {w.map((c,i)=>{const vis=!fog||s.seen.includes(i)||Math.abs(Math.floor(i/n)-pr)+Math.abs(i%n-pc)<=2;
        return <div key={i} className={"ps-mc"+(vis?"":" fog")+(vis&&c[0]?" wn":"")+(vis&&c[1]?" we":"")+(vis&&c[2]?" ws":"")+(vis&&c[3]?" ww":"")+(s.seen.includes(i)?" vis":"")+(i===N-1?" goal":"")}>{i===s.pos?<em className="me"/>:i===N-1?"✦":""}</div>})}
    </div>
    <div className="ps-dpad"><button onClick={()=>go(0)}>↑</button><div><button onClick={()=>go(3)}>←</button><button onClick={()=>go(2)}>↓</button><button onClick={()=>go(1)}>→</button></div></div>
    <small className="ps-sub">Ok tuşları / WASD / ekranda kaydırma ile ilerle</small>
  </div>;
}

/* ---------- 3. ŞİFRE: Sezar ---------- */
const AL="ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
const WORDS=["OKUL","ZEKA","KAPI","SAYI","KALE","KÜRE","KALEM","ORMAN","DENİZ","BULUT","GÜNEŞ","ROBOT","BİLİM","MADEN","ŞİFRE","GİZEM","ATLAS","KAŞİF","DEFTER","HAZİNE","HARİTA","PUSULA","MACERA","MANTIK","ENERJİ","YILDIZ","MAĞARA","PERGEL","BULMACA","GEZEGEN","KRİSTAL","FIRTINA","TAPINAK","ATÖLYE","ANAHTAR","DÖRTGEN","SATRANÇ","LABİRENT","DEDEKTİF","ARKEOLOG","KÜTÜPHANE","MİKROSKOP"];
const enc=(t,k)=>[...t].map(c=>AL[(AL.indexOf(c)+k)%29]).join("");
function mkCodes(L,r){
  const lo=L<=5?4:L<=12?5:6,hi=L<=5?5:L<=12?7:9,plain=pick(r,WORDS.filter(x=>x.length>=lo&&x.length<=hi)),k=ri(r,1,L<=8?5:27),mode=L<=8?0:L<=14?1:2;
  const cipher=enc(mode===2?[...plain].reverse().join(""):plain,k),ex=cipher[0],exp=AL[(AL.indexOf(ex)-k+29)%29];
  return{plain,cipher,k,mode,
    note:mode===0?`Anahtar: her harf alfabede ${k} harf İLERİ kaydırılmış. Çözmek için ${k} harf GERİ git.`:`Örnek: şifreli ${ex} harfi gerçekte ${exp} harfini gösteriyor. Kaydırmayı kendin bul.`+(mode===2?" Üstelik mesaj TERS yazılmış!":""),
    hint:`Kelime ${plain.length} harfli ve ${plain[0]} harfiyle başlıyor.`,why:`${cipher} şifresinin çözümü: ${plain}`};
}
function CodesView({ch,onSolve,onWrong}){
  const [typed,setTyped]=useState([]),[lock,setLock]=useState(false),[shake,setShake]=useState(false),[done,setDone]=useState(false);
  const add=c=>{if(lock||done||typed.length>=ch.plain.length)return;const t=[...typed,c];setTyped(t);
    if(t.length===ch.plain.length){if(t.join("")===ch.plain){setDone(true);onSolve(ch.why)}else{setLock(true);setShake(true);onWrong(false);setTimeout(()=>{setTyped([]);setLock(false);setShake(false)},650)}}};
  return <div className="ps-center">
    <div className="ps-cipher">{[...ch.cipher].map((c,i)=><span key={i}>{c}</span>)}</div>
    <p className="ps-note">{ch.note}</p>
    <div className="ps-abc">{[...AL].map((c,i)=><span key={c} title={i+1}>{c}</span>)}</div>
    <div className={"ps-slots"+(shake?" shake":"")}>{[...ch.plain].map((_,i)=><span key={i} className={typed[i]?"on":""}>{typed[i]||""}</span>)}</div>
    <div className="ps-keys">{[...AL].map(c=><button key={c} onClick={()=>add(c)}>{c}</button>)}<button className="wide" onClick={()=>!lock&&!done&&setTyped(t=>t.slice(0,-1))}>⌫ Sil</button></div>
  </div>;
}

/* ---------- 4. UZAMSAL: döndürme ---------- */
const rot=(g,n)=>g.map((_,i)=>g[(n-1-i%n)*n+Math.floor(i/n)]);
const mir=(g,n)=>g.map((_,i)=>g[Math.floor(i/n)*n+(n-1-i%n)]);
function mkSpatial(L,r){
  const n=L<=5?3:L<=12?4:5,k=Math.round(n*n*(n===3?.55:.4)),key=g=>g.join("");
  for(let t=0;t<300;t++){
    const g=Array(n*n).fill(0);shuf(r,[...Array(n*n).keys()]).slice(0,k).forEach(i=>g[i]=1);
    const rots=[g];for(let i=0;i<3;i++)rots.push(rot(rots[i],n));
    const rk=new Set(rots.map(key));if(rk.size<4)continue;
    const m=mir(g,n);if(L>=6&&rk.has(key(m)))continue;
    const kq=ri(r,1,3),ans=rots[kq],D=new Map();
    if(L>=6){const mv=pick(r,[m,rot(m,n),rot(rot(m,n),n)]);D.set(key(mv),mv)}
    for(let a=0;a<120&&D.size<3;a++){const b=[...pick(r,rots)],on=b.map((v,i)=>v?i:-1).filter(i=>i>=0),off=b.map((v,i)=>v?-1:i).filter(i=>i>=0);b[pick(r,on)]=0;b[pick(r,off)]=1;const kk=key(b);if(!rk.has(kk)&&!D.has(kk))D.set(kk,b)}
    if(D.size<3)continue;
    const opts=shuf(r,[ans,...D.values()]);
    return{n,g,opts,ai:opts.indexOf(ans),hint:"Şeklin bir köşesindeki dolu kareyi izle: 90° dönünce nereye gidiyor?",why:`Doğru seçenek, şeklin saat yönünde ${kq*90}° döndürülmüş hâli.`+(L>=6?" Aynalanmış şekil, döndürmeyle asla elde edilemez.":"")};
  }
  return mkSpatial(L,rng(Math.floor(r()*1e9)));
}
const Grid=({g,n})=><div className="ps-grid" style={{gridTemplateColumns:`repeat(${n},1fr)`}}>{g.map((v,i)=><i key={i} className={v?"on":""}/>)}</div>;
const SpatialView=({ch,onSolve,onWrong})=><div className="ps-center"><div className="ps-target"><small>ÖRNEK ŞEKİL</small><Grid g={ch.g} n={ch.n}/></div><p className="ps-q">Bu şeklin yalnızca <b>döndürülmüş</b> hâlini bul (aynalanmış değil)</p><Choices opts={ch.opts} ai={ch.ai} cols={4} render={o=><Grid g={o} n={ch.n}/>} onSolve={onSolve} onWrong={onWrong} why={ch.why}/></div>;

/* ---------- 5. DİKKAT: farklı olanı bul ---------- */
function mkAttention(L,r){
  const mode=L<=4?0:L<=8?1:2,n=L<=4?3+Math.ceil(L/2):L<=8?5+Math.floor((L-5)/2):Math.min(8,5+Math.floor((L-9)/3));
  const easy=[["O","Q"],["E","F"],["C","G"],["P","R"],["B","R"],["H","N"]],hard=[["b","d"],["p","q"],["n","u"],["6","9"],["a","e"],["m","w"]],pr=pick(r,mode===0?easy:hard),sw=r()<.5;
  return{n,odd:ri(r,0,n*n-1),mode,a:sw?pr[1]:pr[0],b:sw?pr[0]:pr[1],h:ri(r,0,359),delta:Math.max(4,20-(L-9)*1.5),limit:Math.max(9,24-L),
    hint:mode<2?"Satır satır tara ve harflerin ayrıntılarına bak.":"Gözlerini hafifçe kıs: parlaklık farkı daha belirgin görünür.",why:""};
}
function AttentionView({ch,onSolve,onWrong}){
  const {n,odd,mode}=ch,t0=useRef(Date.now()),fin=useRef(false),[left,setLeft]=useState(ch.limit),[bad,setBad]=useState([]),[ok,setOk]=useState(false);
  useEffect(()=>{const id=setInterval(()=>{const l=ch.limit-(Date.now()-t0.current)/1000;setLeft(Math.max(0,l));if(l<=0&&!fin.current){fin.current=true;clearInterval(id);onWrong(true,"Süre doldu! Yeni bir tarama başlıyor.")}},100);return()=>clearInterval(id)},[]);
  const click=i=>{if(fin.current||bad.includes(i))return;if(i===odd){fin.current=true;setOk(true);onSolve(`Farklı olan ${Math.floor(odd/n)+1}. satır, ${odd%n+1}. sütundaydı. ${(ch.limit-left).toFixed(1)} saniyede buldun.`)}else{setBad(b=>[...b,i]);onWrong(false)}};
  return <div className="ps-center"><div className="ps-timer"><u style={{width:left/ch.limit*100+"%"}} className={left<4?"low":""}/></div><p className="ps-q">Diğerlerinden <b>farklı</b> olanı bul · {Math.ceil(left)} sn</p>
    <div className="ps-att" style={{gridTemplateColumns:`repeat(${n},1fr)`}}>{Array.from({length:n*n},(_,i)=><button key={i} className={(bad.includes(i)?"bad ":"")+(ok&&i===odd?"good":"")+(mode===2?" sq":"")} style={mode===2?{background:`hsl(${ch.h},55%,${42+(i===odd?ch.delta:0)}%)`}:undefined} onClick={()=>click(i)}>{mode<2?(i===odd?ch.b:ch.a):""}</button>)}</div></div>;
}

/* ---------- 6. PROBLEM: sözel problemler ---------- */
const NAMES=["Ali","Ece","Mert","Elif","Deniz","Can","Zeynep","Kerem"];
const TPL=[
 (r,s)=>{const n=ri(r,2,4+s),p=ri(r,3,8+3*s),t=n*p,m=Math.ceil((t+1)/10)*10+ri(r,0,2)*10;return{q:`Bir kırtasiyede tanesi ${p} TL olan defterden ${n} tane alınıyor. Kasiyere ${m} TL verilirse para üstü kaç TL olur?`,ans:m-t,u:"TL",near:[t,m+t,m-p],why:`${n} × ${p} = ${t} TL öder. ${m} − ${t} = ${m-t} TL para üstü alır.`}},
 (r,s)=>{const v=ri(r,4,9)*10,t=ri(r,2,3+s),u=ri(r,2,9)*10;return{q:`Bir otobüs saatte ${v} km hızla ${t} saat gittikten sonra ${u} km daha yol alıyor. Toplam kaç km yol gitmiştir?`,ans:v*t+u,u:"km",near:[v*t,v+t+u,v*t-u],why:`${v} × ${t} = ${v*t} km. ${v*t} + ${u} = ${v*t+u} km.`}},
 (r)=>{const a=ri(r,3,12),b=a+ri(r,2,10),P=2*(a+b);return{q:`Çevresi ${P} cm olan bir dikdörtgenin kısa kenarı ${a} cm'dir. Uzun kenarı kaç cm'dir?`,ans:b,u:"cm",near:[P/2,P-a,a+b+a],why:`Yarım çevre ${P} ÷ 2 = ${P/2} cm. Uzun kenar = ${P/2} − ${a} = ${b} cm.`}},
 (r,s)=>{const k=ri(r,2,4),e=ri(r,3,4+s*2),S=(k+1)*e,[A,B]=shuf(r,NAMES);return{q:`${A}'in yaşı ${B}'in yaşının ${k} katıdır. İkisinin yaşları toplamı ${S}'dır. ${B} kaç yaşındadır?`,ans:e,u:"yaş",near:[k*e,Math.floor(S/2),S-e],why:`${B} 1 parça, ${A} ${k} parça. Toplam ${k+1} parça = ${S}. 1 parça = ${S} ÷ ${k+1} = ${e}.`}},
 (r,s)=>{const x=ri(r,4,20+5*s),S=3*x+3;return{q:`Ardışık üç doğal sayının toplamı ${S}'tür. En büyük sayı kaçtır?`,ans:x+2,u:"",near:[x+1,x,x+3],why:`Ortadaki sayı ${S} ÷ 3 = ${x+1}. Sayılar ${x}, ${x+1}, ${x+2}; en büyüğü ${x+2}.`}},
 (r,s)=>{const d=pick(r,[3,4,5]),m=ri(r,3,8+s),n=d*2*m,a=n/d,rem=n-a,b=rem/2;return{q:`${n} sayfalık bir kitabın 1/${d}'ünü okuyan Elif, ertesi gün kalan sayfaların yarısını okuyor. Kaç sayfa okunmadan kalmıştır?`,ans:rem-b,u:"sayfa",near:[a,rem,a+b],why:`İlk gün ${n} ÷ ${d} = ${a} sayfa. Kalan ${rem}. Yarısı ${b} sayfa okundu. ${rem} − ${b} = ${rem-b} sayfa kaldı.`}},
 (r,s)=>{const h=ri(r,6,10+s*3),t=ri(r,2,h-2),g=2*h+2*t;return{q:`Bir çiftlikte tavuk ve tavşan toplam ${h} tanedir. Hayvanların toplam ayak sayısı ${g}'dir. Kaç tavşan vardır?`,ans:t,u:"tavşan",near:[h-t,Math.floor(g/4),t+1],why:`Hepsi tavuk olsaydı ${2*h} ayak olurdu. Fazladan ${g-2*h} ayak, her tavşan için 2 fazla ayak demektir: ${g-2*h} ÷ 2 = ${t}.`}},
 (r,s)=>{const pr=ri(r,2,15+s*5)*20,x=pick(r,[10,20,25,50]),d=pr*x/100;return{q:`Etiket fiyatı ${pr} TL olan bir montta %${x} indirim yapılıyor. İndirimli fiyat kaç TL'dir?`,ans:pr-d,u:"TL",near:[d,pr+d,pr-2*d],why:`İndirim: ${pr} × %${x} = ${d} TL. İndirimli fiyat ${pr} − ${d} = ${pr-d} TL.`}}
];
function mkProblem(L,r){
  const s=L<=5?1:L<=10?2:L<=15?3:4,pool=L<=5?[0,1,2,4]:L<=10?[0,2,3,4,6,7]:[0,1,2,3,4,5,6,7],t=TPL[pick(r,pool)](r,s),{opts,ai}=numOpts(r,t.ans,t.near);
  return{q:t.q,opts,ai,u:t.u,why:t.why,hint:"Verilenleri tek tek yaz ve problemi küçük adımlara böl. Önce neyi bulman gerektiğini işaretle."};
}
const ProblemView=({ch,onSolve,onWrong})=><div className="ps-center"><p className="ps-problem">{ch.q}</p><Choices opts={ch.opts} ai={ch.ai} cols={2} render={o=><b>{o} <small>{ch.u}</small></b>} onSolve={onSolve} onWrong={onWrong} why={ch.why}/></div>;

/* ---------- 7. ARENA: çubuk oyunu (Nim) ---------- */
const nimBest=(n,K,mis)=>{const m=mis?(n-1)%(K+1):n%(K+1);return Math.min(Math.max(m,1),K,n)};
function mkArena(L,r){
  const K=L<=10?(L<=5?3:4):L<=15?4:5,mis=L>=11,[lo,hi]=L<=5?[10,16]:L<=10?[15,22]:L<=15?[17,26]:[20,34],p=L<=5?.35:L<=10?.65:L<=15?.85:1;
  let N=ri(r,lo,hi);for(let g=0;g<50&&(mis?(N-1)%(K+1)===0:N%(K+1)===0);g++)N=ri(r,lo,hi);
  return{N,K,mis,p,hint:mis?`Rakibe hep ${K+1}'in katından 1 fazla çubuk bırakmaya çalış. Şu an ${nimBest(N,K,mis)} çubuk almak en iyisi.`:`Hedef: rakibe hep ${K+1}'in katı kadar çubuk bırakmak. Şu an ${nimBest(N,K,mis)} çubuk almak en iyisi.`,
    why:mis?`Sır: rakibe her seferinde ${K+1}'in katından 1 fazla çubuk bırak. Son çubuk mecburen ona kalır!`:`Sır: her turda ikiniz toplam ${K+1} çubuk alacak şekilde oyna. Rakibe ${K+1}'in katı kadar çubuk bırakırsan son çubuğu sen alırsın!`};
}
function ArenaView({ch,onSolve,onWrong}){
  const {K,mis,p}=ch,[n,setN]=useState(ch.N),[turn,setTurn]=useState("p"),[msg,setMsg]=useState(""),[over,setOver]=useState(false),[last,setLast]=useState(null);
  const end=win=>{setOver(true);if(win){setMsg("Kazandın! 🎉");setTimeout(()=>onSolve(ch.why),700)}else{setMsg("Rakip kazandı…");setTimeout(()=>onWrong(true,"Maçı kaybettin. Strateji ipucunu dene!"),1300)}};
  const take=c=>{if(turn!=="p"||over||c>n)return;const m=n-c;setN(m);setLast({who:"Sen",c});if(m===0)return end(!mis);setTurn("ai")};
  useEffect(()=>{if(turn!=="ai"||over)return;const id=setTimeout(()=>{const lg=Math.min(K,n),c=Math.random()<p?nimBest(n,K,mis):ri(Math.random,1,lg),m=n-c;setN(m);setLast({who:"Rakip",c});if(m===0)return end(mis);setTurn("p")},850);return()=>clearTimeout(id)},[turn,n,over]);
  return <div className="ps-center"><div className={"ps-rule"+(mis?" mis":"")}>{mis?"Son çubuğu alan KAYBEDER":"Son çubuğu alan KAZANIR"} · her turda 1–{K} çubuk</div>
    <div className="ps-sticks">{Array.from({length:n},(_,i)=><span key={i}>✦</span>)}{n===0&&<em>—</em>}</div>
    <p className="ps-q">{msg||(turn==="p"?`Sıra sende · ${n} çubuk kaldı`:"Rakip düşünüyor…")}{last&&!msg&&<small className="ps-last"> · son hamle: {last.who} {last.c} aldı</small>}</p>
    <div className="ps-take">{Array.from({length:K},(_,i)=>i+1).map(c=><button key={c} disabled={turn!=="p"||over||c>n} onClick={()=>take(c)}>{c} al</button>)}</div></div>;
}

/* ---------- oyun kayıtları ---------- */
export const GAMES={
  logic:{title:"Örüntü Mühendisliği",brief:"Dizideki gizli kuralı çöz ve eksik halkayı bul. Önce şekil ve renk döngüleri, sonra sayı dizileri seni bekliyor.",how:"Kuralı bul, eksik halkayı seç.",rounds:()=>5,make:mkLogic,View:LogicView},
  strategy:{title:"Kristal Labirenti",brief:"Sınırlı hamleyle çıkışı bul. İleri görevlerde labirenti sis kaplar, yalnızca yakınını görebilirsin.",how:"Sol üstten sağ alttaki ✦ işaretine ulaş.",rounds:L=>L<=10?1:2,make:mkMaze,View:MazeView},
  codes:{title:"Şifre Çözücü",brief:"Sezar şifresini kır. Önce anahtar verilir, sonra yalnızca bir ipucu, en sonunda mesaj ters bile yazılır.",how:"Şifreli kelimenin gerçek halini yaz.",rounds:()=>3,make:mkCodes,View:CodesView},
  spatial:{title:"Döndürme Atölyesi",brief:"Şekli zihninde döndür. Aynalanmış şekiller seni yanıltmaya çalışacak!",how:"Döndürülmüş hâli bul, aynasını değil.",rounds:()=>4,make:mkSpatial,View:SpatialView},
  attention:{title:"Dikkat Dedektifi",brief:"Süre dolmadan farklı olanı yakala. Harfler benzer, renkler birbirine çok yakın.",how:"Farklı olana dokun. Yanlış dokunuş can götürür.",rounds:()=>5,make:mkAttention,View:AttentionView},
  problems:{title:"Problem Avcısı",brief:"Gerçek hayattan çok adımlı problemler: alışveriş, yol, yaş, kesir, indirim ve daha fazlası.",how:"Problemi çöz, doğru sonucu seç.",rounds:()=>4,make:mkProblem,View:ProblemView},
  arena:{title:"Strateji Arenası",brief:"Yapay zekâya karşı çubuk oyunu. Gizli kazanma stratejisini bulursan hiç yenilmezsin.",how:"Sırayla çubuk alın. Kuralı ekranın üstünde oku.",rounds:()=>1,make:mkArena,View:ArenaView}
};
export const STUDIO_IDS=Object.keys(GAMES);

/* ---------- oyun kabuğu ---------- */
function Play({G,cat,level,onExit,onFinish,onNext}){
  const rounds=G.rounds(level),base=useRef(Math.floor(Math.random()*1e6)).current;
  const [i,setI]=useState(0),[att,setAtt]=useState(0),[hearts,setHearts]=useState(3),[hint,setHint]=useState(false),[hints,setHints]=useState(0),[fb,setFb]=useState(null),[t,setT]=useState(0),[end,setEnd]=useState(null),[score,setScore]=useState(0),[crystals,setCrystals]=useState(0),[toast,setToast]=useState("");
  const ch=useMemo(()=>G.make(level,rng(base+level*7919+i*104729+att*1299709)),[i,att]);
  const stars=hearts>=3&&hints===0?3:hearts>=2?2:1,xp=Math.max(20,40+level*5+hearts*15-hints*10);
  useEffect(()=>{if(end)return;const id=setInterval(()=>setT(x=>x+1),1000);return()=>clearInterval(id)},[end]);
  useEffect(()=>{if(hearts<=0&&!end)setEnd("fail")},[hearts,end]);
  useEffect(()=>{if(end==="win")onFinish(level,stars)},[end]);
  useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(""),2800);return()=>clearTimeout(id)},[toast]);
  const onSolve=why=>{if(fb)return;setScore(s=>s+100+hearts*10);setCrystals(c=>c+1);setFb(why||ch.why||"Doğru!")};
  const onWrong=(regen,msg)=>{setHearts(h=>h-1);if(msg)setToast(msg);if(regen){setAtt(a=>a+1);setHint(false)}};
  const next=()=>{if(i+1>=rounds)setEnd("win");else{setI(i+1);setFb(null);setHint(false)}};
  return <div className="ps-play">
    <div className="ps-hud"><button className="ps-ghost" onClick={onExit}>← Harita</button><div className="ps-hud-mid"><small>{tier(level)} · GÖREV {String(level).padStart(2,"0")}</small><b>Tur {Math.min(i+1,rounds)} / {rounds}</b></div><span className="ps-hearts" aria-label={hearts+" can"}>{[0,1,2].map(k=><i key={k} className={k<hearts?"":"lost"}>♥</i>)}</span><span className="ps-chip">◷ {fmt(t)}</span><span className="ps-chip">✦ {score}</span><span className="ps-chip">◇ {crystals} kristal</span></div>
    <div className="ps-bar"><u style={{width:(i+(fb?1:0))/rounds*100+"%"}}/></div>
    <p className="ps-how">{G.how}</p>
    {toast&&<div className="ps-toast">{toast}</div>}
    <G.View key={i+"-"+att} ch={ch} onSolve={onSolve} onWrong={onWrong}/>
    {fb?<div className="ps-fb"><b>✓ Harika!</b><p>{fb}</p><button className="ps-btn" onClick={next}>{i+1>=rounds?"Görevi tamamla":"Sonraki tur →"}</button></div>
      :<div className="ps-foot"><button className="ps-ghost" onClick={()=>{if(!hint)setHints(h=>h+1);setHint(v=>!v)}}>✦ {hint?"İpucunu gizle":"İpucu al"}</button>{hint&&<div className="ps-hint">{ch.hint}</div>}</div>}
    {end&&<div className="ps-over"><div className="ps-modal">
      {end==="win"?<><small>GÖREV TAMAMLANDI</small><h3>{["","Güzel iş!","Harika!","Kusursuz!"][stars]}</h3><div className="ps-stars">{[1,2,3].map(k=><span key={k} className={k<=stars?"on":""}>★</span>)}</div><p>+{xp} XP · {crystals} kristal · {fmt(t)} · {score} puan{hints?` · ${hints} ipucu`:""}</p><div className="ps-acts">{level<20&&<button className="ps-btn" onClick={()=>onNext(false)}>Sonraki görev →</button>}<button className="ps-ghost" onClick={()=>onNext(true)}>Tekrar oyna</button><button className="ps-ghost" onClick={onExit}>Harita</button></div></>
      :<><small>CANLARIN BİTTİ</small><h3>Bir daha dene!</h3><p>Hata yapmak öğrenmenin parçası. İpuçlarını kullanarak yeniden başlayabilirsin.</p><div className="ps-acts"><button className="ps-btn" onClick={()=>onNext(true)}>Yeniden dene</button><button className="ps-ghost" onClick={onExit}>Harita</button></div></>}
    </div></div>}
  </div>;
}

export default function PuzzleStudio({category,studentName="Kaşif",onComplete}){
  const G=GAMES[category.id]||GAMES.logic,key="zk-studio-v2-"+category.id+"-"+studentName.trim().toLocaleLowerCase("tr-TR");
  const [save,setSave]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||{stars:{}}}catch{return{stars:{}}}});
  const [lv,setLv]=useState(null),[run,setRun]=useState(0);
  const done=Object.keys(save.stars).length,total=Object.values(save.stars).reduce((a,b)=>a+b,0),unlocked=Math.min(20,1+Math.max(0,...Object.keys(save.stars).map(Number)));
  const finish=(level,stars)=>{setSave(s=>{const n={stars:{...s.stars,[level]:Math.max(s.stars[level]||0,stars)}};try{localStorage.setItem(key,JSON.stringify(n))}catch{}return n});onComplete?.({category:category.id,level,stars})};
  return <section className="ps">
    <header className="ps-top"><div><small>ZİHİN KAŞİFLERİ · {category.name.toUpperCase()}</small><h2>{G.title}</h2></div><span className="ps-chip">{studentName}</span></header>
    {lv===null?<div className="ps-map"><p className="ps-brief">{G.brief}</p><div className="ps-stats"><span>★ {total} / 60</span><span>{done} / 20 görev</span><span>{tier(unlocked)} kademesi</span></div>
      <div className="ps-levels">{Array.from({length:20},(_,k)=>k+1).map(n=>{const st=save.stars[n]||0,lock=n>unlocked;return <button key={n} disabled={lock} className={"ps-lv"+(st?" done":"")+(n===unlocked&&!st?" now":"")} onClick={()=>{setRun(x=>x+1);setLv(n)}}><small>{tier(n)}</small><b>{String(n).padStart(2,"0")}</b><span>{lock?"🔒":"★".repeat(st)+"☆".repeat(3-st)}</span></button>})}</div></div>
    :<Play key={lv+"-"+run} G={G} cat={category.id} level={lv} onExit={()=>setLv(null)} onFinish={finish} onNext={again=>{setRun(x=>x+1);if(!again)setLv(lv+1)}}/>}
  </section>;
}