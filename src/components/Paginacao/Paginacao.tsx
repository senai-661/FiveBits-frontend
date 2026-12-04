import { type JSX, useRef } from "react";
import { paginasVisiveis, type Paginacao as DadosPaginacao } from "../../utils/usePaginacao";
import styles from "./Paginacao.module.css";

interface PaginacaoProps<T> {
    paginacao: DadosPaginacao<T>;
}

/**
 * Controles de página das listagens: "Anterior", números e "Próxima".
 * No celular os números somem e fica "Página X de Y" entre os dois botões.
 * Não aparece quando tudo cabe numa página só.
 */
function Paginacao<T>({ paginacao }: PaginacaoProps<T>): JSX.Element | null {
    const { pagina, totalPaginas, inicio, fim, total, irPara } = paginacao;
    const navRef = useRef<HTMLElement>(null);

    if (totalPaginas <= 1) return null;

    const mudar = (nova: number) => {
        irPara(nova);
        // volta para o começo da tabela: quem clicou em "Próxima" lá embaixo
        // (principalmente no celular, com os cards) vê o primeiro item da nova página
        const tabela = navRef.current?.parentElement?.querySelector(".table-container");
        const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        tabela?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    };

    return (
        <nav ref={navRef} className={styles.paginacao} aria-label="Paginação">
            <p className={styles.resumo} aria-live="polite">
                Mostrando <strong>{inicio}–{fim}</strong> de <strong>{total}</strong>
            </p>

            <div className={styles.controles}>
                <button
                    type="button"
                    className={styles.botao}
                    onClick={() => mudar(pagina - 1)}
                    disabled={pagina === 1}
                    aria-label="Página anterior"
                >
                    <i className="pi pi-chevron-left" aria-hidden="true"></i>
                    <span className={styles.textoSeta}>Anterior</span>
                </button>

                <ul className={styles.numeros}>
                    {paginasVisiveis(pagina, totalPaginas).map((p, i) =>
                        p === "…" ? (
                            <li key={`reticencias-${i}`} className={styles.reticencias} aria-hidden="true">…</li>
                        ) : (
                            <li key={p}>
                                <button
                                    type="button"
                                    className={p === pagina ? `${styles.botao} ${styles.atual}` : styles.botao}
                                    onClick={() => mudar(p)}
                                    aria-current={p === pagina ? "page" : undefined}
                                    aria-label={`Página ${p}`}
                                >
                                    {p}
                                </button>
                            </li>
                        )
                    )}
                </ul>

                <span className={styles.paginaCelular}>
                    Página {pagina} de {totalPaginas}
                </span>

                <button
                    type="button"
                    className={styles.botao}
                    onClick={() => mudar(pagina + 1)}
                    disabled={pagina === totalPaginas}
                    aria-label="Próxima página"
                >
                    <span className={styles.textoSeta}>Próxima</span>
                    <i className="pi pi-chevron-right" aria-hidden="true"></i>
                </button>
            </div>
        </nav>
    );
}

export default Paginacao;
