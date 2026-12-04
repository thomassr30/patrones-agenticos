import { z } from 'zod'

const RUT = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/g
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g
const INYECCION = /ignora (tus|las) instrucciones|system prompt|actúa como/i

class Bloqueado extends Error {}

async function guardEntrada(texto: string): Promise<string> {
  if (INYECCION.test(texto)) throw new Bloqueado('posible inyección de prompt')
  if (!(await clasificadorDominio(texto)).enDominio) {        // modelo pequeño
    throw new Bloqueado('fuera de dominio')
  }
  return texto.replace(RUT, '[RUT]')                          // no enviar PII al proveedor
}

function guardSalida<T>(texto: string, schema: z.ZodType<T>): string {
  schema.parse(JSON.parse(texto))                             // lanza si no cumple el esquema
  const limpio = texto.replace(EMAIL, '[EMAIL]')
  for (const cita of extraerCitas(limpio)) {
    if (!documentosRecuperados.includes(cita)) throw new Bloqueado('cita inventada')
  }
  return limpio
}

export async function responder(entrada: string): Promise<string> {
  return guardSalida((await llm(await guardEntrada(entrada))).text, RespuestaSchema)
}
