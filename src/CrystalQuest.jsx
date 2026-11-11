import React,{useEffect,useRef,useState} from "react";
import * as THREE from "three";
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
function tone(enabled,freq=660,duration=.12){
 if(!enabled)return;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),gain=c.createGain();o.type="sine";o.frequency.value=freq;gain.gain.setValueAtTime(.07,c.currentTime);gain.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(gain);gain.connect(c.destination);o.start();o.stop(c.currentTime+duration);o.onended=()=>c.close()}catch{}
}
export default function CrystalQuest({onExit,studentName="Kaşif"}){
 const mount=useRef(null),engine=useRef(null),keys=useRef({}),progressRef=useRef(null),pausedRef=useRef(false),crystalRef=useRef(0);
 const [save,setSave]=useState(()=>{try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{unlocked:1,completed:[],best:{},totalCrystals:0}}catch{return {unlocked:1,completed:[],best:{},totalCrystals:0}}});
 const [level,setLevel]=useState(1),[screen,setScreen]=useState("menu"),[hud,setHud]=useState({crystals:0,required:3,lives:3,time:0}),[sound,setSound]=useState(true),[quality,setQuality]=useState("high"),[showControls,setShowControls]=useState(false),[message,setMessage]=useState("Kristalleri topla, çıkış kapısını aç!"),[final,setFinal]=useState(false),[paused,setPaused]=useState(false);
 progressRef.current={sound,level};pausedRef.current=paused;pausedRef.current=paused;
 useEffect(()=>{localStorage.setItem(SAVE_KEY,JSON.stringify(save))},[save]);
 const startLevel=(num)=>{setLevel(num);crystalRef.current=0;setHud({crystals:0,required:LEVELS[num-1].crystals,lives:Math.max(2,4-Math.floor((num-1)/7)),time:0});keys.current={};setPaused(false);setScreen("game");setMessage("Kristalleri topla, çıkış kapısını aç!");setFinal(false)};
 useEffect(()=>{
  if(screen!=="game"||!mount.current)return;
  const levelData=LEVELS[level-1],theme=THEMES[levelData.biome],{grid,route}=makeGrid(levelData),n=grid.length;
  const scene=new THREE.Scene();scene.background=new THREE.Color(theme.sky);scene.fog=new THREE.Fog(theme.fog,15,34);
  const camera=new THREE.PerspectiveCamera(48,1,.1,100);camera.position.set(8,11,15);
  const renderer=new THREE.WebGLRenderer({antialias:quality!=="low",alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,quality==="high"?2:1.25));renderer.shadowMap.enabled=quality!=="low";renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  mount.current.innerHTML="";mount.current.appendChild(renderer.domElement);
  const hemi=new THREE.HemisphereLight(0xdbeaff,0x253044,2.0);scene.add(hemi);
  const keyLight=new THREE.DirectionalLight(theme.light,3.1);keyLight.position.set(5,13,7);keyLight.castShadow=quality!=="low";keyLight.shadow.mapSize.set(1024,1024);scene.add(keyLight);
  const fill=new THREE.PointLight(theme.light,14,22);fill.position.set(10,5,10);scene.add(fill);
  const floorMat=new THREE.MeshStandardMaterial({color:theme.floor,roughness:.88});
  const tileMat=new THREE.MeshStandardMaterial({color:theme.tile,roughness:.72,metalness:.08});
  const wallMat=new THREE.MeshStandardMaterial({color:theme.wall,roughness:.62,metalness:.18});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(n,n),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(6,-.16,6);floor.receiveShadow=true;scene.add(floor);
  const ground=new THREE.GridHelper(n,n,0x7893aa,0x7893aa);ground.position.set(6,-.145,6);ground.material.transparent=true;ground.material.opacity=.15;scene.add(ground);
  const wallMeshes=[];
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){
   const tile=new THREE.Mesh(new THREE.BoxGeometry(.96,.12,.96),tileMat);tile.position.set(x,-.07,z);tile.receiveShadow=true;scene.add(tile);
   if(grid[z][x]){const h=1.05+(x*3+z*7+level)%3*.22;const w=new THREE.Mesh(new THREE.BoxGeometry(.92,h,.92),wallMat);w.position.set(x,h/2-.02,z);w.castShadow=true;w.receiveShadow=true;scene.add(w);wallMeshes.push(w)}
  }
  // Decorative crystal pylons at the edges.
  for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),new THREE.MeshStandardMaterial({color:theme.accent,emissive:theme.light,emissiveIntensity:.55,metalness:.4,roughness:.25}));p.position.set(i%2?12:0,.7,1+i);p.rotation.y=i;scene.add(p)}
  const avatar=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.55,5,10),new THREE.MeshStandardMaterial({color:0x5de0d0,roughness:.32,metalness:.15}));body.position.y=.53;body.castShadow=true;avatar.add(body);
  const visor=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),new THREE.MeshStandardMaterial({color:0x14253e,emissive:0x183d62,emissiveIntensity:.5}));visor.scale.set(1,.55,.45);visor.position.set(0,.75,-.23);avatar.add(visor);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,8,32),new THREE.MeshBasicMaterial({color:theme.light}));ring.rotation.x=Math.PI/2;ring.position.y=.06;avatar.add(ring);scene.add(avatar);
  const crystalMat=new THREE.MeshStandardMaterial({color:theme.accent,emissive:theme.light,emissiveIntensity:1.1,metalness:.35,roughness:.2});
  const crystalPositions=route.filter((_,i)=>i>1&&i<route.length-1).filter((_,i)=>i%(Math.max(2,Math.floor(route.length/(levelData.crystals+1))))===0).slice(0,levelData.crystals).map(([a,b])=>[a,b]);
  while(crystalPositions.length<levelData.crystals)crystalPositions.push([2+crystalPositions.length,1]);
  const crystals=crystalPositions.map(([x,z],i)=>{const group=new THREE.Group();const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.32,0),crystalMat);gem.rotation.y=Math.PI/4;gem.castShadow=true;group.add(gem);const halo=new THREE.Mesh(new THREE.TorusGeometry(.42,.018,6,24),new THREE.MeshBasicMaterial({color:theme.accent,transparent:true,opacity:.55}));halo.rotation.x=Math.PI/2;group.add(halo);group.position.set(x,.75,z);scene.add(group);return {group,x,z,got:false}});
  const exitMat=new THREE.MeshStandardMaterial({color:theme.accent,emissive:theme.light,emissiveIntensity:.7,metalness:.4,roughness:.22});
  const portal=new THREE.Group();const portalRing=new THREE.Mesh(new THREE.TorusGeometry(.72,.11,12,40),exitMat);portalRing.position.y=1.1;portal.add(portalRing);const portalCore=new THREE.Mesh(new THREE.CircleGeometry(.58,32),new THREE.MeshBasicMaterial({color:theme.light,transparent:true,opacity:.2,side:THREE.DoubleSide}));portalCore.position.y=1.1;portal.add(portalCore);portal.position.set(11,0,11);scene.add(portal);
  const hazards=Array.from({length:levelData.hazards},(_,i)=>{const h=new THREE.Mesh(new THREE.IcosahedronGeometry(.36,1),new THREE.MeshStandardMaterial({color:0xff647c,emissive:0x9d233c,emissiveIntensity:.8}));const pos=route[Math.min(route.length-3,2+i*2)];h.position.set(pos[0],.48,pos[1]);h.castShadow=true;scene.add(h);return {mesh:h,baseX:pos[0],baseZ:pos[1],phase:i*1.7,speed:.9+level*.07,radius:.42}}).filter((h)=>h.baseX!==1||h.baseZ!==1);
  const particles=[];const particleMat=new THREE.MeshBasicMaterial({color:theme.accent,transparent:true,opacity:.85});
  let pos={x:1,z:1,y:0,vy:0},yaw=0,crystalCount=0,lives=Math.max(2,4-Math.floor((level-1)/7)),elapsed=0,elapsedCarry=0,last=performance.now(),active=true,won=false,invuln=0;
  const clockEl=()=>String(Math.floor(elapsed/60)).padStart(2,"0")+":"+String(Math.floor(elapsed%60)).padStart(2,"0");
  const blocked=(x,z)=>{const gx=Math.round(x),gz=Math.round(z);return gx<0||gz<0||gx>=n||gz>=n||grid[gz][gx]===1};
  const burst=(x,y,z)=>{for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),particleMat);m.position.set(x,y,z);scene.add(m);particles.push({mesh:m,life:1,v:new THREE.Vector3((Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2)})}};
  const playSound=f=>tone(progressRef.current.sound,f);
  const updateHud=()=>setHud({crystals:crystalCount,required:levelData.crystals,lives,time:elapsed});
  const complete=()=>{if(won)return;won=true;active=false;playSound(880);burst(11,1,11);setMessage("Kapı açıldı! Yeni bölge keşfedildi.");setSave(old=>{const done=[...new Set([...old.completed,level])];return {...old,completed:done,unlocked:Math.max(old.unlocked,Math.min(20,level+1)),totalCrystals:old.totalCrystals+crystalCount,best:{...old.best,[level]:Math.min(old.best[level]||9999,Math.floor(elapsed))}}});setScreen("result");};
  const onKeyDown=e=>{const target=e.target;if(target&&(/INPUT|TEXTAREA|SELECT/.test(target.tagName)||target.isContentEditable))return;const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)||e.code==="Space")e.preventDefault();keys.current[k]=true;keys.current[e.code.toLowerCase()]=true;if(k==="escape"){keys.current={};setPaused(true)}if(k==="e"&&crystalRef.current>=levelData.crystals)complete()};
  const onKeyUp=e=>{keys.current[e.key.toLowerCase()]=false;keys.current[e.code.toLowerCase()]=false};
  const clearKeys=()=>{keys.current={}};
  window.addEventListener("keydown",onKeyDown,{passive:false});window.addEventListener("keyup",onKeyUp);window.addEventListener("blur",clearKeys);document.addEventListener("visibilitychange",clearKeys);
  const resize=()=>{if(!mount.current)return;const w=mount.current.clientWidth,h=mount.current.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h)};const ro=new ResizeObserver(resize);ro.observe(mount.current);resize();
  const animate=now=>{
   if(!active)return;const dt=Math.min((now-last)/1000,.04);last=now;if(pausedRef.current){renderer.render(scene,camera);engine.current=requestAnimationFrame(animate);return}elapsed+=dt;
   const k=keys.current,speed=(4.25+level*.055)*(k.shift?1.48:1);let dx=0,dz=0;if(k.w||k.arrowup)dz-=1;if(k.s||k.arrowdown)dz+=1;if(k.a||k.arrowleft)dx-=1;if(k.d||k.arrowright)dx+=1;
   const mag=Math.hypot(dx,dz)||1;dx=dx/mag*speed*dt;dz=dz/mag*speed*dt;
   if(dx||dz){const nx=pos.x+dx,nz=pos.z+dz;if(!blocked(nx,pos.z))pos.x=nx;if(!blocked(pos.x,nz))pos.z=nz;yaw=Math.atan2(dx,dz);avatar.rotation.y=yaw}
   if((k[" "]||k.space)&&pos.y<=.015&&pos.vy<=0)pos.vy=7.1;
   pos.vy-=17*dt;pos.y=Math.max(0,pos.y+pos.vy*dt);if(pos.y===0)pos.vy=0;
   avatar.position.set(pos.x,pos.y,pos.z);body.rotation.z=Math.sin(now*.012)*.04*(dx||dz?1:0);ring.rotation.z+=dt*.8;
   crystals.forEach(c=>{if(!c.got){c.group.rotation.y+=dt*1.4;c.group.position.y=.75+Math.sin(now*.002+c.x)*.12;if(Math.hypot(pos.x-c.x,pos.z-c.z)<.68&&pos.y<1.2){c.got=true;crystalCount++;crystalRef.current=crystalCount;scene.remove(c.group);burst(c.x,.8,c.z);playSound(740);setMessage("Kristal bulundu! "+crystalCount+"/"+levelData.crystals);updateHud()}}});
   hazards.forEach(h=>{h.mesh.position.x=h.baseX+Math.sin(now*.001*h.speed+h.phase)*(.78+level*.012);h.mesh.position.z=h.baseZ+Math.cos(now*.001*h.speed+h.phase)*(.78+level*.012);h.mesh.rotation.x+=dt*1.7;h.mesh.rotation.y+=dt*2.1;if(invuln<=0&&Math.hypot(pos.x-h.mesh.position.x,pos.z-h.mesh.position.z)<.62&&pos.y<.7){lives--;invuln=1.5;pos.x=1;pos.z=1;pos.y=0;pos.vy=0;playSound(180);setMessage(lives?"Enerji küresine çarptın. Başlangıca döndün.":"Enerjin bitti. Bölümü yeniden deneyebilirsin.");if(lives<=0){active=false;setScreen("failed")}updateHud()}});
   invuln=Math.max(0,invuln-dt);avatar.visible=invuln<=0||Math.floor(now/100)%2===0;
   portal.rotation.y+=dt*.6;portalRing.rotation.z=Math.sin(now*.001)*.08;portal.scale.setScalar(crystalCount>=levelData.crystals?1.12:1);
   if(crystalCount>=levelData.crystals&&Math.hypot(pos.x-11,pos.z-11)<.9&&pos.y<1.1)complete();
   particles.forEach(p=>{p.life-=dt*1.6;p.mesh.position.addScaledVector(p.v,dt);p.v.y-=dt*2;p.mesh.material=particleMat;p.mesh.scale.setScalar(Math.max(.01,p.life));if(p.life<=0)scene.remove(p.mesh)});for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);
   const target=new THREE.Vector3(pos.x+5,8,pos.z+7);camera.position.lerp(target,.07);camera.lookAt(pos.x,0,pos.z);
   renderer.render(scene,camera);if(Math.floor(elapsed*4)!==Math.floor((elapsed-dt)*4))updateHud();engine.current=requestAnimationFrame(animate);
  };
  engine.current=requestAnimationFrame(animate);
  return ()=>{active=false;cancelAnimationFrame(engine.current);window.removeEventListener("keydown",onKeyDown);window.removeEventListener("keyup",onKeyUp);window.removeEventListener("blur",clearKeys);document.removeEventListener("visibilitychange",clearKeys);ro.disconnect();renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});if(mount.current)mount.current.innerHTML=""};
 },[screen==="game",level,quality]);
 const current=LEVELS[level-1];
 const resume=()=>setPaused(false);
 const next=()=>{if(level===20){setFinal(true);setScreen("victory")}else startLevel(level+1)};
 return <div className={`cq-shell ${["result","failed","victory"].includes(screen)?"cq-shell-outcome":""}`} >
  <header className="cq-top"><button className="cq-brand" onClick={()=>setScreen("menu")}><span>✦</span> ZİHİN KAŞİFLERİ <i>/ KRİSTAL GÖREVİ</i></button><div className="cq-top-right"><span>{studentName}</span><button onClick={onExit}>Platforma dön ↗</button></div></header>
  {screen==="menu"&&<main className="cq-menu"><div className="cq-hero"><div className="cq-kicker">3B MACERA EVRENİ · 20 BÖLÜM</div><h1>Kristal<br/><em>Görevi</em></h1><p>Kayıp kristalleri topla. Tehlikeli geçitleri aş. Zihin Kulesi'nin sırrını çöz.</p><div className="cq-hero-actions"><button className="cq-primary" onClick={()=>startLevel(Math.min(save.unlocked,20))}>▶ {save.completed.length?"DEVAM ET":"MACERAYA BAŞLA"}</button><button className="cq-secondary" onClick={()=>setShowControls(v=>!v)}>⌘ Kontroller</button></div><div className="cq-hero-meta"><span>✦ {save.completed.length}/20 BÖLÜM</span><span>◇ {save.totalCrystals} KRİSTAL</span><span>🏆 {Math.max(0,save.completed.length)} TAMAMLAMA</span></div></div><div className="cq-art"><div className="cq-orbit orbit-a"/><div className="cq-orbit orbit-b"/><div className="cq-crystal-art">◆</div><div className="cq-art-caption">THE CRYSTAL FRONTIER <b>SEZON 01</b></div></div>
  <section className="cq-levels"><div className="cq-section-head"><div><small>KEŞİF HARİTASI</small><h2>Bölüm seç</h2></div><span>{save.completed.length} / 20 tamamlandı</span></div><div className="cq-level-grid">{LEVELS.map(l=><button key={l.id} disabled={l.id>save.unlocked} className={(l.id===level?"selected ":"")+(save.completed.includes(l.id)?"done":"")} onClick={()=>startLevel(l.id)}><small>BÖLÜM {String(l.id).padStart(2,"0")}</small><b>{l.name}</b><span>{l.id>save.unlocked?"🔒":save.completed.includes(l.id)?"✓ TAMAMLANDI":"▶ OYNA"}</span></button>)}</div></section>
  {showControls&&<div className="cq-controls"><b>KONTROLLER</b><span>W A S D / Ok tuşları: Hareket</span><span>SPACE: Zıpla</span><span>SHIFT: Hızlı koş</span><span>E: Kristaller tamamlanınca çıkış kapısını aç</span><span>ESC: Duraklat</span></div>}
  <section className="cq-footer-cards"><div><b>20</b><span>ÖZGÜN BÖLÜM</span></div><div><b>3B</b><span>GERÇEK ZAMANLI DÜNYA</span></div><div><b>∞</b><span>KEŞİF VE TEKRAR OYNAMA</span></div></section></main>}
  {screen==="game"&&<main className="cq-game"><div className="cq-gamebar"><div><small>{current.biome.toUpperCase()} BÖLGESİ · BÖLÜM {String(level).padStart(2,"0")}</small><h2>{current.name}</h2></div><div className="cq-objectives"><span>◇ {hud.crystals}/{hud.required} KRİSTAL</span><span>♥ {hud.lives} CAN</span><span>◷ {Math.floor(hud.time)} SN</span></div><button onClick={()=>setPaused(true)}>Ⅱ</button></div><div className="cq-canvas" ref={mount}><div className="cq-loading">DÜNYA OLUŞTURULUYOR...</div></div><div className="cq-gamehint"><span>✦ GÖREV</span>{message}<span className="cq-controls-inline">WASD / OKLAR HAREKET · SPACE ZIPLA · SHIFT HIZLAN · E ÇIKIŞ · ESC DURAKLAT</span></div></main>}
  {(paused||["result","failed","victory"].includes(screen))&&<div className="cq-overlay"><div className="cq-modal"><div className="cq-modal-mark">{screen==="victory"?"✦":screen==="result"?"◇":screen==="failed"?"♥":"Ⅱ"}</div><small>{screen==="victory"?"BÜYÜK USTALIK":screen==="result"?"BÖLÜM TAMAMLANDI":screen==="failed"?"ENERJİ TÜKENDİ":"OYUN DURAKLATILDI"}</small><h2>{screen==="victory"?"Zihin Kulesi'nin sırrını çözdün!":screen==="result"?"Harika iş, kaşif!":screen==="failed"?"Bir kez daha dene.":"Bir nefes molası."}</h2><p>{screen==="result"?"Kristaller toplandı, geçit açıldı. Yeni bölge seni bekliyor.":screen==="victory"?"20 bölümün tamamını bitirdin. Bu evren artık senin.":screen==="failed"?"Enerji kürelerinden kaç, hareketlerini planla ve yeniden dene.":"Macerana kaldığın yerden devam edebilirsin."}</p><div className="cq-modal-actions">{paused?<><button className="cq-primary" onClick={resume}>DEVAM ET</button><button className="cq-secondary" onClick={()=>setScreen("menu")}>HARİTAYA DÖN</button></>:screen==="result"?<><button className="cq-primary" onClick={next}>{level===20?"OYUNU BİTİR":"SONRAKİ BÖLÜM →"}</button><button className="cq-secondary" onClick={()=>setScreen("menu")}>HARİTAYA DÖN</button></>:screen==="failed"?<><button className="cq-primary" onClick={()=>startLevel(level)}>YENİDEN DENE</button><button className="cq-secondary" onClick={()=>setScreen("menu")}>HARİTAYA DÖN</button></>:<button className="cq-primary" onClick={()=>setScreen("menu")}>ANA MENÜ</button>}</div></div></div>}
  <footer className="cq-bottom"><span>© ZİHİN KAŞİFLERİ · KRİSTAL GÖREVİ</span><button onClick={()=>setShowControls(v=>!v)}>KONTROLLER</button><label>GRAFİK <select value={quality} onChange={e=>setQuality(e.target.value)}><option value="high">Yüksek</option><option value="medium">Orta</option><option value="low">Performans</option></select></label><button onClick={()=>setSound(v=>!v)}>SES {sound?"AÇIK":"KAPALI"}</button></footer>
 </div>
}
