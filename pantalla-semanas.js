// pantalla-semanas.js: las tarjetas de mejoras entre una semana y otra, y cómo se sigue desde el inicio. Las reglas están en semanas.js.
import { ajustar, MEJORAS } from './semanas.js';
import { DIAS } from './reglas.js';
import { PARAMETROS as P } from './parametros.js';
import { dinero } from './precio.js';

const $ = id => document.getElementById(id), nodo = (t, clase, texto) => { const e = document.createElement(t); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; return e; };
export function crearPantallaSemanas(campana, { alComprar, alBorrar }) {
  function tarjeta(m) { const e = campana.estado(m), li = nodo('li', e.comprada ? 'tuya' : e.abierta ? '' : 'cerrada'), texto = nodo('div'), b = nodo('button', e.comprada || !e.abierta || e.falta ? '' : 'principal', e.comprada ? 'Ya es tuyo' : !e.abierta ? `Semana ${m.semana}` : e.falta ? `${dinero(m.precio)}, faltan ${dinero(e.falta)}` : `Comprar ${dinero(m.precio)}`);
    texto.append(nodo('b', '', m.nombre), nodo('span', '', m.hace)); b.type = 'button'; b.disabled = e.comprada || !e.abierta || e.falta > 0; b.onclick = () => { if (!campana.comprar(m.id)) return; alComprar(m); pinta(); ($('mejoras').querySelector('button:not(:disabled)') ?? $('abrir-semana')).focus({ preventScroll: true }); }; li.append(texto, b); return li; }
  function pinta() { $('t-mejoras').textContent = `Semana ${campana.semana}`; const queda = MEJORAS.filter(m => !campana.estado(m).comprada), orden = [...queda, ...MEJORAS.filter(m => !queda.includes(m))]; /* lo que ya es tuyo va al final */
    $('ahorros').textContent = !queda.length ? `Tienes ${dinero(campana.ahorros)} en ahorros y ya compraste todo. La tienda está completa.` : `Tienes ${dinero(campana.ahorros)} en ahorros. Úsalos para mejorar la tienda, o guárdalos. Esta semana la renta es ${dinero(ajustar(P.negocio, campana).renta)}.`; $('mejoras').replaceChildren(...orden.map(tarjeta)); $('abrir-semana').textContent = `Empezar la semana ${campana.semana}`; }
  const CERO = $('de-cero').textContent; let pregunte = 0;
  $('de-cero').onclick = e => { const b = e.currentTarget; if (b.textContent === CERO) { b.textContent = 'Sí, perder todo lo que tengo'; pregunte = e.timeStamp; return; } if (e.timeStamp - pregunte < 700) return; campana.deCero(); alBorrar(); };
  return { pinta, /** En el inicio: seguir donde iba, o empezar. */ inicio() { const f = campana.foto, l = campana.puntajes, sigue = campana.semana > 1 || campana.ahorros > 0 || !!f || l.length > 0; $('puntajes').hidden = !l.length; $('puntajes').replaceChildren(...l.slice(-4).reverse().map(p => nodo('li', '', `Semana ${p.semana}: ${p.gano ? 'ganada' : 'perdida'}, quedaron ${dinero(p.quedo)}, ${p.vendidas} piezas`))); $('jugar').textContent = f ? `Seguir desde el ${DIAS[f.sigue.dia].toLowerCase()}${campana.semana > 1 ? `, semana ${campana.semana}` : ''}` : sigue && campana.semana > 1 ? `Jugar la semana ${campana.semana}` : 'Jugar'; $('de-cero').hidden = !sigue; $('ver-mejoras').hidden = campana.semana < 2 || !!f; /* las mejoras se compran entre semanas */ $('ver-mejoras').textContent = `Mejoras · ${dinero(campana.ahorros)}`; $('de-cero').textContent = CERO; } };
}
