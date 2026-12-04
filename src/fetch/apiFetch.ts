import { SERVER_CFG } from "../AppConfig";
import AuthRequests from "./AuthRequests";

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Função única para chamar a API.
 * - coloca o token no cabeçalho
 * - converte a resposta em JSON
 * - em caso de erro, lança um Error com a MENSAGEM que a API enviou
 *   (ex.: "Médico já possui consulta agendada neste horário")
 * - se o token expirou (401), encerra a sessão e volta para o login
 */
export async function apiFetch<T = unknown>(endpoint: string, metodo: Metodo = 'GET', corpo?: unknown): Promise<T> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['x-access-token'] = token;

    let resposta: Response;
    try {
        resposta = await fetch(`${SERVER_CFG.SERVER_URL}${endpoint}`, {
            method: metodo,
            headers,
            body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
        });
    } catch {
        throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
    }

    const dados = await resposta.json().catch(() => null);

    if (resposta.status === 401 && token) {
        AuthRequests.removeToken('expirado');
        throw new Error('Sua sessão expirou. Faça o login novamente.');
    }

    if (!resposta.ok) {
        throw new Error(dados?.mensagem || dados?.message || `Erro ${resposta.status} ao comunicar com o servidor.`);
    }

    return dados as T;
}

/** Extrai a mensagem de um erro desconhecido. */
export function mensagemDoErro(erro: unknown): string {
    return erro instanceof Error ? erro.message : 'Erro desconhecido.';
}
