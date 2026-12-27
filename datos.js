// RECOPILACIÓN: una fila por respuesta. Queda guardada en este equipo y se exporta en CSV (UTF-8) para SQL.
import {CFG,ENVIO} from './config.js';
// datos crudos + metadatos del equipo (nada personal además del apodo)
const meta=()=>{const u=navigator.userAgent;return{dispositivo:/Mobi|Android|iPhone/.test(u)?'celular':'pc',sistema:/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':/Windows/.test(u)?'Windows':/Mac/.test(u)?'macOS':'otro',navegador:/SamsungBrowser/.test(u)?'Samsung Internet':/Edg/.test(u)?'Edge':/Firefox/.test(u)?'Firefox':/Chrome/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'otro',pantalla:screen.width+'x'+screen.height,version_juego:'1.3'}};
// lo que no salió por falta de señal queda pendiente y se manda con la próxima partida
async function enviar(nuevas){if(!ENVIO)return;const P='turnoplaya.pendientes',lote=[...leerK(P,[]),...nuevas].slice(-500),m=meta();
 try{await fetch(ENVIO,{method:'POST',mode:'no-cors',body:JSON.stringify(lote.map(f=>({...f,...m})))});poner(P,[])}catch{poner(P,lote)}}
const CLAVE='turnoplaya.filas',PROG='turnoplaya.casos';
export const COLS=['partida_id','jugador','fecha_hora','modulo','caso','paso','respuesta','es_correcta','segundos','pago','comprobante','turno'];
const guardado={};
const leerK=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))||guardado[k]||def}catch{return guardado[k]||def}};
const poner=(k,v)=>{guardado[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const filas=()=>leerK(CLAVE,[]);
export const casos=()=>leerK(PROG,{});
export const jugador={get(){try{return localStorage.getItem('turnoplaya.jugador')||this.v||''}catch{return this.v||''}},set(v){this.v=v;try{localStorage.setItem('turnoplaya.jugador',v)}catch{}}};
const d2=n=>String(n).padStart(2,'0');
export const ahora=(d=new Date())=>`${d.getFullYear()}-${d2(d.getMonth()+1)}-${d2(d.getDate())} ${d2(d.getHours())}:${d2(d.getMinutes())}:${d2(d.getSeconds())}`;
export const csv=lista=>[COLS.join(','),...lista.map(f=>COLS.map(c=>{let v=String(f[c]??'').replace(/[\r\n]+/g,' ').replace(/^[=+\-@]/,"'$&");return /[",;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(','))].join('\n');
export function leerCsv(texto){const filas_=[];let f=[],v='',q=false;const t=texto.replace(/^\ufeff/,'');
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){v+='"';i++}else q=false}else v+=c}else if(c==='"')q=true;else if(c===','){f.push(v);v=''}else if(c==='\n'){f.push(v.replace(/\r$/,''));filas_.push(f);f=[];v=''}else v+=c}
 if(v||f.length){f.push(v.replace(/\r$/,''));filas_.push(f)}
 const cab=filas_.shift()||[];if(!['partida_id','jugador','es_correcta'].every(c=>cab.includes(c)))return[];
 return filas_.filter(r=>r.length===cab.length).map(r=>{const o=Object.fromEntries(cab.map((c,i)=>[c,r[i]]));o.es_correcta=o.es_correcta==='1'?1:0;return o})}
export function sumar(nuevas){const clave=r=>[r.partida_id,r.fecha_hora,r.caso,r.paso,r.respuesta].join('|'),ya=new Set(filas().map(clave)),faltan=nuevas.filter(r=>!ya.has(clave(r)));poner(CLAVE,[...filas(),...faltan].slice(-4000));return faltan.length}
export const medalla=n=>n===100?'Medalla de oro':n>=80?'Medalla de plata':n>=60?'Medalla de bronce':'Sin medalla todavía';
export const puntaje=l=>l.length?Math.round(100*l.filter(r=>r.es_correcta).length/l.length):0;
// guarda la partida y anota los casos completados con su mejor puntaje
export function registrar(log,completos){const partida_id=Date.now().toString(36),j=jugador.get()||'sin nombre';
 const nuevas=log.map(r=>({...r,partida_id,jugador:j,turno:CFG.turno}));poner(CLAVE,[...filas(),...nuevas].slice(-4000));enviar(nuevas);
 const c={...casos()};for(const n of completos){const l=n==='Turno en vivo'?log:log.filter(r=>r.caso===n);if(l.length)c[n]=Math.max(c[n]||0,puntaje(l))}poner(PROG,c);return nuevas}
export function botonesCSV(d,partida){const todo=filas();
 const uno=(texto,lista,nombre)=>{const b=document.createElement('button');b.className='op';b.textContent=texto;b.onclick=async()=>{let dl=null;try{dl=await window.claude?.use('downloads')}catch{}
   if(dl){try{await dl.save({filename:nombre,data:'\ufeff'+csv(lista)});b.textContent='CSV guardado';return}catch{}}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv(lista)],{type:'text/csv;charset=utf-8'}));a.download=nombre;document.body.append(a);a.click();a.remove();
   // si la descarga está bloqueada, queda el texto copiado y a la vista
   navigator.clipboard?.writeText(csv(lista)).catch(()=>{});let t=d.querySelector('textarea');if(!t){t=document.createElement('textarea');t.readOnly=true;d.append(t)}t.value=csv(lista);b.textContent='CSV listo (también quedó copiado)'};d.append(b)};
 if(partida)uno('Exportar CSV de esta partida',partida,'turno-playa-partida.csv');
 uno(`Exportar CSV de todo (${new Set(todo.map(f=>f.partida_id)).size} partidas)`,todo,'turno-playa.csv')}
export function borrarDatos(){poner(CLAVE,[]);poner(PROG,{})}
