// pantalla-compu.js: cómo se ve la tienda en línea: pestañas, cifras, tarjetas de productos y publicaciones. No decide nada.
import { PESTANAS } from './portal.js';
import { REDES } from './redes.js';
import { dinero } from './precio.js';
import { TELAS } from './ropa.js';
import { ENTRA, SALE } from './libro.js';

const $ = id => document.getElementById(id), nodo = (t, clase, ...hijos) => { const e = document.createElement(t); if (clase) e.className = clase; e.append(...hijos); return e; };
export function crearPantallaCompu(alPestana) {
  const tabs = PESTANAS.map(([k, t]) => { const b = nodo('button', '', nodo('span', '', t), nodo('i', '')); b.type = 'button'; b.dataset.tab = k; b.onclick = () => { alPestana(k); b.blur(); }; return b; }); $('d-tabs').replaceChildren(...tabs); let firma = '';
  const foto = (tela, tipo) => { const i = nodo('i', `foto${tipo === 'Abrigo' || tipo === 'Chaqueta' ? ' largo' : ''}`); i.style.setProperty('--tela', TELAS[tela]); return i; };
  const tarjeta = (x, p, precio, como, d) => { const li = nodo('li', x === d.foco ? 'foco' : '', foto(p.tela, p.tipo), nodo('b', '', p.nombre), nodo('b', '', precio), nodo('span', '', como)); return li; };
  const productos = (n, d) => [...n.borradores.map(b => tarjeta(b, b.p, dinero(b.p.valor), b.regreso ? 'Nadie escribió' : 'Borrador', d)), ...n.linea.map(l => tarjeta(l, l.p, dinero(l.precio), l.oferta ? `Ofrecen ${dinero(l.oferta)}` : `${Math.floor(l.vistas ?? 0)} visitas`, d))];
  const pedidos = (n, d) => [...n.linea.filter(l => l.oferta).map(l => tarjeta(l, l.p, dinero(l.precio), `Ofrecen ${dinero(l.oferta)}`, d)), ...n.pedidos.map(q => tarjeta(q, q.p, dinero(q.precio), 'Por enviar', d))];
  /** Cada red con lo último que subiste y sus me gusta. */
  const redes = (n, d) => REDES.map((r, i) => { const u = n.redes.ultimo[i], suya = d.foco?.red === i || d.red === i, img = u?.que === 'mr' ? nodo('i', 'foto perro') : u ? foto(u.tela, u.tipo) : nodo('i', 'foto nada'); return nodo('li', `red red${i}${suya ? ' foco' : ''}`, nodo('b', '', r), img, nodo('span', '', u ? `${Math.round(u.gusta)} me gusta` : 'Sin publicar'), nodo('span', 'hoy', n.publico(i) ? 'Publicado hoy' : 'Hoy no has publicado')); });
  const cifras = n => [['Ventas', dinero(n.redes.ventas)], ['Visitas', Math.floor(n.redes.visitas)], ['Seguidores', n.redes.seguidores], ['Por enviar', n.pedidos.length]];
  /** La tabla de Ventas o de Inventario: { cabeza, filas }, donde cada fila es una lista de celdas. */
  const tabla = d => d.reporte ? { clase: 'cuentas', cabeza: ['Entró', dinero(d.reporte.entro), 'Salió', dinero(d.reporte.salio)], filas: ENTRA.map((_, i) => [...d.reporte.entra[i], ...d.reporte.sale[i]].map(v => (typeof v === 'number' ? dinero(v) : v))) } : d.prendas ? { clase: 'prendas', cabeza: ['Prenda', 'Colgadas', 'Atrás', 'Sucias', 'Ventas'], filas: d.prendas.map(p => [`${p.tipo}${p.busca ? ' ★' : ''}`, p.colgadas, p.atras, p.sucias, p.vendidas]), marca: i => d.prendas[i].busca } : d.lugares ? { clase: 'lugares', cabeza: ['Lugar', 'Hay', 'Caben', 'Sucias', 'Valen'], filas: d.lugares.map(l => [l.t, l.hay, l.caben, l.sucias, dinero(l.valor)]) } : null;
  const dibujar = t => { $('d-tabla').className = t.clase; const fila = (f, k, marca) => nodo('tr', marca ? 'busca' : '', ...f.map((v, i) => { const e = nodo(k === 'th' || !i ? 'th' : 'td', '', String(v)); if (k === 'th') e.scope = 'col'; else if (!i) e.scope = 'row'; return e; })); $('d-tabla').replaceChildren(nodo('thead', '', fila(t.cabeza, 'th')), nodo('tbody', '', ...t.filas.map((f, i) => fila(f, 'td', t.marca?.(i))))); };
  return { cuadro(n, d) { const si = !!d?.compu; for (const id of ['d-tabs', 'd-cifras', 'pagina']) $(id).hidden = !si; if (!si) { firma = ''; $('d-tabla').hidden = true; return; }
      const t = tabla(d), l = { inicio: () => [], inventario: () => [], productos: () => productos(n, d), pedidos: () => pedidos(n, d), redes: () => redes(n, d) }[d.tab](), c = d.reporte ? [['Ganancia', dinero(d.reporte.queda)], ['Vendidas', d.reporte.piezas]] : d.tab === 'redes' ? cifras(n).slice(1, 3) : [], f = [d.tab, d.tipo, ...l.map(x => x.className + x.textContent), c, t && [t.cabeza, t.filas], PESTANAS.map(p => n.avisosDe(p[0]))].join('|'); if (f === firma) return; firma = f;
      $('d-tabla').hidden = !t; if (t) dibujar(t); $('pagina').hidden = !l.length; $('pagina').replaceChildren(...l); $('d-cifras').hidden = !c.length; $('d-cifras').replaceChildren(...c.map(([t, v]) => nodo('div', '', nodo('dt', '', t), nodo('dd', '', String(v)))));
      for (const b of tabs) { const k = b.dataset.tab, q = n.avisosDe(k); b.toggleAttribute('aria-current', k === d.tab); b.lastChild.textContent = q || ''; b.lastChild.hidden = !q; } } };
}
