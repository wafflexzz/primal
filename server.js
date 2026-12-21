const express=require('express'),http=require('http'),path=require('path'),{Server}=require('socket.io');
require('./public/map.js');const M=globalThis.MAP;
const app=express(),srv=http.createServer(app),io=new Server(srv),rooms={};
console.log('ARQUIVOS PUBLIC:',require('fs').readdirSync(path.join(__dirname,'public')));
app.use(express.static(path.join(__dirname,'public')));
app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.use('/three',express.static(path.join(__dirname,'node_modules/three')));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=a=>a[Math.random()*a.length|0],num=v=>Number.isFinite(v)?v:0;
const clean=(s,n)=>String(s||'').replace(/[<>&]/g,'').slice(0,n);
const look=l=>({color:/^#[0-9a-f]{6}$/i.test(l?.color)?l.color:'#ffffff',hat:['nenhum','cone','cartola','lanterna'].includes(l?.hat)?l.hat:'nenhum',pack:!!l?.pack});
const vec=a=>[0,1,2].map(i=>Math.max(-2,Math.min(3,num(a?.[i]))));
function newRoom(open){let c;do c=Math.random().toString(36).slice(2,6).toUpperCase();while(rooms[c]);return rooms[c]={code:c,open,players:{},phase:'lobby'};}
function start(r){Object.assign(r,{phase:'play',time:600,taken:{},fuses:0,card:false,power:false,logs:0,blackout:0,
 im:{x:12,z:-7,y:0,ry:0,mode:'mimic',t:0,near:0,node:8,copy:null,trail:[],hist:[],l:[.4,.7,.3],r:[-.4,.7,.3]}});
 Object.values(r.players).forEach((p,i)=>Object.assign(p,{x:-13+i%4,z:7+(i/4|0),y:0,down:false,hidden:false}));
 io.to(r.code).emit('start',Object.fromEntries(Object.values(r.players).map(p=>[p.id,[p.x,p.z]])));}
const msg=(r,t)=>io.to(r.code).emit('msg',t);
const sfx=(r,n,p)=>io.to(r.code).emit('sfx',{n,x:p.x,z:p.z});
const nearest=p=>M.nodes.reduce((b,n,i)=>Math.hypot(n[0]-p.x,n[1]-p.z)<Math.hypot(M.nodes[b][0]-p.x,M.nodes[b][1]-p.z)?i:b,0);
function path1(a,b){const q=[[a]],seen={[a]:1};while(q.length){const p=q.shift(),l=p.at(-1);if(l===b)return p[1]??b;
 for(const[u,v]of M.links){const n=u===l?v:v===l?u:null;if(n!==null&&!seen[n]){seen[n]=1;q.push([...p,n]);}}}return b;}
function ai(r,dt){const I=r.im,alive=Object.values(r.players).filter(p=>!p.down&&!p.hidden);I.t-=dt;
 if(!I.copy||!r.players[I.copy.id])I.copy=rnd(Object.values(r.players));
 const t=alive.sort((a,b)=>dist(a,I)-dist(b,I))[0];let goal,speed=1.8;
 if(I.mode==='mimic'){I.near=t&&dist(t,I)<2.5?I.near+dt:0;
  const h=r.players[I.copy.id];I.hist.push([h.l,h.r]);if(I.hist.length>30)[I.l,I.r]=I.hist.shift();
  if(Math.random()<dt/8)sfx(r,'hand',I);
  if(I.near>2||(t&&dist(t,I)<6&&Math.random()<dt/45)){I.mode='hunt';I.t=12;sfx(r,'scream',I);}}
 else if(I.mode==='hunt'){speed=3.1;goal=t;if(I.t<=0||!t){I.mode='retreat';I.t=15;}}
 else if(I.t<=0){I.mode='mimic';I.near=0;I.copy=rnd(Object.values(r.players));}
 let[gx,gz]=M.nodes[I.node];
 if(goal&&nearest(goal)===nearest(I)&&dist(goal,I)<6){gx=goal.x;gz=goal.z;}
 else if(Math.hypot(gx-I.x,gz-I.z)<.3){const end=goal?nearest(goal):Math.random()*9|0;I.node=path1(I.node,end);}
 const dx=gx-I.x,dz=gz-I.z,d=Math.hypot(dx,dz);
 if(d>.05){const s=Math.min(d,speed*dt);I.x+=dx/d*s;I.z+=dz/d*s;I.ry=Math.atan2(dx,dz);}
 if(I.mode==='hunt'&&t&&dist(t,I)<.9){t.down=true;msg(r,t.name+' caiu! Reanime com o botão de interagir.');sfx(r,'scream',t);I.mode='retreat';I.t=15;I.node=nearest(I);}}
function finish(r,win){r.phase='lobby';io.to(r.code).emit('end',{win,logs:r.logs,time:Math.round(600-r.time)});}
setInterval(()=>{for(const r of Object.values(rooms)){const ps=Object.values(r.players);
 if(r.phase==='play'){const dt=.066;r.time-=dt;ai(r,dt);
  if(r.blackout>0)r.blackout-=dt;else if(Math.random()<dt/70){r.blackout=8;msg(r,'Queda de energia!');sfx(r,'machine',r.im);}
  const doors=M.doors.map(([x,z,k])=>(k==='power'?r.power:k==='card'?r.card:true)&&[...ps,r.im].some(p=>dist(p,{x,z})<2.6));
  const{x,z,y,ry,mode,l,r:rr,copy}=r.im;
  io.to(r.code).volatile.emit('state',{ps,doors,im:{x,z,y,ry,mode,l,r:rr,name:copy?.name,look:copy?.look},time:r.time|0,taken:r.taken,fuses:r.fuses,card:r.card,power:r.power,logs:r.logs,blackout:r.blackout>0});
  if(r.power&&ps.every(p=>!p.down&&Math.abs(p.x)<5.5&&p.z<-4))finish(r,true);
  else if(r.time<=0||ps.every(p=>p.down))finish(r,false);}}},66);
io.on('connection',s=>{let r,p;
 const roster=()=>r&&io.to(r.code).emit('roster',{code:r.code,host:r.host,players:Object.values(r.players).map(({id,name,look})=>({id,name,look}))});
 const leave=()=>{if(!r)return;delete r.players[p.id];s.leave(r.code);if(r.host===p.id)r.host=Object.keys(r.players)[0];roster();if(!r.host)delete rooms[r.code];r=null;};
 s.on('join',(d,ack)=>{if(typeof ack!=='function')return;leave();
  const code=clean(d?.code,4).toUpperCase(),token=clean(d?.token,40);
  const room=d?.mode==='create'?newRoom(false):d?.mode==='quick'?Object.values(rooms).find(x=>x.open&&x.phase==='lobby'&&Object.keys(x.players).length<8)||newRoom(true):rooms[code];
  if(!room)return ack({error:'Sala não encontrada. Confira o código.'});
  const old=Object.values(room.players).find(x=>x.token===token&&x.gone);
  if(!old&&Object.keys(room.players).length>=8)return ack({error:'Sala cheia (8 jogadores).'});
  if(!old&&room.phase==='play')return ack({error:'Partida em andamento.'});
  r=room;p=old||{id:Math.random().toString(36).slice(2,10),token,x:-12,y:0,z:7,ry:0,l:[.4,.7,.3],r:[-.4,.7,.3]};
  Object.assign(p,{name:clean(d.name,14)||'Macaco',look:look(d.look),gone:0,last:Date.now()});r.players[p.id]=p;r.host??=p.id;if(!r.players[r.host])r.host=p.id;
  s.join(r.code);ack({id:p.id,code:r.code,playing:r.phase==='play',pos:[p.x,p.z]});roster();});
 s.on('start',()=>{if(r&&r.host===p.id&&r.phase==='lobby')start(r);});
 s.on('look',l=>{if(r){p.look=look(l);roster();}});
 s.on('move',d=>{if(!r||r.phase!=='play'||p.down||!d)return;const now=Date.now(),max=12*Math.min(.5,(now-p.last)/1000)+.5,n={x:num(d.x),z:num(d.z)};p.last=now;
  if(dist(p,n)>max||Math.abs(n.x)>17.8||Math.abs(n.z)>11.8)return s.emit('fix',[p.x,p.z]);
  Object.assign(p,n,{y:Math.max(0,Math.min(5,num(d.y))),ry:num(d.ry),l:vec(d.l),r:vec(d.r),moving:!!d.moving});});
 s.on('use',()=>{if(!r||r.phase!=='play'||p.down)return;
  if(p.hidden){p.hidden=false;return;}
  const mate=Object.values(r.players).find(o=>o!==p&&o.down&&dist(o,p)<1.8);
  if(mate){mate.down=false;return msg(r,mate.name+' foi reanimado.');}
  if(r.im.mode==='mimic'&&dist(r.im,p)<2){r.im.mode='hunt';r.im.t=8;return sfx(r,'scream',r.im);}
  const it=M.items.find(([id,,x,z])=>!r.taken[id]&&dist(p,{x,z})<1.8);if(!it)return;const[id,type]=it;
  if(type==='locker')p.hidden=true;
  else if(type==='gen'){if(r.fuses<3)return s.emit('msg','O gerador precisa de 3 fusíveis.');r.power=r.taken[id]=true;msg(r,'Energia restaurada! Todos para o elevador.');}
  else{r.taken[id]=true;if(type==='card')r.card=true;if(type==='fuse')r.fuses++;if(type==='log')r.logs++;msg(r,p.name+' pegou: '+{card:'cartão de acesso',fuse:'fusível',log:'registro secreto'}[type]);}
  sfx(r,'use',p);});
 s.on('leave',()=>{leave();});
 s.on('disconnect',()=>{if(!r)return;if(r.phase!=='play')return leave();const me=p,room=r;me.gone=Date.now();
  setTimeout(()=>{if(me.gone&&Date.now()-me.gone>=29000){delete room.players[me.id];if(room.host===me.id)room.host=Object.keys(room.players)[0];if(!room.host)delete rooms[room.code];}},30000);});
});
srv.listen(process.env.PORT||3000,()=>console.log('PRIMAL em http://localhost:'+(process.env.PORT||3000)));
