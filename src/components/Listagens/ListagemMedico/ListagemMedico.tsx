import { type JSX, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import MedicoRequests from "../../../fetch/MedicoRequest";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import { AlertCard, type AlertVariant } from "../../AlertCard";
import ConfirmacaoCard from "../../ConfirmacaoCard/ConfirmacaoCard";
import Utilitario from "../../../utils/Utilitario";
import { useListaApi } from "../../../utils/useListaApi";
import Paginacao from "../../Paginacao/Paginacao";
import { usePaginacao } from "../../../utils/usePaginacao";
import "../../../styles/ListagensPadrao.css";

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
    type?: 'banner' | 'toast';
}

/** Fora do componente para ser estável (o hook busca de novo se ela mudar). */
const buscarLista = () => MedicoRequests.obterListaDeMedicos();

function ListagemMedicos(): JSX.Element {
    const navigate = useNavigate();
    const location = useLocation();

    const { itens: medicos, carregando, erro, recarregar: buscarMedicos } = useListaApi(buscarLista);
    const [busca, setBusca] = useState('');
    const [alerta, setAlerta] = useState<AlertaState | null>(
        (location.state as { alerta?: AlertaState })?.alerta || null
    );
    const [medicoParaExcluir, setMedicoParaExcluir] = useState<{ id: number; nome: string } | null>(null);

    const deletarMedico = async () => {
        if (!medicoParaExcluir) return;
        const { id } = medicoParaExcluir;
        setMedicoParaExcluir(null);

        try {
            await MedicoRequests.deletarMedico(id);
            setAlerta({
                variant: 'success',
                title: 'Médico Removido',
                message: 'O cadastro foi desativado e as consultas futuras foram canceladas.',
                type: 'toast',
            });
            buscarMedicos();
        } catch (error) {
            setAlerta({ variant: 'danger', title: 'Erro de Remoção', message: mensagemDoErro(error), type: 'toast' });
        }
    };

    // Busca por nome, especialidade ou CRM
    const medicosFiltrados = useMemo(() => medicos.filter(medico =>
        Utilitario.corresponde(busca, medico.nome, medico.especialidade, medico.crm)
    ), [medicos, busca]);

    // 10 por página; volta para a 1ª quando a busca ou os filtros mudam
    const paginacao = usePaginacao(medicosFiltrados, busca);

    return (
        <div className="medflow-list-wrapper">
            <Navegacao />

            {medicoParaExcluir && (
                <ConfirmacaoCard
                    titulo="Remover médico?"
                    mensagem={`O cadastro de ${medicoParaExcluir.nome} será desativado, o login será bloqueado e as consultas futuras serão canceladas.`}
                    rotuloConfirmar="Remover"
                    onCancelar={() => setMedicoParaExcluir(null)}
                    onConfirmar={deletarMedico}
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
                    <h1>Corpo Clínico</h1>
                    <Link to="/cadastro/medico" className="btn-novo">
                        + Novo Médico
                    </Link>
                </div>

                <div className="toolbar-busca" role="search">
                    <div className="campo-busca">
                        <label htmlFor="busca-medico">Buscar médico</label>
                        <input
                            id="busca-medico"
                            type="search"
                            placeholder="Nome, especialidade ou CRM"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>
                </div>

                {!carregando && !erro && (
                    <p className="contador-resultados" aria-live="polite">
                        {medicosFiltrados.length} de {medicos.length} médico(s)
                    </p>
                )}

                <div className="table-container">
                    <table className="medflow-table">
                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>Especialidade</th>
                                <th>Valor da Consulta</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {carregando ? (
                                <tr>
                                    <td colSpan={4} className="loading-state" role="status">Carregando médicos...</td>
                                </tr>
                            ) : erro ? (
                                <tr>
                                    <td colSpan={4}>
                                        <div className="error-state">
                                            <div className="error-icon">⚠️</div>
                                            <div className="error-title">Não foi possível carregar os médicos</div>
                                            <div className="error-message">{erro}</div>
                                            <button className="btn-retry" onClick={buscarMedicos}>Tentar Novamente</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : medicosFiltrados.length > 0 ? (
                                paginacao.itensDaPagina.map((medico) => (
                                    <tr key={medico.idMedico}>
                                        <td className="cel-titulo">
                                            <div className="item-box">
                                                <div className="avatar-icon" aria-hidden="true">
                                                    {medico.nome.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <span className="text-bold">{medico.nome}</span>
                                                    <div className="texto-secundario">CRM {Utilitario.formatarCrm(medico.crm)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td data-label="Especialidade">{medico.especialidade}</td>
                                        <td data-label="Valor">
                                            <span className="money-tag">
                                                {Utilitario.formatarParaReal(medico.valorConsulta)}
                                            </span>
                                        </td>
                                        <td className="cel-acoes">
                                            <div className="btn-group">
                                                <button className="btn-minimal primary" onClick={() => navigate(`/detalhes/medico/${medico.idMedico}`)}>Detalhes</button>
                                                <button className="btn-minimal secondary" onClick={() => navigate(`/atualizar/medico/${medico.idMedico}`)}>Atualizar</button>
                                                <button className="btn-minimal danger" onClick={() => setMedicoParaExcluir({ id: medico.idMedico, nome: medico.nome })}>Remover</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="empty-state">
                                        {medicos.length === 0 ? 'Nenhum médico cadastrado.' : 'Nenhum médico encontrado para a busca.'}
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

export default ListagemMedicos;
