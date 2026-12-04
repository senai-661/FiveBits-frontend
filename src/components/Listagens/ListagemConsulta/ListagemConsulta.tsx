import { type JSX, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Tag } from "primereact/tag";
import type { ConsultaDTO, StatusConsulta } from "../../../dto/ConsultaDTO";
import ConsultaRequest from "../../../fetch/ConsultaRequest";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import { AlertCard, type AlertVariant } from "../../AlertCard";
import ConfirmacaoCard from "../../ConfirmacaoCard/ConfirmacaoCard";
import Utilitario from "../../../utils/Utilitario";
import { usuarioLogado } from "../../../utils/sessao";
import "../../../styles/ListagensPadrao.css";

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
    type?: 'banner' | 'toast';
}

const STATUS_FILTRO: Array<StatusConsulta | ''> = ['', 'Pendente', 'Confirmado', 'Concluido', 'Cancelado'];

function ListagemConsultas(): JSX.Element {
    const navigate = useNavigate();
    const location = useLocation();
    const usuario = usuarioLogado();
    const perfil = usuario?.role;

    const [consultas, setConsultas] = useState<ConsultaDTO[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [busca, setBusca] = useState('');
    const [filtroStatus, setFiltroStatus] = useState<StatusConsulta | ''>('');

    const initialAlerta = (location.state as { alerta?: AlertaState })?.alerta || null;
    const [alerta, setAlerta] = useState<AlertaState | null>(initialAlerta);
    const [consultaParaCancelar, setConsultaParaCancelar] = useState<number | null>(null);

    const buscarConsultas = useCallback(async () => {
        setErro(null);
        setCarregando(true);
        try {
            setConsultas(await ConsultaRequest.obterListaDeConsultas());
        } catch (error) {
            setErro(mensagemDoErro(error));
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- busca inicial dos dados da API
        buscarConsultas();
    }, [buscarConsultas]);

    const cancelarConsulta = async () => {
        if (consultaParaCancelar === null) return;
        const id = consultaParaCancelar;
        setConsultaParaCancelar(null);

        try {
            await ConsultaRequest.deletarConsulta(id);
            setAlerta({
                variant: 'success',
                title: 'Consulta Cancelada',
                message: 'A consulta foi cancelada e continua no histórico.',
                type: 'toast',
            });
            buscarConsultas();
        } catch (error) {
            setAlerta({
                variant: 'danger',
                title: 'Não foi possível cancelar',
                message: mensagemDoErro(error),
                type: 'toast',
            });
        }
    };

    // Busca por paciente, médico ou especialidade + filtro de status
    const consultasFiltradas = useMemo(() => consultas.filter(consulta =>
        (!filtroStatus || consulta.status === filtroStatus) &&
        Utilitario.corresponde(
            busca,
            consulta.paciente.nomePaciente,
            consulta.medico.nomeMedico,
            consulta.medico.especialidade
        )
    ), [consultas, busca, filtroStatus]);

    // O que cada perfil pode fazer em cada consulta
    const podeEditar = (c: ConsultaDTO) => perfil === 'ADMIN' && Utilitario.consultaEditavel(c.status);
    const podeCancelar = (c: ConsultaDTO) =>
        (perfil === 'ADMIN' && Utilitario.consultaEditavel(c.status)) ||
        (perfil === 'PACIENTE' && c.status === 'Pendente');
    const podeAgendar = perfil === 'ADMIN' || perfil === 'PACIENTE';

    const titulo = perfil === 'MEDICO' ? 'Minha Agenda' : perfil === 'PACIENTE' ? 'Minhas Consultas' : 'Agenda de Consultas';
    const mostraPaciente = perfil !== 'PACIENTE';
    const mostraMedico = perfil !== 'MEDICO';
    const totalColunas = 4 + (mostraPaciente ? 1 : 0) + (mostraMedico ? 1 : 0);

    return (
        <div className="medflow-list-wrapper">
            <Navegacao />

            {consultaParaCancelar !== null && (
                <ConfirmacaoCard
                    titulo="Cancelar consulta?"
                    mensagem="A consulta será marcada como cancelada e o horário ficará livre. Ela continua no histórico."
                    rotuloConfirmar="Cancelar consulta"
                    onCancelar={() => setConsultaParaCancelar(null)}
                    onConfirmar={cancelarConsulta}
                />
            )}

            {alerta && (
                <AlertCard
                    variant={alerta.variant}
                    type={alerta.type || 'toast'}
                    title={alerta.title}
                    message={alerta.message}
                    onClose={() => setAlerta(null)}
                />
            )}

            <main className="main-content">
                <div className="page-header">
                    <h1>{titulo}</h1>
                    {podeAgendar && (
                        <Link to="/cadastro/consulta" className="btn-novo">
                            + Nova Consulta
                        </Link>
                    )}
                </div>

                <div className="toolbar-busca" role="search">
                    <div className="campo-busca">
                        <label htmlFor="busca-consulta">Buscar</label>
                        <input
                            id="busca-consulta"
                            type="search"
                            placeholder={mostraPaciente ? "Paciente, médico ou especialidade" : "Médico ou especialidade"}
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>
                    <div className="campo-busca estreito">
                        <label htmlFor="filtro-status">Status</label>
                        <select
                            id="filtro-status"
                            value={filtroStatus}
                            onChange={(e) => setFiltroStatus(e.target.value as StatusConsulta | '')}
                        >
                            {STATUS_FILTRO.map(status => (
                                <option key={status} value={status}>
                                    {status ? Utilitario.textoDoStatus(status) : 'Todos'}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {!carregando && !erro && (
                    <p className="contador-resultados" aria-live="polite">
                        {consultasFiltradas.length} de {consultas.length} consulta(s)
                    </p>
                )}

                <div className="table-container">
                    <table className="medflow-table">
                        <thead>
                            <tr>
                                <th>Data / Hora</th>
                                {mostraPaciente && <th>Paciente</th>}
                                {mostraMedico && <th>Médico</th>}
                                <th>Status</th>
                                <th>Triagem</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {carregando ? (
                                <tr>
                                    <td colSpan={totalColunas} className="loading-state" role="status">
                                        Carregando consultas...
                                    </td>
                                </tr>
                            ) : erro ? (
                                <tr>
                                    <td colSpan={totalColunas}>
                                        <div className="error-state">
                                            <div className="error-icon">⚠️</div>
                                            <div className="error-title">Não foi possível carregar as consultas</div>
                                            <div className="error-message">{erro}</div>
                                            <button className="btn-retry" onClick={buscarConsultas}>Tentar Novamente</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : consultasFiltradas.length > 0 ? (
                                consultasFiltradas.map((consulta) => {
                                    const { data, hora } = Utilitario.formatarDataHora(consulta.dataHora);
                                    return (
                                        <tr key={consulta.idConsulta}>
                                            <td>
                                                <div className="text-bold">{data}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>às {hora}</div>
                                            </td>
                                            {mostraPaciente && <td>{consulta.paciente.nomePaciente}</td>}
                                            {mostraMedico && (
                                                <td>
                                                    <div>{consulta.medico.nomeMedico}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{consulta.medico.especialidade}</div>
                                                </td>
                                            )}
                                            <td>
                                                <Tag
                                                    className="status-tag"
                                                    value={Utilitario.textoDoStatus(consulta.status)}
                                                    severity={Utilitario.corDoStatus(consulta.status)}
                                                />
                                            </td>
                                            <td>
                                                <div
                                                    title={consulta.triagemSintomas}
                                                    style={{
                                                        fontSize: '0.85rem',
                                                        color: 'var(--text-muted)',
                                                        maxWidth: '180px',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis'
                                                    }}
                                                >
                                                    {consulta.triagemSintomas}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="btn-group">
                                                    <button className="btn-minimal primary" onClick={() => navigate(`/detalhes/consulta/${consulta.idConsulta}`)}>
                                                        Detalhes
                                                    </button>
                                                    {podeEditar(consulta) && (
                                                        <button className="btn-minimal secondary" onClick={() => navigate(`/atualizar/consulta/${consulta.idConsulta}`)}>
                                                            Atualizar
                                                        </button>
                                                    )}
                                                    {podeCancelar(consulta) && consulta.idConsulta !== undefined && (
                                                        <button className="btn-minimal danger" onClick={() => setConsultaParaCancelar(consulta.idConsulta!)}>
                                                            Cancelar
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={totalColunas} className="empty-state">
                                        {consultas.length === 0 ? 'Nenhuma consulta agendada.' : 'Nenhuma consulta encontrada para a busca.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main>

            <Rodape />
        </div>
    );
}

export default ListagemConsultas;
