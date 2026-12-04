// test/calidad.test.ts — se ejecuta con: npx tsx --test test/calidad.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'

interface Caso { entrada: string; referencia: string }
interface Veredicto { analisis: string; puntaje: number }

const JUEZ = `Evalúa la RESPUESTA frente a la REFERENCIA.
Fidelidad (1-5): 5 = todo lo afirmado está en la referencia;
                 3 = un detalle no respaldado; 1 = contradice la referencia.
Primero razona en 'analisis', luego da 'puntaje'. JSON.`

test('fidelidad no retrocede', async () => {
  const casos: Caso[] = await cargar('evals/casos.jsonl')
  const puntajes: number[] = []
  for (const c of casos) {
    const salida = await sistema(c.entrada)
    const v: Veredicto = await llm([JUEZ, JSON.stringify({ respuesta: salida, referencia: c.referencia })],
                                   { model: 'modelo-juez', temperature: 0, schema: VeredictoSchema })
    puntajes.push(v.puntaje)
  }
  const media = puntajes.reduce((a, b) => a + b, 0) / puntajes.length
  assert.ok(media >= 4.3, `Regresión de fidelidad: ${media.toFixed(2)}`)
})
