// CONTENIDO del simulador, contado por un playero. Se edita acá sin tocar el motor (juego.js).
// o(área, lo que pasa, [respuesta correcta, otras...], explicación, extra)
import {CFG,P,plata,promoDe,promoTxt,DIAS,TURNOS,turno} from './config.js';
import {casosExtra,MODULOS_EXTRA} from './extra.js';
const o=(area,dice,opts,por,x={})=>({t:'op',area,dice,opts,por,...x});
const hose=i=>o('Atención','Elegí la manguera.',[P(i),...[0,1,2,3].filter(a=>a!==i).map(P)],'Cargar exactamente lo que pidió',{donde:'surtidor'});
const vuelto=()=>({t:'vuelto',area:'Cobro'});
const tarjeta=()=>[
 o('Cobro','Paga con tarjeta. ¿Qué hacés primero?',['Le confirmo el importe y preparo el posnet','Paso la tarjeta sin decirle el monto','Le pido la clave en voz alta'],'El cliente tiene que saber cuánto paga'),
 o('Cobro','Antes de pasar la tarjeta…',['Le ofrezco el ticket: «¿Va a querer ticket?»','La paso y no digo nada más','Le guardo la tarjeta un rato'],'Con tarjeta, el ticket se ofrece antes'),
 o('Cobro','El posnet pide la clave.',['Le acerco el posnet y no miro mientras la marca','Le pido que me la diga','La marco yo'],'La clave es solo del cliente'),
 o('Cobro','Pago aprobado.',['Le devuelvo la tarjeta con su comprobante','Guardo el comprobante sin decir nada','Me quedo la tarjeta hasta que se vaya'],'Siempre devolver la tarjeta')];
const azar=(a,b)=>(a+Math.floor(Math.random()*(b-a+1)))*100, L=n=>n.toLocaleString('es-AR')+' L';
const num=(dice,detalle,correcto,por,x={})=>({t:'num',area:'Cálculo',dice,detalle,correcto,por,unidad:'L',donde:'oficina',...x});
// TABLA DE EJEMPLO: reemplazar por la tabla real de cada tanque
const TABLA=[[120,11800],[130,13000],[140,14100],[150,15100]];
const recibir=()=>[
 o('Seguridad','El camión está entrando a la playa.',['Un operario lo guía y la zona de maniobra queda despejada','Que se arregle solo','Lo hago pasar entre los autos'],'La maniobra se guía'),
 o('Atención','Llegó el camión y estacionó. ¿Qué hacés primero?',['Cierro el perímetro de la descarga (unos 6 × 3 m)','Le digo que empiece a bajar','Sigo atendiendo y voy después'],'Primero se aísla el área',{area:'Seguridad',efecto:'perimetro'}),
 o('Atención','Te acercás al camionero.',['Lo saludo y le pido el QR del remito digital','Le firmo sin mirar','Le pido que vuelva más tarde'],'Saludo y remito'),
 o('Atención','Tenés el remito en pantalla.',['Verifico que esté a nombre de esta estación','Miro solo la cantidad','Lo acepto sin abrirlo'],'El remito tiene que ser de esta estación')];
const descarga=()=>{const tiene=azar(30,80),trae=10000;return[...recibir(),
 num('¿Cuánto lugar libre queda en el tanque de súper?',`Telemedición (ejemplo): capacidad <b>${L(20000)}</b>, hay <b>${L(tiene)}</b>`,20000-tiene,'Cupo libre = capacidad menos lo que hay'),
 o('Seguridad',`El camión trae ${L(trae)} de súper y hay ${L(20000-tiene)} libres.`,['Entra: lo confirmo mirando también el visual y autorizo la descarga','No entra: lo rechazo','Autorizo sin confirmar nada'],'Se confirma en la computadora y visualmente',{donde:'oficina'}),
 o('Seguridad','El motor del camión.',['El chofer corta el encendido antes de descargar','Lo deja en marcha','Lo apaga al terminar'],'Sin encendido durante la descarga'),
 o('Seguridad','Antes de abrir las válvulas…',['Pongo cerca el matafuego de la estación y los del camión','Lo voy a buscar si hay fuego','Lo guardo en la tienda'],'Matafuegos junto a las válvulas',{efecto:'matafuego'}),
 o('Seguridad','¿Qué señalizás?',['Coloco carteles de «Prohibido fumar»','Nada, ya saben','Un cartel de ofertas'],'Cartelería durante la descarga'),
 o('Seguridad','Las ruedas del camión.',['Coloco las calzas de goma','Alcanza con el freno de mano','Las dejo así, es un ratito'],'El camión no se puede mover',{efecto:'calzas'}),
 o('Seguridad','La electricidad estática.',['Conecto la pinza de estática en el punto del camión','La engancho en cualquier lado','La pongo al terminar'],'Descarga la estática del chasis antes de trasvasar',{efecto:'pinza'}),
 o('Atención','Control del producto.',['Le doy el balde para que baje una muestra','Le creo, no hace falta muestra','Huelo la manguera'],'Muestra antes de descargar',{efecto:'balde'}),
 o('Seguridad','Los gases.',['Le pido que coloque la recuperadora de gases','Que descargue sin recuperadora','Tapo los venteos con un trapo'],'Los gases vuelven al camión',{efecto:'recuperadora'}),
 o('Seguridad','¿En qué pozo descarga la súper?',[1,0,2,3].map(i=>'Pozo de '+P(i)),'Pozo equivocado es un error grave: contamina el tanque',{donde:'pozos',efecto:'manguera'}),
 o('Seguridad','Mientras descarga, el chofer…',['Se queda junto a las válvulas, listo para cortar','Se va a tomar un café','Duerme en la cabina'],'El chofer no se aleja',{donde:'camion'}),
 o('Seguridad','Mientras baja el combustible, alguien enciende un cigarrillo cerca.',['Le pido que lo apague y se aleje ya','No le digo nada si está lejos del camión un paso','Espero a que termine de fumar'],'Sin fuego ni motores cerca, y atento a derrames'),
 o('Limpieza','Terminó de bajar.',['Que me muestre con el balde las últimas gotas y que está vacío','Que se vaya directamente','Desconecto la estática primero y me voy'],'Verificar que quedó vacío',{efecto:'balde'}),
 o('Atención','Para cerrar…',['Confirmo los remitos en la computadora y despido al camionero','Los confirmo la semana que viene','Tiro el remito'],'La descarga queda registrada',{donde:'oficina',efecto:'retirar'})]};
const sinCupo=()=>{const[cm,hay]=TABLA[Math.floor(Math.random()*TABLA.length)];return[...recibir(),
 o('Seguridad','El sensor del tanque está fallando.',['Mido a mano con la regla y uso la tabla del tanque','Calculo a ojo','Descargo igual'],'Ante la duda, se mide',{donde:'pozos'}),
 num(`La regla marca ${cm} cm. ¿Cuántos litros hay?`,'<b>Tabla de ejemplo</b><br>'+TABLA.map(([c,l])=>`${c} cm = ${L(l)}`).join('<br>'),hay,'Se busca la marca en la tabla',{donde:'pozos'}),
 num('¿Cuánto lugar libre queda?',`Capacidad <b>${L(20000)}</b>, hay <b>${L(hay)}</b>`,20000-hay,'Cupo libre = capacidad menos lo que hay'),
 o('Seguridad',`El camión trae ${L(10000)} y hay ${L(20000-hay)} libres.`,['Rechazo y registro: falta de capacidad en tanque','Descargo hasta que rebalse','Le pido que vuelva sin anotar nada'],'Si no cabe, se rechaza y queda el motivo',{donde:'oficina',efecto:'retirar'})]};
const fijas=()=>[
{nombre:'Inicio de turno',auto:null,pasos:[
 o('Atención',`Llegás a tu turno ${turno().al}. ¿Qué hacés primero?`,['Verifico el stock de aceites y productos','Me siento a esperar autos','Me pongo a mirar el celular'],'Saber con qué arrancás'),
 o('Atención','Relevás a tu compañero.',['Le pregunto cómo está todo y qué novedades hay','Que se vaya, después veo','Le pregunto solo por el fútbol'],'Las novedades se pasan en el relevo'),
 o('Cobro','Te entregan la billetera.',['Cuento la plata delante de quien me la entrega','La guardo sin contar','La cuento al final del turno'],'Se cuenta antes de hacerte cargo'),
 o('Atención','Antes de salir a la playa…',['Confirmo qué combustibles hay disponibles','Doy por hecho que hay de todo','Me entero cuando el cliente lo pida'],'No ofrecer lo que no hay')]},
{nombre:'Cliente habitual',auto:0x8b9299,pasos:[
 o('Atención','Frena un auto y baja la ventanilla.',[`¡Hola, ${turno().saludo}! ¿Cómo le va? ¿Llenamos con ${P(0)}?`,'¿Cuánto?','(Espero a que hable)'],'Saludo y primero el combustible premium',{voz:false}),
 o('Atención','«Lleno, pero con súper.»',['Perfecto, lleno con súper. ¿Me apaga el motor?',`Le pongo ${P(0)} igual`,'Bueno (y cargo con el motor en marcha)'],'Respetar la elección y pedir motor apagado',{area:'Seguridad'}),
 o('Facturación','Antes de cargar, ¿qué conviene confirmar?',['¿Factura A o consumidor final? ¿Y cómo va a abonar?','Nada: si era factura A, que avise cuando ya se facturó','Le hago factura A a todos, sin preguntar'],'La factura A hay que cargarla, y la forma de pago puede cambiar los cobros de IVA. Cada playero elige cuándo, pero antes es más seguro'),
 hose(1),
 o('Promociones','Mientras carga…',['¿Controlamos agua, aceite o vidrios?','(Miro el surtidor en silencio)','Le recomiendo que lave el auto en otro lado'],'Ofrecer fluidos y parabrisas'),
 o('Promociones','«No, gracias.»',[`¿Suma puntos en el ${CFG.puntos}?`,'Bueno, chau','Insisto con el aceite tres veces'],'Después de los controles, preguntar por puntos'),
 o('Cobro','Terminó la carga.',[`¿Cómo abona? Puede ser con la ${CFG.app}, efectivo, tarjeta o QR.`,'Son en efectivo nada más','Pague adentro, yo no sé'],'Dar todas las formas de pago, primero la app'),
 vuelto()]},
{nombre:'Cliente apurado',auto:0x7d1f24,pasos:[
 o('Atención','«¡Hola! ¿Me lo llenás de súper? Voy al kiosco, estoy apurado.»',[`Sí, vaya tranquilo. ¿Completo con ${P(0)}? ¿Me deja el motor apagado?`,'Espere acá, después va','Primero le cuento todas las promos'],'Atención corta y amable, con el motor apagado'),
 hose(1),
 o('Atención','Vuelve corriendo: «¿Me cobrás?»',[`Son veinte mil pesos. ¿Abona con la ${CFG.app}, efectivo, tarjeta o QR?`,'Espere que termino de charlar','Fíjese en el surtidor'],'Importe claro y rápido'),
 ...tarjeta()]},
{nombre:'No quiere nada',auto:0x1e3f66,pasos:[
 o('Atención','«Llená con súper.» Y se ríe: «¡Pero me lo vas a pagar vos!»',['(Me río) ¡Ojalá pudiera! Lleno con súper entonces.','No me haga perder tiempo','Ese chiste ya lo escuché'],'Seguir el chiste con buena onda'),
 hose(1),
 o('Promociones','Todavía no le ofreciste nada.',['Si quiere, le reviso el aceite o el parabrisas','No le ofrezco, total se ríe','Le reviso el aceite sin preguntar'],'Ofrecer una vez'),
 o('Atención','«No, está bien, no quiero nada. Gracias.»',[`No hay problema. ¿Abona con la ${CFG.app}, efectivo, tarjeta o QR?`,'¿Seguro? Mire que el aceite…','Pongo cara de enojo'],'Aceptar el no, sin insistir'),
 vuelto()]},
{nombre:'Cliente indeciso',auto:0xd8d9d4,pasos:[
 o('Atención','Te da la llave por la ventanilla y no dice nada.',[`Señor, ¿cómo le va? ¿Le cargo nafta ${P(0)}?`,'(Cargo lo que me parece)','(Espero sin hablar)'],'Saludar y preguntar antes de tocar el tanque'),
 o('Atención',`«¿Cuánto está la ${P(0)}? ¿Y la súper?»`,['Le muestro los dos precios en el cartel','No sé, fíjese usted','Le invento un precio'],'Informar precios reales'),
 o('Atención','«Poneme 10 litros… no, que sean 15.» De súper.',['Quince litros de súper, confirmo','Cargo diez y listo','Lleno el tanque, que así es más'],'Confirmar el último pedido'),
 hose(1),
 o('Promociones','«Ah, ¿me limpiás el parabrisas?»',['Sí, enseguida','Ya le pregunté antes','Eso no se hace'],'El servicio se hace aunque lo pida al final'),
 o('Cobro',`«Pago con la ${CFG.app}… no me abre. ¿Hay promo hoy?»`,['Le informo la promo vigente y los otros medios de pago','Espere ahí hasta que abra','No hay nada, pague ya'],'Ayudar sin apurar',{area:'Cobro'}),
 ...tarjeta(),
 o('Promociones','Antes de despedirlo…',[`¿Ticket o factura? ¿Suma puntos? ¡Gracias, buen viaje!`,'Corra el auto','(Me voy sin saludar)'],'Comprobante, puntos y despedida')]},
{nombre:'Cliente enojado',auto:0x2d2f33,pasos:[
 o('Atención','Viste que otro auto se coló adelante del que esperaba.',['Le pido que adelante el auto y haga la fila; atiendo al que iba','Lo atiendo igual, ya está ahí','Que lo arreglen entre ellos'],'En la estación se respeta la fila'),
 o('Atención','El que se coló se enoja: «¡Yo ya estaba acá!»',['El otro señor esperaba hace rato. Si le pasara a usted, también se enojaría.','¡No me grite!','(Lo ignoro)'],'Explicar con calma y ponerse en su lugar'),
 o('Atención','Otra vez no viste quién llegó primero y uno reclama.',['Le pido disculpas, le explico que no lo vi y cargo sin discutir','Le discuto que está equivocado','Dejo de atender a los dos'],'Sin pruebas no se discute')]},
{nombre:'Derrame',auto:0x8b9299,derrame:true,pasos:[
 o('Seguridad','El pico no cortó: hay combustible en la playa.',['¡No encienda el motor! Hubo un derrame.','Siga, después limpio','Encienda y corra el auto rápido'],'Una chispa puede iniciar fuego',{donde:'surtidor',efecto:'aviso'}),
 o('Seguridad','El cliente ya sabe. ¿Ahora?',['Pongo un cono para que no entre otro auto','Hago pasar al siguiente','Voy a cobrarle primero'],'Aislar el surtidor',{efecto:'cono'}),
 o('Limpieza','El combustible corre hacia la pendiente.',['Tiro absorbente rodeando el derrame','Le tiro agua','Lo barro hacia la calle'],'Contener antes de que avance',{efecto:'absorbente'}),
 o('Seguridad','Hay que sacar el auto.',['Lo empujamos hacia adelante, sin encenderlo','Que lo arranque despacito','Se queda ahí todo el día'],'Sin motor, sin chispas',{efecto:'mover'}),
 o('Limpieza','Auto corrido.',['Limpio todo y le limpio el auto para que no dañe la pintura','Dejo que se evapore','Lo tapo con el cono'],'Playa y auto limpios',{efecto:'limpiar'}),
 o('Atención','Para terminar…',['Le pido disculpas, aviso al encargado y le cobro','Le echo la culpa','Le cobro el derrame aparte'],'Disculpas; los descuentos los decide el encargado')]},
{nombre:'Descarga de camión',auto:null,camion:true,pasos:descarga},
{nombre:'Camión sin cupo',auto:null,camion:true,pasos:sinCupo}];

// PROMO DEL DÍA: se sabe antes de atender y se ofrece antes de cargar
function promo(){const p=promoDe(CFG.dia)||promoDe(5,'noche')||{min:30000,pct:10,para:'nafta',dia:5,turno:'noche'},al=(TURNOS[p.turno]||turno()).al,i=p.para==='diesel'?3:0,pide=p.min-5000,paga=p.min*(100-p.pct)/100,dia=DIAS[p.dia];
 return{nombre:'Promo del día',auto:0x2f5d46,pasos:[
 o('Promociones',`Es ${dia} ${al}. El encargado te pregunta: ¿qué promo hay hoy?`,[promoTxt(p),`${p.pct+15}% en todo, pagando como sea`,'No sé, me fijo si algún cliente pregunta'],'El playero sabe las promos del día antes de salir a la playa',{voz:false}),
 o('Promociones',`«¡Buenas! Cargame ${plata(pide)} de ${P(i)}. Hoy había algo, ¿no? No me acuerdo qué.»`,[`Sí: cargando ${plata(p.min)} y pagando con la ${CFG.app} tiene ${p.pct}% de descuento. Le queda en ${plata(paga)}. ¿Le conviene?`,`Cargo ${plata(pide)} y después le cuento`,'Creo que algo había, fíjese en el teléfono'],'La promo se explica ANTES de cargar, con la cuenta hecha'),
 num('¿Cuánto termina pagando?',`${plata(p.min)} con ${p.pct}% de descuento`,paga,'El cliente quiere saber el número final',{area:'Cálculo',unidad:'pesos',donde:'ventana'}),
 o('Atención','«Dale, hacé así. ¿Cómo hago para que me tome el descuento?»',[`Abra la ${CFG.app} y elija pagar. Cuando termine la carga le muestro el código y lo guío.`,'Eso pregúntelo adentro','Pague como quiera, es lo mismo'],'Guiar al cliente paso a paso'),
 hose(i),
 o('Cobro','Terminó la carga. Paga con la app.',['Genero el cobro por el importe y espero la aprobación en mi sistema','Le creo con ver la pantalla de su teléfono','Lo dejo ir y reviso después'],'Se confirma en el sistema')]}}
const cobros=()=>[
 {nombre:'Cobro con tarjeta',auto:0x1e3f66,pasos:tarjeta()},
 {nombre:'Cobro con app o QR',auto:0xd8d9d4,pasos:[
  o('Cobro',`«Pago con la ${CFG.app}.»`,['Genero el cobro por el importe justo','Le pido que me transfiera a mí','Le digo que solo efectivo'],'El cobro sale del sistema de la estación'),
  o('Cobro','El cliente te muestra «pagado» en su teléfono.',['Espero la aprobación en mi sistema antes de despedirlo','Con eso alcanza','Le saco una foto a su pantalla'],'Se confirma en el sistema, no en el teléfono del cliente')]},
 {nombre:'Cuenta corriente',auto:0x2d2f33,pasos:[
  o('Cobro','«Anotalo en la cuenta de la empresa.»',['Verifico que la empresa y la patente estén autorizadas','Lo anoto sin mirar','Le digo que no existe eso'],'Solo patentes autorizadas'),
  o('Cobro','Está autorizado.',['Hago el remito y el chofer lo firma','No hace falta firma','Lo apunto en un papelito'],'Remito firmado')]},
 {nombre:'Vuelto en efectivo',auto:0x8b9299,pasos:Array.from({length:5},vuelto)}];
function base(){const f=fijas(),n=x=>f.find(e=>e.nombre===x),c=cobros();
 return[n('Inicio de turno'),n('Cliente habitual'),n('No quiere nada'),promo(),n('Cliente apurado'),n('Cliente indeciso'),n('Cliente enojado'),...c,n('Derrame'),n('Descarga de camión'),n('Camión sin cupo')]}
export const descargaViva=()=>descarga();
export const escenas=()=>[...base(),...casosExtra()];
export const MODULOS=[
 {nombre:'Inicio de turno',casos:['Inicio de turno']},
 {nombre:'Atención en playa',casos:['Cliente habitual','No quiere nada','Promo del día'],vivo:true},
 {nombre:'Clientes difíciles',casos:['Cliente apurado','Cliente indeciso','Cliente enojado']},
 {nombre:'Cobro',casos:['Cobro con tarjeta','Cobro con app o QR','Cuenta corriente','Vuelto en efectivo']},
 {nombre:'Derrame',casos:['Derrame']},
 {nombre:'Descarga del camión',casos:['Descarga de camión','Camión sin cupo']},...MODULOS_EXTRA];
export const moduloDe=caso=>MODULOS.find(m=>m.casos.includes(caso))?.nombre||'Atención en playa';
