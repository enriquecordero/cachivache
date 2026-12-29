// viky.js: Viky, quien lleva Cachivache. Hecha con formas de código a partir de arte/viky-referencia.png.
// Mide 1.55 m, mira a +z. raiz se mueve desde afuera; cuadro(dt, { velocidad }) la anima: el paso sale de la distancia.
import * as THREE from 'three';
import { clamp, damp, random } from './motor/mate.js';
import { crearColgadas } from './ropa.js';
import { cilindro, fundir, materialPintado, mover, pintar, torno, tubo } from './motor/modelar.js';

const PIEL = '#e9a878', RUBOR = '#e8826c', PELO = '#643b2c', MECHA = '#8a5540', SUDADERA = '#3d353d', COSTURA = '#534952', MAHON = '#46516f', RUEDO = '#8d98ab', LILA = '#b48fd0', BLANCO = '#f4eee9', ORO = '#dca32e';
const CADERA = .62, RODILLA = .24, liso = { sombra: 0, variar: .03 }, suave = { sombra: .12, variar: .04 };
const bola = (x, y, z, color, o = liso) => pintar(new THREE.SphereGeometry(1, 22, 16).scale(x, y, z), color, o), capsula = (r, l, color, o = suave) => pintar(new THREE.CapsuleGeometry(r, l, 6, 16), color, o);
const arco = (r, grueso, color, largo = Math.PI) => pintar(new THREE.TorusGeometry(r, grueso, 7, 18, largo), color, liso);

/** Un mechón: sale de la raya, rodea la cabeza en el ángulo a (0 = frente) y cae en ondas por detrás de los hombros. */
function mechon(a, { largo, radio, grueso, fase, color }) {
  const p = [[Math.sin(a) * .025 + .02, .328, Math.cos(a) * .03], [Math.sin(a) * .125, .29, Math.cos(a) * .115 - .01], [Math.sin(a) * .182, .19, Math.cos(a) * .158 - .015]], lado = Math.sign(Math.sin(a)) || 1, N = 14;
  for (let i = 1; i <= N; i++) { const t = i / N, atras = Math.max(Math.abs(a), 1.95), g = lado * (Math.abs(a) + (atras - Math.abs(a)) * Math.min(1, t * 1.7)), onda = Math.sin(t * 19 + fase) * (.008 + .022 * t), r = radio + .07 * Math.sin(t * Math.PI * .72) + onda, w = g + Math.cos(t * 19 + fase) * (.05 + .11 * t); p.push([Math.sin(w) * r * 1.12, .19 - largo * t, Math.cos(w) * r - .02]); }
  return tubo(p, grueso, grueso * .3, color, { lados: 7, tramos: 44, sombra: .18, variar: .16 });
}

export function crearViky(mundo) {
  const mate = materialPintado(mundo, { aspereza: .78 }), sedoso = materialPintado(mundo, { aspereza: .46 }), oro = mundo.material(new THREE.MeshStandardMaterial({ roughness: .32, metalness: .55 }), { shaded: true });
  const raiz = new THREE.Group(), geos = [], grupo = (padre, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };
  const vestir = (padre, piezas, mat = mate) => { const g = fundir(piezas), m = new THREE.Mesh(g, mat); geos.push(g); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
  const cuerpo = grupo(raiz, 0, 0), torso = grupo(cuerpo, 0, CADERA), cabeza = grupo(torso, 0, .45), melena = grupo(cabeza, 0, .19);

  // ---------- sudadera ----------
  vestir(cuerpo, [mover(bola(.245, .17, .212, MAHON, suave), 0, CADERA - .02, 0)]);
  vestir(torso, [
    torno([[0, 0], [.225, 0], [.246, .03], [.247, .07], [.222, .17], [.224, .25], [.205, .33], [.15, .405], [.085, .44], [0, .445]], SUDADERA, { ...suave, lados: 36 }).scale(1, 1, .84), mover(pintar(new THREE.TorusGeometry(.234, .02, 8, 36).rotateX(Math.PI / 2).scale(1, 1.1, .84), COSTURA, liso), 0, .015, 0),
    ...[-1, 1].map(l => mover(bola(.105, .09, .085, SUDADERA), l * .083, .255, .125)), mover(bola(.165, .075, .03, COSTURA), 0, .1, .188, -.1), // busto y bolsillo
    mover(pintar(new THREE.TorusGeometry(.108, .042, 10, 28).rotateX(Math.PI / 2).scale(1.15, .8, 1), SUDADERA, liso), 0, .425, -.028, .22), mover(cilindro(.06, .055, .1, PIEL, liso), 0, .455, .005), mover(bola(.055, .05, .02, PIEL), 0, .405, .098, -.5),
    ...[-1, 1].map(l => tubo([[l * .06, .4, .125], [l * .072, .33, .206], [l * .075, .25, .216]], .006, .006, '#17131a', { lados: 6, tramos: 8 })) ]);
  const corazon = new THREE.Shape(); corazon.moveTo(0, -.02); corazon.bezierCurveTo(-.034, .004, -.016, .026, 0, .01); corazon.bezierCurveTo(.016, .026, .034, .004, 0, -.02);
  const dije = k => pintar(new THREE.ExtrudeGeometry(corazon, { depth: .008, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }).scale(k, k, 1), ORO, liso);
  vestir(torso, [tubo([[0, .375, .148], [0, .3, .19], [0, .22, .2], [0, .13, .222], [0, .02, .212]], .008, .008, ORO, { lados: 6, tramos: 18, ...liso }), mover(dije(1.15), 0, .335, .185, -.2), ...[-1, 1].map(l => mover(cilindro(.008, .008, .03, ORO, liso), l * .075, .24, .217))], oro);

  // ---------- cabeza y cara: ojos cerrados de risa ----------
  const cara = [mover(bola(.158, .148, .14, PIEL), 0, .165, 0), ...[-1, 1].map(l => mover(bola(.07, .062, .06, PIEL), l * .068, .115, .072)), mover(bola(.06, .04, .05, PIEL), 0, .052, .066), mover(bola(.013, .01, .012, '#e2966a'), 0, .15, .144)];
  for (const l of [-1, 1]) {
    cara.push(mover(arco(.032, .0085, '#17100f'), l * .062, .166, .13, -.08, l * .42), mover(arco(.045, .0085, '#3a211a', 2), l * .066, .2, .121, -.3, l * .42, .57)); // ojo y ceja
    for (let i = 0; i < 3; i++) cara.push(tubo([[l * (.086 + i * .004), .172 + i * .008, .118], [l * (.105 + i * .003), .176 + i * .013, .112]], .0045, .0015, '#17100f', { lados: 5, tramos: 3 })); // pestañas
    cara.push(mover(bola(.03, .019, .008, RUBOR), l * .1, .123, .117, 0, l * .62)); }
  const media = (r, color, z, alto = 1) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.absarc(0, 0, r, Math.PI, Math.PI * 2, false); s.closePath(); return pintar(new THREE.ExtrudeGeometry(s, { depth: z, bevelEnabled: false, curveSegments: 18 }).scale(1, alto, 1), color, liso); };
  cara.push(mover(media(.046, '#6d1f22', .02, 1.1), 0, .126, .124), mover(pintar(new THREE.BoxGeometry(.076, .013, .004), '#fffaf2', liso), 0, .119, .146), mover(bola(.024, .015, .005, '#e4666b'), 0, .09, .144)); // risa
  vestir(cabeza, cara); vestir(cabeza, [-1, 1].map(l => mover(pintar(new THREE.TorusGeometry(.028, .0085, 8, 22), ORO, liso), l * .163, .085, .022, 0, l * .7)), oro);

  // ---------- melena ondulada: casco, dos capas de mechones y el flequillo de lado ----------
  const azar = random(5), pelo = [], casco = new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, 1.72).scale(.176, .168, .166);
  vestir(cabeza, [mover(pintar(casco, PELO, { sombra: 0, variar: .1 }), 0, .18, -.03, -.6), ...[[-1, .02], [1, .04]].flatMap(([l, x0]) => [0, 1, 2].map(i => tubo([[x0, .325 - i * .006, .02 + i * .025], [l * .075 + .012, .312 - i * .012, .088 + i * .014], [l * (.142 - i * .004), .245 - i * .012, .092 + i * .014], [l * .176, .15, .056 + i * .014], [l * .19, .04, .015 + i * .012]], .034, .02, i === 1 ? MECHA : PELO, { lados: 8, tramos: 16, sombra: .1, variar: .14 })))], sedoso);
  for (const [n, radio, grueso, largo] of [[13, .15, .062, .6], [17, .19, .046, .7]]) for (let i = 0; i < n; i++) { const a = 1.32 + (i + .5) / n * (Math.PI * 2 - 2.64), g = a > Math.PI ? a - Math.PI * 2 : a, centro = Math.abs(g) / Math.PI; pelo.push(mechon(g, { largo: largo * (.8 + .2 * centro) + azar() * .05, radio, grueso: grueso * (.9 + azar() * .25), fase: i * 1.1 + azar() * 1.2, color: i % 3 === 1 ? MECHA : PELO }).translate(0, -.19, 0)); }
  vestir(melena, pelo, sedoso);

  // ---------- brazos ----------
  const brazo = [-1, 1].map(l => { const h = grupo(torso, l * .188, .352); h.rotation.z = l * .34; vestir(h, [mover(capsula(.068, .13, SUDADERA), 0, -.085, 0)]); const c = grupo(h, 0, -.185);
    vestir(c, [mover(capsula(.062, .1, SUDADERA), 0, -.07, 0), mover(cilindro(.05, .054, .035, COSTURA, liso), 0, -.145, 0), mover(bola(.04, .052, .034, PIEL), 0, -.195, .004), mover(capsula(.013, .03, PIEL, liso), -l * .03, -.19, .025, 0, 0, l * .4), ...[-1, 0, 1].map(i => mover(capsula(.0125, .03, PIEL, liso), i * .02, -.243, .004))]); return { h, c }; });

  // ---------- piernas: mahón ajustado, ruedo y tenis lila de plataforma ----------
  const pierna = [-1, 1].map(l => { const c = grupo(cuerpo, l * .118, CADERA); vestir(c, [torno([[0, .06], [.115, .05], [.142, -.02], [.139, -.1], [.112, -.21], [.104, -.25], [0, -.28]], MAHON, suave)]); const r = grupo(c, 0, -RODILLA);
    vestir(r, [torno([[0, .05], [.09, .035], [.101, 0], [.108, -.07], [.092, -.16], [.086, -.2], [0, -.2]], MAHON, suave), mover(cilindro(.094, .092, .045, RUEDO, liso), 0, -.2, 0), mover(cilindro(.05, .055, .07, PIEL, liso), 0, -.245, 0),
      mover(cilindro(.082, .08, .035, LILA, { ...liso, lados: 26 }).scale(1, 1, 1.72), 0, -.36, .035), mover(cilindro(.081, .078, .035, BLANCO, { ...liso, lados: 26 }).scale(1, 1, 1.72), 0, -.326, .035), // suela
      mover(bola(.07, .058, .118, BLANCO), 0, -.3, .042), mover(bola(.071, .043, .06, LILA), 0, -.303, .108), mover(bola(.068, .062, .062, LILA), 0, -.288, -.032), mover(cilindro(.062, .055, .03, LILA, liso), 0, -.262, -.012), ...[0, 1, 2].map(i => mover(capsula(.007, .055, '#ffffff', liso), 0, -.243 - i * .008, .04 + i * .026, 0, 0, Math.PI / 2))]);
    vestir(r, [mover(dije(1.25), l * .068, -.298, .03, 0, l * Math.PI / 2), mover(bola(.05, .017, .03, ORO), 0, -.302, -.075)], oro); return { c, r }; });

  mundo.scene.add(raiz); let fase = 0, reloj = 0, vuelo = 0, giro = 0, antes = null;
  // Lo que carga cuelga de su mano derecha, hacia afuera: así se ve desde la cámara. Al trabajar, el cuerpo cambia según la altura de la cosa.
  const lleva = crearColgadas(mundo, 3, torso), POSES = { alto: [-2.3, -.3, -.04], medio: [-1.25, -.35, .08], bajo: [-1.05, -.2, .5], saluda: [-2.1, -.7, 0] }; let alcanza = 0, ritmo = 2, pose = POSES.medio, carga = 0, tengo = '', abraza = 0; const saco = vestir(torso, [mover(torno([[0, 0], [.2, .02], [.26, .15], [.23, .31], [.1, .42], [.035, .46], [.09, .55], [0, .52]], '#2b3036', { lados: 12, variar: .2, sombra: .3 }), 0, -.02, .36)]); saco.visible = false;
  return { raiz, cabeza, brazo, pierna, usar(cual = 'medio', dura = .5) { alcanza = 1; ritmo = 1 / dura; pose = POSES[cual]; },
    soltar() { alcanza = 0; },
    cargar(piezas, bulto = null) { saco.visible = !!bulto; const k = piezas.map(p => p.id + (p.manchada ? 's' : '')).join(); if (k === tengo) return; tengo = k; for (let i = 0; i < 3; i++) lleva.poner(i, piezas[i] ?? null, { x: -.42 - i * .035, y: .3, z: .14 - i * .09, giro: Math.PI / 2 + .5 - i * .12, tam: .62 }); },
    cuadro(dt, { velocidad = 0 } = {}) {
      const anda = clamp(velocidad / 1.4), zancada = .42 + velocidad * .1; reloj += dt; fase = (fase + velocidad * dt / (zancada * 2)) % 1; const f = fase * Math.PI * 2, s = Math.sin(f);
      pierna.forEach((q, i) => { const g = Math.sin(f + i * Math.PI), sube = Math.max(0, Math.cos(f + i * Math.PI)); q.c.rotation.x = -g * .56 * anda; q.r.rotation.x = (.1 + sube * .85) * anda; });
      brazo.forEach((q, i) => { q.h.rotation.x = Math.sin(f + i * Math.PI) * .6 * anda; q.c.rotation.x = -.15 - .6 * anda; });
      abraza = damp(abraza, saco.visible ? 1 : 0, 9, dt); carga = damp(carga, tengo ? 1 : 0, 9, dt); brazo[0].h.rotation.z = (-.34 - carga * .3) * (1 - abraza * .75); brazo[1].h.rotation.z = .34 * (1 - abraza * .75); brazo[0].h.rotation.x += (-.35 - brazo[0].h.rotation.x) * carga * .8; brazo[0].c.rotation.x += (-1.1 - brazo[0].c.rotation.x) * carga * .8; if (abraza > .01) brazo.forEach(q => { q.h.rotation.x += (-.95 - q.h.rotation.x) * abraza; q.c.rotation.x += (-.75 - q.c.rotation.x) * abraza; }); let dobla = 0;
      if (alcanza > 0) { alcanza = Math.max(0, alcanza - dt * ritmo); const e = Math.min(1, Math.sin(alcanza * Math.PI) * 1.6); dobla = pose[2] * e; brazo.forEach((q, i) => { q.h.rotation.x += (pose[0] - q.h.rotation.x) * e; q.c.rotation.x += (pose[1] + Math.sin(reloj * 18 + i * 2) * .18 - q.c.rotation.x) * e; }); } // estira los brazos y trabaja
      cuerpo.position.y = (Math.abs(Math.cos(f)) * .03 - .012) * anda; cuerpo.rotation.z = s * .035 * anda; torso.rotation.y = s * .09 * anda; torso.rotation.x = .05 * anda + dobla; torso.scale.y = 1 + Math.sin(reloj * 1.9) * .006; cabeza.rotation.z = -s * .03 * anda + Math.sin(reloj * .8) * .02 * (1 - anda);
      if (antes === null) antes = raiz.rotation.y; const dg = Math.atan2(Math.sin(raiz.rotation.y - antes), Math.cos(raiz.rotation.y - antes)) / Math.max(dt, 1e-3); antes = raiz.rotation.y; vuelo = damp(vuelo, anda * .13, 5, dt); giro = damp(giro, clamp(-dg * .05, -.3, .3), 7, dt); melena.rotation.set(vuelo + Math.sin(f * 2) * .025 * anda, giro, s * .035 * anda + Math.sin(reloj * 1.1) * .008); // la melena llega tarde
    },
    desmontar() { lleva.desmontar(); raiz.removeFromParent(); for (const g of geos) g.dispose(); for (const m of [mate, sedoso, oro]) m.dispose(); } };
}
