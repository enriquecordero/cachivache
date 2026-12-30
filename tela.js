// tela.js: de qué está hecha la ropa. Pliegues que caen, orillas de hilo más claras y un estampado por pieza. Todo sale de la posición, sin imágenes.
import * as THREE from 'three';

const llaves = new WeakMap();
const llave = mundo => { let u = llaves.get(mundo); if (!u) { llaves.set(mundo, u = { value: 1 }); mundo.capas.agregar('tela', { nombre: 'Tela', donde: 'ropa colgada, en las manos y en los maniquíes', debeVerse: 'pliegues, orillas de hilo apenas más claras y estampados: ninguna fila repetida', costo: 'medio', alCambiar: si => { u.value = si ? 1 : 0; } }); } return u; };
/** Estampado por pieza: 0 liso, 1 rayas, 2 cuadros, 3 puntos, 4 mezclilla. Siempre el mismo para la misma pieza. */
const POSIBLES = { Camiseta: [0, 1, 0, 1, 3], Polo: [0, 1, 1, 0], Camisa: [2, 0, 2, 1], Blusa: [3, 0, 3, 1], Abrigo: [0, 2, 0], Chaqueta: [4, 0, 4] };
export const hilo = p => { const l = POSIBLES[p.tipo] ?? [0], n = p.id ?? 0; return [(n * .618034) % 1, l[(n * 7 + (p.tela ?? 0)) % l.length]]; };
export const materialTela = mundo => mundo.material(new THREE.MeshStandardMaterial({ roughness: .95 }), { shaded: true, uniforms: { uTela: llave(mundo) }, pars: 'uniform float uTela;',
  attributes: 'attribute vec2 hilo; attribute float mancha;', vars: 'varying vec2 vHilo; varying float vMancha; varying vec3 vEjeX;', vertex: '{ vec4 e_=vec4(1.,0.,0.,0.);\n#ifdef USE_INSTANCING\ne_=instanceMatrix*e_;\n#endif\nvEjeX=normalize((modelViewMatrix*e_).xyz); vHilo=hilo; vMancha=mancha; }',
  color: `{ vec2 p=vOwn.xy; float s=vHilo.x, t=vHilo.y, f=fwidth(p.x)+fwidth(p.y); vec3 b=diffuseColor.rgb, claro=mix(b,vec3(.86,.82,.74),.62), oscuro=b*.42, otro=dot(b,vec3(.33))>.3?oscuro:claro; vec3 c=b;
    if(t>.5&&t<1.5){ float w=.052+.05*s, k=abs(fract(p.y/w)-.5); c=mix(b,otro,smoothstep(.30-f/w,.30+f/w,k)*.85); }
    else if(t>1.5&&t<2.5){ float w=.075+.05*s; vec2 k=abs(fract(p/w)-.5); float g=f/w; c=mix(b,otro,(smoothstep(.28-g,.28+g,k.x)+smoothstep(.28-g,.28+g,k.y))*.38); }
    else if(t>2.5&&t<3.5){ float w=.05+.03*s; vec2 k=p/w; k.x+=.5*mod(floor(k.y),2.); k=fract(k)-.5; float g=f/w; c=mix(b,otro,(1.-smoothstep(.2-g,.2+g,length(k)))*.9); }
    else if(t>3.5){ float g=clamp(f*160.,0.,1.); c=b*(1.+(1.-g)*.22*sin((p.x+p.y)*420.))*(.86+.3*vnoise(p*9.+s*30.)); }
    float d=smoothstep(.04,.6,-p.y), pl=sin(p.x*(30.+8.*s)+vnoise(vec2(p.y*4.,s*40.))*3.+s*6.); c*=1.-.17*d*(.5-.5*pl); // el fondo del pliegue sale más oscuro
    c*=.93+.14*vnoise(p*6.+s*50.); diffuseColor.rgb=mix(b,c,uTela);
    if(vMancha>.5){ vec2 q=p+.05*(vec2(vnoise(p*22.+s*50.),vnoise(p*22.+s*50.+9.))-.5); float r=min(min(length((q-vec2(-.05+.1*s,-.24))/vec2(1.15,1.))-.095,length(q-vec2(.09-.05*s,-.45))-.075),min(length(q-vec2(-.1,-.52+.06*s))-.05,min(length(q-vec2(.1,-.13))-.032,min(length(vec2(q.x-.25,q.y+.17))-.05,length(vec2(q.x+.3,q.y+.4))-.06)))), g=max(f,.006), den=1.-smoothstep(-g,g,r), orilla=den*smoothstep(-.03,-.004,r);
      float lum=dot(diffuseColor.rgb,vec3(.33)); vec3 sucio=lum>.09?vec3(.13,.07,.025):vec3(.42,.33,.17); diffuseColor.rgb=mix(diffuseColor.rgb,sucio,den*.8); diffuseColor.rgb=mix(diffuseColor.rgb,sucio*.45,orilla*.75); } }`,
  normal: '{ vec2 p=vOwn.xy; float s=vHilo.x, d=smoothstep(.04,.6,-p.y), w=30.+8.*s; normal=normalize(normal-vEjeX*(cos(p.x*w+vnoise(vec2(p.y*4.,s*40.))*3.+s*6.)*.42*d*uTela*step(.5,abs(vOwnN.z)))); }',
  light: '{ float o=1.-abs(dot(normalize(normal),normalize(vViewPosition))); outgoingLight+=(diffuseColor.rgb*.5+.04)*o*o*o*.55*uTela; }' });
