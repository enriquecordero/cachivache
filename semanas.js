// semanas.js: lo que dura de una semana a otra. Qué semana toca, los ahorros, las mejoras compradas y la ropa que quedó. No dibuja nada.
import { PARAMETROS as P } from './parametros.js';

/** En el orden en que se abren. Semana y precio están en parametros.js. `hace` es lo que se lee en la tarjeta. */
export const MEJORAS = [
  { id: 'perchero', nombre: 'Perchero nuevo', hace: 'Caben 12 piezas más, cerca de la trastienda. Sale la mesa de doblar. Te donan un poco más.' },
  { id: 'tablilla', nombre: 'Otra tablilla', hace: 'El almacén pasa de 24 a 36 piezas.' },
  { id: 'yari', nombre: 'Yari fija', hace: 'Llega sola cada mañana y cobra $8 al día en vez de $12.' },
  { id: 'salon', nombre: 'El local de al lado', hace: 'Se tumba la pared: tres percheros más, 36 piezas. Te donan más, y más ropa de marca. La renta sube $10.' },
  { id: 'lavadoras', nombre: 'Lavadoras rápidas', hace: 'Cada lavada tarda 8 segundos en vez de 14.' },
  { id: 'pedidos', nombre: 'Estación de pedidos', hace: 'En línea caben 7 piezas a la vez en vez de 4.' },
  { id: 'aire', nombre: 'Aire nuevo', hace: 'No se daña más y gasta menos luz.' },
];
const S = P.semanas; for (const m of MEJORAS) [m.semana, m.precio] = S.mejoras[m.id];
export const CERO = () => ({ semana: 1, semilla: 1, ahorros: 0, mejoras: [], queda: null, foto: null, puntajes: [] });
const sano = c => !!c && Number.isInteger(c.semana) && c.semana > 0 && Number.isFinite(c.ahorros) && Array.isArray(c.mejoras);

/** Los números de esta semana, según cuál es y qué compraste. */
export function ajustar(N, { semana, mejoras }) {
  const hay = k => mejoras.includes(k), k = Math.min(S.tope, semana - 1), R = { ...N, semana, percheros: [hay('perchero'), ...Array(3).fill(hay('salon'))] };
  R.cada = N.cada * (1 - S.gente * k); if (hay('salon')) R.marca = S.salon.marca; R.paciencia = N.paciencia + S.paciencia * k;
  R.donacion = N.donacion + (hay('perchero') ? S.dona : 0) + (hay('salon') ? S.salon.dona : 0);
  if (hay('tablilla')) R.almacen = S.almacen; if (hay('lavadoras')) R.lavado = S.lavado; if (hay('pedidos')) R.cupoLinea = S.cupoLinea;
  R.renta = N.renta + S.renta * k + (hay('salon') ? S.salon.renta : 0); if (hay('aire')) { R.gasto = { ...N.gasto, aire: S.gastoAire }; R.aireNuevo = true; }
  if (hay('yari')) R.ayudante = { ...N.ayudante, cuesta: S.yari, fija: true };
  return R;
}

/** La cuenta larga. Se guarda sola en el navegador cada vez que cambia. */
export function crearCampana(guardado) {
  let c, ajena = false; const guarda = () => { if (!ajena) guardado.guardar('campana', c); }, anota = (n, gano) => { c.foto = null; c.puntajes = [...c.puntajes, { semana: c.semana, gano, quedo: Math.round(n.caja - n.vales), vendidas: n.vendidas }].slice(-12); };
  const leer = () => { ajena = false; c = guardado.cargar('campana', null);
  if (sano(c)) { const l = Array.isArray, ropa = q => !!q && [q.perchas, q.vitrina, q.almacen, q.bolsa].every(l) && q.perchas.every(l), f = c.foto?.sigue; c = { ...CERO(), ...c, mejoras: c.mejoras.filter(k => MEJORAS.some(m => m.id === k)), queda: ropa(c.queda) ? c.queda : null, foto: ropa(c.foto) && Number.isInteger(f?.dia) && l(f.dias) && l(f.vendidasPor) && l(f.maquinas) ? c.foto : null, puntajes: l(c.puntajes) ? c.puntajes : [] }; /* lo que venga roto se suelta y lo demás se queda */ } else { const mejor = guardado.cargar('mejor', null); c = CERO(); if (Number.isFinite(mejor) && mejor > P.negocio.caja) Object.assign(c, { semana: 2, semilla: 2, ahorros: mejor - P.negocio.caja }); } }; leer(); // quien ya ganó antes de que hubiera semanas empieza en la 2 con lo que ganó
  return { /** Otra pestaña guardó algo: se lee otra vez, para no pisarlo. */ leer, /** La partida se siguió en otra pestaña: esta deja de guardar hasta que se lea otra vez. */ ceder() { ajena = true; }, get ajena() { return ajena; }, get semana() { return c.semana; }, get semilla() { return c.semilla; }, get ahorros() { return c.ahorros; }, get mejoras() { return [...c.mejoras]; }, get queda() { return c.queda; }, get foto() { return c.foto; }, /** Un renglón por semana jugada, la última al final: { semana, gano, quedo, vendidas } */ get puntajes() { return [...c.puntajes]; },
    /** Cada mañana: si cierra la página, vuelve a este día. */
    guardarDia(n) { c.foto = n.foto(); guarda(); }, /** «Empezar de nuevo» olvida el día guardado. */ soltarDia() { if (c.foto) { c.foto = null; guarda(); } },
    /** comprada, abierta (se puede comprar ya), falta (dólares que faltan) */
    estado: m => ({ comprada: c.mejoras.includes(m.id), abierta: c.semana >= m.semana, falta: Math.max(0, m.precio - c.ahorros) }),
    comprar(id) { const m = MEJORAS.find(m => m.id === id), e = m && this.estado(m); if (!e || e.comprada || !e.abierta || e.falta) return false; c.ahorros -= m.precio; c.mejoras.push(id); guarda(); return true; },
    /** Ganaste: lo que pasa de la caja inicial va a los ahorros y la ropa se queda. Devuelve cuánto se guardó. */
    gano(n) { const v = Math.max(0, Math.round(n.caja - n.vales) - P.negocio.caja); anota(n, true); c.ahorros += v; c.semana++; c.semilla++; c.queda = n.loQueQueda(); guarda(); return v; },
    /** Perdiste: se repite la semana, con otra gente. Ahorros y mejoras siguen ahí. */
    perdio(n) { anota(n, false); c.semilla++; guarda(); },
    deCero() { guardado.borrar('mejor'); c = CERO(); guarda(); }, poner(o) { c = { ...CERO(), ...o }; } };
}
