// tienda-salon.js: lo que se compra con los ahorros y se ve en la tienda. El local de al lado, el perchero nuevo y los equipos.
// Todo se hace una vez y se esconde; mostrar(mejoras) enseña lo comprado. Cada choque lleva solo: 'mejora' o sin: 'mejora'.
import * as THREE from 'three';
import { caja, cilindro, fundir, mover, pintar } from './motor/modelar.js';
import { ANEXO } from './tienda-anexo.js';
import { MODELOS } from './modelos.js';
import { TELAS } from './ropa.js';

export const SALA = { x0: 6.8, x1: 10.2, z0: -1.4, z1: 8, frente: [8.7, 9.8], fondo: [6.35, 7.55], alto: 2.3 }; // el local: paredes por dentro, y dónde se abre por el salón nuevo (x) y por las lavadoras (z)
export const EXTRA = [{ x: .2, z: 4.6, solo: 'perchero' }, { x: 7.25, z: .6, solo: 'salon', lado: 1 }, { x: 9.8, z: 2.6, solo: 'salon', lado: -1 }, { x: 7.25, z: 4.4, solo: 'salon', lado: 1 }]; // percheros 5 a 8. lado: el único desde donde se mira, si está contra la pared
const liso = { sombra: 0, variar: .03 };

export function ponerSalon({ mundo, A, H, X, Z, bloque, pared, movil, moviles, muros, letrero, pintado, matPiso, brilla, escena }) {
  const S = SALA, [f0, f1] = S.frente, [b0, b1] = S.fondo, dos = new Map(), muestra = (k, ...l) => dos.set(k, [...(dos.get(k) ?? []), ...l]), choque = (x0, x1, z0, z1, mas = {}) => muros.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, ax: (x1 - x0) / 2, az: (z1 - z0) / 2, vista: H, pared: true, ...mas });
  const bajo = (w, d, x, z) => { bloque(w, 1.1, d, A.zocalo, x, 0, z, 0, liso); bloque(w, S.alto - 1.1, d, A.pared, x, 1.1, z, 0, liso); bloque(w + .04, .07, d + .04, A.madera, x, 1.08, z, 0, liso); };
  // ---------- paredes que siempre están, con sus dos huecos ----------
  const z1 = ANEXO.z1; pared(f0 - X, .4, (X + f0) / 2, z1 + .2); pared(ANEXO.x1 + .8 - f1, .4, (f1 + ANEXO.x1 + .8) / 2, z1 + .2); bloque(f1 - f0, H - S.alto, .4, A.pared, (f0 + f1) / 2, S.alto, z1 + .2, 0, liso);
  pared(.8, b0 - z1, X + .4, (z1 + b0) / 2); pared(.8, Z + .8 - b1, X + .4, (b1 + Z + .8) / 2); bloque(.8, H - S.alto, b1 - b0, A.pared, X + .4, S.alto, (b0 + b1) / 2, 0, liso);
  choque(X, f0, z1, S.z0); choque(f1, ANEXO.x1 + .9, z1, S.z0); choque(X, S.x0, S.z0, b0); choque(X, S.x0, b1, Z + .2);
  // ---------- mientras no lo compras: los huecos están tapiados, con un anuncio ----------
  movil('tapia', 0, 0, 0, () => { bajo(f1 - f0, .4, (f0 + f1) / 2, z1 + .2); bajo(.8, b1 - b0, X + .4, (b0 + b1) / 2); }); choque(f0, f1, z1, S.z0, { sin: 'salon' }); choque(X, S.x0, b0, b1, { sin: 'salon' });
  const anuncio = letrero('Se vende este local', 1.5, .34, { fondo: '#b4553a' }); anuncio.position.set(7.3, 2.25, z1 - .03); anuncio.rotation.y = Math.PI; escena.add(anuncio); muestra('!salon', moviles.tapia, anuncio);
  // ---------- el local ----------
  const w = S.x1 - S.x0, l = S.z1 - S.z0, mx = (S.x0 + S.x1) / 2, mz = (S.z0 + S.z1) / 2;
  movil('sala', 0, 0, 0, () => { pared(.8, l + .8, S.x1 + .4, mz); pared(w, .4, mx, S.z1 + .2); bloque(w + 1, .5, l + .8, A.techo, mx, H - .02, mz, 0, liso);
    for (const x of [f0, f1]) bloque(.1, S.alto, .5, A.madera, x, 0, z1 + .2, 0, liso); bloque(f1 - f0 + .2, .1, .5, A.madera, (f0 + f1) / 2, S.alto - .05, z1 + .2, 0, liso); for (const z of [b0, b1]) bloque(.9, S.alto, .1, A.madera, X + .4, 0, z, 0, liso); bloque(.9, .1, b1 - b0 + .2, A.madera, X + .4, S.alto - .05, (b0 + b1) / 2, 0, liso);
    for (const [a, d, x, z] of [[w, .07, mx, S.z0 + .035], [w, .07, mx, S.z1 - .035], [.07, l, S.x0 + .035, mz], [.07, l, S.x1 - .035, mz]]) bloque(a, .1, d, A.madera, x, H - .12, z, 0, liso);
    bloque(.05, 1.5, .8, A.madera, S.x1 - .03, .5, 6, 0, liso); bloque(.02, 1.38, .68, '#b9d3d6', S.x1 - .06, .56, 6, 0, liso); /* espejo de cuerpo entero */ bloque(1.1, .42, .4, A.madera, 8.6, 0, 7.72, 0, liso); bloque(1.06, .07, .38, '#b4553a', 8.6, .42, 7.72, 0, liso); /* banco */ bloque(1.3, .012, 2.6, '#4a5a52', 8.55, 0, 3, 0, liso); bloque(1.14, .014, 2.44, '#b4553a', 8.55, 0, 3, 0, liso); });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matPiso), losa = (x0, x1, a, b) => mover(pintar(new THREE.PlaneGeometry(x1 - x0, b - a).rotateX(-Math.PI / 2), '#ffffff', liso), (x0 + x1) / 2, 0, (a + b) / 2); piso.geometry = fundir([losa(S.x0, S.x1, S.z0, S.z1), losa(f0, f1, z1, S.z0), losa(X, S.x0, b0, b1)]); piso.receiveShadow = true; escena.add(piso);
  const focos = [1, 5.2].map(z => { const p = new THREE.PointLight(A.tubo.color, A.tubo.luz * .8, 8, 1.6); p.position.set(mx, H - .5, z); escena.add(p); return p; }), tubos = new THREE.Mesh(fundir(focos.map(p => caja(.28, .06, 2, '#ffffff', liso).translate(p.position.x, H - .1, p.position.z))), brilla); escena.add(tubos);
  const rotulo = letrero('Más ropa', 1, .28, { fondo: A.zocalo }); rotulo.position.set((f0 + f1) / 2, 2.5, z1 - .03); rotulo.rotation.y = Math.PI; const otro = letrero('Más ropa', 1, .28, { fondo: A.zocalo }); otro.position.set(X - .03, 2.5, (b0 + b1) / 2); otro.rotation.y = -Math.PI / 2; escena.add(rotulo, otro);
  choque(S.x1, S.x1 + .3, S.z0, S.z1, { solo: 'salon' }); choque(S.x0, S.x1, S.z1, S.z1 + .3, { solo: 'salon' }); muros.push({ x: 8.6, z: 7.72, ax: .55, az: .2, solo: 'salon' }); muestra('salon', moviles.sala, piso, tubos, rotulo, otro, ...focos);
  // ---------- percheros ----------
  const barra = MODELOS.perchero ?? fundir([mover(cilindro(.018, .018, 2.4, '#c3cacd', liso), 0, 1.5, 0, Math.PI / 2), ...[-1, 1].flatMap(s => [mover(cilindro(.02, .02, 1.5, '#aab2b6', liso), 0, .75, s * 1.15), mover(caja(.62, .04, .05, '#6f787d', liso), 0, .02, s * 1.15)])]);
  for (const p of EXTRA) { const m = new THREE.Mesh(barra, pintado); m.position.set(p.x, 0, p.z); m.castShadow = m.receiveShadow = true; escena.add(m); muestra(p.solo, m); muros.push({ x: p.x, z: p.z, ax: .3, az: 1.2, vista: 1.5, solo: p.solo }); }
  // ---------- los equipos ----------
  movil('tablilla', -2.25, 1.5, 10.98, () => { bloque(1.8, .04, .4, A.madera, -2.25, 1.5, 10.98, 0, liso); for (const x of [-3, -1.5]) bloque(.05, .2, .34, A.madera, x, 1.3, 10.98, 0, liso); }); muestra('tablilla', moviles.tablilla);
  const pliegues = new THREE.InstancedMesh(caja(.26, .07, .32, '#ffffff', { sombra: .2, variar: .06 }), pintado, 12), M = new THREE.Matrix4(), K = new THREE.Color(); for (let i = 0; i < 12; i++) { pliegues.setMatrixAt(i, M.makeTranslation(-3 + (i % 6) * .3, 1.575 + Math.floor(i / 6) * .075, 10.97)); pliegues.setColorAt(i, K.set('#fff')); } pliegues.computeBoundingSphere(); pliegues.count = 0; escena.add(pliegues); muestra('tablilla', pliegues);
  movil('rapidas', 3.4, 1.05, 7.2, () => { for (const x of [2.85, 3.95]) { bloque(.95, .2, .1, '#22495c', x, 1.05, 7.0, 0, liso); bloque(.34, .1, .012, '#7fe3ff', x, 1.1, 6.945, 0, liso); bloque(.96, .05, .02, '#2f9fc4', x, .78, 6.915, 0, liso); } }); muestra('lavadoras', moviles.rapidas);
  movil('envios', -3.55, 1.02, .55, () => { for (const x of [-3.76, -3.32]) bloque(.03, .62, .62, A.madera, x, 1.02, .95, 0, liso); for (const y of [1.02, 1.32, 1.62]) bloque(.47, .025, .62, A.madera, -3.54, y, .95, 0, liso); for (const [y, z, k] of [[1.045, .8, '#c98d4e'], [1.045, 1.08, '#b98550'], [1.345, .84, '#d8b078'], [1.345, 1.12, '#a9774a']]) bloque(.3, .2, .24, k, -3.54, y, z, .06, liso); }); const envio = letrero('Envíos', .5, .18, { fondo: A.zocalo }); envio.position.set(-3.29, 1.8, .95); envio.rotation.y = Math.PI / 2; escena.add(envio); muestra('pedidos', moviles.envios, envio);
  movil('aireNuevo', -5.8, 2.4, -3.3, () => { bloque(.36, .42, 1.32, '#ffffff', -5.82, 2.41, -3.3, 0, liso); bloque(.02, .05, 1.16, '#2f9fc4', -5.63, 2.72, -3.3, 0, liso); bloque(.02, .07, 1.16, '#22495c', -5.63, 2.45, -3.3, 0, liso); }); muestra('aire', moviles.aireNuevo);
  const yari = letrero('Yari', .42, .17, { fondo: '#7b4b78' }); yari.position.set(-2.895, .78, -1.3); yari.rotation.y = Math.PI / 2; escena.add(yari); muestra('yari', yari); muestra('!perchero', moviles.mesaRopa, moviles.dobladas);
  return { focos, /** Enseña lo comprado y esconde lo demás. */ mostrar(mejoras) { for (const [k, l] of dos) { const si = k[0] === '!' ? !mejoras.includes(k.slice(1)) : mejoras.includes(k); for (const m of l) m.visible = si; } },
    /** Las piezas 25 a 36 del almacén, en la tablilla de arriba. */
    doblar(ropa) { pliegues.count = Math.max(0, Math.min(12, ropa.length - 24)); for (let i = 0; i < pliegues.count; i++) pliegues.setColorAt(i, K.set(TELAS[ropa[24 + i].tela])); pliegues.instanceColor.needsUpdate = true; } };
}
