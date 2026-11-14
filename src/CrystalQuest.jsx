import React,{useEffect,useRef,useState} from "react";
import {buildWorld,BIOME_HZ} from "./gfx3d.js";
import "./CrystalQuest.css";

const SAVE_KEY="zk-crystal-quest-v1";
const LEVELS=Array.from({length:20},(_,i)=>({
  id:i+1,name:["Kristal Ormanı","Unutulmuş Tapınak","Rüzgâr Geçidi","Lav Bahçeleri","Ay Işığı Kulesi","Mekanik Liman","Buz Labirenti","Gölgeler Vadisi","Yankı Mağaraları","Gökyüzü Köprüsü","Saat Ustası","Kayıp Rasathane","Zehirli Bataklık","Ayna Sarayı","Fırtına Kalesi","Kızıl Kanyon","Donmuş Çekirdek","Yıldız Geçidi","Son Muhafız","Zihin Kulesi"][i],
  biome:["forest","temple","wind","lava","moon","factory","ice","shadow","cave","sky"][i%10],
  difficulty:1+Math.floor(i/3),crystals:Math.min(7,3+Math.floor(i/3)),hazards:Math.min(10,2+Math.floor(i/2)),seed:913+i*47
}));
const THEMES={
 forest:{sky:"#101b32",fog:"#182c3b",floor:"#263e45",tile:"#365b58",wall:"#29444b",accent:"#67f0c0",light:0x83e8bd},
 temple:{sky:"#211d37",fog:"#322b48",floor:"#554a50",tile:"#85736b",wall:"#5a4c50",accent:"#ffd17a",light:0xffd17a},
 wind:{sky:"#142b48",fog:"#31516d",floor:"#354c67",tile:"#617d98",wall:"#405a75",accent:"#8ce5ff",light:0x8ce5ff},
 lava:{sky:"#29172b",fog:"#4b2730",floor:"#4b3439",tile:"#76504b",wall:"#593a42",accent:"#ff946b",light:0xff704f},
 moon:{sky:"#11162f",fog:"#282e55",floor:"#343b60",tile:"#59648b",wall:"#404a70",accent:"#c3b9ff",light:0xc3b9ff},
 factory:{sky:"#18202c",fog:"#2a3946",floor:"#35424b",tile:"#596c70",wall:"#3e515a",accent:"#ffcf6b",light:0xffcf6b},
 ice:{sky:"#122c43",fog:"#31536b",floor:"#34566b",tile:"#78a8ba",wall:"#527f95",accent:"#a9f3ff",light:0xa9f3ff},
 shadow:{sky:"#151526",fog:"#2a2845",floor:"#34334d",tile:"#55516e",wall:"#3d3b59",accent:"#c59bff",light:0xc59bff},
 cave:{sky:"#1b1d2a",fog:"#383747",floor:"#474451",tile:"#716a77",wall:"#514d5b",accent:"#ffb5d2",light:0xffb5d2},
 sky:{sky:"#1a2b4b",fog:"#60799a",floor:"#657b9b",tile:"#9bb4d1",wall:"#7189a7",accent:"#ffe39a",light:0xffe39a}
};
function makeGrid(level){
 const n=13,g=Array.from({length:n},()=>Array(n).fill(0)),seed=level.seed;
 for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(x===0||z===0||x===n-1||z===n-1)g[z][x]=1;
 // A guaranteed, winding corridor keeps every handcrafted-feeling course solvable.
 const route=[];let x=1,z=1;route.push([x,z]);
 while(x<11){x++;route.push([x,z])}
 while(z<11){z++;route.push([x,z])}
 const safe=new Set(route.map(([a,b])=>a+","+b));
 for(let zz=1;zz<12;zz++)for(let xx=1;xx<12;xx++){
   const v=(xx*37+zz*71+seed*13+xx*zz*11)%17;
   if(!safe.has(xx+","+zz)&&v<(3+level.difficulty*1.15))g[zz][xx]=1;
 }
 // Side branches and level-specific barrier patterns.
 const barriers=[];
 for(let k=0;k<level.difficulty;k++){
   const bx=2+(k*3+level.id)%8,bz=3+(k*2+level.id)%7;
   if(!safe.has(bx+","+bz)){g[bz][bx]=1;barriers.push([bx,bz])}
 }
 return {grid:g,route};
}
export default function CrystalQuest({onExit,studentName="Kaşif"}){
 const mount=useRef(null),engine=useRef(null),keys=useRef({}),progressRef=useRef(null),pausedRef=useRef(false);
 const touchRef=useRef({x:0,y:0,sprint:false});const [joy,setJoy]=useState({x:0,y:0});
 const [save,setSave]=useState(()=>{try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{unlocked:1,completed:[],best:{},totalCrystals:0}}catch{return {unlocked:1,completed:[],best:{},totalCrystals:0}}});
 const [level,setLevel]=useState(1),[screen,setScreen]=useState("menu"),[hud,setHud]=useState({crystals:0,required:3,lives:3,time:0}),[sound,setSound]=useState(true),[quality,setQuality]=useState("high"),[showControls,setShowControls]=useState(false),[message,setMessage]=useState("Kristalleri topla, çıkış kapısını aç!"),[final,setFinal]=useState(false),[paused,setPaused]=useState(false);
 progressRef.current={sound,level};pausedRef.current=paused;pausedRef.current=paused;
 useEffect(()=>{localStorage.setItem(SAVE_KEY,JSON.stringify(save))},[save]);
 const startLevel=(num)=>{touchRef.current={x:0,y:0,sprint:false};setJoy({x:0,y:0});setLevel(num);setHud({crystals:0,required:LEVELS[num-1].crystals,lives:Math.max(2,4-Math.floor((num-1)/7)),time:0});keys.current={};setPaused(false);setScreen("game");setMessage("Kristalleri topla, çıkış kapısını aç!");setFinal(false)};
 useEffect(()=>{
  if(screen!=="game"||!mount.current)return;
  const levelData=LEVELS[level-1],theme=THEMES[levelData.biome],{grid,route}=makeGrid(levelData);
  const crystalPositions=route.filter((_,i)=>i>1&&i<route.length-1).filter((_,i)=>i%(Math.max(2,Math.floor(route.length/(levelData.crystals+1))))===0).slice(0,levelData.crystals).map(([a,b])=>[a,b]);
  while(crystalPositions.length<levelData.crystals)crystalPositions.push([2+crystalPositions.length,1]);
  const hazardSpecs=Array.from({length:levelData.hazards},(_,i)=>{const p=route[Math.min(route.length-3,2+i*2)];return {baseX:p[0],baseZ:p[1],phase:i*1.7,speed:.9+level*.07,radius:.42}}).filter(h=>h.baseX!==1||h.baseZ!==1);
  const W=buildWorld({mount:mount.current,theme,biome:levelData.biome,grid,levelData,quality,crystalPositions,hazardSpecs});
  const {camera,hero,crystals,hazards,portal,fx,audio}=W,avatar=hero.group,n=grid.length;
  let mutedNow=!progressRef.current.sound;audio.setMuted(mutedNow);audio.ambient(BIOME_HZ[levelData.biome]||55);
  let pos={x:1,z:1,y:0,vy:0},crystalCount=0,lives=Math.max(2,4-Math.floor((level-1)/7)),elapsed=0,last=performance.now(),active=true,won=false,invuln=0,shake=0,introT=0,sprintK=0,lookX=0,lookZ=0,ready=false;
  const blocked=(x,z)=>{const gx=Math.round(x),gz=Math.round(z);return gx<0||gz<0||gx>=n||gz>=n||grid[gz][gx]===1};
  const updateHud=()=>setHud({crystals:crystalCount,required:levelData.crystals,lives,time:elapsed});
  const complete=()=>{if(won)return;won=true;active=false;audio.win();fx.burst(11,1,11,theme.accent,50);fx.ring(11,.1,11);W.render();setMessage("Kapı açıldı! Yeni bölge keşfedildi.");setSave(old=>{const done=[...new Set([...old.completed,level])];return {...old,completed:done,unlocked:Math.max(old.unlocked,Math.min(20,level+1)),totalCrystals:old.totalCrystals+crystalCount,best:{...old.best,[level]:Math.min(old.best[level]||9999,Math.floor(elapsed))}}});setScreen("result")};
  const onKeyDown=e=>{const target=e.target;if(target&&(/INPUT|TEXTAREA|SELECT/.test(target.tagName)||target.isContentEditable))return;const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)||e.code==="Space")e.preventDefault();keys.current[k]=true;keys.current[e.code.toLowerCase()]=true;if(k==="escape"){keys.current={};setPaused(true)}if(k==="e"&&crystalCount>=levelData.crystals)complete()};
  const onKeyUp=e=>{keys.current[e.key.toLowerCase()]=false;keys.current[e.code.toLowerCase()]=false};
  const clearKeys=()=>{keys.current={}};
  window.addEventListener("keydown",onKeyDown,{passive:false});window.addEventListener("keyup",onKeyUp);window.addEventListener("blur",clearKeys);document.addEventListener("visibilitychange",clearKeys);
  const resize=()=>{if(!mount.current)return;W.resize(mount.current.clientWidth,mount.current.clientHeight)};const ro=new ResizeObserver(resize);ro.observe(mount.current);resize();
  const animate=now=>{
   if(!active)return;const dt=Math.min((now-last)/1000,.04);last=now;
   if(pausedRef.current){W.render();engine.current=requestAnimationFrame(animate);return}
   const wantMute=!progressRef.current.sound;if(wantMute!==mutedNow){mutedNow=wantMute;audio.setMuted(mutedNow)}
   elapsed+=dt;introT+=dt;
   const k=keys.current,stick=touchRef.current,sprint=!!k.shift||stick.sprint,speed=(4.25+level*.055)*(sprint?1.48:1);let dx=0,dz=0;if(k.w||k.arrowup)dz-=1;if(k.s||k.arrowdown)dz+=1;if(k.a||k.arrowleft)dx-=1;if(k.d||k.arrowright)dx+=1;dx+=stick.x;dz+=stick.y;
   const mag=Math.hypot(dx,dz)||1;dx=dx/mag*speed*dt;dz=dz/mag*speed*dt;const moving=!!(dx||dz);
   if(moving){const nx=pos.x+dx,nz=pos.z+dz;if(!blocked(nx,pos.z))pos.x=nx;if(!blocked(pos.x,nz))pos.z=nz;avatar.rotation.y=Math.atan2(dx,dz);lookX+=(dx/dt/speed*1.4-lookX)*.05;lookZ+=(dz/dt/speed*1.4-lookZ)*.05}
   else{lookX*=.96;lookZ*=.96}
   if((k[" "]||k.space)&&pos.y<=.015&&pos.vy<=0){pos.vy=7.1;audio.jump();fx.dust(pos.x,pos.z)}
   const wasAir=pos.y>.03;pos.vy-=17*dt;pos.y=Math.max(0,pos.y+pos.vy*dt);if(pos.y===0){if(wasAir&&pos.vy<-3){fx.dust(pos.x,pos.z);fx.ring(pos.x,.05,pos.z,"#cfd6da")}pos.vy=0}
   avatar.position.set(pos.x,pos.y,pos.z);
   if(hero.animate(dt,now,{speed:moving?speed:0,air:pos.y>.03,vy:pos.vy,y:pos.y})){audio.step();fx.dust(pos.x,pos.z)}
   crystals.forEach(c=>{if(c.got)return;c.group.rotation.y+=dt*1.4;c.group.position.y=.75+Math.sin(now*.002+c.x)*.12;
     if(Math.hypot(pos.x-c.x,pos.z-c.z)<.68&&pos.y<1.2){c.got=true;crystalCount++;W.scene.remove(c.group);fx.burst(c.x,.8,c.z,theme.accent,30);fx.ring(c.x,.1,c.z);audio.pickup(crystalCount);setMessage("Kristal bulundu! "+crystalCount+"/"+levelData.crystals);updateHud();
       if(crystalCount>=levelData.crystals){portal.setPower(1);audio.ready();setMessage("Tüm kristaller toplandı! Çıkış kapısına git.")}}});
   hazards.forEach(h=>{const r=.78+level*.012;h.mesh.position.x=h.baseX+Math.sin(now*.001*h.speed+h.phase)*r;h.mesh.position.z=h.baseZ+Math.cos(now*.001*h.speed+h.phase)*r;h.spin.rotation.x+=dt*1.7;h.spin.rotation.y+=dt*2.1;h.decal.material.opacity=.3+Math.sin(now*.004+h.phase)*.12;
     if(invuln<=0&&Math.hypot(pos.x-h.mesh.position.x,pos.z-h.mesh.position.z)<.62&&pos.y<.7){lives--;invuln=1.5;shake=.6;fx.burst(pos.x,.7,pos.z,"#ff5c7a",34);audio.hit();pos.x=1;pos.z=1;pos.y=0;pos.vy=0;setMessage(lives?"Enerji küresine çarptın. Başlangıca döndün.":"Enerjin bitti. Bölümü yeniden deneyebilirsin.");if(lives<=0){active=false;setScreen("failed")}updateHud()}});
   invuln=Math.max(0,invuln-dt);avatar.visible=invuln<=0||Math.floor(now/100)%2===0;
   portal.group.scale.setScalar(crystalCount>=levelData.crystals?1.1:1);
   if(crystalCount>=levelData.crystals&&Math.hypot(pos.x-11,pos.z-11)<.9&&pos.y<1.1)complete();
   // kamera: giriş uçuşu, ileri bakış, koşarken geniş açı, çarpma sarsıntısı
   sprintK+=((sprint&&moving?1:0)-sprintK)*.08;camera.fov=48+sprintK*6;camera.updateProjectionMatrix();
   const ik=Math.min(1,introT/2.2),ease=1-Math.pow(1-ik,3),ex=1-ease;
   camera.position.lerp({x:pos.x+5,y:8+6*ex,z:pos.z+7+8*ex,isVector3:true},.07);
   if(shake>0){camera.position.x+=(Math.random()-.5)*shake*.5;camera.position.y+=(Math.random()-.5)*shake*.35;shake=Math.max(0,shake-dt*1.8)}
   camera.lookAt(pos.x+lookX,0,pos.z+lookZ);
   W.update(dt,now);W.render();
   if(Math.floor(elapsed*4)!==Math.floor((elapsed-dt)*4))updateHud();engine.current=requestAnimationFrame(animate);
  };
  engine.current=requestAnimationFrame(animate);
  return ()=>{active=false;cancelAnimationFrame(engine.current);window.removeEventListener("keydown",onKeyDown);window.removeEventListener("keyup",onKeyUp);window.removeEventListener("blur",clearKeys);document.removeEventListener("visibilitychange",clearKeys);ro.disconnect();W.dispose()};
 },[screen==="game",level,quality]);
 const current=LEVELS[level-1];
 const resume=()=>setPaused(false);
 const moveStick=e=>{const r=e.currentTarget.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,limit=Math.min(r.width,r.height)*.34,rawX=e.clientX-cx,rawY=e.clientY-cy,len=Math.hypot(rawX,rawY)||1,scale=Math.min(1,limit/len),x=rawX/limit*scale,y=rawY/limit*scale;touchRef.current.x=x;touchRef.current.y=y;setJoy({x,y})};
 const releaseStick=e=>{if(e&&e.currentTarget.hasPointerCapture?.(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);touchRef.current.x=0;touchRef.current.y=0;setJoy({x:0,y:0})};
 const jumpDown=e=>{e.preventDefault();keys.current[" "]=true};
 const jumpUp=e=>{e.preventDefault();keys.current[" "]=false};
 const sprintDown=e=>{e.preventDefault();touchRef.current.sprint=true};
 const sprintUp=e=>{e.preventDefault();touchRef.current.sprint=false};
 const next=()=>{if(level===20){setFinal(true);setScreen("victory")}else startLevel(level+1)};
 return <div className={`cq-shell ${["result","failed","victory"].includes(screen)?"cq-shell-outcome":""}`} >
  <header className="cq-top"><button className="cq-brand" onClick={()=>setScreen("menu")}><span>✦</span> ZİHİN KAŞİFLERİ <i>/ KRİSTAL GÖREVİ</i></button><div className="cq-top-right"><span>{studentName}</span><button onClick={onExit}>Platforma dön ↗</button></div></header>
  {screen==="menu"&&<main className="cq-menu"><div className="cq-hero"><div className="cq-kicker">3B MACERA EVRENİ · 20 BÖLÜM</div><h1>Kristal<br/><em>Görevi</em></h1><p>Kayıp kristalleri topla. Tehlikeli geçitleri aş. Zihin Kulesi'nin sırrını çöz.</p><div className="cq-hero-actions"><button className="cq-primary" onClick={()=>startLevel(Math.min(save.unlocked,20))}>▶ {save.completed.length?"DEVAM ET":"MACERAYA BAŞLA"}</button><button className="cq-secondary" onClick={()=>setShowControls(v=>!v)}>⌘ Kontroller</button></div><div className="cq-hero-meta"><span>✦ {save.completed.length}/20 BÖLÜM</span><span>◇ {save.totalCrystals} KRİSTAL</span><span>🏆 {Math.max(0,save.completed.length)} TAMAMLAMA</span></div></div><div className="cq-art"><div className="cq-orbit orbit-a"/><div className="cq-orbit orbit-b"/><div className="cq-crystal-art">◆</div><div className="cq-art-caption">THE CRYSTAL FRONTIER <b>SEZON 01</b></div></div>
  <section className="cq-levels"><div className="cq-section-head"><div><small>KEŞİF HARİTASI</small><h2>Bölüm seç</h2></div><span>{save.completed.length} / 20 tamamlandı</span></div><div className="cq-level-grid">{LEVELS.map(l=><button key={l.id} disabled={l.id>save.unlocked} className={(l.id===level?"selected ":"")+(save.completed.includes(l.id)?"done":"")} onClick={()=>startLevel(l.id)}><small>BÖLÜM {String(l.id).padStart(2,"0")}</small><b>{l.name}</b><span>{l.id>save.unlocked?"🔒":save.completed.includes(l.id)?"✓ TAMAMLANDI":"▶ OYNA"}</span></button>)}</div></section>
  {showControls&&<div className="cq-controls"><b>KONTROLLER</b><span>W A S D / Ok tuşları: Hareket</span><span>SPACE: Zıpla</span><span>SHIFT: Hızlı koş</span><span>E: Kristaller tamamlanınca çıkış kapısını aç</span><span>ESC: Duraklat</span></div>}
  <section className="cq-footer-cards"><div><b>20</b><span>ÖZGÜN BÖLÜM</span></div><div><b>3B</b><span>GERÇEK ZAMANLI DÜNYA</span></div><div><b>∞</b><span>KEŞİF VE TEKRAR OYNAMA</span></div></section></main>}
  {screen==="game"&&<main className="cq-game"><div className="cq-gamebar"><div><small>{current.biome.toUpperCase()} BÖLGESİ · BÖLÜM {String(level).padStart(2,"0")}</small><h2>{current.name}</h2></div><div className="cq-objectives"><span>◇ {hud.crystals}/{hud.required} KRİSTAL</span><span>♥ {hud.lives} CAN</span><span>◷ {Math.floor(hud.time)} SN</span></div><button onClick={()=>setPaused(true)}>Ⅱ</button></div><div className="cq-canvas" ref={mount}><div className="cq-loading">DÜNYA OLUŞTURULUYOR...</div><div className="cq-touch-controls" aria-label="Dokunmatik oyun kontrolleri"><div className="cq-joystick" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);moveStick(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))moveStick(e)}} onPointerUp={releaseStick} onPointerCancel={releaseStick} onLostPointerCapture={()=>releaseStick()}><span className="cq-joystick-ring"/><span className="cq-joystick-thumb" style={{left:(50+joy.x*34)+"%",top:(50+joy.y*34)+"%"}}/></div><div className="cq-touch-actions"><button className="cq-touch-sprint" onPointerDown={sprintDown} onPointerUp={sprintUp} onPointerCancel={sprintUp} onLostPointerCapture={sprintUp}>HIZLAN</button><button className="cq-touch-jump" onPointerDown={jumpDown} onPointerUp={jumpUp} onPointerCancel={jumpUp} onPointerLeave={jumpUp}>ZIPLA</button></div></div></div><div className="cq-gamehint"><span>✦ GÖREV</span>{message}<span className="cq-controls-inline">WASD / OKLAR HAREKET · SPACE ZIPLA · SHIFT HIZLAN · E ÇIKIŞ · ESC DURAKLAT</span></div></main>}
  {(paused||["result","failed","victory"].includes(screen))&&<div className="cq-overlay"><div className="cq-modal"><div className="cq-modal-mark">{screen==="victory"?"✦":screen==="result"?"◇":screen==="failed"?"♥":"Ⅱ"}</div><small>{screen==="victory"?"BÜYÜK USTALIK":screen==="result"?"BÖLÜM TAMAMLANDI":screen==="failed"?"ENERJİ TÜKENDİ":"OYUN DURAKLATILDI"}</small><h2>{screen==="victory"?"Zihin Kulesi'nin sırrını çözdün!":screen==="result"?"Harika iş, kaşif!":screen==="failed"?"Bir kez daha dene.":"Bir nefes molası."}</h2><p>{screen==="result"?"Kristaller toplandı, geçit açıldı. Yeni bölge seni bekliyor.":screen==="victory"?"20 bölümün tamamını bitirdin. Bu evren artık senin.":screen==="failed"?"Enerji kürelerinden kaç, hareketlerini planla ve yeniden dene.":"Macerana kaldığın yerden devam edebilirsin."}</p><div className="cq-modal-actions">{paused?<><button className="cq-primary" onClick={resume}>DEVAM ET</button><button className="cq-secondary" onClick={()=>setScreen("menu")}>HARİTAYA DÖN</button></>:screen==="result"?<><button className="cq-primary" onClick={next}>{level===20?"OYUNU BİTİR":"SONRAKİ BÖLÜM →"}</button><button className="cq-secondary" onClick={()=>setScreen("menu")}>HARİTAYA DÖN</button></>:screen==="failed"?<><button className="cq-primary" onClick={()=>startLevel(level)}>YENİDEN DENE</button><button className="cq-secondary" onClick={()=>setScreen("menu")}>HARİTAYA DÖN</button></>:<button className="cq-primary" onClick={()=>setScreen("menu")}>ANA MENÜ</button>}</div></div></div>}
  <footer className="cq-bottom"><span>© ZİHİN KAŞİFLERİ · KRİSTAL GÖREVİ</span><button onClick={()=>setShowControls(v=>!v)}>KONTROLLER</button><label>GRAFİK <select value={quality} onChange={e=>setQuality(e.target.value)}><option value="high">Yüksek</option><option value="medium">Orta</option><option value="low">Performans</option></select></label><button onClick={()=>setSound(v=>!v)}>SES {sound?"AÇIK":"KAPALI"}</button></footer>
 </div>
}