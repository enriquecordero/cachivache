// motas.js: lo que vuela en la tienda y qué cuenta. Polvo: alguien pasó por el sol. Vapor: la ropa está lista. Billetes: entró o salió dinero.
import * as THREE from 'three';
import { crearParticulas } from './motor/particulas.js';
import { ASPECTOS } from './aspectos.js';
import { enHaz } from './luz-fina.js';
import { caja, fundir, materialPintado, mover } from './motor/modelar.js';

const LAVA = [2.85, 3.95], CAJA = [-3.45, 1.32, -1.3], MAX = 10, SOL = ASPECTOS[0].paleta.sun, al = (a, b) => a + Math.random() * (b - a); // solo es dibujo: aquí el azar no toca las reglas
export function crearMotas(mundo) {
  const polvo = crearParticulas(mundo, { max: 320, color: [1, .8, .5], drag: 1.1, gravity: .03, wind: [.03, .015, .03], opacity: .8, blur: 1 }), vapor = crearParticulas(mundo, { max: 240, color: [.95, .97, 1], drag: 1.3, gravity: -.4, opacity: .62 });
  const liso = { sombra: 0, variar: 0 }, billete = new THREE.InstancedMesh(fundir([mover(caja(.2, .006, .09, '#7fae72', liso)), mover(caja(.17, .008, .062, '#dfe9cf', liso)), mover(caja(.05, .01, .05, '#4b7a4f', liso))]), materialPintado(mundo), MAX), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), uno = new THREE.Vector3(), vuelan = []; billete.frustumCulled = false; billete.count = 0; mundo.scene.add(billete);
  const puesta = { polvo: true, vapor: true, billetes: true }; let antes = null, humo = 0;
  mundo.capas.agregar('polvo', { nombre: 'Polvo', donde: 'sol de la vitrina', debeVerse: 'motas tibias que se levantan cuando alguien cruza el sol', costo: 'bajo', alCambiar: si => { puesta.polvo = polvo.mesh.visible = si; } });
  mundo.capas.agregar('vapor', { nombre: 'Vapor de la lavadora', donde: 'sobre la lavadora que terminó', debeVerse: 'vapor claro que sube hasta que sacas la ropa', costo: 'bajo', alCambiar: si => { puesta.vapor = vapor.mesh.visible = si; } });
  mundo.capas.agregar('billetes', { nombre: 'Billetes', donde: 'caja registradora', debeVerse: 'billetes que vuelan a la caja al cobrar y salen de ella al pagar', costo: 'bajo', alCambiar: si => { puesta.billetes = si; billete.visible = si; } });
  /** gente: quien camina, con velocidad. ultima: lo último que usó Viky; de ahí sale el dinero. */
  return { cuadro(dt, n, gente, ultima) {
      if (antes?.n !== n) { antes = { n, dia: n.dia, caja: n.caja }; vuelan.length = 0; }
      if (!mundo.calma) for (const c of gente) { const v = c.velocidad ?? 0; if (v > .4 && c.z < -3 && Math.random() < dt * 34 * Math.min(1, v / 1.5)) { const x = c.x + al(-.6, .6), s = al(.2, 1.7), z = c.z + al(-.6, .6); if (enHaz(x, s, z, SOL)) polvo.emit(x, s, z, al(-.25, .25), al(.05, .4), al(-.25, .25), al(.012, .022), al(3, 6)); } }
      if ((humo += dt) > .075) { humo = 0; n.maquinas.forEach((m, i) => { if (m.piezas.length && !m.t) vapor.emit(LAVA[i] + al(-.3, .3), 1.1, al(6.95, 7.2), al(-.08, .08), al(.25, .5), al(-.18, 0), al(.2, .36), al(1.8, 2.8), .6); }); }
      const cambio = n.caja - antes.caja; if (n.dia === antes.dia && !n.resultado && Math.abs(cambio) >= 1) { const o = ultima && Math.abs((ultima.x ?? 0) - CAJA[0]) + Math.abs((ultima.z ?? 0) - CAJA[2]) > .4 ? [ultima.x, (ultima.y ?? 1.1), ultima.z] : [-2.45, 1.25, -1.3], [a, b] = cambio > 0 ? [o, CAJA] : [CAJA, o]; for (let i = 0; i < Math.min(6, 1 + Math.ceil(Math.abs(cambio) / 6)) && vuelan.length < MAX; i++) vuelan.push({ a, b, t: -i * .16, g: al(0, 6), l: al(-.18, .18) }); } antes.caja = n.caja; antes.dia = n.dia;
      for (let i = vuelan.length - 1; i >= 0; i--) if ((vuelan[i].t += dt * 1.25) >= 1) vuelan.splice(i, 1);
      billete.count = vuelan.length; vuelan.forEach((v, i) => { const t = Math.max(0, v.t), k = t * t * (3 - 2 * t), s = v.t < 0 ? .001 : Math.min(1, (1 - t) * 5, t * 8 + .2); billete.setMatrixAt(i, M.compose(p.set(v.a[0] + (v.b[0] - v.a[0]) * k, v.a[1] + (v.b[1] - v.a[1]) * k + Math.sin(t * Math.PI) * .55, v.a[2] + (v.b[2] - v.a[2]) * k + v.l * Math.sin(t * Math.PI)), q.setFromEuler(e.set(Math.sin(v.g + t * 7) * .7, v.g + t * 3, Math.sin(v.g + t * 9) * .5)), uno.setScalar(s * 1.55))); }); billete.instanceMatrix.needsUpdate = true;
      polvo.update(); vapor.update(); } };
}
