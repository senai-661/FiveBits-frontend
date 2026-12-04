/**
 * Dados do usuário logado, guardados no localStorage pelo AuthRequests.persistToken.
 * Atenção: isto serve só para montar a tela (menu, botões).
 * Quem garante a segurança de verdade é o back-end, que confere o token em toda requisição.
 */
export type Perfil = 'ADMIN' | 'MEDICO' | 'PACIENTE';

export interface UsuarioSessao {
    idUsuario: number | null;
    nome: string;
    email: string;
    role: Perfil;
    idMedico: number | null;
    idPaciente: number | null;
}

function lerNumero(chave: string): number | null {
    const valor = localStorage.getItem(chave);
    return valor ? Number(valor) : null;
}

/** Retorna o usuário logado ou null. */
export function usuarioLogado(): UsuarioSessao | null {
    const role = localStorage.getItem('role') as Perfil | null;
    if (!localStorage.getItem('token') || !role) return null;

    return {
        idUsuario: lerNumero('idUsuario'),
        nome: localStorage.getItem('nome') ?? '',
        email: localStorage.getItem('email') ?? '',
        role,
        idMedico: lerNumero('idMedico'),
        idPaciente: lerNumero('idPaciente'),
    };
}

/** true se o usuário logado tem um dos perfis informados. */
export function temPerfil(...perfis: Perfil[]): boolean {
    const usuario = usuarioLogado();
    return !!usuario && perfis.includes(usuario.role);
}

/** Nome do perfil para exibir na tela. */
export function nomeDoPerfil(role: Perfil | undefined): string {
    switch (role) {
        case 'ADMIN': return 'Administrador';
        case 'MEDICO': return 'Médico';
        case 'PACIENTE': return 'Paciente';
        default: return '';
    }
}
