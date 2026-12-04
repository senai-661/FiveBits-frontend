// Classe responsável por fazer requisições à API - consulta
import { SERVER_CFG } from "../AppConfig";
import type { ConsultaDTO, ConsultaFormDTO } from "../dto/ConsultaDTO";
import { apiFetch } from "./apiFetch";

/**
 * Todos os métodos lançam um Error com a mensagem da API quando algo dá errado
 * (ex.: "Médico já possui consulta agendada neste horário").
 */
class ConsultaRequests {
    private endpoint = SERVER_CFG.ENDPOINT_CONSULTAS;

    async obterListaDeConsultas(): Promise<ConsultaDTO[]> {
        return apiFetch<ConsultaDTO[]>(this.endpoint);
    }

    async obterConsultaPorId(idConsulta: number): Promise<ConsultaDTO> {
        return apiFetch<ConsultaDTO>(`${this.endpoint}/${idConsulta}`);
    }

    async enviarFormularioConsulta(consulta: ConsultaFormDTO): Promise<boolean> {
        await apiFetch(this.endpoint, 'POST', consulta);
        return true;
    }

    async atualizarConsulta(idConsulta: number, consulta: Partial<ConsultaFormDTO>): Promise<boolean> {
        await apiFetch(`${this.endpoint}/${idConsulta}`, 'PUT', consulta);
        return true;
    }

    /** Cancela a consulta (ela continua no histórico com status Cancelado) */
    async deletarConsulta(idConsulta: number): Promise<boolean> {
        await apiFetch(`${this.endpoint}/${idConsulta}`, 'DELETE');
        return true;
    }
}

export default new ConsultaRequests();
