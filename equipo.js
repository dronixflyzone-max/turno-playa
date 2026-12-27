// EL EQUIPO en el turno en vivo: el encargado participa y un compañero (automático) atiende y pide una mano
import {CFG,P,plata,promoDe,promoTxt,turno} from './config.js';
const azar=a=>a[Math.floor(Math.random()*a.length)];
const mezclar=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
export const NOMBRE_COMPA='Nico'; // nombre inventado
// [frase, opciones (la primera es la correcta), explicación]
export function pedidosCompa(){const total=(Math.floor(Math.random()*12)+5)*1000+500,p=promoDe(CFG.dia);return mezclar([
 ['Che, no tengo cambio. ¿Me cambiás un billete de $ 20.000?',['Sí: contamos los dos, te doy 10 de $ 2.000 y me quedo con el de 20.000','Tomá mi billetera y sacá vos','Ahora no, arreglate'],'El cambio se cuenta entre los dos: cada uno responde por su plata'],
 [`Me paga con $ 20.000 y son ${plata(total)}. No me salen las cuentas, ¿cuánto le doy?`,[plata(20000-total),plata(20000-total+1000),plata(20000-total-500)],'Vuelto es lo que te dan menos el total'],
 ['Me olvidé, ¿qué promo hay en este turno?',[p?promoTxt(p):'En este turno no hay promo',p?`${p.pct+15}% en todo, pagando como sea`:'50% en todo','Decile cualquier cosa y después vemos'],'La promo tiene que ser la real: si no, el cliente reclama'],
 ['Me piden factura A y no me acuerdo qué hay que cargar.',['Nombre o razón social y CUIT, y revisarlo antes de emitir','Solo la patente','Se la hacés como consumidor final y listo'],'Factura A: razón social y CUIT bien cargados'],
 ['Este paga a cuenta corriente. ¿Cómo era?',['Verificá que la empresa y la patente estén autorizadas, hacé el remito y que firme','Anotalo en un papelito','Cobrale en efectivo y listo'],'Cuenta corriente: autorización, remito y firma'],
 ['Se me cayó un poco de nafta al cargar. ¿Qué hago primero?',['Que no encienda el motor, cono y absorbente. Voy con vos','Tirale agua','Que arranque y se vaya rápido'],'Primero evitar la chispa y contener'],
 ['Me olvidé: con tarjeta, ¿el ticket cuándo se ofrece?',['Antes de pasar la tarjeta','Cuando ya se fue','No se ofrece'],'Con tarjeta, el ticket se ofrece antes']])}
export function preguntasJefe(){const p=promoDe(CFG.dia);return mezclar([
 ['Vení un segundo: ¿qué promo estás ofreciendo en este turno?',[p?promoTxt(p):'En este turno no hay promo',p?`Ninguna, que pregunte el cliente`:'Invento una para vender más','La de la semana pasada'],'La promo del turno se sabe de memoria'],
 ['¿Qué combustible ofrecés primero?',[`${P(0)}, y respeto lo que elija el cliente`,'El más barato','Ninguno, espero que pidan'],'Primero el premium, sin imponer'],
 ['Antes de irte del turno, ¿qué hacés con la plata?',['Cuento, rindo y que quede registrado','La dejo en la isla','La cuento en mi casa'],'Toda la plata se rinde y se registra'],
 ['Un cliente se queja fuerte y no podés resolverlo. ¿Qué hacés?',['Mantengo la calma y lo llamo a usted','Le discuto hasta que se vaya','Lo ignoro'],'Con calma, y se escala al encargado'],
 ['¿Dónde está lo primero que agarrás ante un derrame?',['El cono para aislar y el absorbente para contener','La manguera de agua','La escoba, hacia la calle'],'Aislar y contener']])}
