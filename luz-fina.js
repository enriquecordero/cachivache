// luz-fina.js: la luz que se siente en el aire. Haces de sol por la vitrina, tubos del techo y calor del apagón.
import * as THREE from 'three';
import { caja, fundir, materialPintado, mover } from './motor/modelar.js';

const CRISTALES = [[-5.21, -3.09, .5, 2.75], [-3.01, -.89, .5, 2.75], [-.81, 1.31, .5, 2.75], [2.2, 3.8, .15, 2.09], [7.04, 9.16, .5, 2.75]], FRENTE = -7.95; // x desde, x hasta, y desde, y hasta de cada vidrio
const uHaces = { value: 1 }, uCalor = { value: 0 }, n = v => v.toFixed(3);
/** ¿Este punto del aire recibe sol? El mismo cálculo que los haces: se lleva al plano del cristal. */
export const enHaz = (x, y, z, sol) => { const d = z - FRENTE, a = x - sol[0] / sol[2] * d, b = y - sol[1] / sol[2] * d; return CRISTALES.some(([x0, x1, y0, y1]) => a > x0 && a < x1 && b > y0 && b < y1); };
/** Se suma a todos los materiales (mundo.js): cuánta luz de cada cristal atraviesa el aire entre tus ojos y la cosa. */
export const AIRE = { uniforms: { uHaces, uCalor }, pars: /* glsl */`
uniform float uHaces,uCalor;
float tramo(float o,float d,float a,float b,inout float x,inout float y){ float s=abs(d)<1e-4?1e-4:d, i=(a-o)/s, j=(b-o)/s; x=max(x,min(i,j)); y=min(y,max(i,j)); return y-x; }
vec3 aireTienda(vec3 c,vec3 p,vec3 eye){ if(eye.z<${n(FRENTE)}||uHaces+uCalor<=0.) return c; vec3 v=p-eye; float L=length(v); vec3 r=v/max(L,1e-3); if(r.z<0.) L=min(L,(${n(FRENTE)}-eye.z)/r.z);
  vec2 k=uSun.xy/uSun.z, q=eye.xy-k*(eye.z-(${n(FRENTE)})), d=r.xy-k*r.z; float suma=0.; // todo se lleva al plano del cristal: ahí cada haz es un rectángulo
  ${CRISTALES.map(([a, b, y0, y1]) => `{ float x=0.,y=L; tramo(q.x,d.x,${n(a)},${n(b)},x,y); float s=tramo(q.y,d.y,${n(y0)},${n(y1)},x,y); if(s>0.){ vec2 m=q+d*(x+y)*.5; suma+=min(s,2.5)*(.35+1.3*smoothstep(.25,.75,vnoise(vec2(m.x*3.2+m.y*1.1,m.y*.5+uTime*.05)))); } }`).join('\n  ')}
  c+=uSunCol*suma*uHaces*(1.+.8*uCalor)*(.013+.015*pow(max(dot(r,uSun),0.),2.));
  return c*mix(vec3(1.),vec3(1.16,.97,.74),uCalor)+vec3(.085,.043,.014)*uCalor*(1.-exp(-L*.16)); }`, usa: 'outgoingLight=aireTienda(outgoingLight,vWP,cameraPosition);' };

export function ponerLuzFina({ mundo, escena, focos, brilla, viejo, H }) {
  // Cajuela y resplandor en el techo: el tubo deja de ser una barra pegada.
  const cajuelas = new THREE.Mesh(fundir(focos.flatMap(l => [mover(caja(.4, .05, 2.16, '#e4dccb', { sombra: 0, variar: .02 }), l.position.x, H - .03, l.position.z), ...[-1, 1].map(s => mover(caja(.3, .075, .07, '#8f9aa0', { sombra: 0, variar: .02 }), l.position.x, H - .1, l.position.z + s * 1.02))])), materialPintado(mundo)); escena.add(cajuelas);
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 64; const g = lienzo.getContext('2d'), d = g.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const x = (i % 64) / 31.5 - 1, y = Math.floor(i / 64) / 31.5 - 1, f = Math.max(0, 1 - Math.hypot(x, Math.max(0, Math.abs(y) - .35) / .65)); d.data.set([255, 255, 255, 255 * f * f], i * 4); } g.putImageData(d, 0, 0);
  const mapa = new THREE.CanvasTexture(lienzo), plano = new THREE.PlaneGeometry(2.6, 4.4).rotateX(Math.PI / 2), halos = focos.map(l => { const m = new THREE.Mesh(plano, mundo.material(new THREE.MeshStandardMaterial({ color: '#000000', emissive: brilla.emissive, emissiveIntensity: 1, map: mapa, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); m.position.set(l.position.x, H - .06, l.position.z); escena.add(m); return m; });
  const ultimo = focos.length - 1, base = focos[ultimo].intensity; let tubos = true, calor = true, reloj = 0, tibio = 0;
  mundo.capas.agregar('sol', { nombre: 'Sol por la vitrina', donde: 'aire entre la vitrina y los percheros', debeVerse: 'haces tibios que bajan de cada cristal hasta la losa', costo: 'medio', alCambiar: si => { uHaces.value = si ? 1 : 0; } });
  mundo.capas.agregar('tubos', { nombre: 'Tubos del techo', donde: 'techo', debeVerse: 'resplandor cálido alrededor de cada tubo; el del fondo pestañea a ratos', costo: 'bajo', alCambiar: si => { tubos = si; cajuelas.visible = si; for (const m of halos) m.visible = si; } });
  mundo.capas.agregar('calor', { nombre: 'Calor del apagón', donde: 'toda la tienda, solo sin luz', debeVerse: 'aire anaranjado y espeso, con los haces más fuertes', costo: 'bajo', alCambiar: si => { calor = si; if (!si) uCalor.value = 0; } });
  return { cuadro(dt, sinLuz) { reloj += dt; tibio += ((sinLuz ? 1 : 0) - tibio) * (1 - Math.exp(-dt * .9)); uCalor.value = calor ? tibio : 0;
    const t = reloj % 9, pestaneo = tubos && !mundo.calma && (t < .09 || (t > .3 && t < .37)) ? .45 : 1, luz = brilla.emissiveIntensity; // dos pestañeos cada nueve segundos: nunca llega a ser un destello
    viejo.emissiveIntensity = luz * pestaneo; const viva = focos[0].intensity / (base || 1); focos[ultimo].intensity = base * viva * pestaneo; halos.forEach((m, i) => { m.material.emissiveIntensity = .95 * viva * (i === ultimo ? pestaneo : 1); }); } };
}
