// leccion.js: las lecciones. Llevan a Viky de la mano la primera semana: qué hacer, dónde y por qué. Mientras dura la del lunes, el reloj de abrir no corre.
// Cada paso: t, lo que se lee; meta, la estación que señala la flecha; listo(n, r), cuándo se cumplió.
const lleva = (n, f) => n.manos.some(f), cuelga = n => n.colgadas().some(q => !q.p.vieja);
export const LUNES = [
  { t: 'Sigue la flecha a la trastienda. Ahí llega la ropa', meta: 'bolsas', listo: (n, r) => r.cerca?.id === 'bolsas' || n.manos.length > 0 },
  { t: 'Saca dos piezas de la bolsa', meta: 'bolsas', usa: true, listo: n => n.manos.length > 1 || cuelga(n) },
  { t: 'Una tiene manchas. Llévala a la lavadora', meta: 'lavadora0', usa: true, listo: n => !lleva(n, p => p.manchada) },
  { t: 'La otra está limpia. Cuélgala en un perchero', meta: 'percheros', usa: true, listo: n => !lleva(n, p => !p.manchada) || n.maquinas.some(m => m.piezas.length && !m.t) },
  { t: 'Espera a que termine de lavar y saca la ropa limpia', meta: 'lavadora0', usa: true, listo: n => !n.maquinas.some(m => m.piezas.length) },
  { t: 'Cuélgala también, para que se venda', meta: 'percheros', usa: true, listo: n => !n.manos.length },
  { t: 'En la puerta decides cuándo abrir. Abre la tienda', meta: 'puerta', usa: true, listo: n => n.fase !== 'antes' },
  { t: 'Acércate a quien mira ropa y pregúntale qué busca', meta: 'cliente', usa: true, listo: n => n.habladas > 0 || n.vendidas > 0 },
  { t: 'Cuando alguien escoge, hace fila. Cóbrale en la caja', meta: 'mostrador', usa: true, listo: n => n.vendidas > 0 },
];
/** Lo demás se enseña cuando hace falta por primera vez. Una sola vez cada uno, y sin parar el reloj. */
export const DESPUES = [
  { id: 'yari', t: '¿Mucha fila? En la caja puedes contratar a Yari: ella cobra', meta: 'mostrador', toca: (n, N) => !n.ayuda && n.fase !== 'cerrada' && n.caja >= N.ayudante.cuesta + 40 && (n.dia > 0 || n.esperan().length > 2), listo: n => !!n.ayuda },
  { id: 'foto', t: 'También vendes en línea. Lleva una pieza limpia al maniquí de fotos', meta: 'fotos', toca: n => n.fase === 'antes' && n.dia > 0 && n.manos.some(p => !p.manchada && p.valor >= 15), listo: n => n.borradores.length > 0 },
  { id: 'compu', t: 'Publica la foto en la computadora y ponle precio', meta: 'compu', toca: n => n.borradores.length > 0 && !n.fila.length, listo: n => n.linea.length > 0 },
  { id: 'redes', t: 'Anuncia la tienda: en la computadora, pestaña Redes', meta: 'compu', toca: n => n.fase === 'antes' && n.dia > 0 && n.perdidos < 3 /* si se le va la gente, no le conviene más */ && !n.pendientes() && !n.manos.length && !n.publico(0) && !n.publico(1), listo: n => n.publico(0) || n.publico(1) },
  { id: 'paquete', t: 'Vendiste en línea. Envía el pedido desde el mostrador', meta: 'paquete', toca: n => n.pedidos.length > 0, listo: n => !n.pedidos.length },
  { id: 'estrella', t: 'La ★ es lo que buscan hoy. Llévala en la mano y ofrécesela a la gente', meta: 'cliente', toca: n => n.fase === 'abierta' && n.manos.some(p => n.buscada(p) && !p.manchada), listo: n => n.deManos.length > 0 },
  { id: 'horno', t: 'Tus dulces se venden solos. Escoge qué horneas esta noche', meta: 'horno', toca: n => n.fase === 'cerrada' && !n.fila.length && n.dia < 5 && n.dulces.hoy > 0, listo: n => n.dulces.visto },
  { id: 'cierre', t: 'Ya nadie entra. Recoge con calma y termina el día en la puerta', meta: 'puerta', toca: n => n.fase === 'cerrada' && !n.fila.length, listo: n => n.fase !== 'cerrada' },
];
export function crearLeccion(n, N, r, activa) {
  let i = activa ? 0 : -1, extra = null, dura = 0; const vistas = new Set(activa ? [] : DESPUES.map(d => d.id));
  if (activa) { const [a, b] = [n.bolsa.length - 1, n.bolsa.length - 2]; n.bolsa[a].manchada = true; n.bolsa[b].manchada = false; } // las dos primeras: una manchada y una limpia
  return {
    /** El paso de ahora, o null. fija: el reloj de abrir espera. */
    get paso() { return i >= 0 ? LUNES[i] : extra; }, get fija() { return i >= 0 && n.fase === 'antes'; }, get numero() { return i < 0 ? '' : `${i + 1} de ${LUNES.length}`; },
    saltar() { i = -1; extra = null; for (const d of DESPUES) vistas.add(d.id); },
    /** Devuelve true cuando se cumple un paso. */
    cuadro(h) {
      if (i >= 0) { if (n.fase !== 'antes' && i < 7) i = 7; if (n.fase === 'antes') for (const m of n.maquinas) m.t = Math.min(m.t, 6); /* tanda corta, de práctica */ if (!LUNES[i].listo(n, r)) return false; while (i >= 0 && LUNES[i].listo(n, r)) i = i + 1 < LUNES.length ? i + 1 : -1; return true; }
      if (extra) { dura -= h; const ya = extra.listo(n, r); if (ya || dura <= 0 || !extra.toca(n, N)) { extra = null; return ya; } return false; }
      const d = DESPUES.find(d => !vistas.has(d.id) && d.toca(n, N)); if (d) { vistas.add(d.id); extra = d; dura = 22; } return false; } };
}
