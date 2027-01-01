// reposteria.js: los dulces que Viky hornea en su casa. Cada mañana llegan servidos en su mesa y se venden solos: la gente deja el dinero en la lata.
import { random } from './motor/mate.js';
import { dinero } from './precio.js';

// gente y calma: lo que cambia en la tienda el día que horneaste doble de eso, mientras quede. Se multiplican, como en las mesas rentadas.
export const DULCES = {
  galletas: { uno: 'una galleta', varias: 'galletas', calma: .82, nota: 'La fila espera con más calma' },
  roles: { uno: 'un rol de canela', varias: 'roles de canela', gente: .9, nota: 'El olor llama más gente' },
  bizcocho: { uno: 'un pedazo de bizcocho', varias: 'bizcocho', nota: 'Es lo que más deja' },
};
export const MESA = { x: 9.45, z: -5.6 }; // pegada a la pared del salón nuevo, de frente a quien entra

export function ponerReposteria(n, N, semilla) {
  const H = N.horno, z = random(semilla * 613 + 29), K = Object.keys(DULCES), d = n.dulces = { hay: {}, doble: null, manana: null, hoy: 0, total: 0, vendidos: 0, visto: false };
  const servir = () => { d.doble = d.manana; d.hoy = 0; for (const k of K) d.hay[k] = Math.round(H[k].hay * (!d.doble ? 1 : k === d.doble ? H.doble : H.resto)); }; servir();
  d.quedan = () => K.reduce((s, k) => s + d.hay[k], 0);
  /** ¿Quien entra se para primero en la mesa? */
  d.antoja = () => d.quedan() > 0 && z() < H.gusta;
  d.efecto = k => (d.doble && d.hay[d.doble] > 0 && DULCES[d.doble][k]) || 1;
  /** Alguien escoge un dulce o dos y deja el dinero. Devuelve qué se llevó, o null. */
  d.vender = () => { const l = K.flatMap(k => Array(d.hay[k]).fill(k)); if (!l.length) return null; const k = l[Math.floor(z() * l.length)], c = Math.min(d.hay[k], z() < H.dos ? 2 : 1), v = c * H[k].precio; d.hay[k] -= c; d.vendidos += c; d.hoy += v; d.total += v; n.mueve('dulces', v); return c > 1 ? DULCES[k].varias : DULCES[k].uno; };
  /** Empieza otro día: bandejas llenas. Devuelve lo que dejaron ayer. */
  n.abrirDulces = () => { const v = d.hoy; servir(); return v; };
  n.hornear = () => { d.visto = true; const cambia = k => ({ t: `Más ${DULCES[k].varias}`, d: `${DULCES[k].nota}. A ${dinero(H[k].precio)}`, no: d.manana === k ? 'Ya es lo que vas a hornear' : null, hacer: () => { d.manana = k; return `Mañana traes más ${DULCES[k].varias}`; } });
    return n.abre({ tipo: 'horno', valor: 0, titulo: `Hoy tus dulces dejaron ${dinero(d.hoy)}. ¿De qué horneas más esta noche?`, opciones: K.map(cambia) }); };
}
