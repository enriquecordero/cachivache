// ropa.js: las seis prendas que se cuelgan, se cargan y se venden, y sus colores. Una pieza del negocio = una prenda a la vista.
import * as THREE from 'three';
import { fundir, mover, pintar } from './motor/modelar.js';
import { hilo, materialTela } from './tela.js';

export const TELAS = ['#c8452f', '#a8642c', '#2f6f8f', '#e8dcc3', '#4b7a4f', '#7b4b78', '#d98a8f', '#31405c', '#f0efe9', '#b5651d', '#5fa7a3', '#22262e'];
const MUGRE = new THREE.Color('#6b5337'), BLANCO = { sombra: .25, variar: .08 }, FIJO = { sombra: 0, variar: 0 };
/** lado: el contorno de la mitad derecha, desde el cuello hasta el ruedo. cuello: cuánto baja al centro. */
function corte(lado, cuello, grueso) { const s = new THREE.Shape(), [cx] = lado[0], ruedo = lado.at(-1)[1]; s.moveTo(-cx, 0); s.quadraticCurveTo(0, -cuello * 2, cx, 0); for (const [x, y] of lado.slice(1)) s.lineTo(x, y); s.quadraticCurveTo(0, ruedo - .03, -lado.at(-1)[0], ruedo); for (const [x, y] of [...lado].reverse().slice(1, -1)) s.lineTo(-x, y); s.closePath();
  return pintar(new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 1, curveSegments: 5 }).translate(0, 0, -grueso / 2), '#ffffff', BLANCO); }
// Lo cosido va en gris: toma el color de la tela y sale más oscuro. Se pone por los dos lados, porque la ropa se ve de los dos.
const dos = (w, h, x, y, g, tono, giro = 0) => [-1, 1].map(l => mover(pintar(new THREE.BoxGeometry(w, h, .012), tono, FIJO), x, y, l * g, 0, 0, giro)), botones = (n, y, paso, g, tono = '#5a5a5a', r = .011) => Array.from({ length: n }, (_, i) => dos(r * 2, r * 2, 0, y - i * paso, g, tono, .78)).flat(), solapa = (g, largo, tono, abre = .5) => [-1, 1].flatMap(l => dos(.05, largo, l * (.035 + largo * .16), -largo * .42, g, tono, l * abre));
const MANGA = [[.2, -.03], [.27, -.12], [.37, -.6], [.29, -.625], [.21, -.27]];
const PRENDAS = {
  Camiseta: () => [corte([[.07, 0], [.2, -.04], [.31, -.22], [.23, -.28], [.19, -.2], [.2, -.68]], .045, .025)],
  Polo: () => [corte([[.06, 0], [.2, -.04], [.3, -.24], [.22, -.29], [.19, -.2], [.2, -.68]], .02, .028), ...solapa(.026, .1, '#d2d2d2', .75), ...dos(.04, .17, 0, -.12, .024, '#d8d8d8'), ...botones(2, -.1, .06, .032), ...[-1, 1].flatMap(l => dos(.085, .022, l * .26, -.262, .02, '#a8a8a8', l * -.56))],
  Camisa: () => [corte([[.06, 0], ...MANGA, [.2, -.74]], .02, .026), ...solapa(.026, .12, '#dcdcdc', .7), ...dos(.035, .68, 0, -.38, .02, '#dedede'), ...botones(6, -.1, .1, .028), ...dos(.09, .1, .1, -.24, .02, '#d2d2d2'), ...[-1, 1].flatMap(l => dos(.09, .035, l * .33, -.595, .02, '#cfcfcf', l * .3))],
  Blusa: () => [corte([[.11, 0], [.17, -.02], [.25, -.1], [.27, -.2], [.18, -.22], [.155, -.36], [.27, -.66]], .1, .022), ...dos(.31, .028, 0, -.37, .02, '#9c9c9c'), ...[-1, 1].flatMap(l => [...dos(.018, .3, l * .09, -.52, .018, '#cccccc', l * .16), ...dos(.09, .02, l * .225, -.21, .018, '#b8b8b8', l * .15)])],
  Abrigo: () => [corte([[.07, 0], [.22, -.03], [.3, -.13], [.39, -.62], [.29, -.65], [.23, -.3], [.265, -.88]], .05, .06), ...solapa(.043, .3, '#b0b0b0', .36), ...dos(.012, .6, 0, -.58, .042, '#707070'), ...botones(3, -.36, .15, .048, '#3c3c3c', .018), ...[-1, 1].flatMap(l => dos(.11, .03, l * .13, -.56, .042, '#a0a0a0', l * .12)), ...dos(.49, .035, 0, -.44, .036, '#c4c4c4')],
  Chaqueta: () => [corte([[.07, 0], ...MANGA, [.215, -.55]], .03, .05), ...solapa(.038, .13, '#8c8c8c', .6), ...dos(.016, .5, 0, -.3, .038, '#4a4a4a'), ...dos(.41, .06, 0, -.535, .032, '#8c8c8c'), ...[-1, 1].flatMap(l => [...dos(.09, .05, l * .33, -.6, .034, '#8c8c8c', l * .3), ...dos(.014, .11, l * .11, -.4, .036, '#6a6a6a', l * -.35)])],
};
/** Un grupo de prendas que se dibuja de una vez por tipo. poner(i, pieza | null, sitio) la muestra o la esconde. Los ganchos vacíos no cuestan. */
export function crearColgadas(mundo, cuantas, padre = mundo.scene) {
  const mat = materialTela(mundo), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), t = new THREE.Vector3(), k = new THREE.Color(), blanco = new THREE.Color('#ffffff'), mallas = {}, puesta = Array(cuantas).fill(null);
  for (const tipo in PRENDAS) { const m = mallas[tipo] = new THREE.InstancedMesh(fundir(PRENDAS[tipo]()), mat, cuantas); m.geometry.setAttribute('hilo', new THREE.InstancedBufferAttribute(new Float32Array(cuantas * 2), 2)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.de = []; for (let i = 0; i < cuantas; i++) m.setColorAt(i, blanco); m.count = 0; padre.add(m); }
  /** Al quitar una, la última de su tipo toma su lugar: así nunca quedan huecos. */
  const quitar = i => { const m = mallas[puesta[i]]; if (!m) return; const de = m.userData.de, a = de.indexOf(i), z = de.length - 1; if (a < z) { m.getMatrixAt(z, M); m.setMatrixAt(a, M); m.getColorAt(z, k); m.setColorAt(a, k); const h = m.geometry.attributes.hilo; h.setXY(a, h.getX(z), h.getY(z)); h.needsUpdate = true; de[a] = de[z]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } de.pop(); m.count = z; puesta[i] = null; };
  return { poner(i, pieza, { x = 0, y = 0, z = 0, giro = 0, mece = 0, tam = 1 } = {}) { if (!pieza) return quitar(i); const tipo = mallas[pieza.tipo] ? pieza.tipo : 'Camiseta', m = mallas[tipo], de = m.userData.de; if (puesta[i] !== tipo) { quitar(i); puesta[i] = tipo; de.push(i); m.count = de.length; } const a = de.indexOf(i);
      m.setMatrixAt(a, M.compose(v.set(x, y, z), q.setFromEuler(e.set(mece, giro, 0)), t.set(tam * (pieza.ancho ?? 1), tam * Math.min(1.15, pieza.largo ?? 1), tam))); m.instanceMatrix.needsUpdate = true; k.set(TELAS[pieza.tela]); if (pieza.manchada) k.lerp(MUGRE, .62); m.setColorAt(a, k); m.instanceColor.needsUpdate = true; const h = m.geometry.attributes.hilo; h.setXY(a, ...hilo(pieza)); h.needsUpdate = true; },
    desmontar() { for (const tipo in mallas) { const m = mallas[tipo]; m.removeFromParent(); m.geometry.dispose(); m.dispose(); } mat.dispose(); } };
}
