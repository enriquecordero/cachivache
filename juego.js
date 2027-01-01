// Copyright (c) 2026 Enrique Rocha (@soyenriquerocha)
// SPDX-License-Identifier: MIT
// juego.js: une pantallas, reloj, cámara y sonido. Las reglas viven en nivel.js y los números en parametros.js.
import { falto, paraLaProxima } from './consejos.js';
import { crearMundo } from './motor/mundo.js';
import { angle } from './motor/mate.js';
import { crearEntrada } from './motor/entrada.js';
import { crearSonido } from './motor/sonido.js';
import { crearAmbiente } from './ambiente.js';
import { repasar } from './lista.js';
import { crearAviso, crearPantallas } from './motor/pantallas.js';
import { crearGuardado } from './motor/guardado.js';
import { crearCamaraTienda } from './camara-tienda.js';
import { crearLugar, crearNivel } from './nivel.js';
import { crearTablero } from './tablero.js';
import { crearMenus } from './menus.js';
import { dinero } from './precio.js';
import { cargarModelos } from './modelos.js';
import { VECINOS, YARI } from './charlas.js';
import { ASPECTOS } from './aspectos.js';
import { AIRE } from './luz-fina.js';
import { crearCampana } from './semanas.js';
import { crearPantallaSemanas } from './pantalla-semanas.js';
import { PARAMETROS as P } from './parametros.js';

const $ = id => document.getElementById(id), lienzo = $('vista'), guardado = crearGuardado('secondhands');
const ajustes = { musica: .5, ambiente: .8, efectos: .9, lecciones: true, rapido: false, menosMovimiento: matchMedia('(prefers-reduced-motion: reduce)').matches, ...guardado.cargar('ajustes', {}) };
const aspecto = ASPECTOS[0]; await cargarModelos([...VECINOS, YARI].map(v => v.id));
const mundo = crearMundo(lienzo, { palette: aspecto.paleta, aire: AIRE }), lugar = crearLugar(mundo, aspecto), entrada = crearEntrada(lienzo, { mirar: true, botones: [{ accion: 'saltar', texto: 'Más' }, { accion: 'usar', texto: 'Usar' }] }), sonido = crearSonido(ajustes), avisar = crearAviso($('aviso')), camara = crearCamaraTienda(mundo, lugar.muros, () => lugar.amplio), campana = crearCampana(guardado), ambiente = crearAmbiente(sonido);
let portada = true, nivel = null, semilla = campana.semilla, giro = 0, inclina = 0, miro = 0, junto = 0, frente = 0; const COMPU = lugar.estaciones.find(o => o.id === 'compu'); // miro: segundos que faltan para que la cámara vuelva sola

/** Quien termina o salta las lecciones no las vuelve a ver, salvo que las prenda en Ajustes. */
function ajustar(k, v) { ajustes[k] = v; guardado.guardar('ajustes', ajustes); for (const n of document.querySelectorAll(`[data-ajuste=${k}]`)) n.checked = v; }
function empezar(s = semilla, lecciones = false, sigue = false) { semilla = s; nivel?.desmontar(); nivel = crearNivel(mundo, lugar, { semilla, campana, sigue, alDia: n => campana.guardarDia(n), avisar, sonido, lecciones, calma: () => !ajustes.rapido, alAprender: () => ajustar('lecciones', false) }); inclina = miro = 0; camara.cortar(nivel.quien, giro = nivel.quien.rumbo); }
/** Menos movimiento: sin acercar la cámara al hablar, sin polvo, sin pestañeos y sin señales que giran. */
const calmar = () => { mundo.calma = ajustes.menosMovimiento; document.body.classList.toggle('calma', mundo.calma); }; calmar();
empezar(); const tablero = crearTablero(mundo, i => nivel.elegir(i), () => nivel.negocio.soltarTrato(), k => { if (nivel.negocio.decide?.compu) nivel.negocio.compu(k); });
/** Pantalla del final: qué pasó, cómo quedó la caja y la mejor semana guardada. */
function terminar() { const n = nivel.negocio, gana = nivel.resultado === 'gana', queda = Math.round(n.caja - n.vales), mejor = guardado.cargar('mejor', null); const cual = campana.semana, guardo = gana ? campana.gano(n) : 0; if (!gana) campana.perdio(n); if (gana && (mejor === null || queda > mejor)) guardado.guardar('mejor', queda); $('t-fin').textContent = gana ? cual > 1 ? `Ganaste la semana ${cual}` : 'La tienda ya es rentable' : n.dia < 5 || n.motivo.startsWith('No') ? 'La tienda quebró' : 'La semana no dejó ganancia'; $('resumen').textContent = `${n.cuento.cierre()} ${n.motivo} Vendiste ${n.vendidas} piezas${n.perdidos ? ` y ${n.perdidos === 1 ? 'una persona se cansó' : `${n.perdidos} personas se cansaron`} de esperar` : ' y nadie se cansó de esperar'}.${gana ? ` ${dinero(guardo)} pasan a tus ahorros: ya tienes ${dinero(campana.ahorros)}.` : ''}${gana ? mejor !== null && queda <= mejor ? ` Tu mejor semana: ${dinero(mejor)}.` : ' Es tu mejor semana.' : n.quiebra ? '' : ` Te faltaron ${dinero(falto(n, P.negocio))} para ganar.`}`; $('proxima').hidden = gana; $('proxima').querySelector('ul').replaceChildren(...(gana ? [] : paraLaProxima(n, P.negocio)).map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); for (const [i, f] of (gana ? [523, 659, 784, 1047] : [392, 330, 262]).entries()) sonido.nota(f, { nivel: .12, dura: gana ? 1.2 : 1.6, retraso: i * (gana ? .13 : .3), tipo: 'triangle' }); $('otra').disabled = true; $('otra').textContent = gana ? 'Mejorar la tienda' : cual > 1 ? `Repetir la semana ${cual}` : 'Jugar otra vez'; $('otra').dataset.a = gana ? 'mejoras' : 'jugando'; if (!gana) $('resumen').textContent += ' Si repites, vuelves al lunes con la ropa que tenías ese día.'; $('fin-mejoras').hidden = gana || cual < 2; pantallas.ir('fin'); setTimeout(() => { $('otra').disabled = false; if (pantallas.es('fin')) $('otra').focus({ preventScroll: true }); }, 1200); } // un momento para leer: quien venía apretando teclas no se salta el resultado

const OTRA = $('reiniciar').textContent;
/** En el inicio se ve la mejor semana guardada, si hay. */
function recordar() { const m = guardado.cargar('mejor', null); $('mejor').hidden = m === null; if (m !== null) $('mejor').textContent = `Tu mejor semana: ${dinero(m)}`; }
/** Al comprar, la tienda de atrás cambia en el momento. */
const semanas = crearPantallaSemanas(campana, { alComprar: m => { lugar.mejorar(campana.mejoras); avisar(`${m.nombre}: ya es tuyo`); for (const [i, f] of [523, 784, 1047].entries()) sonido.nota(f, { nivel: .1, dura: .6, retraso: i * .1, tipo: 'triangle' }); }, alBorrar: () => { empezar(campana.semilla); recordar(); semanas.inicio(); $('jugar').focus({ preventScroll: true }); } });
const pantallas = crearPantallas({ alCambiar(a, antes) {
  if (a === 'titulo') portada = true; if (a === 'jugando') portada = false;
  entrada.activa = a === 'jugando'; entrada.soltarTodo(); sonido.silencio(a === 'pausa');
  if (a === 'jugando') { sonido.iniciar(); if (['titulo', 'fin', 'mejoras'].includes(antes)) { sonido.musica(P.musica); if (antes !== 'titulo') campana.soltarDia(); empezar(campana.semilla, ajustes.lecciones && !campana.foto, true); } lienzo.focus({ preventScroll: true }); }
  if (a === 'fin') sonido.pararMusica();
  if (campana.ajena && (a === 'titulo' || a === 'mejoras')) { campana.leer(); semilla = campana.semilla; lugar.mejorar(campana.mejoras); } if (a === 'titulo') { recordar(); semanas.inicio(); } if (a === 'mejoras') semanas.pinta(); if (a === 'pausa') $('t-pausa').textContent = `En pausa${campana.semana > 1 ? ` · semana ${campana.semana}` : ''}${campana.ajena ? ' · se guarda en la otra pestaña' : ''}`; if (a === 'pausa') repasar(nivel); if (a === 'pausa') $('reiniciar').textContent = OTRA;
} });
addEventListener('storage', e => { if (!e.key?.endsWith(':campana') ) return; if (!['titulo', 'fin', 'mejoras'].some(pantallas.es)) { /* también Ajustes o Ayuda abiertos desde Pausa */ if (!campana.ajena && (pantallas.jugando || pantallas.es('pausa'))) avisar('La tienda se abrió en otra pestaña y se guarda allá. Para seguir aquí, recarga.'); campana.ceder(); return; } campana.leer(); lugar.mejorar(campana.mejoras); semanas.inicio(); semanas.pinta(); });
$('pausar').onclick = () => pantallas.ir('pausa'); $('otra').onclick = e => pantallas.ir(e.currentTarget.dataset.a); let pregunte = 0; $('reiniciar').onclick = e => { if (e.currentTarget.textContent === OTRA) { e.currentTarget.textContent = 'Sí, perder esta semana'; pregunte = e.timeStamp; return; } if (e.timeStamp - pregunte < 700) return; /* un doble clic no cuenta como respuesta */ campana.soltarDia(); empezar(campana.semilla, ajustes.lecciones); pantallas.ir('jugando'); }; for (const b of document.querySelectorAll('.volver')) b.onclick = () => pantallas.volver();
const menus = crearMenus(pantallas, { atras: { ayuda: pantallas.volver, ajustes: pantallas.volver, creditos: pantallas.volver, mejoras: () => pantallas.ir('titulo') }, alTocar: () => sonido.nota(560, { nivel: .05, dura: .2 }) });
for (const n of document.querySelectorAll('[data-ajuste]')) { const k = n.dataset.ajuste, si = n.type === 'checkbox'; if (si) n.checked = ajustes[k]; else n.value = ajustes[k]; n.addEventListener('input', () => { ajustes[k] = si ? n.checked : +n.value; if (si) { ajustar(k, n.checked); calmar(); } else sonido.volumen(k, ajustes[k]); guardado.guardar('ajustes', ajustes); }); }
const saltar = () => { if (!nivel.leccion.numero) return; nivel.leccion.saltar(); ajustar('lecciones', false); avisar('Puedes leer «Qué puedo hacer» en Pausa'); lienzo.focus({ preventScroll: true }); }; $('saltar').onclick = saltar; addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && pantallas.jugando) saltar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && pantallas.jugando) pantallas.ir('pausa'); });
// Teclas de quien construye: 0 apaga todas las capas, 1 a 9 cambian una. Se quitan con ?final en la dirección.
if (!true) addEventListener('keydown', e => { if (!globalThis.__juego) return; const n = /^Digit(\d)$/.exec(e.code)?.[1]; if (n === undefined || e.target.closest?.('input')) return; if (n === '0') return avisar(mundo.capas.plana() ? 'Versión plana' : 'Capas prendidas'); const c = [...mundo.capas.lista.values()][n - 1]; if (c) avisar(`${c.nombre}: ${mundo.capas.poner(c.id) ? 'sí' : 'no'}`); });

/** Portada: Viky y MR de frente. En pantalla ancha quedan a la derecha del cuadro; en el teléfono parado, arriba. */
function retrato(q) { const c = mundo.camera, ancho = innerWidth > innerHeight, a = q.rumbo - .12, s = Math.sin(a), k = Math.cos(a), d = ancho ? 2.05 : 2.5, l = ancho ? -.62 : -.12; c.position.set(q.x + s * d, 1.25, q.z + k * d); c.lookAt(q.x + k * l, ancho ? .92 : .42, q.z - s * l); c.updateMatrixWorld(); }

mundo.correr({ semilla, entrada, hz: 120,
  paso(h) { const e = entrada.leer(); if (e.pulso('pausa')) pantallas.ir(pantallas.jugando ? 'pausa' : pantallas.es('pausa') ? 'jugando' : pantallas.actual); if (!pantallas.jugando) return; if (e.miraX || e.miraY) { giro -= e.miraX * P.mirada.raton; inclina = Math.max(-.5, Math.min(.9, inclina + e.miraY * P.mirada.sube)); miro = P.mirada.espera; } else miro = Math.max(0, miro - h); nivel.camara = giro; nivel.paso(h, e); if (nivel.resultado) terminar(); },
  cuadro(dt, alfa) { const q = nivel.quien; nivel.cuadro(dt, alfa); const dif = angle(q.rumbo - giro); if (pantallas.jugando && !miro && !nivel.usando && !nivel.negocio.decide) giro += dif * (1 - Math.exp(-dt * 1.5)) * Math.min(1, Math.hypot(q.vx, q.vz) / 3) * Math.max(0, .35 + .65 * Math.cos(dif)); if (pantallas.jugando && !miro && !nivel.negocio.decide) giro += camara.salida(giro, P.camara) * Math.min(dt, .05) * 1.7; const trato = nivel.negocio.decide, espera = nivel.cerca?.id === 'mostrador' && !miro && !trato && Math.hypot(q.vx, q.vz) < .3 ? nivel.negocio.primero() : null, con = trato?.cliente ?? espera; /* quieta en la caja: la cámara busca a quien espera */ junto += ((con && !mundo.calma ? 1 : 0) - junto) * (1 - Math.exp(-5 * dt)); if (con && pantallas.jugando) giro += angle(Math.atan2(con.x - q.x, con.z - q.z) + .5 - giro) * (1 - Math.exp(-4 * dt)); camara.seguir(q, giro, { ...P.camara, distancia: P.camara.distancia * (1 - .22 * junto), adelante: P.camara.adelante * (1 - .3 * junto), mira: P.camara.mira + .12 * junto, inclina }, dt); frente += ((trato?.compu ? 1 : 0) - frente) * (mundo.calma ? 1 : 1 - Math.exp(-6 * dt)); camara.frente([COMPU.x + .05, 1.36, COMPU.z - .82], [COMPU.x - (innerWidth > 760 ? .42 : 0), innerWidth > 760 ? .95 : .62, COMPU.z + .1], frente); nivel.verViky(frente < .5); if (portada) retrato(q); mundo.sombraEn({ x: 0, y: 0, z: 0 });
    menus.cuadro(); ambiente.cuadro(nivel, lugar, dt, pantallas.jugando); tablero.cuadro(nivel, entrada.con, dt, pantallas.jugando); },
  estado: () => ({ pantalla: pantallas.actual, ...nivel.estado() }), reiniciar(s) { empezar(s); if (!pantallas.jugando) pantallas.ir('jugando'); empezar(s); } });
if (globalThis.__juego) Object.defineProperties(globalThis.__juego, { lugar: { value: lugar }, nivel: { get: () => nivel }, sonido: { value: sonido }, campana: { value: campana } }); // para medir desde las pruebas
await mundo.lista(); $('carga').remove(); for (const n of document.querySelectorAll('.controles')) n.textContent = entrada.con === 'dedo' ? 'Camina con la palanca, toca Usar y arrastra el dedo para mirar.' : 'Camina con WASD o las flechas. Usa las cosas y habla con E. Espacio hace la segunda opción, cuando la hay. Arrastra el ratón para mirar.';
