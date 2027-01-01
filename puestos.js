// puestos.js: los espacios que se rentan. Un comerciante pide sitio en la caja, pone su mesa y paga según el trato.
import { dinero } from './precio.js';

// gusta: parte de la gente que se para en su mesa. gasto: lo que deja cada compra. nota: qué trae de bueno y de malo.
export const GIROS = {
  velas: { vende: 'velas', fija: 8, gasto: 17, gusta: .5, gente: .94, nota: 'El olor llama algo de gente.' },
  plantas: { vende: 'plantas', fija: 7, gasto: 27, gusta: .3, calma: .85, nota: 'La fila espera con más calma.' },
  prendas: { vende: 'prendas', fija: 10, gasto: 38, gusta: .3, compite: .2, nota: 'Quien compra ahí gasta menos en ropa.' },
  libros: { vende: 'libros usados', fija: 5, gasto: 14, gusta: .4, nota: 'Vende poco, pero no estorba.' },
};
export const SITIOS = [{ x: -4.4, z: -5.4 }, { x: -1.6, z: -5.4 }, { x: 8.1, z: -3.3, lado: -1 }]; // dónde va cada mesa; quien vende se para detrás. lado -1: de espaldas al fondo, la última está en el salón nuevo

export function ponerPuestos(n, N) {
  const z = n.z, por = v => `${Math.round(v * 100)}%`; n.puestos = SITIOS.map(() => null); n.deMesas = 0; n.vuelven = []; const trae = {}; /* quien rentaba cuando se guardó el día: viene primero y con el mismo precio */ let espera = N.puesto.primero;
  const entra = v => { n.mueve('mesas', v); n.deMesas += v; }, fuera = (i, feliz) => { const q = n.puestos[i]; n.puestos[i] = null; espera = N.puesto.cada[0] + z() * (N.puesto.cada[1] - N.puesto.cada[0]); q.c.listo(feliz); };
  const trato = q => q.modo === 'fija' ? `${dinero(q.fija)} al día` : `${por(q.parte)} de sus ventas`;
  /** ¿Toca que alguien venga a pedir espacio? Devuelve qué vende, o null. */
  n.pideEspacio = () => { if (n.vuelven.length && n.puestos.includes(null)) { const q = n.vuelven.shift(); trae[q.giro] = q.fija; return q.giro; } if (espera > 0 || !n.puestos.includes(null) || N.dia - n.t < N.dia * .4) return null; espera = N.puesto.cada[0]; const l = Object.keys(GIROS).filter(g => !n.puestos.some(q => q?.giro === g)); return l[Math.floor(z() * l.length)]; };
  n.pasoPuestos = h => { espera -= h; };
  /** Suma lo que cada mesa cambia en la tienda: `gente` y `calma` se multiplican. */
  n.efecto = k => n.puestos.reduce((s, q) => s * (q?.c.enPuesto && GIROS[q.giro][k] || 1), n.dulces.efecto(k));
  n.pedirEspacio = c => { const g = GIROS[c.giro], antes = trae[c.giro], fija = antes ?? Math.round(g.fija * N.puesto.fijo * (.85 + z() * .4)), acepta = modo => { const i = n.puestos.indexOf(null); n.puestos[i] = { c, giro: c.giro, modo, fija, parte: N.puesto.parte, ventas: 0, ayer: null, hablado: false, entero: false }; c.di('puesto'); c.alPuesto(SITIOS[i]); };
    delete trae[c.giro]; if (!n.puestos.includes(null)) { c.di('notrato'); c.listo(null); return 'Ya no queda espacio'; }
    return n.abre({ tipo: 'puesto', cliente: c, valor: fija, titulo: `«¿Me rentas ${antes ? 'otra vez el' : 'un'} espacio? Vendo ${g.vende} y te doy ${dinero(fija)} al día» ${g.nota}`, opciones: [
      { t: `Cobrar ${dinero(fija)} al día`, d: 'Paga hoy y cada mañana. Si vende poco, se va', hacer: () => { acepta('fija'); entra(fija); return `Pagó ${dinero(fija)} por hoy`; } },
      { t: `Cobrar ${por(N.puesto.parte)} de lo que venda`, d: 'Paga al cerrar. Depende de cuánta gente entre', hacer: () => { acepta('parte'); return 'Te paga al cerrar el día'; } },
      { t: 'Decir que no', d: 'El espacio sigue libre', hacer: () => { c.di('notrato'); c.listo(null); return 'El espacio sigue libre'; } }] }); };
  /** Volver a hablar del trato, en la mesa. Subirlo se puede una vez al día. */
  n.hablarPuesto = i => { const q = n.puestos[i], fija = q.modo === 'fija', sube = fija ? Math.round(q.fija * 1.35) : q.parte + .1, bien = Math.max(q.ventas, q.ayer ?? 0) >= (fija ? sube * 1.5 : N.puesto.bien); q.c.quieto = true;
    return n.abre({ tipo: 'mesa', cliente: q.c, valor: 0, titulo: `Vende ${GIROS[q.giro].vende}. ${q.ayer === null ? '' : `Ayer hizo ${dinero(q.ayer)}. `}Hoy lleva ${dinero(q.ventas)}. Su trato: ${trato(q)}`, opciones: [
      { t: fija ? `Subir a ${dinero(sube)} al día` : `Subir a ${por(sube)}`, d: q.hablado ? 'Ya hablaron de eso hoy' : bien ? 'Vendió bien: aceptará' : 'Vendió poco: puede que se vaya', no: q.hablado ? 'Ya hablaron de eso hoy' : null, hacer: () => { q.hablado = true; if (bien || z() < .35) { if (fija) q.fija = sube; else q.parte = sube; q.c.di('gracias'); return `Nuevo trato: ${trato(q)}`; } q.c.di('notrato'); if (z() < .5) { cobrar(q); fuera(i, false); return 'Recogió su mesa y se fue'; } return 'No aceptó. El trato sigue igual'; } },
      { t: 'Terminar el trato', d: 'Recoge su mesa y se va', hacer: () => { cobrar(q); n.fama = Math.max(.4, n.fama - .03); q.c.di('notrato'); fuera(i, false); return 'El espacio quedó libre'; } },
      { t: 'Dejarlo igual', d: 'Sigue vendiendo', hacer: () => { q.c.di('gracias'); return ''; } }] }); };
  function cobrar(q) { if (q.modo !== 'parte') return 0; const v = Math.round(q.ventas * q.parte); entra(v); return v; }
  /** Alguien de la tienda se paró en su mesa y compró. */
  n.venderPuesto = (i, c) => { const q = n.puestos[i]; if (!q?.c.enPuesto) return; const g = GIROS[q.giro]; q.ventas += g.gasto * (.7 + z() * .6); c.animo -= g.compite ?? 0; };
  /** Al cerrar: pagan los de porcentaje, y se va quien paga fijo y no vendió ni para eso en un día entero. */
  n.cerrarPuestos = () => { let v = 0, se = ''; n.puestos.forEach((q, i) => { if (!q) return; v += cobrar(q); if (q.modo === 'fija' && q.entero && q.ventas < q.fija * 1.5) { se = q.c.nombre; fuera(i, null); } }); return { v, se }; };
  n.abrirPuestos = () => { let v = 0; for (const q of n.puestos) if (q) { q.ayer = q.ventas; q.ventas = 0; q.hablado = false; q.entero = true; if (q.modo === 'fija') { entra(q.fija); v += q.fija; } } return v; };
}
