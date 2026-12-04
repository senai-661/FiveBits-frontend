// Classe responsável por fazer requisições à API - médico
import { SERVER_CFG } from "../AppConfig";
import type { MedicoDTO } from "../dto/MedicoDTO";
import { apiFetch } from "./apiFetch";

/**
 * Todos os métodos lançam um Error com a mensagem da API quando algo dá errado.
 */
class MedicoRequests {
    private endpoint = SERVER_CFG.ENDPOINT_MEDICOS;

    async obterListaDeMedicos(): Promise<MedicoDTO[]> {
        return apiFetch<MedicoDTO[]>(this.endpoint);
    }

    async obterMedicoPorId(idMedico: number): Promise<MedicoDTO> {
        return apiFetch<MedicoDTO>(`${this.endpoint}/${idMedico}`);
    }

    async enviarFormularioMedico(medico: MedicoDTO): Promise<boolean> {
        await apiFetch(this.endpoint, 'POST', medico);
        return true;
    }

    async atualizarMedico(medico: MedicoDTO): Promise<boolean> {
        await apiFetch(`${this.endpoint}/${medico.idMedico}`, 'PUT', medico);
        return true;
    }

    async deletarMedico(idMedico: number): Promise<boolean> {
        await apiFetch(`${this.endpoint}/${idMedico}`, 'DELETE');
        return true;
    }
}

export default new MedicoRequests();
