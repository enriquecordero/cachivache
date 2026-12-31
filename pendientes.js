// pendientes.js: lo que espera por Viky y los avisos en fila. La lista sale de cómo está la tienda, no de los avisos: nada se borra hasta que se hace o se vence.
import { clamp } from './motor/mate.js';

const cuantos = (k, uno, varios) => (k === 1 ? uno : varios.replace('#', k));
/** ctx: on, lo prendido; habla(), quien quiere decir algo de la caja. Cada renglón: id, t (qué hacer), meta (dónde) y va (cuánto tiempo le queda, de 1 a 0; null si no vence). */
export function crearPendientes(n, N, { on, habla }) {
  const menor = (l, total) => (l.length ? clamp(Math.min(...l.map(q => q.t)) / total, 0, 1) : null);
  return () => { const l = [], pon = (si, id, t, meta, va = null) => { if (si) l.push({ id, t, meta, va, urge: va !== null && va < N.lista.urge }); }, luz = !n.sinLuz, R = n.redes, ofertas = n.linea.filter(q => q.oferta), lista = n.maquinas.findIndex(m => m.piezas.length && !m.t), c = habla(), q = n.cuenta(), debe = q.dia === n.dia && n.caja < q.monto;
    pon(n.fase === 'abierta' && !on.abierto, 'puerta', 'Abrir la puerta', 'puerta');
    const envia = () => pon(n.pedidos.length, 'pedidos', cuantos(n.pedidos.length, 'Enviar un pedido', 'Enviar # pedidos'), 'paquete'); if (debe) envia(); /* si falta para la cuenta, enviar es cobrar */
    pon(n.averia && !n.averia.viene && n.averia.tipo !== 'apagon', 'averia', n.averia?.tipo === 'aire' ? 'Arreglar el aire' : 'Destapar el baño', n.averia?.tipo);
    const compu = !luz ? [] : [[ofertas.length, 'ofertas', cuantos(ofertas.length, 'Contestar una oferta', 'Contestar # ofertas'), menor(ofertas, N.oferta)], [R.comentarios.length, 'comentarios', cuantos(R.comentarios.length, 'Contestar un comentario', 'Contestar # comentarios'), menor(R.comentarios, N.redes.espera)], [n.borradores.length, 'borradores', cuantos(n.borradores.length, 'Ponerle precio a una foto', 'Ponerle precio a # fotos'), null]].filter(c => c[0]);
    if (compu.length > 1) { const v = compu.map(c => c[3]).filter(x => x !== null); pon(true, 'compu', `Computadora: ${n.pendientes()} por atender`, 'compu', v.length ? Math.min(...v) : null); } /* es un solo viaje: un solo renglón */ else for (const [k, id, t, va] of compu) pon(k, id, t, 'compu', va);
    if (!debe) envia();
    pon(c, 'habla', `Hablar con ${c?.nombre}`, 'cliente'); pon(lista >= 0, 'lavadora', 'Sacar la ropa limpia', `lavadora${lista}`);
    pon(n.cuento.mision === 'abrir-caja' && (n.dia > 0 || n.vendidas > 1), 'caja', 'Abrir la caja de la puerta', 'caja');
    pon(n.cuento.busca, 'espejo', 'Mirar detrás del espejo', 'espejo'); pon(n.cuento.decide, 'zapatos', 'Decidir qué hacer con los zapatos', 'caja');
    for (const k of [0, 1]) { const c = n.enCuarto(`probadores${k}`); pon(c && !c.atendido, `probador${k}`, `Ver cómo le queda a ${c?.nombre}`, `probadores${k}`); }
    pon(n.bano.sucio() && n.averia?.tipo !== 'bano', 'limpiar', 'Limpiar el baño', 'bano');
    return l.sort((a, b) => b.urge - a.urge); /* sort no cambia el orden entre iguales */ }; }
/** Los avisos esperan turno: uno a la vez, el tiempo que toma leerlo. Lo que contesta a lo que Viky acaba de hacer pasa primero. */
export function crearAvisos(avisar, N) {
  const cola = [], pasado = []; let ahora = null; const lee = t => clamp(1.2 + t.length * N.lista.letra, 2.2, 7), sale = a => { ahora = a; avisar(a.texto, a.falta); };
  return { pasado, get cola() { return cola.length; },
    /** hora: para el historial de Pausa. Las respuestas a una acción no se anotan. */
    anota(texto, hora) { pasado.unshift({ texto, hora }); pasado.length = Math.min(pasado.length, 12); },
    pon(texto) { if (ahora?.texto === texto || cola.some(a => a.texto === texto)) return; const a = { texto, falta: lee(texto) }; if (!ahora) sale(a); else { cola.push(a); if (cola.length > 3) cola.shift(); } },
    ya(texto, dura) { if (ahora && !ahora.breve && ahora.falta > .8) cola.unshift(ahora); sale({ texto, falta: dura, breve: true }); },
    paso(h) { if (ahora && (ahora.falta -= h) <= 0) { ahora = null; if (cola.length) sale(cola.shift()); } } };
}
