// tienda-puestos.js: las mesas que se rentan y lo que pone encima cada comerciante.
import * as THREE from 'three';
import { caja, cilindro, fundir, mover, pintar, torno } from './motor/modelar.js';
import { SITIOS } from './puestos.js';

const liso = { sombra: 0, variar: .03 }, repite = (n, hacer) => Array.from({ length: n }, (_, i) => hacer(i)).flat(), bola = (x, y, z, c) => pintar(new THREE.SphereGeometry(1, 12, 9).scale(x, y, z), c, { sombra: .15, variar: .12 });
const mantel = c => [mover(caja(1.36, .012, .68, c, liso), 0, .008, 0), mover(caja(1.36, .3, .012, c, liso), 0, -.14, .34)];
const PONE = {
  pastelillos: () => [...mantel('#b23a2a'), mover(caja(.62, .03, .4, '#c4cbca', liso), -.25, .03, 0), ...repite(12, i => mover(bola(.085, .032, .055, '#c07f3c'), -.47 + i % 4 * .145, .07 + Math.floor(i / 8) * .04, -.11 + Math.floor(i / 4) % 2 * .19, 0, i * .7)), mover(cilindro(.13, .11, .24, '#8d959b', liso), .32, .13, -.05), mover(cilindro(.135, .135, .02, '#5f686d', liso), .32, .26, -.05), ...repite(3, i => mover(cilindro(.03, .024, .1, '#f2f4f2', liso), .5 + i % 2 * .07, .06, .16 - i * .08))],
  plantas: () => [...mantel('#e7e5dd'), ...repite(7, i => { const x = -.52 + i * .175, z = i % 2 ? .12 : -.12, h = .1 + i % 3 * .035; return [mover(torno([[0, 0], [.05, 0], [.07, h], [.06, h], [0, h * .9]], '#b5653c', liso), x, .015, z), ...repite(7, k => mover(bola(.022, .1 + i % 3 * .03, .012, ['#3f7a45', '#5a9a52', '#2f6650'][(i + k) % 3]), x + Math.sin(k * .9) * .045, h + .1, z + Math.cos(k * .9) * .045, Math.cos(k * .9) * .5, 0, -Math.sin(k * .9) * .5))]; })],
  prendas: () => [...mantel('#33507c'), ...[-.42, .05].map(x => mover(torno([[0, 0], [.09, .01], [.05, .04], [.05, .16], [.1, .2], [.07, .3], [.035, .33], [.03, .38], [0, .38]], '#e9e2d3', liso), x, .015, -.08)), ...[-.42, .05].map(x => mover(pintar(new THREE.TorusGeometry(.075, .009, 6, 20).rotateX(1.2), '#c4cbca', liso), x, .24, -.06)), ...repite(8, i => mover(pintar(new THREE.TorusGeometry(.028, .007, 6, 14).rotateX(Math.PI / 2), ['#c4cbca', '#b5653c', '#5fa7a3'][i % 3], liso), -.5 + i * .14, .025, .2)), mover(caja(.26, .05, .2, '#2b2422', liso), .45, .04, -.05)],
  libros: () => [...mantel('#2f6650'), ...repite(9, i => mover(caja(.045 + i % 3 * .012, .2 + i % 4 * .02, .15, ['#8f2f26', '#33507c', '#e7e5dd', '#5fa7a3', '#7b4b78'][i % 5], liso), -.52 + i * .068, .12, -.08, 0, 0, i === 8 ? -.2 : 0)), ...repite(8, i => mover(caja(.2, .03, .15, ['#33507c', '#b23a2a', '#e7e5dd', '#2f6f8f'][i % 4], liso), .26 + Math.floor(i / 4) * .25, .03 + i % 4 * .032, .04, 0, i * .35))],
};
/** Devuelve mostrar(['plantas', null]): qué hay en cada mesa. null la deja vacía con su letrero. */
export function ponerMesas({ A, bloque, muro, movil, moviles, letrero, pintado }) {
  const geos = Object.fromEntries(Object.entries(PONE).map(([k, f]) => [k, fundir(f())])), mesas = SITIOS.map(({ x, z }, i) => {
    bloque(1.3, .04, .62, '#d9d5c8', x, .72, z, 0, liso); for (const a of [-.58, .58]) for (const b of [-.25, .25]) bloque(.035, .72, .035, '#6f787d', x + a, 0, z + b, 0, liso); muro(x, z, .65, .32);
    movil(`puesto${i}`, x, .76, z, () => bloque(.5, .015, .16, A.madera, x, .76, z, 0, liso)); const base = moviles[`puesto${i}`], cartel = letrero('Se renta', .56, .22, { fondo: A.zocalo }); cartel.position.set(0, .125, 0); cartel.material.side = 0; const detras = cartel.clone(); detras.rotation.y += Math.PI; base.add(cartel, detras); /* se lee por los dos lados */
    const cosas = Object.fromEntries(Object.entries(geos).map(([k, g]) => { const m = new THREE.Mesh(g, pintado); m.castShadow = m.receiveShadow = true; m.visible = false; base.add(m); return [k, m]; })); return { cartel, cosas }; });
  return lista => mesas.forEach((m, i) => { m.cartel.visible = lista[i] === null; for (const k in m.cosas) m.cosas[k].visible = lista[i] === k; });
}
