// parametros.js: los números que se ajustan jugando. Cambia aquí, no dentro del código.
export const PARAMETROS = {
  movimiento: { velocidad: 3.6, arranque: .12, frenado: .08, radio: .28 }, // m/s dentro de la tienda: más alto, más apurado
  camara: { distancia: 2.35, alto: 1.8, hombro: .42, mira: 1.02, adelante: 2.6, apertura: 60 }, // distancia: más baja, más cerca de Viky; hombro: metros hacia la derecha
  mirada: { raton: .0045, sube: .004, espera: 1.4 }, // cuánto gira por píxel arrastrado; segundos antes de volver sola detrás de Viky
  uso: .55,              // segundos que tarda en usar una estación: más alto, más pesado
  alcance: 1.15,         // metros desde la orilla de una estación para poder usarla
  negocio: { dia: 75, caja: 120, renta: 195, agua: 60, luzFija: 25, liquida: .25, // segundos por día; dinero al empezar; cuentas; al liquidar se cobra esta parte
    gasto: { luces: .05, aire: .12, abanico: .02, letrero: .02, aro: .02, lavado: 1.5 }, // dólares por segundo prendido y por lavada: más alto, más duele dejarlo puesto
    manos: 3, donacion: 5, donado: .85, ofrecido: 1.9, mancha: .42, surtido: .72, jabon: 5, precioJabon: 6, lavado: 14, muchasBolsas: 12, // piezas que carga; piezas que llegan al día; qué tan buenas son las donadas y las que te ofrecen; parte manchada; percheros llenos al empezar
    cada: 6.5, ritmos: [1.5, 1.35, 1, .95, .75], ritmoSabado: .65, maximo: 9, paciencia: 19, antojo: .24, conversa: .4, queja: .85, mugre: .06, buena: 22, // pide: parte del valor que quiere en efectivo quien vende. Segundos entre clientes; más bajo, más gente
    mezcla: { vende: .2, dona: .06, vale: .5 }, pide: [.2, .75], pagaVale: .6, envio: 4, barata: 15, ignorada: .75, regatea: .3, regateaLinea: .5, primero: 1.2, mirando: [3, 6], esperaLinea: [40, 80], cupoLinea: 4 }, // buena: desde qué valor una pieza aguanta precio caro en línea. mugre: cuánto espanta cada pieza manchada que está a la vista; más alto, más urge lavar. antojo: ganas de comprar de quien nadie atiende; conversa: cuánto suben al hablarle. regatea: parte de la gente que pide rebaja; mirando: segundos frente a la ropa. En línea se paga más, pero hay que restar el envío, tarda, lo que vale menos de `barata` casi no se vende y solo caben tantas a la vez
  musica: { tono: 'la', modo: 'dorico', pulso: 88, acordes: [1, 4, 6, 5], ritmo: .3 },
};
