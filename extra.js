// TIENDA, GARRAFAS, BIDONES, MOTOR, EMERGENCIAS Y STOCK. Precios de ejemplo (se cambian en Configurar).
// Bidones e incendio: Decreto 2407/83 (normas de seguridad en estaciones). Revisar contra el protocolo de la playa.
import {CFG,plata,DIAS} from './config.js';
export const NOMBRE_COMPAF='Vale'; // nombre inventado
export const azar=a=>a[Math.floor(Math.random()*a.length)];
const n=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const mezclar=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const o=(area,dice,opts,por,x={})=>({t:'op',area,dice,opts,por,...x});
const num=(area,dice,detalle,correcto,por,unidad='')=>({t:'num',area,dice,detalle,correcto,por,unidad,donde:'gondola'});
export const precio=k=>CFG.tienda[k].precio;
export const cosa=k=>CFG.tienda[k].nombre;

// el proveedor de garrafas pasa de lunes a viernes de 10 a 16, sábados a la mañana y domingos no
export function reposicion(dia=CFG.dia,t=CFG.turno){const antes=t==='mañana';
 if(dia===0||(dia===6&&!antes))return'el lunes, de 10 a 16';
 if(dia===6)return'hoy a la mañana';
 if(dia===5&&t!=='mañana')return t==='tarde'?'hoy hasta las 16; si ya pasó, mañana sábado a la mañana':'mañana sábado a la mañana';
 return t==='noche'?'mañana, de 10 a 16':'hoy, de 10 a 16'}

// --- ventas en la tienda (también se usan en el turno en vivo) ---
export function ventaTienda(k){const c=k==='garrafa'?1:n(1,3),total=precio(k)*c,paga=Math.ceil((total+1)/10000)*10000,v=paga-total,nom=cosa(k).toLowerCase();
 return[o('Atención',`«Hola, ¿me das ${c} de ${nom}?»`,['Claro. Me fijo el stock y le digo el precio','Sírvase solo y después vemos','Eso no es cosa mía'],'La tienda de playa la atiende el playero'),
  o('Cobro',`Son ${c} × ${plata(precio(k))} = ${plata(total)}. Le paga con ${plata(paga)}. ¿Cuánto le das de vuelto?`,[plata(v),plata(v+500),plata(Math.max(0,v-1000))],'Vuelto es lo que entrega menos el total'),
  o('Stock','Entregaste el producto. ¿Qué falta?',['Anotar la venta para que el stock cierre','Nada, me acuerdo al final','Anotarla solo si el encargado mira'],'Lo que no se anota falta en el recuento')]}
export function ventaGarrafa(hay){const pie=azar(['caminando','en bicicleta','en moto','en camioneta']);
 const a=o('Atención',`Llega ${pie} con el envase de 10 kg: «¿Tenés garrafa?»`,['Me fijo el stock y le contesto','Sí, seguro, déjela ahí','No sé, pregunte otro día'],'Primero se mira el stock: recién ahí se contesta',{garrafa:true});
 if(!hay)return[a,o('Atención','Revisaste y no queda ninguna llena. ¿Qué le decís?',[`Ahora no hay. El proveedor repone ${reposicion()}`,'Deje el envase y la seña, no sé cuándo','No hay, y no se le explica nada'],'Se dice claro que no hay y cuándo vuelve a haber')];
 return[a,o('Seguridad','Hay stock. Antes de recibir su envase, ¿qué revisás?',['Que no tenga golpes, óxido fuerte ni pérdidas en la válvula','Solo el color de la pintura','Nada, se recibe cualquiera'],'Un envase dañado o con pérdida no se manipula como uno sano'),
  o('Seguridad','¿Cómo le entregás la garrafa llena?',['Parada, sin golpearla y con la válvula cerrada','Acostada para que no se caiga','Rodando por el piso'],'La garrafa va siempre vertical y sin golpes'),
  o('Cobro',`Cobrás ${plata(precio('garrafa'))}. ¿Y después?`,['Anoto la venta: baja una llena y entra un envase vacío','No anoto nada','Anoto solo la plata'],'Se controlan las llenas y los vacíos')]}
export function bidon(){const malo=azar(['una botella de gaseosa','un balde sin tapa','un bidón de agua blando y rajado']);
 return[o('Seguridad',`Se acerca con ${malo}: «Cargame nafta acá».`,['No puedo: tiene que ser un envase que no se deforme y cierre hermético','Dale, pero poquito','Si me firma un papel, se lo cargo'],'Solo recipientes indeformables, metálicos o plásticos, con cierre hermético (Decreto 2407/83)',{bidon:true}),
  o('Seguridad','Vuelve con un bidón rígido y con tapa hermética. ¿Cómo lo cargás?',['Con el caño prolongador, descargando en el fondo del bidón','Apuntando desde arriba a toda velocidad','Que se lo cargue el cliente solo'],'La carga va con prolongador hasta el fondo (Decreto 2407/83)'),
  o('Seguridad','Terminaste de cargar el bidón. ¿Qué verificás?',['Que quede bien cerrado y sin combustible por fuera','Que quede la tapa floja para que respire','Nada'],'Cerrado y limpio, para que no derrame en el viaje')]}
const ficha=()=>[o('Atención','«¿Tenés ficha para inflar las gomas?»',[`Sí: ${plata(precio('ficha'))} cada una. ¿Cuántas quiere?`,'Arréglese con el inflador','Lleve las que quiera y después paga'],'Las fichas se venden y se cuentan'),
 num('Stock','Arrancaste el turno con 50 fichas. Vendiste 3, después 2 y después 4. ¿Cuántas tienen que quedar?','50 − 3 − 2 − 4',41,'Arranque menos ventas','fichas')];

// --- capot abierto: se toca la pieza en el dibujo (la ubicación cambia según el auto) ---
export const PARTES={aceite:'Tapa de aceite del motor',refrigerante:'Depósito de agua / refrigerante',frenos:'Líquido de frenos',hidraulico:'Líquido hidráulico de la dirección',limpia:'Agua del limpiaparabrisas',bateria:'Batería'};
const motor=(k,dice,por)=>({t:'motor',area:'Motor',dice,correcto:k,por,donde:'ventana'});
const capot=()=>mezclar([motor('refrigerante','«Me levanta temperatura». ¿Dónde se controla el agua / refrigerante?','Se mira el nivel en el depósito. Con el motor caliente no se abre: larga vapor a presión'),
 motor('aceite','¿Por dónde se le agrega aceite al motor?','Primero se mide con la varilla, motor apagado, y se completa de a poco'),
 motor('frenos','¿Dónde está el líquido de frenos?','Suele estar del lado del conductor, contra el parabrisas. Si está bajo, avisar: puede haber una pérdida'),
 motor('hidraulico','¿Dónde va el líquido hidráulico de la dirección?','Solo los autos con dirección hidráulica lo tienen; la eléctrica no lleva'),
 motor('limpia','¿Dónde cargás el agua del limpiaparabrisas?','No confundir con el refrigerante'),
 motor('bateria','«No me arranca». Señalá la batería.','Ante dudas con la batería, no improvisar puentes')]);
const aceite=()=>[o('Asesoramiento','«¿Qué aceite le tengo que poner?»',['¿Me muestra el manual o el dato del motor? Uso la norma y viscosidad que pide','El más caro, sirve para todos','El que más tengamos en stock'],'Manda el manual: viscosidad y norma'),
 o('Asesoramiento','El manual pide 5W-30. ¿Qué significa?',['La viscosidad del aceite: cómo fluye en frío y en caliente','Los litros que entran','Los kilómetros que dura'],'5W es el comportamiento en frío y 30 en caliente'),
 o('Seguridad','Vas a medir el nivel. ¿Cómo?',['Auto en lugar plano, motor apagado un rato, limpio la varilla y vuelvo a medir','Con el motor en marcha','Mirando solo la tapa'],'Así la medición es real'),
 o('Asesoramiento','El nivel está entre mínimo y máximo, casi al medio.',['Le explico que está bien y no le vendo de más','Le cargo un litro igual','Le digo que está seco'],'Asesorar bien genera confianza; pasarse de aceite daña')];

// --- emergencias ---
export const EMERGENCIAS={
 fuego:{nombre:'Auto en llamas',dice:'¡Entra un auto echando fuego por el motor!',pasos:()=>[
  o('Emergencia','¡Se prende fuego un auto en la playa! ¿Qué hacés PRIMERO?',['Corto el surtidor / parada de emergencia y doy la voz de alarma','Sigo cargando los otros autos','Saco el teléfono y filmo'],'Se interrumpe el expendio de inmediato'),
  o('Emergencia','Hay gente adentro del auto.',['Les aviso que bajen ya y se alejen','Les pido que lo corran marcha atrás','Que esperen sentados'],'Las personas primero: que abandonen el vehículo'),
  o('Emergencia','El fuego recién empieza. ¿Con qué lo atacás?',['Con el matafuego más cercano, apuntando a la base. Nunca agua','Con un balde de agua','Con un trapo'],'Matafuego, nunca agua (Decreto 2407/83). Solo si es chico y podés salir'),
  o('Emergencia','Estaba cargando y el pico está puesto en el tanque.',['No lo retiro: corto el surtidor y lo dejo','Lo saco corriendo','Lo cuelgo y sigo'],'Sacar el pico puede desparramar combustible en llamas'),
  o('Emergencia','El fuego crece y puede tomar las instalaciones.',['Llamo a Bomberos (100), despejo la zona y me alejo','Sigo solo hasta apagarlo','Espero al encargado sin avisar a nadie'],'Se avisa a Bomberos y se evacúa')]},
 choque:{nombre:'Choque en la playa',dice:'¡Un auto chocó contra otro en la playa!',pasos:()=>[
  o('Emergencia','Un auto chocó dentro de la playa. ¿Primero?',['Corto el expendio en esa isla y pido que apaguen los motores','Discuto de quién fue la culpa','Sigo trabajando'],'Primero evitar chispas y combustible'),
  o('Emergencia','Revisás el lugar.',['Miro si hay heridos y si hay pérdida de combustible','Muevo los autos enseguida','Saco fotos para las redes'],'Personas y pérdidas antes que los autos'),
  o('Emergencia','Hay líquido en el piso.',['Aíslo con conos y echo absorbente','Lo lavo con agua hacia la calle','Lo dejo secar'],'Aislar y contener'),
  o('Emergencia','¿A quién avisás?',['Al encargado, y al 911 si hay heridos o riesgo','A nadie, que se arreglen','Solo al seguro, mañana'],'Siempre se avisa y queda registrado')]},
 herido:{nombre:'Persona lastimada',dice:'¡Una persona se cayó y está lastimada!',pasos:()=>[
  o('Emergencia','Una persona está en el piso y se queja. ¿Qué hacés primero?',['Me aseguro de que no vengan autos y le hablo para ver si responde','La levanto de un tirón','Espero que se pare sola'],'Primero que la zona sea segura'),
  o('Emergencia','Dice que le duele el cuello.',['No la muevo y le pido que se quede quieta','La siento en una silla','Le muevo el cuello para ver'],'No mover, salvo que haya un peligro inmediato'),
  o('Emergencia','¿A dónde llamás?',['911 o 107 (emergencias médicas), y digo dónde estamos','A un amigo','A nadie hasta que venga el encargado'],'Se pide ayuda médica enseguida'),
  o('Emergencia','Mientras llega la ayuda.',['Me quedo con ella, la calmo y no le doy nada de tomar ni remedios','Le doy un calmante','La dejo sola y sigo cargando'],'Acompañar sin medicar')]}};

// --- recuento de stock ---
function apertura(){return[o('Stock','Arranca tu turno. ¿Qué hacés con el stock?',['Cuento fichas, hielo, aceites, carbón, leña y garrafas y lo dejo anotado','Confío en lo que dejó el turno anterior','Lo cuento al otro día'],'Sin recuento inicial no podés saber qué falta'),
 num('Stock',`Fichas de aire: cada turno arranca con 50. En la caja hay 46. ¿Cuántas faltan?`,'50 − 46',4,'Se avisa antes de empezar a vender','fichas'),
 o('Stock','La cuenta no coincide con la planilla. ¿Qué hacés?',['Aviso al encargado y queda anotado antes de vender','Lo pongo de mi bolsillo sin avisar','Anoto 50 igual'],'La diferencia se informa: no se tapa')]}
function cierre(){const h=n(20,30),vh=n(5,15),a=n(12,18),va=n(2,6),g=n(6,10),vg=n(2,5),c=n(10,15),vc=n(2,7),l=n(8,12),vl=n(1,5),f=n(12,30);
 return[num('Stock','Hielo: ¿cuántas bolsas tienen que quedar?',`Arrancaste con ${h} y vendiste ${vh}`,h-vh,'Inicial menos ventas','bolsas'),
  num('Stock','Aceites: ¿cuántos litros tienen que quedar?',`Arrancaste con ${a} y vendiste ${va}`,a-va,'Inicial menos ventas','L'),
  num('Stock','Carbón y leña: ¿cuántas bolsas quedan en total?',`Carbón ${c} (vendiste ${vc}) · Leña ${l} (vendiste ${vl})`,c-vc+l-vl,'Se suma lo que queda de cada uno','bolsas'),
  num('Stock','Garrafas llenas: ¿cuántas quedan?',`Había ${g} y vendiste ${vg}`,g-vg,'Y tienen que sumar esos mismos envases vacíos','garrafas'),
  num('Stock','Fichas: ¿cuánta plata tenés que rendir?',`Vendiste ${f} fichas a ${plata(precio('ficha'))}`,f*precio('ficha'),'Fichas vendidas por el precio','pesos')]}

const caso=(nombre,pasos,x={})=>({nombre,auto:null,donde:'ventana',persona:true,pasos,...x});
export const casosExtra=()=>[
 caso('Hielo, carbón y leña',()=>[...ventaTienda('hielo'),...ventaTienda(azar(['carbon','lena']))]),
 caso('Fichas de aire',ficha),
 caso('Garrafa de 10 kg',()=>[...ventaGarrafa(true),...ventaGarrafa(false)]),
 caso('Combustible en bidón',bidon),
 caso('Capot abierto',capot,{auto:0x8b9299,persona:false}),
 caso('Asesorar aceite',()=>[...aceite(),...ventaTienda('aceite')],{auto:0xd8d9d4,persona:false}),
 ...Object.entries(EMERGENCIAS).map(([k,e])=>caso(e.nombre,e.pasos,{emergencia:k,persona:false,auto:k==='herido'?null:0x7d1f24})),
 caso('Recuento al abrir',apertura,{donde:'gondola',persona:false}),
 caso('Cierre de stock',cierre,{donde:'gondola',persona:false})];
export const MODULOS_EXTRA=[
 {nombre:'Tienda y garrafas',casos:['Hielo, carbón y leña','Fichas de aire','Garrafa de 10 kg','Combustible en bidón']},
 {nombre:'Motor y aceites',casos:['Capot abierto','Asesorar aceite']},
 {nombre:'Emergencias',casos:Object.values(EMERGENCIAS).map(e=>e.nombre)},
 {nombre:'Control de stock',casos:['Recuento al abrir','Cierre de stock']}];

// pedidos de la compañera
export const pedidosCompaf=()=>mezclar([
 ['Me quedé sin cambio en la tienda. ¿Me cambiás $ 10.000?',['Sí: contamos las dos partes y te doy 10 de $ 1.000','Sacá de mi bolsillo lo que quieras','Después, ahora no puedo'],'El cambio se cuenta entre los dos'],
 [`¿A cuánto está la ficha de aire?`,[plata(precio('ficha')),plata(precio('ficha')*2),'Gratis'],'El precio se sabe de memoria'],
 ['Un señor pide garrafa y no queda. ¿Cuándo llega?',[`Decile que repone ${reposicion()}`,'Que no se sabe','Que venga el domingo'],'El proveedor pasa de lunes a viernes de 10 a 16 y el sábado a la mañana'],
 ['¿Me ayudás a bajar el hielo? Son muchas bolsas.',['Sí, las bajamos, las contamos y las anotamos','Dejalas al sol un rato','Que las baje el cliente'],'Se guarda enseguida y se cuenta al recibir'],
 ['Me piden nafta en una botella de gaseosa. ¿Se puede?',['No: tiene que ser un envase rígido con cierre hermético','Sí, si es poca','Sí, si paga más'],'Decreto 2407/83: envases indeformables y herméticos']]);
// gente que llega caminando en el turno en vivo
export function clientesVivo(stock){const k=()=>{const q=azar(['hielo','carbon','lena','ficha']);return{item:q,pasos:ventaTienda(q)}};
 return mezclar([k(),{item:'garrafa',pasos:ventaGarrafa(stock.garrafa>0)},{pasos:bidon()},k()])}
