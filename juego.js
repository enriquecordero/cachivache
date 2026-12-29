// Copyright (c) 2026 Enrique Rocha (@soyenriquerocha)
// SPDX-License-Identifier: MIT
// juego.js: une pantallas, reloj, cámara y sonido. Las reglas viven en nivel.js y los números en parametros.js.
import { crearMundo } from './motor/mundo.js';
import { angle } from './motor/mate.js';
import { crearEntrada } from './motor/entrada.js';
import { crearSonido } from './motor/sonido.js';
import { crearAmbiente } from './ambiente.js';
import { crearAviso, crearPantallas } from './motor/pantallas.js';
import { crearGuardado } from './motor/guardado.js';
import { crearCamaraTienda } from './camara-tienda.js';
import { crearLugar, crearNivel } from './nivel.js';
import { crearTablero } from './tablero.js';
import { dinero } from './precio.js';
import { cargarModelos } from './modelos.js';
import { VECINOS } from './charlas.js';
import { ASPECTOS } from './aspectos.js';
import { AIRE } from './luz-fina.js';
import { PARAMETROS as P } from './parametros.js';

const $ = id => document.getElementById(id), lienzo = $('vista'), guardado = crearGuardado('secondhands');
const ajustes = { musica: .5, ambiente: .8, efectos: .9, ...guardado.cargar('ajustes', {}) };
const aspecto = ASPECTOS[0]; await cargarModelos(VECINOS.map(v => v.id));
const mundo = crearMundo(lienzo, { palette: aspecto.paleta, aire: AIRE }), lugar = crearLugar(mundo, aspecto), entrada = crearEntrada(lienzo, { mirar: true, botones: [{ accion: 'saltar', texto: 'Bolsa' }, { accion: 'usar', texto: 'Usar' }] }), sonido = crearSonido(ajustes), avisar = crearAviso($('aviso')), camara = crearCamaraTienda(mundo, lugar.muros), ambiente = crearAmbiente(sonido);
let nivel = null, semilla = 1, giro = 0, inclina = 0, miro = 0, junto = 0, frente = 0; const COMPU = lugar.estaciones.find(o => o.id === 'compu'); // miro: segundos que faltan para que la cámara vuelva sola

function empezar(s = semilla) { semilla = s; nivel?.desmontar(); nivel = crearNivel(mundo, lugar, { semilla, avisar, sonido }); inclina = miro = 0; camara.cortar(nivel.quien, giro = nivel.quien.rumbo); }
empezar(); const tablero = crearTablero(mundo, i => nivel.elegir(i));
/** Pantalla del final: qué pasó, cómo quedó la caja y la mejor semana guardada. */
function terminar() { const n = nivel.negocio, gana = nivel.resultado === 'gana', queda = Math.round(n.caja - n.vales), mejor = guardado.cargar('mejor', null); if (gana && (mejor === null || queda > mejor)) guardado.guardar('mejor', queda); $('t-fin').textContent = gana ? 'La tienda ya es rentable' : n.dia < 5 || n.motivo.startsWith('No') ? 'La tienda quebró' : 'La semana no dejó ganancia'; $('resumen').textContent = `${n.cuento.cierre()} ${n.motivo} Vendiste ${n.vendidas} piezas${n.perdidos ? ` y ${n.perdidos === 1 ? 'una persona se cansó' : `${n.perdidos} personas se cansaron`} de esperar` : ' y nadie se cansó de esperar'}.${gana ? mejor !== null && queda <= mejor ? ` Tu mejor semana: ${dinero(mejor)}.` : ' Es tu mejor semana.' : ''}`; pantallas.ir('fin'); }

const pantallas = crearPantallas({ alCambiar(a, antes) {
  entrada.activa = a === 'jugando'; entrada.soltarTodo(); sonido.silencio(a === 'pausa');
  if (a === 'jugando') { sonido.iniciar(); sonido.musica(P.musica); if (antes === 'titulo' || antes === 'fin') empezar(antes === 'fin' ? semilla + 1 : semilla); lienzo.focus({ preventScroll: true }); }
  if (a === 'fin') sonido.pararMusica();
} });
$('pausar').onclick = () => pantallas.ir('pausa'); $('otra').onclick = () => pantallas.ir('jugando'); $('reiniciar').onclick = () => { empezar(); pantallas.ir('jugando'); }; $('volver').onclick = () => pantallas.volver();
for (const n of document.querySelectorAll('[data-ajuste]')) { const k = n.dataset.ajuste; n.value = ajustes[k]; n.addEventListener('input', () => { ajustes[k] = +n.value; sonido.volumen(k, ajustes[k]); guardado.guardar('ajustes', ajustes); }); }
document.addEventListener('visibilitychange', () => { if (document.hidden && pantallas.jugando) pantallas.ir('pausa'); });
// Teclas de quien construye: 0 apaga todas las capas, 1 a 9 cambian una. Se quitan con ?final en la dirección.
if (!true) addEventListener('keydown', e => { if (!globalThis.__juego) return; const n = /^Digit(\d)$/.exec(e.code)?.[1]; if (n === undefined || e.target.closest?.('input')) return; if (n === '0') return avisar(mundo.capas.plana() ? 'Versión plana' : 'Capas prendidas'); const c = [...mundo.capas.lista.values()][n - 1]; if (c) avisar(`${c.nombre}: ${mundo.capas.poner(c.id) ? 'sí' : 'no'}`); });

mundo.correr({ semilla, entrada, hz: 120,
  paso(h) { const e = entrada.leer(); if (e.pulso('pausa')) pantallas.ir(pantallas.jugando ? 'pausa' : pantallas.es('pausa') ? 'jugando' : pantallas.actual); if (!pantallas.jugando) return; if (e.miraX || e.miraY) { giro -= e.miraX * P.mirada.raton; inclina = Math.max(-.5, Math.min(.9, inclina + e.miraY * P.mirada.sube)); miro = P.mirada.espera; } else miro = Math.max(0, miro - h); nivel.camara = giro; nivel.paso(h, e); if (nivel.resultado) terminar(); },
  cuadro(dt, alfa) { const q = nivel.quien; nivel.cuadro(dt, alfa); const dif = angle(q.rumbo - giro); if (pantallas.jugando && !miro && !nivel.usando && !nivel.negocio.decide) giro += dif * (1 - Math.exp(-dt * 1.5)) * Math.min(1, Math.hypot(q.vx, q.vz) / 3) * Math.max(0, .35 + .65 * Math.cos(dif)); if (pantallas.jugando && !miro && !nivel.negocio.decide) giro += camara.salida(giro, P.camara) * Math.min(dt, .05) * 1.7; const trato = nivel.negocio.decide, espera = nivel.cerca?.id === 'mostrador' && !miro && !trato && Math.hypot(q.vx, q.vz) < .3 ? nivel.negocio.primero() : null, con = trato?.cliente ?? espera; /* quieta en la caja: la cámara busca a quien espera */ junto += ((con ? 1 : 0) - junto) * (1 - Math.exp(-5 * dt)); if (con && pantallas.jugando) giro += angle(Math.atan2(con.x - q.x, con.z - q.z) + .5 - giro) * (1 - Math.exp(-4 * dt)); camara.seguir(q, giro, { ...P.camara, distancia: P.camara.distancia * (1 - .22 * junto), adelante: P.camara.adelante * (1 - .3 * junto), mira: P.camara.mira + .12 * junto, inclina }, dt); frente += ((trato?.compu ? 1 : 0) - frente) * (1 - Math.exp(-6 * dt)); camara.frente([COMPU.x + .05, 1.36, COMPU.z - .82], [COMPU.x - (innerWidth > 760 ? .42 : 0), innerWidth > 760 ? .95 : .62, COMPU.z + .1], frente); nivel.verViky(frente < .5); mundo.sombraEn({ x: 0, y: 0, z: 0 });
    ambiente.cuadro(nivel, lugar, dt, pantallas.jugando); tablero.cuadro(nivel, entrada.con, dt, pantallas.jugando); },
  estado: () => ({ pantalla: pantallas.actual, ...nivel.estado() }), reiniciar(s) { empezar(s); if (!pantallas.jugando) pantallas.ir('jugando'); empezar(s); } });
if (globalThis.__juego) globalThis.__juego.lugar = lugar; // para medir pasillos desde las pruebas
await mundo.lista(); $('carga').remove(); $('controles').textContent = entrada.con === 'dedo' ? 'Camina con la palanca, toca Usar y arrastra el dedo para mirar.' : 'Camina con WASD o las flechas. Usa las cosas y habla con E. Espacio carga una bolsa entera. Arrastra el ratón para mirar.';
