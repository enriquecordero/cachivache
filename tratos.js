// tratos.js: las conversaciones que piden decidir. En la caja y en el salón; los de la computadora están en portal.js.
import { clamp } from './motor/mate.js';
import { BUSCA } from './charlas.js';
import { dinero, precio } from './precio.js';

export function ponerTratos(n, N) {
  const z = n.z, fama = v => { n.fama = clamp(n.fama + v, .4, 1.4); }, guarda = p => { if (n.manos.length < N.manos) n.manos.push(p); else n.bolsa.push(p); }, abre = d => { n.decide = { i: 0, ...d }; return ''; };
  n.abre = abre; n.elegir = i => { const d = n.decide, o = d?.opciones[i]; if (!o) return ''; if (o.no) return o.no; n.decide = null; if (d.cliente) d.cliente.quieto = false; return o.hacer() ?? ''; };
  n.soltarTrato = () => { if (n.decide?.cliente) n.decide.cliente.quieto = false; n.decide = null; };
  const cobro = c => Math.max(1, Math.round(c.paga ?? precio(c.pieza) * Math.min(c.rebaja ?? 1, n.venta ? N.venta.precio : 1)));
  /** Lo que paga quien recibe de tus manos justo lo que buscaba: más de lo que vale, sin pasar de su presupuesto. */
  const enMano = (c, p) => Math.max(precio(p), Math.min(c.quiere.tope, Math.round(precio(p) * N.enMano)));
  function cobrar(c, v) { n.mueve('tienda', v); n.vendio(c.pieza); fama(.015); c.pieza.pagado = v; /* si vuelve con queja, se devuelve esto */ if (c.pieza.manchada && z() < N.queja) n.quejas.push({ p: c.pieza, t: 18 + z() * 40, quien: c.quien }); c.di('gracias'); c.listo(true); return `Cobraste ${dinero(v)}`; }

  // ---------- en la caja ----------
  n.primero = () => n.esperan()[0] ?? n.fila.find(c => c.enFila); n.cobro = cobro;
  const conVale = c => { const v = cobro(c), usa = Math.min(v, n.vales); n.vales -= usa; n.mueve('tienda', v - usa); n.vendio(c.pieza); c.di('gracias'); c.listo(true); return `Vale de ${dinero(usa)}${v > usa ? ` y ${dinero(v - usa)} en efectivo` : ''}`; }, pideRebaja = (c, v) => !(c.trato || v < 9 || c.pieza.tipo === c.quiere.tipo || z() > N.regatea); /* lo que vino a buscar no lo regatea */
  /** Cobra Yari: no discute, acepta la rebaja que le pidan. */
  n.cobraYari = c => { if (c.tipo === 'vale') return conVale(c); const v = cobro(c); return cobrar(c, pideRebaja(c, v) ? Math.round(v * N.ayudante.rebaja) : v); };
  n.atender = () => { const c = n.primero(); if (!c) return 'No hay nadie en fila'; const p = c.pieza; if (c.tipo === 'puesto') return n.pedirEspacio(c);
    if (c.tipo === 'compra' && n.sinLuz && c.tarjeta) return n.sinTarjeta(c, cobro(c));
    if (c.tipo === 'compra') { const v = cobro(c), da = Math.round(v * .7), mitad = Math.round((v + da) / 2); if (!pideRebaja(c, v)) return cobrar(c, v); c.trato = true;
      return abre({ tipo: 'regatea', cliente: c, valor: v, titulo: `«¿Me la dejas en ${dinero(da)}?»`, opciones: [{ t: `Aceptar ${dinero(da)}`, d: 'Se va feliz', hacer: () => { fama(.03); return cobrar(c, da); } }, { t: `Dejarlo en ${dinero(mitad)}`, d: 'Casi siempre acepta', hacer: () => z() < .85 ? cobrar(c, mitad) : noTrato(c) }, { t: `Pedir ${dinero(v)}`, d: 'Puede que se vaya', hacer: () => z() < .5 ? cobrar(c, v) : noTrato(c) }] }); }
    if (c.tipo === 'vale') return conVale(c);
    const mancha = p.manchada ? ', manchada' : '', no = v => n.caja < v ? 'No hay tanto en la caja' : null, queda = si => { if (si) { c.pieza = null; guarda(p); } c.listo(si); };
    if (c.tipo === 'vende') { const v = Math.max(1, Math.round(p.valor * c.pide)), vale = Math.max(1, Math.round(p.valor * N.pagaVale)); return abre({ tipo: 'vende', cliente: c, valor: p.valor, manchada: p.manchada, efectivo: v, titulo: `«Te vendo esto en ${dinero(v)}» ${p.nombre}${mancha}. Vale ${dinero(p.valor)}${p.manchada ? ' limpia' : ''}${n.buscada(p) ? '. ★ La buscan hoy' : n.manana(p) ? '. La buscan mañana' : ''}`, opciones: [{ t: 'Pagar en efectivo', d: `${dinero(v)} de la caja${n.colgadas().length + n.guardadas() > 60 ? '. Ya tienes ropa de sobra' : ''}`, no: no(v), hacer: () => { n.mueve('ropa', -v); n.comprado += v; c.di('gracias'); queda(true); return `Pagaste ${dinero(v)}`; } }, { t: 'Dar un vale', d: `Debes ${dinero(vale)} en ropa`, hacer: () => { n.vales += vale; c.di('gracias'); queda(true); return `Debes ${dinero(n.vales)} en vales`; } }, { t: 'Decir que no', d: 'Se lleva su ropa', hacer: () => { fama(-.025); c.di('notrato'); queda(false); return 'Se llevó su ropa'; } }] }); }
    const v = p.pagado ?? precio(p); return abre({ tipo: 'queja', cliente: c, valor: v, titulo: `«¡Me vendiste esto manchado!» ${p.nombre}`, opciones: [{ t: 'Devolver el dinero', d: `${dinero(v)} de la caja`, no: no(v), hacer: () => { n.mueve('gastos', -v); fama(.02); c.di('gracias'); queda(true); return `Devolviste ${dinero(v)}`; } }, { t: 'Dar un vale', d: `Debes ${dinero(v + 3)} en ropa`, hacer: () => { n.vales += v + 3; fama(.02); c.di('gracias'); queda(true); return `Debes ${dinero(n.vales)} en vales`; } }, { t: 'Decir que no', d: 'Vendrá menos gente', hacer: () => { fama(-.18); c.di('molesta'); queda(false); return 'Lo va a contar por ahí'; } }] }); };
  function noTrato(c) { n.devolver(c.pieza); c.pieza = null; c.di('notrato'); c.listo(false); return 'No hubo trato'; }

  // ---------- en el salón ----------
  /** Lo que tienes para lo que busca: primero en tus manos, luego en los percheros. */
  const sirve = (c, p) => p.tipo === c.quiere.tipo && precio(p) <= c.quiere.tope && !p.manchada;
  n.tienes = c => { const m = n.manos.filter(p => sirve(c, p)).sort((a, b) => b.valor - a.valor)[0]; if (m) return { mano: true, p: m }; const l = n.colgadas().filter(q => sirve(c, q.p)).sort((a, b) => b.p.valor - a.p.valor)[0]; return l ?? null; };
  n.charlar = c => { n.habladas++; if (!c.charlado) { c.charlado = true; if (n.cuento.charla(c)) return ''; } c.animo += N.conversa; const hay = n.tienes(c), otra = n.manos.find(p => !p.manchada && precio(p) <= c.quiere.tope), sigue = () => c.di('sigue');
    const primera = hay?.mano ? { t: 'Ofrecerle lo que llevas', d: `${hay.p.nombre} · te paga ${dinero(enMano(c, hay.p))}`, hacer: () => { c.paga = enMano(c, hay.p); n.deManos.push(c.paga - precio(hay.p)); n.manos.splice(n.manos.indexOf(hay.p), 1); c.di('acepta'); fama(.03); c.lleva(hay.p); return 'Era lo que buscaba'; } }
      : hay ? { t: 'Decirle dónde está', d: `${hay.p.nombre} · ${dinero(precio(hay.p))}`, hacer: () => { n.quitar(hay); c.di('acepta'); fama(.03); c.busca(hay); return 'Va a buscarla'; } }
      : otra ? { t: 'Ofrecerle lo que llevas', d: `${otra.nombre} · quizás no le guste`, hacer: () => { if (z() < .35) { n.manos.splice(n.manos.indexOf(otra), 1); c.di('acepta'); c.lleva(otra); return 'La convenciste'; } c.di('rechaza'); return 'No le gustó'; } }
      : { t: 'Decirle que no hay', d: 'Sigue mirando', hacer: () => { sigue(); return 'Agradece que se lo digas'; } };
    return abre({ tipo: 'charla', cliente: c, hay: !!hay, enMano: !!hay?.mano, valor: 0, titulo: `«Busco ${BUSCA[c.quiere.tipo]}, hasta ${dinero(c.quiere.tope)}»`, opciones: [primera, { t: 'Hacerle un descuento', d: '20% menos. Se anima a comprar', hacer: () => { c.rebaja = .8; c.animo += .35; c.di('acepta'); return 'Paga 20% menos'; } }, { t: 'Dejar que mire', d: 'Decide por su cuenta', hacer: () => { sigue(); return ''; } }] }); };
}
