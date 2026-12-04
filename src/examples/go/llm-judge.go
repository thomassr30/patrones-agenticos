// calidad_test.go — se ejecuta con: go test ./...
package agentes

import "testing"

const juez = `Evalúa la RESPUESTA frente a la REFERENCIA.
Fidelidad (1-5): 5 = todo lo afirmado está en la referencia;
                 3 = un detalle no respaldado; 1 = contradice la referencia.
Primero razona en 'analisis', luego da 'puntaje'. JSON.`

func TestFidelidad(t *testing.T) {
	ctx := context.Background()
	casos := cargarCasos(t, "evals/casos.jsonl")
	total := 0.0
	for _, c := range casos {
		salida, err := Sistema(ctx, c.Entrada)
		if err != nil {
			t.Fatal(err)
		}
		var v struct{ Puntaje float64 }
		prompt := fmt.Sprintf("%s\nRESPUESTA:\n%s\nREFERENCIA:\n%s", juez, salida, c.Referencia)
		if _, err := LLM(ctx, Req{Prompt: prompt, Model: "modelo-juez", Schema: &v}); err != nil {
			t.Fatal(err)
		}
		total += v.Puntaje
	}
	if media := total / float64(len(casos)); media < 4.3 {
		t.Fatalf("regresión de fidelidad: %.2f", media)
	}
}
