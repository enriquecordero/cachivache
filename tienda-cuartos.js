// tienda-cuartos.js: baño, probadores y aire acondicionado. Usa las herramientas que le pasa tienda.js.
import * as THREE from 'three';
import { caja, cilindro, materialPintado, pintar, torno } from './motor/modelar.js';

export function ponerCuartos({ mundo, A, H, pon, bloque, muro, movil, letrero, escena, liso }) {
  // ---------- baño: x de -6 a -4.2, z de 2.2 a 4.4; la puerta entreabierta mira al salón ----------
  const alto = H - .02, cuarto = (w, d, x, z) => { bloque(w, 1.1, d, A.zocalo, x, 0, z, 0, liso); bloque(w, alto - 1.1, d, A.pared, x, 1.1, z, 0, liso); };
  cuarto(1.8, .1, -5.1, 2.25); cuarto(1.8, .1, -5.1, 4.35); cuarto(.1, .5, -4.25, 2.55); cuarto(.1, .6, -4.25, 4.1); bloque(.1, alto - 2.1, 1, A.pared, -4.25, 2.1, 3.3, 0, liso);
  for (const z of [2.8, 3.8]) bloque(.14, 2.1, .06, A.madera, -4.25, 0, z, 0, liso); bloque(.14, .07, 1.06, A.madera, -4.25, 2.1, 3.3, 0, liso);
  movil('puertaBano', -4.27, 0, 3.77, () => bloque(.05, 2.05, .92, A.madera, -4.27, 0, 3.31, 0, liso)); // hoja: 0 cerrada, .95 abierta hacia adentro
  bloque(1.6, .02, 2, '#cfd8d8', -5.1, 0, 3.3, 0, liso); pon(torno([[0, 0], [.13, 0], [.11, .2], [.2, .38], [.2, .42], [0, .42]], '#f3f5f4', liso).scale(1.25, 1, 1), -5.35, .02, 3); bloque(.2, .4, .42, '#f3f5f4', -5.8, .42, 3, 0, liso); // inodoro
  bloque(.4, .12, .5, '#f3f5f4', -5.75, .78, 3.85, 0, liso); pon(cilindro(.05, .05, .78, '#e3e7e6', liso), -5.75, .39, 3.85); bloque(.02, .5, .4, '#b9d3d6', -5.96, 1.25, 3.85, 0, liso); // lavamanos y espejo
  const rotulo = letrero('Baño', .62, .24, { fondo: A.zocalo }); rotulo.position.set(-4.18, 2.35, 3.3); rotulo.rotation.y = Math.PI / 2; escena.add(rotulo); muro(-5.1, 3.3, .92, 1.12, H);

  // ---------- probadores: dos cabinas con cortina contra la otra pared ----------
  for (const z of [3.45, 4.7, 5.95]) bloque(1.3, 2.15, .06, A.pared, 5.35, 0, z, 0, liso); bloque(.05, .06, 2.56, A.madera, 4.72, 2.15, 4.7, 0, liso);
  for (const [z, nombre] of [[4.08, 'cortina1'], [5.33, 'cortina2']]) { const n = 11, ancho = 1.12; movil(nombre, 4.74, 0, z - .56, () => { for (let i = 0; i < n; i++) pon(cilindro(.06, .05, 1.85, i % 2 ? '#ead9b8' : '#b4553a', { ...liso, lados: 8 }), 4.74 + (i % 2) * .035, 1.17, z - .56 + (i + .5) * ancho / n); }); bloque(.4, .42, .35, A.madera, 5.72, 0, z, 0, liso); bloque(.02, 1.4, .5, '#b9d3d6', 5.97, .5, z, 0, liso); } // cortina, banqueta y espejo
  movil('espejo', 5.35, .3, 3.39, () => { bloque(.75, .8, .03, A.madera, 5.35, .3, 3.4, 0, liso); bloque(.65, .7, .02, '#b9d3d6', 5.35, .35, 3.38, 0, liso); }); // espejo bajito de la zapatería
  const prueba = letrero('Probadores', 1.3, .26, { fondo: A.zocalo }); prueba.position.set(4.68, 2.34, 4.7); prueba.rotation.y = -Math.PI / 2; escena.add(prueba); muro(5.35, 4.7, .68, 1.3, 2.45);

  // ---------- aire acondicionado de pared, detrás del mostrador ----------
  const ax = -5.84, az = -3.3; bloque(.28, .34, 1.15, '#f2f4f2', ax, 2.45, az, 0, liso); bloque(.02, .07, 1, '#39424a', ax + .145, 2.49, az, 0, liso); for (let i = 0; i < 3; i++) bloque(.015, .012, 1.05, '#c4cbca', ax + .145, 2.64 + i * .04, az, 0, liso);
  pon(cilindro(.02, .02, 1.3, '#e3e0d6', liso), -5.95, 1.82, az - .5); bloque(.04, .16, .1, '#f2f4f2', -5.97, 1.4, az + .35, 0, liso); // desagüe y control
  const luz = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), mundo.material(new THREE.MeshStandardMaterial({ color: '#1d3a28', emissive: '#63e08a', emissiveIntensity: 2 }))); luz.position.set(ax + .15, 2.74, az + .48); escena.add(luz);
  const cinta = caja(.006, .3, .05, '#5fa7a3', liso).translate(0, -.15, 0), tela = materialPintado(mundo), cintas = [-.32, 0, .32].map(d => { const c = new THREE.Mesh(cinta, tela); c.position.set(ax + .16, 2.52, az + d); escena.add(c); return c; }); // vuelan cuando el aire sopla
  return { piloto: luz.material, cintas };
}
