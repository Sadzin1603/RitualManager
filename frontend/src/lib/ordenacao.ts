export type ModoOrdem = "cronologico" | "circulo" | "elemento" | "alfabetico";

export const MODOS_ORDEM: ModoOrdem[] = ["cronologico", "circulo", "elemento", "alfabetico"];

const ELEMENTOS = ["Sangue", "Conhecimento", "Energia", "Morte", "Medo", "Varia"];

type Ritual = { name: string; circle: string; element: string; created_at: string };

// Recebe a lista na ordem do servidor (mais antigo primeiro) e não a altera.
// Em Círculo e Elemento, os empates mantêm essa ordem nas duas direções.
export function ordenarRituais<T extends Ritual>(rituais: T[], modo: ModoOrdem, crescente: boolean): T[] {
    if (modo === "cronologico") return crescente ? [...rituais] : [...rituais].reverse();

    const sinal = crescente ? 1 : -1;
    return [...rituais].sort((a, b) => {
        if (modo === "circulo") return sinal * (parseInt(a.circle, 10) - parseInt(b.circle, 10));
        if (modo === "elemento") return sinal * (ELEMENTOS.indexOf(a.element) - ELEMENTOS.indexOf(b.element));
        // título igual: o mais recente vem primeiro, sem inverter com a direção
        return sinal * a.name.localeCompare(b.name, "pt-BR") || Date.parse(b.created_at) - Date.parse(a.created_at);
    });
}
