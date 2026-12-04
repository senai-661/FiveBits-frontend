export type StatusConsulta = 'Pendente' | 'Confirmado' | 'Cancelado' | 'Concluido';
export type ModalidadeConsulta = 'Pessoalmente' | 'Telemedicina';

/** Consulta como vem da API (com dados de paciente e médico) */
export interface ConsultaDTO {
    idConsulta?: number;
    dataHora: string; // ISO 8601 (ex.: 2027-05-10T17:30:00.000Z)
    status?: StatusConsulta;
    modalidade?: ModalidadeConsulta;
    triagemSintomas: string;
    situacao?: boolean;

    paciente: {
        idPaciente: number;
        nomePaciente: string;
        cpf: string;
        telefone?: string;
        dataNascimento: string;
        situacao?: boolean;
    };

    medico: {
        idMedico: number;
        nomeMedico: string;
        crm: string;
        especialidade: string;
        valorConsulta: number;
        situacao?: boolean;
    };
}

/** Dados enviados à API para agendar/atualizar uma consulta */
export interface ConsultaFormDTO {
    idPaciente?: number;
    idMedico: number;
    dataHora: string; // ISO 8601 com fuso
    status: StatusConsulta;
    modalidade: ModalidadeConsulta;
    triagemSintomas: string;
}
