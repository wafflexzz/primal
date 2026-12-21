import * as THREE from 'three';
import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{clone}from'three/addons/utils/SkeletonUtils.js';
const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M=window.MAP;
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:false});R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene=new THREE.Scene();scene.background=new THREE.Color('#07110f');scene.fog=new THREE.Fog('#07110f',6,24);
const cam=new THREE.PerspectiveCamera(65,1,.1,60);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};addEventListener('resize',resize);resize();
const hemi=new THREE.HemisphereLight('#9fd8c8','#221a10',1.1);scene.add(hemi);
const sun=new THREE.DirectionalLight('#cfe',.7);sun.position.set(5,12,4);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-20,right:20,top:14,bottom:-14});scene.add(sun);
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function box(x,y,z,w,h,d,c,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;}
box(0,-.25,0,36,.5,24,'#35473f');
const solids=[...M.walls,...M.crates];
M.walls.forEach(([x,z,w,d,h])=>box(x,h/2,z,w,h,d,'#56706a'));
M.crates.forEach(([x,z,w,d,h])=>box(x,h/2,z,w,h,d,'#8a6a35'));
for(const z of[-2.6,2.6]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,35,8),mat('#a4552f'));p.rotation.z=Math.PI/2;p.position.set(0,2.8,z);scene.add(p);}
const lamps=[[-12,0],[0,0],[12,0],[0,8]].map(([x,z])=>{const l=new THREE.PointLight('#ffd48a',8,11);l.position.set(x,2.8,z);scene.add(l);return l;});
const cams=[[-17,-2.6],[17,2.6],[0,11.6]].map(([x,z])=>{const c=box(x,2.6,z,.25,.25,.5,'#222');box(0,0,.27,.08,.08,.02,'#f33',c);return c;});
const doors=M.doors.map(([x,z,k])=>box(x,1.6,z,2.4,3.2,.3,k==='card'?'#8c2f39':k==='power'?'#c8962a':'#2f6c8c'));
const lift=box(0,.02,-8,10,.05,7,'#6b5a20');
const items={};for(const[id,t,x,z]of M.items){const s={card:[.4,.05,.25,'#3fd0ff'],fuse:[.2,.45,.2,'#ffcf33'],gen:[1.2,1.1,.8,'#b5462c'],log:[.35,.1,.45,'#eee'],locker:[.9,2,.6,'#41584f']}[t];
 items[id]=box(x,t==='locker'?1:.6,z,s[0],s[1],s[2],s[3]);}
/* áudio sintetizado */
let ac,out;function audio(){if(ac)return;ac=new AudioContext();out=ac.createGain();out.connect(ac.destination);out.gain.value=+$('vol').value;
 for(const f of[55,58.3]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=.05;o.connect(g).connect(out);o.start();}
 setInterval(()=>{if(!$('menu').hidden)tone([220,262,196,247][Math.random()*4|0],1.5,'sine',.08);},1600);}
function tone(f,t,type='square',v=.2,end=f){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(end,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(out);o.start(n);o.stop(n+t);}
const sounds={hand:v=>tone(110,.12,'triangle',v,50),scream:v=>tone(900,.9,'sawtooth',v,90),use:v=>tone(500,.2,'square',v*.4,900),machine:v=>tone(70,1.4,'sawtooth',v,30),door:v=>tone(180,.4,'sawtooth',v*.3,320)};
/* personagem */
let gltf;const avatars={};
function avatar(){const root=new THREE.Group(),tilt=new THREE.Group(),model=clone(gltf.scene);model.scale.setScalar(.82);tilt.add(model);root.add(tilt);scene.add(root);
 const mats=[],b={};model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=true;o.frustumCulled=false;mats.push(o.material);}if(o.isBone)b[o.name]=o;});
 const mixer=new THREE.AnimationMixer(model),idle=mixer.clipAction(gltf.animations[0]);idle.play();
 const arms=['Left','Right'].map(s=>['UpperArm','LowerArm','Hand'].map(n=>b[s+n]));
 return{root,tilt,model,mats,b,mixer,idle,arms,saved:[],acc:[],key:'',to:null};}
function dress(a,look={}){const k=JSON.stringify(look);if(k===a.key)return;a.key=k;a.mats.forEach(m=>m.color.set(look.color||'#ffffff'));a.acc.forEach(o=>o.removeFromParent());a.acc=[];
 const add=(bone,geo,color,y,z=0)=>{const m=new THREE.Mesh(geo,mat(color));a.root.updateMatrixWorld(true);const p=a.b[bone].getWorldPosition(V()).add(V(0,y,z).applyQuaternion(a.root.quaternion));m.position.copy(p);m.quaternion.copy(a.root.quaternion);scene.add(m);a.b[bone].attach(m);a.acc.push(m);};
 if(look.hat==='cone')add('Head',new THREE.ConeGeometry(.2,.4,12),'#e5622b',.45);
 if(look.hat==='cartola')add('Head',new THREE.CylinderGeometry(.18,.18,.34,12),'#181818',.42);
 if(look.hat==='lanterna')add('Head',new THREE.SphereGeometry(.09,8,8),'#fff6a0',.3,.3);
 if(look.pack)add('Chest',new THREE.BoxGeometry(.35,.4,.18),'#7a3b2e',0,-.32);}
const q=new THREE.Quaternion(),pq=new THREE.Quaternion(),wq=new THREE.Quaternion();
function ik([up,low,hand],target){for(let i=0;i<4;i++)for(const bone of[low,up]){bone.updateWorldMatrix(true,true);const o=bone.getWorldPosition(V()),cur=hand.getWorldPosition(V()).sub(o).normalize(),want=target.clone().sub(o).normalize();
 q.setFromUnitVectors(cur,want);bone.parent.getWorldQuaternion(pq);bone.getWorldQuaternion(wq);bone.quaternion.copy(pq.invert().multiply(q).multiply(wq));}}
function pose(a,dt,l,r,moving,down){const bones=[...a.arms[0],...a.arms[1]];a.saved.forEach((s,i)=>bones[i].quaternion.copy(s));
 a.idle.paused=moving;a.mixer.update(dt);a.saved=bones.map(x=>x.quaternion.clone());
 a.tilt.rotation.x=down?-1.5:moving?.45:0;a.root.updateMatrixWorld(true);
 if(!down&&moving)[l,r].forEach((h,i)=>ik(a.arms[i],a.root.localToWorld(V(...h))));}
/* jogo */
const sock=io(),me={pos:V(-12,0,7),vel:V(),yaw:Math.PI,id:null};
const token=localStorage.primalToken||=Math.random().toString(36).slice(2);
const hands=[.45,-.45].map(x=>({x,base:x,y:.7,z:.3,on:false,ptr:null,sx:0,sy:0,prev:null,mode:''}));
let S=null,playing=false,isPaused=false,look={},session=null;
const show=n=>{$('menu').hidden=n!=='menu';$('lobby').hidden=n!=='lobby';$('hud').hidden=n!=='game';$('paused').hidden=true;playing=n==='game';isPaused=false;};
let tt;const toast=t=>{$('toast').textContent=t;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',3500);};
try{Object.assign(look,JSON.parse(localStorage.primalLook||'{}'));}catch{}
$('name').value=localStorage.primalName||'';$('color').value=look.color||'#ffffff';$('hat').value=look.hat||'nenhum';$('pack').checked=!!look.pack;
const readLook=()=>{look={color:$('color').value,hat:$('hat').value,pack:$('pack').checked};localStorage.primalLook=JSON.stringify(look);if(avatars.preview)dress(avatars.preview,look);sock.emit('look',look);};
['color','hat','pack'].forEach(i=>$(i).onchange=readLook);$('vol').oninput=e=>{audio();out.gain.value=+e.target.value;};
$('shadow').onchange=e=>{R.shadowMap.enabled=e.target.checked;scene.traverse(o=>o.material&&(o.material.needsUpdate=true));};
function join(mode,code){if(!gltf)return toast('Aguarde o carregamento.');audio();localStorage.primalName=$('name').value;
 sock.emit('join',{mode,code,token,name:$('name').value,look},res=>{if(res.error)return $('status').textContent=res.error;session=res.code;me.id=res.id;me.pos.set(res.pos[0],0,res.pos[1]);show(res.playing?'game':'lobby');});}
$('quick').onclick=()=>join('quick');$('create').onclick=()=>join('create');$('join').onclick=()=>join('join',$('code').value);
$('start').onclick=()=>sock.emit('start');$('use').onclick=()=>sock.emit('use');
$('pause').onclick=()=>{$('paused').hidden=false;isPaused=true;};$('resume').onclick=()=>{$('paused').hidden=true;isPaused=false;};
const reset=()=>{for(const k in avatars)if(k!=='preview'){avatars[k].root.removeFromParent();delete avatars[k];}S=null;};
document.querySelectorAll('.leave').forEach(b=>b.onclick=()=>{sock.emit('leave');session=null;reset();show('menu');});
sock.on('connect',()=>{if(session)join('join',session);});sock.on('disconnect',()=>toast('Conexão perdida. Reconectando…'));
sock.on('roster',d=>{$('roomcode').textContent='Sala '+d.code;$('list').replaceChildren(...d.players.map(p=>Object.assign(document.createElement('li'),{textContent:p.name})));$('start').hidden=d.host!==me.id;
 for(const k in avatars)if(k!=='preview'&&k!=='im'&&!d.players.some(p=>p.id===k)){avatars[k].root.removeFromParent();delete avatars[k];}});
sock.on('start',pos=>{reset();me.pos.set(pos[me.id][0],0,pos[me.id][1]);me.vel.set(0,0,0);show('game');toast('Ache o cartão, 3 fusíveis, ligue o gerador e fuja. Nem todo macaco é amigo.');});
sock.on('fix',([x,z])=>{me.pos.x=x;me.pos.z=z;me.vel.set(0,0,0);});
sock.on('msg',toast);sock.on('sfx',d=>sounds[d.n]?.(Math.max(.03,.4*(1-Math.hypot(d.x-me.pos.x,d.z-me.pos.z)/20))));
sock.on('end',d=>{show('lobby');toast(`${d.win?'Vocês escaparam!':'A instalação venceu.'} Tempo ${d.time}s, registros ${d.logs}/3`);$('roomcode').textContent+='';});
sock.on('state',s=>{if(S)s.doors.forEach((o,i)=>o!==S.doors[i]&&sounds.door(.3));S=s;});
/* toque: topo = câmera, metade esquerda/direita = braços */
let look1=null;const cv=$('c');
cv.onpointerdown=e=>{audio();cv.setPointerCapture(e.pointerId);const h=hands[e.clientX<innerWidth/2?0:1];
 if(e.clientY<innerHeight*.4||h.ptr!==null)look1={id:e.pointerId,x:e.clientX};else Object.assign(h,{ptr:e.pointerId,sx:e.clientX,sy:e.clientY,dx:0,dy:0,prev:null,mode:''});};
cv.onpointermove=e=>{if(look1?.id===e.pointerId){me.yaw-=(e.clientX-look1.x)*.008*$('sens').value;look1.x=e.clientX;}
 for(const h of hands)if(h.ptr===e.pointerId){h.dx=e.clientX-h.sx;h.dy=e.clientY-h.sy;}};
cv.onpointerup=cv.onpointercancel=e=>{if(look1?.id===e.pointerId)look1=null;for(const h of hands)if(h.ptr===e.pointerId)h.ptr=null;};
const blocks=()=>[...solids,...M.doors.filter((d,i)=>!S?.doors[i]).map(([x,z])=>[x,z,2.4,.3,3.2])];
const hit=(x,y,z,r,h)=>blocks().find(([bx,bz,w,d,bh])=>Math.abs(x-bx)<w/2+r&&Math.abs(z-bz)<d/2+r&&y<bh&&y+h>0);
function physics(dt){const s=Math.sin(me.yaw),c=Math.cos(me.yaw),k=.008*$('sens').value,push=V();let n=0,climb=false;
 const down=S?.ps.find(p=>p.id===me.id),stop=isPaused||down?.down||down?.hidden;
 for(const h of hands){if(h.ptr===null||stop){h.x=h.base;h.y=.7;h.z=.3;h.on=false;continue;}
  const fwd=me.pos.clone().add(V(s*.8,0,c*.8));if(!h.mode)h.mode=hit(fwd.x,me.pos.y+.8,fwd.z,.1,.1)?'wall':'floor';
  const t=Math.max(-.6,Math.min(.6,h.dy*k*.6));h.x=h.base-Math.max(-.4,Math.min(.4,h.dx*k*.5));
  if(h.mode==='wall'){h.y=.9-t;h.z=.6;}else{h.y=.15;h.z=.3-t;}
  const was=h.on;h.on=h.mode==='wall'?!!hit(fwd.x,me.pos.y+h.y,fwd.z,.2,.1):(me.pos.y<.15||!!hit(me.pos.x,me.pos.y-.2,me.pos.z,.35,.2));
  if(h.on&&!was)sounds.hand(.3);
  if(h.on&&was&&h.prev){const dx=h.x-h.prev[0],dy=h.y-h.prev[1],dz=h.z-h.prev[2];
   push.x-=(dx*c+dz*s)/dt*2.6;push.z-=(-dx*s+dz*c)/dt*2.6;if(h.mode==='wall'){push.y-=dy/dt*1.8;climb=true;}n++;}
  h.prev=[h.x,h.y,h.z];}
 if(n){push.divideScalar(n).clampLength(0,7);me.vel.x=push.x;me.vel.z=push.z;if(climb)me.vel.y=push.y;else me.vel.y=Math.max(me.vel.y,Math.hypot(push.x,push.z)*.3);}
 if(!climb)me.vel.y-=9.8*dt;
 for(const a of['x','z','y']){const p=me.pos.clone();p[a]+=me.vel[a]*dt;
  if((a==='y'&&p.y<0)||hit(p.x,p.y+.02,p.z,.35,1.1))me.vel[a]=0;else me.pos[a]=p[a];}
 if(me.pos.y<=.01&&!n){me.vel.x*=.88;me.vel.z*=.88;}}
new GLTFLoader().load('assets/macaco.glb',g=>{gltf=g;avatars.preview=avatar();dress(avatars.preview,look);$('status').textContent='';},
 e=>$('status').textContent=`Carregando personagem ${Math.round(e.loaded/(e.total||7427040)*100)}%`,()=>$('status').textContent='Falha ao carregar o personagem. Recarregue a página.');
const clock=new THREE.Clock();let send=0;
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 lamps.forEach((l,i)=>l.intensity=S?.blackout?0:Math.sin(t*13+i*7)*Math.sin(t*3.1+i)>.7?1:8);hemi.intensity=S?.blackout?.25:1.1;
 const pv=avatars.preview;if(pv){pv.root.visible=!playing;pv.root.position.set(-12,0,7);pv.root.rotation.y=Math.sin(t*.5)*.4;if(!playing){pose(pv,dt,0,0,false);cam.position.set(-11.3,1.3,9.6);cam.lookAt(-11.3,.8,7);}}
 if(playing&&gltf){physics(dt);
  const mine={id:me.id,x:me.pos.x,y:me.pos.y,z:me.pos.z,ry:me.yaw,l:[hands[0].x,hands[0].y,hands[0].z],r:[hands[1].x,hands[1].y,hands[1].z],moving:me.vel.length()>.3||hands.some(h=>h.ptr!==null)};
  if((send+=dt)>.066){send=0;sock.volatile.emit('move',mine);}
  const all=[...(S?.ps||[]).filter(p=>p.id!==me.id),{...S?.ps.find(p=>p.id===me.id),...mine,look}];
  if(S?.im)all.push({...S.im,id:'im',moving:true});
  for(const p of all){const a=avatars[p.id]||=avatar(),im=p.id==='im',hunt=im&&p.mode==='hunt';
   dress(a,hunt?{color:'#ff3b30'}:p.look);const goal=V(p.x,p.y,p.z);p.id===me.id?a.root.position.copy(goal):a.root.position.lerp(goal,.3);a.root.rotation.y=p.ry;a.root.visible=!p.hidden;
   a.root.scale.setScalar(hunt?1.25:1);const w=Math.sin(t*14)*.5;
   pose(a,dt,hunt?[.5,1.1+w,.6]:p.l,hunt?[-.5,1.1-w,.6]:p.r,p.moving,p.down);}
  const back=V(-Math.sin(me.yaw),0,-Math.cos(me.yaw));let d=.5;while(d<3&&!hit(me.pos.x+back.x*(d+.2),1.9,me.pos.z+back.z*(d+.2),.1,.1))d+=.2;
  cam.position.copy(me.pos).addScaledVector(back,d).add(V(0,2,0));cam.lookAt(me.pos.x,me.pos.y+.8,me.pos.z);
  cams.forEach(m=>m.lookAt(me.pos.x,1,me.pos.z));
  if(S){doors.forEach((m,i)=>m.position.y=THREE.MathUtils.lerp(m.position.y,S.doors[i]?4.7:1.6,.15));
   for(const[id,type]of M.items)if(type!=='gen')items[id].visible=!S.taken[id];
   lift.material.color.set(S.power?'#3fae5a':'#6b5a20');
   const near=M.items.find(([id,,x,z])=>!S.taken[id]&&Math.hypot(x-me.pos.x,z-me.pos.z)<1.8),mate=all.some(p=>p.id!==me.id&&p.id!=='im'&&p.down&&Math.hypot(p.x-me.pos.x,p.z-me.pos.z)<1.8),self=S.ps.find(p=>p.id===me.id);
   $('use').hidden=!(near||mate||self?.hidden||Math.hypot(S.im.x-me.pos.x,S.im.z-me.pos.z)<2);$('use').textContent=self?.hidden?'Sair':mate?'Reanimar':near?.[1]==='locker'?'Esconder':'Interagir';
   $('goals').textContent=`${S.card?'✓':'○'} Cartão de acesso\n${S.fuses>2?'✓':'○'} Fusíveis ${S.fuses}/3\n${S.power?'✓':'○'} Gerador\n${S.power?'○ Todos no elevador':''}\nRegistros ${S.logs}/3 (opcional)\n${S.time/60|0}:${String(S.time%60).padStart(2,'0')}`;
   // o imitador aparece na lista com o nome copiado
   $('names').textContent=S.ps.map(p=>p.name+(p.down?' (caído)':'')).join('\n');}}
 R.render(scene,cam);});
