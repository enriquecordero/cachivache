// ambiente.js: lo que se oye en la tienda. Mira cómo está todo en cada cuadro y suena; no cambia ninguna regla.
import { PARAMETROS } from './parametros.js';
const P = PARAMETROS.negocio, lejos = (q, x, z) => Math.hypot(q.x - x, q.z - z), cerca = (d, r) => 1 / (1 + (d / r) ** 2);
export function crearAmbiente(sonido) {
  sonido.capa('calle', { tipo: 'lowpass', q: .3, ritmo: .7 }); sonido.capa('abanico', { q: 1.1, ritmo: .9 }); sonido.capa('agua', { q: .8, ritmo: .6 });
  sonido.zumbido('aire', { onda: 'triangle', voces: [[1, .5], [2.01, .3], [3.02, .12]], brillo: 4 }); sonido.zumbido('motor', { onda: 'sawtooth', voces: [[1, .4], [1.02, .3], [.5, .4]], brillo: 5 });
  let nivel = null, caja = 0, vistos = new Set(), paso = 0, x = 0, z = 0, reloj = 0, colgadas = 0, zumba = 0, segundo = 0, gotea = 0, oscuro = false;
  return { cuadro(n, lugar, dt, activo) { if (!sonido.listo) return; const cu = n.negocio.cuenta(), quedan = P.dia - n.negocio.t, corre = activo && n.negocio.fase === 'abierta' && cu.dia === n.negocio.dia && quedan < P.apuro; // la fila larga y la cuenta encima suben la percusión
    sonido.peligro(!activo ? 0 : Math.max(corre ? .8 : 0, Math.min(1, Math.max(0, n.negocio.esperan().length - 2) / 3))); if (corre && Math.ceil(quedan) !== segundo) { segundo = Math.ceil(quedan); if (segundo <= 10) sonido.nota(segundo <= 3 ? 1175 : 880, { nivel: .05, dura: .07, tipo: 'triangle' }); }
    const g = n.negocio, q = n.quien, on = n.prendido, si = activo ? 1 : 0; reloj += dt;
    if (n !== nivel) { if (oscuro && !g.sinLuz) sonido.musica(PARAMETROS.musica); nivel = n; oscuro = g.sinLuz; caja = g.caja; vistos = new Set(n.lista.map(c => c.id)); x = q.x; z = q.z; colgadas = g.colgadas().length; }
    const lava = Math.max(...g.maquinas.map((m, i) => (m.t > 0 && !g.sinLuz ? cerca(lejos(q, i ? 3.95 : 2.85, 7.3), 3) : 0))), carro = lugar.detalles.carro;
    sonido.ajustar('calle', si * (.05 + .1 * cerca(q.z + 8, 5)), 420); sonido.ajustar('abanico', si * on.abanico * .13 * cerca(lejos(q, -2.5, -3), 2.2), 520 + Math.sin(reloj * 5) * 60); sonido.ajustar('aire', si * on.aire * .05 * cerca(lejos(q, -5.9, -3.3), 3.5), 98);
    sonido.ajustar('agua', si * lava * .22 * (.6 + .4 * Math.sin(reloj * 4.2)), 620); sonido.ajustar('motor', si * (carro === null ? 0 : .1 * cerca(carro - q.x, 6)), carro === null ? 70 : 74 - 6 * Math.sign(carro - q.x)); if (!activo) return;
    for (const c of n.lista) if (!vistos.has(c.id)) { vistos.add(c.id); for (const [f, t] of [[2349, 0], [2793, .07], [2349, .16]]) sonido.nota(f, { nivel: .035, dura: .5, retraso: t, brillo: .4 }); } // campanita de la puerta
    if (g.titila && (zumba -= dt) <= 0) { zumba = .55; sonido.nota(120, { nivel: .05, dura: .18, tipo: 'sawtooth' }); } if (g.sinLuz !== oscuro) { oscuro = g.sinLuz; if (oscuro) { sonido.pararMusica(1); sonido.nota(220, { nivel: .14, dura: 1.1, tipo: 'triangle', hasta: 45 }); } else { sonido.musica(PARAMETROS.musica); sonido.nota(110, { nivel: .1, dura: .7, tipo: 'triangle', hasta: 330 }); } } // sin luz se calla la música: el silencio también pesa
    if (g.averia?.tipo === 'bano' && (gotea -= dt) <= 0) { gotea = .7 + Math.random(); const v = .09 * cerca(lejos(q, -4.3, 3.3), 3); if (v > .01) sonido.nota(900 + Math.random() * 400, { nivel: v, dura: .12, hasta: 500 }); }
    const cambia = g.caja - caja; caja = g.caja; if (cambia > .5) { sonido.golpe(.1, { tono: 1500, dura: .06 }); for (const [f, t] of [[1568, .05], [2093, .12]]) sonido.nota(f, { nivel: .09, dura: .45, retraso: t, tipo: 'triangle' }); } else if (cambia < -.5) sonido.nota(392, { nivel: .08, dura: .3, tipo: 'triangle', hasta: 262 });
    const ropa = g.colgadas().length; if (ropa !== colgadas) { colgadas = ropa; sonido.soplo(.07, { de: 1800, a: 3200, dura: .16 }); sonido.nota(3100, { nivel: .012, dura: .12 }); } // gancho en la barra
    paso += Math.hypot(q.x - x, q.z - z); x = q.x; z = q.z; if (paso > .72) { paso = 0; sonido.golpe(.1, { tono: 620 + Math.random() * 160, dura: .07 }); } } };
}
