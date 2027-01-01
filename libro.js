// libro.js: las cuentas de la tienda. Anota cada dólar que entra o sale, y cuenta la ropa. De aquí salen las pestañas Ventas e Inventario.
import { GIROS } from './puestos.js';
export const ENTRA = [['tienda', 'En la tienda'], ['linea', 'En línea'], ['dulces', 'Dulces'], ['mesas', 'Mesas'], ['otros', 'Otros']], SALE = [['cuentas', 'Cuentas'], ['ropa', 'Comprar ropa'], ['yari', 'Yari'], ['arreglos', 'Arreglos'], ['gastos', 'Jabón y más']];
const PRENDAS = ['Blusa', 'Camisa', 'Polo', 'Camiseta', 'Abrigo', 'Chaqueta'];
export function ponerLibro(n, N) {
  const dias = Array.from({ length: 6 }, () => ({})), vendidas = Array.from({ length: 6 }, () => ({}));
  /** Mueve dinero y lo anota. v: con signo; que: una de las claves de arriba. */
  n.mueve = (que, v) => { n.caja += v; const d = dias[n.dia]; d[que] = (d[que] ?? 0) + v; };
  /** Una pieza que se fue con quien la compró. */
  n.vendio = p => { n.vendidas++; const d = vendidas[n.dia]; d[p.tipo] = (d[p.tipo] ?? 0) + 1; };
  const suma = (l, k) => l.reduce((s, d) => s + (d[k] ?? 0), 0);
  /** Las cuentas de hoy o de toda la semana. */
  n.reporte = (semana = false) => { const l = semana ? dias : [dias[n.dia]], w = semana ? vendidas : [vendidas[n.dia]], linea = ([k, t]) => [t, Math.abs(suma(l, k))], entra = ENTRA.map(linea), sale = SALE.map(linea), total = f => f.reduce((s, x) => s + x[1], 0); return { entra, sale, entro: total(entra), salio: total(sale), queda: total(entra) - total(sale), piezas: PRENDAS.reduce((s, k) => s + suma(w, k), 0) }; };
  const sucias = l => l.filter(p => p.manchada).length;
  /** Por prenda: colgadas, atrás (almacén, lavadora y manos), sucias y vendidas esta semana. Lo que sigue en las bolsas no se sabe. */
  n.inventario = () => { const fuera = n.colgadas().map(q => q.p), atras = [...n.almacen.ropa, ...n.maquinas.flatMap(m => m.piezas), ...n.manos]; return PRENDAS.map(t => { const a = fuera.filter(p => p.tipo === t), b = atras.filter(p => p.tipo === t); return { tipo: t, busca: n.buscan().includes(t), limpias: a.filter(p => n.buscada(p) && !p.manchada).length, colgadas: a.length, atras: b.length, sucias: sucias([...a, ...b]), vendidas: suma(vendidas, t) }; }); };
  /** Por lugar: cuántas hay, cuántas caben, cuántas sucias y cuánto valen. */
  n.lugares = () => { const de = (t, l, caben) => ({ t, hay: l.length, caben, sucias: sucias(l), valor: l.reduce((s, p) => s + p.valor, 0) }), perchas = (t, a, b) => { const r = n.perchas.slice(a, b).flat(); return r.length ? [de(t, r.filter(Boolean), r.length)] : []; };
    return [...perchas('Del centro', 0, 4), ...perchas('Perchero largo', 4, 5), ...perchas('Perchero nuevo', 5, 6), ...perchas('Local de al lado', 6, 9), de('Vitrina', n.vitrina.filter(Boolean), 2), de('Almacén', n.almacen.ropa, N.almacen), de('En línea', [...n.borradores, ...n.linea, ...n.pedidos].map(q => q.p), N.cupoLinea)]; };
  /** Lo que pasa a la próxima semana: la ropa, los seguidores y cómo va lo de la caja de la puerta. */
  n.loQueQueda = () => ({ perchas: n.perchas.map(r => [...r]), vitrina: [...n.vitrina], almacen: [...n.almacen.ropa], bolsa: [...n.bolsa, ...n.manos, ...n.maquinas.flatMap(m => m.piezas)], borradores: n.borradores, linea: n.linea, pedidos: n.pedidos, jabon: n.jabon, seguidores: n.redes.seguidores, cuento: n.cuento.guardar() });
  // ---------- guardar a mitad de semana: cada mañana se toma una foto del negocio en datos simples ----------
  const CUENTAS = ['dia', 'caja', 'vales', 'luz', 'fama', 'orden', 'jabon', 'vendidas', 'habladas', 'perdidos', 'enviados', 'comprado', 'liquidadas', 'deMesas', 'sueldos', 'probados', 'llevados', 'atendidos', 'arreglos', 'deManos', 'manos', 'maquinas', 'linea', 'pedidos', 'borradores', 'quejas', 'plan'], RED = ['seguidores', 'visitas', 'ventas', 'dia', 'mr'], DULCE = ['hay', 'doble', 'manana', 'hoy', 'total', 'vendidos', 'visto'], toma = (o, l) => Object.fromEntries(l.map(k => [k, o[k]]));
  /** De las mesas rentadas se guarda quién estaba y a qué precio: vuelve a pedir su espacio y paga, así que lo que pagó por hoy se descuenta. */
  n.foto = () => { const f = structuredClone({ ...n.loQueQueda(), bolsa: n.bolsa, sigue: { ...toma(n, CUENTAS), dias, vendidasPor: vendidas, redes: toma(n.redes, RED), dulces: toma(n.dulces, DULCE), vuelven: [...n.puestos.filter(Boolean), ...n.vuelven].map(q => ({ giro: q.giro, fija: q.fija })), bano: n.bano && { usos: n.bano.usos, total: n.bano.total } } }), hoy = n.puestos.reduce((s, q) => s + (q?.modo === 'fija' ? q.fija : 0), 0), d = f.sigue.dias[n.dia]; if (hoy) { f.sigue.caja -= hoy; f.sigue.deMesas -= hoy; d.mesas -= hoy; } return f; };
  /** Vuelve a la mañana en que se tomó la foto. */
  n.volver = s => { const c = structuredClone(s); Object.assign(n, toma(c, CUENTAS.filter(k => c[k] !== undefined))); dias.splice(0, 6, ...c.dias); vendidas.splice(0, 6, ...c.vendidasPor); Object.assign(n.redes, c.redes); Object.assign(n.dulces, c.dulces); n.banoAntes = c.bano; n.vuelven = Array.isArray(c.vuelven) ? c.vuelven.filter(q => GIROS[q?.giro] && q.fija > 0) : []; n.deAntes = { probados: c.probados ?? 0, llevados: c.llevados ?? 0, atendidos: c.atendidos ?? 0 }; n.resto = N.preparar; n.cambios++; };
}
