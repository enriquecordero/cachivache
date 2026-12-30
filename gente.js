// gente.js: dibuja a cada vecino con su cara, su pelo y su ropa. Mueve la boca y las manos cuando habla.
import * as THREE from 'three';
import { clamp, damp } from './motor/mate.js';
import { cilindro, fundir, materialPintado, mover, pintar, torno } from './motor/modelar.js';
import { VECINOS, YARI } from './charlas.js';
import { crearColgadas } from './ropa.js';
import { vecinoModelo } from './modelos.js';

const liso = { sombra: 0, variar: .03 }, suave = { sombra: .12, variar: .04 }, bola = (x, y, z, c, o = liso) => pintar(new THREE.SphereGeometry(1, 18, 14).scale(x, y, z), c, o), cap = (r, l, c, o = suave) => pintar(new THREE.CapsuleGeometry(r, l, 5, 12), c, o);
const PELOS = {
  corto: k => [mover(bola(.185, .15, .18, k), 0, .25, -.025), mover(bola(.12, .05, .06, k), .03, .325, .1)], calvo: () => [], gorra: k => [mover(bola(.186, .13, .186, '#c8452f'), 0, .27, -.01), mover(cilindro(.13, .13, .018, '#a83a28', liso).scale(1, 1, 1.1), 0, .255, .14), mover(bola(.17, .08, .1, k), 0, .15, -.1)],
  largo: k => [mover(bola(.192, .16, .185, k), 0, .25, -.03), mover(bola(.19, .27, .1, k), 0, .06, -.12), ...[-1, 1].map(l => mover(bola(.055, .2, .08, k), l * .165, .1, -.01))], mono: k => [mover(bola(.188, .15, .182, k), 0, .25, -.03), mover(bola(.09, .09, .09, k), 0, .42, -.06)] };
function retrato(mundo, v, mat) { const g = new THREE.Group(), geos = [], pon = (piezas, padre = g, x = 0, y = 0, z = 0) => { const f = fundir(piezas), m = new THREE.Mesh(f, mat); geos.push(f); m.position.set(x, y, z); m.castShadow = true; padre.add(m); return m; }, a = v.ancho ?? 1;
  const cuerpo = new THREE.Group(); g.add(cuerpo); pon([torno([[0, .66], [.19, .67], [.21, .76], [.19, .95], [.215, 1.1], [.17, 1.2], [.07, 1.24], [0, 1.25]], v.ropa, { ...suave, lados: 24 }).scale(a, 1, .78 * a), mover(cilindro(.06, .055, .1, v.piel, liso), 0, 1.26, 0), mover(bola(.2 * a, .11, .165 * a, v.pantalon, suave), 0, .68, 0)], cuerpo);
  const cabeza = new THREE.Group(); cabeza.position.y = 1.28; cuerpo.add(cabeza);
  pon([mover(bola(.165, .175, .16, v.piel), 0, .17, 0), mover(bola(.022, .02, .024, v.piel), 0, .15, .162), ...[-1, 1].flatMap(l => [mover(bola(.026, .032, .01, '#1c1412'), l * .06, .19, .15), mover(bola(.008, .009, .004, '#ffffff'), l * .06 + .008, .202, .16), mover(cap(.007, .035, v.peinado === 'calvo' ? '#2a1d18' : v.pelo, liso), l * .062, .245, .15, 0, 0, Math.PI / 2 + l * .12), mover(bola(.028, .035, .02, v.piel), l * .165, .17, 0)]), ...PELOS[v.peinado](v.pelo), ...(v.lentes ? [-1, 1].map(l => mover(pintar(new THREE.TorusGeometry(.042, .006, 6, 18), '#23272c', liso), l * .06, .19, .165)) : [])], cabeza);
  const boca = pon([pintar(new THREE.TorusGeometry(.036, .008, 6, 14, Math.PI).rotateZ(Math.PI), '#6d1f22', liso), mover(bola(.026, .01, .006, '#8f2f2c'), 0, -.016, 0)], cabeza, 0, .1, .152);
  const brazo = [-1, 1].map(l => { const h = new THREE.Group(); h.position.set(l * .215 * a, 1.13, 0); h.rotation.z = l * .16; cuerpo.add(h); pon([mover(cap(.052, .14, v.ropa), 0, -.09, 0), mover(cap(.04, .2, v.piel), 0, -.3, .02), mover(bola(.045, .05, .04, v.piel), 0, -.45, .03)], h); return h; });
  const pata = [-1, 1].map(l => pon([mover(cap(.075 * a, .38, v.pantalon), 0, -.27, 0), mover(bola(.07, .05, .12, '#2b2422'), 0, -.6, .04)], g, l * .095 * a, .65, 0));
  g.scale.setScalar((v.alto ?? 1) * 1.04); g.visible = false; mundo.scene.add(g); const q = { fase: 0, alza: 0 };
  return { g, tope: 1.86, quitar() { g.removeFromParent(); for (const x of geos) x.dispose(); }, mueve(c, dt, reloj, i) { q.fase += c.velocidad * dt * 5; const anda = c.velocidad ? 1 : 0, f = Math.sin(q.fase), habla = c.hablando > 0 || c.quieto; q.alza = damp(q.alza, habla ? 1 : 0, 8, dt);
    pata.forEach((m, k) => { m.rotation.x = f * (k ? -.55 : .55) * anda; }); cuerpo.position.y = Math.abs(Math.cos(q.fase)) * .03 * anda + Math.sin(reloj * 2 + i) * .004; cuerpo.rotation.z = f * .03 * anda;
    brazo[1].rotation.x = f * .5 * anda - q.alza * (.75 + Math.sin(reloj * 7 + i) * .35); brazo[0].rotation.x = c.pieza ? -.55 : -f * .5 * anda; boca.scale.set(1, c.hablando > 0 ? 1 + Math.abs(Math.sin(reloj * 17 + i)) * 2.6 : 1, 1);
    cabeza.rotation.set(c.estado === 'mira' && !habla ? .22 : Math.sin(reloj * 6) * .05 * q.alza, c.estado === 'mira' && !habla ? Math.sin(reloj * 1.3 + i) * .35 : 0, Math.sin(reloj * 3 + i) * .05 * q.alza); } }; }

const ALTOS = { nereida: .97, lola: .97, ivan: 1.04, randy: 1.03, tito: 1.02 }; // unos más altos que otros
export function crearGente(mundo) {
  const mat = materialPintado(mundo, { aspereza: .82 }), luz = c => mundo.material(new THREE.MeshStandardMaterial({ color: '#111', emissive: c, emissiveIntensity: .9 })), verde = luz('#4fb286'), rojo = luz('#d8503f'), fondo = luz('#1b2426'), plano = new THREE.PlaneGeometry(1, 1), ropa = crearColgadas(mundo, VECINOS.length + 1); let reloj = 0;
  const quien = [...VECINOS, YARI].map(v => { const q = vecinoModelo(mundo, v.id, ALTOS[v.id] ?? 1, mat) ?? retrato(mundo, v, mat), b = new THREE.Group(), lleno = new THREE.Mesh(plano, verde), base = new THREE.Mesh(plano, fondo); base.scale.set(.56, .1, 1); lleno.position.z = .01; b.position.y = q.tope; b.add(base, lleno); q.g.add(b); return { ...q, b, lleno }; });
  // Quien se cruza entre la cámara y Viky no se dibuja: así nunca la tapan.
  return { cuadro(lista, dt, camara, viky) { reloj += dt; const vx = viky.x - camara.position.x, vz = viky.z - camara.position.z, largo = Math.hypot(vx, vz) || 1;
      quien.forEach((q, i) => { const c = lista.find(c => c.quien === i), ex = c ? c.x - camara.position.x : 0, ez = c ? c.z - camara.position.z : 0, va = (ex * vx + ez * vz) / largo, lado = Math.abs(ex * vz - ez * vx) / largo; q.g.visible = !!c && !(va > -.4 && va < largo - .1 && lado < .5); if (!q.g.visible) { ropa.poner(i, null); return; }
        q.g.position.set(c.x, 0, c.z); q.g.rotation.y = c.rumbo; q.mueve(c, dt, reloj, i);
        q.b.visible = c.estado === 'fila'; if (q.b.visible) { const p = clamp(c.paciencia / c.aguante); q.lleno.scale.set(.52 * p, .06, 1); q.lleno.position.x = -.26 * (1 - p); q.lleno.material = p < .4 || c.tipo === 'queja' ? rojo : verde; q.b.quaternion.copy(q.g.quaternion).invert().multiply(camara.quaternion); }
        const s = Math.sin(c.rumbo), k = Math.cos(c.rumbo); ropa.poner(i, c.pieza, { x: c.x + s * .26 - k * .25, y: .92, z: c.z + k * .26 + s * .25, giro: c.rumbo, tam: .7 }); }); },
    desmontar() { for (const q of quien) q.quitar(); for (const x of [plano, mat, verde, rojo, fondo]) x.dispose(); ropa.desmontar(); } };
}
