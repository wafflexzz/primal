import*as THREE from'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
export const mat=c=>new THREE.MeshLambertMaterial({color:c});
function tex(base,line,rivet){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);
 for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.18})`;g.fillRect(Math.random()*128,Math.random()*128,2+Math.random()*5,2);}
 g.strokeStyle=line;g.lineWidth=4;g.strokeRect(2,2,124,124);g.fillStyle=line;if(rivet)for(const x of[12,116])for(const y of[12,116])g.fillRect(x-3,y-3,6,6);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;}
export function buildWorld(scene){const M=window.MAP,buckets=new Map(),
 wall=new THREE.MeshLambertMaterial({map:tex('#718680','#35433f',true)}),floor=new THREE.MeshLambertMaterial({map:tex('#4c5552','#252c2a')});
 // tudo que é estático é unido por material: poucas chamadas de desenho no celular
 const put=(g,m)=>{if(typeof m==='string'){const k=m;m=buckets.get(k)?.m||(k[0]==='!'?new THREE.MeshBasicMaterial({color:k.slice(1)}):mat(k));if(!buckets.has(k))buckets.set(k,{m,list:[]});buckets.get(k).list.push(g);}
  else{if(!buckets.has(m))buckets.set(m,{m,list:[]});buckets.get(m).list.push(g);}};
 const box=(x,y,z,w,h,d,m,uv)=>{const g=new THREE.BoxGeometry(w,h,d);if(uv){const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*(i<8?d:w)/uv,a.getY(i)*(i>=8&&i<16?d:h)/uv);}g.translate(x,y,z);put(g,m);};
 const cyl=(x,y,z,r,h,m,rx=0,rz=0)=>{const g=new THREE.CylinderGeometry(r,r,h,10);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);put(g,m);};
 box(0,-.25,0,60,.5,42,floor,3);
 for(const[x,z,w,d,h]of M.walls){box(x,h/2,z,w,h,d,wall,2.5);box(x,.15,z,w+.08,.3,d+.08,'#1d2624');box(x,2.5,z,w+.06,.1,d+.06,'#8c2f28');}
 for(const z of[-10.6,-7.4,7.4,10.6]){cyl(0,2.9,z,.13,59,'#a4552f',0,Math.PI/2);cyl(0,2.65,z,.06,59,'#587d8c',0,Math.PI/2);
  for(let x=-27;x<30;x+=6)cyl(x,2.9,z,.18,.2,'#3a3f3d',0,Math.PI/2);}
 for(const z of[-9,9])for(let x=-28;x<30;x+=2.5)box(x,.012,z,1,.02,.12,'!#b89a2c');
 for(const[x,z,w,d,h,t]of M.crates){const c={security:'#4a3b32',lab:'#aab8b2',storage:'#80622f',archive:'#5b4a3a',experiment:'#26332f',servers:'#1b2126',machines:'#6d5b35',reception:'#5a2c28'}[t];
  if(t==='experiment'){box(x,.25,z,w,.5,d,c);cyl(x,1.3,z,.55,1.7,'!#2f8f6a');cyl(x,1.25,z,.25,1,'#14211c');box(x,2.3,z,w,.25,d,c);}
  else if(t==='machines'){box(x,h/2,z,w,h,d,c);cyl(x,2.1,z,.6,1,'#777f7c');cyl(x,2.9,z,.15,.8,'#a4552f');box(x,1,z+d/2+.02,.5,.3,.04,'!#e24b35');}
  else{box(x,h/2,z,w,h,d,c);
   if(t==='security')for(const i of[-.5,.5]){box(x+i,h+.35,z,.8,.55,.1,'#111');box(x+i,h+.35,z+.06,.68,.42,.02,'!#3d9c8a');}
   if(t==='lab')for(let i=-2;i<3;i++){cyl(x+i*.4,h+.2,z,.09,.4,i%2?'!#7be05a':'!#57b9d6');}
   if(t==='servers')for(let y=.4;y<2.2;y+=.35)for(const s of[-1,1])box(x,y,z+s*(d/2+.01),.6,.05,.02,'!#46e08a');
   if(t==='archive')for(let y=.4;y<2;y+=.55)box(x,y,z,w-.2,.35,d+.04,'#a89a78');}}
 // entulho no chão (sem colisão)
 for(let i=0;i<220;i++){const x=Math.sin(i*91.7)*29,z=Math.cos(i*47.3)*20,g=new THREE.BoxGeometry(.15+i%4*.08,.02,.2);g.rotateY(i);g.translate(x,.02,z);put(g,i%3?'#b9b59f':'#2a211b');}
 const lamps=[];for(const x of[-24,-12,0,12,24])for(const z of[-16,-9,0,9,16]){lamps.push([x,z]);box(x,3.15,z,1.4,.08,.25,'!#ffe2a8');}
 for(const{m,list}of buckets.values()){const mesh=new THREE.Mesh(mergeGeometries(list),m);mesh.receiveShadow=true;mesh.castShadow=m===wall;scene.add(mesh);}
 const one=(x,y,z,w,h,d,c,p=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m;};
 const doors=M.doors.map(([x,z,k])=>{const d=one(x,1.6,z,2.4,3.2,.3,k==='card'?'#8c2f39':k==='power'?'#c8962a':'#3b6673');one(0,0,0,.08,3,.34,'#111',d);one(0,.4,0,2.2,.15,.34,'#d9b23c',d);return d;});
 const lift=one(0,.03,-17,9,.05,6,'#6b5a20'),items={};
 for(const[id,t,x,z]of M.items){const s={card:[.45,.06,.3,'#3fd0ff'],fuse:[.22,.5,.22,'#ffcf33'],gen:[1.2,1.3,1,'#b5462c'],log:[.4,.1,.5,'#eee'],locker:[.8,2.1,.8,'#47665c']}[t];
  const m=items[id]=one(x,t==='locker'?1.05:t==='gen'?.65:.7,z,...s);if(t!=='locker')m.material.emissive.set(s[3]).multiplyScalar(.4);}
 const cams=[[-29,-9],[29,9],[0,-20],[-6.5,0]].map(([x,z])=>{const c=one(x,2.6,z,.25,.25,.5,'#222');one(0,0,.27,.09,.09,.02,'#f33',c);return c;});
 const roof=new THREE.Mesh(new THREE.PlaneGeometry(60,42),mat('#1a211f'));roof.rotation.x=Math.PI/2;roof.position.y=3.25;scene.add(roof);
 const hemi=new THREE.HemisphereLight('#a8cfc6','#2a1d14',1);scene.add(hemi);
 const sun=new THREE.DirectionalLight('#bcd4ff',.6);sun.position.set(12,25,9);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-34,right:34,top:25,bottom:-25,far:60});scene.add(sun);
 const pool=[0,1,2,3].map(()=>{const l=new THREE.PointLight('#ffca7a',10,12);scene.add(l);return l;});
 // 4 luzes reais seguem as lâmpadas mais próximas do jogador
 function light(p,t,out){const near=[...lamps].sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z));hemi.intensity=out?.2:1;
  pool.forEach((l,i)=>{const[x,z]=near[i];l.position.set(x,2.8,z);l.intensity=out?0:(x+z)%8===0&&Math.sin(t*14+x)*Math.sin(t*3+z)>.5?1:10;});}
 return{doors,items,cams,lift,roof,light};}
