// tienda-anexo.js: el salón nuevo, el local de al lado con la pared tumbada. Ahí van la tercera mesa y los dulces de Viky.
import * as THREE from 'three';
import { caja, cilindro, fundir, mover, pintar, torno } from './motor/modelar.js';
import { MESA } from './reposteria.js';

export const ANEXO = { x1: 9.9, z1: -1.8, hueco: [-7.2, -3.2] }; // hasta dónde llega hacia el lado y hacia el fondo, y por dónde se pasa: mitad de la pared
const liso = { sombra: 0, variar: .03 }, suave = { sombra: .25, variar: .1 };

/** Paredes, piso, techo y ventana del salón nuevo. `pared` es la del salón: zócalo, pared y moldura. */
export function ponerAnexo({ A, H, X, Z, bloque, muro, pared, escena, matPiso, cristales }) {
  const { x1, z1, hueco: [a, b] } = ANEXO, solido = (x0, x2, z0, z2) => muro((x0 + x2) / 2, (z0 + z2) / 2, (x2 - x0) / 2, (z2 - z0) / 2, H), ancho = x1 - X, medio = (X + x1) / 2, f = -Z - .1;
  pared(.16, a + Z, X + .08, (a - Z) / 2); solido(X, X + .16, -Z, a); /* junto a la vitrina */ pared(.9, z1 - b, X + .45, (b + z1) / 2); solido(X, X + .9, b, z1); pared(.8, Z + .8 - z1, X + .4, (z1 + Z + .8) / 2); solido(X, x1 + .2, z1, Z + .2); // lo que queda de la pared vieja
  for (const [z, w] of [[a, .2], [b, .94]]) bloque(w, H, .1, A.madera, X + w / 2 - .02, 0, z, 0, liso); bloque(.2, .22, b - a, A.madera, X + .08, H - .24, (a + b) / 2, 0, liso);
  pared(ancho + .8, .4, medio + .4, z1 + .2); pared(.8, z1 + Z + 1.6, x1 + .4, (z1 - Z) / 2 - .2); solido(x1, x1 + .2, -Z - .2, z1 + .2); solido(X, x1, -Z - .2, -Z);
  bloque(ancho + .8, .6, z1 + Z + 1.6, A.techo, medio + .4 + .4, H - .02, (z1 - Z) / 2, 0, liso);
  const v0 = 7, v1 = 9.2; bloque(ancho + .8, H - 2.75, .2, A.pared, medio + .4, 2.75, f, 0, liso); bloque(v0 - X, 2.75, .2, A.zocalo, (X + v0) / 2, 0, f, 0, liso); bloque(x1 + .8 - v1, 2.75, .2, A.zocalo, (v1 + x1 + .8) / 2, 0, f, 0, liso); bloque(v1 - v0, .5, .2, A.zocalo, (v0 + v1) / 2, 0, f, 0, liso); for (const x of [v0, v1]) bloque(.07, 2.25, .1, A.madera, x, .5, f, 0, liso); cristales.push(mover(caja(v1 - v0, 2.25, .02, '#ffffff'), (v0 + v1) / 2, 1.62, f));
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(ancho, Z + z1).rotateX(-Math.PI / 2).translate(medio, 0, (z1 - Z) / 2), matPiso); piso.receiveShadow = true; escena.add(piso);
  for (const [w, d, x, z] of [[ancho, .07, medio, z1 - .035], [ancho, .07, medio, -Z + .035], [.07, Z + z1, x1 - .035, (z1 - Z) / 2]]) bloque(w, .1, d, A.madera, x, H - .12, z, 0, liso);
}

/** La mesa de dulces: bandejas que se van vaciando y la lata del dinero. Devuelve mostrar({ galletas, roles, bizcocho }). */
export function ponerDulces({ A, H, bloque, muro, movil, pon, letrero, pintado, escena }) {
  const { x, z } = MESA, y = .8, tope = { galletas: 18, roles: 12, bizcocho: 10 };
  bloque(.62, .05, 1.8, A.madera, x, y - .05, z, 0, liso); for (const a of [-.25, .25]) for (const b of [-.82, .82]) bloque(.05, y - .05, .05, A.madera, x + a, 0, z + b, 0, liso); bloque(.66, .012, 1.84, '#f4e7d6', x, y, z, 0, liso); bloque(.012, .3, 1.84, '#f4e7d6', x - .33, y - .29, z, 0, liso); for (let i = 0; i < 13; i++) pon(cilindro(.07, .07, .014, i % 2 ? '#d8573f' : '#f4e7d6', liso), x - .335, y - .29, z - .84 + i * .14, 0, 0, Math.PI / 2); muro(x, z, .33, .92);
  bloque(.42, .02, .5, '#8d959b', x, y + .012, z - .58, 0, liso); bloque(.42, .02, .5, '#6d5a45', x, y + .012, z, 0, liso); pon(torno([[0, 0], [.12, 0], [.03, .03], [.03, .09], [.21, .11], [.21, .125], [0, .125]], '#f7f3ea', liso), x, y + .012, z + .5); // bandejas y plato alto
  movil('horno', x - .12, y + .012, z + .8, () => { pon(cilindro(.065, .065, .15, '#5fa7a3', liso), x - .12, y + .09, z + .8); pon(cilindro(.068, .068, .012, '#f4d9a0', liso), x - .12, y + .168, z + .8); bloque(.05, .004, .008, '#2a2d30', x - .12, y + .175, z + .8, 0, liso); });
  const rotulo = letrero('Dulces de Viky', 1.5, .3, { fondo: '#b4553a' }); rotulo.position.set(ANEXO.x1 - .03, 1.72, z); rotulo.rotation.y = -Math.PI / 2; escena.add(rotulo);
  const bola = (r, h, k) => pintar(new THREE.SphereGeometry(1, 10, 7).scale(r, h, r), k, suave), punta = new THREE.Shape(); punta.moveTo(0, 0); punta.lineTo(.17, 0); punta.absarc(0, 0, .17, 0, Math.PI / 5); punta.lineTo(0, 0); const tajo = (h, k) => pintar(new THREE.ExtrudeGeometry(punta, { depth: h, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2), k, liso);
  const forma = { galletas: fundir([bola(.058, .016, '#c98a45'), ...[[.02, .02], [-.025, .01], [.005, -.03]].map(([a, b]) => mover(bola(.011, .008, '#4a2c1a'), a, .013, b))]),
    roles: fundir([mover(cilindro(.062, .066, .055, '#d9a05e', suave), 0, .028, 0), ...[.045, .024].map(r => mover(pintar(new THREE.TorusGeometry(r, .007, 6, 18).rotateX(Math.PI / 2), '#7a4322', liso), 0, .056, 0)), mover(bola(.036, .012, '#fbf4e6'), .008, .058, 0)]),
    bizcocho: fundir([tajo(.05, '#e9c07a'), mover(tajo(.012, '#fbf4e6'), 0, .05, 0), mover(tajo(.05, '#e9c07a'), 0, .062, 0), mover(tajo(.018, '#fbf4e6'), 0, .112, 0), mover(bola(.016, .016, '#c22f3c'), .125, .14, -.04)]) };
  const sitio = { galletas: i => [x - .13 + i % 3 * .13, y + .04 + Math.floor(i / 12) * .024, z - .77 + Math.floor(i / 3) % 4 * .125, i * 1.3], roles: i => [x - .13 + i % 3 * .135, y + .022, z - .185 + Math.floor(i / 3) * .125, i * .9], bizcocho: i => [x, y + .137, z + .5, i * Math.PI / 5] };
  const M = new THREE.Matrix4(), E = new THREE.Euler(), mallas = Object.fromEntries(Object.entries(forma).map(([k, g]) => { const m = new THREE.InstancedMesh(g, pintado, tope[k]); for (let i = 0; i < tope[k]; i++) { const [a, b, c, r] = sitio[k](i); m.setMatrixAt(i, M.makeRotationFromEuler(E.set(0, r, 0)).setPosition(a, b, c)); } m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; escena.add(m); return [k, m]; }));
  return hay => { for (const k in mallas) { mallas[k].count = Math.min(tope[k], hay[k]); mallas[k].visible = hay[k] > 0; } };
}
