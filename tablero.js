// tablero.js: lo que se lee en pantalla mientras juegas. Reloj, caja, cuenta, manos, letrero flotante y decisiones.
import * as THREE from 'three';
import { DIAS } from './reglas.js';
import { dinero, precio } from './precio.js';
import { TELAS } from './ropa.js';

const $ = id => document.getElementById(id), pon = (el, t) => { if (el.textContent !== t) el.textContent = t; };
const CAJA = { x: -3.4, z: -.6 };
export function crearTablero(mundo, alElegir) {
  const v = new THREE.Vector3(), botones = [...document.querySelectorAll('#decide button')], globos = [...document.querySelectorAll('.globo')]; let abierta = null, caja = null, late = 0; botones.forEach((b, i) => { b.onclick = () => alElegir(i); });
  /** La página de la tienda: una tarjeta por pieza, con su precio y cómo va. */
  function pagina(n, d) { const u = $('pagina'); u.hidden = !d.compu; if (!d.compu) return; const l = [...n.linea.map(l => [l, l.p, dinero(l.precio), l.oferta ? `Ofrecen ${dinero(l.oferta)}` : 'Esperando']), ...n.borradores.map(b => [b, b.p, dinero(b.p.valor), b.regreso ? 'Nadie escribió' : 'Sin publicar']), ...n.pedidos.map(q => [q, q.p, dinero(q.precio), 'Por enviar'])];
    u.replaceChildren(...l.map(([x, p, v, como]) => { const li = document.createElement('li'), foto = document.createElement('i'), a = document.createElement('b'), c = document.createElement('span'); foto.style.background = TELAS[p.tela]; a.textContent = `${p.nombre} · ${v}`; c.textContent = como; li.classList.toggle('foco', x === d.foco); li.append(foto, a, c); return li; })); }
  /** Globos sobre quien habla: los tres más cercanos. */
  function hablar(nivel, d) { const c = mundo.camera, cerca = nivel.lista.filter(q => q.dice && q !== d?.cliente).sort((a, b) => Math.hypot(a.x - nivel.quien.x, a.z - nivel.quien.z) - Math.hypot(b.x - nivel.quien.x, b.z - nivel.quien.z)); globos.forEach((g, i) => { const q = cerca[i]; if (q) v.set(q.x, 1.98, q.z).project(c); g.hidden = !q || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.2; if (g.hidden) return; pon(g, q.dice); const m = g.offsetWidth / 2 + 8; g.style.left = `${Math.max(m, Math.min(innerWidth - m, (v.x + 1) * innerWidth / 2))}px`; g.style.top = `${Math.max(120, (1 - v.y) * innerHeight / 2)}px`; }); }
  /** Cuánta gente espera en la caja, cuánto aguanta quien menos aguanta y hacia dónde queda. Se ve desde cualquier rincón. */
  function caja_(nivel, n) { const l = n.fila.filter(c => c.enFila), f = $('fila'); f.hidden = !l.length; if (!l.length) return; const p = Math.min(...l.map(c => Math.max(0, c.paciencia / c.aguante))), q = nivel.quien, g = Math.round((nivel.camara - Math.atan2(CAJA.x - q.x, CAJA.z - q.z)) * 180 / Math.PI);
    pon(f.lastElementChild, `En caja: ${l.length}`); f.classList.toggle('urge', p < .35); f.style.setProperty('--va', `${Math.round(p * 100)}%`); f.firstElementChild.style.transform = `rotate(${g}deg)`; }
  return { cuadro(nivel, con, dt, viendo) { const n = nivel.negocio, c = n.cuenta(); pon($('dia'), `${DIAS[n.dia]} · ${n.hora()}`); pon($('caja'), dinero(n.caja)); pon($('cuenta'), `${DIAS[c.dia]}: ${dinero(c.monto)}`); $('cuenta').classList.toggle('falta', n.caja < c.monto && c.dia - n.dia <= 1);
      if (caja !== null && Math.round(caja) !== Math.round(n.caja)) { late = .5; $('caja').dataset.va = n.caja > caja ? 'sube' : 'baja'; } caja = n.caja; if ((late -= dt) <= 0) delete $('caja').dataset.va;
      caja_(nivel, n);
      const m = n.manos.map(p => `${p.nombre} ${dinero(precio(p))}${p.manchada ? ' manchada' : ''}`).join(' · '); const lleva = n.bulto ? `Bolsa sin abrir · ${n.bulto.length} piezas` : m; pon($('manos'), lleva); $('manos').hidden = !lleva; document.body.toggleAttribute('data-otra', !!nivel.otra); pon($('consejo'), nivel.consejo); $('consejo').hidden = !nivel.consejo || !!n.decide;
      const d = n.decide; $('decide').hidden = !d; document.body.toggleAttribute('data-decide', !!d); hablar(nivel, d);
      if (d) { if (abierta !== d) { abierta = d; pon($('d-titulo'), d.titulo); pon($('d-quien'), d.cliente?.nombre ?? 'Cachivache en línea'); $('decide').classList.toggle('compu', !!d.compu); pagina(n, d); botones.forEach((b, i) => { const o = d.opciones[i]; b.hidden = !o; if (!o) return; b.querySelector('b').textContent = o.t; b.querySelector('span').textContent = o.d; b.classList.toggle('no', !!o.no); }); } botones.forEach((b, i) => b.classList.toggle('elegida', i === d.i)); } else abierta = null;
      const l = $('cerca'), a = nivel.accion, o = nivel.cerca; l.hidden = !o || !a || !!d || !viendo; if (l.hidden) return; pon(l, (a.si ? `${con === 'dedo' ? 'Usar' : con === 'mando' ? 'X' : 'E'} · ${a.t}` : a.t) + (nivel.otra ? `\n${con === 'dedo' ? 'Bolsa' : con === 'mando' ? 'A' : 'Espacio'} · ${nivel.otra.t}` : '')); l.classList.toggle('no', !a.si); l.style.setProperty('--va', `${Math.round(nivel.avance * 100)}%`);
      v.set(o.x, o.y ?? 1.3, o.z).project(mundo.camera); const w = innerWidth, h = innerHeight, m2 = l.offsetWidth / 2 + 12, detras = v.z > 1; l.style.left = `${Math.max(m2, Math.min(w - m2, (detras ? 0 : v.x) * w / 2 + w / 2))}px`; l.style.top = `${Math.max(h * (w < 761 ? .26 : .22) + 60 + l.offsetHeight, Math.min(h * (con === 'dedo' ? .6 : .74), detras ? h * .7 : h / 2 - v.y * h / 2))}px`; } };
}
