export async function lanzarSubagente(objetivo, tools, maxPalabras = 300) {
  const subCtx = [{ role: 'user', content:
    `${objetivo}\nResponde en ≤${maxPalabras} palabras con rutas y ` +
    'líneas concretas. No incluyas contenido completo de archivos.' }]
  const resultado = await reactLoop(subCtx, { tools, maxPasos: 25 })   // su propia ventana
  return resultado.finalText        // subCtx se descarta
}

// Expuesto al agente principal como una herramienta más:
const TOOLS_PRINCIPAL = [editarArchivo, correrTests,
  tool(lanzarSubagente, { description: 'Úsala para exploraciones que leerían muchos archivos' })]
