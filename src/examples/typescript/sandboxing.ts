import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

// Un contenedor efímero por ejecución
export async function ejecutarSeguro(codigo: string): Promise<string> {
  const { stdout } = await run('docker', [
    'run', '--rm',
    '--network=none',                    // sin red
    '--memory=512m', '--cpus=1',         // recursos acotados
    '--pids-limit=64',
    '--read-only', '--tmpfs', '/tmp:size=64m',
    '-v', `${WORKDIR}:/workspace:rw`,    // único directorio montado
    '--user', '1000:1000',               // no root
    '--security-opt', 'no-new-privileges',
    'node:22-slim', 'timeout', '30', 'node', '-e', codigo,
  ], { maxBuffer: 1 << 20 })
  return stdout.slice(-5000)
}

// BD: el agente usa un rol propio
// CREATE ROLE agente_lectura LOGIN; GRANT SELECT ON muestras, resultados TO agente_lectura;
