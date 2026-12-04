export async function lanzarSubagente(objetivo: string, tools: Tool[], maxPalabras = 300): Promise<string> {
  const instruccion = `${objetivo}\nResponde en ≤${maxPalabras} palabras con rutas y ` +
    'líneas concretas. No incluyas contenido completo de archivos.'
  // react() arranca con un historial vacío: es una ventana de contexto propia
  return react(instruccion, { tools, maxPasos: 25 })   // al principal solo llega el resumen
}

// Expuesto al agente principal como una herramienta más:
const TOOLS_PRINCIPAL: Tool[] = [EDITAR_ARCHIVO, CORRER_TESTS, {
  name: 'lanzar_subagente',
  description: 'Úsala para exploraciones que leerían muchos archivos',
  input_schema: { type: 'object', properties: { objetivo: { type: 'string' } }, required: ['objetivo'] },
}]
