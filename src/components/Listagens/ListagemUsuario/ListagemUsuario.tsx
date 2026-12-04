import { type JSX, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Tag } from "primereact/tag";
import type { UsuarioDTO } from "../../../dto/UsuarioDTO";
import UsuarioRequest from "../../../fetch/UsuarioRequest";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import { AlertCard, type AlertVariant } from "../../AlertCard";
import ConfirmacaoCard from "../../ConfirmacaoCard/ConfirmacaoCard";
import RedefinirSenhaCard from "../../RedefinirSenhaCard/RedefinirSenhaCard";
import Utilitario from "../../../utils/Utilitario";
import { nomeDoPerfil, usuarioLogado, type Perfil } from "../../../utils/sessao";
import "../../../styles/ListagensPadrao.css";

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
    type?: 'banner' | 'toast';
}

type FiltroSituacao = 'todos' | 'ativos' | 'inativos';

const COR_DO_PERFIL: Record<Perfil, 'info' | 'warning' | 'success'> = {
    ADMIN: 'warning',
    MEDICO: 'info',
    PACIENTE: 'success',
};

function ListagemUsuarios(): JSX.Element {
    const navigate = useNavigate();
    const location = useLocation();
    const idUsuarioLogado = usuarioLogado()?.idUsuario ?? null;

    const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [busca, setBusca] = useState('');
    const [filtroPerfil, setFiltroPerfil] = useState<Perfil | ''>('');
    const [filtroSituacao, setFiltroSituacao] = useState<FiltroSituacao>('todos');
    const [alerta, setAlerta] = useState<AlertaState | null>(
        (location.state as { alerta?: AlertaState })?.alerta || null
    );
    const [usuarioParaSituacao, setUsuarioParaSituacao] = useState<UsuarioDTO | null>(null);
    const [usuarioParaSenha, setUsuarioParaSenha] = useState<UsuarioDTO | null>(null);
    const [salvandoSenha, setSalvandoSenha] = useState(false);

    const buscarUsuarios = useCallback(async () => {
        setErro(null);
        setCarregando(true);
        try {
            setUsuarios(await UsuarioRequest.listar());
        } catch (error) {
            setErro(mensagemDoErro(error));
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- busca inicial dos dados da API
        buscarUsuarios();
    }, [buscarUsuarios]);

    const alterarSituacao = async () => {
        if (!usuarioParaSituacao) return;
        const { idUsuario, situacao } = usuarioParaSituacao;
        setUsuarioParaSituacao(null);

        try {
            const mensagem = await UsuarioRequest.alterarSituacao(idUsuario, !situacao);
            setAlerta({ variant: 'success', title: situacao ? 'Acesso desativado' : 'Acesso ativado', message: mensagem, type: 'toast' });
            buscarUsuarios();
        } catch (error) {
            setAlerta({ variant: 'danger', title: 'Não foi possível alterar', message: mensagemDoErro(error), type: 'toast' });
        }
    };

    const redefinirSenha = async (senha: string) => {
        if (!usuarioParaSenha) return;
        setSalvandoSenha(true);
        try {
            const mensagem = await UsuarioRequest.redefinirSenha(usuarioParaSenha.idUsuario, senha);
            setAlerta({ variant: 'success', title: 'Senha redefinida', message: `${mensagem} Repasse a nova senha para ${usuarioParaSenha.email}.`, type: 'toast' });
            setUsuarioParaSenha(null);
        } catch (error) {
            setAlerta({ variant: 'danger', title: 'Não foi possível redefinir', message: mensagemDoErro(error), type: 'toast' });
        } finally {
            setSalvandoSenha(false);
        }
    };

    // Busca por nome ou e-mail + filtros de perfil e situação
    const usuariosFiltrados = useMemo(() => usuarios.filter(usuario =>
        Utilitario.corresponde(busca, usuario.nome, usuario.email)
        && (!filtroPerfil || usuario.role === filtroPerfil)
        && (filtroSituacao === 'todos' || usuario.situacao === (filtroSituacao === 'ativos'))
    ), [usuarios, busca, filtroPerfil, filtroSituacao]);

    return (
        <div className="medflow-list-wrapper">
            <Navegacao />

            {usuarioParaSituacao && (
                <ConfirmacaoCard
                    titulo={usuarioParaSituacao.situacao ? 'Desativar acesso?' : 'Ativar acesso?'}
                    mensagem={usuarioParaSituacao.situacao
                        ? `${usuarioParaSituacao.email} não conseguirá mais entrar no sistema. O cadastro e o histórico continuam guardados.`
                        : `${usuarioParaSituacao.email} voltará a conseguir entrar no sistema.`}
                    rotuloConfirmar={usuarioParaSituacao.situacao ? 'Desativar' : 'Ativar'}
                    onCancelar={() => setUsuarioParaSituacao(null)}
                    onConfirmar={alterarSituacao}
                />
            )}

            {usuarioParaSenha && (
                <RedefinirSenhaCard
                    usuario={usuarioParaSenha.email}
                    salvando={salvandoSenha}
                    onCancelar={() => setUsuarioParaSenha(null)}
                    onConfirmar={redefinirSenha}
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
                    <h1>Usuários</h1>
                    <Link to="/cadastro/usuario" className="btn-novo">
                        + Novo Usuário
                    </Link>
                </div>

                <div className="toolbar-busca" role="search">
                    <div className="campo-busca">
                        <label htmlFor="busca-usuario">Buscar</label>
                        <input
                            id="busca-usuario"
                            type="search"
                            placeholder="Nome ou e-mail"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>
                    <div className="campo-busca estreito">
                        <label htmlFor="filtro-perfil">Perfil</label>
                        <select id="filtro-perfil" value={filtroPerfil} onChange={(e) => setFiltroPerfil(e.target.value as Perfil | '')}>
                            <option value="">Todos</option>
                            <option value="ADMIN">Administrador</option>
                            <option value="MEDICO">Médico</option>
                            <option value="PACIENTE">Paciente</option>
                        </select>
                    </div>
                    <div className="campo-busca estreito">
                        <label htmlFor="filtro-situacao">Situação</label>
                        <select id="filtro-situacao" value={filtroSituacao} onChange={(e) => setFiltroSituacao(e.target.value as FiltroSituacao)}>
                            <option value="todos">Todos</option>
                            <option value="ativos">Ativos</option>
                            <option value="inativos">Inativos</option>
                        </select>
                    </div>
                </div>

                {!carregando && !erro && (
                    <p className="contador-resultados" aria-live="polite">
                        {usuariosFiltrados.length} de {usuarios.length} usuário(s)
                    </p>
                )}

                <div className="table-container">
                    <table className="medflow-table">
                        <thead>
                            <tr>
                                <th>Usuário</th>
                                <th>Perfil</th>
                                <th>Situação</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {carregando ? (
                                <tr>
                                    <td colSpan={4} className="loading-state" role="status">Carregando usuários...</td>
                                </tr>
                            ) : erro ? (
                                <tr>
                                    <td colSpan={4}>
                                        <div className="error-state">
                                            <div className="error-icon">⚠️</div>
                                            <div className="error-title">Não foi possível carregar os usuários</div>
                                            <div className="error-message">{erro}</div>
                                            <button className="btn-retry" onClick={buscarUsuarios}>Tentar Novamente</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : usuariosFiltrados.length > 0 ? (
                                usuariosFiltrados.map((usuario) => {
                                    const ehVoce = usuario.idUsuario === idUsuarioLogado;
                                    return (
                                        <tr key={usuario.idUsuario}>
                                            <td>
                                                <div className="item-box">
                                                    <div className="avatar-icon" aria-hidden="true">
                                                        {usuario.nome.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="text-bold">{usuario.nome}{ehVoce && ' (você)'}</span>
                                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{usuario.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <Tag className="status-tag" value={nomeDoPerfil(usuario.role)} severity={COR_DO_PERFIL[usuario.role]} />
                                            </td>
                                            <td>
                                                <Tag
                                                    className="status-tag"
                                                    value={usuario.situacao ? 'Ativo' : 'Inativo'}
                                                    severity={usuario.situacao ? 'success' : 'danger'}
                                                />
                                            </td>
                                            <td>
                                                <div className="btn-group">
                                                    <button className="btn-minimal secondary" onClick={() => navigate(`/atualizar/usuario/${usuario.idUsuario}`)}>Editar</button>
                                                    <button className="btn-minimal primary" onClick={() => setUsuarioParaSenha(usuario)}>Redefinir senha</button>
                                                    {!ehVoce && (
                                                        <button
                                                            className={`btn-minimal ${usuario.situacao ? 'danger' : 'primary'}`}
                                                            onClick={() => setUsuarioParaSituacao(usuario)}
                                                        >
                                                            {usuario.situacao ? 'Desativar' : 'Ativar'}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={4} className="empty-state">
                                        {usuarios.length === 0 ? 'Nenhum usuário cadastrado.' : 'Nenhum usuário encontrado para a busca.'}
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

export default ListagemUsuarios;
