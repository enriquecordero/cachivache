// camara-tienda.js: cámara sobre el hombro para un cuarto cerrado. Nunca atraviesa paredes ni techo: si algo tapa, se
// acerca y sube para mirar a Viky por encima.
import * as THREE from 'three';
import { angle, damp } from './motor/mate.js';
import { CUARTO, SALON } from './tienda.js';
import { ANEXO } from './tienda-anexo.js';
import { SALA } from './tienda-salon.js';

const CABEZA = 1.25; // punto de Viky que nunca debe quedar tapado
/** Qué parte del camino de a hacia b está libre de cajas { x, z, ax, az, vista: altura }. 1 = todo. */
export function libre(a, b, cajas, margen = .12) {
  let f = 1; for (const c of cajas) { if (!c.vista) continue; let t0 = 0, t1 = 1, toca = true;
    for (const [o, d, lo, hi] of [[a[0], b[0] - a[0], c.x - c.ax - margen, c.x + c.ax + margen], [a[1], b[1] - a[1], -1, c.vista + margen], [a[2], b[2] - a[2], c.z - c.az - margen, c.z + c.az + margen]]) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { toca = false; break; } continue; } let p = (lo - o) / d, q = (hi - o) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) { toca = false; break; } }
    if (toca && t0 < f) f = t0; } return f;
}

/** amplio(): si ya se compró el local de al lado. */
export function crearCamaraTienda(mundo, muros, amplio = () => false) {
  const c = mundo.camera, L = { x: SALON.x - .45, z: SALON.z - .2, y: SALON.alto - .25 }; let giro = 0, cabe = 1, lado = 0, x = 0, z = 0;
  c.near = .08; const [A0, A1] = ANEXO.hueco, orilla = cz => (amplio() && ((x > SALON.x && cz > ANEXO.z1) || (cz > SALA.fondo[0] + .15 && cz < SALA.fondo[1] - .15)) ? SALA.x1 - .3 : x > SALON.x || (cz > A0 + .15 && cz < A1 - .15) ? ANEXO.x1 - .3 : L.x), entreX = (v, cz) => Math.max(-L.x, Math.min(orilla(cz), v)), cabeX = (hx, hz, dx) => ((dx > 0 ? orilla(hz) : -L.x) - entreX(hx, hz)) / dx; // al salón nuevo solo se asoma por el hueco
  /** Hasta dónde llega la cámara hacia el fondo: a la trastienda solo se asoma por la puerta. */
  const [P0, P1] = CUARTO.puerta, fondo = cx => (cx > SALON.x ? amplio() ? SALA.z1 - .2 : ANEXO.z1 - .25 : z > SALON.z || (cx > P0 + .15 && cx < P1 - .15) ? CUARTO.z1 - .2 : L.z), entreZ = (v, cx) => Math.max(-L.z, Math.min(fondo(cx), v)), cabeZ = (hx, hz, dz) => ((dz > 0 ? fondo(hx) : -L.z) - entreZ(hz, hx)) / dz;
  /** El dintel y el techo bajito de la trastienda. */
  const techo = q => (q < 7.2 ? L.y : q < 7.75 ? L.y + (1.95 - L.y) * (q - 7.2) / .55 : q < 8.35 ? 1.95 : Math.min(CUARTO.alto - .25, 1.95 + (q - 8.35)));
  const espacio = (giro, { distancia, alto, hombro }, y = alto) => { const s = Math.sin(giro), k = Math.cos(giro), hx = x - k * hombro, hz = z + s * hombro, dx = -s * distancia, dz = -k * distancia; let t = 1; if (dx) t = Math.min(t, cabeX(hx, hz, dx)); if (dz) t = Math.min(t, cabeZ(hx, hz, dz)); return Math.min(t, libre([x, CABEZA, z], [hx + dx, y, hz + dz], muros)); };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3();
  return {
    /** Se acerca a mirar algo de frente, como la pantalla de la computadora. peso: 0 sigue a Viky, 1 mira de frente. */
    frente(desde, hacia, peso) { if (peso < .01) return; const f = peso * peso * (3 - 2 * peso); A.set(...desde); B.set(...hacia); Q.setFromRotationMatrix(M.lookAt(A, B, c.up)); c.position.lerp(A, f); c.quaternion.slerp(Q, f); },
    /** Hacia qué lado girar (-1, 0, 1) para salir de una pared o un perchero cuando la cámara quedó apretada. */
    salida(rumbo, ajustes) { const ya = espacio(rumbo, ajustes); if (ya > .5) return 0; for (const a of [.35, .8, 1.3, 1.9]) { const i = espacio(rumbo + a, ajustes), d = espacio(rumbo - a, ajustes); if (Math.max(i, d) > ya + .12) return i >= d ? 1 : -1; } return 0; },
    cortar(p, rumbo) { giro = rumbo; x = p.x; z = p.z; cabe = 1; lado = 9; },
    seguir(p, rumbo, { distancia, alto, hombro, mira, bajaCelular = 0, adelante, apertura, inclina = 0 }, dt) {
      if (c.aspect < 1) { distancia *= 1.45; hombro *= .6; mira -= bajaCelular; } // en el celular parado, más atrás para ver la tienda
      giro += angle(rumbo - giro) * (1 - Math.exp(-14 * dt)); x = damp(x, p.x, 18, dt); z = damp(z, p.z, 18, dt); const s = Math.sin(giro), k = Math.cos(giro), y = Math.min(L.y, alto + inclina);
      const hx = x - k * hombro, hz = z + s * hombro, dx = -s * distancia, dz = -k * distancia; let t = 1; if (dx) t = Math.min(t, cabeX(hx, hz, dx)); if (dz) t = Math.min(t, cabeZ(hx, hz, dz));
      t = Math.max(.14, Math.min(t, libre([x, CABEZA, z], [hx + dx, y, hz + dz], muros))); cabe = Math.min(t, damp(cabe, t, 2.6, dt)); const f = cabe, cerca = 1 - f, sube = Math.min(L.y, y + cerca * cerca * .75), donde = l => { const cx = entreX(x - k * l + dx * f, z + s * l + dz * f), cz = entreZ(z + s * l + dz * f, cx); return [cx, Math.min(sube, techo(cz)), cz]; };
      // Cuando no cabe, el hombro se recoge pero no del todo, para que el pelo no tape el frente; si ahí algo tapa a Viky, va al centro.
      const quiere = hombro * (.45 + .55 * f), pide = libre([x, CABEZA, z], donde(quiere), muros) < 1 ? hombro * f : quiere; lado = Math.min(pide, damp(lado, pide, 3, dt));
      c.position.set(...donde(lado)); c.up.set(0, 1, 0); c.lookAt(x - k * lado + s * adelante * f, mira - inclina * .6, z + s * lado + k * adelante * f);
      c.fov = c.aspect < 1 ? apertura * 1.2 : apertura; c.updateProjectionMatrix();
    } };
}
