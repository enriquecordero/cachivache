// objetos.js: todo lo que Viky puede usar en la tienda, dónde está, qué dice y cómo reacciona.
// `cambia` es algo que queda prendido o apagado: accion y hecho llevan [cuando está prendido, cuando está apagado].
import * as THREE from 'three';
import { angle, damp } from './motor/mate.js';
import { SITIOS } from './puestos.js';
import { MESA } from './reposteria.js';
import { EXTRA } from './tienda-salon.js';

export const PERCHEROS = [{ x: 1.7, z: -1.9 }, { x: 3.7, z: -1.9 }, { x: 1.7, z: 1.9 }, { x: 3.7, z: 1.9 }];
/** Cómo está cada cosa al empezar la partida. */
export const INICIO = { abanico: true, luces: true, aire: true, aro: true, letrero: true, bano: true, abierto: false, cortina1: true, cortina2: true };
const ropa = { id: 'percheros', nombre: 'Perchero', accion: 'Acomodar ropa', hecho: 'Ropa acomodada', gesto: 'ropa', dura: 1.4 };
export const OBJETOS = [
  // trabajo
  { id: 'mostrador', nombre: 'Caja registradora', accion: 'Abrir la caja', hecho: 'La caja está lista', x: -3.4, z: -1.3, ax: .49, az: 1, pieza: 'gaveta', gesto: 'gaveta', dura: 1.2 },
  { id: 'paquete', nombre: 'Paquete', accion: 'Revisar el paquete', hecho: 'Listo para enviar', x: -3.4, z: .4, ax: .49, az: .7, pieza: 'paquete', gesto: 'salta' },
  { id: 'bolsas', nombre: 'Bolsas de donación', accion: 'Revisar una bolsa', hecho: 'Hay ropa por evaluar', x: -2.25, z: 10.2, ax: .8, az: .7, pieza: 'bolsas', gesto: 'aplasta' },
  { id: 'lavadora', nombre: 'Lavadora', accion: 'Echar una tanda', hecho: 'La lavadora arranca', maquina: 0, x: 2.75, z: 7.35, ax: .35, az: .45, pieza: 'lavadora', gesto: 'vibra', dura: 3 },
  { id: 'lavadora', nombre: 'Lavadora', accion: 'Echar una tanda', hecho: 'La lavadora arranca', maquina: 1, x: 4.05, z: 7.35, ax: .35, az: .45, pieza: 'secadora', gesto: 'vibra', dura: 3 },
  { id: 'jabones', nombre: 'Jabones', accion: 'Mirar los jabones', hecho: 'Todavía queda jabón', x: 3.4, z: 7.35, ax: .28, az: .46, pieza: 'jabones', gesto: 'salta' },
  { id: 'almacen', nombre: 'Almacén', accion: 'Mirar el almacén', hecho: 'Todo guardado', x: .15, z: 10.88, ax: 1.2, az: .32, pieza: 'almacen', gesto: 'salta' },
  ...PERCHEROS.map((p, i) => ({ ...ropa, ...p, ax: .3, az: 1.2, barra: i })), { ...ropa, x: 5.65, z: 0, ax: .3, az: 2.5, barra: 4 }, ...EXTRA.map((p, i) => ({ ...ropa, x: p.x, z: p.z, solo: p.solo, ax: .3, az: 1.2, barra: 5 + i })), // solo y sin: está si compraste esa mejora, o si no
  { id: 'mesa', nombre: 'Mesa de ropa', accion: 'Doblar la ropa', hecho: 'Ropa doblada', x: .2, z: 4.6, ax: .75, az: .4, sin: 'perchero', pieza: 'dobladas', gesto: 'aplasta' },
  { id: 'fotos', nombre: 'Maniquí de fotos', accion: 'Sacar una foto', hecho: 'Foto lista para la página', x: -3.4, z: 7.15, ax: 1, az: .75, pieza: 'maniqui', gesto: 'foto', dura: 1.4 },
  { id: 'compu', nombre: 'Computadora', accion: 'Usar la computadora', hecho: 'Página al día', x: -5.4, z: 6.9, ax: .45, az: .3, pieza: 'compu', gesto: 'teclea' },
  { id: 'aro', nombre: 'Aro de luz', accion: ['Apagar el aro', 'Prender el aro'], hecho: ['Aro prendido', 'Aro apagado'], x: -2.05, z: 6.05, ax: .15, az: .15, cambia: 'aro' },
  ...SITIOS.map((s, i) => ({ id: 'puesto', nombre: 'Espacio para rentar', accion: 'Mirar el espacio libre', hecho: 'Quien lo quiera te lo pedirá en la caja', lugar: i, ...s, ax: .65, az: .32, pieza: `puesto${i}`, gesto: 'salta' })),
  { id: 'horno', nombre: 'Tus dulces', accion: 'Escoger qué horneas', hecho: 'Se venden solos', ...MESA, ax: .32, az: .9, pieza: 'horno', gesto: 'salta' },
  // el local
  { id: 'puerta', nombre: 'Puerta', accion: ['Poner «Cerrado»', 'Poner «Abierto»'], hecho: ['La tienda dice abierto', 'La tienda dice cerrado'], x: 2.6, z: -7.75, ax: .4, az: .25, cambia: 'abierto' },
  { id: 'aviso', nombre: 'Aviso de la luz', accion: 'Leer el aviso', hecho: 'La luz vence esta semana', x: 3.45, z: -7.75, ax: .35, az: .25, pieza: 'aviso', gesto: 'tiembla' },
  { id: 'luces', nombre: 'Luces', accion: ['Apagar las luces', 'Prender las luces'], hecho: ['Luces prendidas', 'Luces apagadas'], x: 1.75, z: -7.75, ax: .3, az: .25, cambia: 'luces' },
  { id: 'caja', nombre: 'Caja cerrada', accion: 'Mover la caja', hecho: 'Algo suena adentro', x: 4.75, z: -7.15, ax: .28, az: .38, pieza: 'caja', gesto: 'tiembla' },
  { id: 'vitrina', nombre: 'Maniquí de vitrina', accion: 'Girar el maniquí', hecho: 'Se ve mejor desde la calle', lugar: 0, x: -4.2, z: -7.4, ax: .75, az: .45, pieza: 'vitrina1', gesto: 'gira', dura: 1.2 },
  { id: 'vitrina', nombre: 'Maniquí de vitrina', accion: 'Girar el maniquí', hecho: 'Se ve mejor desde la calle', lugar: 1, x: -.4, z: -7.4, ax: .75, az: .45, pieza: 'vitrina2', gesto: 'gira', dura: 1.2 },
  { id: 'abanico', nombre: 'Abanico', accion: ['Apagar el abanico', 'Prender el abanico'], hecho: ['Abanico prendido', 'Abanico apagado'], x: -2.5, z: -2.95, ax: .2, az: .2, cambia: 'abanico' },
  { id: 'aire', nombre: 'Aire acondicionado', accion: ['Apagar el aire', 'Prender el aire'], hecho: ['El aire está enfriando', 'Aire apagado'], x: -5.84, z: -3.3, ax: .15, az: .6, cambia: 'aire' },
  { id: 'corcho', nombre: 'Corcho de vales', accion: 'Ver qué buscan', hecho: 'Vales al día', x: -5.84, z: -.6, ax: .15, az: .9, pieza: 'vales', gesto: 'tiembla' },
  { id: 'reloj', nombre: 'Reloj', accion: 'Darle cuerda', hecho: 'Son las nueve', x: -5.84, z: 1, ax: .15, az: .4, pieza: 'minutero', gesto: 'cuerda', dura: 1.2 },
  { id: 'bano', nombre: 'Baño', accion: 'Limpiar el baño', hecho: 'Baño limpio', x: -4.3, z: 3.3, ax: .12, az: .5, puerta: 'bano' },
  { id: 'probadores', nombre: 'Probador', accion: 'Preguntar cómo le queda', hecho: 'Se lo lleva', x: 5.35, z: 4.08, ax: .68, az: .6, puerta: 'cortina1' },
  { id: 'probadores', nombre: 'Probador', accion: 'Preguntar cómo le queda', hecho: 'Se lo lleva', x: 5.35, z: 5.33, ax: .68, az: .6, puerta: 'cortina2' },
  { id: 'espejo', nombre: 'Espejo', accion: 'Mirarte al espejo', hecho: 'Lista para abrir', x: 5.35, z: 3.32, ax: .38, az: .08, pieza: 'espejo', gesto: 'tiembla' },
  { id: 'letrero', nombre: 'Letrero', accion: ['Apagar el letrero', 'Prender el letrero'], hecho: ['Letrero prendido', 'Letrero apagado'], x: .95, z: 7.92, ax: .6, az: .08, cambia: 'letrero' },
];
// clave: nombre único. y: altura del letrero flotante. gestoViky: cómo mueve el cuerpo.
const ALTO = { percheros: 1.45, letrero: 2.3, reloj: 2.4, jabones: 1.7, compu: 1.25, aire: 2.3, corcho: 1.8, aro: 1.4, almacen: 1.5, puesto: 1.25, horno: 1.3, vitrina: 1.4, probadores: 1.5, bano: 1.4, puerta: 1.6, aviso: 1.6, abanico: 1.35, fotos: 1.4, mostrador: 1.45, luces: 1.3 }, ALZA = ['percheros', 'letrero', 'reloj', 'jabones', 'aire', 'corcho', 'puerta', 'aviso', 'probadores'], AGACHA = ['bolsas', 'caja', 'lavadora'];
for (const o of OBJETOS) { const l = OBJETOS.filter(p => p.id === o.id); o.clave = l.length > 1 ? o.id + l.indexOf(o) : o.id; o.y = ALTO[o.id] ?? .95; o.gestoViky = ALZA.includes(o.id) ? 'alto' : AGACHA.includes(o.id) ? 'bajo' : 'medio'; }
/** El texto que toca según esté prendido o apagado. */
export const texto = (t, prendido) => Array.isArray(t) ? t[prendido ? 0 : 1] : t;

// Cada gesto mueve la pieza. f va de 0 a 1 y al terminar todo vuelve a su sitio.
const GESTOS = {
  salta: (m, f) => { m.position.y += Math.sin(f * Math.PI) * .13; m.rotation.y += Math.sin(f * Math.PI * 2) * .15; },
  aplasta: (m, f) => { const s = Math.sin(f * Math.PI * 4) * .14 * (1 - f); m.scale.set(1 + s * .6, 1 - s, 1 + s * .6); },
  vibra: (m, f) => { const a = Math.min(1, (1 - f) * 4) * .012; m.position.x += Math.sin(f * 800) * a; m.rotation.z += Math.sin(f * 630) * a; },
  teclea: (m, f) => { m.position.y += Math.abs(Math.sin(f * 40)) * .006 * (1 - f); m.rotation.x += Math.sin(f * 30) * .02 * (1 - f); },
  tiembla: (m, f) => { m.rotation.x += Math.sin(f * 30) * .07 * (1 - f); m.rotation.z += Math.sin(f * 26) * .07 * (1 - f); },
  gira: (m, f) => { m.rotation.y += f * f * (3 - 2 * f) * Math.PI * 2; }, foto: (m, f) => { m.rotation.y += Math.sin(f * Math.PI * 2) * .3; },
  gaveta: (m, f) => { m.position.x -= Math.sin(f * Math.PI) * .28; }, cuerda: (m, f) => { m.rotation.x += f * f * (3 - 2 * f) * Math.PI * 2; },
};

/** Une las piezas con sus reacciones. `moviles` = { nombre: malla }, `tela` = { mover(barra, f) }, el resto son luces y carteles. */
export function crearObjetos({ mundo, moviles, tela, focos, brilla, aro, letrero, carteles, piloto, cintas, aspas }) {
  const sitio = new Map(Object.values(moviles).map(m => [m, { p: m.position.clone(), r: m.rotation.clone() }])), activos = new Map(), largo = new Map(), luz = focos.map(f => f.intensity), tubo = brilla.emissiveIntensity, ambiente = mundo.scene.environmentIntensity;
  const vuelve = m => { const s = sitio.get(m); m.position.copy(s.p); m.rotation.copy(s.r); m.scale.setScalar(1); };
  let P = INICIO, viento = 1, frio = 1, reloj = 0, destello = 0; const puerta = moviles.puertaBano, cortinas = [moviles.cortina1, moviles.cortina2];
  const metas = () => [P.bano ? .95 : 0, P.cortina1 ? .42 : 1, P.cortina2 ? .42 : 1];
  function mostrar(prendido, deUna = false) { // deUna: al empezar otra partida, todo salta a su sitio
    P = prendido; focos.forEach((f, i) => { f.intensity = P.luces ? luz[i] : 0; }); brilla.emissiveIntensity = P.luces ? tubo : .02; mundo.scene.environmentIntensity = ambiente * (P.luces ? 1 : .55);
    letrero.emissiveIntensity = P.letrero ? .55 : 0; letrero.color.setScalar(P.letrero ? 1 : .22); piloto.emissiveIntensity = P.aire ? 2 : 0; carteles[0].visible = P.abierto; carteles[1].visible = !P.abierto;
    if (!deUna) return; for (const k of activos.keys()) if (k.pieza) vuelve(moviles[k.pieza]); else tela.mover(k.barra, 1); activos.clear(); destello = 0; const [b, c1, c2] = metas(); puerta.rotation.y = b; cortinas[0].scale.z = c1; cortinas[1].scale.z = c2; viento = +P.abanico; frio = +P.aire;
  }
  let titila = false; const sacude = { bano: 0, cortina1: 0, cortina2: 0 }, hojas = { bano: puerta, cortina1: cortinas[0], cortina2: cortinas[1] };
  return { mostrar, titila(si) { if (titila && !si) mostrar(P); titila = si; },
    tocar(o, dura = 0) { largo.set(o, dura || o.dura || .8); if (o.puerta) sacude[o.puerta] = 1; if (o.gesto) activos.set(o, 0); if (o.gesto === 'foto') destello = 1; },
    cuadro(dt) { reloj += dt; if (titila && P.luces) { const k = .45 + .55 * (.5 + .5 * Math.sin(reloj * 9)); focos.forEach((f, i) => { f.intensity = luz[i] * k; }); brilla.emissiveIntensity = tubo * k; } // menos de dos pestañeos por segundo: no es un destello
 const [b, c1, c2] = metas();
      for (const [o, antes] of activos) { const f = antes + dt / largo.get(o); if (o.pieza) { vuelve(moviles[o.pieza]); if (f < 1) GESTOS[o.gesto](moviles[o.pieza], f); } else tela.mover(o.barra, Math.min(1, f)); if (f < 1) activos.set(o, f); else activos.delete(o); }
      puerta.rotation.y += angle(b - puerta.rotation.y) * (1 - Math.exp(-7 * dt)); cortinas[0].scale.z = damp(cortinas[0].scale.z, c1, 7, dt); cortinas[1].scale.z = damp(cortinas[1].scale.z, c2, 7, dt);
      for (const k in sacude) { sacude[k] = Math.max(0, sacude[k] - dt * 1.6); hojas[k].rotation.z = Math.sin(sacude[k] * 14) * .05 * sacude[k]; } // al tocarlas se mueven un poco
      viento = damp(viento, +P.abanico, 2, dt); aspas.rotation.z += dt * 14 * viento; frio = damp(frio, +P.aire, 3, dt); cintas.forEach((c, i) => { c.rotation.z = frio * (.75 + Math.sin(reloj * 9 + i * 1.7) * .22); });
      destello = Math.max(0, destello - dt * 2.5); aro.emissiveIntensity = (P.aro ? 3 : .03) + destello * 14; },
    /** Para las pruebas: números que cambian si el objeto reacciona. */
    huella(o) { if (o.barra !== undefined) return tela.huella(o.barra); if (o.pieza) { const m = moviles[o.pieza]; return [...m.position.toArray(), m.rotation.x, m.rotation.y, m.rotation.z, ...m.scale.toArray()]; } return { abanico: [viento], luces: [focos[0].intensity], aire: [frio], aro: [aro.emissiveIntensity], letrero: [letrero.emissiveIntensity], bano: [puerta.rotation.y, puerta.rotation.z], abierto: [+carteles[0].visible], cortina1: [cortinas[0].scale.z, cortinas[0].rotation.z], cortina2: [cortinas[1].scale.z, cortinas[1].rotation.z] }[o.cambia ?? o.puerta]; } };
}
