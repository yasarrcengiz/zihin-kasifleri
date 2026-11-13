import * as THREE from "three";
import {EffectComposer} from "three/addons/postprocessing/EffectComposer.js";
import {RenderPass} from "three/addons/postprocessing/RenderPass.js";
import {UnrealBloomPass} from "three/addons/postprocessing/UnrealBloomPass.js";
import {OutputPass} from "three/addons/postprocessing/OutputPass.js";

/* ============ yardımcılar ============ */
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const hash=(x,y,s)=>{const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n)};
const sm=t=>t*t*(3-2*t);
const vn=(x,y,P,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,x0=((xi%P)+P)%P,x1=(x0+1)%P,y0=((yi%P)+P)%P,y1=(y0+1)%P,a=hash(x0,y0,s),b=hash(x1,y0,s),c=hash(x0,y1,s),d=hash(x1,y1,s),u=sm(xf),v=sm(yf);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(u,v,base,s,oct=4)=>{let t=0,a=.5,f=base;for(let o=0;o<oct;o++){t+=a*vn(u*f,v*f,f,s+o*7);a*=.5;f*=2}return t/(1-Math.pow(.5,oct))*.5+.0};

/* ============ prosedürel dokular (dikişsiz, önbellekli) ============ */
const TEX=new Map();
function rockTex(base,seed,kind){
  const key=base+"|"+seed+"|"+kind;if(TEX.has(key))return TEX.get(key);
  const S=256,[R,G,B]=hex(base),mk=()=>{const c=document.createElement("canvas");c.width=c.height=S;return c},cm=mk(),cb=mk(),gm=cm.getContext("2d"),gb=cb.getContext("2d"),im=gm.createImageData(S,S),ib=gb.createImageData(S,S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const u=x/S,v=y/S,h=Math.min(1,fbm(u,v,4,seed)*1.6),r2=fbm(u,v,6,seed+9,3),ridge=1-Math.abs(2*Math.min(1,r2*1.6)-1);
    let val;
    if(kind==="tile"){const d=Math.min(x,y,S-1-x,S-1-y);val=.62+.38*h;if(d<6)val*=.4+d*.08;else if(d<9)val*=1.14;if(ridge>.94)val*=.6}
    else if(kind==="rock"){const band=Math.sin(v*Math.PI*8+h*6)*.5+.5;val=.45+.35*h+.2*band;if(ridge>.92)val*=.55}
    else{val=.55+.45*h;if(hash(x,y,seed)>.985)val*=1.35}
    const i=(y*S+x)*4,k=.78+val*.5;
    im.data[i]=Math.min(255,R*k);im.data[i+1]=Math.min(255,G*k);im.data[i+2]=Math.min(255,B*k);im.data[i+3]=255;
    const bv=Math.min(255,val*255);ib.data[i]=ib.data[i+1]=ib.data[i+2]=bv;ib.data[i+3]=255;
  }
  gm.putImageData(im,0,0);gb.putImageData(ib,0,0);
  const map=new THREE.CanvasTexture(cm),bump=new THREE.CanvasTexture(cb);
  for(const t of [map,bump]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}
  map.colorSpace=THREE.SRGBColorSpace;
  const o={map,bump};TEX.set(key,o);return o;
}
let GLOW=null;
function glowTex(){
  if(GLOW)return GLOW;const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.25,"rgba(255,255,255,.55)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);
  GLOW=new THREE.CanvasTexture(c);GLOW.colorSpace=THREE.SRGBColorSpace;return GLOW;
}

/* ============ gökyüzü ============ */
function makeSky(theme,rand,hi){
  const grp=new THREE.Group(),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(theme.sky)},hor:{value:new THREE.Color(theme.fog)},glow:{value:new THREE.Color(theme.accent)}},
    vertexShader:"varying vec3 vP;\nvoid main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top;uniform vec3 hor;uniform vec3 glow;varying vec3 vP;\nvoid main(){vec3 d=normalize(vP);float h=clamp(d.y,0.0,1.0);vec3 c=mix(hor,top,pow(h,0.6));float s=pow(max(dot(d,normalize(vec3(0.5,0.35,-0.8))),0.0),24.0);c+=glow*s*0.35;gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(90,24,16),m);dome.renderOrder=-2;grp.add(dome);
  const N=hi?320:160,pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){const a=rand()*Math.PI*2,e=Math.acos(rand()*.9+.05)*.9,r=85;pos[i*3]=Math.sin(e)*Math.cos(a)*r;pos[i*3+1]=Math.cos(e)*r;pos[i*3+2]=Math.sin(e)*Math.sin(a)*r}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const stars=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,transparent:true,opacity:.75,depthWrite:false,fog:false}));grp.add(stars);
  const sun=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:theme.accent,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sun.scale.setScalar(40);sun.position.set(42,30,-68);grp.add(sun);
  return {grp,stars};
}

/* ============ parçacıklar ============ */
function makeSparks(scene,max=360){
  const pos=new Float32Array(max*3).fill(-999),col=new Float32Array(max*3),vel=new Float32Array(max*3),bc=new Float32Array(max*3),lf=new Float32Array(max),rt=new Float32Array(max),gr=new Float32Array(max);
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("color",new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({size:.2,map:glowTex(),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));pts.frustumCulled=false;scene.add(pts);
  let head=0;const c=new THREE.Color();
  return {
    emit(x,y,z,n,{color="#ffffff",speed=2,up=1.5,decay=1.6,gravity=3}={}){
      c.set(color);
      for(let k=0;k<n;k++){const i=head++%max;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;const a=Math.random()*Math.PI*2,s=speed*(.3+Math.random()*.7);vel[i*3]=Math.cos(a)*s;vel[i*3+1]=up*(.3+Math.random());vel[i*3+2]=Math.sin(a)*s;bc[i*3]=c.r;bc[i*3+1]=c.g;bc[i*3+2]=c.b;lf[i]=1;rt[i]=decay*(.7+Math.random()*.6);gr[i]=gravity}
    },
    update(dt){
      for(let i=0;i<max;i++){if(lf[i]<=0)continue;lf[i]-=dt*rt[i];if(lf[i]<=0){pos[i*3+1]=-999;continue}
        pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt;vel[i*3+1]-=gr[i]*dt;const l=lf[i];col[i*3]=bc[i*3]*l;col[i*3+1]=bc[i*3+1]*l;col[i*3+2]=bc[i*3+2]*l}
      g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
    }
  };
}

/* ============ kahraman ============ */
function makeHero(theme,hi){
  const g=new THREE.Group(),
    suit=new THREE.MeshStandardMaterial({color:0xe9f2f0,roughness:.42,metalness:.15}),
    dark=new THREE.MeshStandardMaterial({color:0x22313a,roughness:.55,metalness:.4}),
    glowM=new THREE.MeshStandardMaterial({color:theme.accent,emissive:theme.accent,emissiveIntensity:1.8,roughness:.3}),
    visor=new THREE.MeshPhysicalMaterial({color:0x08131f,roughness:.06,metalness:.85,clearcoat:1,clearcoatRoughness:.05,emissive:theme.accent,emissiveIntensity:.18});
  const body=new THREE.Group();body.position.y=.62;g.add(body);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.3,6,14),suit);torso.position.y=.1;
  const belt=new THREE.Mesh(new THREE.TorusGeometry(.2,.03,8,20),glowM);belt.rotation.x=Math.PI/2;belt.position.y=-.06;
  const pack=new THREE.Mesh(new THREE.BoxGeometry(.3,.38,.16),dark);pack.position.set(0,.14,-.23);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),glowM);core.position.set(0,.16,-.32);
  const head=new THREE.Group();head.position.y=.5;
  const helm=new THREE.Mesh(new THREE.SphereGeometry(.21,20,16),suit),vis=new THREE.Mesh(new THREE.SphereGeometry(.17,20,14),visor);vis.scale.set(1,.62,.6);vis.position.set(0,.01,.12);
  const ant=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.16,6),dark);ant.position.set(.1,.26,0);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.028,8,8),glowM);tip.position.set(.1,.35,0);
  head.add(helm,vis,ant,tip);
  const arm=s=>{const p=new THREE.Group();p.position.set(.27*s,.28,0);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.06,.24,4,8),suit);m.position.y=-.15;const h=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),dark);h.position.y=-.32;p.add(m,h);return p};
  const leg=s=>{const p=new THREE.Group();p.position.set(.11*s,.46,0);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.26,4,8),suit);m.position.y=-.18;const f=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,.22),dark);f.position.set(0,-.38,.04);p.add(m,f);return p};
  const AL=arm(-1),AR=arm(1),L=leg(-1),R=leg(1);
  body.add(torso,belt,pack,core,head,AL,AR);g.add(L,R);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const blob=new THREE.Mesh(new THREE.CircleGeometry(.34,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.34,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob);
  if(hi){const l=new THREE.PointLight(theme.accent,5,6,2);l.position.set(0,1.4,0);g.add(l)}
  let phase=0,land=0,wasAir=false,lastK=0;
  return {group:g,
    animate(dt,now,{speed=0,air=false,vy=0,y=0}){
      const mv=Math.min(1,speed/4.8);phase+=dt*(6+8*mv)*(mv>.02?1:0);const sw=Math.sin(phase)*mv;
      if(air){L.rotation.x=-.55;R.rotation.x=-.25;AL.rotation.x=-2.4;AR.rotation.x=-2.4;body.rotation.x=-.1}
      else{L.rotation.x=sw*.95;R.rotation.x=-sw*.95;AL.rotation.x=-sw*.75;AR.rotation.x=sw*.75;body.rotation.x=.14*mv}
      if(wasAir&&!air)land=.18;wasAir=air;land=Math.max(0,land-dt);
      const st=air?1+Math.min(.1,Math.abs(vy)*.012):1-Math.sin(Math.min(1,land/.18)*Math.PI)*.12,w=1/Math.sqrt(st);
      g.scale.set(w,st,w);
      body.position.y=.62+Math.abs(Math.sin(phase))*.04*mv+Math.sin(now*.003)*.006;head.rotation.y=Math.sin(now*.0013)*.12*(1-mv);
      blob.position.y=.02-y;blob.scale.setScalar(Math.max(.45,1-y*.28));
      const k=Math.floor(phase/Math.PI),stepped=k!==lastK&&mv>.3&&!air;lastK=k;return stepped;
    }};
}

/* ============ kristal, tehlike, portal ============ */
function makeCrystal(theme,hi){
  const g=new THREE.Group(),mat=new THREE.MeshPhysicalMaterial({color:theme.accent,emissive:theme.accent,emissiveIntensity:1.5,roughness:.06,metalness:.05,clearcoat:1,transparent:true,opacity:.93,flatShading:true});
  const top=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,6),mat),bot=new THREE.Mesh(new THREE.ConeGeometry(.2,.26,6),mat);top.position.y=.21;bot.position.y=-.13;bot.rotation.x=Math.PI;
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.09),new THREE.MeshBasicMaterial({color:0xffffff}));
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.38,.015,6,32),new THREE.MeshBasicMaterial({color:theme.accent,transparent:true,opacity:.6}));halo.rotation.x=Math.PI/2;
  const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:theme.accent,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));spr.scale.setScalar(1.5);
  g.add(top,bot,core,halo,spr);top.castShadow=bot.castShadow=true;
  if(hi){const l=new THREE.PointLight(theme.accent,6,4.5,2);g.add(l)}
  return g;
}
function makeOrb(){
  const g=new THREE.Group(),spin=new THREE.Group(),
    core=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,1),new THREE.MeshStandardMaterial({color:0xff647c,emissive:0xff2d4d,emissiveIntensity:1.6,roughness:.3})),
    shell=new THREE.Mesh(new THREE.IcosahedronGeometry(.46,1),new THREE.MeshBasicMaterial({color:0xff4060,wireframe:true,transparent:true,opacity:.55})),
    spr=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xff3355,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending}));spr.scale.setScalar(1.6);
  const decal=new THREE.Mesh(new THREE.RingGeometry(.34,.52,28),new THREE.MeshBasicMaterial({color:0xff3355,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false}));decal.rotation.x=-Math.PI/2;decal.position.y=-.46;
  spin.add(core,shell);g.add(spin,spr,decal);core.castShadow=true;
  return {group:g,spin,decal};
}
function makePortal(theme){
  const g=new THREE.Group(),metal=new THREE.MeshStandardMaterial({color:0x8a97a6,metalness:.85,roughness:.28}),em=new THREE.MeshStandardMaterial({color:theme.accent,emissive:theme.accent,emissiveIntensity:1.2,roughness:.3});
  const outer=new THREE.Mesh(new THREE.TorusGeometry(.8,.1,16,48),metal),inner=new THREE.Mesh(new THREE.TorusGeometry(.66,.03,8,48),em);outer.position.y=inner.position.y=1.15;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(.7,48),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{time:{value:0},power:{value:0},col:{value:new THREE.Color(theme.accent)}},
    vertexShader:"varying vec2 vU;\nvoid main(){vU=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform float time;uniform float power;uniform vec3 col;varying vec2 vU;\nvoid main(){float r=length(vU);float a=atan(vU.y,vU.x);float s=sin(a*5.0+r*9.0-time*2.5)*0.5+0.5;float edge=smoothstep(1.0,0.55,r);gl_FragColor=vec4(col*(0.4+0.9*s),edge*(0.12+0.5*power*(0.4+0.6*s)));}"}));disc.position.y=1.15;
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1,1.15,.18,28),metal);base.position.y=.09;base.receiveShadow=true;
  const runes=new THREE.Mesh(new THREE.TorusGeometry(.92,.015,6,48),em);runes.rotation.x=Math.PI/2;runes.position.y=.2;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,6,24,1,true),new THREE.MeshBasicMaterial({color:theme.accent,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.y=3.1;
  const light=new THREE.PointLight(theme.accent,0,7,2);light.position.y=1.3;
  g.add(base,runes,outer,inner,disc,beam,light);outer.castShadow=true;
  return {group:g,
    setPower(p){disc.material.uniforms.power.value=p;beam.material.opacity=.14*p;light.intensity=9*p;em.emissiveIntensity=1.2+1.6*p},
    update(dt,now){disc.material.uniforms.time.value=now*.001;inner.rotation.z+=dt;outer.rotation.z=Math.sin(now*.001)*.08;runes.rotation.z-=dt*.4}};
}

/* ============ çevre süsleri ============ */
function addProps(scene,theme,biome,rand){
  const cfg={forest:[["tree",44],["glow",16]],temple:[["pillar",24],["rock",30]],wind:[["float",26],["cone",12]],lava:[["cone",40,"#2a1b1c",.5],["rock",18]],moon:[["cone",32],["glow",20]],factory:[["pillar",28],["gear",14]],ice:[["cone",46,"#a9e6f2",.15],["rock",14]],shadow:[["cone",38,"#1d1b30",.4],["glow",22]],cave:[["cone",46],["mush",26]],sky:[["float",28],["cloud",22]]}[biome]||[["rock",20]];
  const spot=()=>{for(let t=0;t<40;t++){const x=-20+rand()*52,z=-20+rand()*52;if(x>-2.5&&x<14.5&&z>-2.5&&z<14.5)continue;if(Math.hypot(x-6,z-6)>27)continue;return [x,z]}return [-8,-8]};
  const D=new THREE.Object3D(),col=new THREE.Color();
  const inst=(geo,mat,n,place)=>{const m=new THREE.InstancedMesh(geo,mat,n);for(let i=0;i<n;i++){D.position.set(0,0,0);D.rotation.set(0,0,0);D.scale.set(1,1,1);place(i,D);D.updateMatrix();m.setMatrixAt(i,D.matrix);col.setScalar(.8+rand()*.4);m.setColorAt(i,col)}m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
  const std=(c,e=0,ei=.5,extra={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,metalness:.05,flatShading:true,emissive:e?theme.accent:0x000000,emissiveIntensity:e?ei:0,...extra});
  for(const [kind,n,color,ei] of cfg){
    if(kind==="tree"){
      const trunk=new THREE.CylinderGeometry(.12,.18,1,6);trunk.translate(0,.5,0);const leaf=new THREE.ConeGeometry(.8,1.8,7);const ps=Array.from({length:n},()=>({p:spot(),s:.8+rand()*1.4,r:rand()*6}));
      inst(trunk,std("#4a3a2c"),n,(i,d)=>{const q=ps[i];d.position.set(q.p[0],0,q.p[1]);d.scale.set(q.s,q.s*1.4,q.s)});
      inst(leaf,std(theme.wall,1,.07),n,(i,d)=>{const q=ps[i];d.position.set(q.p[0],1.7*q.s,q.p[1]);d.rotation.y=q.r;d.scale.set(q.s,q.s,q.s)});
      inst(leaf,std(theme.tile,1,.07),n,(i,d)=>{const q=ps[i];d.position.set(q.p[0],2.5*q.s,q.p[1]);d.rotation.y=q.r;d.scale.set(q.s*.7,q.s*.8,q.s*.7)});
    }else if(kind==="cone"){const g=new THREE.ConeGeometry(.5,1,6);g.translate(0,.5,0);inst(g,std(color||theme.wall,ei!==undefined,ei),n,(i,d)=>{const [x,z]=spot(),s=.6+rand()*1.4;d.position.set(x,-.1,z);d.rotation.y=rand()*6;d.scale.set(s*.8,s*(1.8+rand()*2),s*.8)})}
    else if(kind==="pillar"){const g=new THREE.CylinderGeometry(.35,.4,1,8);g.translate(0,.5,0);inst(g,std(theme.tile),n,(i,d)=>{const [x,z]=spot();d.position.set(x,-.1,z);d.scale.set(1,2+rand()*3.5,1)})}
    else if(kind==="rock"){inst(new THREE.IcosahedronGeometry(.7,0),std(theme.wall),n,(i,d)=>{const [x,z]=spot(),s=.5+rand()*1.3;d.position.set(x,s*.25,z);d.rotation.set(rand()*3,rand()*3,rand()*3);d.scale.set(s,s*.7,s)})}
    else if(kind==="float"){inst(new THREE.IcosahedronGeometry(.8,0),std(theme.wall),n,(i,d)=>{const [x,z]=spot(),s=.8+rand()*1.8;d.position.set(x,2+rand()*7,z);d.rotation.set(rand()*3,rand()*3,rand()*3);d.scale.set(s,s*.6,s)})}
    else if(kind==="glow"){const g=new THREE.ConeGeometry(.18,1,5);g.translate(0,.5,0);inst(g,std(theme.accent,1,1.7,{color:theme.accent}),n,(i,d)=>{const [x,z]=spot(),s=.6+rand()*1.6;d.position.set(x,-.05,z);d.rotation.set((rand()-.5)*.5,rand()*6,(rand()-.5)*.5);d.scale.set(s,s*(1+rand()*1.5),s)})}
    else if(kind==="gear"){inst(new THREE.TorusGeometry(1,.25,6,10),std(theme.tile),n,(i,d)=>{const [x,z]=spot(),s=.8+rand()*1.6;d.position.set(x,s*.9,z);d.rotation.set(Math.PI/2*(rand()>.5?1:0),rand()*3,0);d.scale.setScalar(s)})}
    else if(kind==="mush"){inst(new THREE.SphereGeometry(.5,10,6,0,Math.PI*2,0,Math.PI/2),std(theme.accent,1,.9,{color:theme.accent}),n,(i,d)=>{const [x,z]=spot(),s=.5+rand()*1.1;d.position.set(x,-.05,z);d.scale.set(s,s,s)})}
    else if(kind==="cloud"){inst(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffffff,emissiveIntensity:.3}),n,(i,d)=>{const [x,z]=spot(),s=1+rand()*2;d.position.set(x,-1+rand()*4,z);d.scale.set(s*3,s*.8,s*2)})}
  }
}

/* ============ ses ============ */
export function createAudio(){
  let ctx=null,master=null,muted=false,amb=null;
  const ensure=()=>{if(ctx)return ctx;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=muted?0:.9;master.connect(ctx.destination)}catch{ctx=null}if(ctx&&ctx.state==="suspended")ctx.resume().catch(()=>{});return ctx};
  const osc=(f,t0,d,{type="sine",v=.06,slide=0}={})=>{const c=ensure();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)};
  const noise=(d,v,f)=>{const c=ensure();if(!c)return;const len=Math.floor(c.sampleRate*d),b=c.createBuffer(1,len,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len);const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type="bandpass";fl.frequency.value=f;g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(master);s.start()};
  return {
    ambient(base){const c=ensure();if(!c||amb)return;const g=c.createGain(),lp=c.createBiquadFilter(),lfo=c.createOscillator(),lg=c.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.05,c.currentTime+3);lp.type="lowpass";lp.frequency.value=380;lfo.frequency.value=.12;lg.gain.value=160;lfo.connect(lg);lg.connect(lp.frequency);
      const os=[base,base*1.005,base*1.5].map((f,i)=>{const o=c.createOscillator();o.type=i===2?"sine":"sawtooth";o.frequency.value=f;o.connect(lp);o.start();return o});lp.connect(g);g.connect(master);lfo.start();amb={os:[...os,lfo]}},
    step(){noise(.06,.05,260+Math.random()*120)},
    jump(){osc(320,0,.16,{v:.04,slide:260})},
    pickup(i=0){[0,4,7,12].forEach((s,k)=>osc(660*2**((s+i)/12),k*.07,.28,{type:"triangle",v:.05}))},
    hit(){osc(140,0,.35,{type:"sawtooth",v:.09,slide:-90});noise(.25,.12,500)},
    ready(){[0,7,12].forEach((s,k)=>osc(440*2**(s/12),k*.09,.4,{v:.05}))},
    win(){[0,4,7,12,16].forEach((s,k)=>osc(523*2**(s/12),k*.1,.5,{type:"triangle",v:.06}))},
    setMuted(m){muted=m;if(master)master.gain.value=m?0:.9},
    dispose(){try{amb?.os.forEach(o=>o.stop())}catch{}amb=null;try{ctx?.close()}catch{}ctx=null}
  };
}
export const BIOME_HZ={forest:55,temple:58.3,wind:62,lava:49,moon:65.4,factory:52,ice:69.3,shadow:46.2,cave:51.9,sky:73.4};

/* ============ dünya ============ */
export function buildWorld({mount,theme,biome,grid,levelData,quality,crystalPositions,hazardSpecs}){
  const n=grid.length,rand=rnd(levelData.seed),hi=quality==="high",mid=quality!=="low";
  const scene=new THREE.Scene();scene.background=new THREE.Color(theme.sky);scene.fog=new THREE.FogExp2(theme.fog,.032);
  const camera=new THREE.PerspectiveCamera(48,1,.1,200);camera.position.set(8,11,15);
  const renderer=new THREE.WebGLRenderer({antialias:!hi&&mid,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,hi?1.75:mid?1.25:1));renderer.shadowMap.enabled=mid;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  mount.innerHTML="";mount.appendChild(renderer.domElement);

  // ışıklar
  scene.add(new THREE.HemisphereLight(0xcfe0ff,theme.floor,1.5));
  const key=new THREE.DirectionalLight(theme.light,3.0);key.position.set(12,18,14);key.target.position.set(6,0,6);scene.add(key,key.target);
  key.castShadow=mid;key.shadow.mapSize.set(hi?2048:1024,hi?2048:1024);const sc=key.shadow.camera;sc.left=-12;sc.right=12;sc.top=12;sc.bottom=-12;sc.near=1;sc.far=50;key.shadow.bias=-.0004;key.shadow.normalBias=.03;
  const rim=new THREE.DirectionalLight(theme.accent,1.1);rim.position.set(-6,6,-8);scene.add(rim);

  // gökyüzü
  const sky=makeSky(theme,rand,hi);scene.add(sky.grp);

  // zemin ve duvarlar
  const tTile=rockTex(theme.tile,levelData.seed,"tile"),tRock=rockTex(theme.wall,levelData.seed+1,"rock"),tGnd=rockTex(theme.floor,levelData.seed+2,"ground");
  const gmap=tGnd.map.clone();gmap.repeat.set(26,26);gmap.needsUpdate=true;const gbump=tGnd.bump.clone();gbump.repeat.set(26,26);gbump.needsUpdate=true;
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({map:gmap,bumpMap:gbump,bumpScale:1.5,roughness:.95,color:0x9aa3a8}));ground.rotation.x=-Math.PI/2;ground.position.set(6,-.2,6);ground.receiveShadow=true;scene.add(ground);
  const tileMat=new THREE.MeshStandardMaterial({map:tTile.map,bumpMap:tTile.bump,bumpScale:1.4,roughness:.68,metalness:.08});
  const wallMat=new THREE.MeshStandardMaterial({map:tRock.map,bumpMap:tRock.bump,bumpScale:2,roughness:.7,metalness:.1});
  const D=new THREE.Object3D(),col=new THREE.Color(),walls=[];
  const tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(.98,.14,.98),tileMat,n*n);
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){const i=z*n+x;D.position.set(x,-.08,z);D.scale.set(1,1,1);D.rotation.set(0,0,0);D.updateMatrix();tiles.setMatrixAt(i,D.matrix);col.setScalar(.88+rand()*.22);tiles.setColorAt(i,col);if(grid[z][x])walls.push([x,z,1.05+(x*3+z*7+levelData.id)%3*.24])}
  tiles.receiveShadow=true;scene.add(tiles);
  const wg=new THREE.BoxGeometry(.94,1,.94);wg.translate(0,.5,0);
  const wm=new THREE.InstancedMesh(wg,wallMat,Math.max(1,walls.length)),cap=new THREE.InstancedMesh(new THREE.BoxGeometry(.98,.07,.98),tileMat,Math.max(1,walls.length)),runeMat=new THREE.MeshStandardMaterial({color:theme.accent,emissive:theme.accent,emissiveIntensity:1.6}),runes=new THREE.InstancedMesh(new THREE.BoxGeometry(.56,.02,.07),runeMat,Math.max(1,walls.length));
  let rc=0;
  walls.forEach(([x,z,h],i)=>{
    D.rotation.set(0,0,0);D.position.set(x,-.02,z);D.scale.set(1,h,1);D.updateMatrix();wm.setMatrixAt(i,D.matrix);col.setScalar(.82+rand()*.3);wm.setColorAt(i,col);
    D.position.set(x,h-.02,z);D.scale.set(1,1,1);D.updateMatrix();cap.setMatrixAt(i,D.matrix);cap.setColorAt(i,col.setScalar(1.15));
    if(rand()<.38){D.position.set(x,h+.025,z);D.rotation.y=rand()>.5?0:Math.PI/2;D.updateMatrix();runes.setMatrixAt(rc++,D.matrix)}
  });
  wm.count=walls.length;cap.count=walls.length;runes.count=rc;wm.castShadow=wm.receiveShadow=cap.castShadow=cap.receiveShadow=true;scene.add(wm,cap,runes);

  if(mid)addProps(scene,theme,biome,rand);

  // ortam parçacıkları
  const NM=hi?170:mid?80:0;let motes=null,mdir=.3,msp=[],mpos=null;
  if(NM){mpos=new Float32Array(NM*3);for(let i=0;i<NM;i++){mpos[i*3]=-6+rand()*24;mpos[i*3+1]=rand()*9;mpos[i*3+2]=-6+rand()*24;msp.push(.1+rand()*.35)}
    const snow=biome==="ice",ember=biome==="lava";mdir=snow?-1.4:ember?1:.3;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(mpos,3));
    motes=new THREE.Points(g,new THREE.PointsMaterial({size:snow?.12:.1,color:snow?0xffffff:ember?0xff8a4a:theme.accent,map:glowTex(),transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));motes.frustumCulled=false;scene.add(motes)}

  // oyuncu, kristaller, tehlikeler, portal
  const hero=makeHero(theme,hi);scene.add(hero.group);
  const crystals=crystalPositions.map(([x,z])=>{const g=makeCrystal(theme,hi);g.position.set(x,.75,z);scene.add(g);return {group:g,x,z,got:false}});
  const hazards=hazardSpecs.map(s=>{const o=makeOrb();o.group.position.set(s.baseX,.48,s.baseZ);scene.add(o.group);return {...s,mesh:o.group,spin:o.spin,decal:o.decal}});
  const portal=makePortal(theme);portal.group.position.set(11,0,11);scene.add(portal.group);

  // efektler
  const sparks=makeSparks(scene),rings=[],ringGeo=new THREE.RingGeometry(.2,.26,32);
  const fx={
    burst(x,y,z,color=theme.accent,count=26){sparks.emit(x,y,z,count,{color,speed:2.6,up:2.4,decay:1.3})},
    dust(x,z){sparks.emit(x,.08,z,4,{color:"#b9b2a4",speed:.6,up:.5,decay:2.4,gravity:.5})},
    ring(x,y,z,color=theme.accent){const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);rings.push({m,t:0})},
    update(dt){sparks.update(dt);for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt*1.6;r.m.scale.setScalar(1+r.t*6);r.m.material.opacity=.9*Math.max(0,1-r.t);if(r.t>=1){scene.remove(r.m);r.m.material.dispose();rings.splice(i,1)}}}
  };

  // son işlem: bloom
  let composer=null;
  if(hi){
    const rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4});
    composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.5,.55,.85));composer.addPass(new OutputPass());
  }
  const audio=createAudio();
  return {
    scene,camera,renderer,hero,crystals,hazards,portal,fx,audio,
    update(dt,now){
      sky.stars.rotation.y+=dt*.004;portal.update(dt,now);fx.update(dt);
      if(motes){for(let i=0;i<NM;i++){let y=mpos[i*3+1]+mdir*msp[i]*dt*(mdir<-1?3:1);if(y>9)y=0;if(y<0)y=9;mpos[i*3+1]=y;mpos[i*3]+=Math.sin(now*.0006+i)*.003}motes.geometry.attributes.position.needsUpdate=true}
    },
    render(){composer?composer.render():renderer.render(scene,camera)},
    resize(w,h){renderer.setSize(w,h);composer?.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix()},
    dispose(){
      audio.dispose();
      scene.traverse(o=>{o.geometry?.dispose?.();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.dispose())});
      gmap.dispose();gbump.dispose();try{composer?.dispose()}catch{}renderer.dispose();try{renderer.forceContextLoss()}catch{}mount.innerHTML="";
    }
  };
}