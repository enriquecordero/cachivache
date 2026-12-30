// modelos.js: trae los vecinos, Viky, MR y el perchero hechos en Blender. Si alguno no llega, el juego sigue con las figuras de código.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { clamp, damp } from './motor/mate.js';

export const MODELOS = { vecinos: new Map(), familia: new Map(), perchero: null };
const PASO = 1.02; // metros que avanza un vecino en una vuelta completa de su paso
/** Los colores del modelo entran como «tone», igual que lo pintado con código: así reciben la misma luz. */
function preparar(g) { const c = g.attributes.color, n = g.attributes.position.count, t = new Uint8Array(n * 4); for (let i = 0; i < n; i++) t.set([c.getX(i), c.getY(i), c.getZ(i), 1].map((v, k) => Math.round(255 * (k < 3 ? Math.sqrt(clamp(v, 0, 1)) : v))), i * 4); g.setAttribute('tone', new THREE.BufferAttribute(t, 4, true)); g.deleteAttribute('color'); return g; }
const suelto = a => { const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); return new THREE.BufferAttribute(f, 3); };

export async function cargarModelos(ids, espera = 15000) {
  const tarde = new Promise((_, no) => { setTimeout(() => no(new Error('tardó demasiado')), espera); }); tarde.catch(() => {});
  try {
    const lee = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), trae = async id => { try { return await Promise.race([lee.loadAsync(`./modelos/${id}.glb`), tarde]); } catch (e) { console.warn(`Sin modelo ${id}: ${e.message}`); return null; } };
    const [estante, viky, mr, ...gente] = await Promise.all(['perchero', 'viky', 'mr', ...ids].map(trae));
    for (const [id, m] of [['viky', viky], ['mr', mr]]) if (m) { m.scene.traverse(o => { if (o.isMesh) { o.userData.parte = o.material.name; preparar(o.geometry); o.material.dispose(); } }); MODELOS.familia.set(id, m.scene); }
    if (estante) { estante.scene.updateMatrixWorld(true); estante.scene.traverse(o => { if (!o.isMesh) return; const g = preparar(o.geometry); g.setAttribute('position', suelto(g.attributes.position)); g.setAttribute('normal', suelto(g.attributes.normal)); MODELOS.perchero = g.applyMatrix4(o.matrixWorld); o.material.dispose(); }); }
    gente.forEach((m, i) => { if (!m) return; m.scene.traverse(o => { if (o.isMesh) { preparar(o.geometry); o.material.dispose(); } }); MODELOS.vecinos.set(ids[i], { clips: m.animations, copia: () => clone(m.scene) }); });
  } catch (e) { console.warn(`Sin modelos: ${e.message}`); }
}

/** Un vecino de Blender. mueve(c, dt) mezcla caminar, estar quieto y hablar según lo que hace el cliente. */
export function vecinoModelo(mundo, id, alto, mat) {
  const m = MODELOS.vecinos.get(id); if (!m) return null; const g = new THREE.Group(), cuerpo = m.copia(), pesos = { camina: 0, quieto: 1, habla: 0 }, mezcla = new THREE.AnimationMixer(cuerpo), clip = {}; let malla = null, carga = 0;
  cuerpo.traverse(o => { if (o.isSkinnedMesh) { malla = o; o.material = mat; o.castShadow = o.receiveShadow = true; } }); cuerpo.scale.multiplyScalar(alto); g.add(cuerpo); g.visible = false; mundo.scene.add(g);
  const hueso = n => cuerpo.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)), hombro = hueso('brazo.R'), codo = hueso('codo.R');
  for (const a of m.clips) { clip[a.name] = mezcla.clipAction(a).play(); clip[a.name].setEffectiveWeight(pesos[a.name]); }
  g.updateMatrixWorld(true); mezcla.update(0); malla.computeBoundingSphere(); malla.boundingSphere.radius *= 1.4; // un brazo estirado no debe hacer que desaparezca
  return { g, tope: 1.72 * alto,
    mueve(c, dt) { const anda = c.velocidad ? 1 : 0, habla = c.hablando > 0 || c.quieto ? 1 : 0; pesos.camina = damp(pesos.camina, anda, 10, dt); pesos.habla = damp(pesos.habla, habla * (1 - pesos.camina * .5), 9, dt); pesos.quieto = Math.max(0, 1 - pesos.camina - pesos.habla); for (const k in pesos) clip[k].setEffectiveWeight(pesos[k]); clip.camina.timeScale = c.velocidad / (PASO * alto); mezcla.update(dt);
      carga = damp(carga, c.pieza ? 1 : 0, 10, dt); if (carga > .01) { hombro.rotation.x += (-.3 - hombro.rotation.x) * carga; codo.rotation.x += (-1.05 - codo.rotation.x) * carga; } },
    quitar() { mezcla.stopAllAction(); mezcla.uncacheRoot(cuerpo); malla.skeleton.dispose(); g.removeFromParent(); } };
}
