// npm install @modelcontextprotocol/sdk zod   (v1 estable; la v2 está en beta)
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

interface Muestra { codigo: string; estado: string; ingreso: string }

const server = new McpServer({ name: 'laboratorio', version: '1.0.0' })

server.registerTool('estado_muestra', {
  title: 'Estado de muestra',
  description: 'Devuelve el estado de una muestra del laboratorio por su código (p. ej. M-2026-0412).',
  inputSchema: { codigo: z.string().describe('Código de la muestra') },
}, async ({ codigo }) => {                      // codigo: string, inferido desde el esquema Zod
  const fila: Muestra | null = await db.buscarMuestra(codigo)
  if (!fila) {
    return { content: [{ type: 'text', text: `No existe la muestra ${codigo}` }], isError: true }
  }
  return { content: [{ type: 'text', text: JSON.stringify(fila) }] }
})

// stdio: el host lanza este proceso. Loguea con console.error: stdout es el canal del protocolo
await server.connect(new StdioServerTransport())
