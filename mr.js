// mr.js: MR, el perro de Viky. No ve: duerme en su camita, pasea a tientas, choca y se queda mirando la pared o a la gente.
// Aquí solo hay reglas y no tocan el negocio; el dibujo está en mr-modelo.js.
import { angle, random } from './motor/mate.js';
import { empujar } from './motor/choques.js';
import { SALON } from './tienda.js';
import { CAMA } from './tienda-detalles.js';
import { PARAMETROS } from './parametros.js';

export function crearMr(semilla, camino, muros) {
  const M = PARAMETROS.mr, z = random(semilla * 131 + 7), entre = ([a, b]) => a + z() * (b - a), m = { x: M.empieza[0], z: M.empieza[1], rumbo: M.empieza[2], velocidad: 0, estado: 'quieto', t: 2.5, choques: 0, golpes: 0, feliz: 0, sacude: 0, dice: '', alto: .82, id: 'mr' }; let campo = null, reciente = 0, meta = 0, atasco = 0;
  m.cosa = { id: 'mr', clave: 'mr', ax: .16, az: .16, y: .75, gestoViky: 'bajo', mr: m };
  const pon = (estado, t = 0) => { m.estado = estado; m.t = t; m.velocidad = 0; m.dice = ''; }, gira = (a, h, k = 4) => { m.rumbo += angle(a - m.rumbo) * Math.min(1, h * k); };
  const pasea = () => { pon('pasea', entre(M.pasea)); meta = z() * Math.PI * 2; }, duerme = () => { pon('vuelve', 25); campo = null; };
  const anda = (h, v) => { m.velocidad = v; const x = m.x + Math.sin(m.rumbo) * v * h, w = m.z + Math.cos(m.rumbo) * v * h, [a, b] = empujar(x, w, 0, M.radio, muros); m.x = a; m.z = b; return Math.hypot(a - x, b - w) > v * h * .6; }; // true: algo no lo dejó pasar
  /** Acariciarlo: mueve la cola. Si dormía, sigue en su cama. */
  m.accion = () => ({ si: true, t: 'Acariciar a MR', dura: .9, hacer() { m.feliz = 3; if (!['duerme', 'vuelve'].includes(m.estado)) pon('quieto', 3); return 'MR mueve la cola'; } });
  /** quienes: Viky y la gente; pausa: mientras Viky lo acaricia. */
  m.paso = (h, quienes, pausa) => { m.feliz = Math.max(0, m.feliz - h); m.sacude = Math.max(0, m.sacude - h); reciente = Math.max(0, reciente - h); if (pausa) { m.velocidad = 0; return; } m.t -= h; const de = quienes.map(q => [Math.hypot(q.x - m.x, q.z - m.z), q]).sort((a, b) => a[0] - b[0])[0];
    if (m.estado === 'duerme') { m.dice = m.feliz ? '' : 'Zzz'; if (m.t <= 0) { m.choques = 0; [m.x, m.z] = CAMA.sale; m.rumbo = Math.PI; pasea(); meta = Math.PI * (.6 + z() * .4); } return; }
    if (m.estado === 'vuelve') { campo ??= camino.hacia(...CAMA.sale); const d = camino.rumbo(campo, m.x, m.z); if (d && m.t > 0) { gira(Math.atan2(d[0], d[1]), h, 7); const v = M.velocidad * 1.15; m.velocidad = v; [m.x, m.z] = empujar(m.x + d[0] * v * h, m.z + d[1] * v * h, 0, .26, muros); } else { pon('duerme', entre(M.duerme)); m.x = CAMA.x; m.z = CAMA.z; m.rumbo = CAMA.rumbo; } return; } // el camino a su cama se lo sabe
    if (m.estado === 'choca') { if (m.t > .45) { m.velocidad = -.25; const x = m.x - Math.sin(m.rumbo) * .25 * h, w = m.z - Math.cos(m.rumbo) * .25 * h; [m.x, m.z] = empujar(x, w, 0, M.radio, muros); } else m.velocidad = 0; if (m.t <= 0) { if (m.choques >= M.choques) duerme(); else if (z() < M.mira) pon('pared', entre(M.pared)); else { pasea(); meta = m.rumbo + (z() < .5 ? 1 : -1) * (1.2 + z() * 1.2); } } return; }
    if (m.estado === 'pared') { m.dice = m.t < 3.5 && !m.feliz ? '…' : ''; if (m.t <= 0) { pasea(); meta = m.rumbo + (z() < .5 ? 1 : -1) * (1.6 + z()); } return; }
    if (m.estado === 'gente') { if (de) gira(Math.atan2(de[1].x - m.x, de[1].z - m.z), h, 3); if (m.t <= 0 || !de || de[0] > 2.4) { reciente = 9; pasea(); meta = de ? Math.atan2(m.x - de[1].x, m.z - de[1].z) : meta; } return; }
    if (m.estado === 'quieto') { if (m.t <= 0) pasea(); return; }
    const oye = de && de[1].hablando > 0 && de[0] < M.oye; if (de && (de[0] < M.cerca || oye) && !reciente) { pon('gente', entre(M.gente)); return; } if (m.t <= 0) { if (z() < .35) duerme(); else pasea(); return; } if (m.z > SALON.z - .5) { duerme(); return; }
    gira(meta + Math.sin(m.t * 1.7) * .35, h); if (!anda(h, M.velocidad)) { atasco = 0; return; } if ((atasco += h) < .05) return; atasco = 0; m.choques++; m.golpes++; m.sacude = .8; pon('choca', .75); m.dice = '¡Poc!'; };
  return m;
}
