(()=>{
const walls=[[0,-21,60,.5],[0,21,60,.5],[-30,0,.5,42],[30,0,.5,42]],doors=[],crates=[],nodes=[],links=[],CX=[-24,-12,0,12,24];
for(const z of[-11,-7,7,11]){let a=-30;for(const cx of CX){walls.push([(a+cx-1.2)/2,z,cx-1.2-a,.4]);a=cx+1.2;
 doors.push([cx,z,cx===0&&z===-11?'power':cx===24&&Math.abs(z)===11?'card':0]);}walls.push([(a+30)/2,z,30-a,.4]);}
// divisórias; "open" cria passagens secretas entre salas vizinhas
for(const[zc,len,open]of[[-16,10,[]],[0,14,[-18,-6,18]],[16,10,[-6]]])for(const x of[-18,-6,6,18])
 if(open.includes(x))for(const s of[-1,1])walls.push([x,zc+s*(len/4+.6),.4,len/2-1.2]);else walls.push([x,zc,.4,len]);
const types=[['security','lab','elevator','lab','storage'],['archive','experiment','servers','experiment','machines'],['reception','lab','machines','archive','experiment']];
const size={security:[2,1.2,1],lab:[2.4,1,1],storage:[1.5,1.5,1.2],archive:[2.6,.7,2.2],experiment:[1.4,1.4,2.4],servers:[1,2,2.4],machines:[2,2,1.6],reception:[2,1,1]};
[-16,0,16].forEach((zc,r)=>CX.forEach((cx,c)=>{const t=types[r][c];if(t!=='elevator')for(const dx of[-3.5,3.5])for(const dz of[-2.4,2.4])crates.push([cx+dx,zc+dz,...size[t],t]);}));
CX.forEach((cx,c)=>{for(const z of[-16,-9,0,9,16])nodes.push([cx,z]);const i=c*5;for(let k=0;k<4;k++)links.push([i+k,i+k+1]);if(c<4)links.push([i+1,i+6],[i+3,i+8]);});
globalThis.MAP={walls:walls.map(w=>[...w,3.2]),crates,doors,nodes,links,
items:[['card','card',-22,-16],['f1','fuse',-12,-18],['f2','fuse',1,18],['f3','fuse',24,-17],['gen','gen',27,0],
['l1','log',-24,1],['l2','log',13,16],['l3','log',24,17],['h1','locker',-29,-16],['h2','locker',-29,16],['h3','locker',-17,3],['h4','locker',7,-4],['h5','locker',29,-4],['h6','locker',17,19]]};
})();
