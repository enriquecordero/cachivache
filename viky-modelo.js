// viky-modelo.js: anima a la Viky de Blender. Camina, trabaja, carga ropa, la melena llega tarde y la cara cambia con lo que pasa.
import { clamp, damp } from './motor/mate.js';
import { crearColgadas } from './ropa.js';
import { figura } from './familia.js';

const POSES = { alto: [-2.3, -.3, -.04], medio: [-1.25, -.35, .08], bajo: [-1.05, -.2, .5], saluda: [-2.1, -.7, 0] }; // hombro, codo y cuánto se inclina
/** Cada cara: ojos de risa, boca abierta, cuánto suben las cejas y cuánto se inclinan (más de 0 es brava). */
const CARAS = { tranquila: [0, 0, 0, 0], risa: [1, 1, .008, -.06], brava: [0, 1, -.022, .5], preocupada: [0, 0, .008, -.34] };
export function vikyModelo(mundo) {
  const f = figura(mundo, 'viky'); if (!f) return null; const { raiz, hueso: H, base: B } = f, lados = ['R', 'L'], S = Math.sin, lleva = crearColgadas(mundo, 3, H.torso);
  let fase = 0, reloj = 0, vuelo = 0, giro = 0, antes = null, alcanza = 0, ritmo = 2, pose = POSES.medio, carga = 0, tengo = '', cara = CARAS.tranquila, dura = 0, alza = 0, inclina = 0;
  return { raiz, usar(cual = 'medio', t = .5) { alcanza = 1; ritmo = 1 / t; pose = POSES[cual]; }, soltar() { alcanza = 0; },
    /** Pone una cara por unos segundos. */
    animo(cual, t = 1.6) { cara = CARAS[cual]; dura = t; },
    cargar(piezas) { const k = piezas.map(p => p.id + (p.manchada ? 's' : '')).join(); if (k === tengo) return; tengo = k; for (let i = 0; i < 3; i++) lleva.poner(i, piezas[i] ?? null, { x: -.43 - i * .035, y: .19, z: .16 - i * .09, giro: Math.PI / 2 + .5 - i * .12, tam: .62 }); },
    cuadro(dt, { velocidad = 0 } = {}) {
      const anda = clamp(velocidad / 1.4), zancada = .42 + velocidad * .1; reloj += dt; fase = (fase + velocidad * dt / (zancada * 2)) % 1; const a = fase * Math.PI * 2, s = S(a); carga = damp(carga, tengo ? 1 : 0, 9, dt); let dobla = 0, e = 0; if (alcanza > 0) { alcanza = Math.max(0, alcanza - dt * ritmo); e = Math.min(1, S(alcanza * Math.PI) * 1.6); dobla = pose[2] * e; }
      lados.forEach((l, i) => { const p = a + i * Math.PI, g = S(p), sube = Math.max(0, Math.cos(p)), lado = i ? 1 : -1, muslo = -g * .54 * anda, rodilla = (.08 + sube * .85) * anda; H[`muslo${l}`].rotation.x = muslo; H[`pierna${l}`].rotation.x = rodilla; H[`pie${l}`].rotation.x = -(muslo + rodilla) * .6;
        let h = S(p) * .55 * anda + .03 * S(reloj * 1.9), c = -.16 - .55 * anda, z = -lado * .05 * anda; if (!i) { h += (-.35 - h) * carga * .8; c += (-1.1 - c) * carga * .8; z -= carga * .22; } h += (pose[0] - h) * e; c += (pose[1] + S(reloj * 18 + i * 2) * .18 - c) * e; H[`brazo${l}`].rotation.set(h, 0, z); H[`codo${l}`].rotation.x = c; });
      H.cadera.position.y = B.cadera.y + (Math.abs(Math.cos(a)) * .03 - .012) * anda; H.cadera.rotation.set(0, -s * .06 * anda, s * .04 * anda + S(reloj * .9) * .012 * (1 - anda)); H.torso.rotation.set(.05 * anda + dobla, s * .13 * anda, -s * .03 * anda - S(reloj * .9) * .014 * (1 - anda)); H.cabeza.rotation.set(S(reloj * 1.9) * .012 - dobla * .35, -s * .05 * anda, -s * .02 * anda + S(reloj * .8) * .025 * (1 - anda));
      if (antes === null) antes = raiz.rotation.y; const dg = Math.atan2(S(raiz.rotation.y - antes), Math.cos(raiz.rotation.y - antes)) / Math.max(dt, 1e-3); antes = raiz.rotation.y; vuelo = damp(vuelo, anda * .1, 5, dt); giro = damp(giro, clamp(-dg * .035, -.2, .2), 7, dt); // la melena llega tarde
      for (const [k, q] of [['melena1', .3], ['melena2', .7], ['melena3', 1]]) H[k].rotation.set(q * (vuelo + S(a * 2 - q * 1.5) * .035 * anda) + dobla * q * .2, giro * q * .5, q * (giro * .5 + s * .04 * anda + S(reloj * 1.1 - q) * .008));
      if (dura > 0 && (dura -= dt) <= 0) cara = CARAS.tranquila; const pestaneo = reloj % 3.7 < .11, risa = cara[0] || pestaneo; f.ver('ojos', risa ? 0 : 1); f.ver('risa', risa ? 1 : 0); f.ver('boca', cara[1]); f.ver('sonrisa', cara[1] || cara === CARAS.preocupada ? 0 : 1); const brava = cara === CARAS.brava; if (brava && !risa) H.ojos.scale.y = .8; H.boca.rotation.z = brava ? .1 : 0; if (cara === CARAS.preocupada) H.boca.scale.set(.55, .4, 1); alza = damp(alza, cara[2], 14, dt); inclina = damp(inclina, cara[3], 14, dt);
      for (const [k, l] of [['cejaL', 1], ['cejaR', -1]]) { H[k].position.y = B[k].y + alza; H[k].rotation.z = l * inclina; } },
    desmontar() { lleva.desmontar(); f.desmontar(); } };
}
