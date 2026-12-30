// tratos.js: las conversaciones que piden decidir. En la caja, en el salón y en la computadora.
import { clamp } from './motor/mate.js';
import { BUSCA } from './charlas.js';
import { dinero, precio } from './precio.js';

export const PRECIOS = [['Barato', 1.1, .6, .08], ['Precio justo', 1.35, 1, .2], ['Caro', 1.7, 1.6, .8]]; // nombre, por cuánto se multiplica, cuánto tarda, cuántas veces nadie escribe
export function ponerTratos(n, N) {
  const z = n.z, fama = v => { n.fama = clamp(n.fama + v, .4, 1.4); }, guarda = p => { if (n.manos.length < N.manos) n.manos.push(p); else n.bolsa.push(p); }, abre = d => { n.decide = { i: 0, ...d }; return ''; };
  n.abre = abre; n.elegir = i => { const d = n.decide, o = d?.opciones[i]; if (!o) return ''; if (o.no) return o.no; n.decide = null; if (d.cliente) d.cliente.quieto = false; return o.hacer() ?? ''; };
  n.soltarTrato = () => { if (n.decide?.cliente) n.decide.cliente.quieto = false; n.decide = null; };
  const cobro = c => Math.max(1, Math.round(c.paga ?? precio(c.pieza) * Math.min(c.rebaja ?? 1, n.venta ? N.venta.precio : 1)));
  /** Lo que paga quien recibe de tus manos justo lo que buscaba: más de lo que vale, sin pasar de su presupuesto. */
  const enMano = (c, p) => Math.max(precio(p), Math.min(c.quiere.tope, Math.round(precio(p) * N.enMano)));
  function cobrar(c, v) { n.caja += v; n.vendidas++; fama(.015); c.pieza.pagado = v; /* si vuelve con queja, se devuelve esto */ if (c.pieza.manchada && z() < N.queja) n.quejas.push({ p: c.pieza, t: 18 + z() * 40, quien: c.quien }); c.di('gracias'); c.listo(true); return `Cobraste ${dinero(v)}`; }

  // ---------- en la caja ----------
  n.primero = () => n.esperan()[0] ?? n.fila.find(c => c.enFila); n.cobro = cobro;
  const conVale = c => { const v = cobro(c), usa = Math.min(v, n.vales); n.vales -= usa; n.caja += v - usa; n.vendidas++; c.di('gracias'); c.listo(true); return `Vale de ${dinero(usa)}${v > usa ? ` y ${dinero(v - usa)} en efectivo` : ''}`; }, pideRebaja = (c, v) => !(c.trato || v < 9 || c.pieza.tipo === c.quiere.tipo || z() > N.regatea); /* lo que vino a buscar no lo regatea */
  /** Cobra Yari: no discute, acepta la rebaja que le pidan. */
  n.cobraYari = c => { if (c.tipo === 'vale') return conVale(c); const v = cobro(c); return cobrar(c, pideRebaja(c, v) ? Math.round(v * N.ayudante.rebaja) : v); };
  n.atender = () => { const c = n.primero(); if (!c) return 'No hay nadie en fila'; const p = c.pieza; if (c.tipo === 'puesto') return n.pedirEspacio(c);
    if (c.tipo === 'compra' && n.sinLuz && c.tarjeta) return n.sinTarjeta(c, cobro(c));
    if (c.tipo === 'compra') { const v = cobro(c), da = Math.round(v * .7), mitad = Math.round((v + da) / 2); if (!pideRebaja(c, v)) return cobrar(c, v); c.trato = true;
      return abre({ tipo: 'regatea', cliente: c, valor: v, titulo: `«¿Me la dejas en ${dinero(da)}?»`, opciones: [{ t: `Aceptar ${dinero(da)}`, d: 'Se va feliz', hacer: () => { fama(.03); return cobrar(c, da); } }, { t: `Dejarlo en ${dinero(mitad)}`, d: 'Casi siempre acepta', hacer: () => z() < .85 ? cobrar(c, mitad) : noTrato(c) }, { t: `Pedir ${dinero(v)}`, d: 'Puede que se vaya', hacer: () => z() < .5 ? cobrar(c, v) : noTrato(c) }] }); }
    if (c.tipo === 'vale') return conVale(c);
    const mancha = p.manchada ? ', manchada' : '', no = v => n.caja < v ? 'No hay tanto en la caja' : null, queda = si => { if (si) { c.pieza = null; guarda(p); } c.listo(si); };
    if (c.tipo === 'vende') { const v = Math.max(1, Math.round(p.valor * c.pide)), vale = Math.max(1, Math.round(p.valor * N.pagaVale)); return abre({ tipo: 'vende', cliente: c, valor: p.valor, manchada: p.manchada, efectivo: v, titulo: `«Te vendo esto en ${dinero(v)}» ${p.nombre}${mancha}. Vale ${dinero(p.valor)}${p.manchada ? ' limpia' : ''}${n.buscada(p) ? '. ★ La buscan hoy' : n.manana(p) ? '. La buscan mañana' : ''}`, opciones: [{ t: 'Pagar en efectivo', d: `${dinero(v)} de la caja`, no: no(v), hacer: () => { n.caja -= v; c.di('gracias'); queda(true); return `Pagaste ${dinero(v)}`; } }, { t: 'Dar un vale', d: `Debes ${dinero(vale)} en ropa`, hacer: () => { n.vales += vale; c.di('gracias'); queda(true); return `Debes ${dinero(n.vales)} en vales`; } }, { t: 'Decir que no', d: 'Se lleva su ropa', hacer: () => { fama(-.025); c.di('notrato'); queda(false); return 'Se llevó su ropa'; } }] }); }
    const v = p.pagado ?? precio(p); return abre({ tipo: 'queja', cliente: c, valor: v, titulo: `«¡Me vendiste esto manchado!» ${p.nombre}`, opciones: [{ t: 'Devolver el dinero', d: `${dinero(v)} de la caja`, no: no(v), hacer: () => { n.caja -= v; fama(.02); c.di('gracias'); queda(true); return `Devolviste ${dinero(v)}`; } }, { t: 'Dar un vale', d: `Debes ${dinero(v + 3)} en ropa`, hacer: () => { n.vales += v + 3; fama(.02); c.di('gracias'); queda(true); return `Debes ${dinero(n.vales)} en vales`; } }, { t: 'Decir que no', d: 'Vendrá menos gente', hacer: () => { fama(-.18); c.di('molesta'); queda(false); return 'Lo va a contar por ahí'; } }] }); };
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

  // ---------- en la computadora ----------
  n.pendientes = () => n.linea.filter(l => l.oferta).length + n.borradores.length; n.cupo = () => n.borradores.length + n.linea.length + n.pedidos.length;
  const publica = (l, k, precioFijo) => { const [, , tarda] = PRECIOS[k]; n.linea.push({ p: l.p, nivel: k, precio: precioFijo ?? Math.round(l.p.valor * PRECIOS[k][1]), t: tarda * (N.esperaLinea[0] + z() * (N.esperaLinea[1] - N.esperaLinea[0])) }); }, sigue = dice => { if (n.pendientes()) n.compu(); return dice; };
  n.compu = () => { const m = n.linea.find(l => l.oferta), b = n.borradores[0], cierra = { t: 'Cerrar', d: 'Volver a la tienda', hacer: () => '' };
    if (m) { const mitad = Math.round((m.precio + m.oferta) / 2), vende = v => { n.linea.splice(n.linea.indexOf(m), 1); n.pedidos.push({ p: m.p, precio: v }); return sigue(`Vendida en ${dinero(v)}. Falta enviarla`); }, espera = () => { m.oferta = 0; m.t = 12 + z() * 25; m.terco = true; return sigue('La persona no contestó más'); };
      return abre({ tipo: 'oferta', compu: true, foco: m, valor: m.precio, titulo: `Mensaje: «¿Me la dejas en ${dinero(m.oferta)}?» ${m.p.nombre}, pides ${dinero(m.precio)}`, opciones: [{ t: `Aceptar ${dinero(m.oferta)}`, d: 'Vendida ya', hacer: () => vende(m.oferta) }, { t: `Contestar ${dinero(mitad)}`, d: 'Quizás acepte', hacer: () => z() < .6 ? vende(mitad) : espera() }, { t: 'Decir que no', d: 'Esperas a otra persona', hacer: espera }] }); }
    if (b) return abre({ tipo: 'publica', compu: true, foco: b, valor: b.p.valor, titulo: `${b.regreso ? 'Nadie escribió por' : '¿A cuánto publicas'} ${b.p.nombre.toLowerCase()}${b.regreso ? '. ¿Qué precio le pones ahora?' : '?'} Vale ${dinero(b.p.valor)}`, opciones: PRECIOS.map(([t, por], k) => ({ t: `${t} · ${dinero(b.p.valor * por)}`, d: ['Se vende rápido', 'Tarda lo normal', b.p.valor >= N.buena ? 'Tarda, pero una pieza buena lo aguanta' : 'Tarda, y quizás nadie escriba'][k], hacer: () => { n.borradores.shift(); publica(b, k); return sigue('Publicada'); } })) });
    return abre({ tipo: 'compu', compu: true, valor: 0, titulo: n.linea.length ? 'Todo publicado. Toca esperar mensajes' : n.pedidos.length ? 'Hay pedidos por enviar en el mostrador' : 'La página está vacía. Retrata una pieza en el maniquí', opciones: [cierra] }); };
  /** Corre las ventas en línea: mensajes con ofertas, pedidos y publicaciones que nadie mira. */
  n.pasoEnLinea = h => { for (let i = n.linea.length - 1; i >= 0; i--) { const l = n.linea[i]; if (n.decide?.foco === l || (l.t -= h) > 0) continue;
      if (l.oferta) { l.oferta = 0; l.t = 10 + z() * 20; l.terco = true; n.avisa('Se cansó de esperar tu mensaje', 'mal'); continue; }
      if (z() < (l.nivel === 2 && l.p.valor >= N.buena ? .22 : PRECIOS[l.nivel][3]) + (l.p.valor < N.barata ? N.ignorada : 0)) { n.linea.splice(i, 1); n.borradores.push({ p: l.p, regreso: true }); n.avisa(`Nadie escribió por: ${l.p.nombre}`, 'mal'); }
      else if (!l.terco && z() < N.regateaLinea) { l.oferta = Math.max(2, Math.round(l.precio * (.65 + z() * .2))); l.t = 32; n.avisa('Mensaje nuevo en la computadora', 'listo'); } else { n.linea.splice(i, 1); n.pedidos.push({ p: l.p, precio: l.precio }); n.avisa('Pedido nuevo. Envíalo desde el mostrador', 'listo'); } } };
}
