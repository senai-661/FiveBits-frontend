import { apiFetch } from "./apiFetch";

export interface CadastroContaDTO {
    nome: string;
    cpf: string;
    telefone?: string;
    dataNascimento: string;
    email: string;
    senha: string;
}

/** Cadastro público de conta de paciente */
class CadastroRequest {
    async criarConta(dados: CadastroContaDTO): Promise<string> {
        const resposta = await apiFetch<{ mensagem: string }>('/api/cadastro', 'POST', dados);
        return resposta.mensagem;
    }
}

export default new CadastroRequest();
