// historia.js: la caja cerrada de la puerta. Solo datos; las reglas están en cuento.js.
// La verdad: Nando fue el zapatero de este local y cerró debiéndole a Doña Nereida un par ya pagado. Dejó la caja él.
export const HISTORIA = {
  version: 1,
  titulo: 'La última deuda',
  mundo: { caja: 'cerrada' },
  lugares: { 'tienda': { nombre: 'Cachivache' } },
  personajes: {
    nando: { nombre: 'Nando', desea: 'saldar lo que dejó debiendo cuando cerró su zapatería' },
    nereida: { nombre: 'Doña Nereida', desea: 'volver a bailar con los zapatos que pagó' },
  },
  eventos: {
    'caja-abierta': { que: 'Abre la caja de la puerta: zapatos de baile y un recibo.', lugar: 'tienda', cambia: { caja: 'abierta' }, texto: 'Hay unos zapatos de baile y una nota: «Mira detrás del espejo»' },
    'espejo-visto': { que: 'Mira detrás del espejo bajito de la zapatería.', lugar: 'tienda', requiere: ['caja-abierta'], texto: 'Otra nota: «Los zapatos son de Doña Nereida. Ya los pagó»' },
    'zapatos-entregados': { que: 'Le da los zapatos a Doña Nereida en persona.', lugar: 'tienda', requiere: ['buscar-duena'], sin: ['zapatos-vendidos'], da: ['decidido'], cambia: { caja: 'flor' }, texto: 'Doña Nereida va a hablar bien de tu tienda' },
    'zapatos-vendidos': { que: 'Vende los zapatos y se queda con el dinero.', lugar: 'tienda', requiere: ['buscar-duena'], sin: ['zapatos-entregados'], da: ['decidido'], cambia: { caja: 'vacia' }, texto: 'Vendidos. En la caja solo queda el recibo' },
  },
  pistas: [
    { id: 'pista-recibo', tipo: 'encuentra', en: 'caja-abierta', lugar: 'tienda', muestra: 'Zapatos de baile nuevos, talla 7, con un recibo que dice «Pagado».' },
    { id: 'pista-espejo', tipo: 've', en: 'espejo-visto', lugar: 'tienda', muestra: 'Una nota detrás del espejo: a Doña Nereida le deben un par talla 7.' },
    { id: 'pista-nando', tipo: 'oye', en: 'nando-recuerda', lugar: 'tienda', muestra: 'Nando tuvo aquí su zapatería y le quedó debiendo un par a Doña Nereida.' },
    { id: 'pista-nereida', tipo: 'oye', en: 'nereida-cuenta', lugar: 'tienda', muestra: 'Doña Nereida pagó aquí unos zapatos de baile que nunca recibió.' },
  ],
  conclusiones: [
    { id: 'son-de-nereida', verdad: 'Los zapatos son de Doña Nereida: los pagó y la zapatería cerró sin entregárselos.', pistas: ['pista-recibo', 'pista-espejo', 'pista-nando', 'pista-nereida'], bastan: 2 },
  ],
  misiones: [
    { id: 'abrir-caja', titulo: 'La caja de la puerta', objetivo: 'Abre la caja que dejaron en la puerta', termina: ['caja-abierta'] },
    { id: 'buscar-duena', titulo: 'Un par ya pagado', objetivo: 'Mira detrás del espejo, al lado de los probadores', requiere: ['abrir-caja'], termina: ['son-de-nereida'] },
    { id: 'decidir', titulo: 'La última deuda', objetivo: 'Los zapatos: guárdalos para Doña Nereida o véndelos', requiere: ['buscar-duena'], termina: ['decidido'] },
  ],
  dialogos: [
    { id: 'nando-saluda', quien: 'nando', variantes: ['Buenas. Conozco bien este piso', 'Ese espejo lo puse yo', 'Qué bueno que hay luz aquí otra vez'] },
    { id: 'nando-recuerda', quien: 'nando', requiere: ['caja-abierta'], sin: ['nando-confiesa'], una: true, variantes: ['Aquí tuve mi zapatería. Cerré y le quedé debiendo un par a Doña Nereida'] },
    { id: 'nando-confiesa', quien: 'nando', requiere: ['abrir-caja', 'caja-abierta', 'buscar-duena'], una: true, variantes: ['Sí, la caja la dejé yo. Me dio vergüenza llegar tan tarde'] },
    { id: 'nereida-saluda', quien: 'nereida', variantes: ['¡Buenas! Aquí yo compraba zapatos', 'Hoy vengo con tiempo, Viky', '¿Todavía tienes ese espejito?'] },
    { id: 'nereida-cuenta', quien: 'nereida', requiere: ['caja-abierta'], sin: ['buscar-duena'], una: true, variantes: ['Aquí pagué unos zapatos de baile. Cerraron y nunca me los dieron'] },
    { id: 'nereida-espera', quien: 'nereida', requiere: ['caja-abierta', 'abrir-caja', 'buscar-duena'], variantes: ['¿Y esos zapatos de baile? Yo pagué unos iguales', 'Son mi talla. ¿De dónde salieron?', 'El sábado hay baile y yo sin zapatos'] },
  ],
  finales: [
    { id: 'final-entregados', titulo: 'Deuda pagada', resultado: 'gana', requiere: ['decidir', 'zapatos-entregados'], texto: 'Doña Nereida bailó con sus zapatos. Nando, el zapatero, por fin no le debe nada a nadie.' },
    { id: 'final-vendidos', titulo: 'Un recibo vacío', resultado: 'gana', requiere: ['decidir', 'zapatos-vendidos'], texto: 'Vendiste los zapatos de Doña Nereida. El recibo que dice «Pagado» sigue en la caja.' },
  ],
};
