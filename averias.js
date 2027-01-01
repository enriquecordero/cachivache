// averias.js: lo que se daña en Cachivache. Una cosa a la vez: el aire, el baño o la luz.
import { dinero } from './precio.js';

const DICE = { aire: ['Se dañó el aire', 'El aire volvió a enfriar'], bano: ['Se tapó el baño', 'El baño quedó destapado'], apagon: ['Se fue la luz. Solo efectivo', 'Volvió la luz'] };
const SIN_LUZ = ['luces', 'aire', 'abanico', 'letrero', 'aro']; // lo que se apaga en un apagón y vuelve como estaba
export function ponerAverias(n, N) {
  const z = n.z, V = N.averia, uno = z() < .5 ? 'aire' : 'bano';
  // El miércoles falla una cosa y el jueves la otra; la luz se va el jueves por la tarde.
  n.plan = [{ tipo: uno, dia: 2, t: 12 + z() * 14 }, { tipo: uno === 'aire' ? 'bano' : 'aire', dia: 3, t: 5 + z() * 7 }, { tipo: 'apagon', dia: 3, t: 38 + z() * 8 }].filter(p => p.tipo !== 'aire' || !N.aireNuevo);
  Object.assign(n, { averia: null, sinLuz: false, titila: false, fiados: [], arreglos: 0, cambiosLuz: 0 }); let antes = null, on = null;
  const arreglar = () => { const { tipo } = n.averia; n.averia = null; n.titila = false; if (tipo === 'aire') on.aire = true; if (tipo === 'apagon' && antes) { Object.assign(on, antes); antes = null; } n.sinLuz = false; n.cambiosLuz++; n.avisa(DICE[tipo][1], 'listo'); };
  const cortar = () => { antes = Object.fromEntries(SIN_LUZ.map(k => [k, on[k]])); for (const k of SIN_LUZ) on[k] = false; n.sinLuz = true; n.titila = false; n.cambiosLuz++; n.averia.t = V.dura; if (n.decide?.compu) n.soltarTrato(); n.avisa(DICE.apagon[0], 'mal'); };
  n.pasoAverias = (h, prendido) => { on = prendido;
    const plan = n.plan; while (plan.length && plan[0].dia < n.dia) plan.shift(); /* lo de días pasados ya no toca */
    const a = n.averia, p = plan[0];
    if (!a) { if (!p || n.dia < p.dia || (n.dia === p.dia && n.t < p.t) || (p.tipo === 'apagon' && N.dia - n.t < V.aviso + V.dura + 3)) return; plan.shift(); n.averia = { tipo: p.tipo, t: p.tipo === 'apagon' ? V.aviso : 0, viene: 0 }; if (p.tipo === 'apagon') { n.titila = true; n.avisa('Las luces titilan. Se va a ir la luz', 'mal'); } else { if (p.tipo === 'aire') on.aire = false; n.cambiosLuz++; n.avisa(DICE[p.tipo][0], 'mal', true); } return; }
    if (a.tipo === 'apagon') { if ((a.t -= h) <= 0) { if (n.sinLuz) arreglar(); else cortar(); } return; }
    a.t += h; if (a.tipo === 'bano') n.fama = Math.max(.4, n.fama - V.malaFama * h); if (a.viene > 0 && (a.viene -= h) <= 0) arreglar(); };
  /** Qué se puede hacer frente a lo dañado: E lo arregla Viky con tiempo; Espacio llama a alguien y cuesta. */
  const deAqui = o => n.averia && n.averia.tipo === o.id && o.id !== 'apagon';
  n.arregloLento = o => { if (n.sinLuz && SIN_LUZ.includes(o.cambia)) return { si: false, t: 'No hay luz. Vuelve en un rato' }; if (!deAqui(o)) return null; if (n.averia.viene) return { si: false, t: 'Ya vienen a arreglarlo' };
    return { si: true, t: `${o.id === 'aire' ? 'Limpiar el filtro tú' : 'Destaparlo tú'} (${V.tiempo} s)`, dura: V.tiempo, hacer: () => { if (deAqui(o)) { n.arreglos++; arreglar(); } return ''; } }; };
  n.arregloPago = o => { if (!deAqui(o) || n.averia.viene) return null; const v = o.id === 'aire' ? V.tecnico : V.plomero, si = n.caja >= v; return { si, boton: 'Llamar', t: si ? `Llamar ${o.id === 'aire' ? 'al técnico' : 'al plomero'} · ${dinero(v)}` : `Llamar cuesta ${dinero(v)}: no alcanza`, hacer: () => { if (!deAqui(o) || n.averia.viene) return 'Ya está resuelto'; /* el día cerró mientras llamabas */ if (n.caja < v) return 'No alcanza para llamar'; n.mueve('arreglos', -v); n.averia.viene = V.llega; return `Pagaste ${dinero(v)}. Llega enseguida`; } }; };
  /** Sin luz no pasa la tarjeta: fiar, pedir que espere o dejar ir la venta. */
  n.sinTarjeta = (c, v) => n.abre({ tipo: 'tarjeta', cliente: c, valor: v, titulo: `«Solo tengo tarjeta.» Son ${dinero(v)} y no hay luz`, opciones: [
    { t: 'Fiarle', d: `Casi siempre vuelve a pagar los ${dinero(v)}`, hacer: () => { n.fiados.push({ v, paga: z() < V.cumple }); n.vendio(c.pieza); n.fama = Math.min(1.4, n.fama + .02); c.di('gracias'); c.listo(true); return `Te debe ${dinero(v)}`; } },
    { t: 'Pedirle que espere', d: 'Pasa al final de la fila', hacer: () => { n.fila.splice(n.fila.indexOf(c), 1); n.fila.push(c); c.di('sigue'); return 'Espera a que vuelva la luz'; } },
    { t: 'Dejarlo ir', d: 'La pieza vuelve al perchero', hacer: () => { n.devolver(c.pieza); c.pieza = null; c.di('notrato'); c.listo(null); return 'La pieza vuelve al perchero'; } }] });
  /** Al cerrar vuelve la luz si faltaba, lo dañado se arregla de emergencia, más caro, y quien debía pasa a pagar, o no. */
  n.cerrarAverias = () => { let v = 0, no = 0, urge = 0; if (n.averia && on) { if (n.averia.tipo !== 'apagon' && !n.averia.viene) { urge = Math.min(n.caja, V.emergencia); n.mueve('arreglos', -urge); } arreglar(); } for (const f of n.fiados.splice(0)) if (f.paga) v += f.v; else no += f.v; n.mueve('otros', v); return { v, no, urge }; };
}
