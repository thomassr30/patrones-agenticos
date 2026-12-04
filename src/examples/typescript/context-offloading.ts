import { writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'

const LIMITE = 4000  // caracteres que se devuelven directo

type ToolFn<A> = ((args: A) => Promise<unknown>) & { name: string }

export const conOffloading = <A>(toolFn: ToolFn<A>) => async (args: A): Promise<string> => {
  const out = await toolFn(args)
  const texto = typeof out === 'string' ? out : JSON.stringify(out)
  if (texto.length <= LIMITE) return texto
  const ruta = path.join(WORK, `${toolFn.name}_${randomUUID().slice(0, 6)}.txt`)
  await writeFile(ruta, texto)
  return `Salida de ${texto.length.toLocaleString('es-CL')} caracteres guardada en ${ruta}. ` +
         `Extracto:\n${texto.slice(0, 800)}\n…\n` +
         'Usa leer_archivo(ruta, desde, hasta) o buscar_en_archivo().'
}

const sqlTool = conOffloading(sql)

const SISTEMA_EXTRA = `Mantén /work/PLAN.md y /work/NOTAS.md actualizados.
Antes de continuar una tarea, léelos.`
