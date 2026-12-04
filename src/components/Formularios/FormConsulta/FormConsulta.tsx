import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import ConsultaRequest from "../../../fetch/ConsultaRequest";
import MedicoRequests from "../../../fetch/MedicoRequest";
import PacienteRequests from "../../../fetch/PacienteRequest";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import { AlertCard, type AlertVariant } from "../../AlertCard";
import Utilitario from "../../../utils/Utilitario";
import { usuarioLogado } from "../../../utils/sessao";

import styles from "../../../styles/DetalhesPadrao.module.css";

import type { ModalidadeConsulta, StatusConsulta } from "../../../dto/ConsultaDTO";
import type { MedicoDTO } from "../../../dto/MedicoDTO";
import type { PacienteDTO } from "../../../dto/PacienteDTO";

interface FormConsultaProps {
    idConsulta?: number;
}

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
}

/** Estado do formulário. dataHora fica no formato do input ("AAAA-MM-DDTHH:mm", hora local). */
interface FormState {
    idPaciente: number;
    nomePaciente: string;
    idMedico: number;
    dataHora: string;
    status: StatusConsulta;
    modalidade: ModalidadeConsulta;
    triagemSintomas: string;
}

const TAMANHO_MAX_TRIAGEM = 500;

const FORM_INICIAL: FormState = {
    idPaciente: 0,
    nomePaciente: "",
    idMedico: 0,
    dataHora: "",
    status: "Pendente",
    modalidade: "Pessoalmente",
    triagemSintomas: "",
};

/**
 * Formulário de agendamento (cadastro) e edição de consulta.
 *
 * Regras aplicadas na tela (as mesmas da procedure no banco):
 * - o paciente nunca muda depois de agendada;
 * - consulta Confirmada não pode trocar médico, data/hora nem modalidade;
 * - o status só pode ir para as transições permitidas;
 * - consulta Concluída ou Cancelada não pode ser editada;
 * - não é possível escolher data/hora no passado.
 */
function FormConsulta({ idConsulta }: FormConsultaProps) {
    const navigate = useNavigate();
    const usuario = usuarioLogado();
    const ehPaciente = usuario?.role === 'PACIENTE';
    const modoEdicao = idConsulta !== undefined;

    const [listaPacientes, setListaPacientes] = useState<PacienteDTO[]>([]);
    const [listaMedicos, setListaMedicos] = useState<MedicoDTO[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erroCarregamento, setErroCarregamento] = useState<string | null>(null);
    const [tentativa, setTentativa] = useState(0);
    const [enviando, setEnviando] = useState(false);
    const [alerta, setAlerta] = useState<AlertaState | null>(null);

    const [formData, setFormData] = useState<FormState>(FORM_INICIAL);
    const [original, setOriginal] = useState<FormState | null>(null);

    useEffect(() => {
        let ativo = true;

        async function carregarDados() {
            setCarregando(true);
            setErroCarregamento(null);
            try {
                const [pacientes, medicos, consulta] = await Promise.all([
                    // Só o ADMIN escolhe o paciente; o paciente agenda para si mesmo
                    !ehPaciente && !modoEdicao ? PacienteRequests.obterListaDePacientes() : Promise.resolve([]),
                    MedicoRequests.obterListaDeMedicos(),
                    modoEdicao ? ConsultaRequest.obterConsultaPorId(idConsulta) : Promise.resolve(undefined)
                ]);
                if (!ativo) return;

                setListaPacientes(pacientes);
                setListaMedicos(medicos);

                if (consulta) {
                    const dados: FormState = {
                        idPaciente: consulta.paciente.idPaciente,
                        nomePaciente: consulta.paciente.nomePaciente,
                        idMedico: consulta.medico.idMedico,
                        dataHora: Utilitario.paraInputDataHora(consulta.dataHora),
                        status: consulta.status ?? 'Pendente',
                        modalidade: consulta.modalidade ?? 'Pessoalmente',
                        triagemSintomas: consulta.triagemSintomas,
                    };
                    setFormData(dados);
                    setOriginal(dados);
                }
            } catch (error) {
                if (ativo) setErroCarregamento(mensagemDoErro(error));
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        carregarDados();
        return () => { ativo = false; };
    }, [idConsulta, modoEdicao, ehPaciente, tentativa]);

    // Leva a tela até o aviso (ele fica no topo do formulário)
    useEffect(() => {
        if (alerta) window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [alerta]);

    // Regras de bloqueio por status (só na edição)
    const statusOriginal = original?.status;
    const somenteLeitura = modoEdicao && !Utilitario.consultaEditavel(statusOriginal);
    const confirmada = modoEdicao && statusOriginal === 'Confirmado';
    const bloqueiaAgenda = somenteLeitura || confirmada; // médico, data/hora e modalidade
    const opcoesStatus: StatusConsulta[] = modoEdicao
        ? Utilitario.transicoesPermitidas(statusOriginal)
        : ['Pendente', 'Confirmado'];

    // Não permite horário passado, exceto se a data não foi alterada na edição
    const dataAlterada = !modoEdicao || formData.dataHora !== original?.dataHora;
    const dataMinima = dataAlterada ? Utilitario.agoraParaInput() : undefined;

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'idPaciente' || name === 'idMedico' ? Number(value) : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setAlerta(null);

        const dataHoraIso = Utilitario.deInputDataHora(formData.dataHora);
        if (!dataHoraIso) {
            setAlerta({ variant: 'warning', title: 'Data inválida', message: 'Informe a data e a hora da consulta.' });
            return;
        }
        if (dataAlterada && new Date(dataHoraIso) < new Date()) {
            setAlerta({ variant: 'warning', title: 'Data inválida', message: 'Escolha uma data e hora no futuro.' });
            return;
        }
        if (formData.triagemSintomas.trim().length < 3) {
            setAlerta({ variant: 'warning', title: 'Triagem', message: 'Descreva os sintomas com pelo menos 3 caracteres.' });
            return;
        }

        const dados = {
            idMedico: formData.idMedico,
            dataHora: dataHoraIso,
            status: formData.status,
            modalidade: formData.modalidade,
            triagemSintomas: formData.triagemSintomas.trim(),
        };

        setEnviando(true);
        try {
            if (modoEdicao) {
                await ConsultaRequest.atualizarConsulta(idConsulta, dados);
            } else {
                await ConsultaRequest.enviarFormularioConsulta(
                    ehPaciente ? dados : { ...dados, idPaciente: formData.idPaciente }
                );
            }

            navigate("/lista/consulta", {
                state: {
                    alerta: {
                        variant: 'success',
                        title: modoEdicao ? "Consulta Atualizada" : "Consulta Agendada",
                        message: modoEdicao ? "Consulta atualizada com sucesso!" : "Consulta agendada com sucesso!",
                        type: 'toast',
                    }
                }
            });
        } catch (error) {
            setAlerta({
                variant: 'danger',
                title: modoEdicao ? 'Não foi possível atualizar' : 'Não foi possível agendar',
                message: mensagemDoErro(error),
            });
        } finally {
            setEnviando(false);
        }
    };

    if (carregando) {
        return (
            <main className={styles.detailsWrapper}>
                <p role="status">Carregando dados...</p>
            </main>
        );
    }

    if (erroCarregamento) {
        return (
            <main className={styles.detailsWrapper}>
                <div style={{ maxWidth: '800px', marginInline: 'auto' }}>
                    <AlertCard
                        variant="danger"
                        type="banner"
                        title="Erro ao carregar"
                        message={erroCarregamento}
                        actionLabel="Tentar novamente"
                        onAction={() => setTentativa(t => t + 1)}
                    />
                </div>
            </main>
        );
    }

    return (
        <main className={styles.detailsWrapper}>
            {alerta && (
                <div style={{ marginBottom: '1.25rem', maxWidth: '800px', marginInline: 'auto' }}>
                    <AlertCard
                        variant={alerta.variant}
                        type="banner"
                        title={alerta.title}
                        message={alerta.message}
                        onClose={() => setAlerta(null)}
                    />
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className={styles.cardContainer}>
                    <div className={styles.detailsCard}>
                        <div className={styles.cardContent}>

                            {/* Cabeçalho */}
                            <div className={styles.detailsHeader}>
                                <h2 className={styles.headerTitle}>
                                    {modoEdicao ? "Atualização de Consulta" : "Agendamento de Consulta"}
                                </h2>
                                <div className={styles.headerSubtitle}>
                                    <span>
                                        {modoEdicao
                                            ? "Altere os dados abaixo e salve as informações da consulta."
                                            : "Preencha os dados abaixo para agendar uma nova consulta."}
                                    </span>
                                </div>
                            </div>

                            {somenteLeitura && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <AlertCard
                                        variant="info"
                                        type="banner"
                                        message={`Esta consulta está ${Utilitario.textoDoStatus(statusOriginal).toLowerCase()} e não pode mais ser alterada.`}
                                    />
                                </div>
                            )}
                            {confirmada && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <AlertCard
                                        variant="info"
                                        type="banner"
                                        message="Consulta confirmada: médico, data/hora e modalidade não podem ser alterados. É possível concluir, cancelar ou ajustar a triagem."
                                    />
                                </div>
                            )}

                            <div className={styles.infoGrid}>

                                {/* Paciente */}
                                <div className={styles.infoSection}>
                                    <h3 className={styles.sectionTitle}>
                                        <i className="pi pi-user text-green-500 text-sm" aria-hidden="true"></i>
                                        {" "}Paciente
                                    </h3>

                                    <div className={styles.sectionText}>
                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="idPaciente">Paciente</label>
                                            {modoEdicao || ehPaciente ? (
                                                <input
                                                    id="idPaciente"
                                                    className={styles.fieldInput}
                                                    value={ehPaciente && !modoEdicao ? (usuario?.nome ?? 'Você') : formData.nomePaciente}
                                                    disabled
                                                    title="O paciente de uma consulta não pode ser alterado"
                                                />
                                            ) : (
                                                <select
                                                    id="idPaciente"
                                                    name="idPaciente"
                                                    required
                                                    value={formData.idPaciente || ""}
                                                    onChange={handleChange}
                                                    className={styles.fieldInput}
                                                >
                                                    <option value="">Selecione um paciente</option>
                                                    {listaPacientes.map((paciente) => (
                                                        <option key={paciente.idPaciente} value={paciente.idPaciente}>
                                                            {paciente.nome}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Médico */}
                                <div className={styles.infoSection}>
                                    <h3 className={styles.sectionTitle}>
                                        <i className="pi pi-briefcase text-orange-500 text-sm" aria-hidden="true"></i>
                                        {" "}Médico
                                    </h3>

                                    <div className={styles.sectionText}>
                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="idMedico">Médico</label>
                                            <select
                                                id="idMedico"
                                                name="idMedico"
                                                required
                                                disabled={bloqueiaAgenda}
                                                value={formData.idMedico || ""}
                                                onChange={handleChange}
                                                className={styles.fieldInput}
                                            >
                                                <option value="">Selecione um médico</option>
                                                {listaMedicos.map((medico) => (
                                                    <option key={medico.idMedico} value={medico.idMedico}>
                                                        {medico.nome} - {medico.especialidade}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Dados da Consulta */}
                                <div className={styles.infoSection}>
                                    <h3 className={styles.sectionTitle}>
                                        <i className="pi pi-calendar text-blue-500 text-sm" aria-hidden="true"></i>
                                        {" "}Dados da Consulta
                                    </h3>

                                    <div className={styles.sectionText}>
                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="dataHora">
                                                Data e Hora (duração de 30 minutos)
                                            </label>
                                            <input
                                                id="dataHora"
                                                type="datetime-local"
                                                name="dataHora"
                                                required
                                                disabled={bloqueiaAgenda}
                                                min={dataMinima}
                                                value={formData.dataHora}
                                                onChange={handleChange}
                                                className={styles.fieldInput}
                                            />
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="modalidade">Modalidade</label>
                                            <select
                                                id="modalidade"
                                                name="modalidade"
                                                disabled={bloqueiaAgenda}
                                                value={formData.modalidade}
                                                onChange={handleChange}
                                                className={styles.fieldInput}
                                            >
                                                <option value="Pessoalmente">Pessoalmente</option>
                                                <option value="Telemedicina">Telemedicina</option>
                                            </select>
                                        </div>

                                        {!ehPaciente && (
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.fieldLabel} htmlFor="status">Status</label>
                                                <select
                                                    id="status"
                                                    name="status"
                                                    disabled={somenteLeitura}
                                                    value={formData.status}
                                                    onChange={handleChange}
                                                    className={styles.fieldInput}
                                                >
                                                    {(somenteLeitura ? [formData.status] : opcoesStatus).map(status => (
                                                        <option key={status} value={status}>
                                                            {Utilitario.textoDoStatus(status)}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="triagemSintomas">
                                                Triagem de Sintomas ({formData.triagemSintomas.length}/{TAMANHO_MAX_TRIAGEM})
                                            </label>
                                            <textarea
                                                id="triagemSintomas"
                                                name="triagemSintomas"
                                                rows={5}
                                                required
                                                minLength={3}
                                                maxLength={TAMANHO_MAX_TRIAGEM}
                                                disabled={somenteLeitura}
                                                value={formData.triagemSintomas}
                                                onChange={handleChange}
                                                className={styles.fieldInput}
                                                placeholder="Descreva os sintomas do paciente"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Botões */}
                    <div className={styles.buttonGroup}>
                        {!somenteLeitura && (
                            <button type="submit" className={styles.buttonPrimary} disabled={enviando}>
                                {enviando
                                    ? "Salvando..."
                                    : modoEdicao ? "Atualizar Consulta" : "Agendar Consulta"}
                            </button>
                        )}

                        <button
                            type="button"
                            className={styles.buttonSecondary}
                            onClick={() => navigate("/lista/consulta")}
                        >
                            Voltar
                        </button>
                    </div>
                </div>
            </form>
        </main>
    );
}

export default FormConsulta;
