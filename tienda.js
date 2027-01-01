// tienda.js: el salón de la tienda, hecho con formas de código. Se crea una vez; no cambia entre partidas.
// Mirando desde la puerta hacia adentro (+z), la derecha es -x.
import * as THREE from 'three';
import { random } from './motor/mate.js';
import { crearObjetos, OBJETOS, PERCHEROS } from './objetos.js';
import { crearColgadas, TELAS } from './ropa.js';
import { MODELOS } from './modelos.js';
import { ponerDetalles } from './tienda-detalles.js';
import { ponerLuzFina } from './luz-fina.js';
import { ponerMesas } from './tienda-puestos.js';
import { ponerCuartos } from './tienda-cuartos.js';
import { EXTRA, ponerSalon } from './tienda-salon.js';
import { ponerAnexo, ponerDulces } from './tienda-anexo.js';
import { caja, cilindro, fundir, materialPintado, mover, pintar, torno, tubo } from './motor/modelar.js';

export const SALON = { x: 6, z: 8, alto: 3.4 }; // mitades del salón y altura del techo, en metros
export const CUARTO = { x0: -3.2, x1: 1.5, z1: 11.2, alto: 2.7, puerta: [-1.9, -.3] }; // la trastienda, detrás de la pared del fondo: ahí van las bolsas y el almacén
export const altura = () => 0; // todo el piso está al mismo nivel

function letrero(mundo, texto, ancho, alto, { fondo = null, tinta = '#fff6e0' } = {}) {
  const l = document.createElement('canvas'); l.width = 1024; l.height = Math.round(1024 * alto / ancho); const c = l.getContext('2d'); if (fondo) { c.fillStyle = fondo; c.fillRect(0, 0, l.width, l.height); }
  c.fillStyle = tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 700 ${l.height * .62}px Georgia, serif`; c.fillText(texto, l.width / 2, l.height * .54, l.width * .92);
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mundo.material(new THREE.MeshStandardMaterial({ map: t, transparent: !fondo, roughness: .7, side: THREE.DoubleSide })));
}

export function crearTienda(mundo, A) {
  const { x: X, z: Z, alto: H } = SALON, Q = CUARTO, azar = random(11), escena = mundo.scene, pintado = materialPintado(mundo, { aspereza: .8 }), muros = [], piezas = [];
  const pon = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { piezas.push(mover(g, x, y, z, rx, ry, rz)); };
  const bloque = (w, h, d, color, x, y, z, ry = 0, o = { sombra: .2, variar: .06 }) => pon(caja(w, h, d, color, o), x, y + h / 2, z, 0, ry); // y = donde apoya
  const muro = (x, z, ax, az, vista = 0) => muros.push({ x, z, ax, az, vista }); // vista: altura desde la que tapa a la cámara
  const liso = { sombra: 0, variar: .03 };
  const moviles = {}, movil = (nombre, x, y, z, hacer) => { const n = piezas.length; hacer(); const m = new THREE.Mesh(fundir(piezas.splice(n)).translate(-x, -y, -z), pintado); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; escena.add(m); moviles[nombre] = m; }; // pieza suelta que reacciona, con su eje en x, y, z
  { // luz del lugar
    escena.environmentIntensity = A.ambiente; const s = mundo.sun.shadow; Object.assign(s.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 170, far: 230 }); // rango corto: la sombra llega hasta la esquina del techo
    s.camera.updateProjectionMatrix(); s.normalBias = .03;
  }

  // ---------- piso de losa: el dibujo sale de la posición, sin imágenes ----------
  const uLosa = { value: 1 }, uDesgaste = { value: 1 }, col = c => ({ value: new THREE.Color(c) });
  const matPiso = mundo.material(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .55 }), { uniforms: { uLosa, uDesgaste, uA: col(A.piso[0]), uB: col(A.piso[1]), uC: col(A.piso[2]) }, pars: `uniform float uLosa,uDesgaste; uniform vec3 uA,uB,uC;
    float pisada(vec2 p){ float a=smoothstep(1.1,.1,abs(p.x-2.7))*smoothstep(-4.,-6.5,p.y), b=smoothstep(.95,.1,abs(p.x+1.7+.25*sin(p.y))), c=smoothstep(.8,.1,abs(p.y+4.2+.2*sin(p.x*1.3))), d=smoothstep(.75,.1,abs(p.x-2.7))*step(-4.2,p.y); return clamp(max(max(a,b),max(c,d))*(.55+.7*fbm(p*1.7)),0.,1.); }`,
    color: `{ vec2 g=vWP.xz/.5, c=fract(g)-.5; float f=fwidth(g.x)+fwidth(g.y), r=length(abs(c)-.5), q=abs(c.x)+abs(c.y);
      vec3 t=mix(uB,uA,smoothstep(.30-f,.30+f,r)); t=mix(uC,t,smoothstep(.17-f,.17+f,r)); t=mix(uC,t,smoothstep(.15-f,.15+f,q));
      t*=1.-.35*smoothstep(.485-f,.485+f,max(abs(c.x),abs(c.y))); float uso=fbm(vWP.xz*.9)*.7+fbm(vWP.xz*6.)*.3; t=mix(t,vec3(dot(t,vec3(.33)))*1.1,smoothstep(.35,.7,uso)*.4)*(.8+.35*uso);
      t=mix(t,uA*.86,.22);
      { vec2 id=floor(g); float s=h21(id+31.), orilla=max(abs(c.x),abs(c.y)), pi=pisada(vWP.xz); vec3 v=t*(.88+.22*s); // cada losa salió de otra tanda
        v=mix(v*vec3(.84,.79,.71),v*.42+uA*vec3(.66,.63,.56),.1+.75*pi); // donde nadie pisa queda mugre y color; donde se camina, la losa se puso pálida
        float roto=smoothstep(.462,.497,orilla+.11*(fbm(vWP.xz*11.)-.5)*(.6+pi)); v=mix(v,uA*.62,roto*.5); // orillas comidas
        if(s>.965){ float k=abs(c.x*(s*4.-2.8)+c.y+.12*(vnoise(vWP.xz*7.)-.5)*2.); v*=1.-.32*(1.-smoothstep(.006,.006+f*1.4,k)); } t=mix(t,v,uDesgaste); }
      diffuseColor.rgb=mix(uA*.8,t,uLosa); }`, rough: 'roughnessFactor+=.3*uLosa*(fbm(vWP.xz*3.)-.4)-.16*uDesgaste*uLosa*pisada(vWP.xz);' });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(-Math.PI / 2), matPiso); piso.receiveShadow = true; escena.add(piso); const piso2 = new THREE.Mesh(new THREE.PlaneGeometry(Q.x1 - Q.x0, Q.z1 - Z).rotateX(-Math.PI / 2).translate((Q.x0 + Q.x1) / 2, 0, (Z + Q.z1) / 2), matPiso); piso2.receiveShadow = true; escena.add(piso2);
  mundo.capas.agregar('losa', { nombre: 'Losa gastada', donde: 'todo el piso', debeVerse: 'dibujo de losa criolla, más pálido donde se camina', alCambiar: si => { uLosa.value = si ? 1 : 0; } });
  mundo.capas.agregar('desgaste', { nombre: 'Desgaste de la losa', donde: 'pasillos y entrada', debeVerse: 'caminos más pálidos y brillosos, orillas comidas y alguna losa partida', costo: 'bajo', alCambiar: si => { uDesgaste.value = si ? 1 : 0; } });

  // ---------- paredes, techo, vitrina y puerta ----------
  const pared = (w, d, x, z) => { bloque(w, 1.1, d, A.zocalo, x, 0, z, 0, liso); bloque(w, H - 1.1, d, A.pared, x, 1.1, z, 0, liso); bloque(w + .04, .07, d + .04, A.madera, x, 1.08, z, 0, liso); };
  pared(.8, Z * 2 + 1.6, -X - .4, 0); // gruesas hacia afuera: así no se cuela el sol por las esquinas
  const cristales = [mover(caja(6.6, 2.25, .02, '#ffffff'), -1.95, 1.62, -Z - .1), mover(caja(1.6, 1.95, .02, '#ffffff'), 3, 1.12, -Z - .1)]; ponerAnexo({ A, H, X, Z, bloque, muro, pared, escena, matPiso, cristales });
  muro(-X - .1, 0, .1, Z + .2); muro(0, -Z - .1, X, .1);
  { // pared del fondo con su hueco, y la trastienda detrás
    const [a, b] = Q.puerta, tramo = (x0, x1, d) => pared(x1 - x0, d, (x0 + x1) / 2, Z + d / 2), solido = (x0, x1, z0, z1) => muro((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, H), m = (Q.x0 + Q.x1) / 2, w = Q.x1 - Q.x0, l = Q.z1 - Z;
    tramo(-X - .8, Q.x0, .8); tramo(Q.x0, a, .16); tramo(b, Q.x1, .16); tramo(Q.x1, X + .8, .8); bloque(b - a, H - 2.1, .16, A.pared, (a + b) / 2, 2.1, Z + .08, 0, liso);
    for (const x of [a, b]) bloque(.1, 2.1, .22, A.madera, x, 0, Z + .08, 0, liso); bloque(b - a + .2, .1, .22, A.madera, (a + b) / 2, 2.05, Z + .08, 0, liso);
    for (const x of [Q.x0 - .2, Q.x1 + .2]) { bloque(.4, 1.1, l + .4, A.zocalo, x, 0, Z + l / 2 + .2, 0, liso); bloque(.4, H - 1.1, l + .4, A.pared, x, 1.1, Z + l / 2 + .2, 0, liso); } bloque(w, 1.1, .4, A.zocalo, m, 0, Q.z1 + .2, 0, liso); bloque(w, H - 1.1, .4, A.pared, m, 1.1, Q.z1 + .2, 0, liso); bloque(w + .8, .7, l + .4, A.techo, m, Q.alto, Z + .16 + l / 2 + .2, 0, liso);
    solido(-X - .2, a, Z, Z + .16); solido(b, X + .2, Z, Z + .16); solido(-X - .2, Q.x0, Z, Q.z1 + .2); solido(Q.x1, X + .2, Z, Q.z1 + .2); solido(Q.x0, Q.x1, Q.z1, Q.z1 + .2);
    const r = letrero(mundo, 'Trastienda', .78, .22, { fondo: A.zocalo }); r.position.set(.22, 1.86, Z - .02); r.rotation.y = Math.PI; escena.add(r);
    for (const [x, y, z, s, k] of [[1.15, 0, 9.1, .5, '#b98550'], [1.18, .5, 9.12, .38, '#c98d4e'], [1.2, 0, 9.65, .42, '#a9774a']]) { bloque(s, s, s, k, x, y, z, y ? .3 : .08); bloque(s + .01, .012, .07, '#e8d9b4', x, y + s, z, y ? .3 : .08, liso); } muro(1.17, 9.35, .28, .5); // cajas viejas
  }
  bloque(X * 2 + 1.6, .6, Z * 2 + 1.6, A.techo, 0, H - .02, 0, 0, liso);
  const f = -Z - .1; bloque(X * 2, H - 2.75, .2, A.pared, 0, 2.75, f, 0, liso); bloque(.7, 2.75, .2, A.zocalo, -5.65, 0, f, 0, liso); bloque(6.7, .5, .2, A.zocalo, -1.95, 0, f, 0, liso); bloque(.7, 2.75, .2, A.zocalo, 1.75, 0, f, 0, liso); bloque(2.1, 2.75, .2, A.zocalo, 4.95, 0, f, 0, liso);
  for (const x of [-5.25, -3.05, -.85, 1.35]) bloque(.07, 2.25, .1, A.madera, x, .5, f, 0, liso); // marcos de la vitrina
  for (const x of [2.15, 3.85]) bloque(.1, 2.75, .14, A.madera, x, 0, f, 0, liso); bloque(1.7, .16, .1, A.madera, 3, 0, f, 0, liso); bloque(1.7, .1, .1, A.madera, 3, 2.1, f, 0, liso); bloque(.05, .3, .08, '#d8b45a', 2.35, 1, f + .1, 0, liso);
  movil('aviso', 3.35, 1.75, f + .07, () => { bloque(.32, .42, .01, '#fbf8ef', 3.35, 1.35, f + .07, 0, liso); bloque(.32, .07, .012, '#d2342a', 3.35, 1.7, f + .072, 0, liso); }); // aviso de la luz
  const carteles = ['Abierto', 'Cerrado'].map((p, i) => { const l = letrero(mundo, p, .62, .24, { fondo: i ? '#8f2f26' : A.zocalo }); l.position.set(2.75, 1.6, f + .08); escena.add(l); return l; });
  bloque(.1, .16, .03, '#f2f4f2', 1.75, 1.2, f + .115, 0, liso); bloque(.03, .06, .03, '#c4cbca', 1.75, 1.25, f + .135, 0, liso); // interruptor
  const cristal = new THREE.Mesh(fundir(cristales), mundo.material(new THREE.MeshStandardMaterial({ color: '#cfe6e6', transparent: true, opacity: .1, roughness: .05, depthWrite: false }))); escena.add(cristal);
  const nombre = letrero(mundo, 'Cachivache', 2.02, .5, { tinta: '#fff3d0' }); nombre.position.set(-1.95, 2.25, f - .03); nombre.rotation.y = Math.PI; escena.add(nombre);
  const interior = letrero(mundo, 'Cachivache', 3.2, .7, { fondo: A.zocalo }); interior.position.set(0, 2.62, Z - .06); interior.rotation.y = Math.PI; escena.add(interior); bloque(3.36, .84, .04, A.madera, 0, 2.2, Z - .02, 0, liso);

  // ---------- la calle, para que haya algo detrás del cristal ----------
  const uFuera = { value: A.fuera }, deFuera = mundo.material(new THREE.MeshStandardMaterial({ roughness: 1 }), { shaded: true, uniforms: { uFuera }, pars: 'uniform float uFuera;', light: 'outgoingLight=diffuseColor.rgb*uFuera;' }), calle = [];
  const c = (w, h, d, color, x, y, z) => calle.push(mover(caja(w, h, d, color, { sombra: .1, variar: .05 }), x, y + h / 2, z));
  c(60, .1, 2.4, '#a9a295', 0, -.16, -9.5); c(60, .1, 7, '#57565a', 0, -.24, -14.2); c(60, .1, 2, '#a9a295', 0, -.16, -18.6);
  ['#b98a5e', '#4f9aa0', '#d9775c', '#e9dcc0', '#7fae72', '#c7657a'].forEach((k, i) => { const x = -15 + i * 6, h = 5.6 + (i % 3) * .7; c(5.9, h, 1, k, x, -.1, -20); c(6, .25, 1.4, '#efe6d2', x, h - .2, -19.8); for (const q of [-1.6, 1.6]) { c(1.1, 2.3, .1, '#3b4a4c', x + q, .1, -19.46); c(1.1, 1.7, .1, '#3b4a4c', x + q, 3.1, -19.46); } c(4.8, .1, .9, '#efe6d2', x, 2.95, -19.1); c(4.8, .6, .05, '#34383a', x, 3.05, -18.7); });
  escena.add(new THREE.Mesh(fundir(calle), deFuera));

  // ---------- 1. mostrador: caja registradora, corcho de vales y abanico ----------
  bloque(.8, .95, 3.2, A.zocalo, -3.4, 0, -.6); bloque(.98, .07, 3.4, A.madera, -3.4, .95, -.6); for (const z of [-1.7, -.6, .5]) bloque(.02, .6, .9, A.pared, -2.99, .18, z, 0, liso); muro(-3.4, -.6, .49, 1.7); muro(-3.5, -1.1, .25, .26, 1.62);
  bloque(.46, .2, .5, '#4a4f55', -3.45, 1.02, -1.1); bloque(.3, .22, .44, '#5d646b', -3.55, 1.2, -1.1); bloque(.04, .16, .3, '#9fe0b4', -3.42, 1.44, -1.1, 0, liso); movil('gaveta', -3.46, 1.05, -1.1, () => bloque(.44, .1, .42, '#9aa4a9', -3.46, 1.05, -1.1, 0, liso)); movil('paquete', -3.4, 1.02, .5, () => bloque(.36, .3, .28, '#c98d4e', -3.4, 1.02, .5, .3)); // caja registradora y cajita
  bloque(.05, 1.1, 1.9, A.madera, -5.97, 1.35, -.6, 0, liso); bloque(.05, .98, 1.78, '#b98a58', -5.95, 1.41, -.6, 0, liso); movil('vales', -5.91, 1.9, -.6, () => { for (let i = 0; i < 5; i++) bloque(.02, .15, .24, ['#fbf4d8', '#f6d98a', '#f4c1b5'][i % 3], -5.91, 1.55 + (i % 2) * .38 + azar() * .1, -1.2 + i * .29, 0, liso); });
  pon(cilindro(.24, .24, .05, '#f4efe2', liso), -5.93, 2.85, 1, 0, 0, Math.PI / 2); pon(cilindro(.27, .27, .04, '#2a2d30', liso), -5.95, 2.85, 1, 0, 0, Math.PI / 2); // reloj
  const manecillas = [.16, .11].map((l, i) => { const m = new THREE.Mesh(caja(.015, l, .02, '#22262a', liso).translate(0, l / 2, 0), pintado); m.position.set(-5.89, 2.85, 1); m.rotation.x = i ? 1.5708 : 0; escena.add(m); return m; }); moviles.minutero = manecillas[0];
  pon(cilindro(.26, .22, .06, '#39424a'), -2.5, .03, -2.95); pon(cilindro(.025, .025, 1.25, '#8d959b', liso), -2.5, .65, -2.95); pon(cilindro(.1, .1, .2, '#39424a', liso), -2.5, 1.35, -3.05, Math.PI / 2); for (const r of [.34, .24, .13]) pon(pintar(new THREE.TorusGeometry(r, .008, 6, 28), '#b9c0c4', liso), -2.5, 1.35, -2.81); muro(-2.5, -2.95, .2, .2, 1.7);
  const aspas = new THREE.Mesh(fundir([0, 1, 2].map(i => mover(pintar(new THREE.SphereGeometry(.13, 10, 8).scale(.75, 1.15, .12), '#5fa7a3', liso).translate(0, .16, 0), 0, 0, 0, 0, 0, i * 2.094))), pintado); aspas.position.set(-2.5, 1.35, -2.87); escena.add(aspas);

  // ---------- 2. bolsas de donación y la caja cerrada de la puerta ----------
  const bolsa = (x, z, t, color, y = 0) => { pon(torno([[0, 0], [.3 * t, .02], [.4 * t, .2 * t], [.36 * t, .42 * t], [.16 * t, .6 * t], [.05 * t, .66 * t], [.13 * t, .8 * t], [0, .76 * t]], color, { lados: 11, variar: .2, sombra: .35 }), x, y, z, azar() * .16 - .08, azar() * 6, azar() * .16 - .08); };
  const saco = new THREE.Group(); saco.position.set(-2.25, 0, 10.2); escena.add(saco); bloque(1.75, .05, 1.5, A.madera, -2.25, 0, 10.2, 0, liso); // tarima: se queda aunque se acaben las bolsas
  [[-2.9, 2.7, 1.15, '#23272c'], [-2.15, 3.2, 1, '#e7e5dd'], [-3.05, 3.5, 1, '#33507c'], [-2, 2.55, .85, '#23272c'], [-2.6, 3.05, 1, '#e7e5dd', .5], [-1.8, 2.9, .8, '#33507c']].forEach((b, i) => { movil(`saco${i}`, -2.5, 0, 3, () => bolsa(...b)); const m = moviles[`saco${i}`]; m.position.set(0, .05, 0); saco.add(m); delete moviles[`saco${i}`]; }); moviles.bolsas = saco;
  muro(-2.25, 10.2, .8, .7);
  movil('caja', 4.6, 0, -7.15, () => { bloque(.7, .5, .55, '#b98550', 4.6, 0, -7.15, .25); bloque(.72, .015, .1, '#e8d9b4', 4.6, .5, -7.15, .25, liso); }); muro(4.6, -7.15, .42, .38);

  // ---------- 3. lavadora y secadora ----------
  for (const [x, k, n] of [[2.85, '#eef0ee', 'lavadora'], [3.95, '#dfe3e1', 'secadora']]) movil(n, x, 0, 7.35, () => { bloque(.95, 1.05, .85, k, x, 0, 7.35); bloque(.95, .16, .1, '#8f9aa0', x, 1.05, 7.72, 0, liso); pon(cilindro(.3, .3, .05, '#9aa4a9', { ...liso, lados: 28 }), x, .52, 6.91, Math.PI / 2); pon(cilindro(.22, .22, .06, '#24323c', { ...liso, lados: 28 }), x, .52, 6.9, Math.PI / 2); bloque(.5, .06, .02, '#4a5a66', x - .12, .92, 6.92, 0, liso); }); muro(3.4, 7.35, 1.05, .45);
  bloque(1.5, .05, .3, A.madera, 3.4, 1.7, 7.83, 0, liso); movil('jabones', 3.4, 1.75, 7.8, () => { for (const [x, k] of [[2.95, '#e2543d'], [3.2, '#2f7fb0'], [3.6, '#7fae72'], [3.85, '#e8e6df']]) pon(cilindro(.08, .07, .28, k, liso), x, 1.89, 7.8); });

  // ---------- almacén: tablillas al fondo de la trastienda, con la ropa doblada ----------
  for (const x of [-1.05, .15, 1.35]) for (const z of [10.67, 11.1]) bloque(.05, 1.78, .05, '#6f787d', x, 0, z, 0, liso); for (const y of [.3, .74, 1.16, 1.58]) bloque(2.46, .035, .5, A.madera, .15, y, 10.88, 0, liso); muro(.15, 10.88, 1.25, .3, 1.8);
  const doblada = new THREE.InstancedMesh(caja(.3, .07, .34, '#ffffff', { sombra: .2, variar: .06 }), pintado, 24), md = new THREE.Matrix4(), kd = new THREE.Color(); doblada.castShadow = true; for (let i = 0; i < 24; i++) { doblada.setMatrixAt(i, md.makeTranslation(-.77 + (i % 6) * .365, [.815, 1.235][Math.floor(i / 6) % 2] + (i >= 12 ? .075 : 0), 10.86)); doblada.setColorAt(i, kd.set('#fff')); } doblada.computeBoundingSphere(); doblada.count = 0; escena.add(doblada);
  const almacen = a => { doblada.count = Math.min(24, a.ropa.length); a.ropa.slice(0, 24).forEach((p, i) => doblada.setColorAt(i, kd.set(TELAS[p.tela]))); doblada.instanceColor.needsUpdate = true; };
  const rotuloA = letrero(mundo, 'Almacén', .95, .24, { fondo: A.zocalo }); rotuloA.position.set(.15, 1.86, 10.62); rotuloA.rotation.y = Math.PI; escena.add(rotuloA); moviles.almacen = rotuloA;

  // ---------- 4. percheros ----------
  const puestos = [], tramos = [], barra = (x, z, largo, y, n) => { tramos.push([puestos.length, puestos.length + n]); for (let i = 0; i < n; i++) puestos.push({ x, y: y - .06, z: z - largo / 2 + (i + .5) * largo / n }); };
  const estante = MODELOS.perchero; if (estante) { const m = new THREE.InstancedMesh(estante, pintado, PERCHEROS.length), M = new THREE.Matrix4(); PERCHEROS.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(p.x, 0, p.z))); m.castShadow = m.receiveShadow = true; escena.add(m); }
  for (const p of PERCHEROS) { if (!estante) for (const l of [-1, 1]) { pon(cilindro(.02, .02, 1.5, '#aab2b6', liso), p.x, .75, p.z + l * 1.15); bloque(.62, .04, .05, '#6f787d', p.x, 0, p.z + l * 1.15, 0, liso); } if (!estante) pon(cilindro(.018, .018, 2.4, '#c3cacd', liso), p.x, 1.5, p.z, Math.PI / 2); barra(p.x, p.z, 2.15, 1.5, 12); muro(p.x, p.z, .3, 1.2, 1.5); }
  pon(cilindro(.018, .018, 5, '#c3cacd', liso), 5.6, 1.85, 0, Math.PI / 2); for (const z of [-2.4, 0, 2.4]) bloque(.4, .03, .03, '#8d959b', 5.8, 1.85, z, 0, liso); barra(5.6, 0, 4.8, 1.85, 24); muro(5.65, 0, .3, 2.5, 1.85);
  for (const p of EXTRA) barra(p.x, p.z, 2.15, 1.5, 12);
  movil('mesaRopa', .2, 0, 4.6, () => { bloque(1.5, .05, .8, A.madera, .2, .7, 4.6); for (const [x, z] of [[-.45, 4.3], [.85, 4.3], [-.45, 4.9], [.85, 4.9]]) bloque(.06, .7, .06, A.madera, x, 0, z, 0, liso); }); movil('dobladas', .2, .75, 4.6, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3 + i % 2 + (A.desorden ? 3 : 0); j++) bloque(.3, .055, .36, TELAS[Math.floor(azar() * 12)], -.35 + i * .36, .75 + j * .057, 4.6 + (azar() - .5) * .05, (azar() - .5) * .3, liso); }); muros.push({ x: .2, z: 4.6, ax: .75, az: .4, vista: 0, sin: 'perchero' });
  const tela = crearColgadas(mundo, puestos.length), enBarra = puestos.map(() => null), visten = crearColgadas(mundo, 2), mece = new Map(); 
  const colgar = (i, m = 0) => tela.poner(i, enBarra[i], { ...puestos[i], giro: enBarra[i]?.giro ?? 0, mece: m });
  const surtir = (perchas, vitrina) => { tramos.forEach(([a, z], b) => { for (let i = a; i < z; i++) { enBarra[i] = perchas[b]?.[i - a] ?? null; colgar(i); } }); vitrina.forEach((p, i) => visten.poner(i, p, { x: [-4.2, -.4][i], y: 1.68, z: -7.28, tam: 1.12 })); };
  const mecer = { mover(b, f) { const [a, z] = tramos[b]; mece.set(b, f); for (let i = a; i < z; i++) colgar(i, Math.sin(f * 16 - (i - a) * .35) * .32 * (1 - f)); }, huella: b => [mece.get(b) ?? 0] };

  // ---------- 5. rincón de fotos: maniquí de cuerpo entero frente a un papel sin fin ----------
  bloque(2, .1, 1.5, '#f4f1e8', -3.4, 0, 7.15, 0, liso); bloque(2, 2.35, .04, '#f4f1e8', -3.4, .1, 7.86, 0, liso); pon(cilindro(.05, .05, 2.2, '#8d959b', liso), -3.4, 2.47, 7.84, 0, 0, Math.PI / 2);
  movil('maniqui', -3.4, 0, 7.05, () => { const mx = -3.4, mz = 7.05, y0 = .14, piel = '#cfc4b0', capsula = (r, l, k) => pintar(new THREE.CapsuleGeometry(r, l, 5, 14), k, liso);
    pon(cilindro(.26, .26, .03, '#8d959b', liso), mx, y0, mz);
    for (const l of [-1, 1]) { pon(capsula(.075, .68, piel), mx + l * .1, y0 + .46, mz, 0, 0, l * .03); pon(capsula(.045, .5, piel), mx + l * .33, y0 + 1.02, mz, 0, 0, l * .16); pon(capsula(.075, .13, '#d8433a'), mx + l * .27, y0 + 1.27, mz, 0, 0, l * .32); } // piernas, brazos y mangas
    pon(torno([[0, .78], [.17, .8], [.18, .92], [.15, 1.02], [0, 1.04]], piel, liso).scale(.95, 1, .62), mx, y0, mz); // cadera
    pon(torno([[0, .84], [.215, .84], [.19, 1.05], [.22, 1.28], [.2, 1.38], [.09, 1.44], [0, 1.44]], '#d8433a', { sombra: .12, variar: .06 }).scale(1.05, 1, .72), mx, y0, mz); // la pieza que se está vendiendo
    pon(cilindro(.055, .05, .14, piel, liso), mx, y0 + 1.49, mz); pon(pintar(new THREE.SphereGeometry(.115, 20, 16).scale(.88, 1.2, .95), piel, liso), mx, y0 + 1.66, mz); });
  muro(-3.4, 7.15, 1, .75); muro(-3.4, 7.05, .3, .2, 1.95); bloque(1, .04, .62, A.madera, -5.4, .7, 6.95); for (const [x, z] of [[-5.85, 6.7], [-4.95, 6.7], [-5.85, 7.2], [-4.95, 7.2]]) bloque(.05, .7, .05, A.madera, x, 0, z, 0, liso); muro(-5.4, 6.95, .5, .31);
  movil('compu', -5.4, .74, 6.95, () => { bloque(.5, .02, .3, '#39424a', -5.4, .74, 6.85, 0, liso); bloque(.44, .006, .16, '#c4cbca', -5.4, .76, 6.88, 0, liso); pon(caja(.52, .34, .02, '#39424a', liso), -5.4, .93, 7.05, .16); bloque(.16, .1, .12, '#e8dcc3', -5.02, .74, 7.05, .3, liso); });
  const pantalla = letrero(mundo, 'Cachivache', .47, .29, { fondo: '#2f7f7a' }); pantalla.position.set(0, .193, .083); pantalla.rotation.set(.16, Math.PI, 0, 'XYZ'); pantalla.material.emissive.set('#ffffff'); pantalla.material.emissiveMap = pantalla.material.map; pantalla.material.emissiveIntensity = .7; moviles.compu.add(pantalla); // la computadora de la página
  for (const a of [0, 2.1, 4.2]) pon(tubo([[Math.sin(a) * .32, 0, Math.cos(a) * .32], [0, 1.15, 0]], .012, .012, '#2b2f33', { lados: 6, tramos: 2 }), -2.05, 0, 6.05); bloque(.1, .19, .02, '#15181b', -2.05, 1.32, 6.05, .75, liso); muro(-2.05, 6.05, .15, .15, 1.75);

  const cuartos = ponerCuartos({ mundo, A, H, pon, bloque, muro, movil, letrero: (...a) => letrero(mundo, ...a), escena, liso });

  const puestosRentados = ponerMesas({ A, bloque, muro, movil, moviles, letrero: (...a) => letrero(mundo, ...a), pintado }), dulces = ponerDulces({ A, H, bloque, muro, movil, pon, letrero: (...a) => letrero(mundo, ...a), pintado, escena });

  // ---------- maniquíes en la vitrina ----------
  for (const [x, color, giro, n] of [[-4.2, '#c96a4a', .2, 'vitrina1'], [-.4, '#2f6f8f', -.25, 'vitrina2']]) { bloque(1.5, .25, .8, A.madera, x, 0, -7.4); movil(n, x, .25, -7.4, () => { pon(cilindro(.03, .03, .8, '#8d959b', liso), x, .65, -7.4); pon(torno([[0, 0], [.17, .02], [.15, .2], [.21, .5], [.1, .62], [.06, .66], [.06, .74], [0, .76]], color, { sombra: .1 }).scale(1.05, 1, .72), x, 1, -7.4, 0, giro); }); muro(x, -7.4, .75, .45, 1.5); }

  const brilla = mundo.material(new THREE.MeshStandardMaterial({ color: '#33363a', emissive: A.tubo.color, emissiveIntensity: A.tubo.brillo })), salon = ponerSalon({ mundo, A, H, X, Z, bloque, pared, movil, moviles, muros, letrero: (...a) => letrero(mundo, ...a), pintado, matPiso, brilla, escena });
  const detalles = ponerDetalles({ mundo, letrero, A, H, X, Z, pon, bloque, muro, muros, escena, deFuera, cajaPuerta: moviles.caja });
  const malla = new THREE.Mesh(fundir(piezas), pintado); malla.castShadow = malla.receiveShadow = true; escena.add(malla);

  // ---------- luz de adentro ----------
  const focos = [], lamparas = [];
  for (const [x, z] of [[-3, -3.6], [2.6, -3.6], [-3, 3], [2.6, 3]]) { const y = A.bombillas ? 2.45 : H - .1; lamparas.push(A.bombillas ? new THREE.SphereGeometry(.11, 16, 12).translate(x, y, z) : new THREE.BoxGeometry(.28, .06, 2).translate(x, y, z)); const l = new THREE.PointLight(A.tubo.color, A.tubo.luz, 11, 1.6); l.position.set(x, y - .35, z); escena.add(l); focos.push(l); }
  if (A.bombillas) for (const l of focos) { const cable = new THREE.Mesh(cilindro(.008, .008, H - 2.5, '#15181b', liso), pintado); cable.position.set(l.position.x, (H + 2.5) / 2, l.position.z); const pantalla = new THREE.Mesh(torno([[.05, .2], [.26, .02], [.25, 0], [.04, .18]], A.zocalo, liso), pintado); pantalla.position.set(l.position.x, 2.42, l.position.z); escena.add(cable, pantalla); }
  const viejo = mundo.material(new THREE.MeshStandardMaterial({ color: '#33363a', emissive: A.tubo.color, emissiveIntensity: A.tubo.brillo })); lamparas.forEach((g, i) => escena.add(new THREE.Mesh(g, i === lamparas.length - 1 ? viejo : brilla)));
  const fina = ponerLuzFina({ mundo, escena, focos, brilla, viejo, H });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(.2, .022, 10, 36), mundo.material(new THREE.MeshStandardMaterial({ color: '#333', emissive: '#fff4e2', emissiveIntensity: 3 }))); aro.position.set(-2.05, 1.42, 6.05); aro.rotation.y = .75; escena.add(aro);

  const cartel = interior.material; cartel.emissive.set('#ffffff'); cartel.emissiveMap = cartel.map; cartel.needsUpdate = true;
  const bombillo = new THREE.PointLight(A.tubo.color, A.tubo.luz * .42, 5.5, 1.5); bombillo.position.set(-.6, 2.35, 9.9); const vidrio = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10).translate(-.6, 2.5, 9.9), brilla); escena.add(bombillo, vidrio); // el bombillo de la trastienda
  const objetos = crearObjetos({ mundo, moviles, tela: mecer, focos: [...focos, bombillo, ...salon.focos], brilla, aro: aro.material, letrero: cartel, carteles, ...cuartos, aspas });
  const todos = [...muros];
  const lugar = { muros, estaciones: OBJETOS, /** Pone la tienda como va con lo que se ha comprado: qué se ve, con qué se choca y qué se puede usar. */ mejorar(mejoras) { const va = o => (!o.solo || mejoras.includes(o.solo)) && (!o.sin || !mejoras.includes(o.sin)); muros.splice(0, Infinity, ...todos.filter(va)); lugar.estaciones = OBJETOS.filter(va); lugar.amplio = mejoras.includes('salon'); salon.mostrar(mejoras); }, tocar: objetos.tocar, titila: objetos.titila, mostrar: objetos.mostrar, cuadro(dt, sinLuz = false) { objetos.cuadro(dt); fina.cuadro(dt, sinLuz); detalles.cuadro(dt); }, detalles, huella: objetos.huella, surtir, almacen(a) { almacen(a); salon.doblar(a.ropa); }, mesas: puestosRentados, dulces, bolsas(piezas) { saco.children.forEach((m, i) => { m.visible = i < Math.ceil(piezas / 2); }); } };
  return lugar;
}
