// CAMINO: busca por dónde ir rodeando islas, autos y góndola (tocás el piso y va solo)
const X0=-10,X1=13.5,Z0=-11.6,Z1=6,C=.25,NX=Math.round((X1-X0)/C)+1,NZ=Math.round((Z1-Z0)/C)+1;
const dentro=(x,z,cajas)=>cajas.some(([cx,cz,w,h])=>Math.abs(x-cx)<w-.03&&Math.abs(z-cz)<h-.03);
const libre=(a,b,cajas)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1);for(let i=1;i<n;i++){if(dentro(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,cajas))return false}return true};
export function camino(desde,hasta,cajas){
 const fin={x:Math.max(X0,Math.min(X1,hasta.x)),z:Math.max(Z0,Math.min(Z1,hasta.z))},tapado=dentro(fin.x,fin.z,cajas);
 if(!tapado&&libre(desde,fin,cajas))return[fin];
 const celda=p=>[Math.round((p.x-X0)/C),Math.round((p.z-Z0)/C)],punto=i=>({x:X0+(i%NX)*C,z:Z0+Math.floor(i/NX)*C});
 const[sx,sz]=celda(desde),ini=sz*NX+sx,g=new Map([[ini,0]]),de=new Map(),abiertos=[[0,ini]],h=i=>{const p=punto(i);return Math.hypot(p.x-fin.x,p.z-fin.z)};
 let mejor=ini,hm=h(ini),vueltas=0;
 while(abiertos.length&&vueltas++<8000){let k=0;for(let i=1;i<abiertos.length;i++)if(abiertos[i][0]<abiertos[k][0])k=i;const[,u]=abiertos.splice(k,1)[0],d=h(u);
  if(d<hm){hm=d;mejor=u}if(d<C*.8)break;const ux=u%NX,uz=Math.floor(u/NX);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const x=ux+dx,z=uz+dz;if((!dx&&!dz)||x<0||z<0||x>=NX||z>=NZ)continue;const v=z*NX+x,p=punto(v);if(dentro(p.x,p.z,cajas))continue;
   const costo=g.get(u)+Math.hypot(dx,dz)*C;if(costo<(g.get(v)??1e9)){g.set(v,costo);de.set(v,u);abiertos.push([costo+h(v),v])}}}
 const ruta=[];for(let i=mejor;i!==ini&&i!==undefined;i=de.get(i))ruta.unshift(punto(i));
 if(!tapado&&hm<C*2)ruta.push(fin);
 // quita quiebres innecesarios
 const corta=[];let a=desde;for(let i=0;i<ruta.length;i++){if(i===ruta.length-1||!libre(a,ruta[i+1],cajas)){corta.push(ruta[i]);a=ruta[i]}}
 return corta}
