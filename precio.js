// precio.js: cuánto vale una pieza y cómo se escribe el dinero.
export const dinero = v => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v))}`;
/** Lo que paga un cliente en la tienda. Una mancha baja el precio. */
export const precio = p => Math.max(1, Math.round(p.valor * (p.manchada ? .3 : 1)));
