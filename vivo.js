// TURNO EN VIVO: fila de autos, clientes al azar, caminás y hacés la carga a mano. Precios de ejemplo.
import {registrar,ahora} from './datos.js';
import {CFG,P,plata,promoDe,promoTxt,aplica,turno} from './config.js';
import {camino} from './camino.js';
import {NOMBRE_COMPAF,EMERGENCIAS,pedidosCompaf,clientesVivo,precio,azar as alguno} from './extra.js';
import {pedidosCompa,preguntasJefe,NOMBRE_COMPA} from './equipo.js';
const azar=a=>a[Math.floor(Math.random()*a.length)];
const tipos=()=>({
 habitual:{nombre:'Cliente habitual',voz:1,hola:'¡Hola! ¿Qué tal?'},
 apurado:{nombre:'Cliente apurado',voz:1.15,hola:'¡Rápido por favor, estoy apurado!',extra:['Está apurado.',['Lo atiendo enseguida y sin vueltas','Le pido que espere sin apuro','Le cuento una por una todas las promos de la semana']]},
 nada:{nombre:'No quiere nada',voz:.95,hola:'Buenas. Cargá nomás, no quiero nada más.',extra:['Ya avisó que no quiere nada más.',['Ofrezco una sola vez y respeto el no','Insisto varias veces','Me ofendo']]},
 indeciso:{nombre:'Cliente indeciso',voz:.85,hola:`Mmm… ¿cuánto está la ${P(0)}? ¿Y la súper?`,extra:['Pregunta precios y duda.',['Le muestro el cartel de precios y confirmo lo que elige','Elijo yo por él','Lo apuro']]},
 enojado:{nombre:'Cliente enojado',voz:.7,hola:'¡Hace rato que espero! ¡Ese se me coló!',extra:['Está enojado porque cree que se le colaron.',['Le explico con calma y respeto el orden de la fila','Le contesto igual de fuerte','Lo ignoro']]}});
export function crearVivo(c){
const{THREE,scene,cam,car,SPOTS,ISLAS,PROD,visores,cartel,box,cyl,mat,panel,say,billetes,teclado}=c;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),$=id=>document.getElementById(id);
const cont=new THREE.Group();scene.add(cont);
const marca=new THREE.Mesh(new THREE.ConeGeometry(.16,.34,16),new THREE.MeshBasicMaterial({color:0xffd21f}));marca.rotation.x=Math.PI;marca.visible=false;scene.add(marca);
const marcaT=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,16),new THREE.MeshBasicMaterial({color:0xff7a1a}));marcaT.rotation.x=Math.PI;marcaT.visible=false;scene.add(marcaT);
$('top').addEventListener('click',e=>{if(api.activo&&!abierto&&tarea&&e.target.closest('.jefe.ir'))ir(tarea.punto)});
const api={activo:false,empezar,salir,tick,estado:null};
let autos=[],cola=0,total=0,atendidos=0,log=[],yo,yaw,pitch,espera,enMano=null,manga=null,abierto=false,cargando=false,t0=0,fin=false,joy={x:0,y:0};
const ui=document.createElement('div');ui.hidden=true;ui.innerHTML='<button id="act" hidden></button><button id="salir">Salir</button><button id="promos">Promo de hoy</button>';document.body.append(ui);
const act=ui.querySelector('#act');
// moverse como en Lineage: un toque en el piso, un auto o la flecha amarilla y vas caminando; arrastrando mirás
let ruta=[],foco=null,girar=false,yawFin=0,pitchFin=0;
const anillo=new THREE.Mesh(new THREE.RingGeometry(.22,.32,32),new THREE.MeshBasicMaterial({color:0xffd21f,transparent:true,opacity:.9,depthWrite:false}));anillo.rotation.x=-Math.PI/2;anillo.visible=false;scene.add(anillo);
const rayo=new THREE.Raycaster(),miradas=new Map();
c.dom.addEventListener('pointerdown',e=>{if(api.activo){miradas.set(e.pointerId,{x:e.clientX,y:e.clientY,ix:e.clientX,iy:e.clientY,t:performance.now(),arrastre:false});c.dom.setPointerCapture(e.pointerId)}});
c.dom.addEventListener('pointermove',e=>{const p=miradas.get(e.pointerId);if(!p||!api.activo)return;if(!p.arrastre&&Math.hypot(e.clientX-p.ix,e.clientY-p.iy)<12)return;p.arrastre=true;girar=false;yaw+=(e.clientX-p.x)*.005;pitch=Math.max(-1,Math.min(.6,pitch+(e.clientY-p.y)*.004));p.x=e.clientX;p.y=e.clientY});
c.dom.addEventListener('pointerup',e=>{const p=miradas.get(e.pointerId);miradas.delete(e.pointerId);if(p&&api.activo&&!p.arrastre&&performance.now()-p.t<600)tocar(e.clientX,e.clientY)});
c.dom.addEventListener('pointercancel',e=>miradas.delete(e.pointerId));
function tocar(px,py){if(abierto||fin)return;const r=c.dom.getBoundingClientRect();cam.updateMatrixWorld();rayo.setFromCamera({x:(px-r.left)/r.width*2-1,y:-(py-r.top)/r.height*2+1},cam);
 const obj=actual(),meta=(obj&&destino(obj))||tarea?.punto;let punto=null;
 if(tarea&&(rayo.intersectObject(marcaT).length||(tarea.camion&&rayo.intersectObject(c.camion,true).length)))return ir(tarea.punto);
 const enAuto=autos.find(a=>a.llego&&a.paso!=='chau'&&!a.compa&&rayo.intersectObject(a.g,true).length);
 if(meta&&rayo.intersectObject(marca).length)punto=meta;else if(enAuto)punto=destino(enAuto);
 else{const d=rayo.ray.direction,o=rayo.ray.origin;if(d.y>-.02)return;const k=-o.y/d.y;punto=V(o.x+d.x*k,0,o.z+d.z*k);if(meta&&punto.distanceTo(V(meta.x,0,meta.z))<1.5)punto=meta}
 ir(punto)}
function ir(punto){ruta=camino(yo,punto,cajas());girar=true;const fin_=ruta[ruta.length-1];anillo.visible=!!fin_;if(fin_)anillo.position.set(fin_.x,.03,fin_.z);foco=focoDe(punto)}
// al llegar, queda mirando lo que hay que atender
function focoDe(p){const igual=q=>q&&Math.hypot(q.x-p.x,q.z-p.z)<.1;
 if(tarea?.camion&&Math.hypot(10-p.x,-8.5-p.z)<4.5)return V(10,1.2,-9.6);
 for(const a of autos.filter(a=>a.llego&&a.paso!=='chau'&&!a.compa)){if(!igual(destino(a)))continue;const s=SPOTS[a.spot],I=ISLAS[s.isla];
  if(['pico','importe','colgar'].includes(a.paso))return V(I.x-.5,1.2,I.z);if(a.paso==='cobrar'&&a.pago!=='efectivo')return V(I.x+1.45,1.2,I.z);
  if(['tanque','cargar'].includes(a.paso))return V(a.g.position.x+1.55,.9,a.g.position.z);if(a.paso==='aceite')return V(2.2,1,-11.4);return V(a.g.position.x,1.2,a.g.position.z)}
 return null}
ui.querySelector('#salir').onclick=()=>c.menu();
ui.querySelector('#promos').onclick=e=>{const b=e.currentTarget;b.textContent=b.textContent==='Promo de hoy'?promoTxt(promoDe(CFG.dia)):'Promo de hoy'};
// lo que se mantiene empieza al apoyar el dedo; el resto recién al soltar, para que el toque no conteste la pregunta que se abre abajo
let sostuvo=false;
act.onpointerdown=e=>{e.preventDefault();const a=accion();sostuvo=!!(a&&(a.mantener||a.sostener));if(sostuvo){cargando=true;act.setPointerCapture(e.pointerId)}};
act.onclick=()=>{if(sostuvo){sostuvo=false;return}const a=accion();if(a&&!a.mantener&&!a.sostener)a.hacer()};
act.onpointerup=act.onpointercancel=()=>cargando=false;
addEventListener('keydown',e=>{if(!api.activo||abierto||e.repeat||!['KeyE','Enter','Space'].includes(e.code))return;const a=accion();if(!a)return;if(a.mantener||a.sostener)cargando=true;else a.hacer()});
addEventListener('keyup',()=>cargando=false);

// el encargado da tareas
const encargado=c.persona(0xc08a62,0x3a2a1a,0x1b3f7a,true);encargado.position.set(-4.3,.32,-10.9);encargado.visible=false;scene.add(encargado);
const puerta=(x,texto)=>{box(1,2.1,.08,mat(0x3b4754,.4,.5),x,1.05,-11.9);cartel(1.15,.26,[texto],x,2.32,-11.83,'#14181d')};puerta(-4.3,'JEFE DE ESTACIÓN');puerta(6.8,'BAÑOS');
cartel(1.3,.28,['ACEITES'],2.2,1.55,-11.15,'#0d3b8e');
let tarea=null,hechas=0,dadas=0,proxima=0,pendientes=[];
// equipo: el encargado y el compañero caminan solos, se acercan y te hablan
const compa=c.persona(0xb98560,0x1a120c,0x0f766e,true);compa.visible=false;scene.add(compa);
const cartelito=(g,t,color)=>{const et=cartel(1.3,.3,[t],0,0,0,color);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:et.material.map}));scene.remove(et);sp.scale.set(1.1,.26,1);sp.position.set(0,1.65,0);g.add(sp);g.userData.et=sp};
// compañera y clientes que llegan caminando
const compaf=c.persona(0xc99274,0x3b1f12,0x7a2f6b,true);compaf.visible=false;scene.add(compaf);
{const h=c.mat(0x3b1f12,0,.85),pelo=c.mesh(new THREE.SphereGeometry(.09,20,14),h,0,1.22,-.13,compaf);pelo.scale.set(1,2.1,.8)}
const caminante=c.persona(0xc98e6b,0x2b1d14,0x8a6d2f,true);caminante.visible=false;scene.add(caminante);
const BASE_COMPAF=V(2.2,.32,-9.8),PUERTA=V(-9,.32,1.5);
cartelito(caminante,'Cliente','#5a4a12');cartelito(compaf,'Compañera · '+NOMBRE_COMPAF,'#7a2f6b');
cartelito(compa,'Compañero · '+NOMBRE_COMPA,'#0f766e');cartelito(encargado,'Encargado','#1b3f7a');
const BASE_JEFE=V(-4.3,.32,-10.9),BASE_COMPA=V(4,.32,-10);
let visita=null,pedidos=[],preguntas=[],prox={compa:0,jefe:0},aviso=null,servicio=null,rutas=new Map();
function avisar(t,voz=true){aviso={t,hasta:performance.now()+6000};if(voz)say(t,.8)}
const lejosDe=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function andar(n,meta,dt){let q=rutas.get(n);if(!q||lejosDe(q.meta,meta)>.8||performance.now()-q.t>1500){q={meta:meta.clone(),t:performance.now(),ruta:camino(V(n.position.x,0,n.position.z),meta,cajas())};rutas.set(n,q)}
 const p=q.ruta[0];if(!p)return true;const dx=p.x-n.position.x,dz=p.z-n.position.z,l=Math.hypot(dx,dz),v=2.6*dt;
 if(l<=v){n.position.x=p.x;n.position.z=p.z;q.ruta.shift();return !q.ruta.length}n.position.x+=dx/l*v;n.position.z+=dz/l*v;n.rotation.y=Math.atan2(dx,dz);return false}
const mirar=n=>n.rotation.y=Math.atan2(yo.x-n.position.x,yo.z-n.position.z);
let pedidosF=[],clientes=[],stock,vendido,emerg=null;
const QUIEN={compa:{n:()=>compa,nombre:NOMBRE_COMPA,caso:'Compañero',area:'Compañerismo',voz:1.2,espera:28},jefe:{n:()=>encargado,nombre:'Encargado',caso:'Encargado',area:'Tareas',voz:.8,espera:35},compaf:{n:()=>compaf,nombre:NOMBRE_COMPAF,caso:'Compañera',area:'Compañerismo',voz:1.3,espera:45},cli:{n:()=>caminante,nombre:'Cliente',caso:'Tienda',area:'Atención',voz:1,espera:30}};
function pedirVisita(tipo){const l={compa:pedidos,jefe:preguntas,compaf:pedidosF,cli:clientes}[tipo],q=l.shift();if(!q)return;const w=QUIEN[tipo];
 const pasos=tipo==='cli'?q.pasos:[{dice:q[0],opts:q[1],por:q[2]}];visita={tipo,n:w.n(),nombre:w.nombre,pasos,item:q.item};
 if(tipo==='cli'){caminante.visible=true;caminante.position.copy(PUERTA)}
 avisar(tipo==='cli'?'Llegó un cliente caminando. Atendelo.':tipo==='jefe'?'Encargado: vení, una consulta.':`${w.nombre}: che, ¿me das una mano?`)}
function atenderVisita(){const v=visita,w=QUIEN[v.tipo],p={T:{nombre:w.nombre},t:performance.now()};ruta=[];girar=false;anillo.visible=false;yaw=Math.atan2(yo.x-v.n.position.x,yo.z-v.n.position.z);pitch=-.3;cam.rotation.set(pitch,yaw,0);mirar(v.n);
 const sig=i=>{if(i>=v.pasos.length){visita=null;rutas.delete(v.n);prox[v.tipo]=w.espera;if(v.item&&stock[v.item]>0){const cuantos=v.item==='garrafa'?1:+(v.pasos[0].dice.match(/dame (\d+)/)?.[1]||1);stock[v.item]-=cuantos;vendido[v.item]=(vendido[v.item]||0)+cuantos}return say('Gracias',w.voz)}
  const q=v.pasos[i];say(q.dice,w.voz);preguntar(p,q.area||w.area,q.dice,q.opts,q.por,()=>sig(i+1),false,null,w.caso)};sig(0)}
// emergencia: interrumpe todo, hay que resolverla paso a paso
function emergencia(){const k=alguno(Object.keys(EMERGENCIAS)),e=EMERGENCIAS[k],pasos=e.pasos(),p={T:{nombre:e.nombre},t:performance.now()};emerg=null;enMano=null;quitarManga();for(const a of autos)if(['importe','tanque','cargar','colgar'].includes(a.paso))a.paso='pico';
 ruta=[];girar=false;anillo.visible=false;yo.x=-6.3;yo.z=6;yaw=0;pitch=-.42;cam.position.copy(yo);cam.rotation.set(pitch,yaw,0);c.emergencia.poner(k,-5,1.5);autoEm.visible=k!=='herido';avisar('¡EMERGENCIA! '+e.dice,false);say(e.dice,1);
 const sig=i=>{if(i>=pasos.length){c.emergencia.poner(null);autoEm.visible=false;return avisar('Encargado: bien, situación controlada.')}const q=pasos[i];preguntar(p,'Emergencia',q.dice,q.opts,q.por,()=>sig(i+1),true,null,e.nombre)};sig(0)}
const autoEm=car.clone(true);autoEm.position.set(-5,0,1.5);autoEm.rotation.y=Math.PI;autoEm.visible=false;scene.add(autoEm);
function equipo(dt){
 for(const n of[compa,encargado,compaf,caminante])n.userData.et.visible=lejosDe(n.position,yo)>3.2;
 // quién se acerca ahora
 if(!visita&&!abierto&&!fin){for(const k in prox)prox[k]-=dt;if(emerg!==null)emerg-=dt;const toca=['cli','compa','jefe','compaf'].find(k=>prox[k]<=0&&{compa:pedidos,jefe:preguntas,compaf:pedidosF,cli:clientes}[k].length);if(emerg!==null&&emerg<=0)emergencia();else if(toca)pedirVisita(toca)}
 if(visita?.tipo!=='compaf'&&lejosDe(compaf.position,BASE_COMPAF)>.6)andar(compaf,BASE_COMPAF,dt);
 if(visita?.tipo!=='cli'&&caminante.visible){andar(caminante,PUERTA,dt);if(lejosDe(caminante.position,PUERTA)<.8)caminante.visible=false}
 if(visita){const d=V(yo.x,0,yo.z);if(lejosDe(visita.n.position,d)>1.5)andar(visita.n,d,dt);else mirar(visita.n)}
 if(visita?.tipo!=='jefe'){if(lejosDe(encargado.position,BASE_JEFE)>.6)andar(encargado,BASE_JEFE,dt);else encargado.rotation.y=0}
 if(visita?.tipo==='compa')return;
 // el compañero atiende sus autos solo
 if(!servicio){const a=autos.find(a=>a.compa&&a.llego&&a.paso!=='chau');if(a)servicio={a,i:0,t:0};else if(lejosDe(compa.position,BASE_COMPA)>.6)andar(compa,BASE_COMPA,dt);return}
 const a=servicio.a,paradas=[[ventana,4],[surtidor,3],[tanque,6],[ventana,4]],[donde,espera_]=paradas[servicio.i];
 if(andar(compa,donde(a),dt)){compa.rotation.y=Math.atan2(a.g.position.x-compa.position.x,a.g.position.z-compa.position.z);servicio.t+=dt;if(servicio.t>espera_){servicio.t=0;servicio.i++}}
 if(servicio.i>=paradas.length){a.paso='chau';a.et.visible=false;const p=a.g.position;a.ruta=[V(-9,0,p.z),V(-26,0,p.z)];servicio=null}}
const quien=()=>({T:{nombre:'Encargado'},t:performance.now()});
const TAREAS=()=>[
 {dice:`No se olviden del speech: saludo, ${P(0)}, promo del día antes de cargar, controles, puntos y forma de pago.`,punto:V(-4.3,0,-10.3),boton:'Confirmar al encargado',pregunta:['¿Cuál es el orden del speech?',[`Saludo, ${P(0)}, promo antes de cargar, controles, puntos y cómo abona`,'Cobro, saludo y promo al final','Puntos y nada más'],'Ese es el orden de atención']},
 {dice:'Mantené los surtidores limpios. Limpiá el de la isla 1.',punto:V(-1.7,0,-1.1),boton:'Mantener para limpiar',sostener:true},
 {dice:'Que alguien vaya a limpiar el baño.',punto:V(6.8,0,-10.9),boton:'Mantener para limpiar',sostener:true},
 {dice:'Ordenen la fila que se está armando lío.',punto:V(8,0,1.8),boton:'Ordenar la fila',pregunta:['Dos conductores discuten quién va primero.',['Hago respetar el orden de llegada, con calma','Paso al que grita más','Los dejo que se arreglen'],'Se respeta la fila']},
 {dice:'Reponé los aceites de la góndola.',punto:V(2.2,0,-10.7),boton:'Reponer aceites',pregunta:['Llegaron las cajas.',['Pongo adelante los más viejos y controlo el stock','Tiro las cajas en el piso de la playa','Guardo todo sin contar'],'Rotar y controlar stock']},
 {dice:'Llegó el camión. Andá a descargarlo, paso a paso.',punto:V(10,0,-5.6),boton:'Recibir camión',camion:true}];
function nuevaTarea(){if(!pendientes.length)return;tarea={...pendientes.shift(),avance:0,t:performance.now()};dadas++;say(tarea.dice,.8);
 if(tarea.camion){c.camion.visible=true;c.camion.position.set(10,0,-9.6);c.equipo.position.set(10,0,-9.6)}
 const t=tarea;t.accion=t.sostener?{texto:t.boton,sostener:t}:{texto:t.boton,hacer:()=>{if(t.camion)return descargar();const q=[t.pregunta,...(t.mas||[])],p=quien();const sig=i=>i<q.length?preguntar(p,t.camion?'Seguridad':'Tareas',q[i][0],q[i][1],q[i][2],()=>sig(i+1),true):hecha();sig(0)}}}
// descarga en vivo: cada elemento aparece recién cuando hacés el paso
function descargar(){const pasos=c.descargaViva().filter(p=>p.t==='op'),p=quien();ruta=[];girar=false;anillo.visible=false;yo.x=10;yo.z=-3.6;yaw=0;pitch=-.3;
 const sig=i=>{if(i>=pasos.length)return hecha();const q=pasos[i];preguntar(p,q.area,q.dice,q.opts,q.por,()=>sig(i+1),false,()=>{if(q.efecto==='retirar'){Object.values(c.extra).forEach(g=>g.visible=false);c.camion.visible=false}else if(c.extra[q.efecto])c.extra[q.efecto].visible=true},'Descarga de camión')};sig(0)}
function hecha(anotar){if(!tarea)return;if(anotar)log.push({modulo:'Atención en playa',caso:'Encargado',paso:tarea.dice,respuesta:'hecho',es_correcta:1,segundos:((performance.now()-tarea.t)/1000).toFixed(1),fecha_hora:ahora(),area:'Limpieza',bien:'hecho'});
 if(tarea.camion){c.camion.visible=false;Object.values(c.extra).forEach(g=>g.visible=false)}tarea=null;hechas++;proxima=14;say('Listo, gracias',.8)}
function crearAuto(){const TIPOS=tipos(),tipo=azar(Object.keys(TIPOS)),g=car.clone(true);g.visible=true;
 const pint=c.pintura.clone();pint.color.set(azar([0x8b9299,0x7d1f24,0x1e3f66,0xd8d9d4,0x2d2f33,0x2f5d46,0xb8860b]));g.traverse(o=>{if(o.material===c.pintura)o.material=pint});
 const prod=Math.floor(Math.random()*4),importe=Math.random()<.5?azar([10000,15000,20000,25000,25000,30000]):0;
 const pago=azar(['efectivo','efectivo','tarjeta','qr','cuenta','vale','flota']),comp=pago==='cuenta'?'remito':['vale','flota'].includes(pago)?'':Math.random()<.35?'factura A':'ticket',empresa={nombre:azar(['Transportes Sur','Fletes Norte','Obras Delta','Campo Verde','Metalúrgica Uno']),cuit:'30'+String(Math.floor(Math.random()*1e9)).padStart(9,'0')};
 const a={sat:tipo==='enojado'?40:tipo==='apurado'?60:70,desc:0,g,tipo,pago,comp,empresa,T:TIPOS[tipo],prod,importe,litros:importe?importe/PROD[prod][2]:20+Math.floor(Math.random()*25),cargado:0,paso:'saludo',spot:null,ruta:[],aceite:['habitual','indeciso'].includes(tipo)&&Math.random()<.5,llego:false};
 const et=cartel(1.5,.34,[a.T.nombre],0,2.25,0,tipo==='enojado'?'#8f2a22':tipo==='apurado'?'#a5600c':'#0d3b6e');const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:et.material.map}));scene.remove(et);sp.scale.set(1.5,.34,1);a.et=sp;g.add(sp);sp.position.set(0,2.2,0);
 g.position.set(32,0,0);cont.add(g);return a}
function empezar(){c.apagar();ruta=[];girar=false;anillo.visible=false;api.activo=true;encargado.visible=true;tarea=null;hechas=dadas=0;proxima=12;pendientes=TAREAS().map(t=>[Math.random(),t]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).slice(0,5);fin=false;ui.hidden=false;$('low').hidden=true;abierto=false;enMano=null;log=[];atendidos=0;total=6;cola=0;espera=0;yo=V(1.5,1.65,3.6);yaw=.55;pitch=-.12;
 autos.forEach(a=>cont.remove(a.g));autos=[];for(let i=0;i<total+2;i++){const a=crearAuto();a.g.position.set(9+i*5,0,0);if(i===1||i===4){a.compa=true;a.desc=0}autos.push(a)}
 compa.visible=true;compa.position.copy(BASE_COMPA);encargado.position.copy(BASE_JEFE);visita=null;servicio=null;rutas.clear();pedidos=pedidosCompa().slice(0,4);preguntas=preguntasJefe().slice(0,3);prox={compa:30,jefe:55,compaf:45,cli:18};pedidosF=pedidosCompaf().slice(0,3);stock={ficha:50,hielo:20,carbon:12,lena:10,aceite:12,garrafa:Math.floor(Math.random()*4)};vendido={};clientes=clientesVivo(stock);emerg=50+Math.random()*60;compaf.visible=true;compaf.position.copy(BASE_COMPAF);caminante.visible=false;autoEm.visible=false;
 avisar(`Encargado: ${turno().saludo}. ${promoDe(CFG.dia)?'Promo de este turno: '+promoTxt(promoDe(CFG.dia))+'. Contala antes de cargar.':'En este turno no hay promo.'} ${NOMBRE_COMPA} y ${NOMBRE_COMPAF} te acompañan. Recibís 50 fichas y ${stock.garrafa} garrafas.`);api.estado=()=>({visita,compa,encargado,prox,marcaT,ir,tocar,ruta,autos,yo,enMano,abierto,accion:accion()?.texto,atendidos,tarea,destino,actual});}
function salir(){$('snd').style.top='';$('gfx').style.top='';if(!api.activo)return;ruta=[];anillo.visible=false;api.activo=false;ui.hidden=true;encargado.visible=compa.visible=compaf.visible=caminante.visible=autoEm.visible=false;c.emergencia.poner(null);visita=null;servicio=null;aviso=null;c.camion.visible=false;tarea=null;marca.visible=marcaT.visible=false;cargando=false;quitarManga();autos.forEach(a=>cont.remove(a.g));autos=[];api.estado=null}
function quitarManga(){if(manga){scene.remove(manga);manga.geometry.dispose();manga=null}}
const surtidor=a=>{const s=SPOTS[a.spot],I=ISLAS[s.isla];return V(I.x-.5,0,I.z+s.lado*.85)};
const ventana=a=>V(a.g.position.x,0,a.g.position.z+(SPOTS[a.spot].lado>0?1.75:-1.75));
const tanque=a=>V(a.g.position.x+1.55,0,a.g.position.z-SPOTS[a.spot].lado*1.3);
const posnet=a=>{const s=SPOTS[a.spot],I=ISLAS[s.isla];return V(I.x+1.6,0,I.z+s.lado*.95)};
function visor(a,pesos,l){const s=SPOTS[a.spot],v=visores.find(q=>q.n===s.isla&&q.lado===s.lado).v,k=v.material.map.image.getContext('2d');k.fillStyle='#0b1a14';k.fillRect(0,0,512,348);k.fillStyle='#6dffb0';k.font='700 96px system-ui';k.textAlign='center';k.fillText(plata(Math.round(pesos)),256,140);k.fillText(l.toFixed(2).replace('.',',')+' L',256,280);v.material.map.needsUpdate=true}
function destino(a){return{saludo:ventana,pico:surtidor,importe:surtidor,tanque,cargar:tanque,colgar:surtidor,ofrecer:ventana,cobrar:a.pago==='efectivo'?ventana:posnet,aceite:()=>V(2.2,0,-10.7),capot:a=>V(a.g.position.x-2.9,0,a.g.position.z),despedir:ventana}[a.paso]?.(a)}
const cercaDe=p=>p&&Math.hypot(p.x-yo.x,p.z-yo.z)<1.25;
const ORDEN=['saludo','pico','importe','tanque','cargar','colgar','ofrecer','cobrar','despedir'];
const NOMBRE={saludo:'andá a la ventanilla y saludá',pico:'andá al surtidor y agarrá el pico',importe:'marcá la carga en el surtidor',tanque:'llevá el pico al tanque (atrás del auto)',cargar:'mantené apretado para cargar',colgar:'colgá el pico en el surtidor',ofrecer:'volvé a la ventanilla',cobrar:'cobrá',aceite:'buscá el aceite en la góndola',capot:'poné el aceite adelante, en el motor',despedir:'despedí al cliente'};
function actual(){const act_=autos.filter(a=>a.llego&&a.paso!=='chau'&&!a.compa);return act_.find(a=>a===enMano)||act_.filter(a=>cercaDe(destino(a)))[0]||act_.sort((a,b)=>a.orden-b.orden)[0]}
const cercaTarea=()=>!!tarea&&(tarea.camion?Math.hypot(10-yo.x,-8.5-yo.z)<4.5:cercaDe(tarea.punto));
function accion(){if(abierto||fin)return null;
 if(cercaTarea())return tarea.accion;
 if(visita&&lejosDe(visita.n.position,yo)<2.2)return{texto:visita.tipo==='cli'?'Atender al cliente':visita.tipo==='jefe'?'Contestar al encargado':'Ayudar a '+visita.nombre,hacer:atenderVisita};const a=autos.filter(a=>a.llego&&a.paso!=='chau'&&!a.compa&&cercaDe(destino(a))).sort((a,b)=>(b===enMano)-(a===enMano))[0];if(!a)return null;
 if(enMano&&a!==enMano&&['pico','importe'].includes(a.paso))return{texto:'Ya tenés un pico en la mano',hacer(){}};
 return{saludo:{texto:'Saludar',hacer:()=>saludo(a)},pico:{texto:'Agarrar pico',hacer:()=>pico(a)},importe:{texto:'Marcar la carga',hacer:()=>marcar(a)},tanque:{texto:'Poner el pico en el tanque',hacer:()=>{a.paso='cargar'}},
  cargar:{texto:'Mantener para cargar',mantener:a},colgar:{texto:'Colgar el pico',hacer:()=>{enMano=null;quitarManga();a.paso='ofrecer'}},ofrecer:{texto:'Ofrecer servicios',hacer:()=>ofrecer(a)},cobrar:{texto:'Cobrar',hacer:()=>cobrar(a)},aceite:{texto:'Elegir aceite',hacer:()=>preguntar(a,'Promociones','¿Qué aceite llevás?',['El que indica el manual del auto o pide el cliente','El más caro, sin preguntar','Cualquiera que esté a mano'],'Se usa el aceite que corresponde al motor',()=>a.paso='capot',true)},capot:{texto:'Poner el aceite',hacer:()=>preguntar(a,'Seguridad','Antes de abrir y cargar aceite…',['Motor apagado, mido la varilla y cargo de a poco','Con el motor en marcha','Vuelco todo el litro sin medir'],'Motor apagado y controlar el nivel',()=>a.paso='cobrar',true)},despedir:{texto:'Despedir',hacer:()=>despedir(a)}}[a.paso]}
// diálogos: las opciones[0] es la correcta
function preguntar(a,area,dice,opts,por,luego,reintenta,antes,caso){abierto=true;cargando=false;joy={x:0,y:0};const d=panel(`<small>${caso||a.T.nombre}</small><br><b>${dice}</b>`);
 opts.map(o=>[Math.random(),o]).sort((x,y)=>x[0]-y[0]).forEach(([,o])=>{const b=document.createElement('button');b.className='op';b.textContent=o;b.dataset.ok=o===opts[0]?1:0;b.onclick=()=>{d.querySelectorAll('button').forEach(q=>q.disabled=true);const ok=o===opts[0];b.classList.add(ok?'bien':'mal');antes?.(ok);resultado(a,area,dice,o,ok,por,reintenta&&!ok?()=>preguntar(a,area,dice,opts,por,luego,reintenta,antes,caso):luego,opts[0],caso)};d.append(b)})}
function resultado(a,area,preg,resp,ok,por,luego,bien,caso){caso=caso||a.T.nombre;const modulo=caso==='Descarga de camión'?'Descarga del camión':['Cobro','Facturación'].includes(area)?'Cobro':c.moduloDe(caso);
 log.push({modulo,caso,paso:preg,respuesta:resp,es_correcta:ok?1:0,segundos:((performance.now()-a.t)/1000).toFixed(1),fecha_hora:ahora(),area,bien:bien??'',por,pago:a.pago||'',comprobante:a.comp||''});a.t=performance.now();if(a.g)a.sat=Math.max(0,Math.min(100,a.sat+(ok?4:-15)));
 const d=$('low');d.insertAdjacentHTML('beforeend',`<p class="${ok?'si':'no'}">${ok?'✔ Bien':'✘ Ojo'}: ${por}.</p>`);const n=document.createElement('button');n.className='main';n.textContent='Seguir';d.append(n);n.scrollIntoView({block:'end'});
 n.onclick=()=>{d.hidden=true;abierto=false;luego();if(!fin){if(!ok&&caso!=='Encargado')avisar('Encargado: ojo con eso. '+por+'.');}}}
// factura A y forma de pago conviene saberlas antes de cargar (cada playero elige el momento)
const PAGO={efectivo:'en efectivo',tarjeta:'con tarjeta',qr:'con la app o QR',cuenta:'a cuenta corriente',vale:'con vale electrónico',flota:'con tarjeta de flota'};
function antesDeCargar(a,sigue){preguntar(a,'Facturación','Antes de cargar, ¿qué conviene confirmar?',['¿Factura A o consumidor final? ¿Y cómo va a abonar?','Nada: si era factura A, que avise cuando ya se facturó','Le hago factura A a todos, sin preguntar'],'La factura A hay que cargarla, y la forma de pago puede cambiar los cobros de IVA',()=>{const t=a.comp==='factura A'?'Factura A, y pago '+PAGO[a.pago]:a.comp==='remito'?'Va a la cuenta corriente':(a.comp?'Consumidor final, ':'')+'pago '+PAGO[a.pago];say(t,a.T.voz);sigue()})}
// promo del día: se ofrece ANTES de cargar, con la cuenta hecha
function promo(a,sigue){const p=promoDe(CFG.dia);if(!p||['cuenta','vale','flota'].includes(a.pago))return sigue();
 const acepta=a.tipo==='habitual'||a.tipo==='indeciso'||(a.tipo!=='nada'&&Math.random()<.5),bruto=a.importe||a.litros*PROD[a.prod][2],llega=aplica(p,a.prod)&&bruto>=p.min,sube=aplica(p,a.prod)&&a.importe&&a.importe<p.min&&p.min-a.importe<=10000;
 let bien,por,dice=a.importe?`Antes de cargar: pidió ${plata(a.importe)} de ${P(a.prod)}. ¿Qué le decís?`:`Antes de cargar: pidió tanque lleno de ${P(a.prod)}. ¿Qué le decís?`;
 if(sube)bien=`Cargando ${plata(p.min)} y pagando con la ${CFG.app} tiene ${p.pct}%: le queda en ${plata(p.min*(100-p.pct)/100)}. ¿Le conviene?`,por='Hacerle la cuenta antes de cargar';
 else if(llega)bien=`Hoy tiene ${p.pct}% de descuento si paga con la ${CFG.app}. Lo guío al terminar.`,por='Avisarle antes, así elige cómo pagar';
 else bien=`Le cuento en una frase la promo de hoy: ${promoTxt(p)}.`,por='Todos se enteran, aunque hoy no les toque';
 preguntar(a,'Promociones',dice,[bien,'Cargo y si pregunta después le cuento',`Le digo que hay ${p.pct+15}% pagando como quiera`],por,()=>{if((sube||llega)&&acepta){if(sube){a.importe=p.min;a.litros=a.importe/PROD[a.prod][2]}a.desc=p.pct;a.pago='qr';say('Dale, hacé así',a.T.voz)}else if(sube||llega)say('No, dejalo así',a.T.voz);sigue()})}
const pedido=a=>(a.importe?`Poneme ${plata(a.importe)} de `:'Llenalo con ')+P(a.prod)+'.';
function saludo(a){say(a.T.hola,a.T.voz);const sigue=()=>{say(pedido(a),a.T.voz);preguntar(a,'Seguridad',`«${pedido(a)}»`,['Perfecto. ¿Me apaga el motor, por favor?','Dale (cargo con el motor en marcha)','¿Seguro que no quiere otra cosa?'],'Confirmar y pedir motor apagado',()=>promo(a,()=>antesDeCargar(a,()=>a.paso='pico')))};
 preguntar(a,'Atención',`«${a.T.hola}»`,[`¡Hola, ${turno().saludo}! ¿Cómo le va? ¿Llenamos con ${P(0)}?`,'¿Qué quiere?','(Espero sin saludar)'],'Saludar y ofrecer primero la '+P(0),a.T.extra?()=>preguntar(a,'Atención',a.T.extra[0],a.T.extra[1],'Adaptar el trato al cliente',sigue):sigue)}
function pico(a){const nombres=[0,1,2,3].map(P);preguntar(a,'Atención','¿Qué pico agarrás?',[nombres[a.prod],...nombres.filter((_,i)=>i!==a.prod)],'El cliente pidió '+nombres[a.prod],()=>{enMano=a;a.paso='importe'},true)}
function marcar(a){if(!a.importe)return preguntar(a,'Atención','Pidió tanque lleno. ¿Qué marcás en el surtidor?',['Lleno','Un importe de $ 10.000','Diez litros'],'Lleno es hasta que corta el pico',()=>a.paso='tanque',true);
 abierto=true;const d=panel(`<b>Marcá el importe en el surtidor</b><div class="cuenta">El cliente pidió <b>${plata(a.importe)}</b></div><div id="ans">Importe: …</div><div class="pad"></div>`);d.dataset.ok=a.importe;
 teclado(d,'Importe:',plata,n=>resultado(a,'Atención','Marcar importe',String(n),n===a.importe,'Se marca justo lo pedido: '+plata(a.importe),()=>n===a.importe?a.paso='tanque':marcar(a),String(a.importe)))}
const resp_={nada:'«No, ya te dije, nada más.»',apurado:'«No, gracias, estoy apurado.»',indeciso:'«Mmm… bueno, ¿el parabrisas? No, dejá.»',enojado:'«No, cobrame.»',habitual:'«Hoy no, gracias.»'};
function puntos(a){preguntar(a,'Promociones','Antes de cobrar…',[`¿Suma puntos en el ${CFG.puntos}?`,'Insisto con el aceite','Me quedo esperando'],'Preguntar por puntos y después cómo abona',()=>a.paso='cobrar')}
function ofrecer(a){preguntar(a,'Promociones','Terminó la carga. ¿Qué le decís?',['¿Controlamos agua, aceite o vidrios?','Listo, váyase','Le reviso el aceite sin preguntar'],'Ofrecer antes de cobrar',()=>{if(a.aceite){say('Sí, fijate el aceite y si falta ponele un litro',a.T.voz);a.paso='aceite'}else{say(resp_[a.tipo],a.T.voz);puntos(a)}})}

const total_=a=>Math.round((a.importe||a.litros*PROD[a.prod][2])*(100-a.desc)/100/50)*50;
function cobrar(a){const t=total_(a),listo=()=>facturar(a),cadena=(...q)=>{const sig=i=>i<q.length?preguntar(a,'Cobro',q[i][0],q[i][1],q[i][2],()=>sig(i+1)):listo();sig(0)};
 if(a.pago!=='efectivo')say(`Son ${t} pesos`,1);
 if(a.pago==='qr')return cadena([`Paga con QR o con la ${CFG.app}. Total ${plata(t)}${a.desc?' con el '+a.desc+'% ya descontado':''}.`,['Genero el cobro por el importe justo y espero la aprobación en mi sistema','Le creo con ver la pantalla de su celular','Lo dejo ir y reviso después'],'Se confirma en el sistema, no en el celular del cliente']);
 if(a.pago==='cuenta')return cadena([`«Anotalo en la cuenta corriente de la empresa.» Total ${plata(t)}.`,['Verifico que la empresa y la patente estén autorizadas','Lo anoto sin mirar','Le digo que no existe eso'],'Solo patentes autorizadas'],['Está autorizado.',['Hago el remito y el chofer lo firma','No hace falta firma','Lo apunto en un papelito'],'Remito firmado']);
 if(a.pago==='vale')return cadena([`Paga con vale electrónico de combustible. Total ${plata(t)}.`,['Acerco el posnet al sticker del auto para validar','Le pido efectivo','Anoto la patente y listo'],'El vale se valida con el sticker'],['El posnet pide datos.',['Cargo litros, producto y km; el chofer pone sus claves','Invento los kilómetros','Pongo yo las claves del chofer'],'Las claves las pone el chofer'],['Aprobado. Salen dos cupones.',['El chofer firma uno y queda en la estación; el otro es suyo','Tiro los dos','Me llevo los dos'],'Cupón firmado en el punto de carga']);
 if(a.pago==='flota')return cadena([`Paga con tarjeta de flota. Total ${plata(t)}.`,['Verifico que la patente de la tarjeta sea la del vehículo','Paso la tarjeta sin mirar','Acepto cualquier patente'],'Si la patente no coincide, no se carga'],['Paso la tarjeta. ¿Y ahora?',['El chofer pone su PIN y le pregunto los kilómetros','Le pido el PIN en voz alta','Pongo cero kilómetros'],'PIN personal y odómetro real'],['Sale el remito.',['El chofer lo verifica, firma y se lleva el original','Lo guardo sin firma','No lo imprimo'],'Remito firmado']);
 if(a.pago==='tarjeta')return preguntar(a,'Cobro',`Paga con tarjeta. Total ${plata(t)}. En el frente de isla, ¿qué hacés?`,['Confirmo el importe en la computadora y preparo el posnet','Paso la tarjeta sin decir el monto','Le pido la clave en voz alta'],'El cliente sabe cuánto paga',()=>preguntar(a,'Cobro','Antes de pasar la tarjeta…',['¿Va a querer ticket?','La paso sin decir nada','Me la guardo un rato'],'Con tarjeta, el ticket se ofrece antes',()=>preguntar(a,'Cobro','El posnet pide la clave.',['Le acerco el posnet y no miro','Le pido que me la diga','La marco yo'],'La clave es solo del cliente',()=>preguntar(a,'Cobro','Pago aprobado.',['Devuelvo la tarjeta con su comprobante','Guardo todo sin decir nada','Me quedo la tarjeta'],'Devolver siempre la tarjeta',()=>facturar(a)))));
 const paga=Math.ceil((t+1)/10000)*10000,v=paga-t;abierto=true;const d=panel(`<b>Paga en efectivo</b><div class="cuenta">Total <b>${plata(t)}</b><br>Te da <b>${plata(paga)}</b></div><div id="ans">¿Vuelto? …</div><div class="pad"></div>`);d.dataset.ok=v;say(`Son ${t} pesos. Te paga con ${paga}.`);
 teclado(d,'¿Vuelto?',plata,n=>resultado(a,'Cobro','Vuelto',String(n),n===v,`Vuelto ${plata(v)}: ${billetes(v)}. Contarlo delante del cliente y ofrecer el ticket`,()=>facturar(a),String(v)))}
// facturación: pantalla simulada del sistema de la playa
function facturar(a){if(!a.comp){a.paso='despedir';return}
 const NP=[0,1,2,3].map(P),litros=(a.importe?a.importe/PROD[a.prod][2]:a.litros).toFixed(2).replace('.',','),cuit=a.empresa.cuit.replace(/^(\d\d)(\d{8})(\d)$/,'$1-$2-$3');
 const pide={ticket:'«Consumidor final, nomás.»','factura A':`«Haceme factura A. ${a.empresa.nombre}, CUIT ${cuit}.»`,remito:'«Va a la cuenta corriente de la empresa.»'}[a.comp];
 abierto=true;cargando=false;joy={x:0,y:0};a.t=performance.now();say(pide,a.T.voz);
 const boton=(g,val,txt)=>`<button data-g="${g}" data-v="${val}">${txt}</button>`;
 const d=panel(`<small>Sistema de facturación (simulado)</small><br><b>${pide}</b><div class="cuenta">Despacho: ${litros} L · ${plata(total_(a))}</div>
 <small>Producto</small><div class="ops">${NP.map((n,i)=>boton('prod',i,n)).join('')}</div>
 <small>Comprobante</small><div class="ops">${boton('comp','ticket','Ticket consumidor final')}${boton('comp','factura A','Factura A')}${boton('comp','remito','Remito (cuenta corriente)')}</div>
 <div id="fa" hidden><input id="rs" placeholder="Nombre o razón social" autocomplete="off"><input id="cu" placeholder="CUIT (11 números)" inputmode="numeric" autocomplete="off"></div><button class="main" id="emitir">Emitir</button>`);
 d.classList.add('alto');d.dataset.fact=JSON.stringify({prod:a.prod,comp:a.comp,rs:a.empresa.nombre,cu:a.empresa.cuit});const el={};
 d.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{el[b.dataset.g]=b.dataset.v;d.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach(q=>q.classList.toggle('sel',q===b));if(b.dataset.g==='comp')$('fa').hidden=b.dataset.v!=='factura A'});
 $('emitir').onclick=()=>{if(el.prod===undefined||!el.comp){$('emitir').textContent='Falta elegir producto y comprobante';return}
  const limpio=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,''),mal=[];
  if(+el.prod!==a.prod)mal.push('el producto era '+NP[a.prod]);if(el.comp!==a.comp)mal.push('correspondía '+a.comp);
  else if(a.comp==='factura A'){if(limpio($('rs').value)!==limpio(a.empresa.nombre))mal.push('nombre mal cargado');if($('cu').value.replace(/\D/g,'')!==a.empresa.cuit)mal.push('CUIT mal cargado')}
  d.querySelectorAll('button,input').forEach(q=>q.disabled=true);d.classList.remove('alto');
  resultado(a,'Facturación','Emitir comprobante',`${NP[el.prod]} / ${el.comp}`,!mal.length,mal.length?'Revisá: '+mal.join(', '):'Comprobante correcto',()=>a.paso='despedir',`${NP[a.prod]} / ${a.comp}`);d.scrollTop=d.scrollHeight}}
function despedir(a){preguntar(a,'Promociones','Antes de que se vaya…',['¡Gracias, que tenga buen viaje!','Corra el auto','(Me voy sin saludar)'],'Siempre despedir',()=>{a.paso='chau';atendidos++;avisar(a.sat>=80?'Encargado: muy bien, ese cliente se fue contento.':a.sat>=50?'Encargado: bien, pero podés mejorar el trato.':'Encargado: ese se fue molesto. Repasá el speech.',false);a.et.visible=false;const p=a.g.position;a.ruta=[V(-9,0,p.z),V(-26,0,p.z)];if(atendidos===total)setTimeout(terminar,1500)})}
// antes del resumen: el recuento con lo que vendiste en este turno
function terminar(){if(!api.activo)return;fin=true;abierto=true;marca.visible=marcaT.visible=false;c.emergencia.poner(null);
 const l=[['ficha','fichas de aire'],['garrafa','garrafas llenas'],['hielo','bolsas de hielo']];
 const cuenta=i=>{if(i>=l.length)return resumir();const[k,nom]=l[i],v=vendido[k]||0,d=panel(`<small>Cierre de stock</small><br><b>¿Cuántas ${nom} tienen que quedar?</b><div class="cuenta">Arrancaste con ${stock[k]+v} y vendiste ${v}</div><div id="ans">Respuesta: …</div><div class="pad"></div>`);d.dataset.ok=stock[k];const p={T:{nombre:'Cierre de stock'},t:performance.now()};
  teclado(d,'Respuesta:',String,x=>resultado(p,'Stock','Recuento de '+nom,String(x),x===stock[k],`Quedan ${stock[k]}: inicial menos ventas`,()=>cuenta(i+1),String(stock[k]),'Cierre de stock'))};cuenta(0)}
function resumir(){const seg=Math.round((performance.now()-t0)/1000),mios=autos.filter(a=>!a.compa),prom=Math.round(mios.reduce((s,a)=>s+a.sat,0)/mios.length);
 const partida=registrar(log,[...new Set(log.map(r=>r.caso))].filter(n=>n==='Descarga de camión').concat('Turno en vivo'));
 c.resumen(partida,`<div class="fila"><span>Autos atendidos</span><span>${atendidos}</span></div><div class="fila"><span>Satisfacción promedio</span><span>${prom}%</span></div><div class="fila"><span>Tareas del encargado</span><span>${hechas} de ${dadas}</span></div><div class="fila"><span>Tiempo</span><span>${Math.floor(seg/60)} min ${seg%60} s</span></div>`)}
// choques: siempre se empuja hacia afuera, nunca queda trabado
function cajas(){return [...ISLAS.map(I=>[I.x,I.z,2.45,.85]),...autos.filter(a=>Math.abs(a.g.position.x)<30).map(a=>[a.g.position.x,a.g.position.z,2.35,1.0]),[1.5,-13.2,6.3,1.5],[2.2,-11.4,.85,.45],...(c.camion.visible?[[10,-9.6,2.9,1.1]]:[])]}
function choques(){
 for(const[x,z,w,h]of cajas()){const dx=yo.x-x,dz=yo.z-z,px=w-Math.abs(dx),pz=h-Math.abs(dz);if(px>0&&pz>0){if(px<pz)yo.x+=Math.sign(dx||1)*px;else yo.z+=Math.sign(dz||1)*pz}}
 yo.x=Math.max(-10,Math.min(13.5,yo.x));yo.z=Math.max(-11.6,Math.min(6,yo.z))}
function tick(dt,keys){if(!t0||!autos.some(a=>a.spot!==null))t0=t0&&autos.some(a=>a.spot!==null)?t0:performance.now();
 // entrada de autos: el primero de la fila va al lugar libre
 espera-=dt;const libre=SPOTS.findIndex((s,i)=>!autos.some(a=>a.spot===i&&a.paso!=='chau')),sig=autos.find(a=>a.spot===null);
 const ocupados=autos.filter(a=>a.spot!==null&&a.paso!=='chau').length;
 if(sig&&libre>=0&&espera<=0&&ocupados<3){const s=SPOTS[libre];sig.spot=libre;sig.orden=++cola;sig.ruta=[V(7.5,0,0),V(5.6,0,s.z),V(.6,0,s.z)];espera=9}
 let k=0;for(const a of autos){const p=a.g.position;a.et.visible=a.paso!=='chau'&&Math.hypot(p.x-yo.x,p.z-yo.z)>3.6;if(a.spot===null){const x=9+k++*5;p.x+=(x-p.x)*Math.min(1,dt)}
  else if(a.ruta.length){const q=a.ruta[0],d=q.clone().sub(p),l=d.length(),v=6*dt;if(l<=v){p.copy(q);a.ruta.shift();if(!a.ruta.length){if(a.paso==='chau')a.g.visible=false;else{a.llego=true;a.t=performance.now();a.g.rotation.y=Math.PI;if(!a.compa)say(a.T.nombre)}}}
   else{p.addScaledVector(d,v/l);a.g.rotation.y=Math.atan2(-d.z,d.x)}}}
 // caminar
 if(!abierto){const t=n=>keys[n]?1:0,av=t('KeyW')+t('ArrowUp')-t('KeyS')-t('ArrowDown'),la=t('KeyD')-t('KeyA');yaw+=(t('ArrowLeft')-t('ArrowRight'))*1.8*dt;
  if(av||la){ruta=[];anillo.visible=false;const v=3*dt;yo.x+=(-Math.sin(yaw)*av+Math.cos(yaw)*la)*v;yo.z+=(-Math.cos(yaw)*av-Math.sin(yaw)*la)*v}
  else if(ruta.length){const q=ruta[0],dx=q.x-yo.x,dz=q.z-yo.z,l=Math.hypot(dx,dz),v=4*dt;
   if(l<=v){yo.x=q.x;yo.z=q.z;ruta.shift();if(!ruta.length){anillo.visible=false;if(foco){const fx=foco.x-yo.x,fz=foco.z-yo.z;yawFin=Math.atan2(-fx,-fz);pitchFin=Math.atan2(foco.y-yo.y,Math.hypot(fx,fz))-.12}else girar=false}}
   else{yo.x+=dx/l*v;yo.z+=dz/l*v;yawFin=Math.atan2(-dx,-dz);pitchFin=-.16}}
  if(girar){const m=Math.min(1,dt*7);yaw+=Math.atan2(Math.sin(yawFin-yaw),Math.cos(yawFin-yaw))*m;pitch+=(pitchFin-pitch)*m;if(!ruta.length&&Math.abs(Math.atan2(Math.sin(yawFin-yaw),Math.cos(yawFin-yaw)))<.02)girar=false}}
 if(!tarea&&!fin){proxima-=dt;if(proxima<=0&&!abierto)nuevaTarea()}
 equipo(dt);
 choques();cam.position.copy(yo);cam.rotation.set(pitch,yaw,0);
 const ac=accion(),obj=actual();
 act.hidden=!ac;if(ac&&act.textContent!==ac.texto)act.textContent=ac.texto;
 if(cargando&&ac?.sostener){ac.sostener.avance+=dt;act.textContent='Limpiando… '+Math.min(100,Math.round(ac.sostener.avance*33))+' %';if(ac.sostener.avance>=3){cargando=false;hecha(true)}}
 if(cargando&&ac?.mantener){const a=ac.mantener;a.cargado=Math.min(a.litros,a.cargado+dt*a.litros/4);visor(a,a.cargado*PROD[a.prod][2],a.cargado);act.textContent='Cargando… '+a.cargado.toFixed(1)+' L';if(a.cargado>=a.litros){cargando=false;a.paso='colgar';say('Cortó el pico',1)}}
 // manguera en la mano o en el tanque
 quitarManga();if(enMano){const a=enMano,s=SPOTS[a.spot],I=ISLAS[s.isla],de=V(I.x-.81+a.prod*.21,.9,I.z+s.lado*.35);
  const hasta=a.paso==='cargar'||a.paso==='colgar'?V(a.g.position.x+1.55,.95,a.g.position.z-s.lado*.9):V(yo.x-Math.sin(yaw)*.55+Math.cos(yaw)*.22,1.15,yo.z-Math.cos(yaw)*.55-Math.sin(yaw)*.22);
  const med=de.clone().lerp(hasta,.5);med.y=.15;manga=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([de,med,hasta]),24,.028,8),mat(PROD[a.prod][1],.3,.5));scene.add(manga)}
 const meta=(obj&&destino(obj))||tarea?.punto;marca.visible=!!meta&&!abierto;if(meta){marca.position.set(meta.x,2+Math.sin(performance.now()/220)*.08,meta.z)}
 marcaT.visible=!!tarea&&!abierto&&!cercaTarea();if(marcaT.visible)marcaT.position.set(tarea.camion?10:tarea.punto.x,(tarea.camion?3.4:2.4)+Math.sin(performance.now()/220)*.1,tarea.camion?-9.6:tarea.punto.z);
 let txt=fin?'Fin del turno':obj?`<small>${atendidos}/${total} · ${obj.T.nombre} · Isla ${SPOTS[obj.spot].isla+1}</small><br>${NOMBRE[obj.paso]||''}<div class="pasos">${ORDEN.map((p,i)=>`<i class="${i<ORDEN.indexOf(obj.paso==='aceite'||obj.paso==='capot'?'ofrecer':obj.paso)?'hecho':p===obj.paso?'aca':''}"></i>`).join('')}</div>${c.satHTML(obj.sat)}`:`<small>${atendidos}/${total} atendidos</small><br>Esperá: llega un auto. Tocá el piso para caminar`;
 if(aviso&&performance.now()<aviso.hasta&&!fin)txt+=`<div class="jefe">${aviso.t}</div>`;
 else if(visita&&!fin)txt+=`<div class="jefe">${visita.tipo==='cli'?'Hay un cliente esperando':visita.tipo==='jefe'?'El encargado quiere preguntarte algo':visita.nombre+' necesita una mano'}</div>`;
 if(tarea&&!fin)txt+=`<div class="jefe ir"><b>Encargado:</b> ${tarea.dice}<br><u>Tocá acá para ir</u></div>`;
 if($('top').dataset.t!==txt||$('top').innerHTML.length===0){$('top').innerHTML=txt;$('top').dataset.t=txt}
 $('snd').style.top=$('salir').style.top=($('top').offsetHeight+14)+'px';$('gfx').style.top=($('top').offsetHeight+14)+'px';$('promos').style.top=($('top').offsetHeight+52)+'px';}
return api}
