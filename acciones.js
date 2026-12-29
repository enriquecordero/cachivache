// acciones.js: qué pasa al usar cada cosa. accionDe() mira cómo está el negocio y dice el texto, si se puede y qué hace.
import { texto } from './objetos.js';
import { DIAS } from './reglas.js';
import { dinero, precio } from './precio.js';

const corta = p => `${p.nombre.toLowerCase()} · ${dinero(precio(p))}`, no = t => ({ si: false, t }), saca = (l, p) => l.splice(l.indexOf(p), 1)[0];
const ROPA = ['bolsas', 'percheros', 'lavadora', 'fotos', 'vitrina', 'mesa'], POR_BOLSA = 6; // con una bolsa al hombro no se toca la ropa
const examinar = n => ({ si: true, t: `Examinar una bolsa guardada (${n.almacen.cerradas.length})`, hacer: () => { const l = n.almacen.cerradas, p = l.at(-1).pop(); if (!l.at(-1).length) l.pop(); n.manos.push(p); return `${p.nombre} · ${dinero(p.valor)}${p.manchada ? ' · manchada' : ''}`; } });
/** La segunda acción (Espacio): cargar una bolsa entera sin abrirla, o examinar una guardada. null si no hay. */
export function otraDe(o, n, N) {
  const pago = n.arregloPago(o) ?? n.cuento.otra(o); if (pago) return pago; if (o.id === 'puerta' && n.dia >= 4) return { si: true, boton: n.venta ? 'Quitar' : 'Rebajar', t: n.venta ? 'Quitar la rebaja' : `Rebajar todo ${Math.round(100 - N.venta.precio * 100)}%`, hacer: () => { n.venta = !n.venta; return n.venta ? 'Entra más gente y compra más, a menos precio' : 'Precios normales'; } }; if (n.bulto) return null; if (o.id === 'bolsas' && n.bolsa.length && !n.manos.length) return { si: true, t: `Cargar una bolsa sin abrir (${Math.min(POR_BOLSA, n.bolsa.length)} piezas)`, hacer: () => { n.bulto = n.bolsa.splice(-POR_BOLSA); return 'Llévala al almacén, al fondo'; } };
  return o.id === 'almacen' && n.almacen.cerradas.length && n.manos.length < N.manos && (n.manos.length || n.almacen.ropa.length) ? examinar(n) : null;
}
/** { t: texto, si: se puede, hacer(): mensaje, repite: sigue con la tecla puesta, dura: segundos } */
export function accionDe(o, n, on, N) {
  const m = n.manos, limpia = m.filter(p => !p.manchada).sort((a, b) => b.valor - a.valor)[0], sucias = m.filter(p => p.manchada), si = (t, hacer, mas) => ({ si: true, t, hacer, ...mas });
  const arreglo = n.arregloLento(o) ?? n.cuento.accion(o); if (arreglo) return arreglo;
  if (n.sinLuz && ['lavadora', 'fotos', 'compu'].includes(o.id) && !(o.id === 'lavadora' && n.maquinas[o.maquina].piezas.length && !n.maquinas[o.maquina].t)) return no(o.id === 'lavadora' && n.maquinas[o.maquina].t ? 'La tanda sigue cuando vuelva la luz' : 'Sin luz no funciona');
  if (o.cambia) return si(texto(o.accion, on[o.cambia]), () => { on[o.cambia] = !on[o.cambia]; return texto(o.hecho, on[o.cambia]); });
  if (n.bulto && ROPA.includes(o.id)) return o.id === 'bolsas' ? si('Dejar la bolsa aquí', () => { n.bolsa.push(...n.bulto); n.bulto = null; return 'De vuelta al montón'; }) : no('Llevas una bolsa: guárdala en el almacén');
  switch (o.id) {
    case 'bolsas': if (!n.bolsa.length) return no('No quedan bolsas por abrir'); if (m.length >= N.manos) return no('Manos llenas'); return si(`Sacar una pieza (quedan ${n.bolsa.length})`, () => { const p = n.bolsa.pop(); m.push(p); return `${p.nombre} · ${dinero(p.valor)}${p.manchada ? ' · manchada' : ''}`; }, { repite: true });
    case 'percheros': { const p = limpia ?? sucias[0], lleno = !n.perchas[o.barra].includes(null); if (!p && n.orden > .95) return no('Todo en orden'); if (!p) return si('Acomodar ropa', () => { n.orden = Math.min(1, n.orden + .2); return 'Se ve más ordenado'; }, { dura: 1 }); if (lleno) return no('Perchero lleno'); return si(`Colgar ${corta(p)}${p.manchada ? ', manchada' : ''}`, () => { n.colgar(saca(m, p), o.barra); return `A la venta en ${dinero(precio(p))}`; }, { repite: !!limpia }); }
    case 'lavadora': { const q = n.maquinas[o.maquina]; if (q.t > 0) return no(`Lavando: faltan ${Math.ceil(q.t)} s`); if (q.piezas.length) { if (m.length >= N.manos) return no('Manos llenas'); return si(`Sacar la ropa limpia (${q.piezas.length})`, () => { while (q.piezas.length && m.length < N.manos) m.push(q.piezas.pop()); return 'Quedó como nueva'; }); }
      if (!sucias.length) return no('Trae ropa manchada'); if (!n.jabon) return no('No queda jabón'); if (!on.luces) return no('Prende las luces primero'); return si(`Lavar ${sucias.length === 1 ? 'una pieza' : `${sucias.length} piezas`}`, () => { for (const p of sucias) q.piezas.push(saca(m, p)); q.t = N.lavado; n.jabon--; n.luz += N.gasto.lavado; return 'La lavadora arranca'; }, { lava: true }); }
    case 'jabones': return n.caja < N.precioJabon ? no('No alcanza para jabón') : si(`Comprar jabón · ${dinero(N.precioJabon)} (quedan ${n.jabon})`, () => { n.caja -= N.precioJabon; n.jabon += 4; return 'Cuatro lavadas más'; });
    case 'fotos': if (!limpia) return no(sucias.length ? 'Está manchada: lávala primero' : 'Trae una pieza limpia'); if (n.cupo() >= N.cupoLinea) return no(n.pedidos.length ? 'Página llena: envía los pedidos' : 'La página está llena'); if (!on.aro || !on.luces) return no('Falta luz para la foto'); return si(`Retratar ${corta(limpia)}${limpia.valor < N.barata ? ', difícil de vender en línea' : ''}`, () => { n.borradores.push({ p: saca(m, limpia) }); return 'Foto lista. Publícala en la computadora'; }, { dura: 1.1 });
    case 'compu': { const q = n.pendientes(), ofertas = n.linea.filter(l => l.oferta).length; if (!on.luces) return no('La computadora no prende sin luz'); return si(ofertas ? `Contestar ${ofertas === 1 ? 'un mensaje' : `${ofertas} mensajes`}` : q ? `Publicar ${q === 1 ? 'una pieza' : `${q} piezas`}` : 'Ver la página', n.compu, { dura: .35 }); }
    case 'cliente': return si(`Hablar con ${o.cliente.nombre}`, () => n.charlar(o.cliente), { dura: .25 });
    case 'paquete': return !n.pedidos.length ? no('Nada por enviar') : si(`Enviar ${n.pedidos.length === 1 ? 'un pedido' : `${n.pedidos.length} pedidos`}`, () => { const v = n.pedidos.reduce((s, q) => s + Math.max(1, q.precio - N.envio), 0); n.vendidas += n.pedidos.length; n.pedidos.length = 0; n.caja += v; return `Entraron ${dinero(v)}, ya sin el envío`; }, { dura: 1 });
    case 'mostrador': { const c = n.primero(); if (!c) return no('No hay nadie en fila'); return si(c.tipo === 'compra' && n.sinLuz && c.tarjeta ? `${c.nombre} solo trae tarjeta` : c.tipo === 'compra' ? `Cobrar ${dinero(n.cobro(c))}` : c.tipo === 'vale' ? 'Cobrar con vale' : c.tipo === 'vende' ? `Ver lo que trae ${c.nombre}` : `Atender a ${c.nombre}`, n.atender, { dura: .4 }); }
    case 'almacen': { const a = n.almacen; if (n.bulto) return n.guardadas() + n.bulto.length > N.almacen ? no('El almacén está lleno') : si('Guardar la bolsa sin abrir', () => { a.cerradas.push(n.bulto); n.bulto = null; return `Almacén: ${n.guardadas()} de ${N.almacen} piezas`; });
      if (m.length) return n.guardadas() + m.length > N.almacen ? no('El almacén está lleno') : si(`Guardar ${m.length === 1 ? 'la pieza' : `las ${m.length} piezas`}`, () => { a.ropa.push(...m.splice(0)); return `Almacén: ${n.guardadas()} de ${N.almacen} piezas`; });
      if (a.ropa.length) return si(`Recoger ropa guardada (${a.ropa.length})`, () => { m.push(...a.ropa.splice(0, N.manos)); return 'En tus manos'; }); return a.cerradas.length ? examinar(n) : no('Almacén vacío'); }
    case 'mesa': return n.orden > .95 ? no('Todo en orden') : si('Doblar la ropa', () => { n.orden = Math.min(1, n.orden + .3); return 'Se ve más ordenado'; }, { dura: 1.2 });
    case 'vitrina': { const p = n.vitrina[o.lugar]; if (!p && limpia) return si(`Vestir con ${corta(limpia)}`, () => { n.vitrina[o.lugar] = saca(m, limpia); n.cambios++; return 'Llama gente desde la calle'; }, { dura: 1 }); return p ? si('Girar el maniquí', () => `${p.nombre} · ${dinero(precio(p))}`) : no('Trae una pieza limpia para vestirlo'); }
    case 'puesto': { const q = n.puestos[o.lugar]; return !q ? si('Mirar el espacio libre', () => 'Quien lo quiera te lo pedirá en la caja') : q.c.enPuesto ? si(`Hablar del trato con ${q.c.nombre}`, () => n.hablarPuesto(o.lugar), { dura: .3 }) : no(`${q.c.nombre} viene a montar su mesa`); }
    case 'aviso': return si('Leer las cuentas', () => { const c = n.cuenta(); return `${DIAS[c.dia]}: ${dinero(c.monto)} por ${c.nombre}`; });
    case 'corcho': return si('Revisar los vales', () => n.vales ? `Debes ${dinero(n.vales)} en ropa` : 'No debes ningún vale');
    case 'reloj': return si('Mirar la hora', () => `Cierras en ${Math.ceil(N.dia - n.t)} s`);
    default: return si(texto(o.accion, true), () => texto(o.hecho, true));
  }
}
