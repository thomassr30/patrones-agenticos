# pip install "mcp>=2"   SDK oficial de Python; en la v2 la clase es MCPServer (en v1 era FastMCP)
from mcp.server import MCPServer

mcp = MCPServer("laboratorio")


@mcp.tool()
async def estado_muestra(codigo: str) -> dict:
    """Devuelve el estado de una muestra del laboratorio por su código (p. ej. M-2026-0412)."""
    fila = await db.fetch_one(
        "SELECT estado, fecha_ingreso FROM muestras WHERE codigo = $1", codigo)
    if fila is None:
        raise ValueError(f"No existe la muestra {codigo}")   # vuelve al cliente como error de la herramienta
    return {"codigo": codigo, "estado": fila["estado"], "ingreso": str(fila["fecha_ingreso"])}


if __name__ == "__main__":
    mcp.run()   # stdio: el host lanza este proceso. No uses print(): stdout es el canal del protocolo
