// camino.js: por dónde caminar sin chocar. Reparte el piso en cuadritos y mide desde cada uno cuánto falta para llegar.
import { empujar } from './motor/choques.js';

export function crearCamino(muros, { x: X, z: Z, fondo = Z, derecha = X }, { g = .2, radio = .3 } = {}) {
  const NX = Math.round((X + derecha) / g) + 1, NZ = Math.round((Z + fondo) / g) + 1, T = NX * NZ, libre = new Uint8Array(T), campos = new Map(), px = i => (i % NX) * g - X, pz = i => Math.floor(i / NX) * g - Z, celda = (x, z) => Math.max(0, Math.min(NX - 1, Math.round((x + X) / g))) + Math.max(0, Math.min(NZ - 1, Math.round((z + Z) / g))) * NX;
  for (let i = 0; i < T; i++) { const x = px(i), z = pz(i), [a, b] = empujar(x, z, 0, radio, muros); libre[i] = Math.hypot(a - x, b - z) < 1e-4 ? 1 : 0; }
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  const vecino = (i, [dx, dz]) => { const cx = i % NX + dx, cz = Math.floor(i / NX) + dz; if (cx < 0 || cz < 0 || cx >= NX || cz >= NZ) return -1; const n = cx + cz * NX; return libre[n] && (!dx || !dz || (libre[i + dx] && libre[i + dz * NX])) ? n : -1; };
  function medir(metas) { const d = new Float64Array(T).fill(Infinity), cola = [...metas]; for (const m of metas) d[m] = 0; for (let k = 0; k < cola.length; k++) { const i = cola[k]; for (const v of D) { const n = vecino(i, v); if (n >= 0 && d[i] + v[2] * g < d[n] - 1e-9) { d[n] = d[i] + v[2] * g; cola.push(n); } } } return d; }
  const cercana = (x, z) => { const c = celda(x, z); if (libre[c]) return c; let m = -1, md = Infinity; for (let i = 0; i < T; i++) if (libre[i]) { const e = Math.hypot(px(i) - x, pz(i) - z); if (e < md) { md = e; m = i; } } return m; };
  return { celdas: acepta => { const l = []; for (let i = 0; i < T; i++) if (libre[i] && acepta(px(i), pz(i))) l.push(i); return l; },
    campo(clave, metas) { let c = campos.get(clave); if (!c) campos.set(clave, c = medir(metas())); return c; },
    hacia(x, z) { const m = cercana(x, z); return this.campo(m, () => [m]); },
    /** Dirección para acercarse, o null si ya llegó. */
    rumbo(d, x, z) { const i = cercana(x, z); if (d[i] < g * .7) return null; let m = -1, md = d[i]; for (const v of D) { const n = vecino(i, v); if (n >= 0 && d[n] < md) { md = d[n]; m = n; } } if (m < 0) return null; const a = px(m) - x, b = pz(m) - z, l = Math.hypot(a, b) || 1; return [a / l, b / l]; },
    falta: (d, x, z) => d[cercana(x, z)] };
}
