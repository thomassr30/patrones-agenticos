interface Clasif { categoria: string; via: string }

export async function clasificar(texto: string): Promise<Clasif> {
  for (const model of ['modelo-principal', 'modelo-alternativo']) {
    try {
      const r = await conReintentos(() => llm(texto, { model, schema: ResultadoSchema }), { n: 2, backoff: 2 })
      if (r.confianza >= 0.75) return { categoria: r.categoria, via: `llm:${model}` }
      log.info('confianza baja', { model, conf: r.confianza })
    } catch (e) {
      if (!(e instanceof Timeout || e instanceof Overloaded || e instanceof RateLimit)) throw e
      log.warn('fallo técnico', { model, error: e.message })
    }
  }
  const cat = reglasExactas(texto)                        // determinista
  if (cat) return { categoria: cat, via: 'regla' }
  await colaHumana.put({ texto, intentos: log.contexto() })
  return { categoria: 'pendiente', via: 'humano' }
}
