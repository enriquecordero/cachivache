// lista.js: cómo se ven los pendientes: tres renglones con su flecha mientras juegas, y el repaso completo en Pausa. No decide nada.
import { PARAMETROS as P } from './parametros.js';

const $ = id => document.getElementById(id), caben = P.negocio.lista.caben, pon = (e, t) => { if (e.textContent !== t) e.textContent = t; };
export function crearLista() {
  const filas = Array.from({ length: caben }, () => { const li = document.createElement('li'), i = document.createElement('i'), t = document.createElement('span'); i.textContent = '↑'; i.setAttribute('aria-hidden', 'true'); li.append(i, t); li.hidden = true; return li; }), mas = document.createElement('li'); mas.className = 'mas'; $('pendientes').replaceChildren(...filas, mas); const visto = new Map();
  return { cuadro(nivel, d) { const l = nivel.pendientes, ul = $('pendientes'); ul.hidden = !l.length || !!d; for (const id of visto.keys()) if (!l.some(q => q.id === id)) visto.delete(id); if (ul.hidden) return;
      filas.forEach((li, k) => { const q = l[k]; li.hidden = !q; if (!q) return; pon(li.lastChild, q.t); if (visto.get(q.id) !== q.t) { visto.set(q.id, q.t); li.classList.remove('nuevo'); void li.offsetWidth; li.classList.add('nuevo'); } /* un renglón nuevo brilla una vez */
        li.classList.toggle('urge', q.urge); li.classList.toggle('vence', q.va !== null); li.style.setProperty('--va', `${Math.round((q.va ?? 1) * 100)}%`); const f = li.firstChild; f.classList.toggle('aqui', q.flecha == null); f.style.transform = q.flecha == null ? '' : `rotate(${Math.round(q.flecha * 180 / Math.PI)}deg)`; });
      const sobran = l.length - filas.filter(li => li.getClientRects().length).length; mas.hidden = sobran < 1; pon(mas, `y ${sobran} más en Pausa`); } };
}
/** En Pausa el reloj no corre: ahí se lee todo con calma. */
export function repasar(nivel) { const llena = (ul, l, nada) => ul.replaceChildren(...(l.length ? l : [nada]).map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); const caja = nivel.negocio.esperan().length;
  llena($('p-falta'), [...(caja ? [caja === 1 ? 'Atender a una persona en la caja' : `Atender a ${caja} personas en la caja`] : []), ...nivel.pendientes.map(q => q.t)], nivel.consejo || 'Nada por ahora'); llena($('p-paso'), nivel.pasado.slice(0, 5).map(a => `${a.hora} · ${a.texto}`), 'Todavía nada'); }
