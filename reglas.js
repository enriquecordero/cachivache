// reglas.js: el negocio. Dinero, ropa, cuentas y días. No dibuja nada ni sabe de teclas.
import { random } from './motor/mate.js';
import { ponerTratos } from './tratos.js';
import { ponerPortal } from './portal.js';
import { ponerPuestos } from './puestos.js';
import { ponerReposteria } from './reposteria.js';
import { ponerAverias } from './averias.js';
import { ponerDemanda } from './demanda.js';
import { ponerCuento } from './cuento.js';
import { ponerAyudante } from './ayudante.js';
import { ponerLibro } from './libro.js';
import { dinero } from './precio.js';

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], CUPO = [12, 12, 12, 12, 24], MAS = 12; // piezas que caben en cada perchero, y en cada uno de los que se compran
const TIPOS = [['Blusa', 10], ['Camisa', 11], ['Polo', 9], ['Camiseta', 7], ['Abrigo', 17], ['Chaqueta', 15]];

/** previo: lo que quedó de la semana pasada (loQueQueda), o null. */
export function crearNegocio(semilla, N, previo = null) {
  const z = random(semilla * 7919 + 3); const copia = l => (l ?? []).map(p => p && { ...p }), cupos = [...CUPO, ...(N.percheros ?? []).map(si => (si ? MAS : 0))]; let folio = previo ? Math.max(0, ...[...previo.perchas.flat(), ...previo.vitrina, ...previo.almacen, ...previo.bolsa, ...['borradores', 'linea', 'pedidos'].flatMap(k => (previo[k] ?? []).map(q => q.p))].map(p => p?.id ?? 0)) : 0;
  const n = { z, dia: 0, t: 0, fase: 'antes', resto: N.primerDia, espera: false, habladas: 0, caja: N.caja, vales: 0, luz: N.luzFija, jabon: Math.max(N.jabon, previo?.jabon ?? 0), orden: .8, fama: 1, manos: [], bolsa: copia(previo?.bolsa), perchas: cupos.map((c, b) => { const r = copia(previo?.perchas[b]); return Array.from({ length: c }, (_, i) => r[i] ?? null); }), maquinas: [{ piezas: [], t: 0 }, { piezas: [], t: 0 }], almacen: { ropa: copia(previo?.almacen) }, borradores: [], voces: [], vitrina: previo ? copia(previo.vitrina) : [null, null], linea: [], pedidos: [], fila: [], quejas: [], decide: null, vendidas: 0, deManos: [], perdidos: 0, enviados: 0, comprado: 0, resultado: null, motivo: '', quiebra: false, liquidadas: 0, avisos: [], cambios: 0 };
  n.pieza = ({ min = 0, mancha = N.mancha, factor = 1 } = {}) => { const [nombre, base] = TIPOS[Math.floor(z() * TIPOS.length)], marca = z() < N.marca; return { id: ++folio, tipo: nombre, nombre: marca ? `${nombre} de marca` : nombre, valor: Math.max(min, Math.round(base * (.8 + z() * .5) * (marca ? 1.8 : 1) * factor)), manchada: z() < mancha, tela: Math.floor(z() * 12), ancho: .9 + z() * .3, largo: .85 + z() * .5, giro: (z() - .5) * .35 }; };
  n.donar = cuantas => { for (let i = 0; i < cuantas; i++) n.bolsa.unshift(n.pieza({ factor: N.donado })); };
  const ritmos = [...N.ritmos]; for (let i = ritmos.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [ritmos[i], ritmos[j]] = [ritmos[j], ritmos[i]]; } n.ritmos = [N.ritmoLunes, ...ritmos, N.ritmoViernes, N.ritmoSabado]; n.venta = false; n.pausa = 1; n.aviso = -1; // el lunes es el más tranquilo; de martes a jueves, el orden cambia cada partida; viernes y sábado siempre se llena
  if (!previo?.sigue) for (let b = 0; b < 5; b++) for (let i = 0; i < CUPO[b]; i++) if (z() < N.surtido && !n.perchas[b][i]) n.perchas[b][i] = Object.assign(n.pieza({ mancha: 0, factor: .42 }), { vieja: true }); if (!previo?.sigue) n.donar(N.donacion);

  n.avisa = (texto, tono = 'dato', queda = false) => n.avisos.push({ texto, tono, queda }); /* queda: ya sale en la lista de pendientes */
  n.colgar = (p, b) => { const i = n.perchas[b].indexOf(null); if (i < 0) return false; n.perchas[b][i] = p; n.cambios++; return true; };
  n.devolver = p => { for (let b = 0; b < n.perchas.length; b++) if (n.colgar(p, b)) return; n.bolsa.push(p); };
  n.colgadas = () => { const l = []; n.perchas.forEach((r, b) => r.forEach((p, i) => p && l.push({ p, b, i }))); n.vitrina.forEach((p, i) => p && l.push({ p, b: -1, i })); return l; };
  n.quitar = ({ b, i }) => { if (b < 0) n.vitrina[i] = null; else n.perchas[b][i] = null; n.cambios++; };
  n.cuenta = () => n.dia <= 2 ? { nombre: 'el agua y el internet', dia: 2, monto: N.agua } : { nombre: 'la renta y la luz', dia: 5, monto: Math.round(N.renta + n.luz) };
  n.guardadas = () => n.almacen.ropa.length;
  n.hora = () => { const m = 540 + Math.floor(n.t / N.dia * 48) * 10; return `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`; };

  function pagar() { const c = n.cuenta(); if (c.dia !== n.dia) return true;
    if (n.caja < c.monto) for (const s of n.colgadas().sort((a, b) => a.p.valor - b.p.valor)) { if (n.caja >= c.monto) break; n.quitar(s); n.mueve('otros', s.p.valor * N.liquida); n.liquidadas++; }
    while (n.caja < c.monto && n.almacen.ropa.length) { n.mueve('otros', n.almacen.ropa.pop().valor * N.liquida); n.liquidadas++; }
    if (n.caja < c.monto) { n.resultado = 'pierde'; n.quiebra = true; n.motivo = `No alcanzó para ${c.nombre}: ${dinero(c.monto)}. Tenías ${dinero(n.caja)}, ya con la ropa liquidada.`; return false; }
    n.mueve('cuentas', -c.monto); n.avisa(`Pagaste ${c.nombre}: ${dinero(c.monto)}`, 'paga'); return true; }
  n.cerrarDia = () => { n.soltarTrato(); n.cerrarRedes(); const cierre = n.cerrarPuestos(), fiado = n.cerrarAverias(); if (!pagar()) return;
    if (n.dia === 5) { const queda = n.caja - n.vales, gana = queda > N.caja; n.resultado = gana ? 'gana' : 'pierde'; n.motivo = gana ? `Pagaste todo y quedaron ${dinero(queda)}. Empezaste con ${dinero(N.caja)}.` : `Pagaste las cuentas, pero quedaron ${dinero(queda)}${n.vales ? ', sin contar los vales que debes' : ''}. Empezaste con ${dinero(N.caja)}.`; return; }
    n.dia++; n.t = 0; n.fase = 'antes'; n.resto = N.preparar; n.ayuda = null; n.donar(N.donacion + (n.dia >= 4 ? N.finDonan : 0)); const mesas = cierre.v + n.abrirPuestos(), dulces = n.abrirDulces(); n.avisa(`${n.dia === 4 ? `Viernes de cobro. Buscan ★ ${n.dicen()}` : n.dia === 5 ? `Sábado. Para ganar, cierra con más de ${dinero(n.cuenta().monto + N.caja + n.vales)}. Buscan ★ ${n.dicen()}` : `${DIAS[n.dia]}. Hoy buscan ★ ${n.dicen()}`}${n.dia >= 4 && n.vales > 5 ? `. Vienen a usar ${dinero(n.vales)} en vales` : ''}${mesas ? `. Las mesas pagaron ${dinero(mesas)}` : ''}${dulces ? `. Tus dulces dejaron ${dinero(dulces)}` : ''}${cierre.se ? `. ${cierre.se} vendió poco y se fue` : ''}${fiado.urge ? `. El arreglo de emergencia costó ${dinero(fiado.urge)}` : ''}${fiado.v ? `. Te pagaron ${dinero(fiado.v)} fiados` : ''}${fiado.no ? `. No te pagaron ${dinero(fiado.no)}` : ''}`, 'dia'); };
  /** El día tiene tres partes: antes de abrir, abierta y ya cerrada. El reloj de la venta solo corre con la tienda abierta. */
  function turno(h, on) {
    if (n.fase === 'antes') { if (!on.abierto && !n.espera && (n.resto -= h) <= 0) { on.abierto = true; n.cambiosLuz++; n.avisa('Son las nueve. La tienda abre', 'dia'); } if (on.abierto) { n.fase = 'abierta'; if (N.ayudante.fija && !n.ayuda) n.contratar()?.hacer(); } return; }
    if (n.fase === 'abierta') { n.t += h; if (n.t < N.dia) return; n.t = N.dia; n.fase = 'cerrada'; n.resto = N.recoger; n.venta = false; on.abierto = false; n.cambiosLuz++; const c = n.cuenta(); n.avisa(c.dia === n.dia ? `Cerraste. En un rato pagas ${c.nombre}: ${dinero(c.monto)}` : 'Cerraste. Tienes un rato para poner la tienda al día', 'dia'); return; }
    if ((n.resto -= h) <= 0) n.cerrarDia(); }
  /** Lo que corre solo: reloj, luz, lavadoras y ventas en línea. */
  n.paso = (h, on) => { if (n.resultado) return; turno(h, on); if (n.resultado) return; if (n.fase === 'abierta') n.luz += h * (on.luces * N.gasto.luces + on.aire * N.gasto.aire + on.abanico * N.gasto.abanico + on.letrero * N.gasto.letrero + on.aro * N.gasto.aro);
    if (n.fase === 'abierta') n.orden = Math.max(0, n.orden - h * .004); n.maquinas.forEach((m, i) => { if (m.t > 0 && !n.sinLuz && (m.t -= h) <= 0) { m.t = 0; for (const p of m.piezas) p.manchada = false; n.avisa('Ropa lista en la lavadora', 'listo', true); } });
    n.pasoEnLinea(h); if (n.fase === 'abierta') n.pasoPuestos(h); n.pasoAverias(h, on);
    if (n.fase === 'abierta' && n.aviso !== n.dia && N.dia - n.t < N.apuro) { n.aviso = n.dia; const c = n.cuenta(), falta = c.monto - n.caja; if (c.dia === n.dia) n.avisa(falta > 0 ? `Ya casi cierras. Te faltan ${dinero(falta)} para ${c.nombre}` : `Ya casi cierras. Tienes para ${c.nombre}`, falta > 0 ? 'mal' : 'paga'); } };

  ponerLibro(n, N); ponerDemanda(n, semilla); ponerTratos(n, N); ponerPortal(n, N, semilla); n.redes.seguidores = Math.max(n.redes.seguidores, Math.min(previo?.seguidores ?? 0, N.redes.empieza * 2)); ponerPuestos(n, N); ponerReposteria(n, N, semilla); ponerAverias(n, N); ponerCuento(n, N, previo?.cuento); ponerAyudante(n, N); if (previo) for (const k of ['borradores', 'linea', 'pedidos']) n[k] = structuredClone(previo[k] ?? []); /* lo que estaba en la página sigue ahí */ if (previo?.sigue) n.volver(previo.sigue); n.avisa(`${previo?.sigue ? `Seguimos el ${DIAS[n.dia].toLowerCase()}. ` : N.semana > 1 ? `Semana ${N.semana}. ` : ''}Hoy buscan ★ ${n.dicen()}`, 'dia'); return n;
}
