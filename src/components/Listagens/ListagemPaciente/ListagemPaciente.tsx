import { type JSX, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import PacienteRequests from "../../../fetch/PacienteRequest";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import { AlertCard, type AlertVariant } from "../../AlertCard";
import ConfirmacaoCard from "../../../components/ConfirmacaoCard/ConfirmacaoCard";
import Utilitario from "../../../utils/Utilitario";
import { useListaApi } from "../../../utils/useListaApi";
import Paginacao from "../../Paginacao/Paginacao";
import { usePaginacao } from "../../../utils/usePaginacao";
import "../../../styles/ListagensPadrao.css";

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
}

/** Fora do componente para ser estável (o hook busca de novo se ela mudar). */
const buscarLista = () => PacienteRequests.obterListaDePacientes();

function ListagemPacientes(): JSX.Element {
    const navigate = useNavigate();
    const location = useLocation();

    const { itens: pacientes, setItens: setPacientes, carregando, erro, recarregar: buscarPacientes } = useListaApi(buscarLista);
    const [busca, setBusca] = useState('');
    const [pacienteParaExcluir, setPacienteParaExcluir] = useState<{ id: number; nome: string } | null>(null);
    const [alerta, setAlerta] = useState<AlertaState | null>(
        (location.state as { alerta?: AlertaState })?.alerta || null
    );

    const handleRemoverPaciente = async () => {
        if (!pacienteParaExcluir) return;
        const { id } = pacienteParaExcluir;
        setPacienteParaExcluir(null);

        try {
            await PacienteRequests.removerPaciente(id);
            setAlerta({
                variant: "success",
                title: "Paciente removido",
                message: "O cadastro foi desativado e as consultas futuras foram canceladas.",
            });
            setPacientes(prev => prev.filter(paciente => paciente.idPaciente !== id));
        } catch (error) {
            setAlerta({ variant: "danger", title: "Erro de remoção", message: mensagemDoErro(error) });
        }
    };

    // Busca por nome ou CPF (com ou sem pontuação), ignorando acentos e maiúsculas
    const pacientesFiltrados = useMemo(() => pacientes.filter(paciente =>
        Utilitario.corresponde(busca, paciente.nome) ||
        (busca.replace(/\D/g, '') !== '' && paciente.cpf.includes(busca.replace(/\D/g, '')))
    ), [pacientes, busca]);

    // 10 por página; volta para a 1ª quando a busca ou os filtros mudam
    const paginacao = usePaginacao(pacientesFiltrados, busca);

    return (
        <div className="medflow-list-wrapper">
            <Navegacao />

            {alerta && (
                <AlertCard
                    variant={alerta.variant}
                    type="toast"
                    title={alerta.title}
                    message={alerta.message}
                    onClose={() => setAlerta(null)}
                />
            )}

            {pacienteParaExcluir && (
                <ConfirmacaoCard
                    titulo="Remover paciente?"
                    mensagem={`O cadastro de ${pacienteParaExcluir.nome} será desativado, o login dele será bloqueado e as consultas futuras serão canceladas.`}
                    rotuloConfirmar="Remover"
                    onCancelar={() => setPacienteParaExcluir(null)}
                    onConfirmar={handleRemoverPaciente}
                />
            )}

            <main className="main-content">
                <div className="page-header">
                    <h1>Pacientes Cadastrados</h1>
                    <Link to="/cadastro/paciente" className="btn-novo">
                        + Novo Paciente
                    </Link>
                </div>

                <div className="toolbar-busca" role="search">
                    <div className="campo-busca">
                        <label htmlFor="busca-paciente">Buscar paciente</label>
                        <input
                            id="busca-paciente"
                            type="search"
                            placeholder="Nome ou CPF"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>
                </div>

                {!carregando && !erro && (
                    <p className="contador-resultados" aria-live="polite">
                        {pacientesFiltrados.length} de {pacientes.length} paciente(s)
                    </p>
                )}

                <div className="table-container">
                    <table className="medflow-table">
                        <thead>
                            <tr>
                                <th>Paciente</th>
                                <th>CPF</th>
                                <th>Telefone</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {carregando ? (
                                <tr>
                                    <td colSpan={4} className="loading-state" role="status">Carregando pacientes...</td>
                                </tr>
                            ) : erro ? (
                                <tr>
                                    <td colSpan={4}>
                                        <div className="error-state">
                                            <div className="error-icon">⚠️</div>
                                            <div className="error-title">Não foi possível carregar os pacientes</div>
                                            <div className="error-message">{erro}</div>
                                            <button className="btn-retry" onClick={buscarPacientes}>Tentar Novamente</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : pacientesFiltrados.length > 0 ? (
                                paginacao.itensDaPagina.map((paciente) => (
                                    <tr key={paciente.idPaciente}>
                                        <td className="cel-titulo">
                                            <div className="item-box">
                                                <div className="avatar-icon" aria-hidden="true">
                                                    {paciente.nome.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-bold">{paciente.nome}</span>
                                            </div>
                                        </td>
                                        <td data-label="CPF">
                                            {/* Na lista o CPF aparece mascarado (LGPD); o completo fica nos detalhes */}
                                            <span className="info-tag" title="CPF completo nos detalhes do paciente">{Utilitario.mascararCpf(paciente.cpf)}</span>
                                        </td>
                                        <td data-label="Telefone">{paciente.telefone ? Utilitario.formatarTelefone(paciente.telefone) : "Não informado"}</td>
                                        <td className="cel-acoes">
                                            <div className="btn-group">
                                                <button className="btn-minimal primary" onClick={() => navigate(`/detalhes/paciente/${paciente.idPaciente}`)}>Detalhes</button>
                                                <button className="btn-minimal secondary" onClick={() => navigate(`/atualizar/paciente/${paciente.idPaciente}`)}>Atualizar</button>
                                                <button
                                                    className="btn-minimal danger"
                                                    onClick={() => paciente.idPaciente !== undefined && setPacienteParaExcluir({ id: paciente.idPaciente, nome: paciente.nome })}
                                                >
                                                    Remover
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="empty-state">
                                        {pacientes.length === 0 ? 'Nenhum paciente registrado.' : 'Nenhum paciente encontrado para a busca.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Paginacao paginacao={paginacao} />
            </main>

            <Rodape />
        </div>
    );
}

export default ListagemPacientes;
