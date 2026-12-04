import { type Dispatch, type SetStateAction, useCallback, useEffect, useState } from "react";
import { mensagemDoErro } from "../fetch/apiFetch";

interface ListaApi<T> {
    itens: T[];
    setItens: Dispatch<SetStateAction<T[]>>;
    carregando: boolean;
    erro: string | null;
    /** Busca a lista de novo (ex.: botão "Tentar novamente" ou depois de excluir). */
    recarregar: () => void;
}

/**
 * Carrega uma lista da API ao abrir a tela.
 * O estado só muda dentro do then/catch (depois da resposta), nunca direto no
 * corpo do useEffect, e respostas que chegam depois de sair da tela são ignoradas.
 *
 * `buscar` precisa ser estável (função fora do componente ou useCallback).
 */
export function useListaApi<T>(buscar: () => Promise<T[]>): ListaApi<T> {
    const [itens, setItens] = useState<T[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [versao, setVersao] = useState(0);

    useEffect(() => {
        let ativo = true;
        buscar()
            .then((lista) => {
                if (!ativo) return;
                setItens(lista);
                setErro(null);
            })
            .catch((error: unknown) => {
                if (ativo) setErro(mensagemDoErro(error));
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });
        return () => {
            ativo = false;
        };
    }, [buscar, versao]);

    const recarregar = useCallback(() => {
        setErro(null);
        setCarregando(true);
        setVersao((v) => v + 1);
    }, []);

    return { itens, setItens, carregando, erro, recarregar };
}
