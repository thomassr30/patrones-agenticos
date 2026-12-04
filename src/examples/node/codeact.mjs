const SISTEMA = `Responde con un bloque de JavaScript. Funciones disponibles:
jira.buscar(jql) -> Ticket[], jira.cerrar(id, motivo), console.log().
Para terminar, escribe FINAL: <respuesta>.`

export async function codeact(tarea, maxIter = 6) {
  const ctx = [tarea]
  for (let i = 0; i < maxIter; i++) {
    const r = (await llm([SISTEMA, ...ctx])).text
    if (r.startsWith('FINAL:')) return r.slice(6)
    const code = extraerBloque(r)
    // sandbox: contenedor efímero o isolated-vm; nunca eval() en el proceso
    const out = await sandbox.run(code, { timeoutMs: 20_000, network: false, memoryMb: 512 })
    ctx.push(r, `Salida:\n${out.stdout.slice(-3000)}\n${out.stderr.slice(-1000)}`)
  }
  return 'Sin resultado en el límite de iteraciones'
}
