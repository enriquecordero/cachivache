// redes.js: las redes de la tienda. Caralibro trae gente a la puerta; Instafoto mueve lo que está en la página. Una publicación por día en cada una.
import { clamp, random } from './motor/mate.js';
import { varias } from './demanda.js';
import { dinero } from './precio.js';

export const REDES = ['Caralibro', 'Instafoto'];
const GENTE = ['Wanda', 'Papo', 'Glory', 'Chago', 'Millie', 'Kique', 'Nydia', 'Tati'];
export function ponerRedes(n, N, semilla) {
  const P = N.redes, z = random(semilla * 9173 + 5), uno = l => l[Math.floor(z() * l.length)]; /* azar propio: quien no publica juega la misma semana de siempre */
  const R = n.redes = { seguidores: P.empieza, visitas: 0, ventas: 0, dia: [-1, -1], ultimo: [null, null], comentarios: [], llegan: [], empuje: 0, estrella: 0, brillo: 0, viene: null, mr: 0 };
  const alcance = () => clamp(R.seguidores / P.empieza, .6, 2.2), suma = v => { R.seguidores = Math.max(5, R.seguidores + v); }, fama = v => { n.fama = clamp(n.fama + v, .4, 1.4); };
  n.publico = red => R.dia[red] === n.dia;
  /** Ropa limpia de este tipo a la venta en la tienda: lo que se puede prometer sin mentir. */
  const hay = tipo => n.colgadas().filter(q => q.p.tipo === tipo && !q.p.manchada).length;
  function postea(red, que) {
    const paga = que === 'anuncio' ? P.doble : que === 'mr' ? .4 : 1, a = alcance() * paga, p = red ? n.linea[0]?.p : n.colgadas().find(q => n.buscada(q.p))?.p; R.dia[red] = n.dia; if (que === 'anuncio') n.mueve('gastos', -P.anuncio);
    const mas = que === 'mr' ? [10, 6, 3][Math.min(2, R.mr++)] : que === 'anuncio' ? 6 : 3; suma(mas); R.ultimo[red] = { que, gusta: 0, tope: Math.round(R.seguidores * (que === 'mr' ? .9 : .4) * (que === 'anuncio' ? 2 : 1)), dia: n.dia, tela: p?.tela ?? 3, tipo: p?.tipo };
    if (red === 0) { R.empuje += P.dura * a; if (que === 'pieza') R.estrella += P.dura * a; } else R.brillo += P.brilla * a;
    R.llegan.push({ red, t: 9 + z() * 8 }); if (z() < .6) R.llegan.push({ red, t: 24 + z() * 12 });
    n.compu('redes'); return que === 'mr' ? `A la gente le encanta MR: ${mas} seguidores más` : red === 0 ? 'Publicado. Prepárate: viene más gente' : 'Publicado. Más gente ve tu página'; }
  /** Pestaña Redes: contestar primero, luego publicar. */
  n.verRedes = abre => {
    const c = R.comentarios[0], cierra = { t: 'Cerrar', d: 'Volver a la tienda', hacer: () => '' };
    if (c) { const quita = f => () => { R.comentarios.splice(R.comentarios.indexOf(c), 1); const t = f(); if (n.pendientes()) n.compu(); return t; }, calla = { t: 'No contestar', d: 'Pierdes algún seguidor', hacer: quita(() => { suma(-2); return 'Se quedó sin respuesta'; }) }, de = `${c.quien} en ${REDES[c.red]}:`;
      const l = { hay: { t: `${de} «¿Tienen ${varias(c.tipo)} hoy?»`, bien: hay(c.tipo) ? 0 : 1, o: [{ t: 'Sí, ven hoy', d: 'Si no hay, se molesta', hacer: quita(() => { if (hay(c.tipo)) { suma(3); R.viene = c.tipo; R.empuje += 8; return 'Viene de camino'; } suma(-4); fama(-.06); return `No tenías ${varias(c.tipo)}. Se molestó`; }) }, { t: 'Hoy no hay', d: 'Agradece la verdad', hacer: quita(() => { suma(1); return 'Agradece que se lo digas'; }) }, calla] },
        hora: { t: `${de} «¿A qué hora cierran?»`, bien: 0, o: [{ t: 'A las cinco', d: 'Todos los días', hacer: quita(() => { suma(2); R.empuje += 6; return 'Dice que pasa antes de las cinco'; }) }, { t: 'A las ocho', d: 'Suena mejor', hacer: quita(() => { suma(-3); fama(-.05); return 'Va a encontrar cerrado'; }) }, calla] },
        caro: { t: `${de} «¿Eso por ropa usada? ¡Carísimo!»`, bien: 0, o: [{ t: 'Contestar con calma', d: 'Queda bien la tienda', hacer: quita(() => { fama(.03); suma(1); return 'Otros te dan la razón'; }) }, { t: 'Contestar brava', d: 'Todo el mundo lo comenta', hacer: quita(() => { suma(12); fama(-.07); n.cara = 'brava'; return 'Se regó: 12 seguidores más, pero quedaste mal'; }) }, { t: 'Borrarlo', d: 'Alguien se da cuenta', hacer: quita(() => { suma(-3); return 'Lo borraste'; }) }] },
        mr: { t: `${de} «¿El perrito se vende?»`, bien: 0, o: [{ t: '¡MR no se vende!', d: 'A la gente le da risa', hacer: quita(() => { suma(6); return '6 seguidores más'; }) }, { t: 'Ven a conocerlo', d: 'Trae a alguien a la tienda', hacer: quita(() => { suma(2); R.empuje += 12; return 'Viene a conocer a MR'; }) }, calla] } }[c.que];
      return abre({ tipo: 'comentario', tab: 'redes', foco: c, bien: l.bien, titulo: l.t, opciones: l.o }); }
    const ya = r => (n.publico(r) ? 'Ya publicaste hoy ahí. Mañana otra vez' : null);
    return abre({ tipo: 'redes', tab: 'redes', titulo: n.publico(0) && n.publico(1) ? 'Ya publicaste en las dos. Mañana otra vez' : '¿Dónde publicas hoy?', opciones: [{ t: REDES[0], d: n.publico(0) ? 'Ya publicaste hoy' : 'Trae gente a la tienda', no: ya(0), hacer: () => elige(0, abre) }, { t: REDES[1], d: n.publico(1) ? 'Ya publicaste hoy' : 'Mueve lo que vendes en línea', no: ya(1), hacer: () => elige(1, abre) }, cierra] }); };
  function elige(red, abre) {
    const k = n.colgadas().filter(q => n.buscada(q.p) && !q.p.manchada).length, sin = red && !n.linea.length ? 'Primero publica una pieza en Productos' : null, pobre = n.caja < P.anuncio ? 'No alcanza la caja' : null;
    return abre({ tipo: 'post', tab: 'redes', red, titulo: `¿Qué subes a ${REDES[red]}?`, opciones: [
      red ? { t: 'Lo que hay en línea', d: 'Se vende más rápido', no: sin, hacer: () => postea(1, 'pieza') } : { t: 'Lo ★ de hoy', d: `Vienen a buscarlo. Tienes ${k}`, hacer: () => postea(0, 'pieza') },
      { t: 'Una foto de MR', d: 'Más seguidores, menos ventas', hacer: () => postea(red, 'mr') },
      { t: `Anuncio · ${dinero(P.anuncio)}`, d: red ? 'Lo ve mucha más gente' : 'Viene mucha más gente', no: pobre ?? sin, hacer: () => postea(red, 'anuncio') }] }); }
  /** Cuánto más rápido se mueve la página ahora. */
  n.vuela = () => (R.brillo > 0 ? P.rapido : 1);
  n.pasoRedes = h => {
    for (const l of n.linea) { const v = h * P.vistas * alcance() * (R.brillo > 0 ? 3 : 1); l.vistas = (l.vistas ?? 0) + v; R.visitas += v; } for (const u of R.ultimo) if (u) u.gusta += (u.tope - u.gusta) * Math.min(1, h * .06); if (R.brillo > 0 && n.linea.length) R.brillo -= h;
    if (n.fase !== 'abierta') return; R.empuje = Math.max(0, R.empuje - h); R.estrella = Math.max(0, R.estrella - h);
    for (let i = R.llegan.length - 1; i >= 0; i--) { const q = R.llegan[i]; if ((q.t -= h) > 0 || R.comentarios.length > 1) continue; R.llegan.splice(i, 1); const que = uno(R.ultimo[q.red]?.que === 'mr' ? ['mr', 'mr', 'hora'] : q.red ? ['hay', 'caro', 'caro'] : ['hay', 'hay', 'hora', 'caro']); R.comentarios.push({ red: q.red, que, quien: uno(GENTE), tipo: uno(z() < .6 ? n.buscan() : ['Blusa', 'Camisa', 'Polo', 'Camiseta', 'Abrigo', 'Chaqueta']), t: P.espera }); n.avisa(`Comentario nuevo en ${REDES[q.red]}`, 'listo', true); }
    for (let i = R.comentarios.length - 1; i >= 0; i--) { const c = R.comentarios[i]; if (n.decide?.foco === c || (c.t -= h) > 0) continue; R.comentarios.splice(i, 1); suma(-3); n.avisa('Nadie contestó un comentario: 3 seguidores menos', 'mal'); } };
  /** Al terminar el día, lo que no se contestó se pierde sin castigo. */
  n.cerrarRedes = () => { R.comentarios.length = R.llegan.length = 0; R.empuje = R.estrella = 0; R.viene = null; };
}
