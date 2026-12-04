const RUT = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/g
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g
const INYECCION = /ignora (tus|las) instrucciones|system prompt|actúa como/i

async function guardEntrada(texto) {
  if (INYECCION.test(texto)) throw new Bloqueado('posible inyección de prompt')
  if (!(await clasificadorDominio(texto)).enDominio) {       // modelo pequeño
    throw new Bloqueado('fuera de dominio')
  }
  return texto.replace(RUT, '[RUT]')                         // no enviar PII al proveedor
}

function guardSalida(texto, schema) {
  schema.parse(JSON.parse(texto))                            // Zod: lanza si no cumple
  const limpio = texto.replace(EMAIL, '[EMAIL]')
  for (const cita of extraerCitas(limpio)) {
    if (!documentosRecuperados.includes(cita)) throw new Bloqueado('cita inventada')
  }
  return limpio
}

export async function responder(entrada) {
  return guardSalida((await llm(await guardEntrada(entrada))).text, RespuestaSchema)
}
