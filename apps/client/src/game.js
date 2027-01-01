import { lightPerson } from '../../../places/sidi-abdellah/ensia/person-light.js';
import { ensiaAcoustics } from '../../../places/sidi-abdellah/ensia/audio.js';
import { schoolActions } from './ui/ensia-actions.js';
import * as THREE from 'three';
import CAMPUS from '@pole/map/campus.json';
import TOWN from '@pole/map/town.json';
import { DOOR_OF, HOUSES, INSIDES, MEETINGS, NEARS, OUTSIDES, RESTAURANTS, SEATS } from './places.ts';
import { createRestaurants } from './restaurants.ts';
import { drawRestaurant, underRestaurant } from './render/restaurant.ts';
import { createZones } from './render/zones.ts';
import { createRooms } from './render/room.ts';
import { createDoorMarks } from './render/doors.ts';
import { createDaylight, linearLight } from './render/daylight.ts';
import { createSky } from './render/sky.ts';
import { createLampLight, nightOf, slopeAt } from './render/lamps.ts';
import { createShine } from './render/pbr.ts';
import { carBody } from './render/car.ts';
import { groundShade } from './render/ao.ts';
import { createMotionBlur } from './render/blur.ts';
import { GRADE_GLSL } from './render/tone.ts';
import { createWind } from './render/wind.ts';
import { GROUND, createAmbience } from './sound/ambience.ts';
import { campusGround, campusTrees, decodeGrid } from '@pole/map';
import { SETTINGS_WORDS, ARENA_WORDS, ANIMATOR, CLOTH, HAIR, HEIGHTS, NICK_WORDS, SKIN, ITEMS as MENU, SONEX, KIOSK, SNACKS, WOLF_BOTS, HIT_WORDS, OUT_WORDS, SOURCE, GUARDS, DOG_WORDS, RESIDENCES, mayEnter } from '@pole/content';
import { ARENA, arenaSolids, cleared, inArena, ACT, BAT, BITE, BY_BAT, BY_DOG, DOG, createDogs, createGuards, guard, EATING, EAT_EVERY, EAT_TIME, atKiosk, kioskAt, kioskOpen, ACROSS, CURVES, GARDENS, onCurve, BENCHES, BENCH, beforeBench, freeSpot, bikeStands, CIRCLE, TABLES, TABLE, createTables, stoolAt, tableNear, tableSolids, HEALTH, MOVES, POSTURE, STEP, createCircle, newAvatar, packAvatar, parseAvatar, seatAt, createFleet, clamp, crosses, edge, inP, floorOf, LEDGE, pushOut, sampleHeight, inRoom, keepInRoom, onMap, roomAt, roomCentre, throughDoor } from '@pole/shared';
import { netPlay, seatKept } from './net/online.ts';
import { createIndoorMap } from './ui/indoor-map.ts';
import { LOGO, createPhone } from './ui/phone.ts';
import { createPerf } from './ui/perf.ts';
import { createWardrobe } from './ui/avatar.ts';
import { createWolfUi } from './ui/wolf.ts';
import { createRaceUi } from './ui/race.ts';
import { createTableUi } from './ui/tables/table.ts';
import { GAMES as TABLE_GAMES } from './ui/tables/boards.ts';
import { createVoiceUi } from './ui/voice.ts';
import { createFeedback } from './ui/feedback.ts';
import { createJerya, runKey } from './ui/jerya/index.ts';
import { createChat } from './ui/chat.ts';
import { createArena } from './render/arena.ts';
import { createArenaUi } from './ui/arena.ts';
import { createBoutUi } from './ui/bout.ts';
import { enterTakesOffer } from './ui/offer.ts';
import { createSettings } from './ui/settings.ts';
import { createSync } from './net/account.ts';
import { takeBreak } from './ui/respect.ts';
import { createBench } from './ui/bench.ts';
import { createControls } from './ui/controls.ts';
import { createGates } from './ui/gates.ts';
import { createVans } from './render/ambulance.ts';
import { lie, pump, rising, settle, wake } from './render/down.ts';
import { plant } from './render/ik.ts';
import { onGround } from './render/quat.ts';
import { createDogBodies } from './render/dogs.ts';
import { createBikes } from './render/bikes.ts';
import { parkBench } from './render/benches.ts';
import { stoneTable } from './render/tables.ts';
import { createKiosk } from './render/kiosk.ts';
import { startFlight, startKick, stunt, whirl } from './render/stunts.ts';
import stoneUrl from '../../../assets/textures/promenade/color.webp';
import stoneInfo from '../../../assets/textures/promenade/meta.json';
{
const $=i=>document.getElementById(i),rnd={f:Math.random},R=()=>rnd.f(),T=THREE,touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pick=a=>a[R()*a.length|0],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
$('help').textContent=touch?'Left thumb moves, drag to look. On the bike: push up to go, left or right to steer, down to brake. Buttons on the right change with the situation. Play upright or sideways.':'';
{

/* ---------- QUALITY: 0 low, 1 mid, 2 high. LITE = low with everything already lightened, for old phones. Picked from the graphics chip, kept in the browser, forced with ?q=lite|low|mid|high ---------- */
performance.mark('start');const TIERS=['low','mid','high'],QKEY='polelife-q',setTier=i=>{try{localStorage.setItem(QKEY,i<0?'lite':TIERS[i])}catch(e){}};let GPU='?';
const autoTier=()=>{let n='';try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');GPU=n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context').loseContext()}catch(e){}
 const mem=navigator.deviceMemory||6;if(mem<=2||/Adreno \(TM\) [1-5]0\d\b|Mali-(4|T[678]|G31)|PowerVR (SGX|Rogue G)/i.test(n))return -1;if(mem<4||/Adreno \(TM\) ([1-5]\d\d|6[01]\d)\b|Mali-(4|T|G31|G5[127])|PowerVR|SwiftShader|llvmpipe/i.test(n))return 0;return touch?mem>=6?1:0:2};
const QX=(()=>{const T4=['lite',...TIERS],a=autoTier();let i=T4.indexOf(new URLSearchParams(location.search).get('q'));if(i<0)try{i=T4.indexOf(localStorage.getItem(QKEY))}catch(e){}return i<0?a:i-1})(),Q=Math.max(0,QX),LITE=QX<0;
const by3=(a,b,c)=>[a,b,c][Q],SEG0=by3(.55,.8,1);let SEG=SEG0;const seg=(n,min=5)=>Math.max(Math.min(n,min),Math.round(n*SEG));

/* ---------- TUNING: change these to change the game ---------- */
const MIN_PER_SEC=1.4,CLASSES=[540,840],CLASS_LEN=90,MAX_ABS=3,WALK=7,SPRINT=13,ENDLESS_RUN=true,TEST_JUMP=true,/* testing helpers: no stamina, tap the big map to jump there */GUARD_SPEED=8;
const DAYS=['Sun','Mon','Tue','Wed','Thu'];
/* Names, colours and doors. at = a point near the wall that gets the door, in real metres from the ENSIA map pin (east, south) */
const COL={wall:'#d9cfb8',ai:'#ff7a3c',math:'#2f7de1',cyber:'#7a4fd6',nano:'#14a88f',auto:'#e0a010',lib:'#c9603a',aud:'#b5452f',resto:'#f2b01e',dir:'#55637d',dorm:'#d9534a',home:'#c9a27a',sta:'#55637d',small:'#8a93a3',x:'#a9b3bf'};
const DOORS=[
{id:'ai',n:'ENSIA',at:[8,10]},{id:'math',n:'NHSM Math',at:[128,-8]},{id:'cyber',n:'ENSCS Cyber',at:[-196,-72]},{id:'nano',n:'ENSNN Nano',at:[222,-46]},{id:'auto',n:'ENSTSA',at:[-112,-6]},
{id:'lib',n:'Main Library',at:[-139.6,-136.4]},{id:'aud',n:'Auditorium',at:[13,-150]},{id:'dorm',n:'Mahelma 1',at:[218,276]},{id:'resto',n:'Restaurant',at:[196,212]},{id:'dir',n:'Dorm Office',at:[206,262]},
...[[-75,236],[64,222],[-219,252],[-360,264],[352,194]].map((a,i)=>({id:'resto',key:'r'+i,n:'Restaurant',at:a})),
...[[-56,302],[88,292],[-196,314],[-338,328],[380,254]].map((a,i)=>({id:'dorm',key:'d'+i,n:'Mahelma '+[3,2,4,5,6][i],at:a})),
...[[-566,54,5],[-425,41,4],[-285,26,3],[-142,12,2],[146,-16,6]].map(([a,b,n])=>({id:'dir',key:'o'+n,n:'Dorm Office',at:[206+a,262+b]}))];
/* Residences: who lives where. Boys or girls: RESIDENCES. Nobody is sent to 5 and 6 yet */
const RES={1:{key:'dorm',off:'dir',s:['cyber','auto','nano']},3:{key:'d0',off:'o3',s:['math','ai']},2:{key:'d1',off:'o2',s:['nano','auto','cyber']},4:{key:'d2',off:'o4',s:['math','ai']},5:{key:'d3',off:'o5',s:[]},6:{key:'d4',off:'o6',s:[]}};for(const n in RES)RES[n].g=RESIDENCES[n].g;
const SCHOOL={ai:'ENSIA',math:'NHSM',cyber:'ENSCS',nano:'ENSNN',auto:'ENSTSA'},SUBJ={ai:'Artificial intelligence',math:'Mathematics',cyber:'Cybersecurity',nano:'Nanoscience',auto:'Autonomous systems'};
const liveIn=(g,sch)=>+Object.keys(RES).find(n=>RES[n].g==g&&RES[n].s.includes(sch));
const D={},door=id=>D[id],mine=()=>RES[liveIn(S.g,S.sch)],home=()=>D[mine().key],school=()=>D[S.sch];
const DM=CAMPUS.dm,dormAt=(x,z)=>{for(const d of DM)if(x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1&&inP(d.p,x,z))return d};for(const d of DM){const X=d.p.map(a=>a[0]),Z=d.p.map(a=>a[1]);d.x0=Math.min(...X);d.x1=Math.max(...X);d.z0=Math.min(...Z);d.z1=Math.max(...Z)}
/* spots used by missions */
const SPOT={fight:[205,113],lawn:[-28,-150],ballAt:[158,214],gate:[22,-37]};for(const k in SPOT)SPOT[k]={x:SPOT[k][0]/2,z:SPOT[k][1]/2};

/* ---------- STATE ---------- */
const fresh=()=>({g:'m',sch:'ai',hj:0,day:0,t:465,abs:0,rep:0,m:0,done:[0,0],cash:200,it:[99,5,3],w:0,fac:{ai:50,math:50,cyber:50,nano:50,auto:50},ko:0,er:0});
let S=fresh(),mode='title',lock=null,tr=0,seen=0,hp=100,st=100,step=0,ring=0,raceT=0,combo=0,comboT=0,shake=0;
const load=()=>{try{return JSON.parse(localStorage.getItem('polelife1'))}catch(e){return null}};
let net=null,trying=0;const save=()=>{if(net||trying)return;try{localStorage.setItem('polelife1',JSON.stringify(S));sync.changed()}catch(e){}};

/* ---------- SCENE ---------- */
const rd=new T.WebGLRenderer({canvas:$('view'),antialias:Q>0,powerPreference:'high-performance'});let PR=Math.min(devicePixelRatio,by3(1.25,1.5,1.75));rd.setPixelRatio(PR);
rd.debug.checkShaderErrors=false;rd.shadowMap.enabled=true;rd.shadowMap.type=Q?T.PCFSoftShadowMap:T.PCFShadowMap;rd.shadowMap.autoUpdate=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.6,1400);sc.fog=new T.Fog(0x8fd0ff,120,720);
const hemi=new T.HemisphereLight(0xdfe9f5,0xd2c3aa,.84),sun=new T.DirectionalLight(0xffe7bd,.85);sc.add(hemi,sun,sun.target);linearLight(T);const daylight=createDaylight(T,sun,hemi);
sun.castShadow=true;sun.shadow.mapSize.set(by3(1024,1024,2048),by3(1024,1024,2048));Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});sun.shadow.bias=-.0015;
const wind=createWind(calm);
const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c})),geo={};
const box=(w,h,d,c,x,y,z,p=sc,sh=1)=>{const k=[w,h,d].join(),m=new T.Mesh(geo[k]||(geo[k]=new T.BoxGeometry(w,h,d)),typeof c=='string'?mat(c):c);m.position.set(x,y,z);m.castShadow=!!sh;m.receiveShadow=true;p.add(m);return m};
// painted textures are half size on low. raw: keep the exact size
const tex=(w,h,f,raw)=>{const c=document.createElement('canvas'),k=raw||Q?1:.5,g=c.getContext('2d');c.width=w*k;c.height=h*k;g.scale(k,k);f(g,w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
// ---------- LOOK: colour grade, noise, surface grain ----------
T.ShaderChunk.fog_fragment+=`\n{vec3 q=gl_FragColor.rgb;${GRADE_GLSL}gl_FragColor.rgb=q;}\n`;
const fbm=(n,o,f0)=>{const a=new Float32Array(n*n);let amp=1,sum=0;for(let k=0,f=f0;k<o;k++,f*=2,amp*=.55){const g=new Float32Array(f*f).map(()=>R());sum+=amp;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=u|0,j=v|0,s=t=>t*t*(3-2*t),p=s(u-i),q=s(v-j),I=(i+1)%f,J=(j+1)%f;a[y*n+x]+=amp*((g[j*f+i]*(1-p)+g[j*f+I]*p)*(1-q)+(g[J*f+i]*(1-p)+g[J*f+I]*p)*q)}}for(let i=0;i<a.length;i++)a[i]/=sum;return a};
const noiseT=(n,o,f0,k=1)=>{const a=fbm(n,o,f0),t=tex(n,n,g=>{const I=g.createImageData(n,n);a.forEach((v,i)=>{const c=clamp((v-.5)*k+.5,0,1)*255;I.data[i*4]=I.data[i*4+1]=I.data[i*4+2]=c;I.data[i*4+3]=255});g.putImageData(I,0,0)},1);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const grainT=noiseT(256,6,6,2.3);
// grain(material, size, fine strength, broad strength): stops big surfaces looking like flat plastic
const grain=(m,s=.35,a=.3,b=.25)=>{const S={value:new T.Vector3(s,a,b)},D={value:grainT};m.userData.k=[s,a,b].join();m.onBeforeCompile=h=>{h.uniforms.dS=S;h.uniforms.dT=D;h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;');h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform vec3 dS;uniform sampler2D dT;').replace('#include <map_fragment>','#include <map_fragment>\nfloat n1=texture2D(dT,vWP.xz*dS.x+vWP.y*.21).r,n2=texture2D(dT,vWP.xz*dS.x*.11+vWP.y*.02).r;diffuseColor.rgb*=1.+(n1-.5)*dS.y*.62+(n2-.5)*dS.z*.38;')};return m};
// stamped stone, like the promenade: irregular slabs with dark joints
const paveT=(()=>{const n=256,c=6,X=[],Z=[],B=[];for(let i=0;i<c*c;i++){X.push((i%c+.15+R()*.7)/c);Z.push(((i/c|0)+.15+R()*.7)/c);B.push(.8+R()*.2)}
 const t=tex(n,n,g=>{const I=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,cx=u*c|0,cy=v*c|0;let a=9,b=9,k=0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const q=(cy+j+c)%c*c+(cx+i+c)%c;let dx=Math.abs(X[q]-u),dz=Math.abs(Z[q]-v);dx=Math.min(dx,1-dx);dz=Math.min(dz,1-dz);const d=Math.hypot(dx,dz);if(d<a){b=a;a=d;k=q}else if(d<b)b=d}const e=clamp((b-a)*c/.09,0,1),w=(.62+.38*e*e*(3-2*e))*B[k]*255,o=(y*n+x)*4;I.data[o]=I.data[o+1]=I.data[o+2]=w;I.data[o+3]=255}g.putImageData(I,0,0)},1);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})();
// stamped stone from a photo. Until it has arrived, or without it, the drawn stones above
const stone={t:{value:paveT},on:{value:0}};
const paved=(m,s=.3,k=.85)=>{const f=m.onBeforeCompile,S={value:new T.Vector2(s,k)};new T.TextureLoader().load(stoneUrl,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=by3(2,4,8);stone.t.value=t;stone.on.value=1;S.value.x=2/stoneInfo.metres});m.userData.k+='p'+[s,k];m.onBeforeCompile=h=>{f(h);h.uniforms.pT=stone.t;h.uniforms.pN=stone.on;h.uniforms.pS=S;h.fragmentShader=h.fragmentShader.replace('uniform vec3 dS;','uniform vec3 dS;uniform sampler2D pT;uniform vec2 pS;uniform float pN;').replace('diffuseColor.rgb*=1.+(n1','vec3 pv=texture2D(pT,vWP.xz*pS.x).rgb;diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,pv.r*1.18,pS.y),pv,pN);\ndiffuseColor.rgb*=1.+(n1')};return m};
const once=t=>{t.onUpdate=()=>{t.onUpdate=null;t.image.width=t.image.height=1}};
// merge coloured shapes into one geometry, sharing corners between triangles
const scaled=(A,l,lo,k)=>{const a=new A(l.length);for(let i=0;i<a.length;i++){const v=l[i];a[i]=(v<lo?lo:v>1?1:v)*k}return a};
const merge=L=>{const P=[],N=[],C=[],U=[],I=[];for(const{g,c}of L){const n0=P.length/3,p=g.attributes.position,u=g.attributes.uv;for(const v of p.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(let i=0;i<p.count;i++){C.push(c.r,c.g,c.b);U.push(u?u.getX(i):0,u?u.getY(i):0)}if(g.index)for(const v of g.index.array)I.push(v+n0);else for(let i=0;i<p.count;i++)I.push(n0+i)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setAttribute('normal',new T.BufferAttribute(scaled(Int16Array,N,-1,32767),3,true));q.setAttribute('color',new T.BufferAttribute(scaled(Uint8Array,C,0,255),3,true));q.setIndex(I);return q};
const part=(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,rz=0,ry=0)=>{g=g.clone();g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));return{g,c:new T.Color(c)}};
const SG=(a,n,m,...o)=>new T.SphereGeometry(a,seg(n,6),seg(m),...o),TG=(a,b,n,m,...o)=>new T.TorusGeometry(a,b,seg(n,4),seg(m,8),...o),cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,seg(n)),sph=(a,n=14,m=10)=>SG(a,n,m),bx=(a,b,c)=>new T.BoxGeometry(a,b,c),lat=(p,n=16)=>new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),seg(n,8));
// plants and cars are drawn in blocks, and blocks far away or behind you are skipped
const C4=new T.Matrix4,ballOf=(ge,q)=>{const b=new T.Box3,v=new T.Vector3;ge.boundingSphere||ge.computeBoundingSphere();let r=0;for(let i=0;i<q.count;i++){q.getMatrixAt(i,C4);b.expandByPoint(v.copy(ge.boundingSphere.center).applyMatrix4(C4));r=Math.max(r,ge.boundingSphere.radius*C4.getMaxScaleOnAxis())}const s=b.getBoundingSphere(new T.Sphere);return{at:s.center,r:s.radius+r}};
const CH=[];function chunk(ge,m,P,f,{sh=1,far=150,cs=48,dm}={}){far*=by3(.6,.8,1);const K={},o=new T.Object3D();o.rotation.order='YXZ';P.forEach((p,i)=>{const k=Math.floor(p[0]/cs)+','+Math.floor(p[1]/cs);(K[k]||(K[k]=[])).push([p,i])});for(const k in K){const L=K[k],q=new T.InstancedMesh(ge,m,L.length);L.forEach(([p,i],j)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,p,i);o.updateMatrix();q.setMatrixAt(j,o.matrix)});q.receiveShadow=true;q.frustumCulled=false;if(dm)q.customDepthMaterial=dm;sc.add(q);const[a,b]=k.split(',').map(Number);CH.push({q,x:(a+.5)*cs,z:(b+.5)*cs,far,sh,cs,...ballOf(ge,q)})}}
// boxes given as [x,y,z,width,height,depth,turn,tilt]
const inst=(A,c,o)=>chunk(new T.BoxGeometry(1,1,1),mat(c),A.map(a=>[a[0],a[2],a]),(m,[,,a])=>{m.position.set(a[0],a[1],a[2]);m.scale.set(a[3],a[4],a[5]);m.rotation.set(a[7],a[6],0)},o);
const fwd=new T.Vector3,eye=new T.Frustum,ball0=new T.Sphere;function cull(){cam.updateMatrixWorld();cam.getWorldDirection(fwd);eye.setFromProjectionMatrix(C4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const p=cam.position,t=mode=='title';for(const c of CH){const x=c.x-p.x,z=c.z-p.z,d=Math.hypot(x,z)-c.cs*.7;c.q.visible=d<c.far*(t?by3(1.3,1.8,2.6):1)&&(d<4||eye.intersectsSphere(ball0.set(c.at,c.r)));c.q.castShadow=!!c.sh&&!t&&d<by3(16,26,34)}}
const flat=(w,d,c,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;sc.add(m);return m};
const solid=[],cells={},cellOf=(x,z)=>cells[Math.floor(x/12)+','+Math.floor(z/12)]||[];
const addSolid=o=>{solid.push(o);for(let i=Math.floor((o.x0-2)/12);i<=Math.floor((o.x1+2)/12);i++)for(let j=Math.floor((o.z0-2)/12);j<=Math.floor((o.z1+2)/12);j++)(cells[i+','+j]||(cells[i+','+j]=[])).push(o)};
const lowBox=(x,z,w,d)=>addSolid({low:1,x,z,w,d,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
const build=(m,P,U,shadow)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();const q=new T.Mesh(g,m);q.castShadow=!!shadow;q.receiveShadow=true;sc.add(q);return q};
const two=c=>grain(new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),.3,.22,.3);
// ---------- GROUND: real heights, with everything flat painted on it ----------
const HG=campusGround(CAMPUS),OG=decodeGrid(TOWN.h),samp=sampleHeight;
const HX=HG.x+(HG.nx-1)*HG.c,HZ=HG.z+(HG.nz-1)*HG.c,H=(x,z)=>inRoom(z)?0:x>HG.x&&x<HX&&z>HG.z&&z<HZ?samp(HG,x,z):samp(OG,x,z);
// what is under the feet: one byte for each square unit
const GD={w:HX-HG.x|0,h:HZ-HG.z|0};GD.v=new Uint8Array(GD.w*GD.h);
const groundAt=(x,z)=>{if(inRoom(z))return GROUND.floor;if(inArena({x,z}))return GROUND.road;const i=x-HG.x|0,j=z-HG.z|0;return i<0||j<0||i>=GD.w||j>=GD.h?GROUND.soft:GD.v[j*GD.w+i]};
// real metres east/south of the ENSIA pin -> game units
const M2=p=>p.map(a=>[a[0]/2,a[1]/2]),PT=CAMPUS.pt,EL=(x,z)=>Math.hypot((x+14)/80.5,(z+72.5)/55.5);
const shape=(g,p)=>{g.beginPath();p.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]));g.closePath()},curve=(g,p)=>{g.beginPath();const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let q=m(p[n-1],p[0]);g.moveTo(...q);p.forEach((a,i)=>{q=m(a,p[(i+1)%n]);g.quadraticCurveTo(a[0],a[1],q[0],q[1])});g.closePath()};
let isGreen=()=>false,shadeGround=()=>{};
{const W=HX-HG.x,L=HZ-HG.z,K=Math.min(by3(2.7,3.8,5.4),rd.capabilities.maxTextureSize/W),cv=document.createElement('canvas');cv.width=W*K|0;cv.height=L*K|0;const g=cv.getContext('2d');
 // base: Sentinel-2 vegetation index, bare earth -> grass
 {const n=CAMPUS.nv,b=atob(n.d),c=document.createElement('canvas');c.width=n.w;c.height=n.h;const q=c.getContext('2d'),I=q.createImageData(n.w,n.h);for(let i=0;i<b.length;i++){const v=clamp((b.charCodeAt(i)/255-.22)*2.1,0,1),e=[158,122,84],f=[88,116,56];for(let k=0;k<3;k++)I.data[i*4+k]=e[k]+(f[k]-e[k])*v;I.data[i*4+3]=255}q.putImageData(I,0,0);g.fillStyle='#a88a5e';g.fillRect(0,0,cv.width,cv.height);g.imageSmoothingQuality='high';g.scale(K,K);g.translate(-HG.x,-HG.z);g.drawImage(c,-230,-210,n.w*2.5,n.h*2.5)}
 for(let i=0;i<16000;i++){g.fillStyle=['#ffffff14','#2f3d1c1c','#6b4a2a18'][i%3];g.fillRect(HG.x+R()*W,HG.z+R()*L,.3+R(),.3+R())}
 // green terraces between the promenade and the ring road
 g.lineWidth=14;g.strokeStyle='#5d8040';g.beginPath();g.ellipse(-14,-72.5,80.5*1.2,55.5*1.2,0,-.75,3.6);g.stroke();
 for(let j=0;j<HG.nz-1;j++)for(let i=0;i<HG.nx-1;i++){const n=j*HG.nx+i,v=HG.v,a=v[n],b=v[n+1],c=v[n+HG.nx],d=v[n+HG.nx+1],st=(Math.max(a,b,c,d)-Math.min(a,b,c,d))/100/HG.c;if(st>.8){g.fillStyle='#d9d0bd';g.fillRect(HG.x+i*HG.c-.1,HG.z+j*HG.c-.1,HG.c+.2,HG.c+.2)}}
 // paved parking strips seen on the image
 g.fillStyle='#b9b0a1';g.strokeStyle='#dba08c';g.lineWidth=1.4;for(const p of[[[170,-300],[186,-314],[238,-236],[242,-200],[222,-203],[214,-240]],[[-247,-323],[-83,-373],[-80,-350],[-238,-298]],[[-33,-379],[127,-350],[123,-325],[-33,-355]],[[-7,121],[110,113],[113,137],[-7,143]],[[130,110],[245,99],[247,122],[130,129]],[[327,60],[447,50],[450,104],[337,114]],[[-352,-15],[-300,28],[-232,82],[-112,112],[-112,133],[-240,106],[-322,55],[-359,5]]]){shape(g,M2(p));g.stroke();g.fill()}
 // buildings stand on a concrete apron; residence courtyards are yellow
 for(const b of CAMPUS.b){shape(g,b.p);g.fillStyle=g.strokeStyle=b.k=='dorm'?'#dcb468':'#d6cdbb';g.lineWidth=b.k=='dorm'?3:4;g.lineJoin='round';g.stroke();g.fill()}
 for(let i=0;i<6;i++){const dx=[-566,-425,-285,-142,0,146][i],dz=[54,41,26,12,0,-16][i];for(const p of[[[147,240],[169,238],[172,262],[150,265]],[[250,232],[274,228],[277,253],[254,257]]]){const q=M2(p.map(a=>[a[0]+dx,a[1]+dz]));shape(g,q);g.fillStyle='#aaa59b';g.fill();g.strokeStyle='#ffffffb0';g.lineWidth=.12;for(let t=.08;t<1;t+=.115)for(const[a,b,c]of[[0,1,3],[3,2,0]]){const x=q[a][0]+(q[b][0]-q[a][0])*t,z=q[a][1]+(q[b][1]-q[a][1])*t;g.beginPath();g.moveTo(x,z);g.lineTo(x+(q[c][0]-q[a][0])*.36,z+(q[c][1]-q[a][1])*.36);g.stroke()}}}
 for(const p of CAMPUS.p){shape(g,p);g.fillStyle='#8f9197';g.fill()}
 // tower forecourts
 g.fillStyle='#e6bd79';for(const p of[[[104,-272],[110,-284],[143,-241],[140,-239]],[[170,-199],[180,-203],[195,-182],[175,-179]]]){shape(g,M2(p));g.fill()}
 g.lineCap=g.lineJoin='round';for(const q of CAMPUS.r){g.lineWidth=q.t==1?(q.p.length>9?8:q.w+1):q.w+4;g.strokeStyle=q.t==1&&q.p.length>9?'#c9a070':'#b8968a';g.beginPath();q.p.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]));g.stroke()}
 const t=new T.CanvasTexture(cv);t.anisotropy=8;once(t);
 const mesh=(G,m,uv,skip,dy)=>{const P=[],U=[],I=[];for(let j=0;j<G.nz;j++)for(let i=0;i<G.nx;i++){P.push(G.x+i*G.c,G.v[j*G.nx+i]/100+dy,G.z+j*G.c);if(uv)U.push(i/(G.nx-1),1-j/(G.nz-1))}for(let j=0;j<G.nz-1;j++)for(let i=0;i<G.nx-1;i++){if(skip&&skip(G.x+i*G.c,G.z+j*G.c))continue;const n=j*G.nx+i;I.push(n,n+G.nx,n+1,n+1,n+G.nx,n+G.nx+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));if(uv)q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();const k=new T.Mesh(q,m);k.receiveShadow=true;sc.add(k)};
 {const D=g.getImageData(0,0,cv.width,cv.height).data;isGreen=(x,z)=>{const i=((z-HG.z)*K|0)*cv.width+((x-HG.x)*K|0),a=D[i*4],b=D[i*4+1],c=D[i*4+2];return b>a*1.04&&b>c*1.3}}
 // less light from the sky at the feet of walls and in the yards: rays are cast once, when the buildings stand, and the ground is painted with what they find
 shadeGround=B=>{const c=2,s=groundShade(B,H,HG.x,HG.z,W,L,c),a=document.createElement('canvas');a.width=s.nx;a.height=s.nz;a.getContext('2d').putImageData(new ImageData(s.rgba,s.nx,s.nz),0,0);g.globalCompositeOperation='multiply';g.drawImage(a,HG.x,HG.z,s.nx*c,s.nz*c);g.globalCompositeOperation='source-over'};
 // outside the campus: the Sentinel-2 image itself, with real roads drawn on top
 const ON=by3(1024,1024,2048),oc=document.createElement('canvas');oc.width=oc.height=ON;const og=oc.getContext('2d'),ot=new T.CanvasTexture(oc);ot.anisotropy=8;og.fillStyle='#9c8a62';og.fillRect(0,0,ON,ON);{const im=new Image();im.onload=()=>{og.setTransform(1,0,0,1,0,0);og.imageSmoothingQuality='high';og.drawImage(im,0,0,ON,ON);const k=ON/1260;og.setTransform(k,0,0,k,620*k,620*k);og.lineCap=og.lineJoin='round';for(const[c,e]of[['#cfc6b4',1.4],['#6b6e74',0]])for(const q of TOWN.r){og.lineWidth=q[0]+e;og.strokeStyle=c;og.beginPath();for(let i=1;i<q.length;i+=2)og[i>1?'lineTo':'moveTo'](q[i],q[i+1]);og.stroke()}for(const b of TOWN.b){og.beginPath();for(let i=1;i<b.length;i+=2)og[i>1?'lineTo':'moveTo'](b[i],b[i+1]);og.closePath();og.strokeStyle='#b8ab94';og.lineWidth=3;og.stroke()}once(ot);ot.needsUpdate=true};im.src=TOWN.img}
 mesh(HG,grain(new T.MeshLambertMaterial({map:t}),.42,.5,.35),1,0,0);mesh(OG,grain(new T.MeshLambertMaterial({map:ot}),.2,.45,.2),1,(x,z)=>x>HG.x&&x+OG.c<HX&&z>HG.z&&z+OG.c<HZ,-.6)}
// ---------- ROADS: real surfaces laid on the ground, layer by layer ----------
{const inG=(x,z)=>x>HG.x&&x<HX&&z>HG.z&&z<HZ,lay=(list,c,y,fin=m=>m)=>{const P=[];const pt=(x,z)=>P.push(x,H(x,z)+(inG(x,z)?y:y-.5),z);
  for(const[p,w]of list)p.forEach((b,i)=>{const h=w/2;if(w>1)for(let k=0;k<10;k++){const a=k*.62832,c=a+.62832;pt(b[0],b[1]);pt(b[0]+Math.sin(a)*h,b[1]+Math.cos(a)*h);pt(b[0]+Math.sin(c)*h,b[1]+Math.cos(c)*h)}if(!i)return;const a=p[i-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)return;const nx=-(b[1]-a[1])/L*h,nz=(b[0]-a[0])/L*h,n=Math.ceil(L/2);for(let k=0;k<n;k++)for(const[e,f]of w>5?[[-1,-.56],[-.56,0],[0,.56],[.56,1]]:w>1?[[-1,0],[0,1]]:[[-1,1]]){const q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[x,z]=q(k/n),[X,Z]=q((k+1)/n);pt(x+nx*e,z+nz*e);pt(X+nx*f,Z+nz*f);pt(X+nx*e,Z+nz*e);pt(x+nx*e,z+nz*e);pt(x+nx*f,z+nz*f);pt(X+nx*f,Z+nz*f)}});
  const m=fin(grain(new T.MeshLambertMaterial({color:c,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-y*12,polygonOffsetUnits:-y*40}),.9,.3,.35));if(P.length)build(m,P)};
 const V=CAMPUS.r.filter(q=>q.t==0&&q.w!=3.6),A=CAMPUS.r.filter(q=>q.w==3.6),F=CAMPUS.r.filter(q=>q.t==1),HW=CAMPUS.r.filter(q=>q.t==2),prom=q=>q.p.length>9&&q.p.every(a=>EL(a[0],a[1])>1.1&&EL(a[0],a[1])<1.75)&&q.p.some(a=>a[1]<0);
 lay(V.map(q=>[q.p,q.w+3.8]),'#bd8878',.03); // pink sidewalks
 lay(F.filter(q=>!prom(q)).map(q=>[q.p,q.w]),'#c99583',.09);
 lay(V.map(q=>[q.p,q.w+.6]),'#ece8df',.08); // kerb, painted red and white
 {const E=[];for(const q of V){let k=0;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,o=q.w/2+.15;for(;k<L;k+=2.4){const e=Math.min(L,k+1.2);for(const s of[-1,1])E.push([[[a[0]+ux*k-uz*o*s,a[1]+uz*k+ux*o*s],[a[0]+ux*e-uz*o*s,a[1]+uz*e+ux*o*s]],.3])}k-=L}}lay(E,'#b3262b',.11)}
 lay(HW.map(q=>[q.p,q.w+.6]),'#d9d3c6',.1);lay(A.map(q=>[q.p,q.w]),'#8f9197',.1);
 lay(V.map(q=>[q.p,q.w]),'#5b5e64',.16);lay(HW.map(q=>[q.p,q.w]),'#585d67',.15);
 lay(F.filter(prom).map(q=>[q.p,7.4]),'#f3efe6',.13);lay(F.filter(prom).map(q=>[q.p,6.8]),'#cfa675',.24,m=>paved(m)); // stamped stone promenade
 const D=[],B=[];for(const q of[...V,...HW]){let acc=1;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(acc+1.6<L){D.push([[[a[0]+(b[0]-a[0])*acc/L,a[1]+(b[1]-a[1])*acc/L],[a[0]+(b[0]-a[0])*(acc+1.6)/L,a[1]+(b[1]-a[1])*(acc+1.6)/L]],.16]);acc+=4}acc=Math.max(0,acc-L)}}
 for(const q of A)for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;if(l>6)for(let k=1;k<l;k+=2.6)for(const e of[-1,1]){const x=a[0]+ux*k,z=a[1]+uz*k;B.push([[[x-uz*e*1.9,z+ux*e*1.9],[x-uz*e*5.2,z+ux*e*5.2]],.14])}}
 lay(D,'#ffffff',.2);lay(B,'#f2f2f2',.13);
 // zebra crossings where the big stairs meet the ring road
 const Z=[];for(const[x,z]of[[9,-39],[-97,-47],[104,-79],[-176,-85],[139,-150]]){const X=x/2,Y=z/2,a=Math.atan2(X+14,Y+72.5),c=Math.cos(a),q=Math.sin(a);for(let k=-2;k<=2;k++)Z.push([[[X+c*k*1.1-q*1.7,Y-q*k*1.1-c*1.7],[X+c*k*1.1+q*1.7,Y-q*k*1.1+c*1.7]],.55])}lay(Z,'#ffffff',.22)}
// ---------- ESPLANADE between the Library and the Auditorium ----------
{const BE=GARDENS; // the eight oval gardens: x, z, turn
 const EX=80.5*.945,EZ=55.5*.945,K=by3(6,8,11),cv=document.createElement('canvas');cv.width=EX*2*K;cv.height=EZ*2*K;const g=cv.getContext('2d');g.scale(K/2,K/2);g.translate(28+EX*2,145+EZ*2); // from here: real metres
 const el=(x,z,a,b,r=0)=>{g.beginPath();g.ellipse(x,z,a,b,r,0,7)};
 el(-28,-145,EX*2,EZ*2);g.save();g.clip();g.fillStyle='#cbbfad';g.fillRect(-220,-270,400,260);g.strokeStyle='#b5a996';g.lineWidth=.35;for(let i=-220;i<180;i+=5){g.beginPath();g.moveTo(i,-270);g.lineTo(i,-10);g.stroke()}for(let i=-270;i<0;i+=5){g.beginPath();g.moveTo(-220,i);g.lineTo(180,i);g.stroke()}
 for(let i=0;i<5000;i++){g.fillStyle=i%2?'#ffffff16':'#8a7a6014';g.fillRect(-220+R()*400,-270+R()*260,1+R()*3,1+R()*3)}
 // yellow gardens
 g.lineWidth=3;g.strokeStyle='#f7f0e0';for(const p of[[[-118,-99],[-75,-104],[-55,-98],[-25,-88],[0,-93],[22,-97],[44,-88],[47,-70],[42,-54],[0,-43],[-40,-41],[-85,-46],[-125,-58],[-133,-75],[-130,-90]],[[-122,-171],[-70,-172],[-55,-182],[-35,-197],[0,-199],[33,-212],[32,-230],[25,-243],[-20,-245],[-60,-242],[-100,-230],[-135,-210],[-141,-195],[-135,-180]]]){curve(g,p);g.fillStyle='#c79d6b';g.fill();g.stroke()}
 for(const[x,z,a]of BE){g.save();g.translate(x,z);g.rotate(a);el(0,0,20,11.5);g.fillStyle='#b9aea0';g.fill();g.strokeStyle='#d8b98a';g.lineWidth=.5;g.beginPath();g.ellipse(0,5,18,13,0,3.5,5.9);g.stroke();g.beginPath();g.ellipse(0,-5,18,13,0,.35,2.75);g.stroke();g.strokeStyle='#5b7d3f';g.lineWidth=1.6;g.beginPath();g.ellipse(0,3,13,8,0,3.6,5.6);g.stroke();el(-4,0,4.6,3.4);g.fillStyle='#61803a';g.fill();g.restore()}
 // lawns
 const bed=(p,c='#5f7f3c')=>{shape(g,p);g.fillStyle=c;g.fill();g.strokeStyle='#f3ecdc';g.lineWidth=1.2;g.stroke()};
 for(const p of[[[36,-240],[67,-228],[62,-216],[42,-222]],[[72,-228],[102,-204],[97,-196],[66,-217]],[[103,-200],[124,-176],[113,-172],[98,-190]],[[118,-142],[127,-142],[122,-128],[110,-112],[105,-118],[115,-130]],[[52,-81],[72,-88],[78,-80],[55,-62]],[[-160,-180],[-146,-196],[-143,-175]],[[-150,-88],[-143,-95],[-134,-90],[-137,-74]],[[-65,-166],[-55,-175],[-48,-168]],[[-51,-175],[-37,-187],[-33,-180],[-45,-168]],[[-32,-190],[-17,-189],[-18,-180],[-30,-180]],[[-14,-188],[2,-186],[-13,-179]],[[-62,-114],[-53,-118],[-45,-113],[-50,-107]],[[-42,-114],[-29,-108],[-31,-99],[-45,-107]],[[-25,-108],[-12,-108],[-9,-99],[-26,-97]],[[-8,-111],[6,-108],[-5,-102]]])bed(p);bed([[79,-82],[105,-115],[110,-110],[84,-81]],'#9b7650');
 for(const z of[-170,-118]){el(-27+(z+170)*.09,z,8.5,5.2);g.fillStyle='#5f7f3c';g.fill();g.strokeStyle='#f3ecdc';g.stroke()}
 // red walkway with four white circles
 shape(g,[[-98,-148],[-80,-151],[12,-161],[12,-133],[-82,-126],[-97,-130]]);g.fillStyle='#b9584a';g.fill();g.save();g.clip();g.strokeStyle='#cf7a69';g.lineWidth=.4;for(let i=-100;i<14;i+=3){g.beginPath();g.moveTo(i,-165);g.lineTo(i,-120);g.stroke()}for(let i=-165;i<-120;i+=3){g.beginPath();g.moveTo(-100,i);g.lineTo(14,i);g.stroke()}g.restore();
 for(const[x,z]of[[-57,-141],[-41,-143],[-25,-144],[-9,-145.5]]){el(x,z,5.2,5.2);g.fillStyle='#efe5d2';g.fill();el(x,z,3,3);g.strokeStyle='#c9b99c';g.lineWidth=.5;g.stroke()}
 el(55,-149,47,45);g.fillStyle='#c3c9cc';g.fill();g.restore();
 // openings for the stairs
 g.globalCompositeOperation='destination-out';for(const i of CAMPUS.es){const f=CAMPUS.s[i];g.lineWidth=(f[6]+.7)*2;g.lineCap='butt';g.beginPath();const l=Math.hypot(f[3]-f[0],f[4]-f[1]),ux=(f[3]-f[0])/l,uz=(f[4]-f[1])/l;g.moveTo((f[0]-ux*8)*2,(f[1]-uz*8)*2);g.lineTo(f[3]*2,f[4]*2);g.stroke()}
 const t=new T.CanvasTexture(cv);t.anisotropy=8;once(t);const m=new T.Mesh(new T.PlaneGeometry(EX*2,EZ*2),grain(new T.MeshLambertMaterial({map:t,alphaTest:.5}),.7,.24,.22));m.rotation.x=-Math.PI/2;m.position.set(-14,PT+.06,-72.5);m.receiveShadow=true;sc.add(m);
 // each oval garden has two curved benches, one blue-grey and one ochre. The seat is as high as the knees of a sitting person
 for(const[c0,cu]of[['#8490a0',CURVES[0]],['#cba069',CURVES[1]]]){const P=[],n=by3(8,12,14);for(const q of BE){const at=(k,w)=>onCurve(q,cu,cu.from+(cu.to-cu.from)*k/n,w),{front,back,out}=ACROSS;
  for(const[w0,w1,h]of[[front,back,.57],[back,out,.95]]){const y0=PT-.1,y1=PT+h,Qd=(A,B,ya,C,D,yb)=>P.push(A[0],ya,A[1],B[0],ya,B[1],C[0],yb,C[1],A[0],ya,A[1],C[0],yb,C[1],D[0],yb,D[1]);for(let k=0;k<n;k++){const A=at(k,w0),B=at(k+1,w0),C=at(k+1,w1),D=at(k,w1);Qd(A,B,y1,C,D,y1);Qd(A,B,y0,B,A,y1);Qd(D,C,y0,C,D,y1)}for(const k of[0,n]){const A=at(k,w0),D=at(k,w1);Qd(A,D,y0,D,A,y1)}}
  for(let k=0;k<n;k+=2){const p=[at(k,front),at(k+2,front),at(k+2,out),at(k,out)],xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);addSolid({p,thin:1,h:.9,y:PT,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})}}build(two(c0),P,0,1)}
 // stone retaining wall with a low parapet
 const P=[],C=[];const gap=(x,z)=>CAMPUS.es.some(i=>{const f=CAMPUS.s[i],l=Math.hypot(f[3]-f[0],f[4]-f[1]),ux=(f[3]-f[0])/l,uz=(f[4]-f[1])/l,a=(x-f[0])*ux+(z-f[1])*uz,b=Math.abs((x-f[0])*uz-(z-f[1])*ux);return b<f[6]/2+.5&&a>-7&&a<l+2})||CAMPUS.r.some(q=>q.t==0&&q.p.some((a,j)=>j&&edge([q.p[j-1],a],x,z).d<q.w/2+.6));
 for(let i=0;i<240;i++){const q=k=>{const a=k/240*6.28319;return[-14+Math.sin(a)*EX,-72.5+Math.cos(a)*EZ]},[x,z]=q(i),[X,Z]=q(i+1);if(gap(x,z)||gap(X,Z))continue;const y0=Math.min(H(-14+(x+14)*1.03,-72.5+(z+72.5)*1.03),PT)-1.5,y1=PT+.75,nx=(x+14)*.006,nz=(z+72.5)*.006;
  P.push(x,y0,z,X,y0,Z,X,y1,Z,x,y0,z,X,y1,Z,x,y1,z);C.push(x+nx,y1,z+nz,X+nx,y1,Z+nz,X-nx,y1,Z-nz,x+nx,y1,z+nz,X-nx,y1,Z-nz,x-nx,y1,z-nz,x-nx,PT,z-nz,X-nx,PT,Z-nz,X-nx,y1,Z-nz,x-nx,PT,z-nz,X-nx,y1,Z-nz,x-nx,y1,z-nz);
  const p=[[x+nx,z+nz],[X+nx,Z+nz],[X-nx,Z-nz],[x-nx,z-nz]],xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);addSolid({p,thin:1,h:.7,y:PT,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})}
 build(two('#cbbfa8'),P,0,1);build(two('#f1eadb'),C,0,0)}
// ---------- STAIRS ----------
{const st=[],ch=[],ra=[];for(const[x0,z0,y0,x1,z1,y1,w]of CAMPUS.s){const L=Math.hypot(x1-x0,z1-z0),dy=y1-y0,n=Math.max(2,Math.round(Math.abs(dy)/.27)),ry=Math.atan2(x1-x0,z1-z0),nx=(z1-z0)/L,nz=-(x1-x0)/L;
 for(let i=0;i<n;i++){const t=(i+.5)/n,y=y0+dy*(dy>0?i+1:i)/n+.03;st.push([x0+(x1-x0)*t,y-.6,z0+(z1-z0)*t,w,1.2,L/n+.02,ry,0])}
 const len=Math.hypot(L,dy),pt=-Math.atan2(dy,L);for(const e of[-1,1]){const cx=(x0+x1)/2+nx*e*(w/2+.2),cz=(z0+z1)/2+nz*e*(w/2+.2),cy=(y0+y1)/2;ch.push([cx,cy,cz,.4,1.1,len+.5,ry,pt]);ra.push([cx,cy+1.35,cz,.1,.1,len,ry,pt]);for(const t of[.03,.5,.97])ra.push([x0+(x1-x0)*t+nx*e*(w/2+.2),y0+dy*t+.9,z0+(z1-z0)*t+nz*e*(w/2+.2),.1,1,.1,ry,0])}}
 inst(st,'#ece4d2',{far:300});inst(ch,'#d3c8b3',{far:300});inst(ra,'#e4e7e4',{far:160,sh:0})}
// ---------- CLOTURE: low concrete base, white posts and metal grillage ----------
{const P=[],Q=[],U=[],posts=[],rail=[];for(const[k,ax,az,bx,bz]of CAMPUS.f){const L=Math.hypot(bx-ax,bz-az)||1,nx=-(bz-az)/L*.14,nz=(bx-ax)/L*.14,ya=H(ax,az),yb=H(bx,bz),low=k==2,b=low?1.6:k?1.1:.6,h=low?1.6:k?4.1:3.4; // people are drawn large: next to them 4.1 is a 2.5 m wall and 1.6 a 1 m wall
 const quad=(O,e,f,lo,hi)=>O.push(ax+e*nx,ya+lo,az+e*nz,bx+e*nx,yb+lo,bz+e*nz,bx+f*nx,yb+hi,bz+f*nz,ax+e*nx,ya+lo,az+e*nz,bx+f*nx,yb+hi,bz+f*nz,ax+f*nx,ya+hi,az+f*nz);
 quad(P,-1,-1,-1.5,b);quad(P,1,1,-1.5,b);quad(P,-1,1,b,b);if(!low){quad(Q,0,0,b,h);const u=L/.9,v=(h-b)/.9;U.push(0,0,u,0,u,v,0,0,u,v,0,v);
 for(const t of[0,.5]){const x=ax+(bx-ax)*t,z=az+(bz-az)*t;posts.push([x,H(x,z)+h/2+.05,z,.13,h+.1,.13,0,0])}const ry=Math.atan2(bx-ax,bz-az),pt=-Math.atan2(yb-ya,L);for(const y of[b+.12,h-.05])rail.push([(ax+bx)/2,(ya+yb)/2+y,(az+bz)/2,.07,.07,Math.hypot(L,yb-ya),ry,pt])}
 const p=[[ax+nx,az+nz],[bx+nx,bz+nz],[bx-nx,bz-nz],[ax-nx,az-nz]],X=p.map(a=>a[0]),Z=p.map(a=>a[1]);addSolid({p,thin:1,h,hop:low?h:0,climb:k!=1,seg:[ax,az,bx,bz],y:(ya+yb)/2,x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z)})}
 build(two('#ded5c4'),P,0,1);
 const mt=tex(128,128,g=>{g.clearRect(0,0,128,128);g.strokeStyle='#e9ecea';g.lineWidth=5;for(let i=0;i<128;i+=32){g.beginPath();g.moveTo(i+16,0);g.lineTo(i+16,128);g.stroke()}g.lineWidth=3.4;for(let i=0;i<128;i+=43){g.beginPath();g.moveTo(0,i+20);g.lineTo(128,i+20);g.stroke()}});mt.wrapS=mt.wrapT=T.RepeatWrapping;const f=build(new T.MeshLambertMaterial({map:mt,transparent:true,side:T.DoubleSide,depthWrite:false}),Q,U);f.receiveShadow=false;
 inst(posts,'#f3f3ee',{far:170,sh:0});inst(rail,'#e4e7e4',{far:170,sh:0})}
const TRIM={dorm:'#d8a94c',home:'#c9a27a',lib:'#5a8489',aud:'#8fa3ab'},trim=k=>TRIM[k]||'#c9c6bc',ROOF={lib:'#3f6f74',aud:'#aeb9bf',small:'#a09c8f',home:'#b98d6c',sta:'#8b95a0'};
// facades: four painted bays per texture, plus a second texture with the lit windows for the night
const BASE={dorm:'#ebe5d9',home:'#cdb693',resto:'#ddd5c6',town:'#e6ddcc'},RIBBON=['ai','math','cyber','nano','auto','x'];
function facade(k,c){const E=document.createElement('canvas');E.width=E.height=Q?512:256;const e=E.getContext('2d');if(!Q)e.scale(.5,.5);e.fillStyle='#000';e.fillRect(0,0,512,512);const map=tex(512,512,g=>{const b=BASE[k]||'#ddd8ca';g.fillStyle=b;g.fillRect(0,0,512,512);for(let i=0;i<5000;i++){g.fillStyle=i%2?'#ffffff16':'#5a4a3014';g.fillRect(R()*512,R()*512,2+R()*3,2+R()*3)}
 if(RIBBON.includes(k)){for(const Y of[0,256]){let q=g.createLinearGradient(0,Y,0,Y+34);q.addColorStop(0,'#3a302640');q.addColorStop(1,'#3a302600');g.fillStyle=q;g.fillRect(0,Y,512,34);g.fillStyle='#4a403450';g.fillRect(0,Y+62,512,8);q=g.createLinearGradient(0,Y+70,0,Y+186);q.addColorStop(0,'#38628f');q.addColorStop(.4,'#8fb6dc');q.addColorStop(.7,'#587da3');q.addColorStop(1,'#2b435c');g.fillStyle=q;g.fillRect(0,Y+70,512,116);g.fillStyle='#ffffff2c';for(let i=0;i<9;i++){g.beginPath();g.ellipse(R()*512,Y+84+R()*70,20+R()*40,6+R()*9,0,0,7);g.fill()}for(let i=0;i<8;i++){if(R()<.3){g.fillStyle='#e6e0d0b0';g.fillRect(i*64,Y+70,64,30+R()*60)}g.fillStyle='#1d2938';g.fillRect(i*64-2,Y+70,4,116);if(R()<.4){e.fillStyle='#ffe3b4';e.fillRect(i*64+3,Y+71,58,114)}}g.fillStyle='#1d2938';g.fillRect(0,Y+146,512,3);g.fillStyle='#f0ece2';g.fillRect(0,Y+186,512,7);g.fillStyle='#4a403430';g.fillRect(0,Y+193,512,6)}return}
 if(k=='dorm'){for(let n=0;n<4;n++){const X=(n%2)*256,Y=(n>>1)*256,O='#cf9428';g.fillStyle='#5a4a3024';g.fillRect(X+66,Y,130,256);g.fillStyle=O;g.fillRect(X+100,Y,56,256);g.fillRect(X+50,Y+150,156,46);g.fillStyle='#00000018';g.fillRect(X+100,Y,5,256);for(const x of[54,160]){g.fillStyle='#3b342b';g.fillRect(X+x-3,Y+57,48,96);g.fillStyle='#f3efe6';g.fillRect(X+x,Y+60,42,90);let q=g.createLinearGradient(0,Y+60,30,Y+150);q.addColorStop(0,'#7d9cb2');q.addColorStop(1,'#1c2833');g.fillStyle=q;g.fillRect(X+x+4,Y+64,34,82);g.fillStyle='#f3efe6';g.fillRect(X+x+19,Y+64,4,82);if(R()<.5){g.fillStyle='#d8cdb9c0';g.fillRect(X+x+4,Y+64,34,20+R()*50)}g.fillStyle='#16181c';g.fillRect(X+x-6,Y+122,54,30);g.fillStyle='#eceae4';for(let i=0;i<3;i++)g.fillRect(X+x-6,Y+126+i*9,54,4);if(R()<.42){e.fillStyle='#ffd08a';e.fillRect(X+x+4,Y+64,34,56)}if(R()<.25){g.fillStyle=pick(['#b5474a','#e8e4da','#4a6b8f','#5f7a5a']);g.fillRect(X+x+4,Y+124,16,34)}}if(n==1){g.fillStyle='#f3efe6';g.fillRect(X+8,Y+76,34,52);g.fillStyle='#2b3846';g.fillRect(X+12,Y+80,26,44)}}return}
 for(let n=0;n<4;n++){const X=(n%2)*256,Y=(n>>1)*256;g.save();g.translate(X,Y);let q=g.createLinearGradient(0,0,0,40);q.addColorStop(0,'#3a30264d');q.addColorStop(1,'#3a302600');g.fillStyle=q;g.fillRect(0,0,256,40);g.fillStyle=dark0(b,.86);g.fillRect(0,244,256,12);g.fillStyle='#ffffff40';g.fillRect(0,243,256,2);
  const w=k=='dorm'?[46,40,92,190]:k=='town'||k=='home'?[70,56,104,122]:[34,56,188,122],lit=R()<.42,win=([x,y,W,h],m)=>{g.fillStyle='#4a40344d';g.fillRect(x-9,y-9,W+18,h+18);g.fillStyle='#f1eee6';g.fillRect(x-6,y-5,W+12,h+12);g.fillStyle='#2c2822';g.fillRect(x-1,y-1,W+2,h+2);q=g.createLinearGradient(x,y,x+W*.5,y+h);q.addColorStop(0,'#8fb0c2');q.addColorStop(.45,'#48657a');q.addColorStop(1,'#1d2c38');g.fillStyle=q;g.fillRect(x,y,W,h);g.save();g.beginPath();g.rect(x,y,W,h);g.clip();g.fillStyle='#ffffff30';for(const d of[.1,.55]){g.beginPath();g.moveTo(x+W*d,y+h);g.lineTo(x+W*(d+.32),y);g.lineTo(x+W*(d+.48),y);g.lineTo(x+W*(d+.16),y+h);g.fill()}const u=R();if(u<.3){g.fillStyle='#d9cfb8e8';const f=h*(.25+R()*.45);g.fillRect(x,y,W,f);g.fillStyle='#0002';for(let i=0;i<f;i+=7)g.fillRect(x,y+i,W,2)}else if(u<.55){g.fillStyle=pick(['#b9c4c8c0','#c9a58ec0','#d9d2c0c0']);g.fillRect(x,y,W*.24,h);g.fillRect(x+W*.76,y,W*.24,h)}q=g.createLinearGradient(0,y,0,y+22);q.addColorStop(0,'#000a');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x,y,W,22);g.restore();g.fillStyle='#ece9e1';for(let i=1;i<m;i++)g.fillRect(x+W*i/m-3,y,6,h);g.fillRect(x,y+h*.3,W,4);g.fillStyle='#cfc8b8';g.fillRect(x-14,y+h+7,W+28,9);g.fillStyle='#4a403438';g.fillRect(x-14,y+h+16,W+28,6);for(const d of[-10,W+4]){q=g.createLinearGradient(0,y+h+18,0,y+h+74);q.addColorStop(0,'#5b4d3a44');q.addColorStop(1,'#5b4d3a00');g.fillStyle=q;g.fillRect(x+d,y+h+18,8,56)}if(lit){e.fillStyle=pick(['#ffcf87','#ffe2b0','#ffd9a0']);e.fillRect(X+x,Y+y,W,h);e.fillStyle='#000';for(let i=1;i<m;i++)e.fillRect(X+x+W*i/m-3,Y+y,6,h)}};
  win(w,k=='dorm'?2:k=='town'||k=='home'?2:3);
  if(k=='dorm'){win([176,56,52,74],1);g.fillStyle='#cfc4a8';g.fillRect(24,206,136,10);g.strokeStyle='#3b332b';g.lineWidth=4;g.strokeRect(28,146,128,62);g.lineWidth=2.4;for(let i=38;i<156;i+=10){g.beginPath();g.moveTo(i,146);g.lineTo(i,208);g.stroke()}if(R()<.6)for(let i=0;i<5;i++){g.fillStyle=pick(['#b5474a','#e8e4da','#4a6b8f','#d2a24c','#5f7a5a']);g.fillRect(36+i*23,150,17,26+R()*14)}}
  if((k=='dorm'||k=='town'||k=='home')&&R()<.7){const x=k=='dorm'?178:186,y=k=='dorm'?170:150;g.fillStyle='#0003';g.fillRect(x+4,y+5,52,36);g.fillStyle='#e9e9e4';g.fillRect(x,y,52,36);g.fillStyle='#5c6066';g.beginPath();g.arc(x+20,y+18,13,0,7);g.fill();g.fillStyle='#c4c7c9';g.beginPath();g.arc(x+20,y+18,4,0,7);g.fill()}
  g.restore()}});map.wrapS=map.wrapT=T.RepeatWrapping;const em=new T.CanvasTexture(E);em.wrapS=em.wrapT=T.RepeatWrapping;const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,emissive:0xffffff,emissiveMap:em,emissiveIntensity:0});glow.push(m);return m}
const dark0=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
const glow=[];
const label=(t,c,w,h)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(512,96,(g)=>{g.fillStyle=c;g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='900 62px Nunito,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,52,480)})}));
// buildings: every outline is extruded; walls get windows, roofs a coloured rim
{const wall={},rim={},roofs={},glassK=new Set(['055768','057422','055762']);
for(const b of CAMPUS.b){if(b.k=='dorm')b.h=17;const own=b.k=='aud'||b.k=='lib'||b.e=='527117';const roof=(k=>roofs[k]||(roofs[k]=[]))(glassK.has(b.e)?'#a9c8d2':b.e=='527118'?'#d8dcdc':ROOF[b.k]||'#8b877a');if(own){const xs=b.p.map(a=>a[0]),zs=b.p.map(a=>a[1]);b.x=xs.reduce((a,c)=>a+c)/xs.length;b.z=zs.reduce((a,c)=>a+c)/zs.length;addSolid({p:b.p,h:b.e=='527117'?38:b.k=='lib'?14:4,y:b.y,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),b});continue}const W=wall[b.k]||(wall[b.k]={P:[],U:[],C:[]}),M=rim[b.k]||(rim[b.k]=[]);
 for(const p of[b.p,...b.q])p.forEach((a,i)=>{const c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),u=Math.max(L>2.5?1:.12,Math.round(L/3.4)),v=Math.max(1,Math.round(b.h/3.1)),y=b.y+b.h,o=b.y-4,k=-4/b.h*v;W.P.push(a[0],o,a[1],c[0],o,c[1],c[0],y,c[1],a[0],o,a[1],c[0],y,c[1],a[0],y,a[1]);W.U.push(0,k/2,u/2,k/2,u/2,v/2,0,k/2,u/2,v/2,0,v/2);for(const q of[.86,.86,1.08,.86,1.08,1.08])W.C.push(q,q,q);M.push(a[0],y,a[1],c[0],y,c[1],c[0],y+.8,c[1],a[0],y,a[1],c[0],y+.8,c[1],a[0],y+.8,a[1])});
 const V=b.p.map(a=>new T.Vector2(a[0],a[1])),H=b.q.map(q=>q.map(a=>new T.Vector2(a[0],a[1]))),all=[...b.p,...b.q.flat()];for(const t of T.ShapeUtils.triangulateShape(V,H))for(const i of t)roof.push(all[i][0],b.y+b.h+.05,all[i][1]);
 const xs=b.p.map(a=>a[0]),zs=b.p.map(a=>a[1]);b.x=xs.reduce((a,c)=>a+c)/xs.length;b.z=zs.reduce((a,c)=>a+c)/zs.length;addSolid({p:b.p,h:b.h,y:b.y,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),b})}
shadeGround(solid.filter(o=>o.b).map(o=>({p:o.p,q:o.b.q,y:o.y,h:o.h})));
for(const k in wall){build(facade(k),wall[k].P,wall[k].U,1).geometry.setAttribute('color',new T.Float32BufferAttribute(wall[k].C,3));build(two(k=='home'?'#b9a180':'#e3dccd'),rim[k],0,1)}
// real depth on the walls: floor bands, base, cornice and vertical fins
{const band=[],fin=[],fin2=[],base=[],ochre=[],greyb=[];for(const b of CAMPUS.b){if(['home','small','sta','lib','aud'].includes(b.k)||b.e=='527117')continue;const rb=RIBBON.includes(b.k);const p=b.p,ar=p.reduce((a,q,i)=>{const n=p[(i+1)%p.length];return a+q[0]*n[1]-n[0]*q[1]},0),sg=ar>0?1:-1,v=Math.max(1,Math.round(b.h/3.1));p.forEach((a,i)=>{const c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<2.6)return;const tx=(c[0]-a[0])/L,tz=(c[1]-a[1])/L,nx=tz*sg,nz=-tx*sg;
  const strip=(O,y0,y1,d)=>{const X=a[0]+nx*d,Z=a[1]+nz*d,x=c[0]+nx*d,z=c[1]+nz*d;O.push(X,y0,Z,x,y0,z,x,y1,z,X,y0,Z,x,y1,z,X,y1,Z,a[0],y1,a[1],X,y1,Z,x,y1,z,a[0],y1,a[1],x,y1,z,c[0],y1,c[1],a[0],y0,a[1],x,y0,z,X,y0,Z,a[0],y0,a[1],c[0],y0,c[1],x,y0,z)};
  if(b.k!='dorm')for(let f=1;f<v;f++)strip(band,b.y+b.h*f/v-.12,b.y+b.h*f/v+.08,.17);if(rb&&b.h>8)strip(ochre,b.y+b.h-1.15,b.y+b.h+.85,.42);else strip(b.k=='dorm'?greyb:band,b.y+b.h-.3,b.y+b.h+.85,.2);strip(base,b.y-3,b.y+.55,.1);
  const u=Math.max(1,Math.round(L/3.4)),step=b.k=='dorm'?99:4,O=fin;for(let q=step;q<u;q+=step){const m=L*q/u,x=a[0]+tx*m,z=a[1]+tz*m,h=.13,d=.24,y0=b.y,y1=b.y+b.h,Q=(e,o,g,w)=>O.push(x+tx*e+nx*o,y0,z+tz*e+nz*o,x+tx*g+nx*w,y0,z+tz*g+nz*w,x+tx*g+nx*w,y1,z+tz*g+nz*w,x+tx*e+nx*o,y0,z+tz*e+nz*o,x+tx*g+nx*w,y1,z+tz*g+nz*w,x+tx*e+nx*o,y1,z+tz*e+nz*o);Q(-h,d,h,d);Q(-h,0,-h,d);Q(h,d,h,0)}})}
 build(two('#d0994f'),ochre,0,1);build(two('#e6dfd2'),greyb,0,1);build(two('#e4dccd'),band,0,1);build(two('#d6cfc0'),fin,0,0);build(two('#c08a42'),fin2,0,0);build(two('#8f8a80'),base)}
// life on the roofs: water tanks, air units and stair cabins
{const tank=[],ac=[],cab=[];for(const b of CAMPUS.b){if(['aud','lib'].includes(b.k)||b.e=='527117'||b.e=='527118')continue;const xs=b.p.map(a=>a[0]),zs=b.p.map(a=>a[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),n=Math.min(26,(x1-x0)*(z1-z0)/60|0);for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(inP(b.p,x,z)&&!b.q.some(q=>inP(q,x,z))&&edge(b.p,x,z).d>1.3)(i%5==0?cab:i%2?tank:ac).push([x,z,b.y+b.h])}}
 const at=h=>(m,p,i)=>{m.position.set(p[0],p[2]+h,p[1]);m.rotation.y=(i%4)*.4};chunk(cyl(.55,.55,1.3,14),grain(new T.MeshLambertMaterial({color:'#dfe3e4'})),tank,at(.75),{far:260});chunk(bx(1.3,.9,.9),grain(new T.MeshLambertMaterial({color:'#b7bbbd'}),1,.5,.2),ac,at(.45),{far:260});chunk(bx(2.4,1.9,2),grain(new T.MeshLambertMaterial({color:'#d8d0bf'})),cab,at(.95),{far:320})}
// ---------- THE TOWN AROUND THE POLE ----------
{const P=[],U=[],C=[],Q=[],RC=['#efe6d4','#e2cfae','#d9bfa0','#f3efe6','#cfae92'].map(c=>new T.Color(c));TOWN.b.forEach((b,i)=>{const h=b[0],p=[];for(let j=1;j<b.length;j+=2)p.push([b[j],b[j+1]]);const cx=p.reduce((a,q)=>a+q[0],0)/p.length,cz=p.reduce((a,q)=>a+q[1],0)/p.length,y=samp(OG,cx,cz)-.6,c=RC[i%5],v=Math.max(1,Math.round(h/3));p.forEach((a,j)=>{const d=p[(j+1)%p.length],L=Math.hypot(d[0]-a[0],d[1]-a[1]),u=Math.max(1,Math.round(L/3.4))/2,k=-6/h*v/2,o=y-6,t=y+h;P.push(a[0],o,a[1],d[0],o,d[1],d[0],t,d[1],a[0],o,a[1],d[0],t,d[1],a[0],t,a[1]);U.push(0,k,u,k,u,v/2,0,k,u,v/2,0,v/2);for(const q of[.6,.6,1,.6,1,1])C.push(c.r*q,c.g*q,c.b*q)});for(const t of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(a[0],a[1])),[]))for(const n of t)Q.push(p[n][0],y+h,p[n][1])});
 const w=build(facade('town'),P,U);w.geometry.setAttribute('color',new T.Float32BufferAttribute(C,3));w.receiveShadow=false;build(two('#b7aa95'),Q).receiveShadow=false}
for(const c in roofs)build(two(c),roofs[c],0,1)}
const glass=c=>new T.MeshPhongMaterial({color:c,shininess:90,specular:0xbfd6dc,side:T.DoubleSide,flatShading:true});
const bake=g=>{g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),K={},del=[];g.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material)&&!m.isInstancedMesh){const k=m.material.uuid+m.castShadow;(K[k]||(K[k]=[])).push(m);del.push(m)}});for(const k in K){const L=K[k];const q=new T.Mesh(merge(L.map(m=>{const e=m.geometry.clone();e.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));return{g:e,c:new T.Color(1,1,1)}})),L[0].material);q.castShadow=L[0].castShadow;q.receiveShadow=true;g.add(q)}for(const m of del)m.parent.remove(m)};
// ---------- LANDMARKS, drawn from real photos of the campus ----------
const shine=createShine(T,by3(0,32,64)),phong=(c,s=60,p=0x59636b)=>shine.solid(c,s,p);
const curtain=(w,h,nx,ny,dk='#1c2a3a')=>{const m=shine.glass(tex(256,256,g=>{const q=g.createLinearGradient(0,0,60,256);q.addColorStop(0,'#5f97d6');q.addColorStop(.45,'#a9c8e4');q.addColorStop(.62,'#6f93b8');q.addColorStop(1,'#33506e');g.fillStyle=q;g.fillRect(0,0,256,256);g.fillStyle='#ffffff26';for(let i=0;i<7;i++){g.beginPath();g.ellipse(R()*256,R()*150,30+R()*50,9+R()*12,0,0,7);g.fill()}g.fillStyle=dk;for(let i=0;i<=nx;i++)g.fillRect(i*256/nx-2,0,4,256);for(let i=0;i<=ny;i++)g.fillRect(0,i*256/ny-2,256,4)}));return m};
const sign=(ar,en,w,h)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({emissive:0x554a2c,emissiveIntensity:.5,map:tex(1024,Math.round(1024*h/w),(g,W,Q)=>{g.fillStyle='#151b33';g.fillRect(0,0,W,Q);g.fillStyle='#e6d6a2';g.textAlign='center';g.textBaseline='middle';g.font=`900 ${Q*.36}px Nunito,Arial`;g.fillText(ar,W/2,Q*.32,W*.93);g.font=`900 ${Q*.27}px Nunito,Arial`;g.fillText(en,W/2,Q*.73,W*.93)})}));

const TAN='#d0994f',CREAM='#ddd4c6',GREY='#8d909c',NAVY='#565e78';
const flagM=wind.flag(new T.MeshLambertMaterial({side:T.DoubleSide,map:tex(192,128,g=>{g.fillStyle='#1b6b3a';g.fillRect(0,0,96,128);g.fillStyle='#f6f6f2';g.fillRect(96,0,96,128);g.fillStyle='#c8202f';g.beginPath();g.arc(96,64,32,0,7);g.fill();g.save();g.beginPath();g.arc(104,64,26,0,7);g.clip();g.fillStyle='#1b6b3a';g.fillRect(0,0,96,128);g.fillStyle='#f6f6f2';g.fillRect(96,0,96,128);g.restore();g.fillStyle='#c8202f';g.beginPath();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/5,q=i%2?5.5:14;g.lineTo(110+Math.cos(a)*q,64+Math.sin(a)*q)}g.fill()})}));
/** What a building may use to draw itself: see places/README.md */
const KIT={T,R,pick,clamp,dist,inP,edge,H,EL,PT,Q,by3,sc,CAMPUS,solid,addSolid,lowBox,mat,box,bx,cyl,sph,seg,tex,noiseT,grain,two,part,merge,build,bake,chunk,inst,label,phong,curtain,sign,flagM,TAN,CREAM,GREY,NAVY,glow};
for(const f of OUTSIDES)f(KIT);for(const r of RESTAURANTS)drawRestaurant(KIT,r);const zones=createZones({T,scene:sc,height:H,tools:KIT},NEARS);
// doors and signs sit on the wall nearest to the given point
for(const d of DOORS){const X=d.at[0]/2,Z=d.at[1]/2;let e={d:1e9},o;for(const q of solid)if(q.b&&q.b.k==d.id){const f=edge(q.p,X,Z);if(f.d<e.d){e=f;o=q}}
 {const f=e.L>16?8:2.5;if(e.L>5){const t=clamp(Math.hypot(e.x-e.a[0],e.z-e.a[1])/e.L,Math.min(.5,f/e.L),Math.max(.5,1-f/e.L));e.x=e.a[0]+(e.b[0]-e.a[0])*t;e.z=e.a[1]+(e.b[1]-e.a[1])*t}}
 let nx=-(e.b[1]-e.a[1])/e.L,nz=(e.b[0]-e.a[0])/e.L;if(inP(o.p,e.x+nx*.3,e.z+nz*.3)){nx=-nx;nz=-nz}
 const c=COL[d.id],g=new T.Group();g.position.set(e.x,Math.max(o.b.y,H(e.x+nx*1.5,e.z+nz*1.5)-.1),e.z);g.rotation.y=Math.atan2(nx,nz);sc.add(g);const far=DOOR_OF[d.key||d.id](KIT,d,g,o.b);bake(g);
 D[d.key||d.id]={x:e.x+nx*far,z:e.z+nz*far,nx,nz,n:d.n,c}}
for(const r of RESTAURANTS){const d=HOUSES.find(d=>d.key==r.key);D[r.key]={x:d.x,z:d.z,nx:d.nx,nz:d.nz,n:r.name,c:r.color}}
// ---------- PLANTS AND CARS ----------
const leafCv=(n,cols,sz,round)=>tex(256,256,g=>{for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*(round?118:125),x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;g.save();g.translate(x,y);g.rotate(R()*6.28);g.fillStyle=cols[i*cols.length/n|0];g.beginPath();g.ellipse(0,0,sz*(.7+R()*.6),sz*.42,0,0,7);g.fill();g.restore()}});
const clean=t=>{const c=t.image,I=c.getContext('2d').getImageData(0,0,c.width,c.height),d=I.data;let a=0,b=0,e=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){a+=d[i];b+=d[i+1];e+=d[i+2];n++}for(let i=0;i<d.length;i+=4)if(d[i+3]<130){d[i]=a/n;d[i+1]=b/n;d[i+2]=e/n}const q=new T.DataTexture(new Uint8Array(d.buffer),c.width,c.height,T.RGBAFormat);q.flipY=true;q.generateMipmaps=true;q.minFilter=T.LinearMipmapLinearFilter;q.magFilter=T.LinearFilter;q.anisotropy=4;q.needsUpdate=true;return q};
const airy=(m,kind='crown',near='7.2')=>wind.plant(m,kind,near);
const alphaM=(t0,at=.45,kind,t=clean(t0))=>[airy(new T.MeshLambertMaterial({map:t,alphaTest:at,side:T.DoubleSide}),kind),new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:at,side:T.DoubleSide})];
{const leafA=alphaM(leafCv(520,['#38592a','#466e31','#56843a','#6a9845','#83ae56'],15,1)),leafB=alphaM(leafCv(620,['#4a5a3c','#5d6f4a','#74865a','#8c9c70'],11,1)),bark=grain(new T.MeshLambertMaterial({color:'#6d5a45'}),1.6,.8,.2);
 const crown=(r,n,sy)=>{const L=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.4,q=Math.sqrt(1-y*y),d=new T.Vector3(Math.cos(a)*q,y*sy,Math.sin(a)*q),p=part(new T.PlaneGeometry(r*1.55,r*1.55),'#ffffff',d.x*r*.62,d.y*r*.62,d.z*r*.62,1,1,1,y*-1.1+R()*.5,R()*3,a+1.57),A=p.g.attributes.position,N=p.g.attributes.normal,v=new T.Vector3;for(let k=0;k<A.count;k++){v.set(A.getX(k),A.getY(k)+r*.5,A.getZ(k)).normalize();N.setXYZ(k,v.x,v.y,v.z)}L.push(p)}return merge(L)};
 const trunk=merge([part(cyl(.13,.24,2.7,8),'#ffffff',0,1.2,0),part(cyl(.07,.12,1.3,6),'#ffffff',.32,2.7,0,1,1,1,0,-.55),part(cyl(.07,.12,1.2,6),'#ffffff',-.28,2.6,.12,1,1,1,.2,.5)]);
 const P=campusTrees(CAMPUS),k=i=>.72+(i*37%11)/15,A=P.filter((_,i)=>i%3),O=P.filter((_,i)=>i%3==0);
 const put=(dy)=>(m,p,i)=>{const s=k(i);m.position.set(p[0],H(p[0],p[1])+dy*s-.15,p[1]);m.scale.setScalar(s);m.rotation.y=i*1.7};
 chunk(trunk,bark,A,put(0),{far:120});chunk(crown(1.75,by3(11,15,18),.85),leafA[0],A,put(3.5),{far:210,dm:leafA[1]});
 chunk(trunk,bark,O,(m,p,i)=>{put(0)(m,p,i);m.scale.multiplyScalar(.72)},{far:110});chunk(crown(1.5,by3(10,13,15),.75),leafB[0],O,put(2.5),{far:200,dm:leafB[1]});
 // cypress and pine belts out in the fields and along the town
 chunk(crown(1.6,14,1.7),leafA[0],TOWN.t,(m,p,i)=>{const s=1.1+(i%7)/7;m.position.set(p[0],H(p[0],p[1])+1.9*s-.6,p[1]);m.scale.set(s,s*(i%3?1:1.6),s);m.rotation.y=i},{sh:0,far:420,cs:150});
 P.forEach(p=>lowBox(p[0],p[1],.6,.6));
 // palms: ringed trunk and curved, feathered fronds
 const fr=alphaM(tex(256,64,g=>{g.lineCap='round';for(let x=6;x<250;x+=5){const l=30*Math.sin(Math.min(1,(x+20)/110)*1.57)*(1-Math.max(0,x-170)/110);for(const e of[-1,1]){g.strokeStyle=pick(['#4a6d2c','#5b8236','#6f9743','#3d5c26']);g.lineWidth=3.4;g.beginPath();g.moveTo(x,32);g.lineTo(x+15,32+e*l);g.stroke()}}g.strokeStyle='#8a9a55';g.lineWidth=4;g.beginPath();g.moveTo(0,32);g.lineTo(248,32);g.stroke()}),.35,'frond'),F=[];
 for(let j=0;j<13;j++){const a=j*2.4,lift=j<5?1.15:j<9?.72:.2,V=[],U=[],n=6;let x=0,y=0,an=lift;const pts=[[0,0]];for(let s=0;s<n;s++){x+=Math.cos(an)*.42;y+=Math.sin(an)*.42;an-=.36;pts.push([x,y])}const pt=(i,e)=>{const[q,h]=pts[i],w=.42*e;V.push(Math.cos(a)*q-Math.sin(a)*w,h-Math.abs(e)*.1,Math.sin(a)*q+Math.cos(a)*w);U.push(i/n,.5+e*.5)};for(let s=0;s<n;s++)for(const e of[-1,1]){pt(s,0);pt(s+1,0);pt(s+1,e);pt(s,0);pt(s+1,e);pt(s,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(V.map((_,i)=>i%3==1?1:0),3));F.push({g,c:new T.Color('#fff')})}
 const tk=[];for(let i=0;i<9;i++)tk.push(part(cyl(.17-i*.006,.13-i*.005,.42,8),i%2?'#8d7354':'#a3896a',0,i*.4,0));
 const L=CAMPUS.pl,ps=i=>.95+(i*29%9)/22;chunk(merge(tk),new T.MeshLambertMaterial({vertexColors:true}),L,(m,p,i)=>{m.position.set(p[0],H(p[0],p[1])+.1,p[1]);m.scale.setScalar(ps(i));m.rotation.y=i},{far:130});chunk(merge(F),fr[0],L,(m,p,i)=>{m.position.set(p[0],H(p[0],p[1])+.1+3.45*ps(i),p[1]);m.scale.setScalar(ps(i));m.rotation.y=i*2.1},{far:130,dm:fr[1]});L.forEach(p=>lowBox(p[0],p[1],.4,.4));
 // terraces below the schools: walls of round concrete blocks with planting on top
 const hl=leafCv(1500,['#4a5f2c','#5a7434','#6d873f','#83994c'],12).image,hd=tex(256,256,g=>{g.fillStyle='#51682f';g.fillRect(0,0,256,128);g.drawImage(hl,0,0,256,128);g.fillStyle='#4b4038';g.fillRect(0,128,256,128);for(let j=0;j<4;j++)for(let i=-1;i<8;i++){const x=i*34+(j%2)*17+17,y=128+j*32+17;g.fillStyle=pick(['#8b7a68','#7d6d5d','#978672','#857565']);g.beginPath();g.ellipse(x,y,15,13,0,0,7);g.fill();g.fillStyle='#ffffff20';g.beginPath();g.ellipse(x-3,y-4,8,5,0,0,7);g.fill();if(R()<.4){g.fillStyle='#5f7a36';g.beginPath();g.ellipse(x+12,y+11,6,4,0,0,7);g.fill()}}});hd.wrapS=T.RepeatWrapping;const hg=bx(1.05,.85,3.05);{const u=hg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(i>=16?.5:1.5),i>=8&&i<12?.54+u.getY(i)*.42:.02+u.getY(i)*.46)}const hm=new T.MeshLambertMaterial({map:hd});hm.transparent=false;
 chunk(hg,hm,CAMPUS.hd,(m,p)=>{m.position.set(p[0],H(p[0],p[1])+.3,p[1]);m.rotation.y=p[2]},{far:130});
 // grass tufts wherever the painted ground is green
 const gt=alphaM(tex(128,64,g=>{for(let i=0;i<70;i++){const x=6+R()*116,h=22+R()*38;g.strokeStyle=pick(['#5f7f38','#6f9141','#86a54c','#9db45c','#b3b06a']);g.lineWidth=2.2;g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+R()*6-3,64-h*.6,x+R()*18-9,64-h);g.stroke()}}),.3)[0];airy(gt,'grass','1.2');
 const tuft=merge([0,1.05,2.1].map(a=>{const p=part(new T.PlaneGeometry(1.1,.55),'#fff',0,.25,0,1,1,1,0,0,a),N=p.g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);return p}));
 const paved2=underRestaurant(RESTAURANTS),Tf=[];for(let i=0;i<60000&&Tf.length<by3(3000,6000,9000);i++){const x=HG.x+R()*(HX-HG.x),z=HG.z+R()*(HZ-HG.z);if(isGreen(x,z)&&!paved2(x,z)&&!cleared(x,z))Tf.push([x,z])}
 for(let j=0;j<GD.h;j++)for(let i=0;i<GD.w;i++){const x=HG.x+i+.5,z=HG.z+j+.5;if(isGreen(x,z))GD.v[j*GD.w+i]=GROUND.soft}isGreen=null;
 for(const q of CAMPUS.r)if(q.t==0)for(let j=1;j<q.p.length;j++){const[a,b]=q.p[j-1],[c,d]=q.p[j],n=Math.ceil(Math.hypot(c-a,d-b)*2)||1,w=q.w/2;for(let s=0;s<=n;s++){const x=a+(c-a)*s/n-HG.x,z=b+(d-b)*s/n-HG.z;for(let k=Math.ceil(z-w-.5);k<=z+w-.5;k++)for(let i=Math.ceil(x-w-.5);i<=x+w-.5;i++)if(i>=0&&k>=0&&i<GD.w&&k<GD.h&&(i+.5-x)**2+(k+.5-z)**2<=w*w)GD.v[k*GD.w+i]=GROUND.road}}

 chunk(tuft,gt,Tf,(m,p,i)=>{m.position.set(p[0],H(p[0],p[1])-.03,p[1]);m.scale.setScalar(.7+(i%9)/9);m.rotation.y=i},{sh:0,far:46,cs:30})}
// cars with a proper silhouette
// the body is a subdivision surface, its glass a part of it: one pass more where there is power to spare
{const[paintG,glassG]=carBody(by3(1,1,2)).map(p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.position,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.normal,3));g.setIndex(p.index);return g});
 ['#e9e9e6','#8c1f28','#2d5f8f','#3b3f46','#b9bcc0'].forEach((c,j)=>{const P=CAMPUS.c.filter((_,i)=>i%5==j);if(!P.length)return;const L=[part(paintG,c),part(glassG,'#1c2833')];for(const e of[-1,1]){L.push(part(bx(.26,.14,.06),'#fff6d8',e*.6,.84,2.17),part(bx(.26,.14,.06),'#b3121c',e*.6,.9,-2.17));for(const z of[-1.3,1.3])L.push(part(cyl(.36,.36,.24,14),'#17181b',e*.78,.36,z,1,1,1,0,1.571),part(cyl(.2,.2,.26,10),'#a9adb3',e*.79,.36,z,1,1,1,0,1.571))}
 L.push(part(bx(.7,.16,.05),'#f4f4ee',0,.62,2.19),part(bx(1.4,.14,.24),'#22252a',0,.46,2.05),part(bx(1.4,.14,.24),'#22252a',0,.46,-2.07));
 chunk(merge(L),shine.paint(),P,(m,p)=>{m.position.set(p[0],H(p[0],p[1])+.12,p[1]);m.quaternion.fromArray(onGround(...slopeAt(H,p[0],p[1],1.3),p[2]));m.scale.setScalar(.95)},{far:190});P.forEach(p=>lowBox(p[0],p[1],3,3))})}
// twin globe lamps, like the ones on the promenade
let lampLight;{const L=[];for(const q of CAMPUS.r){const pr=q.t==1&&q.p.length>9&&q.p.every(a=>EL(a[0],a[1])>1.1&&EL(a[0],a[1])<1.75)&&q.p.some(a=>a[1]<0),st=q.t==0&&q.w==4.6;if(!pr&&!st)continue;let k=4;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(k<l){const e=pr?-1:1,o=pr?3.1:q.w/2+1.7,x=a[0]+(b[0]-a[0])*k/l-(b[1]-a[1])/l*o*e,z=a[1]+(b[1]-a[1])*k/l+(b[0]-a[0])/l*o*e;if(x>-218&&x<260&&z>-198&&z<236&&!cellOf(x,z).some(s=>s.low?Math.hypot(s.x-x,s.z-z)<1.4:inP(s.p,x,z)||edge(s.p,x,z).d<1)&&!CAMPUS.s.some(f=>edge([[f[0],f[1]],[f[3],f[4]]],x,z).d<f[6]/2+1)&&!CAMPUS.r.some(r=>r.p.some((a,j)=>j&&edge([r.p[j-1],a],x,z).d<r.w/2+.45)))L.push([x,z,Math.atan2(b[0]-a[0],b[1]-a[1])]);k+=pr?10:19}k-=l}}
 const at=(m,p)=>{m.position.set(p[0],H(p[0],p[1]),p[1]);m.rotation.y=p[2]};chunk(merge([part(cyl(.06,.1,4.4,8),'#dfe2e6',0,2.2,0),part(cyl(.16,.2,.5,8),'#c9ccd2',0,.25,0),part(cyl(.035,.035,1.1,6),'#dfe2e6',0,4.15,0,1,1,1,1.571)]),new T.MeshLambertMaterial({vertexColors:true}),L,at,{far:140});const gm=new T.MeshLambertMaterial({color:'#f7f6ef',emissive:0xffe6b0,emissiveIntensity:0});glow.push(gm);chunk(merge([part(sph(.27),'#fff',0,4.45,.55),part(sph(.27),'#fff',0,4.45,-.55)]),gm,L,at,{sh:0,far:200});L.forEach(p=>lowBox(p[0],p[1],.3,.3));lampLight=createLampLight(T,L,H,!LITE);sc.add(...lampLight.meshes)}
// ---------- SKY ----------
const heaven=createSky(T,noiseT(512,7,4,2.6)),sky=heaven.mesh;sc.add(sky);shine.watch(heaven.probe);
// railway and train
let train;{
train=new T.Group();for(let i=-1;i<2;i++){box(3.2,3.4,17,'#f7f7f7',0,2.4,i*17.6,train);box(3.3,1.1,16,'#1d3b6e',0,2.9,i*17.6,train);box(3.3,.5,17,'#d81f33',0,1.2,i*17.6,train)}sc.add(train)}
const RA=[60,-272],RB=[440,-96];
// ---------- RESIDENCE GATES (same blueprint six times) ----------
{const uy=Math.atan2(.9948,-.1015);for(const[n,kd,x,z,dr]of CAMPUS.e){const main=kd==2;const g=new T.Group();g.position.set(x,H(x,z),z);g.rotation.y=uy+(dr>0?0:Math.PI);sc.add(g); // local +z points out of the residence
 const post=(px,pz,w,h,d,c)=>{box(w,h+2,d,c,px,h/2-1,pz,g)};for(const e of[-1,1])post(e*3.4,0,main?.9:.45,main?5.2:4.1,main?.9:.45,'#f3efe6');
 const solidAt=(px,pz,w,d,h)=>{const c=Math.cos(g.rotation.y),q=Math.sin(g.rotation.y),p=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>{const X=px+a/2,Z=pz+b/2;return[x+X*c+Z*q,z-X*q+Z*c]}),X=p.map(a=>a[0]),Z=p.map(a=>a[1]);addSolid({p,thin:1,h,y:H(x,z),x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z)})};
 for(const e of[-1,1])solidAt(e*3.4,0,.9,.9,4);if(!main)solidAt(0,0,6.6,.3,4.1);
 if(main){box(8.6,1.5,1.1,'#c0452f',0,5.6,0,g);for(const e of[1,-1]){const l=label('معالمة '+n+' · Mahelma '+n,'#c0452f',8,1.4);l.position.set(0,5.6,e*.57);if(e<0)l.rotation.y=Math.PI;g.add(l)}}
 for(const e of[-1,1]){const d=new T.Group();d.position.set(e*3,0,-.2);d.rotation.y=e*(main?.25:Math.PI/2);for(let q=0;q<8;q++)box(.07,3.4,.07,main?'#e9ecea':'#5d6b7a',0,1.8,-.15-q*.38,d,0);for(const y of[.2,1.8,3.4])box(.09,.09,2.9,'#e9ecea',0,y,-1.45,d,0);g.add(d)}
 if(main){box(2.4,4.6,2.4,'#fbf7ec',5.4,1.3,-1.6,g);box(2.45,.9,2.45,'#3c6e96',5.4,2.2,-1.6,g);box(2.9,.3,2.9,'#98958a',5.4,3.7,-1.6,g);solidAt(5.4,-1.6,2.4,2.4,3.6);
  const a=box(.18,.18,5.4,'#d81f33',-2.7,3.1,-1.9,g);a.rotation.x=1.15;box(.4,1.2,.4,'#d81f33',-2.7,.6,.3,g)}bake(g)
}}

// Ground, roads and walls were each one huge mesh, drawn whole every frame. Cut them into tiles that share the same corners, so tiles out of view are skipped
{const CS=80,b=new T.Box3,v=new T.Vector3;for(const m of[...sc.children]){if(!m.isMesh||m.isInstancedMesh||m==sky||m.geometry.attributes.position.count<2000)continue;const g=m.geometry,p=g.attributes.position,ix=g.index&&g.index.array,n=ix?ix.length:p.count,K={};
 for(let i=0;i<n;i+=3){const t=ix?[ix[i],ix[i+1],ix[i+2]]:[i,i+1,i+2],k=Math.floor((p.getX(t[0])+p.getX(t[1])+p.getX(t[2]))/3/CS)+','+Math.floor((p.getZ(t[0])+p.getZ(t[1])+p.getZ(t[2]))/3/CS);(K[k]||(K[k]=[])).push(...t)}
 for(const k in K){const q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(K[k]);q.boundingSphere=new T.Sphere(new T.Vector3((+k.split(',')[0]+.5)*CS,0,(+k.split(',')[1]+.5)*CS),0);const o=new T.Mesh(q,m.material);o.position.copy(m.position);o.quaternion.copy(m.quaternion);o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;sc.add(o)}sc.remove(m)}}

/* The scenery never moves, so its positions are calculated once. Small objects that share a material are then packed into one mesh per area,
   a few milliseconds per frame, starting on the title screen: packing first would make a slow phone wait seconds longer for the first picture.
   Everything added to the scene after this point may move. */
performance.mark('pack0');
let packing=null;const still=new T.Group();{const CS=80,K={},all=[],e=new T.Vector3,nm=new T.Matrix3,fixed=[...sc.children].filter(o=>o!=sky&&o!=train&&!o.isLight&&o!=sun.target);
 sc.updateMatrixWorld(true);for(const o of fixed)o.traverse(m=>{if(m.isMesh||m.isSprite||m.isLine||m.isPoints)all.push(m)});
 // colours that never change go into the mesh, so that one material serves all plain surfaces
 const plain=m=>m.type=='MeshLambertMaterial'&&!m.map&&!m.alphaMap&&!m.alphaTest&&!m.transparent&&!m.emissive.getHex()&&(m.onBeforeCompile==T.Material.prototype.onBeforeCompile||m.userData.k),one={},kindOf=m=>['plain',m.side,m.flatShading,m.fog,m.depthWrite,m.userData.k,m.polygonOffset&&[m.polygonOffsetFactor,m.polygonOffsetUnits]].join(),shared=(m,k)=>{if(!one[k]){const n=one[k]=m.clone();n.onBeforeCompile=m.onBeforeCompile;n.color.set(0xffffff);n.vertexColors=true}return one[k]};
 const sized=g=>{if(!g.index)return;const b=new T.Box3;for(const i of g.index.array)b.expandByPoint(e.fromBufferAttribute(g.attributes.position,i));b.getBoundingSphere(g.boundingSphere)};
 const unit=a=>a.normalized?a.array instanceof Int16Array?1/32767:a.array instanceof Uint8Array?1/255:1/127:1;let to,big=0;
 for(const m of all){const g=m.geometry,a=g&&g.attributes;still.add(m);m.matrixAutoUpdate=false;m.matrix.copy(m.matrixWorld);
  if(!m.isMesh||m.isInstancedMesh||Array.isArray(m.material)||m.customDepthMaterial||m.material.transparent||m.renderOrder||!m.visible||m.matrixWorld.determinant()<=0||(g.index||a.position).count>6000){if(g&&g.boundingSphere&&!g.boundingSphere.radius)sized(g);continue}
  const flat=plain(m.material);g.boundingSphere||g.computeBoundingSphere();e.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);const k=[Math.floor(e.x/CS),Math.floor(e.z/CS),flat?kindOf(m.material):m.material.uuid,m.castShadow,m.receiveShadow,!flat&&!!a.uv,flat||!!a.color].join('|');(K[k]||(K[k]=[])).push(m);big=Math.max(big,a.position.count)}
 to=new Int32Array(big).fill(-1);
 const pack=k=>{const L=K[k],f=L[0],pc=k.split('|')[2],flat=pc.startsWith('plain');let n=0,ni=0;for(const m of L){const x=m.geometry.index,c=m.geometry.attributes.position.count;ni+=x?x.count:c;n+=x?Math.min(c,x.count):c}
  const hasC=flat||f.geometry.attributes.color,P=new Float32Array(n*3),N=new Int16Array(n*3),U=!flat&&f.geometry.attributes.uv?new Float32Array(n*2):null,C=hasC?new Uint8Array(n*3):null,I=n>65535?new Uint32Array(ni):new Uint16Array(ni);let o=0,q=0;
  for(const m of L){const A=m.geometry.attributes,p=A.position.array,nr=A.normal.array,u=U&&A.uv.array,c=(!flat||m.material.vertexColors)&&A.color?A.color.array:null,cs=c?A.color.itemSize:0,cu=c?unit(A.color)*255:0,x=m.geometry.index&&m.geometry.index.array,E=m.matrixWorld.elements,F=nm.getNormalMatrix(m.matrixWorld).elements,mr=flat?m.material.color.r:1,mg=flat?m.material.color.g:1,mb=flat?m.material.color.b:1,o0=o,cnt=x?x.length:A.position.count,back=[];
   for(let i=0;i<cnt;i++){const s=x?x[i]:i;let d=to[s];if(d<0){d=to[s]=o++;back.push(s);const s3=s*3,d3=d*3,X=p[s3],Y=p[s3+1],Z=p[s3+2];P[d3]=E[0]*X+E[4]*Y+E[8]*Z+E[12];P[d3+1]=E[1]*X+E[5]*Y+E[9]*Z+E[13];P[d3+2]=E[2]*X+E[6]*Y+E[10]*Z+E[14];
     const a=nr[s3],b=nr[s3+1],g=nr[s3+2],nx=F[0]*a+F[3]*b+F[6]*g,ny=F[1]*a+F[4]*b+F[7]*g,nz=F[2]*a+F[5]*b+F[8]*g,l=32767/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);N[d3]=nx*l;N[d3+1]=ny*l;N[d3+2]=nz*l;
     if(U){U[d*2]=u[s*2];U[d*2+1]=u[s*2+1]}if(C){C[d3]=Math.min(255,(c?c[s*cs]*cu:255)*mr+.5);C[d3+1]=Math.min(255,(c?c[s*cs+1]*cu:255)*mg+.5);C[d3+2]=Math.min(255,(c?c[s*cs+2]*cu:255)*mb+.5)}}
    I[q++]=d}for(const s of back)to[s]=-1}
  const g=new T.BufferGeometry(),cut=(a,k)=>o<n?a.slice(0,o*k):a;g.setAttribute('position',new T.BufferAttribute(cut(P,3),3));g.setAttribute('normal',new T.BufferAttribute(cut(N,3),3,true));if(U)g.setAttribute('uv',new T.BufferAttribute(cut(U,2),2));if(C)g.setAttribute('color',new T.BufferAttribute(cut(C,3),3,true));g.setIndex(new T.BufferAttribute(I,1));const m=new T.Mesh(g,flat?shared(f.material,pc):f.material);m.castShadow=f.castShadow;m.receiveShadow=f.receiveShadow;m.matrixAutoUpdate=false;m.updateMatrixWorld=()=>{};still.add(m);for(const m of L){still.remove(m);old.add(m.geometry)}};
 // pieces of ground share their corners: free only what nothing uses any more
 const old=new Set,free=()=>{const used=new Set;for(const m of still.children)if(m.geometry)for(const a of Object.values(m.geometry.attributes))used.add(a);for(const g of old)if(!Object.values(g.attributes).some(a=>used.has(a)))g.dispose();old.clear()};
 const todo=[];for(const k in K)if(K[k].length>1)todo.push(k);else{const g=K[k][0].geometry;if(!g.boundingSphere.radius)sized(g)}for(const k of todo)for(const m of K[k])if(!m.geometry.boundingSphere.radius)sized(m.geometry);todo.sort((a,b)=>K[a].length-K[b].length); // the areas with the most objects first
 packing=ms=>{const t=performance.now();do{if(!todo.length){free();packing=null;to=null;return}pack(todo.pop())}while(performance.now()-t<ms)};
 for(const o of fixed)sc.remove(o);sc.add(still);still.updateMatrixWorld=()=>{}}
performance.mark('pack1');

/* ---------- WALKING NETWORK ---------- */
const G=CAMPUS.g,nearest=(x,z)=>{let b=0,bd=1e9;for(let i=0;i<G.length;i++){const d=(G[i][0]-x)**2+(G[i][1]-z)**2;if(d<bd){bd=d;b=i}}return b};
const field=n=>{const f=new Float32Array(G.length).fill(1e9),q=new Set([n]);f[n]=0;while(q.size){let a,m=1e9;for(const i of q)if(f[i]<m){m=f[i];a=i}q.delete(a);for(const j of G[a][2]){const d=m+Math.hypot(G[a][0]-G[j][0],G[a][1]-G[j][1]);if(d<f[j]){f[j]=d;q.add(j)}}}return f};
const FD={};for(const k of['ai','math','cyber','nano','auto'])FD[k]=field(nearest(D[k].x,D[k].z));
const hop=(f,n)=>G[n][2].reduce((a,b)=>f[b]<f[a]?b:a,n);

/* ---------- PEOPLE ---------- */
const SK=['#d9a57c','#c48d62','#a87048','#e2b592','#b97d55'],HR=['#17110e','#221710','#31211a','#4a3122'];
const clothT=tex(256,256,g=>{g.fillStyle='#e4e4e4';g.fillRect(0,0,256,256);for(let i=0;i<46;i++){const x=R()*256,y=R()*256,l=30+R()*90,a=R()*6.28,w=5+R()*12;g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(0,-w,0,w);q.addColorStop(0,'#fff0');q.addColorStop(.35,'#ffffff80');q.addColorStop(.6,'#6d6d7466');q.addColorStop(1,'#6d6d7400');g.fillStyle=q;g.fillRect(-l/2,-w,l,w*2);g.restore()}for(let i=0;i<9000;i++){g.fillStyle=i%2?'#ffffff22':'#00000018';g.fillRect(R()*256,R()*256,1.6,1.6)}});clothT.wrapS=clothT.wrapT=T.RepeatWrapping;
const people=[],bodyMat=lightPerson(new T.MeshLambertMaterial({vertexColors:true,map:clothT,side:T.DoubleSide,skinning:true}));
// a person is one mesh: every joint is a bone, every shape belongs to exactly one bone and is given in the space of that bone
let BN=[];const bone=(L,p,x,y,z)=>{const m=new T.Bone();m.position.set(x,y,z);p.add(m);BN.push([m,L]);return m};
const skin=g=>{const q=merge(BN.flatMap(b=>b[1])),n=q.attributes.position.count,I=new Uint8Array(n*4),W=new Uint8Array(n*4);let i=0;BN.forEach(([,L],b)=>{for(const{g}of L)for(let k=g.attributes.position.count;k--;i++){I[i*4]=b;W[i*4]=255}});
 q.setAttribute('skinIndex',new T.BufferAttribute(I,4));q.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));q.boundingSphere=new T.Sphere(new T.Vector3(0,1.7,0),3.4);const m=new T.SkinnedMesh(q,bodyMat);m.bind(new T.Skeleton(BN.map(b=>b[0]),BN.map(()=>new T.Matrix4())),new T.Matrix4());m.castShadow=true;g.add(m);BN=[]};
const undress=m=>{if(m.isMesh&&m.geometry!=headG)m.geometry.dispose();if(m.isSkinnedMesh)m.skeleton.dispose()};
const dark=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString(),mute=(c,k=.42)=>'#'+new T.Color(c).lerp(new T.Color('#343b49'),k).getHexString();
// one sculpted head, many painted faces
const headG=(()=>{const g=SG(.3,30,24),p=g.attributes.position,u=g.attributes.uv,e=(x,y,z,cx,cy,sx,sy,a)=>z>0?a*Math.exp(-(((x-cx)/sx)**2)-((y-cy)/sy)**2):0;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=clamp(-y/.3,0,1);u.setXY(i,z>.03?.5+x/.62:.04,z>.03?.5+y/.68:.5);x*=.86*(1-.34*f*f);z*=z>0?.94-.06*f:1.02-.3*f;y*=y<0?1.2:1.06;z+=e(x,y,z,0,-.015,.032,.075,.07)+e(x,y,z,0,-.3,.09,.07,.045)+e(x,y,z,0,-.15,.075,.035,.018)-e(x,y,z,-.1,.055,.05,.035,.022)-e(x,y,z,.1,.055,.05,.035,.022)+e(x,y,z,0,.11,.16,.03,.012);p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g})();
const faceM={};function faceOf(sk,mood,v,fem){const k=[sk,mood,v,fem].join();return faceM[k]||(faceM[k]=new T.MeshLambertMaterial({map:tex(256,256,g=>{const S=(a,c)=>{g.fillStyle=c;g.globalAlpha=a},ov=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},soft=(x,y,r,c,sy=1)=>{g.save();g.translate(x,y);g.scale(1,sy);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()};
 g.fillStyle=sk;g.fillRect(0,0,256,256);const D=dark(sk,.62),X=dark(sk,.42);for(let i=0;i<2600;i++){S(.05,i%2?'#fff':'#5a2a18');g.fillRect(R()*256,R()*256,2,2)}g.globalAlpha=1;
 for(const e of[-1,1]){soft(128+e*42,102,27,D+'48',.7);soft(128+e*50,146,30,'#c4573f3a')}soft(128,151,20,D+'66',.45);soft(128+9,128,12,D+'44',1.7);soft(128,205,34,D+'44',.4);
 if(v&&!fem){for(let i=0;i<2600;i++){const a=R()*3.5-.18,r=62+R()*30,x=128+Math.cos(a)*r*.92,y=138+Math.sin(a)*r;S(.28,'#1c1410');g.fillRect(x,y,1.6,2.4)}for(let i=0;i<600;i++){S(.32,'#1c1410');g.fillRect(96+R()*64,164+R()*10,1.6,3)}g.globalAlpha=1}
 for(const e of[-1,1]){const x=128+e*41,y=106;S(1,'#f1ece6');ov(x,y,15,mood?7.6:10);S(1,pick(['#3a2415','#2b1a10','#4a3320']));ov(x-e*.5,y,8,8);S(1,'#0b0706');ov(x-e*.5,y,3.8,3.8);S(.9,'#fff');ov(x+2,y-2.4,1.5,1.5);g.globalAlpha=1;g.strokeStyle=X;g.lineCap='round';g.lineWidth=fem?4.6:3.4;g.beginPath();g.ellipse(x,y+2.5,16,mood?9:12,0,3.35,6.07);g.stroke();g.lineWidth=1.3;g.globalAlpha=.5;g.beginPath();g.ellipse(x,y-1,15,9,0,.4,2.74);g.stroke();g.globalAlpha=1;
  g.strokeStyle='#1d130e';g.lineWidth=fem?4:6.5;g.beginPath();g.moveTo(128+e*22,mood?96:90);g.quadraticCurveTo(128+e*42,mood?80:79,128+e*61,mood?84:90);g.stroke()}
 g.strokeStyle=D;g.lineWidth=2.4;g.beginPath();g.moveTo(117,147);g.quadraticCurveTo(128,154,139,147);g.stroke();
 S(1,fem?'#a84a48':dark(sk,.74));g.beginPath();g.moveTo(106,177);g.quadraticCurveTo(118,170,128,173);g.quadraticCurveTo(138,170,150,177);g.quadraticCurveTo(128,mood?186:194,106,177);g.fill();g.strokeStyle=X;g.lineWidth=2;g.beginPath();g.moveTo(105,177);g.quadraticCurveTo(128,mood?174:183,151,177);g.stroke()})}))}
const handP=(sk,e)=>[part(sph(.088,12,9),sk,0,-.56,.01,.62,1.2,1.05),...[-.045,-.015,.015,.045].map((z,i)=>part(cyl(.022,.018,.11,7),sk,-e*.018,-.675+Math.abs(i-1.5)*.012,z*1.15+.01,1,1,1,0,-e*.3)),part(cyl(.023,.018,.1,7),sk,-e*.03,-.58,.095,1,1,1,-.6,0)];
// the police bat: a black stick with a handle at the side, a little forward from the hand
const batP=()=>[part(cyl(.036,.042,.98,8),'#15171c',0,-.86,.3,1,1,1,-.75),part(cyl(.046,.046,.2,8),'#2c2f36',0,-.62,.04,1,1,1,-.75),part(cyl(.03,.03,.2,6),'#15171c',0,-.6,.2,1,1,1,.82)];
// the first aid case, hanging from the hand
const kitP=()=>[part(bx(.2,.4,.56),'#12906a',0,-.95,.02),part(bx(.05,.05,.24),'#20262e',0,-.71,.02),part(bx(.215,.24,.08),'#ffffff',0,-.95,.02),part(bx(.215,.08,.24),'#ffffff',0,-.95,.02)];
function person(kind,x,z,o={}){BN=[];SEG=kind=='me'?1:SEG0; // the player is always close to the camera, so keep full detail
 const g=new T.Group(),k=o.size||1,sk=o.skin||pick(SK),sch=o.sch||0,fem=o.fem!=null?!!o.fem:!!o.scarf||(kind=='student'&&R()<.45),scf=o.scarf||(fem&&kind!='me'&&kind!='player'&&R()<.72?pick(['#d9cbb8','#2f3d57','#8a5560','#d6d6d0','#46564c','#6b4a3a']):0),raw=o.top||(sch?COL[sch]:'#55637d'),top=kind=='guard'||o.style=='nurse'?raw:mute(raw,kind=='me'||kind=='player'?.12:kind=='bully'?.25:.38),leg=o.leg||pick(['#27334a','#33425e','#3a3a40','#4f4537','#2c2f33']),hair=o.hairc||pick(HR),shoe=o.shoe||pick(['#dcdcd6','#202227','#5a2f26']),J=dark(top,.72),st=o.style||(kind=='guard'?'shirt':kind=='me'||kind=='player'?'hoodie':fem?'tunic':pick(['jacket','hoodie','tee','jacket'])),inner=o.style?'#d8d5cc':pick(['#d8d5cc','#8e949c','#2c2f36']),bd=new T.Group();g.add(bd);
 const T0=[part(lat([[.02,-.12],[.3,-.12],[.325,0],[.3,.18],[.3,.32],[.36,.58],[.41,.82],[.385,.98],[.27,1.09],[.13,1.15],[.02,1.15]],22),top,0,0,0,1,1,.62),part(cyl(.115,.14,.26,14),sk,0,1.17,.01)];
 for(const e of[-1,1])T0.push(part(sph(.165,14,10),top,e*.36,.95,0,1,.95,.92));
 if(st=='jacket')T0.push(part(lat([[.05,.2],[.31,.24],[.368,.58],[.4,.84],[.2,1.09]],22),inner,0,0,.012,.42,1,.63),part(lat([[.17,1.05],[.2,1.12],[.165,1.19]],16),J,0,0,0,1,1,.9),part(bx(.035,.9,.03),J,-.15,.6,.235,1,1,1,-.06),part(bx(.035,.9,.03),J,.15,.6,.235,1,1,1,-.06));
 if(st=='hoodie')T0.push(part(TG(.17,.07,8,18),J,0,1.1,-.03,1.05,1,1.1,1.35),part(sph(.2,12,9),J,0,1.02,-.17,1,.85,.6),part(bx(.4,.2,.05),J,0,.3,.185),part(cyl(.012,.012,.26,5),'#e8e6df',-.06,.95,.235,1,1,1,-.15),part(cyl(.012,.012,.26,5),'#e8e6df',.06,.95,.235,1,1,1,-.15));
 if(st=='shirt')T0.push(part(bx(.06,.62,.02),'#0e1626',0,.72,.24,1,1,1,-.1),part(bx(.17,.12,.03),'#d7b13a',-.2,.86,.235),part(bx(.17,.07,.03),'#dfe3e8',.2,.86,.235),part(cyl(.335,.335,.09,20),'#0c0f16',0,.02,0,1,1,.63),part(bx(.12,.16,.1),'#0c0f16',.34,.02,.06),part(bx(.16,.03,.2),'#d7b13a',-.36,1.1,0),part(bx(.16,.03,.2),'#d7b13a',.36,1.1,0));else T0.push(part(cyl(.332,.328,.07,20),J,0,.02,0,1,1,.63));
 // white tunic with a V neck, green edges, a green cross, a pocket and a stethoscope
 if(st=='nurse'){const G='#12906a';T0.push(part(lat([[.35,-.2],[.345,-.1],[.325,.05]],22),top,0,0,0,1,1,.7),part(lat([[.357,-.24],[.352,-.18]],22),G,0,0,0,1,1,.7),part(bx(.05,.3,.03),G,-.075,.99,.215,1,1,1,-.3,0,.42),part(bx(.05,.3,.03),G,.075,.99,.215,1,1,1,-.3,0,-.42),part(bx(.17,.055,.03),G,.19,.78,.24),part(bx(.055,.17,.03),G,.19,.78,.24),part(bx(.42,.13,.03),G,0,.72,-.262),part(bx(.13,.42,.03),G,0,.72,-.262),part(bx(.17,.15,.03),'#dfe8e6',-.19,.42,.225),part(TG(.17,.022,6,20),'#20262e',0,1.07,.02,1,1.1,1,1.3),part(cyl(.016,.016,.36,6),'#20262e',-.12,.85,.265,1,1,1,-.1),part(cyl(.045,.045,.03,12),'#b9c2c9',-.12,.66,.285,1,1,1,1.57))}
 if(st=='tee')T0.push(part(TG(.14,.025,6,18),J,0,1.1,.01,1,1,1,1.45));
 if(st=='tunic')T0.push(part(lat([[.47,-.72],[.42,-.45],[.36,-.15],[.315,.05]],22),top,0,0,0,1,1,.7));
 T0.push(part(lat([[.02,-.24],[.27,-.22],[.325,-.08],[.31,.02]],20),leg,0,0,0,1,1,.64));
 if(o.box)T0.push(part(bx(1,1.02,.78),'#1f56b5',0,.72,-.66),part(bx(1.02,.12,.8),'#fbdc55',0,1.17,-.66),part(bx(1.02,.06,.8),'#163f88',0,.24,-.66),part(bx(.09,.9,.05),'#14213a',-.2,.62,.235),part(bx(.09,.9,.05),'#14213a',.2,.62,.235));
 if(o.bag){const b=o.bag;T0.push(part(sph(.3,14,12),b,0,.66,-.33,.98,1.3,.62),part(sph(.2,12,10),dark(b,.78),0,.47,-.5,1,.85,.5),part(cyl(.03,.03,.12,8),dark(b,.6),0,1.06,-.32,1,1,1,0,1.57));for(const e of[-1,1])T0.push(part(TG(.34,.034,6,16,3.3),dark(b,.62),e*.235,.72,-.05,.8,1.05,1,0,1.62,1.57))}
 const tor=bone(T0,bd,0,1.62,0);
 // head: painted face + hair, scarf or cap
 const H0=[];if(!scf)for(const e of[-1,1])H0.push(part(sph(.062,10,8),sk,e*.255,.345,-.01,.45,1.15,.8));
 if(scf)H0.push(part(SG(.345,26,18,0,6.2832,0,1.42),scf,0,.36,-.055,.93,1.04,1.02,-.58),part(SG(.345,26,16,3.24,2.94,1.0,1.55),scf,0,.36,-.045,.93,1.06,1.02),part(lat([[.44,-.17],[.36,-.03],[.265,.08],[.235,.18]],24),scf,0,0,-.01,1,1,.78),part(TG(.262,.035,8,26),dark(scf,.88),0,.345,.055,.93,1.24,1,.06));
 else if(o.helmet)H0.push(part(SG(.36,26,16,0,6.2832,0,1.62),o.helmet,0,.42,-.04,.95,1,1.06,-.2),part(TG(.335,.035,8,26),'#14213a',0,.4,-.02,.96,1.06,1,1.38),part(sph(.29,16,12),hair,0,.31,-.07,.93,.95,.86),part(bx(.03,.36,.03),'#14213a',-.25,.2,.02),part(bx(.03,.36,.03),'#14213a',.25,.2,.02));
 else if(o.cap&&!o.hat)H0.push(part(SG(.325,24,14,0,6.2832,0,1.32),o.cap,0,.43,-.04,.93,1,1.02,-.24),part(cyl(.25,.25,.025,20),dark(o.cap,.8),0,.575,.2,.9,1,1.15,.12),part(sph(.29,16,12),hair,0,.31,-.07,.93,.95,.86));
 else{const sty=o.sty??(fem?3:R()*3|0);if(o.hat&&sty!=4)H0.push(part(sph(.29,16,12),hair,0,.31,-.07,.93,.95,.86));else if(sty!=4)H0.push(part(SG(.318,24,14,0,6.2832,0,1.36),hair,0,.4,-.045,.92,1.02,1.02,-.5),part(sph(.29,18,12),hair,0,.34,-.085,.95,.96,.86));
  if(sty==1&&!o.hat)for(let i=0;i<34;i++){const y=1-i/34*.95,a=i*2.4,q=Math.sqrt(1-y*y);H0.push(part(new T.IcosahedronGeometry(.085,1),i%3?hair:dark(hair,1.35),Math.cos(a)*q*.28,.42+y*.27,-.05+Math.sin(a)*q*.28))}
  if(sty==2&&!o.hat)for(let i=0;i<9;i++)H0.push(part(sph(.09,8,6),i%2?hair:dark(hair,1.3),-.2+i*.05,.66+Math.sin(i*.4)*.03,.12,.7,.7,2,-.35));
  if(sty==3)H0.push(part(sph(.3,18,14),hair,0,.1,-.17,.98,1.5,.5),part(sph(.13,12,10),hair,-.24,.16,-.02,.55,1.9,.9),part(sph(.13,12,10),hair,.24,.16,-.02,.55,1.9,.9))}
 if(st=='nurse')H0.push(...(fem?[part(bx(.36,.17,.05),'#ffffff',0,.7,.1,1,1,1,-.35),part(bx(.1,.03,.02),'#12906a',0,.705,.13,1,1,1,-.35),part(bx(.03,.1,.02),'#12906a',0,.705,.13,1,1,1,-.35)]:[part(SG(.33,24,14,0,6.2832,0,1.36),'#12906a',0,.41,-.045,.93,1.03,1.03,-.42)]));
 // a hat goes over hair or headscarf
 if(o.hat){const C=o.cap,w=scf?1.1:1,B=o.hat==2?-1:1;
  if(o.hat<3)H0.push(part(SG(.325,24,14,0,6.2832,0,1.32),C,0,.43,-.04,.93*w,w,1.02*w,-.24*B),part(cyl(.22,.22,.035,20),dark(C,.72),0,B<0?.47:.535,B<0?-.31:.27,1.02*w,1,1.05*w,.34*B),part(sph(.035,8,6),dark(C,.8),0,.755*w,-.06));
  if(o.hat==3)H0.push(part(SG(.335,24,14,0,6.2832,0,1.4),C,0,.43,-.045,.93*w,1.08*w,1.03*w,-.3),part(TG(.302,.05,8,26),dark(C,.82),0,.475,-.02,.95*w,1.03*w,1.1,1.3));
  if(o.hat==4)H0.push(part(cyl(.235,.315,.25,24),C,0,.655,-.03,.95*w,1,w),part(cyl(.315,.47,.13,24),dark(C,.86),0,.5,-.02,.93*w,1,w))}
 if(o.eyes){const F=o.eyes==2?'#0c0d11':'#23252c';for(const e of[-1,1])H0.push(o.eyes==2?part(sph(.078,14,10),F,e*.105,.385,.262,1,.8,.3):part(TG(.068,.0095,6,22),F,e*.105,.385,.285),part(bx(.012,.018,.27),F,e*.235,.4,.14,1,1,1,0,0));H0.push(part(bx(.06,.014,.014),F,0,.4,.29))}
 const head=new T.Group();head.position.set(0,1.27,.02);head.scale.setScalar(.88);tor.add(head);const fm=new T.Mesh(headG,lightPerson(faceOf(sk,o.angry?1:0,kind=='me'||o.skin?0:R()<.45?1:0,fem?1:0)));fm.position.set(0,.36,0);fm.userData.face=kind!='me';fm.castShadow=true;head.add(fm);bone(H0,head,0,0,0);
 const bare=st=='tee'||st=='nurse',fc=bare?sk:top;
 const arm=e=>{const a=bone([part(lat([[.015,.08],[.12,.06],[.142,-.06],[.13,-.3],[.112,-.56],[.02,-.6]],14),top),...(bare?[part(lat([[.108,-.3],[.1,-.5],[.092,-.6]],12),sk)]:[])],tor,e*.44,.96,0),f=bone([part(lat([[.02,.05],[.108,.02],[.112,-.12],[.092,-.34],[.078,-.48],[.02,-.5]],14),fc),...(bare?[]:[part(cyl(.088,.088,.07,14),J,0,-.45,0)]),...handP(sk,e),...(kind=='guard'&&e>0?batP():[]),...(o.kit&&e<0?kitP():[])],a,0,-.57,0);return[a,f]};
 const legs=e=>{const a=bone([part(lat([[.02,.1],[.17,.07],[.195,-.08],[.175,-.38],[.135,-.72],[.02,-.8]],16),leg)],bd,e*.165,1.56,0),f=bone([part(lat([[.02,.06],[.13,.03],[.138,-.16],[.115,-.42],[.1,-.66],[.115,-.72],[.02,-.72]],16),leg),part(sph(.13,14,10),shoe,0,-.73,.06,.82,.62,1.75),part(sph(.11,12,8),shoe,0,-.68,-.05,.9,.8,.95),part(cyl(.14,.14,.045,18),shoe=='#dcdcd6'?'#f4f4f0':'#d9d6cc',0,-.8,.06,.8,1,1.7)],a,0,-.76,0);return[a,f]};
 const[la,lf]=arm(-1),[ra,rf]=arm(1),[ll,ls]=legs(-1),[rl,rs]=legs(1);
 skin(g);g.scale.setScalar(k*.8);g.position.set(x,H(x,z),z);sc.add(g);
 const c={y:H(x,z),kind,sch,fem,g,bd,tor,head,J:[la,lf,ra,rf,ll,ls,rl,rs],pz:new Float32Array(14),x,z,ry:R()*6,sp:0,ph:R()*6,hp:o.hp||4,max:o.hp||4,atk:0,mv:0,cd:1,hurt:0,down:0,stun:0,blk:0,kx:0,kz:0,home:{x,z},tx:x,tz:z,wait:R()*3,side:0,stuck:0,size:k,name:o.name,dmg:o.dmg||6,st:o.st||'wander',tag:o.tag,jh:0};
 if(kind!='me'){const b=new T.Mesh(new T.PlaneGeometry(1.5,.17),new T.MeshBasicMaterial({color:0xff3d4d}));b.position.y=3.75;b.visible=false;g.add(b);c.bar=b}
 if(kind=='player')nameOver(c,o.name);
 SEG=SEG0;people.push(c);return c}
// a name above a head means a real player. In the Loup-Garou circle the others get a number
function nameOver(c,t){if((c.over||'')==(t||''))return;c.over=t;if(c.plate){c.g.remove(c.plate);c.plate.material.map.dispose();c.plate.material.dispose();c.plate=null}if(!t)return;const s=c.plate=new T.Sprite(new T.SpriteMaterial({map:tex(256,64,q=>{q.font='900 40px Nunito,Arial';q.textAlign='center';q.lineWidth=9;q.strokeStyle='#14213a';q.strokeText(t,128,46);q.fillStyle='#fff';q.fillText(t,128,46)})}));s.scale.set(2.8,.7,1);s.position.y=4.15;c.g.add(s)}
// speech bubbles
// a green sign over the head of whoever is speaking
let talkTex;function talks(c,on){if(!c||!on&&!c.talk)return;if(!c.talk){talkTex=talkTex||tex(64,64,q=>{q.fillStyle='#19a866';q.beginPath();q.arc(32,32,29,0,7);q.fill();q.strokeStyle='#fff';q.lineWidth=5;q.stroke();q.fillStyle='#fff';for(const[x,h]of[[18,16],[29,32],[40,22]])q.fillRect(x,32-h/2,6,h)});c.talk=new T.Sprite(new T.SpriteMaterial({map:talkTex}));c.talk.scale.set(.8,.8,1);c.talk.position.y=4.85;c.g.add(c.talk)}c.talk.visible=on}
const says=[];function say(c,t,d=2.2){if(c.bub){c.g.remove(c.bub.m);c.bub.m.material.map.dispose();c.bub.m.material.dispose();says.splice(says.indexOf(c.bub),1)}const m=new T.Sprite(new T.SpriteMaterial({depthTest:false,map:tex(512,112,g=>{g.font='900 38px Nunito,Arial';const w=Math.min(500,g.measureText(t).width+44);g.fillStyle='#fffdf6';g.strokeStyle='#14213a';g.lineWidth=5;const x=256-w/2;g.beginPath();g.moveTo(x+18,6);g.arcTo(x+w,6,x+w,84,18);g.arcTo(x+w,84,x,84,18);g.lineTo(272,84);g.lineTo(256,106);g.lineTo(242,84);g.arcTo(x,84,x,6,18);g.arcTo(x,6,x+w,6,18);g.closePath();g.fill();g.stroke();g.fillStyle='#14213a';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,47,470)})}));m.scale.set(6.4,1.4,1);m.position.y=4.7;m.renderOrder=9;c.g.add(m);c.bub={m,c,t:d};says.push(c.bub)}
const ME={top:'#d9531e',leg:'#26324d',bag:'#14213a',hp:100},me=person('me',D.d0.x,D.d0.z,ME);
// swap the player's body for the chosen one, keeping the same object everywhere else
const wear=(code,sch,g,hj)=>{const a=parseAvatar(code)||newAvatar(()=>.4,g),c=i=>CLOTH[i][1];return{fem:g=='f'?1:0,scarf:g=='f'&&hj?c(a.scarf):0,size:HEIGHTS[a.height],skin:SKIN[a.skin][1],hairc:HAIR[a.hairc][1],sty:a.hair,hat:a.hat,cap:a.hat?c(a.hatc):0,eyes:a.eyes,style:['hoodie','jacket','tee','tunic'][a.style],top:a.top?c(a.top-1):COL[sch],leg:c(a.leg),shoe:c(a.shoe),bag:a.bag?c(a.bag-1):0}};
function dress(){const n=person('me',me.x,me.z,wear(S.av,S.sch,S.g,S.hj));people.splice(people.indexOf(n),1);sc.remove(me.g);me.g.traverse(undress);for(const k of['g','bd','tor','head','J','pz','fem','size'])me[k]=n[k];me.shw=undefined}
const by=(id,s=4,o=2)=>[D[id].x+D[id].nx*o-D[id].nz*s,D[id].z+D[id].nz*o+D[id].nx*s];
/* people stand on the ground at their own height: c.y */
const FRIEND={Amine:{top:'#19a866'},Yacine:{top:'#f2b01e',cap:'#d81f33'},Lina:{top:'#7a4fd6',scarf:'#f4d9c6'}},amine=person('friend',...by('ai',6,3),{name:'Amine',top:'#19a866',st:'idle'}),yac=person('friend',SPOT.gate.x,SPOT.gate.z,{name:'Yacine',top:'#f2b01e',cap:'#d81f33',st:'idle'}),lina=person('friend',...by('lib',3,5),{name:'Lina',top:'#7a4fd6',scarf:'#f4d9c6',st:'idle'});
const cop={top:'#1b2a49',leg:'#1b2a49',cap:'#1b2a49',angry:1};
const guards=[person('guard',...by('dir',7,3),cop),person('guard',40,-6,cop),person('guard',-95,-30,cop)];
// guards at every main gate. o points out of the gate
const post=(d,s,f)=>{const x=d.g[0]+d.o[0]*f-d.o[1]*s,z=d.g[1]+d.o[1]*f+d.o[0]*s,c=person('guard',x,z,{...cop,st:'post'});c.dm=d.n;c.face=Math.atan2(d.o[0],d.o[1]);c.ry=c.face;c.rt=field(nearest(x,z));guards.push(c)};
for(const d of DM){post(d,2.2,1.4);if(RES[d.n].s.length)post(d,-2.2,-1.6)}
// paths inside a residence are only for the people who live there
const ND=G.map(g=>{const d=dormAt(g[0],g[1]);return d?RES[d.n].g||0:0}),mayGo=(c,i)=>c.kind!='student'||!ND[i]||ND[i]==(c.fem?'f':'m');
const CORE=G.map((g,i)=>i).filter(i=>Math.hypot((G[i][0]-10)/190,(G[i][1]-20)/170)<1);
// students come one per frame on the title screen, so that the first picture does not wait for them. Online they come from the server
let unborn=14;const birth=()=>{const i=--unborn,n=pick(CORE);person('student',G[n][0]+R()*2,G[n][1]+R()*2,{sch:['ai','math','cyber','nano','auto'][i%5],bag:R()<.6?pick(['#14213a','#7a2230','#2c4a6e','#4b5a3a']):0}).node=n}
for(const c of people)if(c.kind=='student'&&!mayGo(c,c.node)){const n=c.node=pick(CORE.filter(i=>!ND[i]));c.x=G[n][0];c.z=G[n][1];c.home={x:c.x,z:c.z}}
const crew=(x,z,o={})=>person('bully',x,z,Object.assign({top:'#c21d30',leg:'#1d1d24',angry:1,hp:6,cap:R()<.5?'#1d1d24':0},o));
for(const[x,z]of[[186,42],[190,46],[-196,28],[128,-166]])crew(x,z);
/* ---------- THINGS TO USE: soda machines, bins to hide in, kiosk, bikes ---------- */
const spotBy=(id,s,o)=>{if(id=='lib'){o+=13;s*=1.3}else if(id=='aud'){o+=4;s*=1.2}else if(D[id].n.startsWith('Mahelma')){s=Math.sign(s)*Math.min(18,Math.abs(s)*2.3);o-=4}else{s*=1.45;o-=1.6}const[x,z]=by(id,s,o);return{x,z,ry:Math.atan2(D[id].nx,D[id].nz)}},USE=[];
const thing=(t,p,f)=>{const g=new T.Group();g.position.set(p.x,H(p.x,p.z),p.z);g.rotation.y=p.ry||0;f(g);sc.add(g);const u={t,x:p.x,z:p.z,g,ry:p.ry};USE.push(u);return u};
// every machine is a copy of one model, and so is every bin: drawn like the benches, one draw for those near each other. They are big and bright: seen as far as the fog, as before
const copies=(ge,L)=>chunk(ge,new T.MeshLambertMaterial({vertexColors:true}),L.map(u=>[u.x,u.z,u.ry]),(m,p)=>{m.position.set(p[0],H(p[0],p[1]),p[1]);m.rotation.y=p[2]},{far:800});
copies(merge([part(bx(1.3,2.7,1),'#b3202c',0,1.35,0),part(bx(.8,1.5,.1),'#dff1f7',-.12,1.6,.5),part(bx(.18,.5,.1),'#ffd23c',.45,1.6,.5),part(bx(.8,.25,.1),'#1a1d26',-.1,.5,.5)]),[['ai',-5],['math',5],['cyber',5],['nano',5],['auto',5],['lib',-6],['resto',5],['d0',-6],['dorm',-6]].map(([id,s])=>{const p=spotBy(id,s,-1.2);lowBox(p.x,p.z,1.3,1.3);return thing('soda',{...p,x:p.x+D[id].nx*.4,z:p.z+D[id].nz*.4},()=>{})}));
copies(merge([part(bx(2.4,1.7,1.5),'#2f6b4a',0,.95,0),part(bx(2.5,.14,1.6),'#24543a',0,1.86,-.05,1,1,1,-.08),...[-.9,.9].map(e=>part(bx(.25,.25,.25),'#1a1d26',e,.12,.5))]),[['ai',9],['math',-8],['cyber',-8],['nano',-7],['auto',-7],['lib',9],['aud',9],['resto',-8],['d0',8],['dorm',8],['dir',-8],['d1',8],['d2',8],['d3',8],['d4',8]].map(([id,s])=>{const p=spotBy(id,s,-.8);lowBox(p.x,p.z,2,1.6);return thing('hide',p,()=>{})}));
const arena=createArena({T,scene:sc,part,merge,cyl,box:bx,tex,height:H,glow,still:calm});arenaSolids().forEach(addSolid);
const stall=createKiosk({T,part,merge,box:bx,cyl,tex}),stallAt=kioskAt(HOUSES);thing('shop',stallAt,stall.build);lowBox(stallAt.x,stallAt.z,3.8,3);
// he stands behind the counter, alone and online, and looks at whoever comes to buy
const seller=person('friend',stallAt.x,stallAt.z,{name:KIOSK.seller,top:'#f4f1ea',leg:'#3b4252',cap:'#d9531e',st:'seller',skin:SK[1]});seller.ry=stallAt.ry;seller.met=0;
const lids=stall.eyelids(SK[1]),bed={x:stallAt.x+Math.sin(stallAt.ry)*stall.bed.front+Math.cos(stallAt.ry)*stall.bed.side,z:stallAt.z+Math.cos(stallAt.ry)*stall.bed.front-Math.sin(stallAt.ry)*stall.bed.side};lids.visible=false;seller.head.add(lids);
const atShop=()=>kioskOpen(S.t)&&atKiosk(stallAt,me);
// at night the kiosk is closed and he sleeps at its corner
function bedtime(dt){const sleeps=mode!='title'&&!trying&&!kioskOpen(S.t);if(sleeps!=!!seller.asleep){seller.asleep=sleeps;stall.open(!sleeps);lids.visible=sleeps;const p=sleeps?bed:stallAt;seller.x=p.x;seller.z=p.z;seller.y=H(p.x,p.z);seller.ry=stallAt.ry+(sleeps?Math.PI:0);seller.down=sleeps?1:0;seller.act=0;seller.met=0;seller.snore=0}
 if(sleeps&&(seller.snore-=dt)<0&&dist(seller,me)<16){seller.snore=2.6;word(KIOSK.snore,bed.x+Math.sin(stallAt.ry)*2.2,seller.y+1.5,bed.z+Math.cos(stallAt.ry)*2.2)}return sleeps}
function selling(dt){const now=performance.now(),real=Math.max(0,now-(seller.at||now))/1000;seller.at=now; // eating takes as long on a slow phone
 if(!bedtime(dt)){const near=mode!='title'&&atKiosk(stallAt,me)&&!me.down,a=near?Math.atan2(me.x-seller.x,me.z-seller.z):stallAt.ry;turn(seller,a,dt*4);seller.sp=0;seller.wave=Math.max(0,(seller.wave||0)-dt);seller.act=seller.wave?ACT.gave:0;if(near&&!seller.met&&(mode=='play'||mode=='online'))say(seller,KIOSK.hello,2.4);if(near)seller.met=20;else seller.met=Math.max(0,seller.met-dt)}
 me.eat=Math.max(0,(me.eat||0)-real);me.full=Math.max(0,(me.full||0)-real)}
const bought=id=>{if(ensia.dispensed(id))return;const s=SNACKS.find(s=>s.id==id);if(!s)return;me.eat=EAT_TIME;me.full=EAT_EVERY;me.snack=EATING[id];seller.wave=1.2;say(seller,s.line,2.4);beep(760,.09,'triangle',.1);toast(`${s.icon} ${s.name}. Saha!`)};
const bikeG=(g,col='#c8481c')=>{const tube=(x0,y0,z0,x1,y1,z1,c=col,w=.045)=>{const A=new T.Vector3(x0,y0,z0),B=new T.Vector3(x1,y1,z1),m=new T.Mesh(cyl(w,w,A.distanceTo(B),8),mat(c));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());m.castShadow=true;g.add(m)};
 for(const z of[-1.02,1.02]){const w=new T.Group();w.position.set(0,.62,z);w.userData.w=1;const t=new T.Mesh(new T.TorusGeometry(.56,.055,8,28),mat('#17191d')),r=new T.Mesh(new T.TorusGeometry(.5,.022,6,28),mat('#c9ced6'));for(const q of[t,r]){q.rotation.y=Math.PI/2;q.castShadow=true;w.add(q)}for(let i=0;i<5;i++){const s=box(.014,1,.014,'#b9bec6',0,0,0,w,0);s.rotation.x=i*.628}g.add(w)}
 tube(0,.62,-1.02,0,1.32,-.42);tube(0,.62,-1.02,0,.6,-.12);tube(0,.6,-.12,0,1.42,-.5);tube(0,.6,-.12,0,1.28,.62);tube(0,1.32,-.42,0,1.42,.6);tube(0,.62,1.02,0,1.62,.55,'#c9ced6');tube(-.42,1.72,.42,.42,1.72,.42,'#22252b',.035);tube(0,1.6,.56,0,1.72,.42,'#22252b');for(const e of[-1,1]){tube(e*.42,1.72,.42,e*.42,1.7,.2,'#111',.05);tube(e*.1,.6,-.12,e*.12,.36,.02,'#c9ced6',.03);box(.2,.05,.24,'#17191d',e*.22,.34,.02,g)}const st=new T.Mesh(sph(.16),mat('#17191d'));st.scale.set(.85,.4,1.5);st.position.set(0,1.5,-.55);g.add(st)};
const oneMesh=g=>{g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),L=[],del=[];g.traverse(m=>{if(m.isMesh){const e=m.geometry.clone();e.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));L.push({g:e,c:m.material.color});del.push(m)}});for(const m of del)m.parent.remove(m);const q=new T.Mesh(merge(L),new T.MeshLambertMaterial({vertexColors:true}));q.castShadow=true;return q};
const bikeMesh=c=>{const g=new T.Group();bikeG(g,c);const W=g.children.filter(w=>w.userData.w),out=new T.Group();for(const w of W){g.remove(w);const z=w.position.clone();w.position.set(0,0,0);const m=oneMesh(w);m.position.copy(z);m.userData.w=1;out.add(m)}out.add(oneMesh(g));return out},raceBike=(()=>{let b;return()=>(b||(b=bikeMesh('#f2b01e'))).clone()})(),standBike=bikeMesh('#c8481c');
const bikes=createBikes({lent:()=>{const g=raceBike();sc.add(g);return{x:0,z:0,g}},things:bikeStands(HOUSES).map(p=>thing('bike',p,g=>g.add(...standBike.clone().children))),me,height:H});
chunk(parkBench({part,merge,box:bx,cyl}),new T.MeshLambertMaterial({vertexColors:true}),BENCHES.map(c=>[c.x,c.z,c.ry]),(m,p)=>{m.position.set(p[0],H(p[0],p[1]),p[1]);m.rotation.y=p[2]},{far:130});for(const b of BENCHES)lowBox(b.x,b.z,BENCH.w,BENCH.d);
chunk(stoneTable({part,merge,cyl}),new T.MeshLambertMaterial({vertexColors:true}),TABLES.map(t=>[t.x,t.z]),(m,p)=>m.position.set(p[0],H(p[0],p[1]),p[1]),{far:130});tableSolids().forEach(addSolid);
// me.sit: my place on a bench
const benchNear=()=>{const i=freeSpot(me,people.filter(p=>p!=me&&(p.act==ACT.bench||p.act==ACT.dine)).map(p=>SEATS.findIndex(c=>dist(c,p)<.5)),undefined,SEATS);return i>=0&&['Sit',()=>net?net.bench():sitOn(i)]},sitOn=i=>{const c=SEATS[i];me.sit=c||null;if(!c)return;lock=null;yaw=c.ry+Math.PI;beep(300,.07,'sine',.07);if(!net){me.x=c.x;me.z=c.z;me.ry=c.ry;me.sp=me.kx=me.kz=0}},standUp=()=>{const c=me.sit;if(!c)return;put(beforeBench(c));beep(380,.07,'sine',.07)};
/* ---------- SONEX RIDERS: a blue bike under them, a box on their back, a package from hand to hand ---------- */
const rideG=bikeMesh('#1f56b5');
const sonexT=tex(256,64,g=>{g.fillStyle='#1f56b5';g.fillRect(0,0,256,64);g.translate(8,14);g.scale(.181,.151);g.translate(-396,0);g.fillStyle='#fff';g.fill(new Path2D(LOGO))}),sonexM=new T.MeshLambertMaterial({map:sonexT,side:T.DoubleSide}),sonexG=new T.PlaneGeometry(.88,.22);
const packG=merge([part(bx(.62,.46,.44),'#e9edf5'),part(bx(.64,.09,.46),'#1f56b5',0,.08,0),part(bx(.08,.47,.45),'#fbdc55')]),packM=new T.MeshLambertMaterial({vertexColors:true});
const RIDER={top:'#1f56b5',leg:'#1b2233',helmet:'#2a63c4',box:1,fem:0};
const newRider=()=>{const c=person('friend',0,0,RIDER);c.st='courier';for(const[x,z,r]of[[0,-1.06,Math.PI],[-.51,-.66,-Math.PI/2],[.51,-.66,Math.PI/2]]){const m=new T.Mesh(sonexG,sonexM);m.position.set(x,.72,z);m.rotation.y=r;if(x)m.scale.x=.8;c.tor.add(m)}c.bike=rideG.clone();c.bike.scale.setScalar(1.25);c.g.add(c.bike);return c};
// a man and a woman, the same two on every phone
const nurseG=bikeMesh('#f3f7f6'),newNurse=n=>{const c=person('friend',0,0,{...medicLook(n),helmet:'#2f9e63'});c.nurse=1;c.bike=nurseG.clone();c.bike.scale.setScalar(1.25);c.g.add(c.bike);return c};
const medicLook=n=>({top:'#f3f7f6',leg:'#e6eeec',shoe:'#f4f4f0',style:'nurse',fem:n%2,sty:n%2?3:0,kit:n%2});
const doorMarks=createDoorMarks({T,scene:sc,doors:HOUSES,height:H,still:calm,built:k=>k in INSIDES}),groundsOf=Object.fromEntries(HOUSES.map(d=>[d.key,dormAt(d.x,d.z)?.n])),mayGoIn=k=>!groundsOf[k]||mayEnter(groundsOf[k],S.g),
 // the button pulses only when the door would really open
 callIn=a=>$('ba').classList.toggle('call',!!a&&a[0]=='Enter'&&!gates.closed()&&!(net?orderAt():tr>0));
const eatery=createRestaurants({T,scene:sc,part,merge,box:bx,cyl,list:RESTAURANTS,doors:HOUSES,seats:SEATS,me,height:H,person,drop:c=>drop(c),turn:(...a)=>turn(...a),say,toast:t=>toast(t),beep:(...a)=>beep(...a),choice:(...a)=>choice(...a),net:()=>net,cash:()=>S.cash,pay(n){S.cash-=n;save()},heal(n){hp=Math.min(100,hp+n)}});
const rooms=createRooms({T,scene:sc,part,merge,box:bx,cyl,tex,doors:HOUSES,insides:INSIDES,colour:k=>COL[k]||eatery.colour(k)||COL[/^r/.test(k)?'resto':/^d\d/.test(k)?'dorm':'dir']});
const vans=createVans({T,scene:sc,part,merge,box:bx,cyl,tex,height:H,ear:()=>me,audio:()=>ac,far:by3(60,80,105)});
// two dogs. Alone they live here, online on the server
const dogs=createDogBodies({T,scene:sc,part,merge,box:bx,cyl,sph,height:H,ear:()=>me,audio:()=>ac,far:by3(60,75,90),calm,on:()=>ambience.on,fur:by3(0,5,12),eye:()=>cam.position});let pack=null,growled=0;const packBody=new Map();
function dogStep(dt){if(!net&&mode=='play'){if(!pack){let n=0;pack=createDogs(FW,R,()=>++n);for(const d of pack.dogs)packBody.set(d.id,dogs.add(d.kind))}
  for(const{dog}of pack.step(dt,me.hide||me.held||inRoom(me.z)?[]:[{body:me,bite:!me.sit&&!me.safe&&lift(me)<.8}])){word(pick(DOG_WORDS.bite),me.x,me.y+4.4,me.z);hurtMe(BATTED,packBody.get(dog.id))}
  for(const d of pack.dogs)Object.assign(packBody.get(d.id),{x:d.body.x,z:d.body.z,ry:d.body.ry,sp:d.body.sp,act:d.act})}
 if(mode=='play'||mode=='online')for(const d of dogs.dogs)if(d.act==DOG.growl&&dist(d,me)<10&&performance.now()>growled){growled=performance.now()+12e3;toast(DOG_WORDS.warn)}
 dogs.step(dt,yaw);arena.step(dt,me);boutUi.frame()}
// somebody moved by the server starts to punch, or gets up
function acts(c){if(c.act!==c.was){if(c.was==ACT.down){c.hp=c.max;wake(c)}c.was=c.act;if(c!=me)startKick(c,c.act)}
 const ko=c.act==ACT.down&&!c.fly;if(ko){c.treated=people.some(m=>m.act==ACT.press&&dist(m,c)<2.6);if(c.landed&&c.g.visible){beep(60,.12,'sawtooth');for(let i=0;i<5;i++)pop(c.x+Math.sin(i*1.26)*1.1,c.y+.25,c.z+Math.cos(i*1.26)*1.1,'#cdbfa6')}}if(ko&&!c.stars){c.stars=new T.Mesh(starG,starM);c.g.add(c.stars)}if(c.stars){c.stars.visible=ko;if(ko){c.stars.position.set(0,1.15+Math.sin(performance.now()/250)*.06,-1.5+(c.slide||0));c.stars.rotation.y=performance.now()/330}}}
const starG=merge([0,1,2,3].map(i=>part(new T.OctahedronGeometry(.16),i%2?'#ffd23c':'#fff2a8',Math.sin(i*1.571)*.7,0,Math.cos(i*1.571)*.7))),starM=new T.MeshBasicMaterial({vertexColors:true});
// comic words, drawn once each and kept
const wordM=new Map(),words=[];function word(t,x,y,z,big){let m=wordM.get(t);if(!m)wordM.set(t,m=tex(256,96,g=>{g.translate(128,50);g.rotate(-.09);g.font='900 58px "Lilita One",Nunito,Arial';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=16;g.strokeStyle='#14213a';g.strokeText(t,0,0,232);g.fillStyle='#ffd23c';g.fillText(t,0,0,232)}));const s=new T.Sprite(new T.SpriteMaterial({map:m,depthTest:false,transparent:true}));s.position.set(x,y,z);sc.add(s);words.push({s,t:.9,k:big?1.7:1.1})}
function wordStep(dt){for(let i=words.length;i--;){const w=words[i];w.t-=dt;const k=w.k*Math.min(1,(.9-w.t)*9+.2);w.s.scale.set(3.2*k,1.2*k,1);w.s.position.y+=dt*1.6;w.s.material.opacity=clamp(w.t*4,0,1);if(w.t<0){sc.remove(w.s);w.s.material.dispose();words.splice(i,1)}}}
// after pose(): the bike under the rider or parked beside, the package in the hands of whoever has it
function gear(c,dt){const tray=eatery.tray(c.act),bite=tray||stall.snack(c.act);if(bite&&!c.food){c.food=new T.Mesh(bite,stall.material);c.food.castShadow=true;c.tor.add(c.food)}if(c.food){c.food.visible=!!bite;if(bite){c.food.geometry=bite;const m=Math.max(0,Math.sin(performance.now()/420));c.food.position.set(0,.66+m*.2,.66-m*.12);c.food.rotation.x=.35;if(tray){c.food.position.set(0,.6,.78);c.food.rotation.x=0}}}
 if(c.bike){const on=c.act==ACT.ride,k=Math.min(1,dt*9),b=c.bike;b.position.x+=((on?0:c.nurse?.8:1.35)-b.position.x)*k;if(c.nurse)b.position.z+=((on?0:-1.9)-b.position.z)*k;b.rotation.z+=((on?0:.16)-b.rotation.z)*k;for(const w of b.children)if(w.userData.w&&on)w.rotation.x+=c.sp*dt/.62;const s=on?(H(c.x+Math.sin(c.ry),c.z+Math.cos(c.ry))-H(c.x-Math.sin(c.ry),c.z-Math.cos(c.ry)))/2:0;c.g.rotation.order='YXZ';c.g.rotation.x+=(-Math.atan(s)-c.g.rotation.x)*k}
 const has=c.act==ACT.give||c.act==ACT.hold;if(has&&!c.pack){c.pack=new T.Mesh(packG,packM);c.pack.castShadow=true;c.tor.add(c.pack);c.pack.visible=false}
 if(c.pack){if(has&&!c.pack.visible){c.pack.visible=true;c.pack.position.set(0,.62,c.act==ACT.hold?2.1:.5)}if(!has)c.pack.visible=false;else{const z=c.act==ACT.give?1:.62;c.pack.position.z+=(z-c.pack.position.z)*Math.min(1,dt*7)}}}
// single player: the riders live here. Online they live on the server
const FW={graph:G,height:H,near:cellOf,bump:(c,r)=>bump(c,r),floor:(x,z,f)=>{const y=H(x,z);return f<=y?y:floorOf(cellOf(x,z),x,z,y,f)},blocked:(a,b,x,z)=>cellOf(a,b).some(o=>o.seg&&crosses(o.seg,a,b,x,z)),nearest,residenceAt:dormAt};let fleet=null,bodies=new Map(),order=null;
function deliver(dt){if(!fleet){let n=0;fleet=createFleet(FW,R,()=>++n,1)}
 const who=people.filter(c=>c.kind=='student'&&c.st=='wander'&&!c.inside&&!c.err&&!c.down&&!c.held);for(const c of who)c.npc=true;me.still=me.sp<.1&&!me.ride&&!me.sit;
 for(const{rider,to}of fleet.step(dt,who,[me]))if(to==me&&order&&order.rider==rider){const i=order.item;order=null;hp=Math.min(100,hp+i.health);handed(i,bodies.get(rider.id))}else if(to!=me&&dist(to,me)<30)say(to,pick(['Thank you!','That was fast!','Finally, food!']));
 if(order&&!fleet.riders.includes(order.rider))order=null;
 for(const r of fleet.riders){let c=bodies.get(r.id);if(!c){c=newRider();bodies.set(r.id,c);c.y=H(r.body.x,r.body.z)}const b=r.body;if(Math.hypot(b.x-c.x,b.z-c.z)>4)c.y=H(b.x,b.z);c.x=b.x;c.z=b.z;c.ry=b.ry;c.sp=b.sp;c.act=r.act}
 for(const[id,c]of bodies)if(!fleet.riders.some(r=>r.id==id)){drop(c);bodies.delete(id)}
 for(const c of people)if(c.kind!='friend')c.act=c.hold>0?ACT.hold:c==me&&me.eat&&!me.ride?me.snack:0}
const handed=(i,c)=>{beep(660,.1,'triangle',.1);setTimeout(()=>beep(990,.16,'triangle',.1),110);if(c)say(c,pick(SONEX.riderLines),1.6);const s=net||!i.health?`${i.icon} ${i.name} delivered!`:`${i.icon} ${i.name}! Energy +${i.health}`;setTimeout(()=>toast(s),c?1650:0)};
const board=new T.Group();box(.62,.1,2,'#c0452f',0,.3,0,board);box(.6,.08,.35,'#c0452f',0,.38,1.05,board).rotation.x=-.5;box(.6,.08,.35,'#c0452f',0,.38,-1.05,board).rotation.x=.5;for(const z of[-.65,.65])box(.7,.16,.16,'#e8e8e8',0,.16,z,board);board.visible=false;sc.add(board);
const mark=new T.Mesh(new T.ConeGeometry(.3,.6,4),new T.MeshBasicMaterial({color:0x57d95c}));mark.rotation.x=Math.PI;mark.visible=false;sc.add(mark);
const drop=c=>{if(lock==c)lock=null;sc.remove(c.g);c.g.traverse(m=>{undress(m);if(m.isSprite&&m.material.map!=qTex&&m.material.map!=talkTex){m.material.map.dispose();m.material.dispose()}});people.splice(people.indexOf(c),1)};

// objective beam, race ring, ball
const beam=new T.Mesh(new T.CylinderGeometry(1.3,1.3,26,20,1,true),new T.MeshBasicMaterial({color:0xff5a1f,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false}));beam.position.y=13;sc.add(beam);
const ringM=new T.Mesh(new T.TorusGeometry(2.4,.28,8,28),new T.MeshBasicMaterial({color:0xffd23c}));ringM.visible=false;sc.add(ringM);
const ball=new T.Mesh(new T.IcosahedronGeometry(.55,1),mat('#ffffff'));ball.castShadow=true;ball.visible=false;sc.add(ball);
const pops=[];const pop=(x,y,z,col='#ffd23c')=>{for(let i=0;i<7;i++){const m=box(.2,.2,.2,col,x,y,z,sc,0);pops.push({m,vx:R()*8-4,vy:R()*6,vz:R()*8-4,t:.4})}};

/* ---------- SOUND ---------- */
let ac;const beep=(f,d=.1,ty='square',v=.06)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*.5),ac.currentTime+d);g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)};
const ambience=createAmbience(()=>ac);
// a foot touches the ground twice in each turn of the walk
function acousticAt(c){const i=roomAt(c.x,c.z);if(HOUSES[i]?.key!=='ai')return;const o=roomCentre(i);return ensiaAcoustics(c.x-o.x,c.z-o.z)}
function foot(c,hard){const d=dist(c,me);if(d>16)return;ambience.foot(groundAt(c.x,c.z),1-d/16,d?((c.x-me.x)*Math.cos(yaw)-(c.z-me.z)*Math.sin(yaw))/16:0,c==me,hard,acousticAt(c))}
function feet(c){const n=Math.floor(c.ph/Math.PI+.5),up=lift(c)>.05;if(c.sp>.3&&n!=c.fs&&!up&&c.fs!=null)foot(c,1);c.fs=n;if(c.up&&!up)foot(c,1.8);c.up=up}
const win3=()=>[440,554,660].forEach((f,i)=>setTimeout(()=>beep(f*1.5,.2,'triangle',.1),i*110));

/* ---------- MENU MUSIC: an original tune, played live by the page ---------- */
const music={on:0,i:0,next:0,g:null,tm:0};
// one bar = 8 steps. Numbers are semitones above D3; null is a rest
const TUNE=[[12,null,13,16,null,17,16,13],[12,null,10,12,null,null,7,null],[17,null,19,20,null,19,17,16],[17,16,13,null,12,null,null,null],[7,null,12,null,13,12,10,null],[8,null,7,8,10,null,8,7],[12,13,16,17,19,null,17,16],[13,null,16,13,12,null,null,null]],BASS=[[0,null,null,0,null,7,null,null],[-2,null,null,-2,null,5,null,null],[5,null,null,5,null,0,null,null],[1,null,1,null,0,null,null,7],[0,null,null,0,null,7,null,5],[8,null,null,8,null,7,null,null],[5,null,null,5,null,7,null,null],[1,null,1,null,0,null,-5,null]],DRUM='D-T-DT-T';
function pluck(t,n,v,d,ty){const f=146.83*2**(n/12),g=ac.createGain(),l=ac.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(ty?700:3400,t);l.frequency.exponentialRampToValueAtTime(ty?180:500,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);for(const k of ty?[1]:[1,1.004]){const o=ac.createOscillator();o.type=ty||'sawtooth';o.frequency.value=f*k;o.connect(l);o.start(t);o.stop(t+d)}l.connect(g).connect(music.g)}
function drum(t,k,v){const g=ac.createGain();g.gain.setValueAtTime(v,t);if(k=='D'){const o=ac.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(58,t+.13);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);o.start(t);o.stop(t+.25)}else{const b=ac.createBuffer(1,2400,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<2400;i++)a[i]=(R()*2-1)*(1-i/2400)**3;const n=ac.createBufferSource(),h=ac.createBiquadFilter();h.type='bandpass';h.frequency.value=k=='T'?2300:5200;n.buffer=b;n.connect(h).connect(g);n.start(t)}g.connect(music.g)}
function startMusic(){if(music.on)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){return}music.on=1;music.g=ac.createGain();music.g.gain.value=.8;music.g.connect(ac.destination);music.i=0;music.next=ac.currentTime+.08;music.tm=setInterval(()=>{while(music.next<ac.currentTime+.25){const i=music.i++,b=(i>>3)%8,s=i%8,t=music.next+(s%2?.022:0),n=TUNE[b][s],w=BASS[b][s],r=i>>6;
  if(w!=null)pluck(t,w-12,.34,.42,'triangle');if(n!=null&&(r>0||b>3))pluck(t,n,.1,.5);if(r%3==2&&n!=null&&s%2==0)pluck(t,n+12,.035,.35);const d=DRUM[s];if(d!='-')drum(t,d,d=='D'?.5:.2);if(s%2)drum(t,'H',.05);music.next+=.205}},60);$('mus').textContent='Music: on'}
function stopMusic(){if(!music.on)return;music.on=0;clearInterval(music.tm);const g=music.g;g.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>g.disconnect(),1500);$('mus').textContent='Music: off'}
$('mus').onclick=e=>{e.stopPropagation();music.on?stopMusic():startMusic()};
// browsers only allow sound after a touch, so the first touch on the title starts it
$('title').addEventListener('pointerup',e=>{if(!e.target.closest('button'))startMusic()});

/* ---------- UI ---------- */
let toT;const toast=s=>{$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(toT);toT=setTimeout(()=>$('toast').style.opacity=0,2300)};
let lines=[],after;const talk=(who,ls,f)=>{lines=ls.map(l=>Array.isArray(l)?l:[who,l]);after=f;mode='talk';next()};
const next=()=>{const l=lines.shift();if(!l){$('talk').hidden=true;mode='play';const f=after;after=0;f&&f();return}$('talk').hidden=false;$('talk').children[0].textContent=l[0];$('talk').children[1].textContent=l[1];beep(300,.05)};
$('talk').onclick=next;
const panel=(h,p,b,f)=>{mode='panel';$('panel').hidden=false;$('panel').children[0].textContent=h;$('panel').children[1].textContent=p;choices([[b,f]])};
const choices=L=>{$('opts').innerHTML='';for(const[t,f,dim]of L){const b=document.createElement('button');b.className='go'+(dim?' dim':'');b.textContent=t;b.onclick=()=>{$('panel').hidden=true;mode=net?'online':'play';f&&f()};$('opts').append(b)}};
const choice=(h,p,L)=>{mode='panel';$('panel').hidden=false;$('panel').children[0].textContent=h;$('panel').children[1].textContent=p;choices(L)};
const fade=f=>{mode='fade';$('fade').style.opacity=1;setTimeout(()=>{mode='play';f();$('fade').style.opacity=0},420)};
const put=(p)=>{me.x=p.x;me.z=p.z;me.kx=me.kz=0;me.sit=null};
const rep=n=>{S.rep=Math.max(0,S.rep+n)};

/* ---------- CLASS MINIGAME ---------- */
let q=null;const askQ=()=>{q.w=26-q.i*5;q.z=8+R()*(84-q.w);q.p=0;$('zone').style.left=q.z+'%';$('zone').style.width=q.w+'%';$('quiz').children[1].textContent=`Hit the button when the line is in the green. ${q.i+1} of 3.`};
function goClass(i){mode='quiz';q={i:0,ok:0,c:i,v:70,p:0};$('quiz').hidden=false;askQ()}
$('qok').onclick=()=>{if(!q)return;const ok=q.p>q.z-1&&q.p<q.z+q.w+1;q.ok+=ok;beep(ok?880:140,.12);q.i++;q.v+=30;if(q.i<3)return askQ();$('quiz').hidden=true;const n=q.ok,c=q.c;q=null;
 S.done[c]=1;rep(n*3);tr=0;S.cash+=n*50;fade(()=>{S.t=CLASSES[c]+CLASS_LEN;put(school());save();toast(['You slept. Still counts!','Survived the lecture','Good notes','Top of the class!'][n]+` +${n*3} respect, +${n*50} DA`);if(S.m==0)winM()})};

/* ---------- MISSIONS ---------- */
let foes=[];const RACE=Array.from({length:9},(_,i)=>{const a=(i+1)/9*6.283;return[-14+Math.sin(a)*80.5,-72.5+Math.cos(a)*55.5]});
const spawn=(a)=>foes=a.map(([x,z,o])=>crew(x,z,Object.assign({st:'guardspot',tag:1},o)));
const M=[
{t:'First class',d:()=>S.done[0]&&S.t<800?'Next class is at 14:00. Explore until then.':`Get inside ${SCHOOL[S.sch]}. Doors open 45 min before class.`,at:()=>school()},
{t:'Stolen notes',d:()=>['Find Amine in front of ENSIA.',`Beat the crew in the parking behind the math school. ${foes.filter(f=>!f.down).length} left.`,'Bring the notes back to Amine.'][step],at:()=>step==1?(foes.find(f=>!f.down)||amine):amine,
 use:()=>{if(step==0)talk('Amine',['The red crew took my algebra notes. The exam is this week!','They hang out in the parking behind the math school.',['You','I will ask nicely. Then I will not.']],()=>{step=1;spawn([[SPOT.fight.x-5,SPOT.fight.z],[SPOT.fight.x,SPOT.fight.z+2],[SPOT.fight.x+6,SPOT.fight.z]])});
  if(step==2)talk('Amine',['My notes! And only one page has ketchup on it.','You are a legend.'],winM)}},
{t:'The oval lap',d:()=>step?`Ring ${ring+1} of ${RACE.length}. ${Math.ceil(raceT)} s left.`:'Yacine is waiting on the ring road, below ENSIA.',at:()=>step?{x:RACE[ring][0],z:RACE[ring][1]}:yac,
 use:()=>{if(!step)talk('Yacine',['Nobody runs the full oval in 65 seconds. Nobody.',['You','Start the timer.']],()=>{step=1;ring=0;raceT=65;toast('Go!')})}},
{t:'Ball rescue',d:()=>['Lina has a plan. Meet her at the Library.',`Take the ball from the guards at the ${home().n} gate.`,'Get the ball to the esplanade. Do not get caught!'][step],at:()=>[lina,SPOT.ballAt,SPOT.lawn][step],
 use:()=>{if(step==0)talk('Lina',['Security took our football. Again.','The guards keep it at the gate of your own residence. Grab it and bring it back to the esplanade.',['You','What could go wrong?']],()=>{step=1});
  else if(step==1){step=2;tr=100;seen=0;toast('Run!');beep(700,.3)}else if(step==2){tr=0;winM()}}},
{t:'The big match',d:()=>step?`Beat Moh and his crew. ${foes.filter(f=>!f.down).length} left.`:'Moh runs the red crew. He is on the red walkway between the Library and the Auditorium.',at:()=>step?(foes.find(f=>!f.down)||me):SPOT.lawn,
 use:()=>{if(!step)talk('Moh',['So you are the one who beat my boys.','This place is ours. This campus is ours.',['You','Bold words from a guy with nine absences.']],()=>{step=1;spawn([[SPOT.lawn.x+7,SPOT.lawn.z,{name:'Moh',hp:20,size:1.4,dmg:13,cap:'#ffd23c'}],[SPOT.lawn.x+10,SPOT.lawn.z-5],[SPOT.lawn.x+10,SPOT.lawn.z+5]])})}}];
function winM(){const m=M[S.m];S.m++;step=0;foes=[];rep(20);S.cash+=500;hp=100;save();win3();if(S.m>=M.length)panel('Campus legend','Moh is down and the esplanade belongs to everyone. The campus stays open: keep going to class, or keep causing trouble.','Keep playing');else toast(`${m.t} complete! +20 respect, +500 DA`)}
function failM(s){foes.forEach(f=>people.includes(f)&&drop(f));foes=[];step=0;if(s)toast(s)}

/* ---------- ACTIONS ---------- */
const near=(p,r=3.4)=>dist(me,p)<r;
const trouble=n=>{tr=clamp(tr+n,0,100);seen=0},watched=(r=22)=>guards.some(g=>dist(g,me)<r);
let E=null,bang=null,charge=0,shots=[];// online, the goal is the friend you chose on the map
let meet=0;const goalAt=()=>raceUi.goal||(net?meet&&(meet.key?{...meet,distance:Math.round(dist(onMap(HOUSES,me),meet)*2)}:net.friends().find(f=>f.id==meet))||null:E?E.at():M[S.m]?M[S.m].at():null);
const ITEMS=['Slingshot','Eggs','Crackers'];
// the main door of a building, from outside and from inside. Online the server decides
const ensia=schoolActions({doors:HOUSES,player:()=>me,network:()=>net,choice,toast,beep,openMap:()=>bigMap(),
 cash:()=>S.cash,spend(price,health){S.cash-=price;hp=Math.min(100,hp+health);save()}});
function doorway(){const eat=eatery.counter()||eatery.waits&&rooms.shown<0&&benchNear();if(eat)return eat; // with an order, the chairs next to the door are for sitting
 if(HOUSES[rooms.shown]?.key=='ai'){const a=ensia.near();if(a)return a}
 if(rooms.shown>=0&&!HOUSES[rooms.shown]?.room&&!eatery.inside(rooms.shown)&&me.z<roomCentre(rooms.shown).z-2)return['Help build',()=>{const back=mode;mode='panel';feedback.open(()=>{mode=back})}];const d=throughDoor(HOUSES,me.x,me.z);return d&&[d.room<0?'Go out':'Enter',()=>{if(d.room>=0&&gates.closed())return toast(gates.closed());if(net)return orderAt()?toast('Wait for your order outside'):net.door();if(tr>0)return toast('Not while a guard is after you');lock=null;fade(()=>{put(d);me.ry=d.ry;if(d.room<0)bump(me,.6)})}]}
// the green button online
const netAction=()=>raceUi.on?null:me.ride?['Get off',()=>net.bike()]:me.sit?ensia.seated(()=>net.bench()):atShop()?['Shop',shop]:doorway()||(bikes.near()&&['Ride',()=>net.bike()])||benchNear();
// walking in or out: another place, another picture
function placeNow(){const i=roomAt(me.x,me.z);if(i==rooms.shown)return;const inn=i>=0;if(!inn){const d=HOUSES[rooms.shown];yaw=Math.atan2(d.nx,d.nz)}else yaw=0;rooms.show(i);sky.visible=!inn;pit=inn?.34:.3;tilt=pit;me.y=camY=H(me.x,me.z);route=[];routeT=0;beep(inn?330:440,.12,'triangle',.08)}
function action(){if(net||raceUi.on)return; // the green button: whatever makes sense here
 if(me.hide)return['Get out',()=>{me.hide=null}];if(me.held||me.climb)return;if(me.sit)return ensia.seated(standUp);
 if(me.grab)return me.grab.hp<=me.grab.max*.4?['Finish',finish]:['Throw',throwHim];
 if(me.ride)return['Get off',dismount];if(rooms.shown>=0)return doorway()||benchNear();
 const m=M[S.m];if(m&&m.use&&!(S.m==1&&step==1)&&!(S.m==2&&step)&&!(S.m==4&&step)&&near(m.at(),S.m==4?9:3.4))return[S.m==3&&step?(step==1?'Take':'Drop it'):'Talk',m.use];
 if(E&&E.use&&near(E.at()))return[E.lab||'Give',E.use];
 if(near(school())){const i=CLASSES.findIndex((c,i)=>!S.done[i]&&S.t>=c-45&&S.t<c+30);if(i>=0)return['Class',()=>goClass(i)]}
 if(near(home())&&S.t>=1080)return['Sleep',sleep];
 const foe=grabbable();if(foe&&foe.st=='fight')return['Grab',grab];
 if(!E){const c=people.find(c=>c.err&&!c.inside&&near(c));if(c)return['Help',()=>startErrand(c)]}
 for(const u of USE)if(u.t=='shop'?atShop():near(u,2.9)){
  if(u.t=='hide')return['Hide',()=>{if(guards.some(g=>dist(g,me)<7)&&tr)return toast('They can see you!');lock=null;me.hide=u;me.x=u.x;me.z=u.z}];
  if(u.t=='soda'&&hp<100)return['50 DA',()=>{if(S.cash<50)return toast('Not enough money');S.cash-=50;hp=Math.min(100,hp+50);beep(700,.15,'triangle',.1);toast('Cold soda. +50 health')}];
  if(u.t=='shop')return['Shop',shop];if(u.t=='bike')return['Ride',()=>mountUp('bike',u)]}
 if(['resto','r0','r1','r2','r3','r4'].some(k=>near(D[k]))&&hp<100)return['Eat',()=>fade(()=>{hp=100;S.t+=20;toast('Lentils again. Health full!')})];
 if(near(D[mine().off])&&S.abs>0)return['Excuse',()=>{if(S.rep<15)return toast('You need 15 respect for an excuse');rep(-15);S.abs--;save();toast('Absence excused. −15 respect')}];
 const w=climbable();if(w)return['Climb',()=>{me.climb={t:0,a:{x:me.x,z:me.z},b:w};lock=null}];
 if(foe)return['Grab',grab];return doorway()||benchNear()}
function shop(){const eat=s=>()=>{if(me.full)return toast(KIOSK.busy);if(!kioskOpen(S.t))return toast(KIOSK.closed);if(net)return net.snack(s.id);if(S.cash<s.price)return toast('Not enough money');S.cash-=s.price;hp=Math.min(100,hp+s.health);save();bought(s.id)},food=SNACKS.map(s=>[`${s.icon} ${s.name}${net?'':`, ${s.price} DA`}`,eat(s)]);if(net)return choice(KIOSK.seller,'What do you want to eat? Online it is on the house.',[...food,['Leave',null,1]]);const buy=(i,n,c)=>()=>{if(S.cash<c)toast('Not enough money');else{S.cash-=c;S.it[i]+=n;save();beep(900,.12,'triangle',.1)}shop()};choice(KIOSK.seller,`You have ${S.cash} DA. Eggs: ${S.it[1]}. Crackers: ${S.it[2]}.`,[...food,['5 eggs, 100 DA',buy(1,5,100)],['3 crackers, 150 DA',buy(2,3,150)],['Leave',null,1]])}
function sleep(){raceUi.quit();fade(()=>{S.day++;S.t=465;S.done=[0,0];hp=100;tr=0;lock=null;E=null;me.ride=0;put(home());if(!(S.m==0))failM();save();toast(`${DAYS[S.day%5]}, week ${1+(S.day/5|0)}`)})}
/* fighting */
const foesNear=r=>people.filter(c=>c!=me&&c.kind!='friend'&&!c.down&&!c.inside&&!c.err&&dist(me,c)<r).sort((a,b)=>(a.st=='fight'?0:6)+dist(me,a)-(b.st=='fight'?0:6)-dist(me,b));
const grabbable=()=>{const c=lock&&!lock.down&&lock.kind!='friend'?lock:foesNear(2.4)[0];return c&&c.kind!='guard'&&dist(c,me)<2.6*Math.max(1,c.size*.9)&&!me.grab?c:null};
function strike(k){ // 0 quick punch, 1 heavy
 if(mode!='play'||raceUi.on||me.cd>0||me.down||me.sit||me.ride||me.hide||me.held||me.climb||me.stun)return;
 if(me.grab){me.cd=.38;me.atk=.24;me.mv=5;return hit(me.grab,1,0,1)}
 combo=comboT>0?combo+1:1;comboT=.8;const third=combo%3==0,heavy=k||third;me.cd=k?.6:.27;me.atk=k?.36:.25;me.mv=k?4:third?3:combo%2?1:2;
 const c=lock&&!lock.down&&dist(lock,me)<5&&lock.kind!='friend'?lock:foesNear(3.8)[0];
 if(!c){beep(190,.06,'sine');return}const d=dist(c,me);me.ry=Math.atan2(c.x-me.x,c.z-me.z);if(!lock&&(c.st=='fight'||c.kind=='bully'))lock=c;
 if(d>2.5+c.size*.2){me.kx=Math.sin(me.ry)*8;me.kz=Math.cos(me.ry)*8;if(d>3.6)return}
 hit(c,k?3:heavy?2:1,k?17:heavy?11:4,k)}
function hit(c,d,push,sure){const a=Math.atan2(c.x-me.x,c.z-me.z);
 if(c.blk>0&&!sure){beep(260,.07);c.kx=Math.sin(a)*3;c.kz=Math.cos(a)*3;pop(c.x,c.y+2*c.size,c.z,'#dfe6ef');return}
 c.hp-=d;c.hurt=.3;c.wind=0;c.kx=Math.sin(a)*push/c.size;c.kz=Math.cos(a)*push/c.size;c.cd=Math.max(c.cd,.5);pop(c.x,c.y+2.2*c.size,c.z);beep(d>1?110:170,.12);if(d>1&&!calm)shake=.18;
 if(c.kind=='guard'){c.hp=c.max;c.cd=1.4;trouble(100);say(c,'You just hit security!');return}
 if(c.kind=='student'){trouble(c.st=='fight'?6:26);S.fac[c.sch]=Math.max(0,S.fac[c.sch]-4);if(c.st!='fight'){rep(-1);c.st=R()<.4?'fight':'flee';c.wait=6;say(c,c.st=='fight'?'You want a fight?':pick(['Leave me alone!','Help!','Security!']))}}
 else{c.st='fight';if(watched(16))trouble(9)}
 if(c.hp<=0)ko(c)}
function ko(c,soft){c.down=c.tag?4:9;c.held=0;if(me.grab==c)me.grab=null;c.bar.visible=false;S.ko++;beep(70,.3,'sawtooth');if(c.kind=='bully'){rep(2);S.cash+=40}
 if(lock==c){lock=null;const n=foesNear(12).find(p=>p.st=='fight');if(n)lock=n}
 if(E&&E.foe==c)E.win();
 if(c.tag&&foes.length&&foes.every(f=>f.down)){if(S.m==1&&step==1){step=2;toast('You got the notes!')}else if(S.m==4)setTimeout(winM,900)}}
function grab(){if(raceUi.on)return;const c=grabbable();if(!c||me.sit||me.cd>0)return;me.ry=Math.atan2(c.x-me.x,c.z-me.z);me.grab=c;c.held=me;c.wind=0;c.gt=4.2/c.size;me.cd=.25;lock=c;beep(220,.1);if(c.kind=='student'&&c.st!='fight'){trouble(16);S.fac[c.sch]=Math.max(0,S.fac[c.sch]-3);say(c,'Let go of me!')}}
function letGo(t=.5){const c=me.grab;if(!c)return;me.grab=null;c.held=0;c.stun=t;if(c.kind=='bully')c.st='fight'}
function throwHim(){const c=me.grab;if(!c)return;letGo(1.5);me.atk=.35;me.mv=6;me.cd=.5;c.down=0;hit(c,2,20,1);if(!c.down)c.stun=1.3;c.fall=1}
function finish(){const c=me.grab;if(!c)return;const t=pick(['Forehead flick!','Hair messed up!','Tickled into surrender!','Shoelaces tied together!']);letGo(0);me.atk=.5;me.mv=7;me.cd=.8;c.hp=0;rep(3);if(c.kind=='student'){trouble(20);S.fac[c.sch]=Math.max(0,S.fac[c.sch]-6)}ko(c);say(c,'OK, OK! You win!');toast(t+' +3 respect')}
function hurtMe(d,c){if(mode!='play'||raceUi.on||me.hide||me.held||me.climb)return;standUp();const f=Math.abs(((Math.atan2(c.x-me.x,c.z-me.z)-me.ry+9.4248)%6.2832)-Math.PI)<1.2;
 if(me.blk&&f){hp-=d*.15;beep(260,.08);pop(me.x+Math.sin(me.ry),me.y+2,me.z+Math.cos(me.ry),'#dfe6ef');c.cd=Math.max(c.cd,1.1)}else{hp-=d;me.hurt=.28;me.stun=.12;const a=Math.atan2(me.x-c.x,me.z-c.z);me.kx=Math.sin(a)*6;me.kz=Math.cos(a)*6;pop(me.x,me.y+2,me.z);beep(90,.15);if(!calm)shake=.22;letGo(.2);if(me.ride)dismount()}
 if(!lock)lock=c;
 if(hp<=0){hp=0;const f=S.m==1&&step==1||S.m==4;fade(()=>{hp=60;S.t+=120;tr=0;lock=null;E=null;me.ride=0;put(home());if(f)failM();people.forEach(p=>{if(p.st=='fight'){p.st='wander';p.node=null}});toast(`Knocked out. You wake up at ${home().n}`)})}}
function holdMe(c){standUp();me.held={c,n:0,t:2.8};letGo(0);if(me.ride)dismount();say(c,'Got you!');beep(140,.2)}
function caught(){const lost=S.m==3&&step==2;me.held=null;letGo(0);fade(()=>{tr=0;lock=null;me.ride=0;{const b=me.intr;if(b){put({x:b.g[0]+b.o[0]*7,z:b.g[1]+b.o[1]*7});me.safe=3;me.intr=null}else put(D[mine().off])}S.t+=30;rep(-5);const f=Math.min(S.cash,100);S.cash-=f;S.it[1]=0;S.it[2]=0;if(lost)step=1;guards.forEach(g=>{g.x=g.home.x;g.z=g.home.z;g.node=null;g.yell=0});save();toast(`Busted! −5 respect, −${f} DA, eggs and crackers confiscated`)})}
/* talking to the person you lock on to */
function social(t){const c=lock;if(!c||raceUi.on||me.sit||dist(c,me)>9)return;me.ry=Math.atan2(c.x-me.x,c.z-me.z);me.atk=.5;me.mv=t?9:8;
 if(c.kind=='guard'){if(t){trouble(30);say(c,'What did you say?!')}else if(tr>=75)say(c,'Too late for sorry.');else if(tr>0&&!(c.sorry>S.t)){c.sorry=S.t+25;if(R()<.65){tr=Math.max(0,tr-45);c.yell=0;say(c,'Fine. Last warning.')}else say(c,'Do I look stupid?')}else say(c,pick(['Move along.','Good morning.']));return}
 if(c.kind=='friend')return say(c,c.st=='courier'?'Sonex! Order on your phone.':t?'Very funny.':pick(['Salam!','See you in class.','Labes?']));
 if(t){if(c.kind=='student')S.fac[c.sch]=Math.max(0,S.fac[c.sch]-3);if(c.kind=='bully'||R()<.45){c.st='fight';c.cd=.6;say(c,pick(['Say that again!','You are dead!']))}else{c.st='flee';c.wait=4;say(c,'Whatever.')}}
 else if(c.st=='fight')say(c,'Too late for that.');else if(c.kind=='bully')say(c,'Get lost.');
 else{if(!(c.hi>S.t)){c.hi=S.t+60;S.fac[c.sch]=Math.min(100,S.fac[c.sch]+3)}c.stun=1.2;turn(c,Math.atan2(me.x-c.x,me.z-c.z),1);say(c,pick(['Salam!','Hey! Labes?','Did you do the TP?','Is the exam today?!','The queue is so long...','WiFi is dead again.']))}}
function cycleLock(){if(lock){const L=people.filter(c=>c!=me&&!c.down&&!c.inside&&dist(c,me)<20).sort((a,b)=>dist(a,me)-dist(b,me)),i=L.indexOf(lock);lock=i>=0&&i<L.length-1&&i<4?L[i+1]:null}else lock=foesNear(20).find(c=>c.st=='fight')||people.filter(c=>c!=me&&!c.down&&!c.inside&&dist(c,me)<18).sort((a,b)=>dist(a,me)-dist(b,me))[0]||null;beep(lock?880:300,.05,'sine')}
/* items */
function fire(){if(mode!='play'||raceUi.on||me.sit||me.cd>0||me.hide||me.held||me.grab||me.climb||me.ride)return;const w=S.w;if(S.it[w]<=0)return toast(`No ${ITEMS[w].toLowerCase()} left. Buy more at the kiosk`);if(w)S.it[w]--;me.cd=w?.7:.55;me.atk=.35;me.mv=w?6:8;
 const t=lock&&lock.kind!='friend'?lock:w==2?null:foesNear(26).find(c=>c.st=='fight');if(t)me.ry=Math.atan2(t.x-me.x,t.z-me.z);else me.ry=yaw+Math.PI;
 const m=new T.Mesh(sphG,mat(['#8a8f99','#fff4dd','#d81f33'][w]));m.scale.setScalar(w?.24:.14);m.position.set(me.x+Math.sin(me.ry)*.8,me.y+2.1,me.z+Math.cos(me.ry)*.8);sc.add(m);const v=w?20:42;shots.push({m,w,t:w==2?null:t,vx:Math.sin(me.ry)*v,vz:Math.cos(me.ry)*v,vy:w?5:.5,l:1.6});beep(w?300:620,.08,'triangle',.08)}
const sphG=new T.SphereGeometry(1,8,6);
function things(dt){ // projectiles, crackers, bubbles, lock marker, board
 for(let i=shots.length;i--;){const p=shots[i],q=p.m.position;p.l-=dt;if(p.t&&!p.t.down){const a=p.t,dx=a.x-q.x,dy=a.y+1.9*a.size-q.y,dz=a.z-q.z,l=Math.hypot(dx,dy,dz)||1,v=p.w?20:42;p.vx=dx/l*v;p.vy=dy/l*v;p.vz=dz/l*v}else p.vy-=14*dt;q.x+=p.vx*dt;q.y+=p.vy*dt;q.z+=p.vz*dt;let end=p.l<0||q.y<H(q.x,q.z)+.1||cellOf(q.x,q.z).some(o=>!o.low&&q.y<o.y+o.h&&inP(o.p,q.x,q.z));
  if(!end&&p.w<2)for(const c of people)if(c!=me&&!c.down&&!c.inside&&c.kind!='friend'&&Math.hypot(c.x-q.x,c.z-q.z)<.9&&Math.abs(c.y+1.8-q.y)<1.8){if(p.w){c.stun=2.6;c.hurt=.4;pop(q.x,q.y,q.z,'#ffd23c');say(c,'Egg?! Seriously?');if(c.kind=='guard')trouble(80);else if(c.kind=='student'){trouble(18);S.fac[c.sch]=Math.max(0,S.fac[c.sch]-4)}}else hit(c,1.4,5,1);end=1;break}
  if(end){if(p.w==2){bang={x:q.x,z:q.z,t:6,n:0};if(watched(14))trouble(20)}sc.remove(p.m);shots.splice(i,1)}}
 if(bang&&mode=='play'){bang.t-=dt;bang.n-=dt;if(bang.n<0&&bang.t>4){bang.n=.16;pop(bang.x+R()*2-1,H(bang.x,bang.z)+.4,bang.z+R()*2-1,pick(['#ffd23c','#ff5a1f','#ffffff']));beep(900+R()*900,.05,'square',.07);for(const c of people)if(c!=me&&c.kind!='friend'&&c.kind!='guard'&&!c.down&&Math.hypot(c.x-bang.x,c.z-bang.z)<4)c.stun=1.6}if(bang.t<0)bang=null}
 for(let i=says.length;i--;){const b=says[i];b.t-=dt;if(b.t<0){b.c.g.remove(b.m);b.m.material.map.dispose();b.m.material.dispose();b.c.bub=null;says.splice(i,1)}}
 for(const c of people)if(c.err&&c.q)c.q.position.y=4.5+Math.sin(performance.now()/250)*.15;
 mark.visible=!!lock&&mode!='title';if(lock){mark.position.set(lock.x,lock.y+3.35*lock.size*.8+.75+Math.sin(performance.now()/180)*.08,lock.z);mark.rotation.y+=dt*3;const f=lock.hp/lock.max;mark.material.color.set(f>.66?0x57d95c:f>.33?0xffb400:0xff3030)}
 board.visible=me.ride=='board';if(me.ride){const o=me.ride=='bike'?me.cycle.g:board;o.position.set(me.x,me.y+me.jh,me.z);o.rotation.y=me.ry;const s=(H(me.x+Math.sin(me.ry),me.z+Math.cos(me.ry))-H(me.x-Math.sin(me.ry),me.z-Math.cos(me.ry)))/2;o.rotation.order='YXZ';o.rotation.x=-Math.atan(s);const lean=clamp((me.sr||0)*me.v*.022,-.42,.42);o.rotation.z=lean;me.g.rotation.order='YXZ';me.g.rotation.z=lean;me.g.rotation.x=o.rotation.x;for(const w of o.children)if(w.userData.w)w.rotation.x+=me.v*dt/.62}else if(me.g.rotation.z||me.g.rotation.x)me.g.rotation.z=me.g.rotation.x=0}
/* getting around */
function ride(dt,x,y,l){const bike=me.ride=='bike',top=bike?18:15;let v=me.v||0;const back=y>.5&&Math.abs(x)<.7*l+.05,go=l<.15?0:back?-1:clamp(Math.max(-y,Math.abs(x)*.55),.35,1);
 if(go>0)v=v<0?Math.min(0,v+22*dt):v+(top*go-v)*Math.min(1,dt*(v<top*go?1.7:1.1));else if(go<0)v=v>.4?Math.max(0,v-24*dt):Math.max(-3.5,v-7*dt);else{v*=Math.exp(-1.3*dt);if(Math.abs(v)<.25)v=0}
 const sx=l<.15?0:Math.sign(x)*Math.max(0,Math.abs(x)-.08)/.92;me.sr=(me.sr||0)+((back?x*.6:sx)-(me.sr||0))*Math.min(1,dt*8);const rate=(bike?2.5:2.8)/(1+Math.abs(v)*.045)*Math.min(1,Math.abs(v)/2.5);me.ry-=me.sr*rate*dt*(v<0?-1:1);
 const h=(H(me.x+Math.sin(me.ry),me.z+Math.cos(me.ry))-H(me.x,me.z))*Math.sign(v||1);if(h>.15)v*=1-Math.min(.9,h*.5)*dt*2;const n=2;for(let i=0;i<n;i++){const s=v*dt/n,ox=me.x,oz=me.z;me.x+=Math.sin(me.ry)*s;me.z+=Math.cos(me.ry)*s;bump(me,.55);const got=(me.x-ox)*Math.sin(me.ry)+(me.z-oz)*Math.cos(me.ry);if(Math.abs(s)>.02&&got/s<.6){if(Math.abs(v)>9){beep(90,.08);if(!calm)shake=.12}v*=Math.max(.55,got/s);const px=me.x-(ox+Math.sin(me.ry)*s),pz=me.z-(oz+Math.cos(me.ry)*s),pl=Math.hypot(px,pz);if(pl>1e-4){let tx=-pz/pl,tz=px/pl,dt2=tx*Math.sin(me.ry)+tz*Math.cos(me.ry);if(Math.abs(dt2)<.05)dt2=me.sr<0?1:-1;if(dt2<0){tx=-tx;tz=-tz}const g=s>0?1:-1;turn(me,Math.atan2(tx*g*g,tz*g*g),dt*7)}}} // walls slow you down and you slide along them
 me.v=v;me.sp=Math.abs(v);if(lookT<=0){let d=(me.ry+Math.PI-yaw)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;yaw+=d*Math.min(1,dt*3.6);pit+=(.27-pit)*Math.min(1,dt*2)}}
// me.cycle, not me.bike: a delivery rider's own bike is called that, see gear()
function mountUp(t,u){if(mode!='play'||raceUi.on||me.sit||me.grab||me.held||me.hide||me.climb)return;if(me.ride)return dismount();lock=null;me.ride=t;me.v=Math.min(me.sp||3,8);me.sr=0;me.stun=0;if(u){me.cycle=u;me.x=u.x;me.z=u.z;me.ry=u.g.rotation.y}beep(330,.08,'triangle',.08)}
function dismount(){if(!me.ride)return;me.sr=0;if(me.ride=='bike'){me.cycle.g.rotation.z=.16;me.cycle.g.rotation.x=0;const u=me.cycle,p={x:me.x+Math.cos(me.ry)*1.2,z:me.z-Math.sin(me.ry)*1.2,size:1};u.x=me.x;u.z=me.z;u.g.rotation.x=0;me.x=p.x;me.z=p.z;bump(me,.6)}me.ride=0;me.v=0}
function climbable(){for(const o of cellOf(me.x,me.z))if(o.climb){const e=edge(o.p,me.x,me.z);if(e.d<1.5&&e.L>1){const nx=(e.x-me.x)/(e.d||1),nz=(e.z-me.z)/(e.d||1),x=e.x+nx*1.5,z=e.z+nz*1.5;if(!cellOf(x,z).some(q=>!q.low&&inP(q.p,x,z)))return{x,z,h:o.h}}}}
function jump(){if(raceUi.held||lift(me)>.02||me.vy>0&&me.jh>0||me.sit||me.climb||me.held||me.hide||me.grab)return;me.vy=me.ride?8.5:8;me.jh=.01;beep(420,.07,'sine',.08)}
function world(dt){ // returns false while normal movement is off
 if(me.jh>0){const f=me.ride?0:under(me);if(me.vy>0||me.jh>f){me.vy-=22*dt;me.jh+=me.vy*dt;if(me.jh<=f&&me.vy<=0){me.jh=f;me.vy=0}}}
 if(charge>0&&(charge+=dt)>.45){charge=0;me.cd=0;strike(1)}
 $('mash').hidden=!me.held;
 if(me.grab){const c=me.grab;c.gt-=dt;const r=1.15*Math.max(1,c.size*.85);c.x=me.x+Math.sin(me.ry)*r;c.z=me.z+Math.cos(me.ry)*r;c.ry=me.ry+Math.PI;if(c.down)me.grab=null;else if(c.gt<0){letGo(.3);me.stun=.3;me.hurt=.2;c.cd=.5;beep(150,.1)}}
 me.safe=Math.max(0,(me.safe||0)-dt);let off=0;
 if(me.held){const h=me.held;h.t-=dt;$('mash').querySelector('i').style.width=Math.min(100,h.n/9*100)+'%';h.c.x=me.x-Math.sin(me.ry)*1.1;h.c.z=me.z-Math.cos(me.ry)*1.1;h.c.ry=me.ry;if(h.n>=9){me.held=null;me.safe=2;h.c.cd=2.6;h.c.stun=1.4;trouble(12);toast('You broke free. Run!')}else if(h.t<0)caught();off=1}
 if(me.climb){const c=me.climb;c.t+=dt*1.6;const t=Math.min(1,c.t);me.x=c.a.x+(c.b.x-c.a.x)*clamp((t-.35)*2.4,0,1);me.z=c.a.z+(c.b.z-c.a.z)*clamp((t-.35)*2.4,0,1);me.jh=Math.sin(Math.min(1,t)*Math.PI)*(c.b.h+.3);me.ry=Math.atan2(c.b.x-c.a.x,c.b.z-c.a.z);me.vy=0;if(t>=1){me.climb=null;me.jh=0}off=1}
 if(me.hide||me.sit)off=1;
 errands(dt);
 if(off&&mode=='play'){me.sp=0;me.cd-=dt;if(tr>0){seen+=dt;tr=Math.max(0,tr-dt*(me.hide?26:0));if(!tr&&me.hide)toast('They gave up. You can get out')}for(const c of[...people])if(c!=me&&mode=='play')think(c,dt)}
 return !off}
// residences: the wrong gender inside is chased by the guards of that gate until they catch you or you leave
const gates=createGates({residences:DM,at:dormAt,g:()=>S.g,people:()=>people,say,toast,beep:()=>beep(700,.25)});let watch=null;
function dorms(dt){const was=me.intr,bad=gates.step(me);if(net)return;me.intr=bad;if(bad&&!me.hide){tr=Math.max(tr,60);seen=0}else if(was&&!bad)tr=Math.min(tr,30); // outside again: they let you go
 if(!watch)watch=createGuards(FW,R,guards.filter(c=>c.dm).map(c=>{c.sd=1;return c.post=guard(c,c.dm,c.face)}));
 for(const{guard:p}of watch.step(dt,bad&&!me.hide&&!me.safe&&!me.held?[{body:me,n:bad.n}]:[])){const c=p.body;say(c,pick(GUARDS.hit),1.4);word(pick(HIT_WORDS),me.x,me.y+4.4,me.z);if(hp<=BATTED){hp=40;caught();break}hurtMe(BATTED,c)}
 for(const p of watch.guards)if(p.act!=p.was){p.was=p.act;startKick(p.body,p.act)}}
const BATTED=100/HEALTH; // the same number of hits as online
// a fast push must never carry the player through a wall
function noTunnel(x0,z0){const x1=me.x,z1=me.z;if(me.climb||Math.hypot(x1-x0,z1-z0)>3)return;for(const o of cellOf(x0,z0))if(o.seg&&!(o.hop&&me.jh+LEDGE>=o.hop)&&crosses(o.seg,x0,z0,x1,z1)){me.x=x0;me.z=z0;me.kx=me.kz=0;return}}
/* ---------- ERRANDS: small jobs from students with a blue mark ---------- */
let errT=4;const qTex=tex(64,64,g=>{g.fillStyle='#19c3e8';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(32,32,27,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='900 42px Nunito,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('!',32,35)});
function errands(dt){errT-=dt;if(errT<0){errT=9;const L=people.filter(c=>c.err);if(L.length<3){const c=pick(people.filter(c=>c.kind=='student'&&!c.err&&!c.inside&&c.st=='wander'&&dist(c,me)>14&&S.fac[c.sch]>30)||[]);if(c){c.err=1;c.q=new T.Sprite(new T.SpriteMaterial({map:qTex}));c.q.scale.set(1.3,1.3,1);c.q.position.y=4.5;c.g.add(c.q)}}}
 if(E&&E.time!=null){E.time-=dt;if(E.time<0){E=null;routeT=0;toast('Too late. Errand failed')}}
 if(E&&E.pick&&dist(me,E.at())<2.4)E.pick()}
function startErrand(c){const clear=()=>{c.err=0;if(c.q)c.g.remove(c.q);c.q=null;c.node=null},pay=n=>{S.cash+=n;S.er++;S.fac[c.sch]=Math.min(100,S.fac[c.sch]+8);E=null;routeT=0;rep(4);save();win3();toast(`Errand done! +${n} DA, +4 respect`)},who='Student',k=R()*3|0;
 if(k==0){const id=pick(['ai','math','cyber','nano','auto','lib','aud'].filter(i=>dist(D[i],c)>40)),far=dist(D[id],me);talk(who,[`I left my USB key with a friend at ${D[id].n}. My presentation is on it!`,'Can you bring it to the door there before class?'],()=>{clear();E={t:'USB express',time:Math.round(12+far/6.5),d:()=>`Deliver the USB key to ${D[id].n}. ${Math.ceil(E.time)} s left.`,at:()=>D[id],lab:'Give',use:()=>pay(200)};routeT=0})}
 else if(k==1){talk(who,['A guy in red took my calculator and laughed.','Teach him some manners, please.'],()=>{clear();const n=G[pick(CORE.filter(i=>{const d=Math.hypot(G[i][0]-me.x,G[i][1]-me.z);return d>35&&d<80}))],f=crew(n[0],n[1],{tag:1,st:'guardspot',hp:6});E={t:'Calculator justice',foe:f,d:()=>'Beat the guy who took the calculator.',at:()=>f,win:()=>pay(250)};routeT=0})}
 else{const n=G[pick(CORE.filter(i=>{const d=Math.hypot(G[i][0]-me.x,G[i][1]-me.z);return d>40&&d<110}))],p={x:n[0],z:n[1]};talk(who,['I dropped my student card somewhere on the path.','No card, no restaurant. I am starving!'],()=>{clear();E={t:'Lost card',d:()=>'Find the student card.',at:()=>p,pick:()=>pay(150)};routeT=0})}}
/* ---------- STATUS SCREEN ---------- */
const QN=['Very light','Light','Medium','Full'];
let nick='';const feedback=createFeedback({name:()=>nick||'Player',toast,context:()=>({x:me.x,z:me.z,mode:net?'online':'alone',level:QN[QX+1],fps:perf.now.fps,ping:net?perf.now.ping:-1,device:GPU,screen:innerWidth+'x'+innerHeight})});
const wordsOf=s=>SETTINGS_WORDS.story.replace('{day}',(s.day|0)+1).replace('{m}',Math.min((s.m|0)+1,M.length)).replace('{cash}',s.cash|0);
// the story of the account replaces the one of this phone: straight away on the title screen, with a restart in the middle of a day
const sync=createSync('story',{mine:load,ask:(a,b)=>settings.ask(wordsOf(a),wordsOf(b)),take(s){try{localStorage.setItem('polelife1',JSON.stringify(s))}catch(e){return}if(mode=='title')boot({});else if(!net){trying=1;location.reload()}}});
const settings=createSettings({toast,graphics:{names:QN,now:QX+1,kept:()=>{let k=null;try{k=localStorage.getItem(QKEY)}catch(e){}return['lite',...TIERS].indexOf(k)},pick(i){if(i<0)try{localStorage.removeItem(QKEY)}catch(e){}else setTier(i-1);if(net)net.again();else{if(mode!='title')save();location.href=location.pathname}}},
 sounds:{names:['Off','On'],on:()=>+ambience.on,pick:i=>{if(!!i!=ambience.on)ambience.toggle()}},fps:{names:['Hide','Show','Details'],on:()=>perf.mode,pick:i=>perf.setMode(i)},linked:()=>{void sync.start()}});
$('setb').onclick=()=>settings.open();
const menu=()=>{if(net)return net.menu();if(mode!='play')return;mode='menu';$('menu').hidden=false;const N={ai:'ENSIA',math:'NHSM',cyber:'ENSCS',nano:'ENSNN',auto:'ENSTSA'};$('mbody').innerHTML=`<h3>You</h3><ul><li>${S.g=='f'?'Girl':'Boy'}, ${SCHOOL[S.sch]}, lives in ${home().n}</li><li>${S.cash} DA, ${S.rep} respect, ${S.abs} of ${MAX_ABS} absences</li><li>${S.ko} fights won, ${S.er} errands done</li><li>Slingshot, ${S.it[1]} eggs, ${S.it[2]} crackers</li></ul><h3>What each school thinks of you</h3>${Object.keys(N).map(k=>`<div class="fb"><span>${N[k]}</span><div><i style="width:${S.fac[k]}%;background:${COL[k]}"></i></div><b>${Math.round(S.fac[k])}</b></div>`).join('')}<p>Below 25, their students attack you on sight. Greet people and run errands to go up.</p><h3>Missions</h3><ul>${M.map((m,i)=>`<li>${m.t}: ${i<S.m?'done':i==S.m?'now':'locked'}</li>`).join('')}</ul><button class="go" id="relook">Change my look</button><button class="go" id="setm">Settings</button><button class="go" id="wish">Ideas and bugs</button>${touch?'':'<button class="go" id="keyset">Keys and mouse</button>'}<h3>How to play</h3><ul><li>Lock: aim at someone. Then greet, taunt or fight.</li><li>Punch: tap for combos, hold for a heavy hit that breaks blocks.</li><li>Grab: then hit, throw, or finish a weak enemy.</li><li>Trouble ring: yellow is a warning, orange means guards grab you, red means busted on touch.</li><li>Lose guards by hiding in green bins, climbing the campus fence or throwing crackers.</li><li>Residences have walls and one guarded gate. Mahelma 1 and 3 are for boys; 2, 4 and 5 are for girls. Guards chase you out of the wrong one.</li></ul>`};
$('mbody').onclick=e=>{if(e.target.id=='relook')return changeLook();if(e.target.id=='wish')return feedback.open(()=>{});if(e.target.id=='keyset')return controls.open();if(e.target.id=='setm')settings.open()};
$('mclose').onclick=()=>{$('menu').hidden=true;mode='play'};$('pause').onclick=menu;

/* ---------- INPUT ---------- */
const K={};let yaw=0,pit=.3,jx=0,jy=0,jid=null,jo,lid=null,lx,ly,lookT=0;
const hitNet=b=>{if(mode=='online')net.press(b)},doP=()=>{if(net)return hitNet('kick');if(mode!='play')return;if(me.held){me.held.n++;beep(300+me.held.n*30,.04);return}if(me.ride)return jump();strike(0);if(!me.grab)charge=.001},endP=()=>{charge=0;net&&net.release()},doA=()=>{if(net){const a=mode=='online'&&!(net.hurt&&net.hurt[1])&&netAction();a&&a[1]();return}if(mode=='play'){const a=action();a&&a[1]()}},doJ=()=>{if(net)return net.jump();if(mode!='play')return;if(me.held)me.held.n++;else if(me.grab)letGo(.4);else if(lock&&!me.ride&&dist(lock,me)<9)me.blk=1;else jump()},endJ=()=>{me.blk=0},nextW=()=>{S.w=(S.w+1)%3;beep(500,.05,'sine')};
const MOVE={up:'w',down:'s',left:'a',right:'d'},KEYS={punch:doP,kick:()=>{me.grab?letGo(.4):grab()},use:doA,lock:cycleLock,jump:doJ,item:fire,next:nextW,skate:()=>mountUp('board'),greet:()=>social(0),taunt:()=>social(1),menu};
// what a key or a mouse button does right now. Which key it is: ui/controls.ts
const keyDown=a=>{if(MOVE[a]){K[MOVE[a]]=1;return}if(mode=='title'||mode=='look')return;if(a=='talk')return voiceUi&&voiceUi.press(true);if(a=='phone')return raceUi.on?0:mode=='play'||mode=='online'?phone.toggle():0;if(a=='chat')return mode=='play'||mode=='online'||mode=='wolf'?chat.toggle():0;
 if(a=='map')return mode=='map'?$('bigx').onclick():bigMap();if(net){if(mode=='online'){if(a=='jump')net.jump();if(a=='menu')menu();if(a=='use')doA();if(a=='punch'||a=='kick')hitNet(a)}return}
 if(a=='menu'&&mode=='menu')$('mclose').onclick();else if(mode=='play'&&KEYS[a])KEYS[a]();else if(a=='use'||a=='jump'||a=='punch'){if(mode=='talk')next();else if(mode=='quiz')$('qok').onclick()}};
const keyUp=a=>{if(MOVE[a])K[MOVE[a]]=0;if(a=='punch'||a=='kick')endP();if(a=='jump')endJ();if(a=='talk'&&voiceUi)voiceUi.press(false)};
addEventListener('keydown',e=>{K.shift=e.shiftKey;if(e.key=='Escape'){phone.close();controls.close()}});addEventListener('keyup',e=>{K.shift=e.shiftKey});
if(!touch)enterTakesOffer(()=>(mode=='play'||mode=='online')&&!phone.isOpen&&$('panel').hidden);
const controls=createControls({view:$('view'),touch,down:keyDown,up:keyUp,walking:()=>(mode=='play'||mode=='online')&&!phone.isOpen&&$('panel').hidden&&!(voiceUi&&voiceUi.isOpen)&&!boutUi.isOpen,turn(dx,dy){yaw-=dx;pit=clamp(pit+dy*.75,.06,1.2);lookT=1.5}});
if(SOURCE){$('source').hidden=false;$('source').firstChild.href=SOURCE}
if(!touch){$('help').hidden=true;$('help').after(controls.guide)}
const V=$('view'),sk=$('stick');
V.addEventListener('pointerdown',e=>{if(mode=='title')return;try{V.setPointerCapture(e.pointerId)}catch(_){}if(e.pointerType!='mouse'&&jid===null&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.4){jid=e.pointerId;jo=[e.clientX,e.clientY];sk.style.left=e.clientX-60+'px';sk.style.top=e.clientY-60+'px';sk.style.bottom='auto'}else{lid=e.pointerId;lx=e.clientX;ly=e.clientY}});
V.addEventListener('pointermove',e=>{if(e.pointerId===jid){let x=e.clientX-jo[0],y=e.clientY-jo[1],l=Math.hypot(x,y),m=Math.min(l,58);jx=l?x/l*m/58:0;jy=l?y/l*m/58:0;sk.firstChild.style.transform=`translate(${jx*42}px,${jy*42}px)`}else if(e.pointerId===lid){yaw-=(e.clientX-lx)*.007;pit=clamp(pit+(e.clientY-ly)*.005,.06,1.2);lx=e.clientX;ly=e.clientY;lookT=1.5}});
const up=e=>{if(e.pointerId===jid){jid=null;jx=jy=0;sk.firstChild.style.transform='';sk.style.left=sk.style.top=sk.style.bottom=''}if(e.pointerId===lid)lid=null};V.addEventListener('pointerup',up);V.addEventListener('pointercancel',up);
const tap=(id,f,end)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}f()});if(end)for(const t of['pointerup','pointercancel'])b.addEventListener(t,end);b.addEventListener('click',e=>{if(!e.detail){f();end&&end()}})};
$('map').onclick=()=>bigMap();tap('bp',doP,endP);tap('ba',doA);tap('bj',doJ,endJ);tap('bl',cycleLock);tap('bw',()=>net?hitNet('punch'):fire(),()=>{if(net)endP()});tap('bx',nextW);tap('bs',()=>mountUp('board'));tap('bg',()=>social(0));tap('bt',()=>social(1));if(!touch)sk.hidden=true;
// button icons are drawn for this game
const IC={kick:'<circle cx="7" cy="4.500" r="2"/><path d="M8 8l3 5 9-6M11 13l-3 3 1 6M8 8l-4 4M9 9l5-1"/>',fist:'<path d="M5 11V9a2 2 0 0 1 4 0V8a2 2 0 0 1 4 0 2 2 0 0 1 4 0v1a1.7 1.7 0 0 1 3 1v4a6 6 0 0 1-6 6h-3c-4 0-6-2.500-6-6zM5 13h7a2 2 0 0 1 0 4H9"/>',hand:'<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4.500-1.500-6-4l-2-3.500c-.6-1.200 1-2.200 2-1.200z"/>',jump:'<path d="M12 19V6M6.500 11.500 12 6l5.500 5.500M6 21h12"/>',shield:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',aim:'<circle cx="12" cy="12" r="6.500"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',board:'<path d="M3 9c1.500 2 3 2 4 2h10c1 0 2.500 0 4-2"/><circle cx="8" cy="15" r="1.700"/><circle cx="16" cy="15" r="1.700"/>',s0:'<path d="M12 21v-8M12 13 6 6M12 13l6-7M6 6c2 3 10 3 12 0"/>',s1:'<path d="M12 4c3 0 5.500 5 5.500 9a5.500 5.500 0 0 1-11 0c0-4 2.500-9 5.500-9z"/>',s2:'<path d="M8 10h6v10H8zM11 10c0-3 2-3 3-5M16 3l1 2M18.500 6h2M13 3.500l-1-1.500"/>',hi:'<path d="M4 5h16v11h-9l-4 4v-4H4zM9 9.500v.5M15 9.500v.5M9 12.500c2 1.500 4 1.500 6 0"/>',bad:'<path d="M4 5h16v11h-9l-4 4v-4H4zM8 8.500l2 1M16 8.500l-2 1M9 13.500c2-1.500 4-1.500 6 0"/>',next:'<path d="M5 9h12M13 5l4 4-4 4M19 15H7M11 11l-4 4 4 4"/>',go:'<path d="M5 12h13M13 6l6 6-6 6"/>'};
const btn=(id,ic,t,show=1)=>{const b=$(id);b.hidden=!show;const k=ic+t;if(show&&b._k!==k){b._k=k;b.innerHTML=`<svg viewBox="0 0 24 24">${IC[ic]}</svg>${t?`<span>${t}</span>`:''}`}};
function buttons(){const p=mode=='play',a=p&&action(),free=!me.hide&&!me.held&&!me.climb&&!me.sit,n=lock?dist(lock,me):99;
 btn('bp',me.ride?'jump':me.held?'hand':'fist',me.held?'Tap!':me.ride?'Ollie':me.grab?'Hit':'Punch',!me.hide&&!me.climb&&!me.sit);$('bp').classList.toggle('alert',!!me.held);
 btn('ba',a&&(a[0]=='Grab'||a[0]=='Throw'||a[0]=='Finish')?'hand':'go',a?a[0]:'',!!a);$('ba').classList.toggle('on',!!a&&a[0]!='Grab');callIn(a);
 btn('bj',me.grab?'hand':lock&&n<9?'shield':'jump',me.grab?'Let go':lock&&n<9?'Block':'Jump',free&&!me.ride);
 btn('bl','aim',lock?'Next':'Lock',free&&!me.ride&&!me.grab);$('bl').classList.toggle('on',!!lock);
 btn('bw','s'+S.w,S.w?'x'+S.it[S.w]:'Shoot',free&&!me.ride&&!me.grab);btn('bx','next','',free&&!me.ride&&!me.grab);
 btn('bs','board',me.ride?'Off':'Skate',free&&!me.grab);
 const so=lock&&n<9&&free&&!me.grab&&lock.st!='fight';btn('bg','hi',lock&&lock.kind=='guard'&&tr?'Sorry':'Greet',so);btn('bt','bad','Taunt',so)}

/* ---------- SIMULATION ---------- */
const bump=(c,r)=>inRoom(c.z)?keepInRoom(c,r,HOUSES):pushOut(c,r,cellOf(c.x,c.z),0,c.jh>0?c.jh:undefined);
// how far the feet are above what carries them: the ground, or a low wall. Heights here count from the ground
const under=c=>floorOf(cellOf(c.x,c.z),c.x,c.z,0,c.jh),lift=c=>c.jh>.05?c.jh-under(c):0;
const wallAt=(x,y,z)=>y<H(x,z)+.5||!inRoom(z)&&cellOf(x,z).some(o=>!o.low&&!o.thin&&y<o.y+o.h+.9&&x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3&&(inP(o.p,x,z)||edge(o.p,x,z).d<.35));
const turn=(c,a,s)=>{let d=(a-c.ry)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;c.ry+=d*Math.min(1,s)};
function go(c,x,z,sp,dt){let a=Math.atan2(x-c.x,z-c.z);if(c.side>0){c.side-=dt;a+=c.sd*1.5}turn(c,a,dt*9);const ox=c.x,oz=c.z;c.x+=Math.sin(a)*sp*dt;c.z+=Math.cos(a)*sp*dt;bump(c,.6);if(Math.hypot(c.x-ox,c.z-oz)<sp*dt*.45){c.stuck+=dt;if(c.stuck>.25){c.stuck=0;c.side=.7+R()*1.2;c.sd=R()<.5?-1:1}}else c.stuck=0;c.sp=sp}
const attended=()=>S.done.some((v,i)=>v==1&&S.t<CLASSES[i]+CLASS_LEN);
const inClass=()=>CLASSES.some(c=>S.t>=c&&S.t<c+CLASS_LEN);
const SCH=['ai','math','cyber','nano','auto'];
function think(c,dt){if(c.st=='courier'||c.st=='wolf'||c.st=='seller'||c.post&&c.post.busy)return; // a guard with a bat is moved by dorms()
 c.sp=0;c.cd-=dt;c.blk=Math.max(0,c.blk-dt);
 if(c.held)return;
 if(c.down){c.down-=dt;if(c.down<=0){if(c.tag){c.down=1;drop(c);return}c.down=0;c.hp=c.max;c.st=c.kind=='student'?'flee':'wander';c.node=null;c.wait=5}return}
 if(c.stun>0){c.stun-=dt;return}
 const d=dist(c,me),sees=!me.hide&&d<30;
 if(c.kind=='guard'){
  if(bang&&Math.hypot(bang.x-c.x,bang.z-c.z)<45){if(Math.hypot(bang.x-c.x,bang.z-c.z)>3)go(c,bang.x,bang.z,6.5,dt);return}
  if(sees&&d<26&&tr>0)seen=0;
  if(!c.dm&&sees&&d<14&&inClass()&&!attended()&&tr<45){trouble(50-tr);say(c,'Why are you not in class?')}
  if(tr>=40&&sees&&!me.intr){if(!c.yell){c.yell=1;say(c,pick(['Stop right there!','You! Come here!','Student card, now!']))}
   go(c,me.x,me.z,c.cd>0?1:GUARD_SPEED+(tr>=75?1.6:0),dt);if(d<1.8&&c.cd<=0&&mode=='play'&&!me.held&&!me.safe&&lift(me)<1){if(tr>=75)caught();else holdMe(c)}return}
  if(tr>0&&sees&&d<16){if(!c.yell){c.yell=1;say(c,pick(['Hey, calm down!','I am watching you.','No trouble here.']))}if(d>5)go(c,me.x,me.z,3.6,dt);else turn(c,Math.atan2(me.x-c.x,me.z-c.z),dt*6);return}
  if(tr<=0)c.yell=0;
  if(c.st=='post'){const h=Math.hypot(c.x-c.home.x,c.z-c.home.z);if(h<1){turn(c,c.face,dt*4);c.node=null}else if(h<9)go(c,c.home.x,c.home.z,4.5,dt);else{if(c.node==null)c.node=nearest(c.x,c.z);const n=G[c.node];if(Math.hypot(c.x-n[0],c.z-n[1])<2)c.node=hop(c.rt,c.node);go(c,G[c.node][0],G[c.node][1],5,dt)}return}}
 if(c.kind=='bully'&&c.st!='fight'&&d<(c.tag?10:7)&&!me.hide&&(c.tag?1:S.m>0)){c.st='fight';c.cd=.6;say(c,pick(['What are you looking at?','Wrong place, my friend.','Look who is here!','Your lunch money. Now.']));if(!lock)lock=c}
 if(c.kind=='student'&&c.st=='wander'&&!c.inside&&S.fac[c.sch]<25&&d<6&&R()<dt*.25){c.st='fight';c.cd=.7;say(c,'You messed with our school!')}
 if(c.st=='idle'){if(d<9)turn(c,Math.atan2(me.x-c.x,me.z-c.z),dt*5);return}
 if(c.st=='guardspot'){turn(c,Math.atan2(me.x-c.x,me.z-c.z),dt*3);return}
 if(c.st=='fight'){if((d>26&&!c.tag)||me.hide){c.st=c.tag?'guardspot':'wander';c.node=null;return}
  if(c.wind>0){c.wind-=dt;c.sp=0;if(c.wind<=0){c.atk=.28;c.mv=R()<.3?3:R()<.5?1:2;c.cd=.9+R()*1.1;if(d<2.5*Math.max(1,c.size*.9)&&lift(me)<1.2)hurtMe(c.dmg,c)}return}
  let near2=0;for(const p of people)if(p!=c&&p.st=='fight'&&!p.down&&dist(p,me)<2.6)near2++;
  if(near2>=2&&d<6){turn(c,Math.atan2(me.x-c.x,me.z-c.z),dt*8);const e=c.orb||(c.orb=R()<.5?-1:1),a=c.ry+e*1.57;c.x+=Math.sin(a)*2.2*dt;c.z+=Math.cos(a)*2.2*dt;bump(c,.6);c.sp=2.2;return}
  if(d>1.9*Math.max(1,c.size*.85))go(c,me.x,me.z,c.kind=='student'?5:6,dt);else{turn(c,Math.atan2(me.x-c.x,me.z-c.z),dt*10);if(me.atk>0&&c.blk<=0&&R()<dt*(c.size>1?5:2.2))c.blk=.7;if(c.cd<=0&&c.blk<=0)c.wind=.4}return}
 if(c.st=='flee'){c.wait-=dt;const a=Math.atan2(c.x-me.x,c.z-me.z);go(c,c.x+Math.sin(a)*5,c.z+Math.cos(a)*5,6.5,dt);if(c.wait<0){c.st='wander';c.node=null}return}
 if(c.kind=='student'){if(c.node==null)c.node=nearest(c.x,c.z);if(c.err){turn(c,Math.atan2(me.x-c.x,me.z-c.z),d<9?dt*4:0);return}const cl=CLASSES.find(k=>S.t>=k-35&&S.t<k+CLASS_LEN);
  if(c.inside){if(!cl){c.inside=0}return}
  if(cl){const k=c.sch||(c.sch=pick(SCH)),p=D[k];if(dist(c,p)<3||(S.t>=cl&&d>45)){c.inside=1;c.x=p.x;c.z=p.z;c.node=nearest(p.x,p.z);return}
   const n=G[c.node];if(Math.hypot(c.x-n[0],c.z-n[1])<2||(c.tm=(c.tm||0)+dt)>14){c.tm=0;const m=hop(FD[k],c.node);c.last=c.node;if(m==c.node)c.fin=1;c.node=m}
   if(c.fin||dist(c,p)<12)go(c,p.x,p.z,5,dt);else go(c,G[c.node][0],G[c.node][1],5,dt);return}c.fin=0}
 if(c.kind=='bully'){if(c.wait>0){c.wait-=dt;return}go(c,c.tx,c.tz,3,dt);c.tm=(c.tm||0)+dt;if(Math.hypot(c.x-c.tx,c.z-c.tz)<1.5||c.tm>8){c.tm=0;c.wait=R()*4;c.tx=c.home.x+R()*14-7;c.tz=c.home.z+R()*12-6}return}
 // students and guards stroll along the real paths
 if(c.wait>0){c.wait-=dt;return}if(c.node==null)c.node=nearest(c.x,c.z);const n=G[c.node];go(c,n[0]+(c.off||(c.off=R()*2-1)),n[1]+c.off,3.2,dt);c.tm=(c.tm||0)+dt;
 if(Math.hypot(c.x-n[0],c.z-n[1])<2.2||c.tm>12){c.tm=0;let o=n[2].filter(i=>i!=c.last&&mayGo(c,i));if(!o.length)o=n[2];let m=pick(o);const far=c.kind=='guard'?Math.hypot(n[0]-c.home.x,n[1]-c.home.z)>40:Math.hypot((n[0]-10)/190,(n[1]-20)/170)>1;if(far){const h=c.kind=='guard'?c.home:{x:10,z:0};m=n[2].reduce((a,b)=>Math.hypot(G[b][0]-h.x,G[b][1]-h.z)<Math.hypot(G[a][0]-h.x,G[a][1]-h.z)?b:a)}c.last=c.node;c.node=m;if(R()<.06)c.wait=R()*5}}
// joints: 0 L arm, 1 L elbow, 2 R arm, 3 R elbow, 4 L leg, 5 L knee, 6 R leg, 7 R knee, 8 torso pitch, 9 torso twist, 10 head, 11 lift, 12 body pitch, 13 arm spread
const PZ=new Float32Array(14),FEET=by3(14,22,30); // further than FEET, nobody sees where a foot stands
function pose(c,dt){
 const f=Math.exp(-7*dt);if(Math.abs(c.kx)+Math.abs(c.kz)>.1){c.x+=c.kx*dt;c.z+=c.kz*dt;c.kx*=f;c.kz*=f;bump(c,.6)}
 {const gy=H(c.x,c.z);c.y+=(gy-c.y)*Math.min(1,dt*18);if(Math.abs(gy-c.y)>2)c.y=gy}
 const ti=mode=='title',d=ti?Math.hypot(c.x-cam.position.x,c.z-cam.position.z)*by3(1,.8,.6):dist(c,me);c.atk=Math.max(0,c.atk-dt);c.hurt=Math.max(0,c.hurt-dt);if(c.fall)c.fall=Math.max(0,c.fall-dt*.8);
 c.g.visible=!c.inside&&d<by3(60,80,105)&&!(c==me&&(me.hide||mode=='title'))&&(ti||c==me||(c.x-cam.position.x)*fwd.x+(c.z-cam.position.z)*fwd.z>-4);if(!c.g.visible){c.feet&&c.feet.fill(0);return}
 const sh=!ti&&d<by3(14,26,36);if(c.shw!==sh){c.shw=sh;c.g.traverse(m=>{if(m.isMesh&&m!=c.bar)m.castShadow=sh&&!m.userData.face})}
 const p=PZ,t=performance.now()/1000;let stand=0;p.fill(0);p[13]=.1;
 if((c==me&&me.ride)||c.act==ACT.ride){const b=c!=me||me.ride=='bike';if(b){c.ph+=(c==me?me.v:c.sp)*dt*.55;const q=Math.sin(c.ph),k=Math.cos(c.ph);p[0]=p[2]=-1.02;p[1]=p[3]=-.42;p[8]=.42;p[13]=.02;p[4]=-1.02+q*.34;p[6]=-1.02-q*.34;p[5]=1.28-k*.3;p[7]=1.28+k*.3;p[11]=.36}else{p[9]=1.1;p[13]=.75;p[1]=p[3]=-.5;p[4]=-.45;p[6]=.35;p[5]=p[7]=.55;p[8]=.18;p[11]=.12}}
 else if(c==me?me.sit&&mode!='look':c.act==ACT.bench||c.act==ACT.dine){p[4]=p[6]=-1.55;p[5]=p[7]=1.52;p[11]=-.67+((c==me?me.sit:SEATS.find(s=>s.lift!=null&&dist(c,s)<.5))?.lift||0);p[0]=p[2]=-.62;p[1]=p[3]=-.7;p[13]=.05;p[8]=-.03+Math.sin(t*2+c.ph)*.012;p[10]=Math.sin(t*.6+c.ph)*.16;if(c==me?me.dining:c.act==ACT.dine){const m=Math.max(0,Math.sin(t*2.4+c.ph));p[2]=-.75-m*.45;p[3]=-.8-m*1.15;p[8]=.1-m*.03;p[10]=0}}
 else if(c.act>=POSTURE.sit&&c.act<=POSTURE.point&&c.act!=POSTURE.out){p[4]=p[6]=-2.05;p[5]=p[7]=2.35;p[11]=-1.28;p[0]=p[2]=-.95;p[1]=p[3]=-.55;p[13]=.04;p[8]=.1;p[10]=Math.sin(t*.8+c.ph)*.12;if(c.act==POSTURE.closed){p[0]=p[2]=-1.75;p[1]=p[3]=-2.15;p[13]=-.2;p[8]=.3;p[10]=0}if(c.act==POSTURE.point){p[2]=-1.5;p[3]=-.05;p[8]=.02}}
 else if(c.asleep){p[12]=-1.5;p[11]=.26;p[0]=p[2]=-.35;p[1]=p[3]=-1.35;p[13]=-.12;p[4]=p[6]=.02;p[5]=p[7]=.04;p[8]=Math.sin(t*1.5)*.025;p[10]=.25}
 else if(c.down||c.fall>0||c.act==POSTURE.out||c.act==ACT.down)lie(c,p,t,dt);
 else if(rising(c,p,dt));
 else{stand=1;
  if(c.sp>.3){c.ph+=c.sp*dt*(c.sp>8?1.02:1.35);const a=Math.min(1,.42+c.sp*.05),q=Math.sin(c.ph),k=Math.cos(c.ph),run=c.sp>5.5;p[4]=-q*a;p[6]=q*a;p[5]=Math.max(0,k)*a*(run?1.5:.9)+.08;p[7]=Math.max(0,-k)*a*(run?1.5:.9)+.08;p[0]=q*a*.9;p[2]=-q*a*.9;p[1]=p[3]=run?-1.35:-.3;p[8]=run?.2:.04;p[9]=q*.12;p[11]=Math.abs(q)*.07}
  else{p[8]=Math.sin(t*2+c.ph)*.015;p[0]=.04;p[2]=.04;p[1]=p[3]=-.18;p[10]=Math.sin(t*.7+c.ph)*.1;p[5]=p[7]=.05}
  const g=c.st=='fight'||(c==me&&mode!='look'&&(comboT>-1||(lock&&lock.st=='fight')));
  if(g){p[0]=-.95;p[2]=-.75;p[1]=-1.75;p[3]=-1.95;p[13]=.22;p[8]+=.12;p[9]=.3;if(c.sp<.3){p[4]=-.3;p[6]=.25;p[5]=.35;p[7]=.35;p[11]=-.08+Math.sin(t*6+c.ph)*.03}}
  if(c.blk>0){p[0]=p[2]=-1.5;p[1]=p[3]=-2;p[13]=-.12;p[8]=.2;p[9]=0}
  if(c.held){p[0]=p[2]=-.5+Math.sin(t*14)*.35;p[1]=p[3]=-.8;p[13]=.6;p[8]=-.1+Math.sin(t*11)*.1}
  if(c==me&&me.grab){p[0]=p[2]=-1.35;p[1]=p[3]=-.35;p[13]=.02;p[8]=.15}
  if(c==me&&me.held){p[0]=p[2]=-.3+Math.sin(t*18)*.5;p[13]=.7;p[8]=Math.sin(t*15)*.2}
  if(c.act==ACT.give){p[0]=p[2]=-1.3;p[1]=p[3]=-.3;p[13]=-.02;p[8]=.14}else if(c.act==ACT.gave){p[2]=-2.7+Math.sin(t*9)*.25;p[3]=-.5;p[13]=.3}else if(c.act==ACT.garantita||c.act==ACT.pizza){const m=Math.max(0,Math.sin(performance.now()/420));p[0]=p[2]=-1-m*.25;p[1]=p[3]=-.75-m*.3;p[13]=-.02;p[8]=m*.08}else if(c.act==ACT.hold||c.act==ACT.tray){p[0]=p[2]=-1;p[1]=p[3]=-.75;p[13]=-.02}
  if(c.act==ACT.kneel||c.act==ACT.press){stand=0;const b=c.act==ACT.press?pump(t):0;p[4]=p[6]=-.35;p[5]=p[7]=1.75;p[11]=-.86;p[8]=.75+b*.09;p[0]=p[2]=c.act==ACT.press?-.95-b*.1:-.8;p[1]=p[3]=c.act==ACT.press?-.05:-.6;p[13]=c.act==ACT.press?-.2:0;p[10]=.1}
  if(c.stun>0&&!c.held){p[8]=.3;p[9]=Math.sin(t*5)*.25;p[10]=Math.sin(t*4)*.4}
  if(c.wind>0){p[2]=.5;p[3]=-1.9;p[9]=-.6}
  feet(c);if(c.up){p[4]=-.7;p[5]=1.1;p[6]=-.2;p[7]=.8;p[13]=.5}
  if(c==me&&me.climb){p[0]=p[2]=-2.8;p[1]=p[3]=-.4;p[4]=-1;p[5]=1.4}
  if(c.kind=='guard'&&!c.held&&c.sp>7){p[2]=-1.6;p[3]=-.3}
  if(c.atk>0)switch(c.mv){case 1:p[0]=-1.6;p[1]=-.1;p[9]=-.55;p[8]=.25;break;case 2:p[2]=-1.6;p[3]=-.1;p[9]=.6;p[8]=.25;break;case 3:p[2]=-1.45;p[3]=-.9;p[9]=1.05;p[8]=.3;p[13]=.5;break;case 4:p[2]=-2.6;p[3]=-1;p[9]=.7;p[8]=-.2;p[11]=.15;break;case 5:p[6]=-1.5;p[7]=1.7;p[8]=.25;break;case 6:p[0]=p[2]=-2;p[1]=p[3]=-.3;p[8]=.55;break;case 7:p[2]=-1.9;p[3]=-.5;p[9]=.3;break;case 8:p[2]=-2.5;p[3]=-.5;p[13]=.3;break;case 9:p[0]=p[2]=-.9;p[1]=p[3]=-.5;p[13]=.9;p[8]=-.12}
  if(c.hurt>0){p[8]=-.35;p[10]=.4;p[9]=.4}}
 const wild=stunt(c,p,dt),z=c.pz,e=1-Math.exp(-(wild||c.atk>0||c.hurt>0?30:15)*dt);for(let i=0;i<14;i++){z[i]+=(p[i]-z[i])*e;if(!(Math.abs(z[i])<9))z[i]=p[i]}
 const[a,b,q,h,l,k,m,n]=c.J;a.rotation.set(z[0],0,-z[13]);b.rotation.x=z[1];q.rotation.set(z[2],0,z[13]);h.rotation.x=z[3];l.rotation.x=z[4];k.rotation.x=z[5];m.rotation.x=z[6];n.rotation.x=z[7];c.tor.rotation.set(z[8],z[9],0);c.head.rotation.set(-z[8]*.7+z[10]*.3,-z[9]*.8+z[10],0);c.bd.rotation.x=z[12];settle(c,z,H,bump);whirl(c);plant(c,z,H,dt,!stand||!!wild||d>FEET);
 c.g.position.set(c.x,c.y+c.jh,c.z);c.g.rotation.y=c.ry;
 if(c.bar){const b=c.bar;b.visible=!c.down&&c.act!=ACT.down&&c.hp<c.max&&!(net&&performance.now()-c.hitAt>6000);if(b.visible){b.scale.x=Math.max(.02,c.hp/c.max);b.rotation.y=yaw-c.ry}}}
function sim(dt){
 S.t+=dt*MIN_PER_SEC;
 CLASSES.forEach((k,i)=>{if(!S.done[i]&&S.t>=k+30){S.done[i]=2;S.abs++;save();beep(120,.4,'sawtooth');if(S.abs>=MAX_ABS)panel('Excluded!',`${MAX_ABS} absences. The module is gone and so is your semester. Your missions are kept.`,'Retake the semester',()=>{S=Object.assign(fresh(),{g:S.g,sch:S.sch,hj:S.hj,av:S.av,m:S.m,cash:S.cash,it:S.it,fac:S.fac});tr=0;failM();put(home());save()});else toast(`Absence ${S.abs} of ${MAX_ABS}`)}});
 if(mode!='play')return;if(S.t>=1380)return sleep();
 if(!world(dt))return; // hiding, being held, climbing, riding timers
 let x=(K.d?1:0)-(K.a?1:0)+jx,y=(K.s?1:0)-(K.w?1:0)+jy,l=Math.hypot(x,y);me.sp=0;me.cd-=dt;comboT-=dt;me.stun=Math.max(0,me.stun-dt);if(me.stun||raceUi.held)l=0;const L=lock&&!lock.down&&!me.ride?lock:null;
 if(me.ride)ride(dt,x,y,l);else if(l>.12){const W=0,run=me.blk||me.grab?0:ENDLESS_RUN?l>.6:(K.shift||(jid!==null&&l>.96))&&st>1,dl=L?dist(L,me):99,top0=W=='bike'?25:W?20:me.grab?2.6:me.blk?2.6:L&&dl<9?6.5:run?SPRINT:WALK,sp=W?(me.v=(me.v||0)+(top0*Math.min(1,l)-(me.v||0))*Math.min(1,dt*1.6)):top0*Math.min(1,l);st=ENDLESS_RUN?100:clamp(st+(run?-22:12)*dt,0,100);const a=Math.atan2(x*Math.cos(yaw)+y*Math.sin(yaw),-x*Math.sin(yaw)+y*Math.cos(yaw));let ma=a;if(W){turn(me,a,dt*3.4);ma=me.ry}else if(L&&dl<9){turn(me,Math.atan2(L.x-me.x,L.z-me.z),dt*14)}else if(!me.grab)turn(me,a,dt*14);if(L&&dl>7&&l>.85&&Math.cos(a-Math.atan2(L.x-me.x,L.z-me.z))<-.2)lock=null;const m=me.atk>0?.3:1;const gx=Math.sin(ma),gz=Math.cos(ma),up=(H(me.x+gx*.8,me.z+gz*.8)-H(me.x,me.z))/.8,k=m*(up>1?.35:1);me.x+=gx*sp*k*dt;me.z+=gz*sp*k*dt;me.sp=sp;{const ox=me.x,oz=me.z;bump(me,.6);if(W&&Math.hypot(me.x-ox,me.z-oz)>.25&&sp>12){me.v=0;me.stun=.5;beep(80,.2);dismount()}}if(lookT<=0&&!L)yaw-=x/l*dt*(W?1.5:1.1)}else if(me.ride){me.v=(me.v||0)*Math.exp(-1.1*dt);me.x+=Math.sin(me.ry)*me.v*dt;me.z+=Math.cos(me.ry)*me.v*dt;me.sp=me.v;bump(me,.6)}else st=Math.min(100,st+20*dt);
 lookT-=dt;if(L){turn(me,Math.atan2(L.x-me.x,L.z-me.z),dt*8);if(lookT<=0){let w=Math.atan2(me.x-L.x,me.z-L.z)+.32,d=(w-yaw)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;yaw+=d*Math.min(1,dt*2.6)}}
 if(lock&&(lock.down||lock.inside||dist(lock,me)>22||!people.includes(lock)))lock=null;
 if(tr>0){seen+=dt;if(seen>2||me.hide){tr=Math.max(0,tr-dt*(me.hide?26:7));if(!tr)toast('Nobody is looking for you now')}}
 for(const c of[...people])if(c!=me&&mode=='play')think(c,dt);
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){const a=people[i],b=people[j];if(a.down||b.down||a.inside||b.inside||a.held||b.held||a.hide||b.hide)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),m=.62*(a.size+b.size);if(d<m&&d>.01){const p=(m-d)/d/2;if(a.st!='idle'){a.x-=dx*p;a.z-=dz*p}if(b.st!='idle'){b.x+=dx*p;b.z+=dz*p}}}
 if(S.m==2&&step){raceT-=dt;const r=RACE[ring];if(Math.hypot(me.x-r[0],me.z-r[1])<3.2){ring++;beep(600+ring*60,.12,'triangle',.1);if(ring>=RACE.length)winM()}else if(raceT<=0){step=0;toast('Too slow! Ask Yacine again')}}
}
/* ---------- PHONE ---------- */
let netItem=null;const orderAt=()=>net?net.coming&&net.coming.at:order&&bodies.get(order.rider.id);
const jerya=createJerya({send:()=>net&&net.run,at:s=>({x:me.x,z:me.z,h:H(me.x,me.z),bike:me.ride=='bike'||!!me.ride&&s=='run',out:inRoom(me.z)?'inside':me.down||me.held||me.hide||me.act==ACT.down?'down':null}),plan:()=>({picture:plan,x0:MX0,z0:MZ0,k:MS}),hour:()=>S.t/60,toast,beep:()=>beep(620,.05,'sine',.07),phone:{open:()=>phone.openApp(jerya.app),close:()=>phone.close()}});
const chat=createChat({send:m=>!!net&&net.chat(m),online:()=>net?net.info.online:0,me:()=>net?net.id:0,tint:id=>tint(id),places:MEETINGS,toast,beep:up=>beep(up?620:480,.05,'sine',.05),
 go(p){meet=p;route=[];routeT=0;phone.close();if(mode=='wolf')toast(`Get up, then follow the line to ${p.name}`)},again(){save();location.reload()},phone:{open:()=>phone.openApp(chat.app),close:()=>phone.close()}});
const phone=createPhone({clock:()=>{const t=S.t|0;return`${String(t/60|0).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`},
 place:()=>{if(rooms.shown>=0)return'inside '+HOUSES[rooms.shown].name;const d=dormAt(me.x,me.z);if(d)return'Mahelma '+d.n;let b,m=1e9;for(const k in D){const q=dist(D[k],me);if(q<m){m=q;b=D[k]}}return'near '+b.n},
 cash:()=>net?null:S.cash,
 order(i){if(net){netItem=i;net.order(i.id);return}if(mode!='play'||me.hide||me.held||me.climb)return'Not now. Get somewhere open first.';if(order)return'One order at a time.';if(S.cash<i.price)return`You need ${i.price} DA. Help students with a blue mark to earn some.`;const r=fleet&&fleet.order(me);if(!r)return'Your last rider is still here. Try again in a moment.';S.cash-=i.price;order={item:i,rider:r};save()},
 coming(){if(net){const c=net.coming;return c&&netItem?{item:netItem,distance:c.distance}:null}return order?{item:order.item,distance:Math.round(Math.hypot(order.rider.body.x-me.x,order.rider.body.z-me.z)*2)}:null},
 apps:[jerya.app,chat.app,{name:'Map',icon:'🗺️',open:()=>bigMap()},{name:'Status',icon:'🎓',open:()=>menu()}],beep:()=>beep(620,.05,'sine',.07)});
$('phoneb').onclick=()=>{if(!raceUi.on&&(mode=='play'||mode=='online'))phone.toggle()};
/* ---------- LOUP-GAROU: the circle between the Library and the Auditorium. Alone it runs here, online on the server ---------- */
let ring8=null,cast=new Map(),ringT=0;const idle=()=>mode=='online'&&!me.ride&&!me.sit||mode=='play'&&!me.sit&&!me.ride&&!me.held&&!me.hide&&!me.climb&&!me.grab&&tr<40;
const wolfUi=createWolfUi({send:m=>net?net.wolf(m):ring8&&ring8.message('me',{id:0,name:'You',body:me},m),actor:id=>net?net.actor(id):id==0?me:cast.get(id),
 near:()=>Math.hypot(me.x-CIRCLE.x,me.z-CIRCLE.z)<CIRCLE.join&&(mode=='wolf'||idle()),
 seated(i,n){phone.close();if(i==null){if(mode=='wolf')mode=net?'online':'play';me.act=0;return}mode='wolf';lock=null;jx=jy=0;const s=seatAt(i,n);yaw=s.ry+Math.PI;pit=.42;if(!net){me.sp=me.jh=0;me.kx=me.kz=0}},
 say:(c,t)=>say(c,t,3),label:nameOver,beep:up=>beep(up?560:220,.09,'triangle',.08)});
// one body for everybody the computer puts there: somebody new sits down, or a seat goes away
function castNow(cast,now){for(const[id,c]of cast)if(!now.some(p=>p.look.id==id)){drop(c);cast.delete(id)}
  for(const p of now){let c=cast.get(p.look.id);if(!c){c=person('friend',p.body.x,p.body.z,{fem:p.look.g=='f'?1:0,scarf:p.look.g=='f'&&p.look.seed%2?'#8a5560':0,top:p.look.name==ANIMATOR?'#4a2f7d':pick(['#2f7de1','#14a88f','#e0a010','#7a4fd6','#c9603a','#55637d'])});c.st='wolf';cast.set(p.look.id,c)}c.x=p.body.x;c.z=p.body.z;c.ry=p.body.ry;c.sp=p.body.sp;c.act=p.act}}
function circleStep(dt){if(!net&&mode!='title'){if(!ring8){let n=100;ring8=createCircle(R,()=>++n,{players:WOLF_BOTS,animator:ANIMATOR})}
  if(mode=='play'||mode=='wolf')for(ringT=Math.min(.25,ringT+dt);ringT>=STEP;ringT-=STEP)ring8.step();
  castNow(cast,ring8.people);
  const n=ring8.news('me');if(n)wolfUi.update(n)}
 wolfUi.frame(dt,mode!='play'&&mode!='online'||phone.isOpen)}
/* ---------- RACES: the line on the ring road. Alone they run here, online on the server ---------- */
const arenaUi=createArenaUi({me,toast,go(){meet=MEETINGS.find(m=>m.key=='arena');route=[];routeT=0}});
const boutUi=createBoutUi({T,scene:sc,me,net:()=>net,idle:()=>mode=='online'&&!phone.isOpen,face(){const v=boutUi.view,a=v.you/v.rows.length*2*Math.PI;yaw=v.mode=='all'?Math.atan2(Math.cos(a),Math.sin(a)):v.rows[v.you].side?Math.PI/2:-Math.PI/2;pit=.3},tone:(f,d)=>beep(f,d,'triangle',.12),win:win3,board:t=>arena.board(t)});
const raceUi=createRaceUi({T,scene:sc,tex,still:calm,world:FW,me,yaw:()=>yaw,net:()=>net,
 free:()=>net?(mode=='online'||mode=='race')&&!me.sit&&!(net.hurt&&net.hurt[1]):(mode=='play'||mode=='race')&&!me.held&&!me.hide&&!me.climb&&!me.grab&&!me.down&&tr<40&&!(S.m==2&&step),
 prepare(){standUp();if(me.ride)dismount();letGo(0);lock=null;tr=0;jx=jy=0;me.kx=me.kz=0},ride(i){bikes.ride(i);beep(330,.08,'triangle',.08)},
 cast(l){const c=person('friend',0,0,{fem:l.g=='f'?1:0,scarf:l.g=='f'&&l.seed%2?'#8a5560':0,top:COL[l.sch]});c.st='wolf';return c},drop,bike:raceBike,
 save:()=>jerya.race?jerya.save:null,idle:()=>(mode=='play'||mode=='online')&&!phone.isOpen,cover(on){if(on&&(mode=='play'||mode=='online')){phone.close();mode='race';lock=null;jx=jy=0}else if(!on&&mode=='race')mode=net?'online':'play'},
 tone:(f,d)=>beep(f,d,'triangle',.12),win:win3,toast,plan:()=>({c:plan,x:MX0,z:MZ0,s:MS})});
let raceOn=false;function raceStep(dt){raceUi.frame(dt,mode=='play'||mode=='race');const on=raceUi.on;if(on!=raceOn){raceOn=on;route=[];routeT=0;if(on)yaw=raceUi.line.ry+Math.PI}if(!on)return;if(raceUi.held&&lookT<=0)yaw=raceUi.line.ry+Math.PI;me.safe=1;route=raceUi.ahead();routeT=1}
/* ---------- TABLES: games for several people. Alone they run here, online on the server ---------- */
let host=null,mates=new Map(),hostT=0;
const tableUi=createTableUi({send:m=>net?net.table(m):host&&host.message('me',{id:0,name:'You',body:me},m),actor:id=>net?net.actor(id):id==0?me:mates.get(id),near:()=>idle()?tableNear(me):-1,label:nameOver,beep:up=>beep(up?560:220,.09,'triangle',.08),
 seated(p){phone.close();if(!p){me.sit=null;cam.clearViewOffset();if(mode=='table')mode=net?'online':'play';return}mode='table';lock=null;jx=jy=0;me.sit=stoolAt(p.table,p.stool);yaw=me.sit.ry+Math.PI+.45;pit=.5;if(!net){me.sp=me.jh=0;me.kx=me.kz=0}}});
function tableStep(dt){if(!net&&mode!='title'&&mode!='look'){if(!host){let n=1000;host=createTables(R,()=>++n,{games:TABLE_GAMES,players:WOLF_BOTS,broke:e=>console.error(e)})}
  if(mode=='play'||mode=='table')for(hostT=Math.min(.25,hostT+dt);hostT>=STEP;hostT-=STEP)host.step();
  castNow(mates,host.people);const n=host.news('me');if(n)tableUi.update(JSON.parse(JSON.stringify(n)))}
 tableUi.frame(dt,mode!='play'&&mode!='online'||phone.isOpen);
 if(mode=='table')cam.setViewOffset(innerWidth,innerHeight,0,innerHeight>560?innerHeight*.37:0,innerWidth,innerHeight)}
/* ---------- DRAW ---------- */
const MS=3,[MX0,MX1,MZ0,MZ1]=[-225,300,-215,245],plan=document.createElement('canvas');plan.width=(MX1-MX0)*MS;plan.height=(MZ1-MZ0)*MS;
{const g=plan.getContext('2d');g.scale(MS,MS);g.translate(-MX0,-MZ0);g.fillStyle='#b5c485';g.fillRect(MX0,MZ0,600,600);g.fillStyle='#e8dcc6';g.beginPath();g.ellipse(-14,-72.5,78,54,0,0,7);g.fill();g.fillStyle='#dcae62';for(const[y,q]of[[-36,1],[-104,-1]]){g.beginPath();g.ellipse(-22,y,42,13,q*-.04,0,7);g.fill()}g.fillStyle='#b9584a';g.fillRect(-48,-79,54,14);const path=p=>{g.beginPath();p.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]))};g.fillStyle='#a5a9b2';for(const p of CAMPUS.p){path(p);g.fill()}g.lineCap=g.lineJoin='round';for(const t of[2,0,1])for(const q of CAMPUS.r)if(q.t==t){g.lineWidth=q.w;g.strokeStyle=['#ffffff','#f3e4bd','#d5d8de'][t];path(q.p);g.stroke()}g.strokeStyle='#6b5544';g.lineWidth=1.5;for(const p of CAMPUS.l){path(p);g.stroke()}g.strokeStyle='#8d9aa0';g.lineWidth=1;for(const w of CAMPUS.f){path([[w[1],w[2]],[w[3],w[4]]]);g.stroke()}g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='butt';for(const f of CAMPUS.s){path([[f[0],f[1]],[f[3],f[4]]]);g.setLineDash([.8,.8]);g.strokeStyle='#8a7550';g.lineWidth=f[6];g.stroke();g.setLineDash([])}for(const b of CAMPUS.b){g.fillStyle=COL[b.k];g.beginPath();for(const p of[b.p,...b.q]){p.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]));g.closePath()}g.fill('evenodd')}}
let route=[],routeT=0;const findRoute=p=>{const f=field(nearest(p.x,p.z));const at=onMap(HOUSES,me);let n=nearest(at.x,at.z);route=[];for(let i=0;i<300;i++){route.push(G[n]);const m=hop(f,n);if(m==n)break;n=m}route.push([p.x,p.z])};
const arrow=(g,k)=>{g.rotate(-me.ry);g.scale(k,k);g.fillStyle='#14213a';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(0,13);g.lineTo(9,-9);g.lineTo(-9,-9);g.closePath();g.stroke();g.fill()};
const indoorMap=createIndoorMap({overlay:$('big'),doors:HOUSES,player:()=>me,paintCampus:paintCampusMap,drawPlayer:arrow});
const line=(g,X,Z,w)=>{g.strokeStyle='#ff5a1f';g.lineWidth=w;g.lineJoin='round';g.beginPath();route.forEach((a,i)=>g[i?'lineTo':'moveTo'](X(a[0]),Z(a[1])));g.stroke()};
// round radar: turns with the camera. Left arc = health, right arc = trouble
const mg=$('map').getContext('2d'),TRC=()=>tr>=75?'#e8252b':tr>=40?'#ff8a1f':'#ffd23c';
const SHADES=['#19c3e8','#e0449a','#ff8a1f','#2fae48','#9a5cf0','#ffd23c'],tint=id=>SHADES[id%SHADES.length];
function drawMap(){const g=mg,c=Math.cos(yaw),n=Math.sin(yaw);if(!indoorMap.paintMini(g,yaw)){const at=onMap(HOUSES,me),s=1.75;g.clearRect(0,0,256,256);g.save();g.beginPath();g.arc(128,128,102,0,7);g.fillStyle='#b5c485';g.fill();g.clip();g.translate(128,128);g.rotate(yaw);const X=x=>(x-at.x)*s,Z=z=>(z-at.z)*s;g.drawImage(plan,X(MX0),Z(MZ0),plan.width/MS*s,plan.height/MS*s);const go2=goalAt();if(go2)line(g,X,Z,6);g.restore();
 const dot=(x,z,col,r,cl)=>{let a=(x-at.x)*s,b=(z-at.z)*s,u=a*c-b*n,v=a*n+b*c,l=Math.hypot(u,v);if(l>94){if(!cl)return;u*=94/l;v*=94/l}g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(128+u,128+v,r,0,7);g.fill();g.stroke()};
 for(const p of people)if(!p.down&&!p.inside){if(p.kind=='guard')dot(p.x,p.z,'#2456c9',7);else if(p.st=='fight'||p.kind=='bully')dot(p.x,p.z,'#d81f33',6);else if(p.err)dot(p.x,p.z,'#19c3e8',7,1)}
 dot(CIRCLE.x,CIRCLE.z,'#7b4fd0',8);dot(raceUi.line.x,raceUi.line.z,'#d8402a',8);dot(ARENA.x,ARENA.z,'#14213a',9,1);{const m=raceUi.goal;if(m)dot(m.x,m.z,'#ff8a1f',11,1)}for(const t of TABLES)dot(t.x,t.z,'#19a866',6);{const o=orderAt();if(o)dot(o.x,o.z,'#1f56b5',10,1)}for(const v of vans.vans)(v.x||v.z)&&dot(v.x,v.z,'#e2231a',10,1);if(net)net.friends().forEach((f,i)=>dot(f.x,f.z,tint(f.id),f.id==meet?12:9,i<6||f.id==meet));if(!net&&M[S.m]){const p=M[S.m].at();dot(p.x,p.z,'#ff8a1f',10,1)}if(E){const p=E.at();dot(p.x,p.z,'#19c3e8',10,1)}if(net&&meet.key)dot(meet.x,meet.z,'#ff5a1f',10,1);
 }g.save();g.translate(128,128);g.rotate(yaw);arrow(g,1.05);g.restore();
 const arc=(a,b,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.arc(128,128,114,a,b,b<a);g.stroke()};const q=Math.PI/2;
 arc(q+.1,3*q-.1,'#0c1322d0',18);arc(q-.1,-q+.1,'#0c1322d0',18);arc(q+.13,q+.13+(Math.PI-.26)*hp/100,hp>35?'#4fcf5a':'#ff3d4d',11);if(tr>0)arc(q-.13,q-.13-(Math.PI-.26)*tr/100,TRC(),11);
 g.fillStyle='#fff';g.font='900 19px Nunito,Arial';g.textAlign='center';g.textBaseline='middle';g.strokeStyle='#14213a';g.lineWidth=5;g.strokeText('N',128+n*88,128-c*88);g.fillText('N',128+n*88,128-c*88)}
// full campus map
function bigMap(){if(mode!='play'&&mode!='online')return;mode='map';indoorMap.open()}
function paintMap(){indoorMap.paint()}
function paintCampusMap(switchHeight=0){friendList();const at=onMap(HOUSES,me);const c=$('bigc'),w=Math.min(innerWidth-32,(innerHeight-(net?300:170)-switchHeight)*525/460),k=Math.min(2,devicePixelRatio||1)*1.25;c.style.width=w+'px';c.width=w*k;c.height=w*k*460/525;const g=c.getContext('2d'),q=c.width/(MX1-MX0),X=x=>(x-MX0)*q,Z=z=>(z-MZ0)*q;g.drawImage(plan,0,0,c.width,c.height);if(goalAt())line(g,X,Z,3*k);
 g.textAlign='center';g.textBaseline='middle';const f=Math.max(11,w/34)*k;g.font=`900 ${f}px Nunito,Arial`;for(const[id,t,x,z]of[['wolf','Loup-Garou',-20,-50],['race','🏁 Races',-17,-24],['race',ARENA_WORDS.map,ARENA.x,ARENA.z],['ai','ENSIA',12,28],['math','NHSM',80,16],['cyber','ENSCS',-122,-20],['nano','ENSNN',128,-42],['auto','ENSTSA',-64,24],['lib','Library',-67,-66],['aud','Auditorium',30,-75],['dir','Tower',73,-128],['dorm','1',118,166],['dorm','2',47,172],['dorm','3',-25,180],['dorm','4',-95,187],['dorm','5',-165,194],['dorm','6',189,141],['dir','Station',228,-166],...RESTAURANTS.map(r=>['eat',r.name,...r.at])]){g.lineWidth=f/3.2;g.strokeStyle='#fff';g.lineJoin='round';g.strokeText(t,X(x),Z(z));g.fillStyle='#14213a';g.fillText(t,X(x),Z(z))}
 const m=net?meet.key&&{at:()=>meet}:M[S.m];if(m){const p=m.at();g.fillStyle='#ff5a1f';g.strokeStyle='#fff';g.lineWidth=2*k;g.beginPath();g.arc(X(p.x),Z(p.z),6*k,0,7);g.fill();g.stroke()}g.save();g.translate(X(at.x),Z(at.z));arrow(g,.8*k);g.restore();
 if(net)for(const[i,f]of[...net.friends().entries()].reverse()){const x=X(f.x),z=Z(f.z),r=(f.id==meet?8:6)*k;g.fillStyle=tint(f.id);g.strokeStyle='#fff';g.lineWidth=2*k;g.beginPath();g.arc(x,z,r,0,7);g.fill();g.stroke();if(i>7&&f.id!=meet)continue;g.font=`900 ${12*k}px Nunito,Arial`;const t=g.measureText(f.name).width/2+5*k,lx=clamp(x,t,c.width-t),ly=z>28*k?z-r-10*k:z+r+10*k;g.fillStyle='#14213ae0';g.beginPath();g.rect(lx-t,ly-8*k,t*2,16*k);g.fill();g.fillStyle='#fff';g.fillText(f.name,lx,ly)}}
// tap a friend: the orange line leads to them until you meet
function friendList(){const box=$('friends');box.hidden=!net;$('big').children[1].hidden=!net&&!TEST_JUMP;if(!net)return;const l=net.friends(),key=l.map(f=>f.id).sort().join();$('big').children[1].textContent=l.length?'Tap a friend to follow a line to them':'Nobody else is on the campus now';
 if(box.dataset.key!=key){box.dataset.key=key;box.replaceChildren(...l.map(f=>{const b=document.createElement('button');b.dataset.id=f.id;b.innerHTML='<i></i><b></b><span></span>';b.children[0].style.background=tint(f.id);b.children[1].textContent=f.name;b.onclick=()=>{meet=meet==f.id?0:f.id;route=[];routeT=0;if(meet)$('bigx').onclick();else paintMap()};return b}))}
 for(const b of box.children){const f=l.find(f=>f.id==b.dataset.id);b.children[2].textContent=f.distance+' m';b.setAttribute('aria-pressed',String(f.id==meet))}}
function meeting(dt){indoorMap.frame(dt);if(!net)return;if(!meet||raceUi.on)return;const f=goalAt();if(!f){meet=0;route=[];toast('Your friend has left.')}else if(f.distance<8){meet=0;route=[];toast(f.key?`You are at ${f.name}`:`You found ${f.name}!`)}else if((routeT-=dt)<0){routeT=1;findRoute(f)}}
$('bigc').onclick=e=>{if(!TEST_JUMP||net||raceUi.on)return;const b=$('bigc').getBoundingClientRect(),n=G[nearest(MX0+(e.clientX-b.left)/b.width*(MX1-MX0),MZ0+(e.clientY-b.top)/b.height*(MZ1-MZ0))];put({x:n[0],z:n[1]});routeT=0;$('bigx').onclick()};
$('bigx').onclick=()=>{indoorMap.close();mode=net?'online':'play'};
const set=(e,v)=>{if(e.textContent!==v)e.textContent=v};const ck=$('clock');ck.innerHTML='<b style="font-weight:400"></b><span></span>';
function hud(){phone.update();jerya.update();chat.update();$('phoneb').hidden=phone.isOpen;if(net){net.hud();boutUi.hud();arenaUi.update((mode=='online'||mode=='map')&&!boutUi.running);return}const t=S.t|0;set(ck.children[0],`${String(t/60|0).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`);set(ck.children[1],`${DAYS[S.day%5]}, week ${1+(S.day/5|0)}`);
 set($('cash').children[0],`${S.cash} DA`);set($('cash').children[1],S.abs?`Absences ${S.abs}/${MAX_ABS}`:'');
 const m=M[S.m],p=goalAt();set($('goal').children[0],E?E.t:m?m.t:'Free roam');set($('goal').children[1],p?`${E?E.d():m.d()} (${Math.round(dist(onMap(HOUSES,me),p))} m)`:S.t>=1080?`Go to ${home().n} to sleep.`:'Class at 09:00 and 14:00. The rest is up to you.');if(eatery.hint)eatery.hint.forEach((t,i)=>set($('goal').children[i],t));
 buttons();drawMap()}
const C1=new T.Color,DARK=new T.Color('#1a2130');
function light(){const t=mode=='title'||trying?640:rooms.shown>=0&&HOUSES[rooms.shown]?.key!='ai'?720:S.t,h=(t-780)/420,east=-h*45-22;heaven.set(t,east,36,cam,C1);shine.update(rd,t);sc.background=rooms.shown>=0?DARK:C1;sc.fog.color.copy(sc.background);
 const n=nightOf(t);daylight(t);for(const m of glow)m.emissiveIntensity=n*.95;lampLight.set(n,sc.fog.near,sc.fog.far);sun.position.set(me.x+east,me.y+48-18*clamp(Math.abs(h),0,1)**2,me.z+36);sun.target.position.set(me.x,me.y,me.z)}
let cd=8.5,tilt=.36,camY=0;const cp=new T.Vector3;
/* ---------- WARDROBE: the player's own body, seen from the front, above the choices ---------- */
let lookA=0;const wardrobe=createWardrobe({turn(px){lookA-=px*.012},change(c){Object.assign(S,{hj:c.hj,av:packAvatar(c.av)});dress()},done(c){keepLook();cam.clearViewOffset();lookDone(c)}});let lookDone=()=>{};
const keepLook=()=>{try{localStorage.setItem('polelife-look',JSON.stringify({g:S.g,sch:S.sch,hj:S.hj,av:S.av}))}catch(e){}},myLook=()=>{let l={};try{l=JSON.parse(localStorage.getItem('polelife-look'))||{}}catch(e){}return{g:l.g=='f'?'f':'m',sch:SCHOOL[l.sch]?l.sch:'ai',hj:l.hj?1:0,av:parseAvatar(l.av)?l.av:null}};
function openWardrobe(done){lookDone=done;lookA=me.ry;me.sp=0;mode='look';dress();wardrobe.open({av:parseAvatar(S.av),g:S.g,hj:S.hj})}
function changeLook(){const back=mode=='panel'||net?'online':'play';$('menu').hidden=$('panel').hidden=true;openWardrobe(()=>{mode=back;if(net)net.dress(S.hj,S.av);else save()})}
function camera(dt){if(mode=='look'){const[ox,oy]=wardrobe.shift();let d=innerWidth<innerHeight?6.4:5.8;for(let q=1;q<d;q+=.3)if(wallAt(me.x+Math.sin(lookA)*q,me.y+1.8,me.z+Math.cos(lookA)*q)){d=Math.max(2.5,q-.3);break}cam.position.set(me.x+Math.sin(lookA)*d,me.y+2,me.z+Math.cos(lookA)*d);cam.lookAt(me.x,me.y+1.5,me.z);cam.setViewOffset(innerWidth,innerHeight,ox,oy,innerWidth,innerHeight);return}if(mode=='title'){const a=calm?.5:performance.now()/22000+.3;cam.position.set(-5+Math.sin(a)*135,92,-20+Math.cos(a)*135);cam.lookAt(-5,14,-20);return}
 let sx,sy,sz,want;const full=(innerWidth<innerHeight?8.6:7.2)+(me.ride?2.2:0); // if a wall is behind the player, tilt the camera up instead of squashing it
 for(let p=pit;;p+=.12){sx=Math.sin(yaw)*Math.cos(p);sy=Math.sin(p);sz=Math.cos(yaw)*Math.cos(p);want=full;for(let d=1;d<full;d+=.4){const x=me.x+sx*d,z=me.z+sz*d,y=me.y+2.2+sy*d;if(wallAt(x,y,z)){want=Math.max(1.6,d-.4);break}}if(want>=6||p>1.35)break}
 tilt+=(Math.asin(sy)-tilt)*Math.min(1,dt*8);{const c=Math.cos(tilt);sx=Math.sin(yaw)*c;sz=Math.cos(yaw)*c;sy=Math.sin(tilt)}
 cd+=(want-cd)*(want<cd?1:Math.min(1,dt*4));camY+=(me.y-camY)*Math.min(1,dt*10);if(Math.abs(camY-me.y)>4)camY=me.y;cp.set(me.x+sx*cd,camY+2.2+sy*cd,me.z+sz*cd);cp.y=Math.max(cp.y,H(cp.x,cp.z)+.6);cam.position.copy(cp);cam.lookAt(me.x-Math.cos(yaw)*-.5,camY+2.3,me.z-Math.sin(yaw)*.5);if(shake>0){shake-=dt;cam.position.x+=(R()-.5)*.3;cam.position.y+=(R()-.5)*.3}}
// where to start: the door, or the nearest point of the path where the camera has room behind the player. Returns [x, z, camera angle]
const openSpot=(p,yaw0)=>{const room=(x,z,b)=>{for(let d=.6;d<9.4;d+=.4)if(wallAt(x+Math.sin(b)*d*.976,H(x,z)+2.2+.218*d,z+Math.cos(b)*d*.976))return 0;return 1};
 for(const c of[[p.x,p.z],...G.filter(g=>Math.hypot(g[0]-p.x,g[1]-p.z)<60&&dormAt(g[0],g[1])==dormAt(p.x,p.z)).sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))])for(let i=0;i<24;i++){const b=yaw0+(i%2?1:-1)*Math.ceil(i/2)*.2618;if(room(c[0],c[1],b))return[c[0],c[1],b]}return[p.x,p.z,yaw0]};
let vw=0,vh=0,last=performance.now();
// too slow? Remove what costs the most, one step at a time. When the processor is the slow part, fewer things are drawn; when it is the graphics chip, fewer pixels
let fn=0,reach=1,qs=0,qn=0,qw=0;const sharp=k=>()=>{rd.setPixelRatio(PR=Math.max(.7,PR*k));vw=0},nearer=k=>()=>{reach*=k;for(const c of CH)c.far*=k};
// castShadow=false during play would rebuild every graphics program and freeze for a second: empty the shadow picture once instead, and leave it
let shade=2;const EASE={shadow(){spots.visible=true;if(!fn){sun.castShadow=false;shade=0;return}const c=sun.shadow.camera;c.far=c.near+.01;c.updateProjectionMatrix();shade=1},near:nearer(.7),nearer:nearer(.7),pixels:sharp(.8),fewer:sharp(.8)},BY={cpu:['shadow','near','nearer','pixels','fewer'],gpu:['pixels','shadow','fewer','near','nearer']},eased=new Set();
const ease=k=>{if(eased.has(k))return;eased.add(k);EASE[k]()};
// round shadows under people, all in one draw, for when real shadows are off
const spots=new T.InstancedMesh(new T.CircleGeometry(.62,14).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}),64);spots.frustumCulled=false;spots.visible=false;sc.add(spots);
const spotM=new T.Matrix4;function drawSpots(){if(!spots.visible)return;let n=0;for(const c of people)if(c.g.visible&&n<64&&!c.g.userData.far){spotM.makeTranslation(c.x,H(c.x,c.z)+.09,c.z);spots.setMatrixAt(n++,spotM)}spots.count=n;spots.instanceMatrix.needsUpdate=true}
if(LITE)for(const k of['shadow','near','pixels'])ease(k);
// the smear is only beauty: under 50 pictures a second, three times in a row (opening the game stutters once), it goes. The other steps wait until 33
const BLUR_MS=20;let dull=0;
const quality=(ms,work)=>{if(bench||mode!='play'&&mode!='online'||ms>400)return;qs+=ms;qw+=work;if(++qn>=75){dull=qs/qn>BLUR_MS?dull+1:0;if(blur&&dull>2)ease('blur');else if(qs/qn>30){const k=BY[qw/qs>.6?'cpu':'gpu'].find(k=>!eased.has(k));if(k)ease(k);if(eased.size==3&&!Q)setTier(-1)}qs=qn=qw=0}};
const perf=createPerf({quality:()=>QN[QX+1],level:()=>eased.size,pixels:()=>rd.domElement.width,gpu:()=>GPU});let worked=0,told=0;
const bench=new URLSearchParams(location.search).has('speed')?createBench({rd,sc,sun,sky,still,people:()=>people.map(c=>c.g),basic:new T.MeshBasicMaterial({color:0x999999}),resize(k){rd.setPixelRatio(k);vw=0},lightest(){for(const k of BY.cpu)ease(k);sun.castShadow=false;shade=0},device:()=>GPU,name:()=>nick||'Player'}):null;
// on the highest level what moves across the picture is smeared along its way, as on film: a second pass over the whole screen, so the first thing to go when frames are slow, whatever seems to be the cause (a weak chip can make the drawing calls themselves slow, which looks like work of the processor)
let blur=QX>1&&!calm&&!bench&&rd.capabilities.isWebGL2?createMotionBlur(T,rd):null;EASE.blur=()=>{if(blur)blur.stop();blur=null};if(blur)for(const k in BY)BY[k].unshift('blur');
const draw=moved=>blur?blur.draw(sc,cam,moved,moved&&me.g.visible?{x:me.x,y:me.g.position.y,z:me.z,tall:2.8,wide:me.ride?2.8:1.5}:null):rd.render(sc,cam);
function frame(now){if(mode=='lost')return;requestAnimationFrame(frame);if(bench)bench.frame(now-last,worked);quality(now-last,worked);if(perf.frame(now-last,worked,rd.info.render)&&net){if(!told)net.report('l',perf.loading());if(told++%3==0)net.report('p',perf.now)}perf.ping=net?net.ping:-1;const dt=clamp((now-last)/1000,0,.05);last=now;const w=performance.now();tickAll(dt);worked=performance.now()-w;if(unborn&&perf.started)birth();else if(packing)packing(mode=='title'||mode=='look'?12:4)}
function tickAll(dt){controls.frame();if(mode!='title'&&mode!='look')placeNow();if(controls.locked)lookT=1.5;if(phone.isOpen&&mode!='play'&&mode!='online'&&!(mode=='wolf'&&chat.isOpen))phone.close();if(net){net.step(dt);voiceT-=dt;if(voiceUi&&voiceT<0){voiceT=.1;net.voice.update();voiceUi.update();for(const p of net.near())talks(net.actor(p.id),net.voice.speaks(p.id))}}
 if(innerWidth!=vw||innerHeight!=vh){vw=innerWidth;vh=innerHeight;rd.setSize(vw,vh,false);cam.aspect=vw/vh;cam.fov=vw<vh?68:58;cam.updateProjectionMatrix()}
 const x0=me.x,z0=me.z,was=mode;if(mode=='play')sim(dt);else if(mode=='title'||(mode=='wolf'||mode=='table'||mode=='look'||mode=='race')&&!net)for(const c of[...people])if(c!=me&&c.kind=='student'&&(mode=='title'||c.st=='wander'&&!c.err&&S.fac[c.sch]>=25))think(c,dt);else if(c!=me&&c.st!='wolf')c.sp=0;
 if(q){q.p+=q.v*dt;if(q.p>100||q.p<0){q.v*=-1;q.p=clamp(q.p,0,100)}$('pin').style.left=q.p+'%'}
 circleStep(dt);if(mode!='title'&&mode!='look')raceStep(dt);jerya.step(dt);tableStep(dt);for(const c of people){if(net)acts(c);pose(c,dt);if(c.bike||c.act||c.pack||c.food)gear(c,dt)}if(was=='play'){if(mode=='play')deliver(dt);noTunnel(x0,z0);if(mode=='play')dorms(dt)}vans.step(dt);dogStep(dt);wordStep(dt);things(dt);selling(dt);if(mode!='title')eatery.step(dt,!net&&mode=='play',cam.position);if(net){bikes.step(dt,net.actor);if(mode=='online')dorms(dt)}
 for(let i=pops.length;i--;){const p=pops[i];p.t-=dt;p.vy-=20*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;if(p.t<0){sc.remove(p.m);pops.splice(i,1)}}
 const m=!net&&mode!='title'&&M[S.m];beam.visible=!!(m||E)&&!raceUi.on&&mode!='title'&&mode!='look';if(beam.visible){const p=goalAt();beam.material.color.set(E?0x19c3e8:0xff5a1f);beam.position.set(p.x,H(p.x,p.z)+12,p.z);beam.material.opacity=clamp((dist(me,p)-5)/40,0,.36)}
 ringM.visible=S.m==2&&step==1;if(ringM.visible){const r=RACE[ring];ringM.position.set(r[0],H(r[0],r[1])+2.4,r[1]);ringM.rotation.y+=dt*2}
 {const u=(performance.now()/26000)%2,k=u<1?u:2-u;train.position.set(RA[0]+(RB[0]-RA[0])*k,0,RA[1]+(RB[1]-RA[1])*k);train.position.y=H(train.position.x,train.position.z);train.rotation.y=Math.atan2(RB[0]-RA[0],RB[1]-RA[1])}
 meeting(dt);if(mode=='play'&&(routeT-=dt)<0&&goalAt()){routeT=1;findRoute(goalAt())}
 ball.visible=S.m==3&&step>0;if(ball.visible)step==2?ball.position.set(me.x-Math.sin(me.ry)*.9,me.y+2.2,me.z-Math.cos(me.ry)*.9):ball.position.set(SPOT.ballAt.x,H(SPOT.ballAt.x,SPOT.ballAt.z)+.55,SPOT.ballAt.z);
 wind.step(dt);doorMarks.step(dt,me,mode!='title'&&mode!='look'&&rooms.shown<0,mayGoIn);if(mode!='title')zones.step(dt,onMap(HOUSES,me));if(mode!='title')ambience.step(dt,S.t,rooms.shown>=0,acousticAt(me));rooms.frame(dt,S.t,me,ensia.state(),net?people:undefined);light();camera(dt);sky.position.copy(cam.position);cull();{const f=mode=='title'?1100:by3(460,600,720)*reach;sc.fog.far=f;sc.fog.near=mode=='title'?260:by3(70,100,120)*reach;if(cam.far!=f+30){cam.far=f+30;cam.updateProjectionMatrix()}}drawSpots();if(mode!='title'&&fn%by3(5,3,2)==0)hud();rd.shadowMap.needsUpdate=shade>1?fn%by3(2,1,1)==0:shade==1;if(shade==1)shade=0;fn++;if(!bench||bench.before())draw(1)}
/* ---------- LOST GRAPHICS: a phone can take the 3D view away. Save, go one quality level down and offer a reload ---------- */
$('view').addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode=='lost')return;if(mode!='title')save();mode='lost';const down=!document.hidden&&!LITE;if(down)setTier(Q-1);
 for(const i of['talk','quiz','menu','big','title'])$(i).hidden=true;$('panel').hidden=false;$('panel').children[0].textContent='Graphics stopped';$('panel').children[1].textContent='This device ran out of room for the 3D view. '+(down?'The game will restart with lighter graphics.':'Close other apps and tabs, then restart.')+' Your progress is saved.';$('opts').innerHTML='';const b=document.createElement('button');b.className='go';b.textContent='Restart';b.onclick=()=>location.reload();$('opts').append(b)});
/* ---------- START ---------- */
function begin(d,p,on){trying=0;S=Object.assign(fresh(),p||{},d||{});if(!parseAvatar(S.av))S.av=myLook().av||packAvatar(newAvatar(Math.random,S.g));{dress();const d=home(),e=DM.find(e=>e.n==liveIn(S.g,S.sch));SPOT.ballAt.x=e.g[0]-e.o[0]*8;SPOT.ballAt.z=e.g[1]-e.o[1]*8;const[x,z,a]=openSpot({x:d.x+d.nx*4,z:d.z+d.nz*4},Math.atan2(.9948,-.1015));put({x,z});yaw=a;me.ry=yaw+Math.PI;pit=.22;tilt=.22;camY=H(me.x,me.z)}routeT=0;mode='play';stopMusic();$('title').hidden=true;$('hud').hidden=false;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}
 keepLook();if(on){unborn=0;return}while(unborn)birth();if(!d)talk('You',['First day on campus. My room is in '+home().n+', class is at 09:00 at '+SCHOOL[S.sch]+'.','Three absences and I am excluded. Follow the orange line on the map.']);save()}
function boot(d){const sv=(d&&d.S)||load();const ok=sv&&(sv.m||sv.day||sv.t>470);$('play').disabled=false;$('play').textContent=ok?'Continue':'Play';$('fresh').hidden=!ok;$('play').onclick=()=>ok?(sv.g?begin(sv):who(sv)):who(null);$('fresh').onclick=()=>who(null);$('online').hidden=false;$('online').onclick=()=>who(null,1);const k=seatKept();if(k){who(null,1);$('nick').value=k.name;online(k)}}
// who are you? decides the body, the school and the residence. An older save keeps its progress
function who(sv,on){const p=myLook();p.av=p.av||packAvatar(newAvatar(Math.random,p.g));const draw=()=>{for(const b of $('who').querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',String(p[b.dataset.k])==b.dataset.v);$('lives').textContent=`You will live in Mahelma ${liveIn(p.g,p.sch)}.`};
 $('slist').innerHTML=Object.keys(SCHOOL).map(k=>`<button data-k="sch" data-v="${k}"><b>${SCHOOL[k]}</b>${SUBJ[k]}</button>`).join('');$('tcard').hidden=true;$('who').hidden=false;
 $('who').onclick=e=>{const b=e.target.closest('[data-k]');if(b){p[b.dataset.k]=b.dataset.v;if(b.dataset.k=='g'){const a=parseAvatar(p.av);if(p.g=='f'?a.hair<3:a.hair==3)p.av=packAvatar({...a,hair:p.g=='f'?3:0})}draw()}};$('nickrow').hidden=!on;$('nick').value=localStorage.getItem('polelife-name')||'';$('nickdice').onclick=()=>{$('nick').value=NICK_WORDS.map(w=>w[Math.random()*w.length|0]).join('').slice(0,12)+(10+Math.random()*90|0)};if(on&&!$('nick').value)$('nickdice').onclick();
 $('looks').onclick=()=>{trying=1;S=Object.assign(fresh(),p);put({x:-20,z:-40});me.ry=5.4;openWardrobe(()=>{p.hj=S.hj;p.av=S.av;mode='title';trying=0})};$('whogo').textContent=on?'Join':'Start';$('whogo').onclick=()=>on?online(p):begin(sv?Object.assign(sv,p):null,p);draw()}
/* ---------- ONLINE: the server moves everybody. This part only builds bodies, reads the stick and draws ---------- */
let voiceUi=null,voiceT=0;
async function online(p){const nm=$('nick').value.trim(),b=$('whogo');b.disabled=true;b.textContent='Connecting…';try{localStorage.setItem('polelife-name',nm)}catch(e){}
 try{const n=await netPlay({...p,name:nm},{
  // same seed, same face and clothes on every phone
  add(l){if(l.kind=='ambulance')return vans.add();if(l.kind=='dog')return dogs.add(l.seed);if(l.kind=='waiter')return eatery.waiter(l.seed);const x=0,z=0;rnd.f=l.rand;const c=l.kind=='courier'?newRider():l.kind=='nurse'?newNurse(l.id):l.kind=='medic'?person('friend',x,z,medicLook(l.id)):person(l.kind,x,z,l.kind=='guard'?cop:l.kind=='friend'?{...FRIEND[l.name],name:l.name}:l.kind=='player'?{...wear(l.av,l.sch,l.g,l.hj),name:l.name}:{sch:l.sch,name:l.name,fem:l.g=='f',bag:R()<.6?pick(['#14213a','#7a2230','#2c4a6e','#4b5a3a']):0});rnd.f=Math.random;c.st='net';c.angry=0;return c},
  remove:c=>c.van?vans.remove(c):c.dog?dogs.remove(c):drop(c),
  kick(n){const big=MOVES[n].damage>1;startKick(me,MOVES[n].act);comboT=2;beep(big?820:560,big?.4:.2,'sine',.07)},
  hit(by,to,left,n){if(!to)return;const m=n==BY_BAT?BAT:n==BY_DOG?BITE:MOVES[n],big=m.damage>1,out=!left;if(m==BAT&&by){if(!by.move)startKick(by,BAT.act);if(by.move)by.move.t=Math.max(by.move.t,BAT.hit-.06);if(to==me)say(by,pick(GUARDS.hit),1.4)}to.max=HEALTH;to.hp=left;to.hitAt=performance.now();startFlight(to,n,out);for(let i=0;i<(out?3:1);i++)pop(to.x,to.y+2.2,to.z,out?pick(['#ffd23c','#ff5a1f','#ffffff']):undefined);word(pick(out?OUT_WORDS:n==BY_DOG?DOG_WORDS.bite:HIT_WORDS),to.x,to.y+4.4,to.z,out||big);beep(big||out?95:170,.16);if((to==me||by==me)&&!calm)shake=out||big?.28:.12;
   if(out){beep(1200,1,'sine',.09);setTimeout(()=>beep(60,.3,'sawtooth'),1050);if(by&&n>=0)by.win=2.4;if(by==me)toast(inArena(to)?'Knocked out!':'Knocked out! Help is coming.')}},
  stick(){const x=(K.d?1:0)-(K.a?1:0)+jx,y=(K.s?1:0)-(K.w?1:0)+jy,l=Math.min(1,Math.hypot(x,y));if(raceUi.held)return{a:0,l:0,x:0};if(me.ride&&mode=='online'&&l>.12)return{a:Math.atan2(x,-y),l,x:0};return mode=='online'&&l>.12?{a:Math.atan2(x*Math.cos(yaw)+y*Math.sin(yaw),-x*Math.sin(yaw)+y*Math.cos(yaw)),l,x:x/Math.hypot(x,y)}:{a:0,l:0,x:0}},
  sit(i){sitOn(i)},run:jerya.news,runKey,bought,plates:eatery.plates,meal:eatery.meal,bikes:bikes.set,ride(i){bikes.ride(i);beep(330,.08,'triangle',.08)},
  look(dt,s){comboT-=dt;if(me.ride&&lookT<=0){let d=(me.ry+Math.PI-yaw)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;yaw+=d*Math.min(1,dt*3.6);pit+=(.27-pit)*Math.min(1,dt*2)}if(lookT<=0&&s.l)yaw-=s.x*dt*1.1;lookT-=dt},
  hud(clock,l1,l2){S.t=clock;if(eatery.hint&&!(net&&net.hurt&&net.hurt[1]))[l1,l2]=eatery.hint;const t=clock|0;set(ck.children[0],`${String(t/60|0).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`);set(ck.children[1],'');set($('cash').children[0],'Online');set($('cash').children[1],'');set($('goal').children[0],l1);{const f=!(net&&net.hurt)&&goalAt();set($('goal').children[1],f?`Follow the orange line to ${f.name} (${f.distance} m).`:l2)}for(const i of['bl','bx','bs','bg','bt'])$(i).hidden=true;const u=net&&net.hurt,ko=u&&u[1];hp=u?u[0]/HEALTH*100:100;const inn=rooms.shown>=0,a=!ko&&mode=='online'&&netAction(),foot=!ko&&!inn&&!me.ride&&!me.sit&&mode=='online';btn('ba','go',a?a[0]:'',!!a);$('ba').classList.toggle('on',!!a);callIn(a);btn('bj','jump','Jump',!ko&&!me.sit);btn('bp','kick','Kick',foot);btn('bw','fist','Punch',foot);drawMap()},
  panel(t,txt,b,f){mode='panel';$('panel').hidden=false;$('panel').children[0].textContent=t;$('panel').children[1].textContent=txt;$('opts').innerHTML='';for(const[n,g]of[[b,f]].concat(t=='Online'?[['Change my look',changeLook],['Settings',()=>{mode='panel';settings.open(()=>{mode='online'})}],...(touch?[]:[['Keys and mouse',()=>controls.open()]]),['Ideas and bugs',()=>{mode='panel';feedback.open(()=>{mode='online'})}],['Leave',()=>location.reload()]]:[])){const e=document.createElement('button');e.className='go';e.textContent=n;e.onclick=()=>{$('panel').hidden=true;mode='online';g()};$('opts').append(e)}},
  circle:s=>wolfUi.update(s),race:s=>raceUi.update(s),racing:raceUi.racing,held:()=>raceUi.held||boutUi.held,bout(m){if('call'in m)arenaUi.call(...m.call);else if('board'in m)boutUi.board(m.board);else boutUi.update(m.bout)},fence:()=>boutUi.fence,tables:s=>tableUi.update(s),chat:chat.news,warned:chat.warned,invite:arenaUi.invite,rest:(s,w)=>takeBreak(s,w,()=>location.reload()),voiceChanged(){voiceUi&&voiceUi.show()},
  delivered(id,c){handed(MENU.find(i=>i.id==id),c)},
  beep:()=>beep(420,.07,'sine',.08),toast,me});
  begin(null,p,1);raceUi.reset();net=n;nick=nm;voiceUi=createVoiceUi({voice:n.voice,muted:n.muted,near:n.near,report:(id,why)=>n.room.send('z',['report',id,why]),toast});if(!touch)controls.hints(true);for(const c of[...people])if(c!=me&&c!=seller&&!c.staff)drop(c);bodies.clear();for(const d of[...dogs.dogs])dogs.remove(d);packBody.clear();fleet=order=ring8=pack=host=null;cast.clear();mates.clear();for(const g of guards)g.inside=1;tr=0;lock=null;E=null;comboT=-9;const[x,z,ry]=n.spawn;put({x,z});me.ry=ry;yaw=ry-Math.PI;camY=H(x,z);route=[];mode='online'}
 catch(e){$('lives').textContent=e&&e.message||'Could not reach the server.';b.disabled=false;b.textContent='Join'}}
const h=window.claude?.hot;h?.snapshot?.(()=>({S}));h?.ready?h.ready(boot):boot(h?.data??{});void sync.start();
performance.mark('built');
window.game={boutUi,settings,sync,eatery,SEATS,chat,MEETINGS,get meet(){return meet},dogs,get pack(){return pack},raceUi,jerya,doorMarks,mayGoIn,zones,ambience,groundAt,controls,rooms,HOUSES,doorway,vans,startKick,startFlight,MOVES,packAll(){while(packing)packing(1e9)},get packed(){return!packing},perf,ease,get eased(){return[...eased]},cam,eye,openWardrobe,changeLook,wolfUi,CIRCLE,tableUi,get tables(){return host},TABLES,TABLE,phone,get fleet(){return fleet},get order(){return order},get net(){return net},get voiceUi(){return voiceUi},pathLen:(a,b)=>field(nearest(b.x,b.z))[nearest(a.x,a.z)],DM,RES,dormAt,home,school,Q,joy(a,b){jx=a;jy=b},shot(x,z,y,X,Z,Y){const v=me.g.visible;me.g.visible=false;cam.position.set(x,H(x,z)+y,z);cam.lookAt(X,H(X,Z)+Y,Z);cull();draw(0);draw(0);me.g.visible=v},quiet(){rd.render=()=>{}},closeup(x,z,y,X,Z,Y){me.g.visible=false;cam.position.set(x,H(x,z)+y,z);cam.lookAt(X,H(X,Z)+Y,Z);window.requestAnimationFrame=()=>0;draw(0);draw(0)},music,info:()=>rd.info.render,mem:()=>({...rd.info.memory,programs:rd.info.programs.length,keys:rd.info.programs.map(p=>p.cacheKey)}),get tr(){return tr},set tr(v){tr=v},get lock(){return lock},set lock(v){lock=v},get E(){return E},USE,grab,doA,doP,doJ,fire,social,startErrand,mountUp,top(){sky.visible=false;for(const c of CH)c.q.visible=true;sc.fog.far=9e3;sc.fog.near=8e3;cam.position.set(20,560,8.1);cam.up.set(0,0,-1);cam.fov=48;cam.updateProjectionMatrix();cam.lookAt(20,0,8);draw(0)},H,D,G,solid,inP,SPOT,RACE,bigMap,people,wallAt,setYaw(y,p){yaw=y;pit=p??pit},get S(){return S},me,people,M,tick:tickAll,strike,action,door,get mode(){return mode},get step(){return step},get foes(){return foes},get hp(){return hp},set hp(v){hp=v}};
requestAnimationFrame(frame);
}}
