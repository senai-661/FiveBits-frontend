import { useEffect, useState, type JSX } from "react";
import { Card } from "primereact/card";
import { Skeleton } from "primereact/skeleton";
import { Tag } from "primereact/tag";
import { Divider } from "primereact/divider";
import { Message } from "primereact/message";
import ConsultaRequests from "../../../fetch/ConsultaRequest.ts";
import type { ConsultaDTO, StatusConsulta } from "../../../dto/ConsultaDTO";
import { useNavigate } from "react-router-dom";
import Utilitario from "../../../utils/Utilitario";
import { usuarioLogado, type Perfil } from "../../../utils/sessao";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import { AlertCard } from "../../AlertCard";
import ConfirmacaoCard from "../../ConfirmacaoCard/ConfirmacaoCard";
import styles from "../../../styles/DetalhesPadrao.module.css";

const ROTULO_ACAO: Record<StatusConsulta, string> = {
    Pendente: 'Voltar para pendente',
    Confirmado: 'Confirmar',
    Concluido: 'Concluir',
    Cancelado: 'Cancelar',
};

/**
 * Botões de status que o perfil pode usar, de acordo com o status atual
 * (mesmas regras da procedure sp_atualizar_consulta).
 */
function acoesPermitidas(status: StatusConsulta | undefined, dataHora: string, perfil: Perfil | undefined): StatusConsulta[] {
    if (perfil === 'PACIENTE') return status === 'Pendente' ? ['Cancelado'] : [];
    if (perfil !== 'ADMIN' && perfil !== 'MEDICO') return [];

    const jaPassou = new Date(dataHora) <= new Date();
    return Utilitario.transicoesPermitidas(status)
        .filter(s => s !== status && s !== 'Pendente')
        .filter(s => s !== 'Concluido' || jaPassou); // só conclui depois do horário
}

interface DetalhesConsultaProps {
    id_consulta: number;
}

/**
 * Componente que exibe os detalhes de uma consulta.
 * Faz a consulta à API com base no ID fornecido e monta a visualização.
 */
function DetalhesConsulta({ id_consulta }: DetalhesConsultaProps): JSX.Element {
    const [consulta, setConsulta] = useState<ConsultaDTO | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const perfil = usuarioLogado()?.role;
    const [recarregar, setRecarregar] = useState(0);
    const [acao, setAcao] = useState<StatusConsulta | null>(null);
    const [salvando, setSalvando] = useState(false);
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    useEffect(() => {
        async function buscarDados() {
            setLoading(true);
            setError(null);

            try {
                const dados = await ConsultaRequests.obterConsultaPorId(id_consulta);
                if (dados) {
                    setConsulta(dados);
                } else {
                    setError("Consulta não encontrada.");
                }
            } catch (err) {
                setError(mensagemDoErro(err));
            } finally {
                setLoading(false);
            }
        }

        buscarDados();
    }, [id_consulta, recarregar]);

    /**
     * Muda o status da consulta (confirmar, concluir, cancelar).
     * Paciente cancela pelo DELETE (só pendentes); médico e admin usam o PUT com o novo status.
     */
    async function alterarStatus(novoStatus: StatusConsulta) {
        if (!consulta?.idConsulta) return;
        setAcao(null);
        setSalvando(true);
        setErroAcao(null);
        try {
            if (novoStatus === 'Cancelado' && perfil === 'PACIENTE') {
                await ConsultaRequests.deletarConsulta(consulta.idConsulta);
            } else {
                await ConsultaRequests.atualizarConsulta(consulta.idConsulta, { status: novoStatus });
            }
            setRecarregar(n => n + 1);
        } catch (err) {
            setErroAcao(mensagemDoErro(err));
        } finally {
            setSalvando(false);
        }
    }

    if (loading) {
        return (
            <div className={styles.skeletonWrapper}>
                <Card className={styles.skeletonCard}>
                    <div className="flex flex-col gap-4 p-6">
                        <div className="flex items-center gap-4">
                            <Skeleton shape="circle" size="4rem"></Skeleton>
                            <div className="flex-1">
                                <Skeleton width="60%" height="2rem" className="mb-2"></Skeleton>
                                <Skeleton width="40%"></Skeleton>
                            </div>
                        </div>
                        <Divider />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i}>
                                    <Skeleton width="30%" className="mb-2"></Skeleton>
                                    <Skeleton width="80%" height="1.5rem"></Skeleton>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>
        );
    }

    if (error || !consulta) {
        return (
            <div className={styles.errorWrapper}>
                <Message severity="error" text={error || "Erro desconhecido."} />
            </div>
        );
    }

    return (
        <main className={styles.detailsWrapper}>
            <div className={styles.cardContainer}>
                <Card className={styles.detailsCard}>
                    <div className={styles.cardContent}>
                        <div className={styles.detailsHeader}>
                            <h2 className={styles.headerTitle}>Consulta #{consulta.idConsulta}</h2>
                            <div className={styles.headerSubtitle}>
                                <span>Status da Consulta</span>
                                <Tag value={Utilitario.textoDoStatus(consulta.status)} severity={Utilitario.corDoStatus(consulta.status)} className="px-3 py-1 text-sm font-semibold" />
                            </div>
                        </div>

                        <Divider className="my-3" />

                        <div className={styles.infoGrid}>
                            <div className={styles.infoSection}>
                                <h3 className={styles.sectionTitle}>
                                    <i className="pi pi-user text-blue-500 text-sm"></i> Dados do Paciente
                                </h3>
                                <div className={styles.sectionText}>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Nome</span>
                                        <span className={styles.fieldValue}>{consulta.paciente.nomePaciente}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>CPF</span>
                                        <span className={styles.fieldValue}>{Utilitario.formatarCpf(consulta.paciente.cpf)}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Telefone</span>
                                        <span className={styles.fieldValue}>{consulta.paciente.telefone ?? "Não informado"}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Data de Nascimento</span>
                                        <span className={styles.fieldValue}>{Utilitario.formatarData(consulta.paciente.dataNascimento)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.infoSection}>
                                <h3 className={styles.sectionTitle}>
                                    <i className="pi pi-briefcase text-orange-500 text-sm"></i> Dados do Médico
                                </h3>
                                <div className={styles.sectionText}>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Nome</span>
                                        <span className={styles.fieldValue}>{consulta.medico.nomeMedico}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>CRM</span>
                                        <span className={styles.fieldValue}>{Utilitario.formatarCrm(consulta.medico.crm)}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Especialidade</span>
                                        <span className={styles.fieldValue}>{consulta.medico.especialidade}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Valor da Consulta</span>
                                        <span className={styles.fieldValue}>{consulta.medico.valorConsulta.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.infoSection}>
                                <h3 className={styles.sectionTitle}>
                                    <i className="pi pi-calendar text-green-500 text-sm"></i> Data e Modalidade
                                </h3>
                                <div className={styles.sectionText}>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Data e Hora</span>
                                        <span className={styles.fieldValue}>{Utilitario.formatarDataHora(consulta.dataHora).data} às {Utilitario.formatarDataHora(consulta.dataHora).hora}</span>
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Modalidade</span>
                                        <span className={styles.fieldValue}>{consulta.modalidade ?? "Não informada"}</span>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.infoSection}>
                                <h3 className={styles.sectionTitle}>
                                    <i className="pi pi-heart text-red-500 text-sm"></i> Triagem
                                </h3>
                                <div className={styles.sectionText}>
                                    <div className={styles.fieldGroup}>
                                        <span className={styles.fieldLabel}>Sintomas</span>
                                        <span className={styles.fieldValue}>{consulta.triagemSintomas}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {erroAcao && (
                    <div style={{ marginTop: '1rem' }}>
                        <AlertCard
                            variant="danger"
                            type="banner"
                            title="Não foi possível alterar o status"
                            message={erroAcao}
                            onClose={() => setErroAcao(null)}
                        />
                    </div>
                )}

                {acao && (
                    <ConfirmacaoCard
                        titulo={`${ROTULO_ACAO[acao]} consulta?`}
                        mensagem={acao === 'Cancelado'
                            ? 'A consulta será marcada como cancelada e o horário ficará livre.'
                            : `O status da consulta passará para "${Utilitario.textoDoStatus(acao)}".`}
                        rotuloConfirmar={`${ROTULO_ACAO[acao]} consulta`}
                        onCancelar={() => setAcao(null)}
                        onConfirmar={() => alterarStatus(acao)}
                    />
                )}

                <div className={styles.buttonGroup}>
                    {acoesPermitidas(consulta.status, consulta.dataHora, perfil).map(status => (
                        <button
                            key={status}
                            className={status === 'Cancelado' ? styles.buttonSecondary : styles.buttonPrimary}
                            disabled={salvando}
                            onClick={() => setAcao(status)}
                        >
                            {ROTULO_ACAO[status]}
                        </button>
                    ))}
                    {perfil === 'ADMIN' && Utilitario.consultaEditavel(consulta.status) && (
                        <button
                            className={styles.buttonPrimary}
                            onClick={() => navigate(`/atualizar/consulta/${consulta.idConsulta}`)}
                        >
                            Editar Consulta
                        </button>
                    )}
                    <button
                        className={styles.buttonSecondary}
                        onClick={() => navigate(`/lista/consulta`)}
                    >
                        Voltar
                    </button>
                </div>
            </div>
        </main>
    );
}

export default DetalhesConsulta;