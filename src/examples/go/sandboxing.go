package agentes

// Un contenedor efímero por ejecución
func EjecutarSeguro(ctx context.Context, codigo string) (string, error) {
	ctx, cancel := context.WithTimeout(ctx, 40*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "docker", "run", "--rm",
		"--network=none",            // sin red
		"--memory=512m", "--cpus=1", // recursos acotados
		"--pids-limit=64",
		"--read-only", "--tmpfs", "/tmp:size=64m",
		"-v", workdir+":/workspace:rw", // único directorio montado
		"--user", "1000:1000", // no root
		"--security-opt", "no-new-privileges",
		"python:3.12-slim", "timeout", "30", "python", "-c", codigo)
	out, err := cmd.Output()
	return ultimosN(string(out), 5000), err
}

// BD: el agente usa un rol propio
// CREATE ROLE agente_lectura LOGIN; GRANT SELECT ON muestras, resultados TO agente_lectura;
