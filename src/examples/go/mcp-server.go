// go get github.com/modelcontextprotocol/go-sdk   SDK oficial de Go
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/modelcontextprotocol/go-sdk/mcp"
)

type Entrada struct {
	Codigo string `json:"codigo" jsonschema:"código de la muestra, p. ej. M-2026-0412"`
}

type Estado struct {
	Codigo  string `json:"codigo"`
	Estado  string `json:"estado"`
	Ingreso string `json:"ingreso"`
}

// El SDK genera el JSON Schema de entrada y salida a partir de los structs.
func estadoMuestra(ctx context.Context, req *mcp.CallToolRequest, in Entrada) (*mcp.CallToolResult, Estado, error) {
	fila, err := buscarMuestra(ctx, in.Codigo)
	if err != nil {
		return nil, Estado{}, fmt.Errorf("no existe la muestra %s", in.Codigo)
	}
	return nil, Estado{Codigo: in.Codigo, Estado: fila.Estado, Ingreso: fila.Ingreso}, nil
}

func main() {
	server := mcp.NewServer(&mcp.Implementation{Name: "laboratorio", Version: "v1.0.0"}, nil)
	mcp.AddTool(server, &mcp.Tool{
		Name:        "estado_muestra",
		Description: "Devuelve el estado de una muestra del laboratorio por su código.",
	}, estadoMuestra)
	// stdio: el host lanza este proceso y se comunica por stdin/stdout
	if err := server.Run(context.Background(), &mcp.StdioTransport{}); err != nil {
		log.Fatal(err)
	}
}
