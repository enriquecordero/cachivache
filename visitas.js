// visitas.js: el baño y los probadores. Quién entra, cuánto tarda y qué pasa al salir. No dibuja: la puerta y las cortinas siguen a quien está adentro.
import { angle } from './motor/mate.js';

/** ante: dónde se para la gente frente a la puerta; dentro: dónde queda; puerta: lo que se cierra mientras hay alguien. */
export const CUARTOS = [
  { id: 'probadores0', puerta: 'cortina1', ante: [4.3, 4.08], dentro: [5.2, 4.08] },
  { id: 'probadores1', puerta: 'cortina2', ante: [4.3, 5.33], dentro: [5.2, 5.33] },
  { id: 'bano', puerta: 'bano', ante: [-3.8, 3.3], dentro: [-4.95, 3.45] },
];
export function ponerVisitas(n, N, on, lista) {
  const z = n.z, V = N.visitas; Object.assign(n, { bano: { usos: 0, total: 0, sucio: () => n.bano.usos >= V.aguanta }, probados: 0, llevados: 0, atendidos: 0 }, n.deAntes); if (n.banoAntes) Object.assign(n.bano, n.banoAntes); /* al volver a un día guardado */
  const vacio = q => !lista.some(c => c.cuarto === q), camina = (c, [x, y], h) => { const a = x - c.x, b = y - c.z, l = Math.hypot(a, b), p = c.prisa * h; if (l <= p) { c.x = x; c.z = y; c.velocidad = 0; return true; } c.x += a / l * p; c.z += b / l * p; c.velocidad = c.prisa; c.rumbo += angle(Math.atan2(a, b) - c.rumbo) * Math.min(1, h * 9); return false; };
  /** Quién se está midiendo ropa ahora en ese probador, o quién está en el baño. */
  n.enCuarto = id => lista.find(c => c.cuarto?.id === id && c.adentro) ?? null;
  /** Viky le pregunta cómo le queda: se decide y se lo lleva. */
  n.preguntar = c => { if (!c.adentro || c.atendido) return 'Ya salió'; c.atendido = true; c.t = Math.min(c.t, .9); n.atendidos++; c.di('queda'); return `${c.nombre} se lo lleva`; };
  n.limpiarBano = () => { n.bano.usos = 0; n.fama = Math.min(1.4, n.fama + V.limpio); return 'Quedó limpio. La gente lo agradece'; };
  return {
    /** Quien duda entre llevársela o no, se la mide si hay un probador vacío. */
    probador: () => CUARTOS.find(q => q.id !== 'bano' && vacio(q)) ?? null,
    /** Quien ya se iba con las manos vacías a veces pide el baño, y al salir mira otra vez. */
    bano: (llega = false) => { const q = CUARTOS[2]; return n.averia?.tipo !== 'bano' && !n.bano.sucio() && vacio(q) && (llega || z() < V.bano) ? q : null; },
    sale: c => { c.cuarto = null; c.adentro = false; },
    /** Entra, se queda un rato y sale. Devuelve true al terminar. */
    paso(c, h) { const q = c.cuarto;
      if (c.etapa === 0) { if (camina(c, q.dentro, h)) { c.etapa = 1; c.adentro = true; c.t = q.id === 'bano' ? V.tardaBano : V.tarda; } return false; }
      if (c.etapa === 1) { c.velocidad = 0; c.rumbo += angle((q.id === 'bano' ? Math.PI / 2 : -Math.PI / 2) - c.rumbo) * Math.min(1, h * 6); if ((c.t -= h) <= 0) { c.etapa = 2; c.t = .35; c.adentro = false; } return false; }
      if (c.t > 0) { c.t -= h; return false; } return camina(c, q.ante, h); },
    seQueda: c => c.atendido || c.seguro || z() < V.queda,
    /** La puerta y las cortinas: cerradas solo mientras hay alguien. */
    puertas() { for (const q of CUARTOS) { const abierta = !lista.some(c => c.cuarto === q && c.adentro); if (on[q.puerta] !== abierta) { on[q.puerta] = abierta; n.cambiosLuz++; } } } };
}
