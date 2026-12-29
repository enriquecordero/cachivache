// ropa.js: la camiseta que se cuelga, se carga y se vende, y sus colores. Una pieza del negocio = una camiseta a la vista.
import * as THREE from 'three';
import { materialPintado, pintar } from './motor/modelar.js';

export const TELAS = ['#c8452f', '#a8642c', '#2f6f8f', '#e8dcc3', '#4b7a4f', '#7b4b78', '#d98a8f', '#31405c', '#f0efe9', '#b5651d', '#5fa7a3', '#22262e'];
const MUGRE = new THREE.Color('#6b5337');
const forma = () => { const s = new THREE.Shape(), lado = [[.07, 0], [.2, -.04], [.31, -.22], [.23, -.28], [.19, -.2], [.2, -.68]]; s.moveTo(-.07, 0); s.quadraticCurveTo(0, -.09, .07, 0); for (const [x, y] of lado.slice(1)) s.lineTo(x, y); for (const [x, y] of [...lado].reverse().slice(0, -1)) s.lineTo(-x, y); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .025, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -.012); };
/** Un grupo de camisetas que se dibuja de una vez. poner(i, pieza | null, sitio) la muestra o la esconde. */
export function crearColgadas(mundo, cuantas, padre = mundo.scene) {
  const geo = pintar(forma(), '#ffffff', { sombra: .25, variar: .08 }), mat = materialPintado(mundo, { aspereza: .95 }), malla = new THREE.InstancedMesh(geo, mat, cuantas), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), t = new THREE.Vector3(), k = new THREE.Color(); malla.castShadow = malla.receiveShadow = true; padre.add(malla);
  const c = { malla, poner(i, pieza, { x = 0, y = 0, z = 0, giro = 0, mece = 0, tam = 1 } = {}) { const s = pieza ? tam : 0; malla.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromEuler(e.set(mece, giro, 0)), t.set(s * (pieza?.ancho ?? 1), s * (pieza?.largo ?? 1), s))); malla.instanceMatrix.needsUpdate = true; if (pieza) { k.set(TELAS[pieza.tela]); if (pieza.manchada) k.lerp(MUGRE, .62); malla.setColorAt(i, k); malla.instanceColor.needsUpdate = true; } },
    desmontar() { malla.removeFromParent(); geo.dispose(); mat.dispose(); malla.dispose(); } };
  for (let i = 0; i < cuantas; i++) c.poner(i, null); malla.setColorAt(0, k.set('#ffffff')); return c;
}
