// familia.js: las figuras de Blender que se mueven hueso por hueso: Viky y MR. Si alguna no llegó, devuelve null.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { materialPintado } from './motor/modelar.js';
import { MODELOS } from './modelos.js';

/** Devuelve la figura en su grupo y sus huesos por nombre. */
export function figura(mundo, id) {
  const m = MODELOS.familia.get(id); if (!m) return null; const raiz = new THREE.Group(), cuerpo = clone(m), hueso = {}, mallas = [];
  const mats = { mate: materialPintado(mundo, { aspereza: .8 }), pelo: mundo.material(new THREE.MeshStandardMaterial({ roughness: .5 }), { shaded: true, light: 'float lh=dot(outgoingLight,vec3(.3,.6,.1)); outgoingLight=mix(outgoingLight,vec3(1.12,.98,.86)*lh,smoothstep(.03,.25,lh)*.3)*1.15/(1.+7.*lh);' }) /* al sol el pelo aclara, pero no se vuelve cobre */, oro: mundo.material(new THREE.MeshStandardMaterial({ roughness: .32, metalness: .55 }), { shaded: true }) };
  cuerpo.traverse(o => { if (o.isBone) hueso[o.name] = o; if (o.isSkinnedMesh) { o.material = mats[o.userData.parte] ?? mats.mate; o.castShadow = o.receiveShadow = true; mallas.push(o); } }); raiz.add(cuerpo); mundo.scene.add(raiz); raiz.updateMatrixWorld(true);
  for (const o of mallas) { o.computeBoundingSphere(); o.boundingSphere.radius *= 1.5; } // un brazo estirado no debe hacer que desaparezca
  const base = Object.fromEntries(Object.entries(hueso).map(([k, h]) => [k, h.position.clone()]));
  return { raiz, hueso, base, ver(k, cuanto) { hueso[k].scale.setScalar(Math.max(.001, cuanto)); }, desmontar() { for (const o of mallas) o.skeleton.dispose(); raiz.removeFromParent(); for (const q of Object.values(mats)) q.dispose(); } };
}
