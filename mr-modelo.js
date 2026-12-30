// mr-modelo.js: dibuja y anima a MR hueso por hueso. Trota, se sienta, duerme enroscado, sacude la cabeza al chocar y mueve la cola.
import { damp } from './motor/mate.js';
import { figura } from './familia.js';

// cada postura: cuánto baja el cuerpo, su inclinación, manos, patas, cabeza y cola
const POSTURAS = { pie: [0, 0, 0, 0, 0, 0], sentado: [-.055, -.5, .5, -.75, .42, -.5], echado: [-.115, 0, -1.35, 1.3, .42, -1.1] };
const CUAL = { duerme: 'echado', gente: 'sentado', quieto: 'sentado' };
export function mrModelo(mundo) {
  const f = figura(mundo, 'mr'); if (!f) return null; const { raiz, hueso: H, base: B } = f, p = [...POSTURAS.pie], S = Math.sin; let fase = 0, reloj = 0, cola = 0, golpe = 0, nace = true; f.ver('lengua', 0);
  return { raiz, cuadro(m, dt) { reloj += dt; const duerme = m.estado === 'duerme', q = POSTURAS[CUAL[m.estado] ?? 'pie'], v = Math.abs(m.velocidad), anda = Math.min(1, v / .4); for (let i = 0; i < 6; i++) p[i] = damp(p[i], q[i], 7, dt);
      if (nace) raiz.position.set(m.x, 0, m.z); nace = false; raiz.position.set(damp(raiz.position.x, m.x, 7, dt), damp(raiz.position.y, duerme ? .075 : 0, 9, dt), damp(raiz.position.z, m.z, 7, dt)); /* sube y baja de la cama sin brincar */ raiz.rotation.y += Math.atan2(S(m.rumbo - raiz.rotation.y), Math.cos(m.rumbo - raiz.rotation.y)) * (1 - Math.exp(-12 * dt)); fase += m.velocidad * dt * 15; const g = S(fase) * .5 * anda, respira = S(reloj * (duerme ? 1.6 : 3.2));
      H.cuerpo.position.y = B.cuerpo.y + p[0] + Math.abs(Math.cos(fase)) * .012 * anda + respira * .002; H.cuerpo.rotation.set(p[1], 0, S(fase) * .03 * anda); H.cuerpo.scale.set(1 + respira * (duerme ? .022 : .008), 1, 1);
      H.manoL.rotation.x = p[2] + g; H.manoR.rotation.x = p[2] - g; H.pataL.rotation.x = p[3] - g; H.pataR.rotation.x = p[3] + g; golpe = damp(golpe, m.sacude > .45 ? 1 : 0, 20, dt); // trota en diagonal
      const olfatea = m.estado === 'pasea' ? .16 + S(reloj * 1.3) * .14 : 0, sube = m.estado === 'gente' ? -.3 : 0; H.cabeza.rotation.set(p[4] + olfatea + sube - golpe * .3, (duerme ? .55 : S(reloj * .9) * .18 * (m.estado === 'pared' ? .15 : 1)) + (m.sacude && m.sacude < .5 ? S(reloj * 34) * .28 : 0), m.estado === 'gente' ? S(reloj * .7) * .24 : duerme ? .18 : 0); H.cabeza.position.z = B.cabeza.z - golpe * .03;
      const alegre = m.feliz > 0, menea = alegre ? .75 : m.estado === 'gente' ? .4 : m.estado === 'pasea' ? .16 : 0; cola = damp(cola, menea, 6, dt); H.cola.rotation.set(p[5], 0, S(reloj * (alegre ? 21 : 11)) * cola); const oye = S(reloj * 2.1) > .93 ? .22 : 0; const atento = m.estado === 'gente' ? .3 : 0; H.orejaL.rotation.set(duerme ? -.35 : oye + atento, 0, 0); H.orejaR.rotation.set(duerme ? -.35 : atento - oye * .5, 0, 0);
      const cierra = duerme || alegre || reloj % 4.3 < .12; f.ver('ojos', cierra ? 0 : 1); f.ver('risa', cierra ? 1 : 0); f.ver('lengua', alegre && !duerme ? 1 : 0); },
    desmontar: f.desmontar };
}
