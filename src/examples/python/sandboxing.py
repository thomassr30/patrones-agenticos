# Ejemplo con Docker: un contenedor efímero por ejecución
def ejecutar_seguro(codigo: str) -> str:
    return subprocess.run([
        "docker", "run", "--rm",
        "--network=none",                 # sin red
        "--memory=512m", "--cpus=1",      # recursos acotados
        "--pids-limit=64",
        "--read-only", "--tmpfs", "/tmp:size=64m",
        "-v", f"{WORKDIR}:/workspace:rw", # único directorio montado
        "--user", "1000:1000",            # no root
        "--security-opt", "no-new-privileges",
        "python:3.12-slim", "timeout", "30", "python", "-c", codigo],
        capture_output=True, text=True).stdout[-5000:]

# BD: el agente usa un rol propio
# CREATE ROLE agente_lectura LOGIN; GRANT SELECT ON muestras, resultados TO agente_lectura;
