import { SERVER_CFG } from "../AppConfig";
import type { Perfil } from "../utils/sessao";

interface UsuarioLogin {
    id_usuario: number;
    nome: string;
    email: string;
    role: Perfil;
    id_medico: number | null;
    id_paciente: number | null;
}

const CHAVES_SESSAO = ['token', 'nome', 'idUsuario', 'email', 'role', 'idMedico', 'idPaciente', 'isAuth'];

/**
 * Classe para lidar com autenticação
 */
class AuthRequests {

    private serverUrl: string;
    private endpointLogin: string;

    constructor() {
        this.serverUrl = SERVER_CFG.SERVER_URL;
        this.endpointLogin = SERVER_CFG.ENDPOINT_LOGIN;
    }

    /**
     * Realiza a autenticação no servidor.
     * @returns **true** em caso de sucesso; lança um Error com a mensagem da API em caso de falha
     */
    async login(login: { email: string, senha: string }): Promise<boolean> {
        let response: Response;
        try {
            response = await fetch(`${this.serverUrl}${this.endpointLogin}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(login)
            });
        } catch {
            throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
        }

        const data = await response.json().catch(() => null);

        if (!response.ok || !data?.auth) {
            throw new Error(data?.message || data?.mensagem || 'Usuário e/ou senha incorretos.');
        }

        this.persistToken(data.token, data.usuario);
        return true;
    }

    /**
     * Guarda o token e os dados do usuário no localStorage
     */
    persistToken(token: string, usuario: UsuarioLogin) {
        localStorage.setItem('token', token);
        localStorage.setItem('nome', usuario.nome);
        localStorage.setItem('idUsuario', usuario.id_usuario.toString());
        localStorage.setItem('email', usuario.email);
        localStorage.setItem('role', usuario.role);
        localStorage.setItem('idMedico', usuario.id_medico?.toString() ?? '');
        localStorage.setItem('idPaciente', usuario.id_paciente?.toString() ?? '');
        localStorage.setItem('isAuth', 'true');
    }

    /**
     * Remove as informações do localStorage e volta para o login
     */
    removeToken(motivo?: 'expirado') {
        CHAVES_SESSAO.forEach(key => localStorage.removeItem(key));
        window.location.href = motivo ? `/login?sessao=${motivo}` : `/login`;
    }

    /**
     * Verifica se existe um token e se ele ainda não expirou
     * (não remove nada: só responde true/false)
     */
    tokenValido(): boolean {
        const token = localStorage.getItem('token');
        if (!token) return false;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp > Math.floor(Date.now() / 1000);
        } catch {
            return false;
        }
    }

    /**
     * Verifica a validade do token; se estiver expirado, encerra a sessão
     * @returns **true** caso token válido, **false** caso inválido
     */
    checkTokenExpiry(): boolean {
        if (!localStorage.getItem('token')) return false;
        if (this.tokenValido()) return true;
        this.removeToken('expirado');
        return false;
    }
}

export default new AuthRequests();
