// cuento.js: mete la historia de la caja en la tienda. Qué se puede hacer con ella, quién viene a hablar y qué deja cada decisión.
import { crearHistoria } from './motor/historia.js';
import { HISTORIA } from './historia.js';
import { dinero } from './precio.js';

const LLAMA = 'Viky, ven un momento', saludo = id => id.endsWith('-saluda');
/** previo: cómo quedó la historia la semana pasada, o nada. */
export function ponerCuento(n, N, previo = null) {
  const h = crearHistoria(HISTORIA), C = N.cuento, vino = {}, ahora = () => n.dia * N.dia + n.t;
  const pasa = id => { const r = h.evento(id); n.cambiosCaja++; return r.texto; }, toca = () => h.misionActual?.id ?? null;
  /** Lo que esa persona tiene pendiente por decir de la caja, o null si solo saluda. */
  const pendiente = id => !!HISTORIA.personajes[id] && !h.final && n.dia >= C.desde[id === 'nereida' && toca() === 'decidir' ? 'entrega' : id] && h.hablables(id).some(d => !saludo(d));
  if (previo) h.cargar(previo.h); const vieja = !!h.final; /* la historia ya terminó otra semana: no se vuelve a contar */ let guardados = !!previo?.guardados;
  const decidir = () => n.abre({ tipo: 'zapatos', valor: C.zapatos, titulo: 'Estos zapatos son de Doña Nereida. Los pagó hace años y nunca se los dieron', opciones: [{ t: 'Guardárselos', d: `${n.dia < C.desde.entrega ? 'Ella viene desde el jueves' : 'Ella pasa por aquí'}. No da dinero, pero vendrá más gente`, hacer: () => { guardados = true; return 'Guardados. Dáselos cuando venga'; } }, { t: 'Venderlos', d: `Entran ${dinero(C.zapatos)} ahora. Ella se queda sin zapatos`, hacer: () => { n.mueve('otros', C.zapatos); return pasa('zapatos-vendidos'); } }] });
  n.cambiosCaja = 0;
  n.cuento = {
    get caja() { return h.mundo.caja; }, get mision() { return toca(); }, get objetivo() { return h.misionActual?.objetivo ?? ''; }, get banderas() { return h.banderas; }, get final() { return h.final?.id ?? null; }, pendiente,
    reservado: id => !h.final && !!HISTORIA.personajes[id], // mientras dure la historia, no rentan mesa
    /** A quién le toca venir: desde el martes, una vez al día; el sábado vuelve si no le hablaste. */
    cita() { const id = ['nereida', 'nando'].find(k => pendiente(k) && (vino[k] === undefined || Math.floor(vino[k] / N.dia) < n.dia || (n.dia === 5 && ahora() - vino[k] > C.vuelve))); return id ?? null; },
    llega(id) { if (pendiente(id)) { vino[id] = ahora(); return LLAMA; } return h.hablables(id).every(saludo) ? h.dialogo(id)?.texto ?? null : null; },
    /** Lo que se hace con la caja y con el espejo. */
    accion(o) {
      if (o.id === 'espejo' && !h.falta('espejo-visto').length && !h.tiene('espejo-visto') && !h.final) return { si: true, t: 'Mirar detrás del espejo', dura: 1.2, hacer: () => pasa('espejo-visto') };
      if (o.id !== 'caja') return null;
      return { cerrada: { si: true, t: 'Abrir la caja', dura: C.abrir, hacer: () => pasa('caja-abierta') }, abierta: toca() === 'decidir' ? { si: true, t: guardados ? 'Mirar los zapatos guardados' : 'Decidir qué hacer con los zapatos', dura: .35, hacer: decidir } : { si: true, t: 'Leer la nota', hacer: () => '«Mira detrás del espejo». Está al lado de los probadores' }, flor: { si: true, t: 'Mirar la flor', hacer: () => 'La dejó Doña Nereida' }, vacia: { si: true, t: 'Mirar la caja vacía', hacer: () => 'Solo queda el recibo: «Pagado»' } }[h.mundo.caja]; },
    get guardados() { return guardados; }, get busca() { return toca() === 'buscar-duena' && !h.tiene('espejo-visto'); }, get decide() { return toca() === 'decidir' && !guardados; },
    /** Abre lo que esa persona viene a decir. Falso si no hay nada pendiente. */
    charla(c) { if (!pendiente(c.persona)) return false; const r = h.dialogo(c.persona), busca = { t: 'Preguntarle qué busca', d: 'Seguir con la venta', hacer: () => n.charlar(c) };
      n.abre({ tipo: 'cuento', cliente: c, valor: 0, entrega: c.persona === 'nereida' && toca() === 'decidir', titulo: `«${r.texto}»`, opciones: c.persona === 'nereida' && toca() === 'decidir' ? [{ t: 'Darle sus zapatos', d: 'Ya los pagó. No entra dinero', hacer: () => { n.fama = Math.min(1.4, n.fama + C.fama); c.habla('¡El sábado voy a bailar!'); return pasa('zapatos-entregados'); } }, { ...busca, d: 'Los zapatos siguen en la caja' }] : [busca, { t: 'Darle las gracias', d: 'Sigue mirando', hacer: () => { c.di('sigue'); return ''; } }] }); return true; },
    guardar: () => ({ h: h.serializar(), guardados }),
    /** Lo que se cuenta al terminar la semana. */
    cierre: () => vieja ? '' : h.final?.texto ?? (h.mundo.caja === 'cerrada' ? 'La caja de la puerta sigue sin abrir.' : 'Los zapatos de la caja siguen esperando a su dueña.'),
  };
}
