// Classe responsável por fazer requisições à API - paciente
import { SERVER_CFG } from "../AppConfig";
import type { PacienteDTO } from "../dto/PacienteDTO";
import { apiFetch } from "./apiFetch";

/**
 * Todos os métodos lançam um Error com a mensagem da API quando algo dá errado.
 * Quem chama deve usar try/catch e mostrar error.message ao usuário.
 */
class PacienteRequests {
    private endpoint = SERVER_CFG.ENDPOINT_PACIENTES;

    async obterListaDePacientes(): Promise<PacienteDTO[]> {
        return apiFetch<PacienteDTO[]>(this.endpoint);
    }

    async obterPacientePorId(idPaciente: number): Promise<PacienteDTO> {
        return apiFetch<PacienteDTO>(`${this.endpoint}/${idPaciente}`);
    }

    async enviarFormularioPaciente(paciente: PacienteDTO): Promise<boolean> {
        await apiFetch(this.endpoint, 'POST', paciente);
        return true;
    }

    async removerPaciente(idPaciente: number): Promise<boolean> {
        await apiFetch(`${this.endpoint}/${idPaciente}`, 'DELETE');
        return true;
    }

    async atualizarPaciente(idPaciente: number, paciente: PacienteDTO): Promise<boolean> {
        await apiFetch(`${this.endpoint}/${idPaciente}`, 'PUT', paciente);
        return true;
    }
}

export default new PacienteRequests();
