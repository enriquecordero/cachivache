// aspectos.js: cómo se ve la tienda: hora, luz, colores y desorden. La persona eligió la mañana de vitrina con el desorden del mediodía.
export const ASPECTOS = [
  { id: 'vitrina', nombre: 'Mañana de vitrina', frase: 'Sol bajo por el cristal y ropa por todas partes. Se siente a mucho por hacer y poco tiempo.',
    paleta: { sun: [.34, .44, -.83], sunColor: [1, .80, .55], power: 9, zenith: [.16, .34, .62], horizon: [.80, .74, .62], glow: [.8, .5, .25], ground: [.62, .52, .40], haze: .0002, hazeHeight: 200, exposure: .72, shade: [.95, .97, 1.06], stars: 0, clouds: .8 },
    ambiente: .6, fuera: 1.5, tubo: { color: '#fff0d2', luz: 5, brillo: 1.6 }, bombillas: false, desorden: 1,
    pared: '#ead9b8', zocalo: '#2f7d78', techo: '#d9cfba', madera: '#8a5a35', piso: ['#d8c5a0', '#b4553a', '#2f6f6b'], ropa: '#d9603b', acento: '#ffc14d' },
];
