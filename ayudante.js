// ayudante.js: Yari, la asistente que se contrata por día. Se para en la caja y cobra lo sencillo; lo que hay que decidir se lo deja a Viky.
import { angle } from './motor/mate.js';
import { VECINOS } from './charlas.js';
import { dinero } from './precio.js';

const PUERTA = [3, -7.5], SITIO = [-4.4, -1.3];
export function ponerAyudante(n, N) {
  const A = N.ayudante; n.ayuda = null; n.sueldos = 0;
  /** ¿Lo puede cobrar ella? Comprar ropa, quejas y mesas son cosa de Viky; sin luz, la tarjeta también. */
  n.sencillo = c => (c.tipo === 'compra' || c.tipo === 'vale') && !(n.sinLuz && c.tarjeta);
  /** Quien necesita a Viky en la caja. Con Yari ahí, solo cuentan los que piden decidir. */
  n.esperan = () => { const l = n.fila.filter(c => c.enFila); return n.ayuda?.lista ? l.filter(c => !n.sencillo(c)) : l; };
  n.contratar = () => { if (n.ayuda || n.fase === 'cerrada') return null; const si = n.caja >= A.cuesta; return { si, boton: 'Contratar', t: si ? `Contratar a Yari por hoy · ${dinero(A.cuesta)}` : `Contratar a Yari cuesta ${dinero(A.cuesta)}: no alcanza`, hacer: () => { if (n.ayuda || n.caja < A.cuesta) return 'No alcanza para contratar'; n.mueve('yari', -A.cuesta); n.sueldos += A.cuesta;
    n.ayuda = { id: 'yari', quien: VECINOS.length, nombre: 'Yari', persona: 'yari', tipo: 'ayuda', estado: 'ayuda', x: PUERTA[0], z: PUERTA[1], rumbo: 0, velocidad: 0, pieza: null, dice: '', hablando: 0, lista: false, t: A.tarda, campo: null }; habla('¡Llegué! Yo cobro'); return 'Yari cobra. A ti te tocan las decisiones'; } }; };
  const habla = t => { const y = n.ayuda; y.dice = t; y.hablando = 1.6 + t.length * .045; n.voces.push({ voz: 315, largo: t.length }); };
  n.pasoAyudante = (h, camino) => { const y = n.ayuda; if (!y) return; if (y.hablando > 0 && (y.hablando -= h) <= 0) y.dice = '';
    if (!y.lista) { y.campo ??= camino.hacia(...SITIO); const d = camino.rumbo(y.campo, y.x, y.z); y.velocidad = d ? 2.2 : 0; if (d) { y.x += d[0] * 2.2 * h; y.z += d[1] * 2.2 * h; y.rumbo += angle(Math.atan2(d[0], d[1]) - y.rumbo) * Math.min(1, h * 9); } else y.lista = true; return; }
    y.rumbo += angle(Math.PI / 2 - y.rumbo) * Math.min(1, h * 8); const l = n.fila.filter(c => c.enFila && n.decide?.cliente !== c), c = l.find(n.sencillo), pide = l.find(c => !n.sencillo(c) && !c.avisado);
    if (pide) { pide.avisado = true; habla(`Viky, ${pide.nombre} te necesita`); }
    if (!c) { y.t = A.tarda; return; } if ((y.t -= h) > 0) return; y.t = A.tarda; n.cobraYari(c); };
}
