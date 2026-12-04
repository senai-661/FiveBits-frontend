import type { Perfil } from "../utils/sessao";

/**
 * Usuário (login) como a API devolve — nunca vem com a senha.
 * nome = nome do médico/paciente vinculado ou "Administrador".
 */
export interface UsuarioDTO {
    idUsuario: number;
    nome: string;
    email: string;
    role: Perfil;
    idMedico: number | null;
    idPaciente: number | null;
    situacao: boolean;
}

/** Dados enviados para criar (com senha) ou atualizar (sem senha) um usuário. */
export interface UsuarioFormDTO {
    email: string;
    role: Perfil;
    idMedico?: number | null;
    idPaciente?: number | null;
    senha?: string;
}
