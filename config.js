// CONFIGURACIÓN genérica. El nombre de la estación es INVENTADO. Todo se cambia desde "Configurar" en el menú.
export const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
export const TURNOS={'mañana':{saludo:'buen día',al:'a la mañana'},tarde:{saludo:'buenas tardes',al:'a la tarde'},noche:{saludo:'buenas noches',al:'a la noche'}};
const BASE={turno:'noche',marca:'Estación Rumbo',logo:'',color:'#0f766e',app:'app de la estación',puntos:'programa de puntos',dia:5,tema:'oscuro',
 productos:[{nombre:'Premium',precio:1950,color:'#7c3aed'},{nombre:'Súper',precio:1600,color:'#1d8a4a'},{nombre:'Diesel 500',precio:1700,color:'#333333'},{nombre:'Diesel Premium',precio:2100,color:'#8a1f2b'}],
 // promos inventadas, una por día: descuento pagando con la app desde un importe mínimo. para: todos | nafta | diesel
 promos:[{dia:0,min:30000,pct:6,para:'diesel'},{dia:1,min:20000,pct:5,para:'nafta'},{dia:2,min:40000,pct:8,para:'diesel'},{dia:3,min:25000,pct:10,para:'nafta'},{dia:4,min:30000,pct:5,para:'todos'},{dia:5,min:30000,pct:10,para:'nafta',turno:'noche'},{dia:6,min:35000,pct:8,para:'todos'}],
 speech:'Hola, buen día, ¿cómo le va? · Ofrecer primero la Premium · Contar la promo del día antes de cargar · Cargar · Ofrecer fluidos y parabrisas · Preguntar por puntos · Preguntar cómo abona'};
const CLAVE='turnoplaya.config';
const copia=o=>JSON.parse(JSON.stringify(o));
export const CFG=copia(BASE);
try{Object.assign(CFG,JSON.parse(localStorage.getItem(CLAVE))||{})}catch{}
export function guardarCfg(){try{localStorage.setItem(CLAVE,JSON.stringify(CFG))}catch{}}
export function restaurarCfg(){Object.assign(CFG,copia(BASE));guardarCfg()}
export const P=i=>CFG.productos[i].nombre;
export const plata=n=>'$ '+Math.round(n).toLocaleString('es-AR');
export const turno=()=>TURNOS[CFG.turno]||TURNOS.noche;
export const promoDe=(d,t=CFG.turno)=>CFG.promos.find(p=>p.dia===+d&&p.pct>0&&(!p.turno||p.turno==='todos'||p.turno===t));
export const aplica=(p,prod)=>!!p&&(p.para==='todos'||(p.para==='nafta'?prod<2:prod>1));
export const paraTxt=p=>p.para==='todos'?'todos los combustibles':p.para==='nafta'?'naftas':'diesel';
export const promoTxt=p=>p?`${p.pct}% en ${paraTxt(p)} pagando con la ${CFG.app}, cargando ${plata(p.min)} o más`:'Hoy no hay promo';
