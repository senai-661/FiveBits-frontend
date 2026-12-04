import { useState } from "react";

export interface Paginacao<T> {
    /** Itens que aparecem na página atual. */
    itensDaPagina: T[];
    pagina: number;
    totalPaginas: number;
    /** Posição (1, 2, 3...) do primeiro e do último item mostrados. */
    inicio: number;
    fim: number;
    total: number;
    irPara: (pagina: number) => void;
}

/**
 * Divide uma lista já filtrada em páginas, no próprio navegador.
 * (a API devolve a lista inteira e a busca também é feita aqui, então
 * paginar no front é o caminho mais simples e não muda o back-end)
 *
 * `chaveFiltro` volta para a página 1 quando a busca/filtros mudam:
 * sem isso, quem está na página 3 e digita uma busca pode cair numa página vazia.
 * Excluir um item NÃO volta para a página 1 (só ajusta se a página deixar de existir).
 */
export function usePaginacao<T>(itens: T[], chaveFiltro: string, porPagina = 10): Paginacao<T> {
    const [pagina, setPagina] = useState(1);
    const [chaveAnterior, setChaveAnterior] = useState(chaveFiltro);

    // Ajuste de estado durante a renderização (padrão recomendado pelo React
    // para "resetar quando algo muda", em vez de um useEffect).
    if (chaveFiltro !== chaveAnterior) {
        setChaveAnterior(chaveFiltro);
        setPagina(1);
    }

    const total = itens.length;
    const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
    // se a última página ficou vazia (ex.: excluiu o único item dela), mostra a anterior
    const paginaAtual = Math.min(pagina, totalPaginas);
    const deslocamento = (paginaAtual - 1) * porPagina;

    return {
        itensDaPagina: itens.slice(deslocamento, deslocamento + porPagina),
        pagina: paginaAtual,
        totalPaginas,
        inicio: total === 0 ? 0 : deslocamento + 1,
        fim: Math.min(deslocamento + porPagina, total),
        total,
        irPara: (nova) => setPagina(Math.min(Math.max(1, nova), totalPaginas)),
    };
}

/**
 * Números de página a mostrar, com "…" no lugar dos que ficam longe da atual.
 * Ex.: página 5 de 10 → [1, "…", 4, 5, 6, "…", 10]
 */
export function paginasVisiveis(pagina: number, totalPaginas: number): (number | "…")[] {
    const paginas: (number | "…")[] = [];
    for (let p = 1; p <= totalPaginas; p++) {
        const perto = Math.abs(p - pagina) <= 1;
        if (p === 1 || p === totalPaginas || perto) {
            paginas.push(p);
        } else if (paginas[paginas.length - 1] !== "…") {
            paginas.push("…");
        }
    }
    return paginas;
}
