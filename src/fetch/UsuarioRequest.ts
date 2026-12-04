// Classe responsável por fazer requisições à API - usuários (só ADMIN)
import { SERVER_CFG } from "../AppConfig";
import type { UsuarioDTO, UsuarioFormDTO } from "../dto/UsuarioDTO";
import { apiFetch } from "./apiFetch";

interface RespostaMensagem {
    mensagem: string;
}

/**
 * Todos os métodos lançam um Error com a mensagem da API quando algo dá errado.
 */
class UsuarioRequests {
    private endpoint = SERVER_CFG.ENDPOINT_USUARIOS;

    async listar(): Promise<UsuarioDTO[]> {
        return apiFetch<UsuarioDTO[]>(this.endpoint);
    }

    async obter(idUsuario: number): Promise<UsuarioDTO> {
        return apiFetch<UsuarioDTO>(`${this.endpoint}/${idUsuario}`);
    }

    async cadastrar(usuario: UsuarioFormDTO): Promise<string> {
        return (await apiFetch<RespostaMensagem>(this.endpoint, 'POST', usuario)).mensagem;
    }

    async atualizar(idUsuario: number, usuario: UsuarioFormDTO): Promise<string> {
        return (await apiFetch<RespostaMensagem>(`${this.endpoint}/${idUsuario}`, 'PUT', usuario)).mensagem;
    }

    /** Ativa (true) ou desativa (false) o login do usuário. */
    async alterarSituacao(idUsuario: number, situacao: boolean): Promise<string> {
        return (await apiFetch<RespostaMensagem>(`${this.endpoint}/${idUsuario}/situacao`, 'PATCH', { situacao })).mensagem;
    }

    /** O administrador define uma nova senha para o usuário. */
    async redefinirSenha(idUsuario: number, senha: string): Promise<string> {
        return (await apiFetch<RespostaMensagem>(`${this.endpoint}/${idUsuario}/senha`, 'PATCH', { senha })).mensagem;
    }
}

export default new UsuarioRequests();
