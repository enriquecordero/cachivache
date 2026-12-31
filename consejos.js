// consejos.js: al terminar la semana sin ganar, dice cuánto faltó y qué dos cosas ayudan más la próxima vez. Sale de lo que pasó, nunca regaña.
import { dinero } from './precio.js';

export function paraLaProxima(n, N) {
  const sobran = n.colgadas().length + n.guardadas() + n.bolsa.length, sucias = n.colgadas().filter(q => q.p.manchada).length;
  return [
    [n.enviados < 4, `${n.enviados ? `Solo vendiste ${n.enviados} en línea` : 'No vendiste nada en línea'}. Lava una pieza buena, retrátala en el maniquí de fotos y publícala en la computadora`],
    [n.habladas < 15, `${n.habladas ? `Hablaste ${n.habladas === 1 ? 'una vez' : `${n.habladas} veces`} con la gente` : 'No hablaste con nadie'}. Acércate a quien mira y pregúntale qué busca`],
    [n.perdidos >= 5, 'Mucha gente se cansó en la fila. Contrata a Yari en la caja y ella cobra por ti'],
    [n.comprado >= 50 && sobran > 40, `Gastaste ${dinero(n.comprado)} comprando ropa y te sobraron ${sobran} piezas. Compra solo la ★`],
    [n.probados - n.atendidos >= 5, 'Cuando alguien se mida ropa, pregúntale cómo le queda: se la lleva seguro'],
    [sucias >= 5, `Había ${sucias} piezas manchadas a la vista. Lávalas antes de colgarlas`],
    [!n.deManos.length, 'Lleva una pieza ★ en la mano y ofrécela a quien la busque: paga más'],
    [true, 'Al cerrar, escoge qué hornear: los dulces se venden solos'],
  ].filter(c => c[0]).slice(0, 2).map(c => c[1]);
}
/** Lo que faltó para ganar, en dólares. */
export const falto = (n, N) => Math.max(1, Math.floor(N.caja - (n.caja - n.vales)) + 1);
