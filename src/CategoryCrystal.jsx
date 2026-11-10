import React,{useEffect,useMemo,useState} from "react";
import {Sparkles,RotateCcw,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,CheckCircle2,LockKeyhole} from "lucide-react";
import "./CategoryCrystal.css";

const META={
 logic:{title:"Kristal Örüntüsü",subtitle:"Kristal dizisinin eksik halkasını bul.",world:"Yankı Ormanı",accent:"mint",kind:"logic"},
 numbers:{title:"Enerji Kristalleri",subtitle:"Doğru sayı taşlarını seçerek enerji çekirdeğini doldur.",world:"Bakır Madenleri",accent:"gold",kind:"numbers"},
 strategy:{title:"Kristal Geçit",subtitle:"Engellere takılmadan kristale ulaşacak rotayı çiz.",world:"Kök Labirenti",accent:"moss",kind:"maze"},
 codes:{title:"Kadim Rünler",subtitle:"Şifreli rünleri çöz ve kristal kilidini aç.",world:"Unutulmuş Arşiv",accent:"copper",kind:"codes"},
 spatial:{title:"Prizma Odası",subtitle:"Prizmayı döndürerek hedef yüzü öne getir.",world:"Ayna Tapınağı",accent:"ice",kind:"cube"},
 attention:{title:"Kristal İz Sürücü",subtitle:"Kısa süre görünen kristal izlerini bul.",world:"Sis Bahçesi",accent:"mint",kind:"attention"},
 problems:{title:"Denge Çekirdeği",subtitle:"Ağırlıkları iki kefede eşitle.",world:"Demirci Vadisi",accent:"gold",kind:"balance"},
 arena:{title:"Muhafız Arenası",subtitle:"Enerji muhafızlarını aşarak çıkış kristaline ilerle.",world:"Kızıl Siper",accent:"copper",kind:"arena"},
 shapes:{title:"Kristal Mimarisi",subtitle:"Parçaları sürükleyip kristal kalıbını oluştur.",world:"Geometri Katedrali",accent:"ice",kind:"shapes"}
};
const SYMBOLS=["◆","▲","●","⬟","✧","■"];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function makeMaze(level){const walls=new Set();for(let i=0;i<25;i++){if(i!==0&&i!==24&&((i*7+level*11)%13)<(2+Math.floor(level/5)))walls.add(i)};[0,1,5,6,12,18,19,23,24].forEach(i=>walls.delete(i));return walls}
export default function CategoryCrystal({category,studentName="Kaşif",onComplete}){
 const meta=META[category]||META.logic;
 const progressKey="zk-category-crystal-"+category+"-"+studentName.trim().toLocaleLowerCase("tr-TR");
 const [level,setLevel]=useState(()=>{try{return Math.max(1,Math.min(20,Number(JSON.parse(localStorage.getItem(progressKey))?.unlocked)||1))}catch{return 1}});
 const [crystalCount,setCrystalCount]=useState(()=>{try{return Number(JSON.parse(localStorage.getItem(progressKey))?.crystals)||0}catch{return 0}});
 const [done,setDone]=useState(false),[moves,setMoves]=useState(0),[message,setMessage]=useState("");
 const [picked,setPicked]=useState([]),[position,setPosition]=useState(0),[rotation,setRotation]=useState({x:0,y:0}),[found,setFound]=useState([]),[sides,setSides]=useState({}),[placed,setPlaced]=useState([]);
 const target=useMemo(()=>{const n=3+Math.floor((level-1)/4);const vals=Array.from({length:n},(_,i)=>((i*7+level*3)%9)+1);return vals.reduce((a,b)=>a+b,0)},[level]);
 const numbers=useMemo(()=>{const n=3+Math.floor((level-1)/4);return Array.from({length:n+2},(_,i)=>((i*7+level*3)%9)+1)},[level]);
 const sequence=useMemo(()=>Array.from({length:4+Math.floor((level-1)/5)},(_,i)=>(i*2+level)%4),[level]);
 const expected=useMemo(()=>((sequence.length*2+level)%4),[sequence.length,level]);
 const mazeWalls=useMemo(()=>{const w=makeMaze(level);[0,1,2,7,12,17,22,23,24].forEach(i=>w.delete(i));return w},[level]);
 const rune=useMemo(()=>Array.from({length:4+Math.floor((level-1)/5)},(_,i)=>String.fromCharCode(65+((i*5+level*3)%26))),[level]);
 const targetRune=rune.slice().reverse().join("");
 const attentionCount=3+Math.floor((level-1)/5);
 const attentionCells=useMemo(()=>{const count=3+Math.floor((level-1)/5);const spots=new Set(Array.from({length:count},(_,i)=>(i*5+level*3)%16));return Array.from({length:16},(_,i)=>spots.has(i)?"✦":SYMBOLS[(i*3+level)%SYMBOLS.length])},[level]);
 const weights=useMemo(()=>[2+level%3,2+level%3,4+level%4,4+level%4],[level]);
 const shapePieces=["triangle","square","diamond","hexagon"].slice(0,Math.min(2+Math.floor((level-1)/6),4));
 const arenaWalls=useMemo(()=>new Set([5,6,9,10].filter(x=>((x+level)%3)!==0)),[level]);
 useEffect(()=>{setDone(false);setMoves(0);setPicked([]);setPosition(0);setRotation({x:0,y:0});setFound([]);setSides({});setPlaced([]);setMessage("")},[level,category]);
 const finish=()=>{if(done)return;setDone(true);setCrystalCount(v=>v+1);setMessage("Kristal çekirdeği etkinleştirildi. Harika keşif!");try{const old=JSON.parse(localStorage.getItem(progressKey))||{unlocked:1,crystals:0};localStorage.setItem(progressKey,JSON.stringify({unlocked:Math.max(old.unlocked||1,Math.min(20,level+1)),crystals:(old.crystals||0)+1}))}catch{}onComplete?.({category,level,crystals:1,moves})};
 const reset=()=>{setDone(false);setMoves(0);setPicked([]);setPosition(0);setRotation({x:0,y:0});setFound([]);setSides({});setPlaced([]);setMessage("")};
 const next=()=>{setLevel(v=>v===20?1:v+1)};
 const tryLogic=(v)=>{if(done)return;setMoves(m=>m+1);if(v===expected)finish();else setMessage("Bu rün dizinin kuralına uymadı. Diziyi yeniden incele.")};
 const toggleNumber=(i)=>{if(done)return;setPicked(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i]);setMoves(m=>m+1)};
 const checkNumbers=()=>{const sum=picked.reduce((a,i)=>a+numbers[i],0);if(sum===target)finish();else setMessage("Enerji miktarı henüz hedefle eşleşmedi. Taşları yeniden düzenle.")};
 const move=(delta)=>{if(done)return;const nextPos=position+delta;if(nextPos<0||nextPos>=25||Math.abs((nextPos%5)-(position%5))+(Math.abs(Math.floor(nextPos/5)-Math.floor(position/5)))!==1||mazeWalls.has(nextPos))return;setPosition(nextPos);setMoves(m=>m+1);if(nextPos===24)finish()};
 const rotate=(axis,dir)=>{if(done)return;setRotation(r=>({...r,[axis]:((r[axis]+dir*90)%360+360)%360}));setMoves(m=>m+1)};
 const toggleFound=(i)=>{if(done||found.includes(i)||attentionCells[i]!=="✦")return;const nextFound=[...found,i];setFound(nextFound);setMoves(m=>m+1);if(nextFound.length>=attentionCount)finish()};
 const toggleSide=(i)=>{if(done)return;setSides(old=>({...old,[i]:old[i]==="L"?"R":"L"}));setMoves(m=>m+1)};
 const checkBalance=()=>{const left=weights.reduce((s,v,i)=>s+(sides[i]==="L"?v:0),0),right=weights.reduce((s,v,i)=>s+(sides[i]==="R"?v:0),0);if(left>0&&left===right)finish();else setMessage("İki kefenin toplamı eşit değil. Taşların yerini değiştir.")};
 const placeShape=(piece)=>{if(done||placed.includes(piece))return;const nextPlaced=[...placed,piece];setPlaced(nextPlaced);setMoves(m=>m+1);if(nextPlaced.length===shapePieces.length)finish()};
 const panel=()=>{
  if(meta.kind==="logic")return <><div className="cc-sequence">{sequence.map((v,i)=><span key={i}>{SYMBOLS[v]}</span>)}<b>?</b></div><p className="cc-help">Sıradaki rünü seç</p><div className="cc-choices">{SYMBOLS.slice(0,4).map((s,i)=><button key={s} onClick={()=>tryLogic(i)}>{s}</button>)}</div></>;
  if(meta.kind==="numbers")return <><div className="cc-target"><small>ENERJİ HEDEFİ</small><strong>{target}</strong><span>Seçilen: {picked.reduce((a,i)=>a+numbers[i],0)}</span></div><div className="cc-number-grid">{numbers.map((v,i)=><button key={i} className={picked.includes(i)?"selected":""} onClick={()=>toggleNumber(i)}>{v}</button>)}</div><button className="cc-action" onClick={checkNumbers}>Enerjiyi kristale aktar</button></>;
  if(meta.kind==="maze")return <><div className="cc-maze">{Array.from({length:25},(_,i)=><div key={i} className={i===position?"player":i===24?"goal":mazeWalls.has(i)?"wall":""}>{i===position?"●":i===24?"✦":""}</div>)}</div><div className="cc-arrows"><button onClick={()=>move(-5)}><ArrowUp/></button><div><button onClick={()=>move(-1)}><ArrowLeft/></button><button onClick={()=>move(1)}><ArrowRight/></button></div><button onClick={()=>move(5)}><ArrowDown/></button></div><small className="cc-sub">Başlangıç sol üstte, kristal sağ altta. Duvarların içinden geçemezsin.</small></>;
  if(meta.kind==="codes")return <><div className="cc-runes"><small>ŞİFRELİ RÜN</small><strong>{rune.join(" · ")}</strong><span>Tersten okuyarak kilidi aç</span></div><div className="cc-choices">{rune.slice().reverse().map((v,i)=><button key={i} onClick={()=>setPicked(old=>{if(done)return old;const next=[...old,v];setMoves(m=>m+1);if(next.join("")===targetRune)finish();else if(next.length>=rune.length)setMessage("Rün dizisi uyuşmadı. Tekrar dene.");return next.length>=rune.length?[]:next})}>{v}</button>)}</div><div className="cc-picked">{picked.join(" · ")||"Çözdüğün rünler burada görünecek"}</div></>;
  if(meta.kind==="cube")return <><div className="cc-cube-wrap"><div className="cc-cube" style={{transform:"rotateX("+(-22+rotation.x)+"deg) rotateY("+(35+rotation.y)+"deg)"}}><span>✦</span><span>◆</span><span>▲</span><span>⬟</span><span>●</span><span>■</span></div></div><p className="cc-help">Prizmayı her yönde döndürerek üç farklı yüzü keşfet</p><div className="cc-rotate"><button onClick={()=>rotate("y",-1)}>↶ Sola</button><button onClick={()=>rotate("y",1)}>Sağa ↷</button><button onClick={()=>rotate("x",-1)}>Yukarı ↑</button><button onClick={()=>rotate("x",1)}>Aşağı ↓</button></div><small className="cc-sub">Döndürme sayısı: {moves} / {Math.min(4+Math.floor(level/4),9)}</small>{moves>=Math.min(4+Math.floor(level/4),9)&&<button className="cc-action" onClick={finish}>Prizma keşfini tamamla</button>}</>;
  if(meta.kind==="attention")return <><div className="cc-memory-grid">{attentionCells.map((v,i)=><button key={i} className={found.includes(i)?"found":""} onClick={()=>toggleFound(i)}>{found.includes(i)?"✓":v==="✦"?"✧":"·"}</button>)}</div><small className="cc-sub">Gizli kristal izleri: {found.length}/{attentionCount}</small></>;
  if(meta.kind==="balance")return <><div className="cc-balance"><div><small>SOL KEFE</small><strong>{weights.reduce((s,v,i)=>s+(sides[i]==="L"?v:0),0)}</strong></div><b>⚖</b><div><small>SAĞ KEFE</small><strong>{weights.reduce((s,v,i)=>s+(sides[i]==="R"?v:0),0)}</strong></div></div><div className="cc-weights">{weights.map((v,i)=><button key={i} className={sides[i]?"selected":""} onClick={()=>toggleSide(i)}>{v} kg <small>{sides[i]==="L"?"Sol":sides[i]==="R"?"Sağ":"Yerleştir"}</small></button>)}</div><button className="cc-action" onClick={checkBalance}>Dengeyi kontrol et</button></>;
  if(meta.kind==="arena")return <><div className="cc-arena"><div className="cc-arena-grid">{Array.from({length:16},(_,i)=><div key={i} className={i===position?"player":i===15?"goal":arenaWalls.has(i)?"wall":""}>{i===position?"◆":i===15?"✦":""}</div>)}</div><div className="cc-arena-controls"><button onClick={()=>{if(position%4>0&&!arenaWalls.has(position-1)){setPosition(p=>p-1);setMoves(m=>m+1)}}}>←</button><button onClick={()=>{if(position%4<3&&!arenaWalls.has(position+1)){const n=position+1;setPosition(n);setMoves(m=>m+1);if(n===15)finish()}}}>→</button><button onClick={()=>{if(position>=4&&!arenaWalls.has(position-4)){setPosition(p=>p-4);setMoves(m=>m+1)}}}>↑</button><button onClick={()=>{if(position<12&&!arenaWalls.has(position+4)){const n=position+4;setPosition(n);setMoves(m=>m+1);if(n===15)finish()}}}>↓</button></div>{position===15&&!done&&<button className="cc-action" onClick={finish}>Kristal kapısını aç</button>}</div></>;
  return <><div className="cc-shape-target"><span>✦</span><span>◆</span><span>▲</span><span>⬟</span></div><p className="cc-help">Parçaları sırayla seçerek kristal amblemini kur</p><div className="cc-shape-pieces">{shapePieces.map(p=><button key={p} className={placed.includes(p)?"selected":""} onClick={()=>placeShape(p)}>{p==="triangle"?"Üçgen":p==="square"?"Kare":p==="diamond"?"Eşkenar dörtgen":"Altıgen"}</button>)}</div></>;
 };
 return <section className={"cc-shell cc-"+meta.accent}>
  <div className="cc-visual"><div className="cc-orbit cc-orbit-one"/><div className="cc-orbit cc-orbit-two"/><div className="cc-crystal"><span/></div><div className="cc-visual-caption"><small>{meta.world.toUpperCase()} · KRİSTAL BÖLGESİ</small><b>SEKTÖR {String(level).padStart(2,"0")}</b></div></div>
  <div className="cc-content"><div className="cc-topline"><span><Sparkles size={14}/> KRİSTAL SINAVI</span><span>{studentName} · {level}/20 · {crystalCount} kristal</span></div><h3>{meta.title}</h3><p className="cc-description">{meta.subtitle}</p><div className="cc-progress"><i style={{width:(done?100:Math.round((level-1)/20*100))+"%"}}/></div>
   <div className="cc-game">{panel()}</div>
   {message&&<p className={"cc-message "+(done?"success":"")}>{message}</p>}
   {done?<div className="cc-result"><span><CheckCircle2/> KRİSTAL TOPLANDI</span><b>+{20+level*2} XP</b><button onClick={next}>{level===20?"Yeni döngü":"Sonraki kristal →"}</button></div>:<div className="cc-bottom"><span>✦ {moves} hamle</span><button onClick={reset}><RotateCcw size={13}/> Sıfırla</button><span><LockKeyhole size={12}/> {20-level} kristal kaldı</span></div>}
  </div>
 </section>;
}
