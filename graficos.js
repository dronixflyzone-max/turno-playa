// ASPECTO VISUAL: cielo, reflejos, texturas, sombras de contacto y calidad automática
import * as THREE from './three.module.min.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
export function lienzo(w,h,draw,rx=1,ry=1,color=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const puntos=(x,w,h,n,k,s=2)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*k})`;const t=rnd(1,s);x.fillRect(Math.random()*w,Math.random()*h,t,t)}};
const mancha=(x,cx,cy,r,a,col='12,12,14')=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};

// caja con bordes redondeados (atrapa la luz como un objeto real)
export function cajaRedonda(w,h,d,r){const g=new THREE.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal,half=[w/2,h/2,d/2],v=new THREE.Vector3(),i_=new THREE.Vector3();
 for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],q=c.map((u,a)=>{const s=half[a],t=u/s;return Math.abs(t)>.75?Math.sign(t)*s:Math.abs(t)>.25?Math.sign(t)*(s-r):0});
  v.set(...q);i_.set(...q.map((u,a)=>Math.max(-(half[a]-r),Math.min(half[a]-r,u))));const dir=v.clone().sub(i_);if(dir.lengthSq()>0){dir.normalize();v.copy(i_).addScaledVector(dir,r);n.setXYZ(i,dir.x,dir.y,dir.z)}p.setXYZ(i,v.x,v.y,v.z)}
 return g}

function cielo(){const t=lienzo(2048,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h/2);g.addColorStop(0,'#2f6fc4');g.addColorStop(.62,'#86b6e6');g.addColorStop(1,'#f2dfc4');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#8d8a84';x.fillRect(0,h/2,w,h/2);for(let i=0;i<70;i++){const cx=rnd(0,w),cy=rnd(h*.12,h*.42),k=rnd(30,110);for(let j=0;j<16;j++)mancha(x,cx+rnd(-k*1.8,k*1.8),cy+rnd(-k*.2,k*.2),rnd(k*.3,k*.8),rnd(.1,.3),'255,255,255')}});
 const m=new THREE.Mesh(new THREE.SphereGeometry(80,48,32),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));m.renderOrder=-1;return m}

export function ambiente(R,scene){R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 scene.background=new THREE.Color(0xd9d2c4);scene.fog=new THREE.Fog(0xd9d2c4,38,90);scene.add(cielo());
 const e=new THREE.Scene();e.add(cielo());for(const[w,h,k,x,y,z]of[[10,5,5,4,8,5],[3,6,2,-9,3,0],[14,1,3,0,6,-8]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k*.96,k*.9),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
 const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(e,.02,.1,100).texture;scene.environmentIntensity=.75;pm.dispose();
 const hemi=new THREE.HemisphereLight(0xcfe2ff,0x6a5f50,.65);scene.add(hemi);
 const sol=new THREE.DirectionalLight(0xffdcae,2.6);sol.position.set(11,11,10);sol.target.position.set(0,0,-4);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.normalBias=.03;sol.shadow.bias=-.0002;
 Object.assign(sol.shadow.camera,{left:-15,right:15,top:14,bottom:-14,near:1,far:45});scene.add(sol,sol.target);
 const focos=[];for(const z of[-2,-7.2]){const l=new THREE.PointLight(0xfff0d6,9,9,2);l.position.set(-.6,3.9,z);scene.add(l);focos.push(l)}
 // los tres turnos se ven distintos: cielo, sol y luces del techo
 const domo=scene.children.find(o=>o.isMesh&&o.geometry.type==='SphereGeometry');
 sol.userData.horario=t=>{const[cie,fondo,h,cs,is,x,y,amb,foco]={'mañana':[0xffffff,0xd9d2c4,.65,0xffdcae,2.6,11,11,.75,9],tarde:[0xffc59a,0xc98f6e,.5,0xff9a4d,2.2,-13,6,.6,13],noche:[0x1c2650,0x18203a,.4,0x9db2ff,.55,8,12,.42,40]}[t]||[];if(cie===undefined)return;
  domo.material.color.set(cie);scene.background.set(fondo);scene.fog.color.set(fondo);hemi.intensity=h;sol.color.set(cs);sol.intensity=is;sol.position.set(x,y,10);scene.environmentIntensity=amb;focos.forEach(l=>l.intensity=foco)};
 return sol}

export function texturas(){
 const asfalto=lienzo(512,512,(x,w,h)=>{x.fillStyle='#57585b';x.fillRect(0,0,w,h);puntos(x,w,h,26000,.22,3);for(let i=0;i<30;i++)mancha(x,rnd(0,w),rnd(0,h),rnd(20,80),rnd(.04,.12))},16,16);
 const relieve=lienzo(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);puntos(x,w,h,14000,.6,3)},30,30,false);
 const hormigon=lienzo(512,512,(x,w,h)=>{x.fillStyle='#b9b7b0';x.fillRect(0,0,w,h);puntos(x,w,h,14000,.14,3);for(let i=0;i<20;i++)mancha(x,rnd(0,w),rnd(0,h),rnd(20,60),rnd(.05,.12));x.strokeStyle='#0000002e';x.lineWidth=3;for(let i=0;i<=w;i+=128){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.moveTo(0,i);x.lineTo(w,i);x.stroke()}},1,1);
 return{asfalto,relieve,hormigon}}

export const fachada=(color,pisos,locales)=>lienzo(256,256,(x,w,h)=>{x.fillStyle=color;x.fillRect(0,0,w,h);puntos(x,w,h,3000,.12);const alto=h/(pisos+1);
 for(let p=0;p<pisos;p++)for(let i=0;i<3;i++){const wx=22+i*78,wy=14+p*alto;x.fillStyle='#e9e5da';x.fillRect(wx-3,wy-3,52,alto*.62+6);const g=x.createLinearGradient(wx,wy,wx+46,wy+alto*.62);g.addColorStop(0,'#27394a');g.addColorStop(.5,'#7d9db6');g.addColorStop(1,'#1d2a36');x.fillStyle=g;x.fillRect(wx,wy,46,alto*.62);x.fillStyle='#e9e5da';x.fillRect(wx+22,wy,3,alto*.62)}
 if(locales){x.fillStyle='#2b3138';x.fillRect(14,h-alto*.85,w-28,alto*.85);x.fillStyle=['#8a2f28','#1f5b46','#2b4a7d'][Math.floor(Math.random()*3)];x.fillRect(8,h-alto,w-16,alto*.2)}});

// sombra suave de apoyo, para que nada parezca flotar
let _sombra;export function sombra(padre,w,d,x=0,z=0,a=.5,y=.012){_sombra||=lienzo(128,128,(c,s)=>{for(let i=0;i<26;i++){c.fillStyle='rgba(0,0,0,.075)';const m=8+i*1.7;c.beginPath();c.roundRect(m,m,s-2*m,s-2*m,Math.max(2,34-i));c.fill()}});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:_sombra,transparent:true,opacity:a,depthWrite:false}));q.rotation.x=-Math.PI/2;q.position.set(x,y,z);q.renderOrder=1;padre.add(q);return q}

let _halo;export function halo(padre,x,y,z,t,color=0xfff0d0,a=.55){_halo||=lienzo(128,128,(c)=>mancha(c,64,64,64,1,'255,255,255'));const s=new THREE.Sprite(new THREE.SpriteMaterial({map:_halo,color,transparent:true,opacity:a,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,y,z);s.scale.set(t,t,1);padre.add(s);return s}

// manchas de aceite, huellas y cordones sobre la playa
export function detallesPlaya(scene){const t=lienzo(1024,1024,(x,w,h)=>{for(let i=0;i<90;i++)mancha(x,rnd(150,880),rnd(120,900),rnd(6,42),rnd(.12,.4));x.strokeStyle='rgba(15,15,17,.13)';x.lineWidth=22;for(const y of[330,400,560,630,760]){x.beginPath();x.moveTo(0,y+rnd(-12,12));x.bezierCurveTo(300,y+rnd(-25,25),700,y+rnd(-25,25),w,y+rnd(-12,12));x.stroke()}});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(18,16),new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.25,metalness:.2}));q.rotation.x=-Math.PI/2;q.position.set(0,.002,-3.5);q.receiveShadow=true;scene.add(q)}

// baja la calidad sola si el equipo no llega, para que no se trabe
export function calidad(R,sol,boton){let alta=true,n=0,t=0,manual=false;const max=Math.min(devicePixelRatio,2);
 const aplicar=()=>{R.setPixelRatio(alta?max:1);R.setSize(innerWidth,innerHeight);sol.castShadow=alta;boton.textContent=alta?'Gráficos: altos':'Gráficos: rápidos'};aplicar();
 boton.onclick=()=>{manual=true;alta=!alta;aplicar()};
 return dt=>{if(manual||!alta||document.hidden)return;n++;t+=dt;if(t>6){if(n/t<22){alta=false;aplicar()}n=t=0}}}
