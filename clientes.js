// clientes.js: la gente. Entra, saluda, mira, conversa, hace fila, se cansa y se va. Aquí solo hay reglas; el dibujo está en gente.js.
import { angle, clamp } from './motor/mate.js';
import { BUSCA, FRASES, VECINOS } from './charlas.js';
import { PERCHEROS } from './objetos.js';
import { precio } from './precio.js';
import { varias } from './demanda.js';
import { GIROS, SITIOS } from './puestos.js';

const PUERTA = [3, -7.5], BOLSAS = [-1, 9.6], FILA = [[-2.5, -1.3], [-2.5, -.5], [-2.5, .3], [-2.5, 1.1], [-1.8, 1.1], [-1.8, .3], [-1.8, -.5], [-1.8, -1.3]];
const ANTE = [...PERCHEROS.flatMap((p, b) => [[p.x - .8, p.z, b], [p.x + .8, p.z, b]]), [4.8, -1.6, 4], [4.8, 0, 4], [4.8, 1.6, 4], [-.4, -6.5, -1]]; // desde dónde se mira la ropa
export function crearClientes(n, camino, N, on) {
  const z = n.z, lista = [], TIPOS = Object.keys(BUSCA), uno = l => l[Math.floor(z() * l.length)]; let proximo = N.primero, folio = 0, grupo = 0, dia = -1; const s = { lista };
  const puede = (c, q) => n.cobro({ pieza: q.p, rebaja: c.rebaja }) <= c.quiere.tope;
  const ir = (c, x, y) => { c.campo = camino.hacia(x, y); };
  const fuera = (c, feliz) => { c.estado = 'sale'; c.enFila = c.quieto = false; c.feliz = feliz; const i = n.fila.indexOf(c); if (i >= 0) n.fila.splice(i, 1); ir(c, ...PUERTA); };
  const formar = c => { c.estado = 'fila'; n.fila.push(c); c.paciencia = c.aguante = N.paciencia * (.85 + z() * .3); };
  const mirar = c => { const suya = c.vueltas === 1 && uno(n.colgadas().filter(q => puede(c, q) && q.p.tipo === c.quiere.tipo && ANTE.some(a => a[2] === q.b))), v = uno(suya ? ANTE.filter(a => a[2] === suya.b) : ANTE); /* si no vio lo suyo, la segunda vez va a donde está */ c.estado = 'va'; c.barra = v[2]; ir(c, v[0], v[1] + Math.round((z() - .5) * 3) * .4 * (v[2] >= 0)); };
  /** Camino a la ropa, hay quien se para primero en una mesa rentada. */
  const visita = c => { const i = n.puestos.findIndex(q => q?.c.enPuesto && z() < GIROS[q.giro].gusta); if (i < 0) return mirar(c); c.mesa = i; c.barra = -2; c.estado = 'va'; ir(c, SITIOS[i].x + Math.round((z() - .5) * 3) * .4, SITIOS[i].z + .8); };
  function entra() { const q = n.quejas.findIndex(q => q.t <= 0), azar = z(), ya = new Set(lista.map(c => c.quien)), cita = q < 0 ? VECINOS.findIndex(v => v.id === n.cuento.cita()) : -1, citado = cita >= 0 && !ya.has(cita), giro = folio > 1 && !citado && q < 0 ? n.pideEspacio() : null, libres = VECINOS.map((_, i) => i).filter(i => !ya.has(i) && !(giro && n.cuento.reservado(VECINOS[i].id))), vuelve = citado ? cita : q >= 0 && !ya.has(n.quejas[q].quien) ? n.quejas[q].quien : uno(libres), v = VECINOS[vuelve];
    const c = { id: ++folio, quien: vuelve, nombre: v.nombre, persona: v.id, x: PUERTA[0], z: PUERTA[1], rumbo: 0, velocidad: 0, prisa: 1.5 + z() * .4, vueltas: citado ? -2 : 0, animo: 0, pieza: null, enFila: false, quieto: false, charlado: false, dice: '', hablando: 0, quejo: false, mesa: -1, enPuesto: false, tarjeta: z() < N.averia.tarjeta };
    c.di = tema => c.habla(uno(FRASES[tema])); c.habla = t => { c.dice = t; c.hablando = 1.6 + c.dice.length * .045; n.voces.push({ voz: v.voz, largo: c.dice.length }); }; c.listo = feliz => { c.enPuesto = false; fuera(c, feliz); }; c.alPuesto = s => { const i = n.fila.indexOf(c); if (i >= 0) n.fila.splice(i, 1); c.enFila = false; c.estado = 'puesto'; ir(c, s.x, s.z - .8); };
    c.lleva = p => { c.pieza = p; formar(c); }; c.busca = ({ p, b }) => { c.reserva = p; c.estado = 'va'; c.barra = b; ir(c, ...(ANTE.find(a => a[2] === b) ?? ANTE[0])); };
    if (q >= 0) { c.tipo = 'queja'; c.pieza = n.quejas.splice(q, 1)[0].p; c.di('queja'); formar(c); } else if (giro) { c.tipo = 'puesto'; c.giro = giro; c.di('pide'); formar(c); } else if (!citado && folio > 1 && azar < N.mezcla.vende) { c.tipo = 'vende'; c.pieza = n.pieza({ min: 12, factor: N.ofrecido, mancha: .35 }); c.pide = N.pide[0] + z() * (N.pide[1] - N.pide[0]); c.di('vende'); formar(c); }
    else if (!citado && folio > 1 && azar < N.mezcla.vende + N.mezcla.dona) { c.tipo = 'dona'; c.estado = 'va'; c.di('dona'); ir(c, ...BOLSAS); } else { c.tipo = n.vales - 12 * lista.filter(q => q.tipo === 'vale' && q.estado !== 'sale').length > 5 && z() < (n.dia >= 4 ? N.valesFin : N.mezcla.vale) ? 'vale' : 'compra'; c.quiere = { tipo: uno(z() < (n.redes.estrella > 0 ? .95 : N.buscan) ? n.buscan() : TIPOS), tope: 12 + Math.floor(z() * 5) * 5 + (n.dia >= 4 ? N.cobro : 0) }; if (n.redes.viene) { c.quiere.tipo = n.redes.viene; n.redes.viene = null; } /* a quien le contestaste que sí hay */ const suyo = c.tipo === 'compra' || citado ? n.cuento.llega(c.persona) : null; if (suyo) c.habla(suyo); else if (c.tipo === 'compra' && z() < N.dice) c.habla(`Busco ${BUSCA[c.quiere.tipo]}`); else c.di(c.tipo === 'vale' ? 'vale' : 'entra'); visita(c); if (!citado && n.averia?.tipo === 'bano' && z() < N.averia.espanta) { c.di('charco'); c.tapa = 1.6; } } lista.push(c); }
  function escoge(c) { if (c.reserva) { const p = c.reserva; c.reserva = null; n.cambios++; return c.lleva(p); }
    if (c.mesa >= 0) { n.venderPuesto(c.mesa, c); c.mesa = -1; if (z() < .5) c.di('compro'); return mirar(c); }
    const hay = n.colgadas().filter(q => (c.barra < 0 ? q.b < 2 : q.b === c.barra) && puede(c, q)), suyas = hay.filter(q => q.p.tipo === c.quiere.tipo && !q.p.manchada).sort((a, b) => b.p.valor - a.p.valor); let mejor = null, m = 0; for (let i = 0; i < 4 && hay.length; i++) { const q = uno(hay), v = precio(q.p) * (.6 + z() * .8) * (q.p.tipo === c.quiere.tipo ? 1.4 : 1); if (v > m) { m = v; mejor = q; } } if (suyas.length) mejor = suyas[0];
    const gusta = mejor ? (suyas.length ? N.suyo : N.antojo) + (n.venta ? N.venta.gana : 0) + c.animo + .25 * n.orden - (n.averia && n.averia.tipo !== 'apagon' ? N.averia.desgano : 0) - (mejor.p.manchada ? .4 : 0) - Math.min(.35, N.mugre * n.colgadas().filter(q => q.p.manchada).length) + (precio(mejor.p) > 7 ? .12 : 0) : 0; if (mejor && z() < gusta) { n.quitar(mejor); n.orden = Math.max(0, n.orden - .03); c.di('escoge'); c.lleva(mejor.p); } else if (++c.vueltas < 2) mirar(c); else { if (n.colgadas().some(q => puede(c, q) && q.p.tipo === c.quiere.tipo)) c.di('nada'); else c.habla(`No había ${varias(c.quiere.tipo)} para mí`); fuera(c, null); } }
  const comenta = c => c.di(!on.luces ? 'oscuro' : n.averia?.tipo === 'bano' && z() < .5 ? 'charco' : !on.aire && z() < .6 ? 'calor' : n.orden < .35 ? 'regado' : 'mira');
  s.puedeHablar = c => !c.charlado && (c.tipo === 'compra' || c.tipo === 'vale') && (c.estado === 'va' || c.estado === 'mira') && !c.reserva;
  s.paso = (h, viky) => { for (const q of n.quejas) q.t -= h;
    const quedan = N.dia - n.t; if (on.abierto && n.fase === 'abierta' && (proximo -= h * (n.redes.empuje > 0 ? N.redes.gente : 1)) <= 0) { if (lista.length < N.maximo && quedan > 12) entra(); const abre = N.cada * n.ritmos[n.dia] / clamp(n.fama, .5, 1.4) * (on.letrero ? .93 : 1) * (on.luces ? 1 : 1.9) * n.efecto('gente') * (n.venta ? N.venta.gente : 1) * (1 - n.vitrina.reduce((s, p) => s + (p ? n.buscada(p) ? N.vitrina[1] : N.vitrina[0] : 0), 0)); if (dia !== n.dia) { dia = n.dia; grupo = 0; } const T = N.tanda; proximo = abre * T.junta * (.6 + z() * .8) + (++grupo % T.de[dia] ? 0 : T.pausa[dia] * n.pausa); }
    const calor = (on.aire ? 1 : on.abanico ? 1.18 : 1.45) * (n.averia?.tipo === 'aire' ? N.averia.calor : 1) * n.efecto('calma') * (n.fase === 'abierta' ? 1 : 0); /* ya cerrados, quien quedó en fila espera sin prisa */
    for (let k = lista.length - 1; k >= 0; k--) { const c = lista[k]; if (c.hablando > 0 && (c.hablando -= h) <= 0) c.dice = '';
      if (c.quieto) { c.velocidad = 0; c.rumbo += angle(Math.atan2(viky.x - c.x, viky.z - c.z) - c.rumbo) * Math.min(1, h * 8); continue; }
      if (c.estado === 'fila') { const i = Math.min(n.fila.indexOf(c), FILA.length - 1); if (c.puesto !== i) { c.puesto = i; ir(c, ...FILA[i]); } }
      const d = c.estado === 'mira' ? null : camino.rumbo(c.campo, c.x, c.z); c.velocidad = d ? c.prisa : 0;
      if (d) { c.x += d[0] * c.prisa * h; c.z += d[1] * c.prisa * h; c.rumbo += angle(Math.atan2(d[0], d[1]) - c.rumbo) * Math.min(1, h * 9); }
      if (c.tapa > 0 && (c.tapa -= h) <= 0 && c.estado === 'va' && !c.reserva) { n.fama = clamp(n.fama - .02, .4, 1.4); n.perdidos++; fuera(c, false); continue; }
      if (c.estado === 'va' && !d) { if (c.tipo === 'dona') { n.donar(4); n.avisa('Dejaron una bolsa', 'dato'); fuera(c, true); } else { c.estado = 'mira'; c.t = c.reserva ? .6 : N.mirando[0] + z() * (N.mirando[1] - N.mirando[0]); c.rumbo = c.barra >= 0 ? Math.atan2((PERCHEROS[c.barra]?.x ?? 5.65) - c.x, 0) : Math.PI; if (!c.reserva && !c.dice && z() < .6) comenta(c); } }
      else if (c.estado === 'puesto' && !d) { c.enPuesto = true; c.rumbo += angle(-c.rumbo) * Math.min(1, h * 6); if (!c.dice && z() < h * .03) c.di('pregona'); }
      else if (c.estado === 'mira' && (c.t -= h) <= 0) escoge(c);
      else if (c.estado === 'fila' && c.tipo === 'vale' && n.vales < 1) c.tipo = 'compra'; // otra persona gastó lo último que debías
      else if (c.estado === 'fila') { if (!d) { c.enFila = true; c.rumbo += angle(-Math.PI / 2 - c.rumbo) * Math.min(1, h * 8); } if (n.decide?.cliente !== c && c.enFila) c.paciencia -= h * calor; if (!c.quejo && c.paciencia < c.aguante * .5) { c.quejo = true; c.di(on.aire ? 'espera' : 'calor'); }
        if (c.paciencia <= 0) { if (c.tipo === 'compra' || c.tipo === 'vale') { n.devolver(c.pieza); c.pieza = null; } n.fama = clamp(n.fama - .06, .4, 1.4); n.perdidos++; c.di('cansa'); fuera(c, false); } }
      else if (c.estado === 'sale' && !d) lista.splice(k, 1); } };
  /** Todos se van, menos quien tiene mesa. Al cerrar la puerta, quien ya estaba en la fila se queda a pagar. */
  s.vaciar = (conFila = true) => { for (const c of lista) { if (c.estado === 'puesto' || (!conFila && c.estado === 'fila')) continue; if (c.reserva) { n.devolver(c.reserva); c.reserva = null; } if (c.pieza && c.estado !== 'sale' && (c.tipo === 'compra' || c.tipo === 'vale')) { n.devolver(c.pieza); c.pieza = null; } if (c.estado !== 'sale') fuera(c, null); } proximo = N.primero + 1; };
  return s;
}
