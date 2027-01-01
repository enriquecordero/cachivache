// menus.js: moverse por las pantallas sin ratón. Flechas o cruceta cambian de botón, Enter o A escoge, Esc o B regresa.
const SALTO = .05; // cuánto mueve el mando una barra de volumen por toque
export function crearMenus(pantallas, { atras = {}, alTocar = () => {} } = {}) {
  let antes = {};
  const abierta = () => document.querySelector(`[data-pantalla="${pantallas.actual}"]`), lista = () => [...abierta().querySelectorAll('button,input,a[href]')].filter(n => !n.disabled && n.checkVisibility());
  const mover = d => { const l = lista(), i = l.indexOf(document.activeElement); l[i < 0 ? 0 : (i + d + l.length) % l.length]?.focus(); }, volver = () => atras[pantallas.actual]?.();
  const correr = d => { const n = document.activeElement; if (n?.type !== 'range') return; n.value = +n.value + d * SALTO; n.dispatchEvent(new Event('input', { bubbles: true })); };
  addEventListener('keydown', e => { if (e.repeat && e.code.endsWith('Enter') && e.target.closest?.('button')) return e.preventDefault(); /* dejar Enter apretado no compra ni borra */ if (pantallas.jugando || e.metaKey || e.ctrlKey || e.altKey) return; const d = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (d) { e.preventDefault(); mover(d); } else if (e.code === 'Escape' && !e.repeat) volver(); });
  document.addEventListener('click', e => { if (e.target.closest('button') && !pantallas.jugando) alTocar(); });
  /** Se llama en cada cuadro: el navegador no avisa cuando se toca el mando, hay que preguntarle. */
  return { cuadro() { const p = [...navigator.getGamepads?.() ?? []].find(p => p?.connected); if (!p) return; const b = i => !!p.buttons[i]?.pressed, y = p.axes[1] ?? 0, ya = { baja: b(13) || y > .6, sube: b(12) || y < -.6, izq: b(14), der: b(15), si: b(0), no: b(1) }, nuevo = k => ya[k] && !antes[k], hoy = pantallas.actual;
      if (!pantallas.jugando) { if (nuevo('baja')) mover(1); if (nuevo('sube')) mover(-1); if (nuevo('izq')) correr(-1); if (nuevo('der')) correr(1); if (nuevo('si')) document.activeElement?.closest(`[data-pantalla="${hoy}"]`) ? document.activeElement.click() : mover(1); else if (nuevo('no')) volver(); } antes = ya; } };
}
