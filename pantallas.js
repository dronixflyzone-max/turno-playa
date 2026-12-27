// PANTALLAS: menú por módulos, panel de resultados y configuración
import {escenas,MODULOS} from './contenido.js';
import {ENVIO,CFG,DIAS,TURNOS,turno,guardarCfg,restaurarCfg,promoDe,promoTxt} from './config.js';
import {filas,casos,jugador,medalla,puntaje,botonesCSV,borrarDatos,leerCsv,sumar} from './datos.js';
const el=(tag,texto,cls)=>{const e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(cls)e.className=cls;return e};
export function pantallas(c){
const $=id=>document.getElementById(id);
const boton=(d,t,f,cls='op')=>{const b=el('button',t,cls);b.onclick=f;d.append(b);return b};
const titulo=sub=>{$('top').innerHTML='';const t=$('top');if(CFG.logo){const i=el('img');i.src=CFG.logo;i.alt='';i.style.cssText='height:34px;float:right';t.append(i)}const b=el('b','TURNO PLAYA');b.style.fontSize='20px';t.append(b,el('br'),el('small',sub||CFG.marca+' · nombre inventado, simulador'))};
function inicio(){titulo();const d=c.panel('');d.classList.add('pant');
 const q=el('input');q.id='quien';q.maxLength=20;q.placeholder='Tu apodo';q.value=jugador.get();q.oninput=()=>jugador.set(q.value.trim());d.append(q);if(ENVIO)d.append(el('small','Las respuestas de cada partida se guardan con tu apodo y el tipo de equipo, para analizar los resultados.'));
 const dia=el('select');dia.id='dia';DIAS.forEach((n,i)=>{const o=el('option','Día: '+n);o.value=i;dia.append(o)});dia.value=CFG.dia;dia.onchange=()=>{CFG.dia=+dia.value;guardarCfg();inicio()};d.append(dia);
 d.append(el('p','Turno'));const tres=el('div',null,'turnos');for(const k of Object.keys(TURNOS)){const b=boton(tres,k[0].toUpperCase()+k.slice(1),()=>{CFG.turno=k;guardarCfg();c.aplicar();inicio()},k===CFG.turno?'sel':'');b.dataset.turno=k}d.append(tres);
 d.append(el('p','Promo de este turno: '+promoTxt(promoDe(CFG.dia))));
 const sp=el('p');sp.append(el('small','Speech: '+CFG.speech.replace('buen día',turno().saludo)));d.append(sp);
 boton(d,'Turno en vivo: caminás vos',c.vivo,'main').id='envivo';
 boton(d,'Turno al azar: situaciones mezcladas',c.azar,'main').id='azar';
 const hechos=casos(),todas=escenas();
 MODULOS.forEach((m,i)=>{const lista=[...m.casos,...(m.vivo?['Turno en vivo']:[])],n=lista.filter(x=>x in hechos).length;const s=el('div',null,'modulo'),h=el('h3');h.append(el('span',`${i+1}. ${m.nombre}`),el('small',`${n}/${lista.length} completados`));s.append(h);d.append(s);
  for(const nombre of m.casos){const e=todas.find(x=>x.nombre===nombre);boton(s,nombre+(nombre in hechos?` · ${hechos[nombre]}/100`:''),()=>c.empezar([e])).dataset.caso=nombre}
  if(m.casos.length>1)boton(s,'Hacer el módulo completo',()=>c.empezar(todas.filter(e=>m.casos.includes(e.nombre)))).dataset.modulo=i});
 d.append(el('p',' '));boton(d,'Panel de resultados',panelDatos,'main').id='panel';boton(d,'Configurar estación',configurar).id='config';
 boton(d,CFG.tema==='claro'?'Pasar a modo oscuro':'Pasar a modo claro',()=>{CFG.tema=CFG.tema==='claro'?'oscuro':'claro';guardarCfg();c.aplicar();inicio()}).id='tema'}
function grafico(d,titulo_,datos,fmt,color){d.append(el('p',titulo_));if(!datos.length){d.append(el('small','Todavía no hay datos.'));return}const max=Math.max(...datos.map(x=>x[1]),1);
 for(const[n,v]of datos){const g=el('div',null,'gr'),b=el('div',null,'bar'),i=el('i');i.style.width=100*v/max+'%';if(color)i.style.background=color;b.append(i);g.append(el('span',n),el('b',fmt(v)),b);d.append(g)}}
const agrupar=(l,k)=>l.reduce((m,r)=>((m[r[k]]||=[]).push(r),m),{});
function panelDatos(){titulo('Panel de resultados de este equipo');const d=c.panel('');d.classList.add('pant');const f=filas();
 d.append(el('p',`${new Set(f.map(r=>r.partida_id)).size} partidas · ${f.length} respuestas · ${puntaje(f)}/100 de promedio`));
 grafico(d,'Errores más frecuentes',Object.entries(agrupar(f.filter(r=>!r.es_correcta),'paso')).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]).slice(0,5),v=>v+(v===1?' vez':' veces'),'#e05a4e');
 grafico(d,'Tiempo promedio por respuesta, según el caso',Object.entries(agrupar(f,'caso')).map(([k,v])=>[k,v.reduce((s,r)=>s+ +r.segundos,0)/v.length]).sort((a,b)=>b[1]-a[1]),v=>v.toFixed(1)+' s','#e0a526');
 grafico(d,'Puntaje por módulo',Object.entries(agrupar(f,'modulo')).map(([k,v])=>[k,puntaje(v)]),v=>v+'/100');
 d.append(el('p','Evolución por jugador (de la primera a la última partida)'));
 for(const[j,l]of Object.entries(agrupar(f,'jugador'))){const pts=Object.values(agrupar(l,'partida_id')).map(puntaje).slice(-12),x=i=>pts.length>1?5+i*290/(pts.length-1):150,y=v=>55-v*.5;
  d.append(el('small',`${j}: ${pts.join(' → ')}`));const s=el('div');s.innerHTML=`<svg viewBox="0 0 300 60" width="100%" role="img"><polyline fill="none" stroke="#2fb171" stroke-width="2" points="${pts.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${pts.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#2fb171"/>`).join('')}</svg>`;d.append(s)}
 botonesCSV(d);
 d.append(el('label','Abrir CSV guardados (por ejemplo, los que bajaste de GitHub)'));const f_=el('input');f_.type='file';f_.accept='.csv,text/csv';f_.multiple=true;f_.id='importar';f_.onchange=async()=>{let n=0;for(const a of f_.files)n+=sumar(leerCsv(await a.text()));panelDatos();$('low').prepend(el('p',n?`Se sumaron ${n} respuestas.`:'No había respuestas nuevas (o el archivo no es de Turno Playa).'))};d.append(f_);
 let seguro=false;const b=boton(d,'Borrar todos los datos de este equipo',()=>{if(!seguro){seguro=true;b.textContent='Tocá otra vez para borrar';return}borrarDatos();panelDatos()});
 boton(d,'Volver al inicio',c.menu,'main').id='menu'}
function configurar(){titulo('Configurar la estación');const d=c.panel('');d.classList.add('pant');
 const campo=(t,valor,poner,tipo='text')=>{d.append(el('label',t));const i=el('input');i.type=tipo;i.value=valor;i.oninput=()=>poner(i.value);d.append(i);return i};
 campo('Nombre de la estación',CFG.marca,v=>CFG.marca=v);campo('Color de la marca',CFG.color,v=>CFG.color=v,'color');
 d.append(el('label','Logo (opcional)'));const f=el('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';f.onchange=()=>{const a=f.files[0];if(!a)return;const u=URL.createObjectURL(a),im=new Image();im.onload=()=>{const k=Math.min(1,256/Math.max(im.width,im.height)),cv=el('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);CFG.logo=cv.toDataURL('image/png');URL.revokeObjectURL(u)};im.src=u};d.append(f);
 boton(d,'Quitar logo',()=>{CFG.logo='';f.value=''});
 d.append(el('label','Productos: nombre, precio y color'));
 CFG.productos.forEach(p=>{const t=el('div',null,'trio');for(const[k,tipo]of[['nombre','text'],['precio','number'],['color','color']]){const i=el('input');i.type=tipo;i.value=p[k];i.oninput=()=>p[k]=k==='precio'?Math.max(1,+i.value||1):i.value||p[k];t.append(i)}d.append(t)});
 d.append(el('label','Tienda de playa: precios de ejemplo'));for(const p of Object.values(CFG.tienda))campo(p.nombre,p.precio,v=>p.precio=Math.max(1,+v||1),'number');
 campo('Nombre de la app de pago',CFG.app,v=>CFG.app=v);campo('Nombre del programa de puntos',CFG.puntos,v=>CFG.puntos=v);
 d.append(el('label','Promos por día: importe mínimo y % de descuento (0 = sin promo)'));
 CFG.promos.forEach(p=>{d.append(el('small',DIAS[p.dia]));const t=el('div',null,'trio');for(const k of['min','pct']){const i=el('input');i.type='number';i.value=p[k];i.oninput=()=>p[k]=Math.max(0,Math.min(k==='pct'?90:999999,+i.value||0));t.append(i)}
  const s=el('select');for(const o of['todos','nafta','diesel']){const x=el('option',o);x.value=o;s.append(x)}s.value=p.para;s.onchange=()=>p.para=s.value;s.style.cssText='margin:0';t.append(s);const h=el('select');for(const o of['todos',...Object.keys(TURNOS)]){const x=el('option',o==='todos'?'todo el día':o);x.value=o;h.append(x)}h.value=p.turno||'todos';h.onchange=()=>p.turno=h.value;h.style.cssText='margin:0;grid-column:2/4';t.append(h);d.append(t)});
 d.append(el('label','Speech de atención (lo que se repasa al empezar)'));const sp=el('textarea',null,'cfg');sp.value=CFG.speech;sp.oninput=()=>CFG.speech=sp.value;d.append(sp);
 boton(d,'Guardar',()=>{guardarCfg();c.aplicar();c.menu()},'main').id='guardar';
 boton(d,'Volver a los valores de ejemplo',()=>{restaurarCfg();c.aplicar();configurar()})}
return{inicio}}
