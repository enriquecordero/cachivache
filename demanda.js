// demanda.js: qué ropa busca la gente cada día. Dos tipos por día, distintos a los de ayer; la estrella ★ los marca en toda la pantalla.
import { random } from './motor/mate.js';

const TIPOS = ['Blusa', 'Camisa', 'Polo', 'Camiseta', 'Abrigo', 'Chaqueta'];
export const varias = tipo => `${tipo.toLowerCase()}s`;
export function ponerDemanda(n, semilla) {
  const z = random(semilla * 5741 + 11), dias = []; /* azar propio: no mueve el resto de la partida */
  for (let d = 0; d < 6; d++) { const l = TIPOS.filter(t => !dias[d - 1]?.includes(t)), a = l.splice(Math.floor(z() * l.length), 1)[0]; dias.push([a, l[Math.floor(z() * l.length)]]); }
  n.buscan = (mas = 0) => dias[n.dia + mas] ?? [];
  n.buscada = p => !p.vieja && n.buscan().includes(p.tipo); /* lo viejo de la tienda no cuenta: solo lo que consigue Viky */ n.manana = p => n.buscan(1).includes(p.tipo);
  n.estrella = p => (n.buscada(p) ? ' ★' : '');
  /** La mejor pieza del día colgada en un perchero, para llevarla a quien la busca. */
  n.delDia = b => n.colgadas().filter(q => q.b === b && n.buscada(q.p) && !q.p.manchada).sort((a, c) => c.p.valor - a.p.valor)[0] ?? null;
  n.dicen = (mas = 0) => n.buscan(mas).map(varias).join(' y ');
}
