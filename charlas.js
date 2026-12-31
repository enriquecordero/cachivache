// charlas.js: lo que dice la gente. Frases cortas; cada una avisa algo que pasa en la tienda.
// Piel, pelo y ropa son de la figura de código, que solo sale si no llega el modelo de Blender.
export const VECINOS = [
  { id: 'maribel', nombre: 'Maribel', voz: 330, piel: '#8d5a3c', pelo: '#1f1715', peinado: 'mono', ropa: '#d8573f', pantalon: '#31405c' },
  { id: 'tito', nombre: 'Tito', voz: 150, piel: '#c98f66', pelo: '#2a1d18', peinado: 'gorra', ropa: '#2f6f8f', pantalon: '#4a4a44', ancho: 1.12 },
  { id: 'nereida', nombre: 'Doña Nereida', voz: 270, piel: '#dba680', pelo: '#c9c4bd', peinado: 'corto', ropa: '#7b4b78', pantalon: '#e8dcc3', lentes: true },
  { id: 'randy', nombre: 'Randy', voz: 210, piel: '#a86f4a', pelo: '#17120f', peinado: 'corto', ropa: '#4b7a4f', pantalon: '#2b2f33', alto: .92 },
  { id: 'sonia', nombre: 'Sonia', voz: 300, piel: '#e6b48e', pelo: '#8a4b2a', peinado: 'largo', ropa: '#5fa7a3', pantalon: '#31405c' },
  { id: 'nando', nombre: 'Nando', voz: 125, piel: '#6f452e', pelo: '#120e0c', peinado: 'calvo', ropa: '#e8dcc3', pantalon: '#5b4636', ancho: 1.08, lentes: true },
  { id: 'lola', nombre: 'Lola', voz: 350, piel: '#c08258', pelo: '#3a2118', peinado: 'largo', ropa: '#d98a8f', pantalon: '#f0efe9' },
  { id: 'ivan', nombre: 'Iván', voz: 175, piel: '#dca57c', pelo: '#54351f', peinado: 'corto', ropa: '#31405c', pantalon: '#6a5a44', alto: 1.06 },
  { id: 'ada', nombre: 'Ada', voz: 285, piel: '#7a4d34', pelo: '#241a17', peinado: 'mono', ropa: '#b5651d', pantalon: '#22262e', lentes: true },
];
export const YARI = { id: 'yari', nombre: 'Yari', voz: 315, piel: '#c68a60', pelo: '#2a1a16', peinado: 'mono', ropa: '#2f7d78', pantalon: '#31405c' }; // la asistente
export const BUSCA = { Blusa: 'una blusa para salir', Camisa: 'una camisa para el trabajo', Polo: 'un polo para mi hijo', Camiseta: 'una camiseta fresca', Abrigo: 'un abrigo para viajar', Chaqueta: 'una chaqueta con estilo' };
export const FRASES = {
  entra: ['¡Buenas!', 'Buenos días, ¿se puede?', '¡Saludos! Vengo a mirar', '¿Qué hay de nuevo?'], vende: ['¡Buenas! Traigo algo para vender', 'Mira lo que te traje', '¿Compras ropa?'], dona: ['Te dejo esto. Era de mi casa', 'Limpié el clóset. Aquí va'], queja: ['¡Esto salió manchado!', 'Mira cómo estaba esto'],
  calor: ['¡Qué calor hace aquí!', '¿Y el aire?'], regado: ['Aquí no se encuentra nada', 'Está todo regado'], charco: ['¿Y ese charco?', 'Huele mal. Mejor vuelvo otro día', '¡El baño está tapado!'], oscuro: ['¿Se fue la luz?', 'No se ve nada'], mira: ['Esto está bonito', '¿Será de mi talla?', 'Aquí siempre aparece algo', 'A ver, a ver…'],
  escoge: ['¡Me lo llevo!', 'Este es el mío', 'Mira qué cosa linda'], nada: ['No vi nada para mí', 'Vuelvo otro día'], espera: ['¿Quién atiende?', 'Llevo un rato aquí', 'Tengo prisa…'], cansa: ['Me voy. Nadie atiende', '¡Ya no espero más!'],
  prueba: ['A ver cómo me queda', 'Me la voy a medir'], queda: ['¡Me queda perfecta!', '¿Verdad que sí? Me la llevo'], noqueda: ['No me queda', 'Me aprieta un poco'], bano: ['¿Me prestas el baño?', 'Voy un momento al baño'],
  gracias: ['¡Gracias, Viky!', 'Que te vaya bien', '¡Vuelvo pronto!'], molesta: ['Así no se puede', 'Se lo voy a contar a todos'], acepta: ['¡Eso es lo que buscaba!', '¡Perfecto!'], rechaza: ['Eso no es lo mío', 'Mmm… no'], vale: ['Vengo a usar mi vale'], pide: ['¿Rentas espacio aquí?', 'Busco dónde poner mi mesa'], puesto: ['¡Trato hecho! Pongo mi mesa', '¡Gracias! Me acomodo'], pregona: ['¡Pasen, miren sin compromiso!', '¡Aquí hay de todo un poco!'], compro: ['Mira lo que conseguí', 'Qué bueno que hay de esto'], sigue: ['Gracias, sigo mirando'], notrato: ['Entonces no, gracias'] };
