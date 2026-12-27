// MOTOR del simulador en primera persona. El contenido está en contenido.js
import * as THREE from './three.module.min.js';
import {escenas,MODULOS,moduloDe,descargaViva} from './contenido.js';
import {CFG,DIAS,P,plata,promoDe,promoTxt} from './config.js';
import {PARTES,azar,EMERGENCIAS} from './extra.js';
import {pantallas} from './pantallas.js';
import {crearVivo} from './vivo.js';
import {registrar,filas,ahora,puntaje,medalla,botonesCSV,casos,jugador} from './datos.js';
import {ambiente,texturas,fachada,sombra,halo,detallesPlaya,cajaRedonda,calidad} from './graficos.js';
const $=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(70,1,.1,200);cam.rotation.order='YXZ';
const size=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:55;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
const sol=ambiente(R,scene),TX=texturas();
const ajustar=calidad(R,sol,$('gfx'));

const mat=(c,metalness=.1,roughness=.6,x={})=>new THREE.MeshStandardMaterial({color:c,metalness,roughness,...x});
function mesh(geo,m,x,y,z,parent=scene){const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;parent.add(q);return q}
const box=(w,h,d,m,x,y,z,p)=>{const k=Math.min(w,h,d);return mesh(k>=.06?cajaRedonda(w,h,d,Math.min(.045,k*.24)):new THREE.BoxGeometry(w,h,d),m,x,y,z,p)};
const cyl=(a,b,h,m,x,y,z,p)=>mesh(new THREE.CylinderGeometry(a,b,h,28),m,x,y,z,p);
const ball=(r,m,x,y,z,p)=>mesh(new THREE.SphereGeometry(r,28,20),m,x,y,z,p);
function limb(a,b,r,m,p){const d=b.clone().sub(a),q=mesh(new THREE.CapsuleGeometry(r,d.length(),6,16),m,0,0,0,p);q.position.copy(a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q}
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=1000;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const grano=(base,k)=>(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*k})`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}};
function cartel(w,h,lineas,x,y,z,fondo='#0d3b6e',color='#fff'){const t=tex(512,Math.round(512*h/w),(k,W,H)=>{k.fillStyle=fondo;k.fillRect(0,0,W,H);k.fillStyle=color;k.textAlign='center';k.textBaseline='middle';lineas.forEach((l,i)=>{let f=H/(lineas.length+.5);k.font=`700 ${f}px system-ui`;f*=Math.min(1,W*.92/k.measureText(l).width);k.font=`700 ${f}px system-ui`;k.fillText(l,W/2,H*(i+.75)/(lineas.length+.5))})});const q=mesh(new THREE.PlaneGeometry(w,h),mat(0xffffff,0,.6,{map:t}),x,y,z);q.userData.pintar=(ls,f=fondo,logo)=>{const k=t.image.getContext('2d'),W=t.image.width,H=t.image.height;k.fillStyle=f;k.fillRect(0,0,W,H);const x0=logo?H:0,an=W-x0;if(logo)k.drawImage(logo,H*.1,H*.1,H*.8,H*.8);k.fillStyle=color;k.textAlign='center';k.textBaseline='middle';ls.forEach((l,i)=>{let s=H/(ls.length+.5);k.font=`700 ${s}px system-ui`;s*=Math.min(1,an*.92/k.measureText(l).width);k.font=`700 ${s}px system-ui`;k.fillText(l,x0+an/2,H*(i+.75)/(ls.length+.5))});t.needsUpdate=true};return q}
// playa, tienda y techo
const piso=mesh(new THREE.PlaneGeometry(70,70),mat(0xffffff,0,.82,{map:TX.asfalto,bumpMap:TX.relieve,bumpScale:.6}),0,0,0);piso.rotation.x=-Math.PI/2;detallesPlaya(scene);
for(const z of[-2.2,2.9])box(9,.006,.08,mat(0xd8b12a),0,.004,z);
// estación tomada como referencia de fotos públicas: techo blanco con borde azul, columnas con banderas, islas amarillas y tienda vidriada
const blanco_=mat(0xeceef0,.1,.5),azul=mat(0x0d3b8e,.3,.4),ledAzul=mat(0x2a55ff,0,.4,{emissive:0x1b3cff,emissiveIntensity:1.6}),luz=mat(0xffffff,0,.4,{emissive:0xfff2d8,emissiveIntensity:1.4});
box(12,3.3,2.4,blanco_,1.5,1.65,-13.2);box(12.1,.5,2.5,azul,1.5,2.75,-13.2);
const vidriera=tex(256,320,(k,w,H)=>{const g=k.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c9a873');g.addColorStop(1,'#4b3b2a');k.fillStyle=g;k.fillRect(0,0,w,H);
 for(let f=0;f<4;f++){const y=120+f*48;k.fillStyle='#2a2018';k.fillRect(14,y+30,w-28,7);for(let i=0;i<9;i++){k.fillStyle=['#b33a2b','#2f6fb0','#d9a62e','#3c8a55','#e8e2d4'][(i*3+f)%5];k.fillRect(18+i*25,y+6+(i%3)*3,18,24-(i%3)*3)}}
 for(let i=0;i<4;i++){k.fillStyle='#fff6da';k.fillRect(30+i*58,18,34,8)}k.fillStyle='rgba(170,205,235,.28)';k.beginPath();k.moveTo(0,0);k.lineTo(130,0);k.lineTo(30,H);k.lineTo(0,H);k.fill()});
for(let i=0;i<6;i++){box(1.55,2,.05,mat(0xffffff,.55,.06,{map:vidriera,emissiveMap:vidriera,emissive:0xffffff,emissiveIntensity:.35}),-3+i*1.8,1.15,-11.97);box(.07,2.1,.08,blanco_,-3.9+i*1.8,1.15,-11.95)}
for(const x of[-2,1,4]){cyl(.4,.4,.05,blanco_,x,.75,-11.5);cyl(.04,.04,.75,cromo_(),x,.37,-11.5);for(const d of[-.55,.55]){box(.34,.05,.34,azul,x+d,.45,-11.5);box(.34,.4,.05,azul,x+d,.7,-11.67)}}
cartel(2.6,.36,['TIENDA · CAFÉ'],1.5,2.75,-11.9,'#14181d');
function cromo_(){return mat(0xcfd3d8,1,.2)}
const bandera=tex(256,160,(k,w,h)=>{k.fillStyle='#74acdf';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.fillRect(0,h/3,w,h/3);k.fillStyle='#f6b40e';k.beginPath();k.arc(w/2,h/2,h/9,0,7);k.fill()});
for(const x of[-6.4,5.2])for(const z of[1.6,-10.6]){box(.36,4.4,.36,blanco_,x,2.2,z);const f=mesh(new THREE.PlaneGeometry(.95,.6),mat(0xffffff,0,.8,{map:bandera,side:2}),x+(x<0?.55:-.55),3.1,z+.2);f.rotation.z=x<0?-.35:.35}
box(12,.5,13,blanco_,-.6,4.65,-4.6);box(12.06,.09,13.06,ledAzul,-.6,4.45,-4.6);
for(const z of[0,-4,-5.2,-9.2])for(const x of[-2.2,1.4]){cyl(.2,.2,.03,luz,x,4.39,z);halo(scene,x,4.33,z,1.1)}
for(const x of[-4.6,-2.6,-.6,1.4,3.4])box(.015,.01,13,mat(0x9aa0a6,.5,.4),x,4.395,-4.6);
// alrededores: calle lateral para la fila, césped, palmeras y calle de adelante
for(const x of[9,13,17,21])box(.08,.006,2.6,mat(0xf1f1ee,0,.8),x+1.8,.006,0);box(16,.006,.1,mat(0xd8b12a),15,.004,1.6);
box(40,.012,4,mat(0x4f9a4a,0,1),0,0,11.5);box(70,.014,6,mat(0x46484b,0,.9),0,0,17);for(let x=-30;x<30;x+=4)box(1.6,.016,.14,mat(0xf1f1ee),x,0,17);
for(const x of[-14,-4,9,18]){cyl(.14,.22,4,mat(0x7a5a3c,0,1),x,2,11.5);for(let i=0;i<8;i++){const h=mesh(new THREE.ConeGeometry(.22,2.1,5),mat(0x2f7a3a,0,.9),x+Math.cos(i*.785)*.85,4,11.5+Math.sin(i*.785)*.85);h.rotation.set(Math.sin(i*.785)*1.95,0,-Math.cos(i*.785)*1.95)}}
for(let i=-5;i<=5;i++){const alto=3+((i*7)%3+3)%3*.9,col=['#c9a98a','#b9c0c7','#d8d0bf','#a86b52'][((i%4)+4)%4];mesh(new THREE.BoxGeometry(4,alto,3),mat(0xffffff,0,.85,{map:fachada(col,alto>3.5?2:1,true)}),i*4.5,alto/2,-18);box(4.15,.16,3.15,mat(0x6d665c,0,.9),i*4.5,alto+.06,-18);
 mesh(new THREE.BoxGeometry(4,alto*.9,3),mat(0xffffff,0,.85,{map:fachada(col,2,true)}),i*4.5+1.2,alto*.45,23)}
{const hoja=[0x3f7f35,0x55923b,0x2f6b30].map(c=>mat(c,0,.9,{flatShading:true}));for(const[x,z]of[[-18,-9],[-15,-3],[-19,4],[15,-10],[19,-6],[-9,12],[3,12.5],[14,12]]){cyl(.1,.16,1.7,mat(0x6b4d33,0,1),x,.85,z);for(let i=0;i<7;i++)mesh(new THREE.IcosahedronGeometry(.55+Math.random()*.35,1),hoja[i%3],x+Math.random()*1.3-.65,2+Math.random()*.9,z+Math.random()*1.3-.65);sombra(scene,2.6,2.6,x,z,.45)}}
for(const x of[-20,-8,6,20]){cyl(.06,.09,5,mat(0x3f454c,.7,.4),x,2.5,14.2);box(.12,.08,1.1,mat(0x3f454c,.7,.4),x,5,14.65);box(.26,.08,.4,mat(0xfff2cf,0,.4,{emissive:0xffe2a0,emissiveIntensity:.8}),x,4.94,15.1)}
// tótem de la estación (sin logo de marca)
box(.35,8,.35,mat(0x50565e,.8,.35),-8,4,-6);box(2.3,1.3,.45,azul,-8,8.3,-6);const totem=cartel(2.1,1.1,[''],-8,8.3,-5.76,'#0f766e');
const tablero=cartel(1.7,1.5,['PRECIOS'],-9,2.4,2.5,'#101418','#ffd84a');tablero.rotation.y=Math.PI/2;box(.15,2,.15,mat(0x50565e,.8,.3),-9.05,1,2.5);
// dos islas, surtidores de doble cara
const PROD=CFG.productos.map(p=>[p.nombre.toUpperCase(),new THREE.Color(p.color).getHex(),p.precio]),rotulos=[],picos=[];
const ISLAS=[{x:-1.2,z:-2},{x:-1.2,z:-7.2}], SPOTS=[{z:0,isla:0,lado:1},{z:-4,isla:0,lado:-1},{z:-5.2,isla:1,lado:1},{z:-9.2,isla:1,lado:-1}];
const inox=mat(0xb8bcc2,.9,.25),gris=mat(0xd7d9dc,.6,.3),azulS=mat(0x0d3b6e,.3,.4),amar=mat(0xe2b51d,.1,.6),visores=[];
const islas=[];
for(const[n,I]of ISLAS.entries()){const{x,z}=I;box(4.6,.1,1.25,amar,x,.05,z);box(4.4,.13,1.05,mat(0xffffff,0,.85,{map:TX.hormigon}),x,.08,z);sombra(scene,5.1,1.75,x,z,.5);sombra(scene,1.35,1,x-.5,z,.55,.152);sombra(scene,1.1,.95,x+1.45,z,.5,.152);
 box(.95,1.55,.6,gris,x-.5,.95,z);box(1.02,.3,.66,azulS,x-.5,1.87,z);
 for(const lado of[1,-1]){const v=cartel(.5,.34,['$ 0','0,00 L'],x-.5,1.38,z+lado*.31,'#0b1a14','#6dffb0');v.rotation.y=lado>0?0:Math.PI;visores.push({n,lado,v});
  PROD.forEach(([nom,c],i)=>{const px=x-.81+i*.21;picos.push([i,box(.1,.17,.07,mat(c,.4,.35),px,.9,z+lado*.33).material]);cyl(.022,.022,.2,inox,px,1,z+lado*.38).rotation.x=lado*.9;
   mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(px,.85,z+lado*.34),V(px+.05,.35,z+lado*.55),V(px+.1,.45,z+lado*.34)]),24,.02,8),mat(0x141414,0,.7),0,0,0);
   const e=cartel(.2,.07,[nom],px,1.1,z+lado*.315,'#14181d');rotulos.push([i,e]);e.rotation.y=lado>0?0:Math.PI})}
 // tacho y canilla junto a la columna, detrás del surtidor
 cyl(.19,.16,.62,mat(0x2f5d3a,.3,.6),x-1.55,.45,z);cyl(.21,.21,.05,negro_(),x-1.55,.78,z);
 cyl(.03,.03,.75,inox,x-1.9,.5,z+.28);box(.04,.04,.14,inox,x-1.9,.84,z+.34);
 // frente de isla: computadora, mouse y posnet
 const px=x+1.45;box(.75,.95,.6,azulS,px,.6,z);box(.8,.05,.65,inox,px,1.1,z);
 for(const lado of[1,-1]){box(.34,.24,.03,negro_(),px-.1,1.32,z+lado*.05);const p=cartel(.3,.2,['VENTAS','$ 0'],px-.1,1.32,z+lado*.068,'#123a66');p.rotation.y=lado>0?0:Math.PI;
  box(.2,.015,.08,negro_(),px-.1,1.13,z+lado*.22);box(.045,.025,.07,negro_(),px+.06,1.14,z+lado*.22);const ps=box(.09,.035,.15,negro_(),px+.25,1.14,z+lado*.2);box(.07,.005,.06,mat(0x7fd1a0,0,.3),px+.25,1.162,z+lado*.18)}
 islas.push(cartel(.42,.3,['ISLA '+(n+1)],px,2.55,z,'#0f766e'));cyl(.02,.02,1.3,inox,px,1.85,z-.02);
}
function negro_(){return mat(0x17181a,0,.8)}
// columnas en las puntas de cada isla, con matafuego
for(const{x,z}of ISLAS)for(const dx of[-2.15,2.1]){box(.26,4.4,.26,mat(0xeceef0,.1,.5),x+dx,2.2,z);cyl(.075,.075,.38,mat(0xb51f1a,.4,.4),x+dx,.95,z+.2)}
// góndola de aceites
box(1.2,.05,.4,mat(0x39414b,.7,.4),2.2,.5,-11.4);box(1.2,.05,.4,mat(0x39414b,.7,.4),2.2,.95,-11.4);for(const x of[1.6,2.8])box(.05,1.3,.4,mat(0x39414b,.7,.4),x,.65,-11.4);
for(let i=0;i<10;i++){const x=1.75+(i%5)*.22,y=i<5?.66:1.11;box(.16,.27,.1,mat([0xb8860b,0x20242a,0x8a1f2b][i%3],.3,.35),x,y,-11.4);cyl(.03,.03,.06,mat(0x222222),x+.04,y+.16,-11.4)}
// auto con forma de sedán y persona al volante
const pintura=new THREE.MeshPhysicalMaterial({color:0x8b9299,metalness:.6,roughness:.3,clearcoat:1,clearcoatRoughness:.08});
const car=new THREE.Group();scene.add(car);car.rotation.y=Math.PI;const negro=mat(0x131416,0,.8),cromo=mat(0xcfd3d8,1,.18);
function perfil(pts,ancho,m,bisel=.05){const s=new THREE.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===4?s.quadraticCurveTo(...p):s.lineTo(...p);
 const g=new THREE.ExtrudeGeometry(s,{depth:ancho-bisel*2,bevelEnabled:true,bevelSize:bisel,bevelThickness:bisel,bevelSegments:5,curveSegments:24});g.translate(0,0,-(ancho-bisel*2)/2);return mesh(g,m,0,0,0,car)}
perfil([[-2.15,.4],[-2.2,.75,-2.18,.55],[-1.9,.95,-2.16,.93],[1.05,.95],[1.95,.82,1.6,.93],[2.22,.55,2.22,.75],[2.15,.33,2.24,.35],[1.82,.33],[1.38,.82,1.8,.82],[.94,.33,.96,.82],[-.92,.33],[-1.36,.82,-.94,.82],[-1.8,.33,-1.78,.82],[-2.15,.4]],1.76,pintura,.07);
// cabina: laterales con ventanillas recortadas y techo
const huecos=[[[-1.36,1],[-1.04,1.46,-1.2,1.3],[-.68,1.62,-.9,1.6],[-.68,1],[-1.36,1]],[[-.57,1],[-.57,1.66],[.38,1.56,.1,1.69],[.9,1],[-.57,1]]];
const trazo=(p,s)=>{s.moveTo(...p[0]);for(const q of p.slice(1))q.length===4?s.quadraticCurveTo(q[2],q[3],q[0],q[1]):s.lineTo(...q);return s};
const lateral=trazo([[-1.62,.92],[-1.08,1.64,-1.36,1.42],[.46,1.66,-.3,1.86],[1.1,.92],[-1.62,.92]],new THREE.Shape());lateral.holes=huecos.map(h=>trazo(h,new THREE.Path()));
const vidrio=new THREE.MeshPhysicalMaterial({color:0x2e4a60,metalness:.9,roughness:.03,envMapIntensity:2,transparent:true,opacity:.34,depthWrite:false,side:2});
const inclinar=(g,z=0)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.95)p.setZ(i,(p.getZ(i)+z)*(1-(y-.95)*.26)-z)}g.computeVertexNormals();return g};
for(const z of[-.82,.76])mesh(inclinar(new THREE.ExtrudeGeometry(lateral,{depth:.06,bevelEnabled:false,curveSegments:24}),z),pintura,0,0,z,car);
for(const h of huecos)mesh(inclinar(new THREE.ShapeGeometry(trazo(h,new THREE.Shape())),.79),vidrio,0,0,.79,car).castShadow=false;
mesh(inclinar(new THREE.ShapeGeometry(trazo(huecos[0],new THREE.Shape())),-.79),vidrio,0,0,-.79,car).castShadow=false;
for(const[x1,y1,x2,y2]of[[1.08,.95,.46,1.66],[-1.6,.95,-1.08,1.64]]){const g=new THREE.BufferGeometry(),a=.8,b=.8*(1-(y2-.95)*.26);g.setAttribute('position',new THREE.Float32BufferAttribute([x1,y1,-a,x1,y1,a,x2,y2,b,x1,y1,-a,x2,y2,b,x2,y2,-b],3));g.computeVertexNormals();mesh(g,vidrio,0,0,0,car).castShadow=false}
perfil([[-1.12,1.63],[.48,1.63,-.3,1.85],[.4,1.69],[-1.04,1.69,-.3,1.82],[-1.12,1.63]],1.24,pintura,.03);
box(.3,.12,1.5,negro,.8,.98,0,car);
for(const x of[-1.36,1.38])for(const z of[-.8,.8]){const w=new THREE.Group();w.position.set(x,.36,z);car.add(w);mesh(new THREE.TorusGeometry(.25,.11,18,40),negro,0,0,0,w);cyl(.21,.21,.2,mat(0x25282d,.6,.5),0,0,0,w).rotation.x=Math.PI/2;mesh(new THREE.TorusGeometry(.19,.018,10,36),cromo,0,0,Math.sign(z)*.105,w);for(let i=0;i<5;i++){const a=i*Math.PI*.4,r=box(.055,.18,.025,cromo,Math.sin(a)*.09,Math.cos(a)*.09,Math.sign(z)*.11,w);r.rotation.z=-a}cyl(.05,.05,.05,cromo,0,0,Math.sign(z)*.12,w).rotation.x=Math.PI/2}
for(const z of[-.62,.62]){box(.06,.11,.36,mat(0xeaf4ff,.5,.05,{emissive:0x556677}),2.24,.66,z,car);box(.06,.12,.34,mat(0x9c1018,.3,.15),-2.2,.74,z,car)}
for(const x of[-.55,.45])box(.22,.035,.03,cromo,x,.82,.885,car);box(.2,.11,.12,pintura,1.08,1.02,.96,car);cyl(.09,.09,.03,cromo,-1.75,.8,.9,car).rotation.x=Math.PI/2;
function persona(piel,pelo,ropa,parado){const g=new THREE.Group(),P=mat(piel,0,.65),H=mat(pelo,0,.85),C=mat(ropa,0,.8);
 limb(V(0,.62,0),V(0,.95,0),.17,C,g).scale.set(.85,1,1.2);cyl(.055,.065,.12,P,0,1.14,0,g);
 ball(.13,P,0,1.29,0,g).scale.set(.95,1.18,.92);const h=mesh(new THREE.SphereGeometry(.134,32,22,0,Math.PI*2,0,Math.PI*.42),H,0,1.298,-.006,g);h.scale.set(.99,1.2,.96);h.rotation.x=-.3;const n=ball(.12,H,0,1.3,-.035,g);n.scale.set(1.04,1.1,.8);
 for(const x of[-.042,.042]){ball(.012,mat(0xd9d5d0,0,.4),x,1.303,.112,g).scale.set(1.3,.7,.6);ball(.007,mat(0x241a14),x,1.303,.121,g);box(.045,.009,.01,H,x,1.342,.117,g)}
 ball(.022,P,0,1.27,.122,g).scale.set(.8,1.2,1);box(.052,.011,.01,mat(0x8e4a45),0,1.222,.113,g);for(const x of[-.124,.124])ball(.026,P,x,1.29,0,g).scale.z=.6;
 for(const x of[-1,1]){if(parado){limb(V(x*.21,.98,0),V(x*.27,.72,.02),.052,C,g);limb(V(x*.27,.72,.02),V(x*.28,.47,.07),.04,C,g);ball(.042,P,x*.28,.44,.08,g);
   limb(V(x*.09,.6,0),V(x*.11,-.18,0),.082,C,g);box(.14,.1,.26,mat(0x1b1612,0,.7),x*.11,-.27,.05,g)}
  else{limb(V(x*.21,.98,0),V(x*.25,.76,.1),.052,C,g);limb(V(x*.25,.76,.1),V(x*.12,.8,.34),.038,P,g)}}
 if(parado){const R_=mat(0xd9dde2,.3,.4);box(.012,.36,.01,R_,0,.82,.205,g);const c=cyl(.175,.175,.05,mat(0x1b1612,0,.7),0,.62,0,g);c.scale.z=1.15;for(const x of[-.09,.09])box(.09,.07,.02,C,x,.86,.2,g)}return g}
{const patente=tex(256,88,(k,w,h)=>{k.fillStyle='#f4f4f2';k.fillRect(0,0,w,h);k.fillStyle='#1b3f8f';k.fillRect(0,0,w,22);k.fillStyle='#fff';k.font='700 16px system-ui';k.textAlign='center';k.fillText('ARGENTINA',w/2,17);k.fillStyle='#111';k.font='800 46px system-ui';k.fillText('AG 482 KT',w/2,72)});
 for(const[x,g]of[[2.275,1],[-2.275,-1]]){const p=mesh(new THREE.PlaneGeometry(.42,.14),mat(0xffffff,0,.5,{map:patente}),x,.5,0,car);p.rotation.y=g*Math.PI/2}
 for(let i=0;i<4;i++)box(.02,.016,.7,cromo,2.262,.55+i*.04,0,car);box(.05,.14,1.5,negro,2.21,.38,0,car);box(.05,.14,1.5,negro,-2.21,.42,0,car);
 for(const x of[-1.36,1.38])for(const z of[-.87,.87]){mesh(new THREE.TorusGeometry(.42,.022,8,36,Math.PI),pintura,x,.36,z,car)}
 for(const z of[-.885,.885]){box(2.4,.018,.012,cromo,-.2,.955,z*.985,car);for(const x of[-.66,.95])box(.012,.5,.008,negro,x,.68,z,car)}
 sombra(car,5.2,2.5,0,0,.75,.015)}
{const tela=mat(0x2a2d33,0,.9);for(const x of[-.12,-1.0])for(const z of[-.36,.34]){if(x<-.5&&z<0)continue;box(.14,.62,.46,tela,x-.14,1.08,z,car);box(.11,.17,.24,tela,x-.17,1.48,z,car)}box(1.9,.04,1.6,tela,-.25,.955,0,car)}
const conductor=persona(0xc98e6b,0x2b1d14,0x34495e);conductor.position.set(.12,.09,-.36);car.add(conductor);
const volante=mesh(new THREE.TorusGeometry(.14,.02,10,30),negro,.34,.93,-.66,car);
// derrame, conos y absorbente
const charco=mesh(new THREE.CircleGeometry(.55,40),mat(0x3b2a10,.9,.05,{transparent:true,opacity:.85}),-1.7,.012,1.45);charco.rotation.x=-Math.PI/2;charco.scale.y=.7;
const cono=new THREE.Group();scene.add(cono);cono.position.set(-.5,0,2.2);box(.4,.04,.4,negro,0,.02,0,cono);cyl(.03,.16,.6,mat(0xe4611b),0,.34,0,cono);cyl(.075,.1,.09,mat(0xf0f0f0),0,.36,0,cono);
const absorbente=new THREE.Group();scene.add(absorbente);for(let i=0;i<220;i++){const a=Math.random()*6.28,r=.55+Math.random()*.14;box(.03,.015,.03,mat(0xc9b583,0,1),-1.7+Math.cos(a)*r,.02,1.45+Math.sin(a)*r*.7,absorbente)}

// camión cisterna y elementos de la descarga
const camion=new THREE.Group();scene.add(camion);const blanco=mat(0xe8eaec,.4,.35),rojo=mat(0xa3201c,.4,.4),amarillo=mat(0xd8b12a,.3,.5);
box(5,.16,1.3,negro,0,.62,0,camion);box(1.2,1.5,1.7,mat(0x0d3b6e,.5,.3),2,1.45,0,camion);box(.04,.55,1.45,mat(0x52708a,.9,.08),2.62,1.8,0,camion);
cyl(.72,.72,3.6,blanco,-.55,1.45,0,camion).rotation.z=Math.PI/2;for(const x of[-2.35,1.25]){const t=ball(.72,blanco,x,1.45,0,camion);t.scale.x=.25}
for(const x of[-1.5,.2])box(.05,1.46,1.46,cromo,x,1.45,0,camion).scale.set(1,.3,1);box(3.6,.14,1.46,rojo,-.55,1.45,0,camion);
for(const x of[-1.9,-1.05,2.1])for(const z of[-.72,.72]){mesh(new THREE.TorusGeometry(.3,.14,16,36),negro,x,.44,z,camion);cyl(.2,.2,.14,cromo,x,.44,z,camion).rotation.x=Math.PI/2}
sombra(camion,6.2,2.4,0,0,.7,.015);
const camionero=persona(0xb8835f,0x1d140e,0xc8561c,true);camionero.position.set(.55,.32,1.2);camion.add(camionero);
const extra={},equipo=new THREE.Group();scene.add(equipo);const grupo=n=>{const g=extra[n]=new THREE.Group();equipo.add(g);return g};
const per=grupo('perimetro');for(const x of[-3,0,3])for(const z of[-1.5,1.5]){box(.3,.04,.3,negro,x,.02,z,per);cyl(.025,.12,.5,mat(0xe4611b),x,.28,z,per)}for(const z of[-1.5,1.5])box(6,.05,.01,amarillo,0,.52,z,per);
const mf=grupo('matafuego');cyl(.13,.13,.6,rojo,1.1,.32,1.25,mf);cyl(.04,.04,.12,negro,1.1,.68,1.25,mf);
const cz=grupo('calzas');for(const x of[-2.35,-1.5])box(.2,.16,.3,amarillo,x,.08,.78,cz);
const pz=grupo('pinza');box(.12,.1,.08,mat(0xc0392b),.75,.78,.9,pz);mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.75,.75,.92),V(.9,.05,1.3),V(1.6,.03,1.4)]),30,.018,8),mat(0x1d8a4a),0,0,0,pz);
const bd=grupo('balde');cyl(.16,.13,.3,mat(0xb8bcc2,.9,.3),-.25,.16,1.15,bd);cyl(.14,.14,.01,mat(0xd9a441,.2,.1),-.25,.29,1.15,bd);
const manga=(pts,color,g,r=.06)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,r,10),mat(color,.2,.6),0,0,0,g);
manga([V(-.9,.8,.75),V(-.8,.2,1.1),V(-1.3,.08,1.9)],0x565b61,grupo('recuperadora'),.045);
manga([V(-1.4,.8,.75),V(-1.7,.1,1.2),V(-2.2,.08,1.9)],0x1c1c1c,grupo('manguera'),.08);
const pozos=new THREE.Group(),tapas=[];equipo.add(pozos);[1,0,2,3].forEach((pr,i)=>{const n=PROD[pr][0];const x=-2.2+i*.9;cyl(.27,.27,.02,mat(0x8b9096,.8,.4),x,.008,1.95,pozos);const c=cartel(.62,.22,[n],x,.02,2.4,'#14181d');c.rotation.x=-Math.PI/2;pozos.add(c);tapas.push([pr,c])});
// tienda: freezer, carbón, leña y garrafas junto a la góndola
{const hielo=mat(0xf4f7fa,.2,.35);box(1,.9,.6,hielo,3.6,.45,-11.5);cartel(.8,.22,['HIELO'],3.6,.65,-11.19,'#1b6fb0');
 for(let i=0;i<4;i++)box(.3,.45,.22,mat(0x222428,0,.9),-.3+i*.32,.23,-11.5);cartel(.9,.18,['CARBÓN'],.18,.62,-11.38,'#14181d');
 for(let i=0;i<9;i++)cyl(.06,.06,.5,mat(0x8a5a2e,0,1),-1.5+(i%3)*.14,.07+Math.floor(i/3)*.11,-11.5).rotation.x=Math.PI/2;cartel(.6,.18,['LEÑA'],-1.36,.55,-11.38,'#14181d');
 for(let i=0;i<4;i++){const x=4.6+i*.36;cyl(.15,.15,.45,mat(0x8f969c,.6,.4),x,.25,-11.5);cyl(.06,.09,.1,mat(0x555b61,.6,.4),x,.53,-11.5)}cartel(1.2,.2,['GARRAFAS 10 kg'],5.15,.82,-11.4,'#14181d')}
// personas y objetos de los casos: cliente a pie, garrafa, bidón, fuego, humo y persona caída
const cliente=persona(0xc98e6b,0x3a2a1a,0x7a3f8f,true);cliente.position.set(.15,.32,1.15);cliente.rotation.y=.2;cliente.visible=false;scene.add(cliente);
const garrafa=new THREE.Group();scene.add(garrafa);cyl(.16,.16,.46,mat(0x3f7fb5,.5,.4),.55,.24,1.2,garrafa);cyl(.07,.1,.1,mat(0x555b61,.6,.4),.55,.52,1.2,garrafa);
const bidonG=new THREE.Group();scene.add(bidonG);box(.34,.42,.2,mat(0xb51f1a,.3,.5),.55,.22,1.2,bidonG);box(.08,.08,.08,mat(0x17181a,0,.8),.62,.47,1.2,bidonG);
function crearEmergencia(){const g=new THREE.Group(),llama=[],humo=[];scene.add(g);g.visible=false;
 const fuego=new THREE.Group();g.add(fuego);for(let i=0;i<14;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.12+Math.random()*.1,.5+Math.random()*.5,8),new THREE.MeshBasicMaterial({color:[0xff4a12,0xff8c1a,0xffd23f][i%3],transparent:true,opacity:.85,depthWrite:false}));f.position.set(-1.6+Math.random()*.7-.35,1.15+Math.random()*.2,Math.random()*1.1-.55);fuego.add(f);llama.push(f)}
 const luzF=new THREE.PointLight(0xff6a1a,12,7);luzF.position.set(-1.6,1.7,.3);fuego.add(luzF);
 const nube_=new THREE.Group();g.add(nube_);for(let i=0;i<10;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(.22+Math.random()*.2,10,8),new THREE.MeshBasicMaterial({color:0x3a3a3a,transparent:true,opacity:.35,depthWrite:false}));q.position.set(-1.6+Math.random()*.6-.3,1.4+i*.18,Math.random()*.6-.3);nube_.add(q);humo.push(q)}
 const caido=persona(0xc98e6b,0x2b1d14,0x2f6b30,true);caido.rotation.z=Math.PI/2;caido.position.set(-.3,.2,1.6);g.add(caido);
 let tipo=null;const api={g,poner(k,x=0,z=0){g.position.set(x,0,z);tipo=k;g.visible=!!k;fuego.visible=k==='fuego';nube_.visible=k==='fuego'||k==='choque';caido.visible=k==='herido'},
  animar(t){if(!g.visible)return;llama.forEach((f,i)=>{f.scale.y=.7+Math.abs(Math.sin(t/90+i*1.7))*.7});luzF.intensity=10+Math.sin(t/70)*4;humo.forEach((q,i)=>{q.position.y=1.4+((t/900+i*.18)%1.8)})}};return api}
const emergencia=crearEmergencia();
// marca configurable: color, nombre, logo, productos y precios
function aplicarMarca(){const col=CFG.color;sol.userData.horario(CFG.turno);azul.color.set(col);ledAzul.color.set(col);ledAzul.emissive.set(col);document.documentElement.style.setProperty('--marca',col);document.body.classList.toggle('claro',CFG.tema==='claro');
 const pinta=logo=>totem.userData.pintar([CFG.marca.toUpperCase()],col,logo);pinta();if(CFG.logo){const im=new Image();im.onload=()=>pinta(im);im.src=CFG.logo}
 CFG.productos.forEach((p,i)=>{PROD[i][0]=p.nombre.toUpperCase();PROD[i][1]=new THREE.Color(p.color).getHex();PROD[i][2]=p.precio});
 tablero.userData.pintar(['PRECIOS (ejemplo)',...CFG.productos.map(p=>p.nombre+' '+p.precio)]);rotulos.forEach(([i,e])=>e.userData.pintar([PROD[i][0]]));tapas.forEach(([i,e])=>e.userData.pintar([PROD[i][0]]));picos.forEach(([i,m])=>m.color.set(PROD[i][1]));islas.forEach((e,n)=>e.userData.pintar(['ISLA '+(n+1)],col))}

// --- turno ---
const VISTA={emergencia:{pos:[-2.3,2.6,5.8],ve:[-1.6,.9,.2]},ventana:{pos:[.7,1.58,3.1],ve:[.12,1.14,.35]},surtidor:{pos:[-3.1,1.7,.5],ve:[-1.5,1.05,-2]},gondola:{pos:[1.8,1.6,-9.1],ve:[2.2,.85,-11.4]},lejos:{pos:[3.5,2.3,11.5],ve:[-1.2,2.4,-2]},suelo:{pos:[-.9,1.7,3.3],ve:[-1.6,.4,1.1]},camion:{pos:[2.6,2.7,7.2],ve:[-.3,.8,.2]},pozos:{pos:[-.9,2.6,5],ve:[-.9,.1,1.7]},oficina:{pos:[1.4,2.2,6.4],ve:[0,1,0]}};
let sat=70,cola=[],ei=0,pi=0,paso,log=[],playing=false,t0=0,sound=true,carX=0,aim=null,yaw=0,pitch=0;const pos=V(...VISTA.lejos.pos),dest=pos.clone();
let nube=null,turnoVoz=0,lista=[];
window.claude?.use('tts').then(t=>nube=t).catch(()=>{});
// ponytail: se elige la mejor voz instalada por nombre; audios grabados si no alcanza
const nota=v=>(/^es[-_]AR/i.test(v.lang)?40:/^es[-_](US|419|MX|UY|CL|CO)/i.test(v.lang)?20:0)+(/natural|neural|online|enhanced|premium|mejorada/i.test(v.name)?15:0)+(/google/i.test(v.name)?8:0)-(/compact|espeak/i.test(v.name)?30:0);
const cargarVoces=()=>lista=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^es/i.test(v.lang)).sort((x,y)=>nota(y)-nota(x));
cargarVoces();window.speechSynthesis?.addEventListener?.('voiceschanged',cargarVoces);
function callar(){turnoVoz++;window.speechSynthesis?.cancel();nube?.stop?.()}
function local(t,tono){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);const v=lista[0]||cargarVoces()[0];u.lang='es-AR';if(v){u.voice=v;u.lang=v.lang}u.pitch=tono;u.rate=1.05;speechSynthesis.speak(u)}
function say(t,tono=1){if(!sound)return;const txt=t.replace(/[«»…]|\(.*?\)/g,'').trim();if(!txt)return;window.speechSynthesis?.cancel();const n=++turnoVoz;
 if(!nube)return local(txt,tono);
 Promise.resolve(nube.speak(txt.slice(0,2000),{voice:tono<.9?'rounded':tono>1.1?'airy':'buttery',rate:1.05,language:'es'})).catch(e=>{const c=String(e?.code||'');if(n!==turnoVoz||/busy|stop|cancel|replace|supersede/.test(c))return;if(/not_granted|unavailable|unsupported/.test(c))nube=null;local(txt,tono)})}
function ir(nombre){const v=VISTA[nombre];dest.set(...v.pos);const d=V(...v.ve).sub(dest);aim=[Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))-(cam.aspect<1?.3:.18)]}
function escena(){const e=cola[ei];car.visible=e.auto!==null;if(e.auto!==null){pintura.color.set(e.auto);carX=-9;car.position.x=9}
 charco.visible=!!e.derrame;utileria(e);cono.visible=absorbente.visible=false;carX=0;camion.visible=!!e.camion;if(e.camion)camion.position.x=-12;ocultar();equipo.position.set(0,0,0);sat=70;pi=0;mostrar()}
function utileria(e){cliente.visible=!!e?.persona;garrafa.visible=bidonG.visible=false;emergencia.poner(e?.emergencia);car.rotation.y=Math.PI+(e?.emergencia==='choque'?.35:0)}
function mostrar(){const e=cola[ei];paso=e.pasos[pi];const donde=e.emergencia?'emergencia':e.donde?paso.donde||e.donde:e.camion?paso.donde||'camion':e.auto===null?'gondola':e.derrame&&pi>0?'suelo':paso.donde||'ventana';ir(donde);if(paso.garrafa){garrafa.visible=true}if(paso.bidon)bidonG.visible=true;
 hud();
 t0=performance.now();paso.t==='motor'?pedirMotor():paso.t==='vuelto'?pedirVuelto():paso.t==='num'?pedirNum():preguntar()}
function hud(){const e=cola[ei];$('top').innerHTML=`<small>${moduloDe(e.nombre)} · ${e.nombre}</small><br><small>Paso ${pi+1} de ${e.pasos.length}</small><div class="pasos">${e.pasos.map((_,i)=>`<i class="${i<pi?'hecho':i===pi?'aca':''}"></i>`).join('')}</div>${e.auto===null&&!e.persona?'':satHTML(sat)}`;acomodar()}
const acomodar=()=>{$('snd').style.top=$('gfx').style.top=($('top').offsetHeight+14)+'px'};
const satHTML=n=>`<div class="sat"><small>Satisfacción del cliente ${n}%</small><div class="bar"><i style="width:${n}%;background:${n>=70?'#2fb171':n>=40?'#e0a526':'#e05a4e'}"></i></div></div>`;
const ocultar=()=>Object.values(extra).forEach(g=>g.visible=false);
const panel=html=>{const d=$('low');d.hidden=false;d.classList.remove('alto','pant');d.innerHTML=html;d.scrollTop=0;return d};
function preguntar(){const d=panel(`<b>${paso.dice}</b>`);say(paso.dice,paso.dice.startsWith('«')?.8:1);
 paso.opts.map(o=>[Math.random(),o]).sort((a,b)=>a[0]-b[0]).forEach(([,o])=>{const b=document.createElement('button');b.className='op';b.textContent=o;b.dataset.ok=o===paso.opts[0]?1:0;b.onclick=()=>{d.querySelectorAll('button').forEach(q=>q.disabled=true);const ok=o===paso.opts[0];b.classList.add(ok?'bien':'mal');efecto(paso.efecto,ok);anotar(o,ok,paso.opts[0],paso.por)};d.append(b)})}
function efecto(f){if(extra[f])extra[f].visible=true;if(f==='retirar'){ocultar();carX=-14}if(f==='cono')cono.visible=true;if(f==='absorbente')absorbente.visible=true;if(f==='mover')carX=-2.4;if(f==='limpiar')charco.visible=absorbente.visible=false}
// capot abierto: dibujo tocable; los nombres aparecen después de contestar
function dibujoMotor(){const g=(k,x,y,dibujo)=>`<g class="pieza" data-k="${k}" tabindex="0" role="button">${dibujo}<text x="${x}" y="${y}">${PARTES[k].replace('Depósito de agua / refrigerante','Agua / refrigerante').replace('Líquido hidráulico de la dirección','Hidráulico').replace('Tapa de aceite del motor','Aceite').replace('Agua del limpiaparabrisas','Limpiaparabrisas')}</text></g>`;
 return`<svg viewBox="0 0 320 210" width="100%" aria-label="Motor visto de arriba"><rect x="4" y="4" width="312" height="202" rx="14" fill="#23272e" stroke="#555d68"/><rect x="92" y="58" width="136" height="100" rx="10" fill="#6b727c"/>${[0,1,2,3].map(i=>`<rect x="${104+i*30}" y="118" width="20" height="32" rx="6" fill="#868e99"/>`).join('')}<text x="160" y="200" style="fill:#9aa3ad">frente del auto</text>
 ${g('frenos',52,62,'<rect x="28" y="22" width="48" height="26" rx="6" fill="#d8d3b0"/><circle cx="52" cy="28" r="10" fill="#1b1d21"/><text x="52" y="45" style="fill:#222;font-size:8px">DOT 4</text>')}
 ${g('limpia',264,64,'<rect x="236" y="20" width="56" height="30" rx="8" fill="#cfe4f5"/><circle cx="264" cy="28" r="11" fill="#1b6fd0"/>')}
 ${g('hidraulico',48,128,'<circle cx="48" cy="96" r="22" fill="#e7dfd2"/><circle cx="48" cy="96" r="12" fill="#a3201c"/>')}
 ${g('refrigerante',270,128,'<rect x="244" y="78" width="52" height="38" rx="12" fill="#e9b9c6"/><circle cx="270" cy="88" r="12" fill="#1b1d21"/>')}
 ${g('aceite',160,104,'<circle cx="160" cy="80" r="17" fill="#d8b12a"/><circle cx="160" cy="80" r="8" fill="#1b1d21"/>')}
 ${g('bateria',52,192,'<rect x="24" y="148" width="56" height="30" rx="4" fill="#111418"/><circle cx="36" cy="148" r="5" fill="#c0392b"/><circle cx="68" cy="148" r="5" fill="#8b9096"/>')}</svg>`}
function pedirMotor(){const d=panel(`<b>${paso.dice}</b><small> Tocá la pieza. La ubicación cambia según el auto.</small>${dibujoMotor()}`);d.classList.add('pant');d.dataset.ok=paso.correcto;say(paso.dice);let listo=false;
 d.querySelectorAll('.pieza').forEach(p=>p.onclick=()=>{if(listo)return;listo=true;const k=p.dataset.k,ok=k===paso.correcto;d.querySelector('svg').classList.add('ver');p.classList.add(ok?'bien':'mal');d.querySelector(`[data-k="${paso.correcto}"]`).classList.add('bien');anotar(PARTES[k],ok,PARTES[paso.correcto],paso.por)})}
function billetes(n){const r=[];for(const b of[20000,10000,2000,1000,500,200,100,50]){const c=Math.floor(n/b);if(c){r.push(`${c} de ${plata(b)}`);n-=c*b}}return r.join(', ')||'nada'}
function teclado(d,titulo,fmt,listo){let v='';for(const k of['1','2','3','4','5','6','7','8','9','⌫','0','OK']){const b=document.createElement('button');b.textContent=k;b.onclick=()=>{if(k==='OK'){if(!v)return;d.querySelectorAll('button').forEach(q=>q.disabled=true);listo(+v);return}
  v=k==='⌫'?v.slice(0,-1):(v+k).slice(0,6);$('ans').textContent=titulo+' '+(v?fmt(+v):'…')};d.querySelector('.pad').append(b)}}
function pedirVuelto(){const total=(Math.floor(Math.random()*640)+160)*50,opciones=[Math.ceil(total/10000)*10000,Math.ceil(total/20000)*20000,Math.ceil(total/10000)*10000+10000,total+1000-total%1000+2000].filter(x=>x>total),paga=opciones[Math.floor(Math.random()*opciones.length)],ok_=paga-total;
 const d=panel(`<b>Paga en efectivo</b><div class="cuenta">Total <b>${plata(total)}</b><br>Te da <b>${plata(paga)}</b></div><div id="ans">¿Vuelto? …</div><div class="pad"></div>`);d.dataset.ok=ok_;say(`Son ${total} pesos. Te paga con ${paga}. ¿Cuánto es el vuelto?`);
 teclado(d,'¿Vuelto?',plata,n=>anotar(String(n),n===ok_,String(ok_),`Vuelto ${plata(ok_)}: ${billetes(ok_)}. Se cuenta delante del cliente y se ofrece el ticket`))}
function pedirNum(){const fmt=n=>n.toLocaleString('es-AR')+' '+paso.unidad,d=panel(`<b>${paso.dice}</b><div class="cuenta">${paso.detalle}</div><div id="ans">Respuesta: …</div><div class="pad"></div>`);d.dataset.ok=paso.correcto;say(paso.dice);
 teclado(d,'Respuesta:',fmt,n=>anotar(String(n),n===paso.correcto,String(paso.correcto),`${fmt(paso.correcto)}. ${paso.por}`))}
function anotar(resp,ok,bien,por){const caso=cola[ei].nombre;log.push({modulo:moduloDe(caso),caso,paso:paso.dice||'Vuelto',respuesta:resp,es_correcta:ok?1:0,segundos:((performance.now()-t0)/1000).toFixed(1),fecha_hora:ahora(),area:paso.area,bien,por});
 sat=Math.max(0,Math.min(100,sat+(ok?6:-18)));if(cola[ei].auto!==null)hud();
 const d=$('low');d.insertAdjacentHTML('beforeend',`<p class="${ok?'si':'no'}">${ok?'✔ Bien':'✘ Ojo'}: ${por}.</p>`);const n=document.createElement('button');n.className='main';n.textContent='Seguir';d.append(n);n.scrollIntoView({block:'end'});
 n.onclick=()=>{callar();if(++pi<cola[ei].pasos.length)return mostrar();if(++ei<cola.length)return escena();fin()}}
// turno al azar: primero vuelven los casos en los que te equivocaste la última vez
function alAzar(){const ult={};for(const f of filas())(ult[f.caso]?.id===f.partida_id?ult[f.caso]:ult[f.caso]={id:f.partida_id,mal:false}).mal||=!f.es_correcta;
 const todas=escenas().map(e=>[Math.random()+(ult[e.nombre]?.mal?0:1),e]).sort((a,b)=>a[0]-b[0]);empezar(todas.slice(0,5).map(q=>q[1]))}
function empezar(lista){cola=lista.map(e=>typeof e.pasos==='function'?{...e,pasos:e.pasos()}:e);ei=0;log=[];playing=true;escena()}
// resumen: puntaje, medalla y cada decisión con la forma correcta
function resumen(partida,extraHTML=''){const n=puntaje(partida),areas={};partida.forEach(r=>{const a=areas[r.area]||=[0,0];a[0]+=r.es_correcta;a[1]++});
 const d=panel(`<div class="nota">${n}<small> /100</small></div><p style="text-align:center"><b>${medalla(n)}</b></p>${extraHTML}${Object.entries(areas).map(([k,[a,b]])=>`<div class="fila"><span>${k}</span><span>${a} de ${b}</span></div>`).join('')}<p><b>Repaso de cada decisión</b></p>`);d.classList.add('pant');
 for(const r of partida){const q=document.createElement('div');q.className='rev';const l=(t,c)=>{const p=document.createElement('div');p.textContent=t;if(c)p.className=c;q.append(p)};l(r.paso);l((r.es_correcta?'✔ ':'✘ ')+r.respuesta,r.es_correcta?'si':'no');if(!r.es_correcta)l('Correcto: '+r.bien,'si');d.append(q)}
 const m=document.createElement('button');m.className='main';m.textContent='Volver al inicio';m.id='menu';m.onclick=menu;d.append(m);botonesCSV(d,partida);say(`Terminaste. ${n} puntos.`)}
function fin(){playing=false;ir('lejos');$('top').innerHTML='<small>Fin de la práctica</small>';acomodar();resumen(registrar(log,cola.map(e=>e.nombre)))}
function menu(){vivo.salir();$('promos')&&($('promos').textContent='Promo de hoy');playing=false;car.visible=true;camion.visible=false;ocultar();utileria(null);equipo.position.set(0,0,0);carX=0;charco.visible=cono.visible=absorbente.visible=false;ir('lejos');window.speechSynthesis?.cancel();aplicarMarca();UI.inicio();acomodar()}
const UI=pantallas({panel,menu:()=>menu(),empezar:l=>empezar(l),vivo:()=>{utileria(null);vivo.empezar()},azar:alAzar,aplicar:()=>aplicarMarca()});
$('snd').onclick=()=>{sound=!sound;$('snd').textContent=sound?'Voz: sí':'Voz: no';callar()};
let look=null;R.domElement.onpointerdown=e=>{if(vivo.activo)return;look=[e.clientX,e.clientY];aim=null;R.domElement.setPointerCapture(e.pointerId)};
R.domElement.onpointermove=e=>{if(!look)return;yaw+=(e.clientX-look[0])*.004;pitch=Math.max(-.9,Math.min(.5,pitch+(e.clientY-look[1])*.003));look=[e.clientX,e.clientY]};
R.domElement.onpointerup=R.domElement.onpointercancel=()=>look=null;
const keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
const clock=new THREE.Clock();
R.setAnimationLoop(t=>{const crudo=clock.getDelta(),dt=Math.min(crudo,.1),k=c=>keys[c]?1:0;ajustar(Math.min(crudo,.5));pozos.visible=camion.visible;emergencia.animar(t);
 if(k('ArrowLeft')||k('ArrowRight')||k('ArrowUp')||k('ArrowDown')){aim=null;yaw+=(k('ArrowLeft')-k('ArrowRight'))*1.5*dt;pitch+=(k('ArrowUp')-k('ArrowDown'))*dt}
 if(vivo.activo){vivo.tick(dt,keys);R.render(scene,cam);return}
 car.position.x+=(carX-car.position.x)*Math.min(1,dt*2.5);camion.position.x+=(carX-camion.position.x)*Math.min(1,dt*1.6);
 const m=Math.min(1,dt*3),lejos=pos.distanceTo(dest);pos.lerp(dest,m);
 if(aim){yaw+=Math.atan2(Math.sin(aim[0]-yaw),Math.cos(aim[0]-yaw))*m;pitch+=(aim[1]-pitch)*m}
 cam.position.copy(pos);cam.position.y+=Math.sin(t/1400)*.008+(lejos>.15?Math.sin(t/110)*.025:0);cam.rotation.set(pitch,yaw,0);R.render(scene,cam)});
const vivo=crearVivo({emergencia,equipo,extra,resumen:(p,h)=>resumen(p,h),satHTML,descargaViva,moduloDe,THREE,persona,camion,scene,cam,car,pintura,conductor,SPOTS,ISLAS,PROD,visores,cartel,mesh,box,cyl,mat,panel,say,billetes,teclado,menu:()=>menu(),dom:R.domElement,
 apagar:()=>{car.visible=camion.visible=charco.visible=cono.visible=absorbente.visible=false;ocultar();playing=false}});
aplicarMarca();menu();window.__vivo=vivo;
