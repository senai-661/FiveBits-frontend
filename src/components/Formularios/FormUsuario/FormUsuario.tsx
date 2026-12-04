import { useEffect, useMemo, useState, type JSX } from "react";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { useNavigate } from "react-router-dom";
import UsuarioRequest from "../../../fetch/UsuarioRequest";
import MedicoRequests from "../../../fetch/MedicoRequest";
import PacienteRequests from "../../../fetch/PacienteRequest";
import { mensagemDoErro } from "../../../fetch/apiFetch";
import type { UsuarioDTO, UsuarioFormDTO } from "../../../dto/UsuarioDTO";
import type { MedicoDTO } from "../../../dto/MedicoDTO";
import type { PacienteDTO } from "../../../dto/PacienteDTO";
import Utilitario from "../../../utils/Utilitario";
import { usuarioLogado, type Perfil } from "../../../utils/sessao";
import { AlertCard, type AlertVariant } from "../../AlertCard";
import styles from "../../../styles/DetalhesPadrao.module.css";

interface FormUsuarioProps {
    /** Informado = edição; ausente = cadastro */
    idUsuario?: number;
}

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
}

interface FormState {
    email: string;
    role: Perfil | '';
    idMedico: string;
    idPaciente: string;
    senha: string;
    confirmarSenha: string;
}

/**
 * Cadastro e edição de usuários (logins) — só ADMIN.
 * O perfil define o vínculo: MÉDICO escolhe um médico, PACIENTE escolhe um paciente.
 * Só aparecem médicos/pacientes que ainda não têm login (além do vínculo atual, na edição).
 * A senha é definida no cadastro; depois, só pelo "Redefinir senha" da listagem.
 */
function FormUsuario({ idUsuario }: FormUsuarioProps): JSX.Element {
    const navigate = useNavigate();
    const modoEdicao = idUsuario !== undefined;
    const editandoASiMesmo = modoEdicao && idUsuario === usuarioLogado()?.idUsuario;

    const [formData, setFormData] = useState<FormState>({
        email: '', role: '', idMedico: '', idPaciente: '', senha: '', confirmarSenha: '',
    });
    const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
    const [medicos, setMedicos] = useState<MedicoDTO[]>([]);
    const [pacientes, setPacientes] = useState<PacienteDTO[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [alerta, setAlerta] = useState<AlertaState | null>(null);

    // Carrega as listas para os selects (e o usuário, na edição)
    useEffect(() => {
        async function carregar() {
            try {
                const [listaUsuarios, listaMedicos, listaPacientes] = await Promise.all([
                    UsuarioRequest.listar(),
                    MedicoRequests.obterListaDeMedicos(),
                    PacienteRequests.obterListaDePacientes(),
                ]);
                setUsuarios(listaUsuarios);
                setMedicos(listaMedicos);
                setPacientes(listaPacientes);

                if (idUsuario !== undefined) {
                    const usuario = listaUsuarios.find((u) => u.idUsuario === idUsuario);
                    if (!usuario) {
                        setAlerta({ variant: 'danger', title: 'Não encontrado', message: 'Usuário não encontrado.' });
                        return;
                    }
                    setFormData((atual) => ({
                        ...atual,
                        email: usuario.email,
                        role: usuario.role,
                        idMedico: usuario.idMedico?.toString() ?? '',
                        idPaciente: usuario.idPaciente?.toString() ?? '',
                    }));
                }
            } catch (error) {
                setAlerta({ variant: 'danger', title: 'Erro de carregamento', message: mensagemDoErro(error) });
            } finally {
                setCarregando(false);
            }
        }
        carregar();
    }, [idUsuario]);

    // Leva a tela até o aviso (ele fica no topo do formulário)
    useEffect(() => {
        if (alerta) window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [alerta]);

    // Médicos/pacientes que ainda não têm login (o vínculo do próprio usuário continua disponível)
    const medicosLivres = useMemo(() => medicos.filter((medico) =>
        !usuarios.some((u) => u.idMedico === medico.idMedico && u.idUsuario !== idUsuario)
    ), [medicos, usuarios, idUsuario]);

    const pacientesLivres = useMemo(() => pacientes.filter((paciente) =>
        !usuarios.some((u) => u.idPaciente === paciente.idPaciente && u.idUsuario !== idUsuario)
    ), [pacientes, usuarios, idUsuario]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((atual) => ({ ...atual, [name]: value }));
    };

    /** Validação no front (as mesmas regras existem no back-end e no banco). */
    const validar = (): string | null => {
        if (!Utilitario.validarEmail(formData.email.trim())) return 'Informe um e-mail válido.';
        if (!formData.role) return 'Selecione o perfil do usuário.';
        if (formData.role === 'MEDICO' && !formData.idMedico) return 'Selecione o médico vinculado.';
        if (formData.role === 'PACIENTE' && !formData.idPaciente) return 'Selecione o paciente vinculado.';
        if (!modoEdicao) {
            return Utilitario.validarSenha(formData.senha)
                ?? (formData.senha !== formData.confirmarSenha ? 'As senhas não conferem.' : null);
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setAlerta(null);

        const erro = validar();
        if (erro) {
            setAlerta({ variant: 'warning', title: 'Confira os dados', message: erro });
            return;
        }

        const role = formData.role as Perfil;
        const dados: UsuarioFormDTO = {
            email: formData.email.trim().toLowerCase(),
            role,
            idMedico: role === 'MEDICO' ? Number(formData.idMedico) : null,
            idPaciente: role === 'PACIENTE' ? Number(formData.idPaciente) : null,
            ...(modoEdicao ? {} : { senha: formData.senha }),
        };

        setSalvando(true);
        try {
            const mensagem = idUsuario !== undefined
                ? await UsuarioRequest.atualizar(idUsuario, dados)
                : await UsuarioRequest.cadastrar(dados);
            navigate('/lista/usuario', {
                state: {
                    alerta: {
                        variant: 'success',
                        title: modoEdicao ? 'Usuário atualizado' : 'Usuário cadastrado',
                        message: mensagem,
                        type: 'toast',
                    }
                }
            });
        } catch (error) {
            setAlerta({
                variant: 'danger',
                title: modoEdicao ? 'Não foi possível atualizar' : 'Não foi possível cadastrar',
                message: mensagemDoErro(error),
            });
        } finally {
            setSalvando(false);
        }
    };

    if (carregando) {
        return <main className={`${styles.detailsWrapper} ${styles.centeredFormWrapper}`}><p>Carregando...</p></main>;
    }

    return (
        <main className={`${styles.detailsWrapper} ${styles.centeredFormWrapper}`}>
            {alerta && (
                <div style={{ marginBottom: '1.25rem' }}>
                    <AlertCard
                        variant={alerta.variant}
                        type="toast"
                        title={alerta.title}
                        message={alerta.message}
                        onClose={() => setAlerta(null)}
                    />
                </div>
            )}
            <form onSubmit={handleSubmit} noValidate>
                <div className={styles.cardContainer}>
                    <Card className={styles.detailsCard}>
                        <div className={styles.cardContent}>
                            <div className={styles.detailsHeader}>
                                <h2 className={styles.headerTitle}>
                                    {modoEdicao ? 'Edição de Usuário' : 'Cadastro de Usuário'}
                                </h2>
                                <div className={styles.headerSubtitle}>
                                    <span>
                                        {modoEdicao
                                            ? 'Altere o e-mail, o perfil ou o vínculo. A senha é trocada em "Redefinir senha" na listagem.'
                                            : 'Crie o login de um administrador, médico ou paciente.'}
                                    </span>
                                </div>
                            </div>

                            <Divider className="my-3" />

                            <div className={`${styles.infoGrid} ${styles.singleColumnGrid}`}>
                                <div className={styles.infoSection}>
                                    <h3 className={styles.sectionTitle}>
                                        <i className="pi pi-id-card text-blue-500 text-sm" aria-hidden="true"></i>
                                        {" "}Acesso
                                    </h3>

                                    <div className={styles.sectionText}>
                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="email">E-mail</label>
                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                required
                                                maxLength={255}
                                                autoComplete="off"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="exemplo@medflow.com"
                                                className={styles.fieldInput}
                                            />
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="role">Perfil</label>
                                            <select
                                                id="role"
                                                name="role"
                                                required
                                                value={formData.role}
                                                onChange={handleChange}
                                                disabled={editandoASiMesmo}
                                                title={editandoASiMesmo ? 'Você não pode alterar o seu próprio perfil' : undefined}
                                                className={styles.fieldInput}
                                            >
                                                <option value="">Selecione o perfil</option>
                                                <option value="ADMIN">Administrador</option>
                                                <option value="MEDICO">Médico</option>
                                                <option value="PACIENTE">Paciente</option>
                                            </select>
                                        </div>

                                        {formData.role === 'MEDICO' && (
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.fieldLabel} htmlFor="idMedico">Médico vinculado</label>
                                                <select
                                                    id="idMedico"
                                                    name="idMedico"
                                                    required
                                                    value={formData.idMedico}
                                                    onChange={handleChange}
                                                    className={styles.fieldInput}
                                                >
                                                    <option value="">
                                                        {medicosLivres.length ? 'Selecione o médico' : 'Todos os médicos já têm login'}
                                                    </option>
                                                    {medicosLivres.map((medico) => (
                                                        <option key={medico.idMedico} value={medico.idMedico}>
                                                            {medico.nome} - {medico.especialidade}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {formData.role === 'PACIENTE' && (
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.fieldLabel} htmlFor="idPaciente">Paciente vinculado</label>
                                                <select
                                                    id="idPaciente"
                                                    name="idPaciente"
                                                    required
                                                    value={formData.idPaciente}
                                                    onChange={handleChange}
                                                    className={styles.fieldInput}
                                                >
                                                    <option value="">
                                                        {pacientesLivres.length ? 'Selecione o paciente' : 'Todos os pacientes já têm login'}
                                                    </option>
                                                    {pacientesLivres.map((paciente) => (
                                                        <option key={paciente.idPaciente} value={paciente.idPaciente}>
                                                            {paciente.nome}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        {!modoEdicao && (
                                            <>
                                                <div className={styles.fieldGroup}>
                                                    <label className={styles.fieldLabel} htmlFor="senha">
                                                        Senha (mínimo 8 caracteres, com letras e números)
                                                    </label>
                                                    <input
                                                        id="senha"
                                                        name="senha"
                                                        type="password"
                                                        required
                                                        maxLength={72}
                                                        autoComplete="new-password"
                                                        value={formData.senha}
                                                        onChange={handleChange}
                                                        className={styles.fieldInput}
                                                    />
                                                </div>
                                                <div className={styles.fieldGroup}>
                                                    <label className={styles.fieldLabel} htmlFor="confirmarSenha">Confirmar senha</label>
                                                    <input
                                                        id="confirmarSenha"
                                                        name="confirmarSenha"
                                                        type="password"
                                                        required
                                                        maxLength={72}
                                                        autoComplete="new-password"
                                                        value={formData.confirmarSenha}
                                                        onChange={handleChange}
                                                        className={styles.fieldInput}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className={styles.buttonGroup}>
                        <button type="submit" className={styles.buttonPrimary} disabled={salvando}>
                            {salvando ? 'Salvando...' : modoEdicao ? 'Salvar Alterações' : 'Cadastrar Usuário'}
                        </button>
                        <button type="button" className={styles.buttonSecondary} onClick={() => navigate('/lista/usuario')}>
                            Voltar
                        </button>
                    </div>
                </div>
            </form>
        </main>
    );
}

export default FormUsuario;
