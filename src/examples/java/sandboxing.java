class Sandboxing {
    // Un contenedor efímero por ejecución
    String ejecutarSeguro(String codigo) throws IOException, InterruptedException {
        Process p = new ProcessBuilder("docker", "run", "--rm",
                "--network=none",                    // sin red
                "--memory=512m", "--cpus=1",         // recursos acotados
                "--pids-limit=64",
                "--read-only", "--tmpfs", "/tmp:size=64m",
                "-v", WORKDIR + ":/workspace:rw",    // único directorio montado
                "--user", "1000:1000",               // no root
                "--security-opt", "no-new-privileges",
                "python:3.12-slim", "timeout", "30", "python", "-c", codigo)
            .redirectErrorStream(true).start();
        String out = new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        if (!p.waitFor(40, TimeUnit.SECONDS)) p.destroyForcibly();
        return ultimos(out, 5000);
    }
}

// BD: el agente usa un rol propio
// CREATE ROLE agente_lectura LOGIN; GRANT SELECT ON muestras, resultados TO agente_lectura;
