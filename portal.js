// portal.js: la tienda en línea que Viky maneja en la computadora. Cuatro pestañas: Inicio, Productos, Pedidos y Redes. Aquí van las reglas; lo que se ve está en pantalla-compu.js.
import { ponerRedes } from './redes.js';
import { dinero } from './precio.js';

export const PRECIOS = [['Barato', 1.1, .6, .08], ['Precio justo', 1.35, 1, .2], ['Caro', 1.7, 1.6, .8]]; // nombre, por cuánto se multiplica, cuánto tarda, cuántas veces nadie escribe
export const PESTANAS = [['inicio', 'Inicio'], ['productos', 'Productos'], ['pedidos', 'Pedidos'], ['redes', 'Redes']];
export function ponerPortal(n, N, semilla) {
  const z = n.z, abre = d => n.abre({ valor: 0, ...d, compu: true }), cierra = { t: 'Cerrar', d: 'Volver a la tienda', hacer: () => '' }; let mira = 0; ponerRedes(n, N, semilla); const R = n.redes;
  /** Lo que espera por ti en cada pestaña. */
  n.avisosDe = k => ({ inicio: 0, productos: n.borradores.length, pedidos: n.linea.filter(l => l.oferta).length, redes: R.comentarios.length }[k]);
  n.pendientes = () => n.avisosDe('productos') + n.avisosDe('pedidos') + n.avisosDe('redes'); n.cupo = () => n.borradores.length + n.linea.length + n.pedidos.length;
  const publica = (l, k, precioFijo) => { const [, , tarda] = PRECIOS[k]; n.linea.push({ p: l.p, nivel: k, precio: precioFijo ?? Math.round(l.p.valor * PRECIOS[k][1]), t: tarda * (N.esperaLinea[0] + z() * (N.esperaLinea[1] - N.esperaLinea[0])) }); }, sigue = dice => { if (n.pendientes()) n.compu(); return dice; }, vendida = (l, v) => { n.linea.splice(n.linea.indexOf(l), 1); n.pedidos.push({ p: l.p, precio: v }); R.ventas += v; };
  const VER = {
    inicio() { return abre({ tipo: 'compu', tab: 'inicio', titulo: n.pedidos.length ? 'Hay pedidos por enviar en el mostrador' : n.linea.length ? 'Todo publicado. Toca esperar mensajes' : 'La página está vacía. Retrata una pieza en el maniquí', opciones: [cierra, { t: 'Ir a Redes', d: n.publico(0) && n.publico(1) ? 'Ya publicaste hoy' : 'Publica y trae gente', hacer: () => n.compu('redes') }, { t: 'Ver productos', d: `${n.linea.length} en la página`, hacer: () => n.compu('productos') }] }); },
    pedidos() { const m = n.linea.find(l => l.oferta); if (!m) return abre({ tipo: 'compu', tab: 'pedidos', titulo: n.pedidos.length ? `${n.pedidos.length === 1 ? 'Un pedido espera' : `${n.pedidos.length} pedidos esperan`}. Envíalos desde el mostrador` : 'No hay mensajes ni pedidos', opciones: [cierra] });
      const mitad = Math.round((m.precio + m.oferta) / 2), vende = v => { vendida(m, v); return sigue(`Vendida en ${dinero(v)}. Falta enviarla`); }, espera = () => { m.oferta = 0; m.t = 12 + z() * 25; m.terco = true; return sigue('La persona no contestó más'); };
      return abre({ tipo: 'oferta', tab: 'pedidos', foco: m, valor: m.precio, titulo: `Mensaje: «¿Me la dejas en ${dinero(m.oferta)}?» ${m.p.nombre}, pides ${dinero(m.precio)}`, opciones: [{ t: `Aceptar ${dinero(m.oferta)}`, d: 'Vendida ya', hacer: () => vende(m.oferta) }, { t: `Contestar ${dinero(mitad)}`, d: 'Quizás acepte', hacer: () => z() < .6 ? vende(mitad) : espera() }, { t: 'Decir que no', d: 'Esperas a otra persona', hacer: espera }] }); },
    productos() { const b = n.borradores[0], l = n.linea[mira % Math.max(1, n.linea.length)];
      if (b) return abre({ tipo: 'publica', tab: 'productos', foco: b, valor: b.p.valor, titulo: `${b.regreso ? 'Nadie escribió por' : '¿A cuánto publicas'} ${b.p.nombre.toLowerCase()}${b.regreso ? '. ¿Qué precio le pones ahora?' : '?'} Vale ${dinero(b.p.valor)}`, opciones: PRECIOS.map(([t, por], k) => ({ t: `${t} · ${dinero(b.p.valor * por)}`, d: ['Se vende rápido', 'Tarda lo normal', b.p.valor >= N.buena ? 'Tarda, pero una pieza buena lo aguanta' : 'Tarda, y quizás nadie escriba'][k], hacer: () => { n.borradores.shift(); publica(b, k); return sigue('Publicada'); } })) });
      if (!l) return abre({ tipo: 'compu', tab: 'productos', titulo: 'No hay nada publicado. Retrata una pieza en el maniquí', opciones: [cierra] });
      const baja = Math.max(2, Math.round(l.precio * .85)), otra = () => { mira++; n.compu('productos'); return ''; };
      return abre({ tipo: 'producto', tab: 'productos', foco: l, valor: l.precio, titulo: `${l.p.nombre}, ${dinero(l.precio)}. ${Math.floor(l.vistas ?? 0)} visitas`, opciones: [{ t: `Bajar a ${dinero(baja)}`, d: 'Se vende antes', no: l.oferta ? 'Contesta primero su mensaje en Pedidos' : baja < l.p.valor * .75 ? 'Ya está bien barata' : null, hacer: () => { l.precio = baja; l.nivel = Math.max(0, l.nivel - 1); l.t *= .65; n.compu('productos'); return `Ahora pides ${dinero(baja)}`; } }, { t: 'Ver la próxima', d: `${mira % n.linea.length + 1} de ${n.linea.length}`, no: n.linea.length < 2 ? 'Es la única' : null, hacer: otra }, { t: 'Quitarla', d: 'Vuelve a tus manos', no: n.manos.length >= N.manos ? 'Manos llenas' : l.oferta ? 'Contesta primero su mensaje en Pedidos' : null, hacer: () => { n.linea.splice(n.linea.indexOf(l), 1); n.manos.push(l.p); n.compu('productos'); return `${l.p.nombre} en tus manos`; } }] }); },
    redes: () => n.verRedes(abre) };
  /** Abre una pestaña. Sin decir cuál, va a donde algo espera respuesta. */
  n.compu = k => VER[k ?? ['pedidos', 'productos', 'redes'].find(n.avisosDe) ?? 'inicio']();
  n.pestana = (mas = 1) => { const i = PESTANAS.findIndex(p => p[0] === n.decide?.tab); if (n.decide?.compu) n.compu(PESTANAS[(i + mas + PESTANAS.length) % PESTANAS.length][0]); };
  /** Corre las ventas en línea: mensajes con ofertas, pedidos y publicaciones que nadie mira. */
  n.pasoEnLinea = h => { n.pasoRedes(h); for (let i = n.linea.length - 1; i >= 0; i--) { const l = n.linea[i]; if (n.decide?.foco === l || (l.t -= h * (l.oferta ? 1 : n.vuela())) > 0) continue;
      if (l.oferta) { l.oferta = 0; l.t = 10 + z() * 20; l.terco = true; n.avisa('Se cansó de esperar tu mensaje', 'mal'); continue; }
      if (z() < (l.nivel === 2 && l.p.valor >= N.buena ? .22 : PRECIOS[l.nivel][3]) + (l.p.valor < N.barata ? N.ignorada : 0)) { n.linea.splice(i, 1); n.borradores.push({ p: l.p, regreso: true }); n.avisa(`Nadie escribió por: ${l.p.nombre}`, 'mal', true); }
      else if (!l.terco && z() < N.regateaLinea) { l.oferta = Math.max(2, Math.round(l.precio * (.65 + z() * .2))); l.t = N.oferta; n.avisa('Mensaje nuevo en la computadora', 'listo', true); } else { vendida(l, l.precio); n.avisa('Pedido nuevo. Envíalo desde el mostrador', 'listo', true); } } };
}
