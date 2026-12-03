// Generador pseudoaleatorio con semilla (resultados reproducibles en los simuladores)
export const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647
export const fmtN = (n) => Math.round(n).toLocaleString('es-CL')
