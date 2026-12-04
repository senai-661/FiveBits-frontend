import { useEffect, useState, type JSX } from 'react';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Link, useNavigate } from 'react-router-dom';
import PacienteRequest from '../../../fetch/PacienteRequest';
import CadastroRequest from '../../../fetch/CadastroRequest';
import { mensagemDoErro } from '../../../fetch/apiFetch';
import Utilitario from '../../../utils/Utilitario';
import { AlertCard, type AlertVariant } from '../../AlertCard';
import styles from '../../../styles/DetalhesPadrao.module.css';

interface AlertaState {
    variant: AlertVariant;
    title?: string;
    message: string;
}

interface FormPacienteProps {
    /**
     * "admin": o administrador cadastra um paciente (sem login).
     * "conta": o próprio paciente cria a conta (dados pessoais + e-mail e senha).
     */
    modo?: 'admin' | 'conta';
}

interface FormState {
    nome: string;
    cpf: string;
    telefone: string;
    dataNascimento: string;
    email: string;
    senha: string;
    confirmarSenha: string;
}

function FormPaciente({ modo = 'admin' }: FormPacienteProps): JSX.Element {
    const navigate = useNavigate();
    const criandoConta = modo === 'conta';

    const [formData, setFormData] = useState<FormState>({
        nome: '',
        cpf: '',
        telefone: '',
        dataNascimento: '',
        email: '',
        senha: '',
        confirmarSenha: '',
    });
    const [salvando, setSalvando] = useState(false);
    const [alerta, setAlerta] = useState<AlertaState | null>(null);

    // Leva a tela até o aviso (ele fica no topo do formulário)
    useEffect(() => {
        if (alerta) window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [alerta]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const valor =
            name === 'cpf' ? Utilitario.formatarCpf(value) :
            name === 'telefone' ? Utilitario.formatarTelefone(value) :
            value;
        setFormData(prev => ({ ...prev, [name]: valor }));
    };

    /** Validação no front (as mesmas regras existem no back-end e no banco). */
    const validar = (): string | null => {
        return Utilitario.validarNome(formData.nome)
            ?? (Utilitario.validarCpf(formData.cpf) ? null : 'CPF inválido. Confira os números digitados.')
            ?? Utilitario.validarDataNascimento(formData.dataNascimento)
            ?? Utilitario.validarTelefone(formData.telefone)
            ?? (!criandoConta ? null
                : !Utilitario.validarEmail(formData.email) ? 'Informe um e-mail válido.'
                : Utilitario.validarSenha(formData.senha)
                ?? (formData.senha !== formData.confirmarSenha ? 'As senhas não conferem.' : null));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setAlerta(null);

        const erro = validar();
        if (erro) {
            setAlerta({ variant: 'warning', title: 'Confira os dados', message: erro });
            return;
        }

        const paciente = {
            nome: formData.nome.trim(),
            cpf: formData.cpf.replace(/\D/g, ''),
            telefone: formData.telefone.replace(/\D/g, '') || undefined,
            dataNascimento: formData.dataNascimento,
        };

        setSalvando(true);
        try {
            if (criandoConta) {
                const mensagem = await CadastroRequest.criarConta({
                    ...paciente,
                    email: formData.email.trim().toLowerCase(),
                    senha: formData.senha,
                });
                navigate('/login', { state: { mensagem } });
            } else {
                await PacienteRequest.enviarFormularioPaciente(paciente);
                navigate(`/lista/paciente`, {
                    state: {
                        alerta: {
                            variant: 'success',
                            title: 'Paciente Cadastrado',
                            message: 'Paciente cadastrado com sucesso!',
                            type: 'toast',
                        }
                    }
                });
            }
        } catch (error) {
            setAlerta({
                variant: 'danger',
                title: criandoConta ? 'Não foi possível criar a conta' : 'Não foi possível cadastrar',
                message: mensagemDoErro(error),
            });
        } finally {
            setSalvando(false);
        }
    };

    return (
        <main className={`${styles.detailsWrapper} ${styles.centeredFormWrapper}`}>
            <form onSubmit={handleSubmit} noValidate={false}>
                <div className={styles.cardContainer}>
                    {alerta && (
                        <div style={{ marginBottom: '1rem' }}>
                            <AlertCard
                                variant={alerta.variant}
                                type="banner"
                                title={alerta.title}
                                message={alerta.message}
                                onClose={() => setAlerta(null)}
                            />
                        </div>
                    )}

                    <Card className={styles.detailsCard}>
                        <div className={styles.cardContent}>
                            {/* Cabeçalho */}
                            <div className={styles.detailsHeader}>
                                <h2 className={styles.headerTitle}>
                                    {criandoConta ? 'Crie sua conta' : 'Cadastro de Paciente'}
                                </h2>
                                <div className={styles.headerSubtitle}>
                                    <span>
                                        {criandoConta
                                            ? 'Preencha seus dados para agendar consultas pelo MedFlow.'
                                            : 'Preencha os dados abaixo para registrar um novo paciente.'}
                                    </span>
                                </div>
                            </div>

                            <Divider className="my-3" />

                            <div className={`${styles.infoGrid} ${styles.singleColumnGrid}`}>
                                <div className={styles.infoSection}>
                                    <h3 className={styles.sectionTitle}>
                                        <i className="pi pi-user text-green-500 text-sm" aria-hidden="true"></i>
                                        {" "}Informações Pessoais
                                    </h3>

                                    <div className={styles.sectionText}>
                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="nome">Nome Completo</label>
                                            <input
                                                type="text"
                                                name="nome"
                                                id="nome"
                                                required
                                                minLength={3}
                                                maxLength={100}
                                                autoComplete="name"
                                                value={formData.nome}
                                                onChange={handleChange}
                                                placeholder="Digite o nome completo"
                                                className={styles.fieldInput}
                                            />
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="cpf">CPF</label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                name="cpf"
                                                id="cpf"
                                                required
                                                maxLength={14}
                                                pattern="\d{3}\.\d{3}\.\d{3}-\d{2}"
                                                title="CPF no formato 000.000.000-00"
                                                value={formData.cpf}
                                                onChange={handleChange}
                                                placeholder="000.000.000-00"
                                                className={styles.fieldInput}
                                            />
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="dataNascimento">Data de Nascimento</label>
                                            <input
                                                type="date"
                                                name="dataNascimento"
                                                id="dataNascimento"
                                                required
                                                max={Utilitario.hojeParaInput()}
                                                value={formData.dataNascimento}
                                                onChange={handleChange}
                                                className={styles.fieldInput}
                                            />
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.fieldLabel} htmlFor="telefone">Telefone (opcional)</label>
                                            <input
                                                type="tel"
                                                name="telefone"
                                                id="telefone"
                                                maxLength={16}
                                                autoComplete="tel"
                                                value={formData.telefone}
                                                onChange={handleChange}
                                                placeholder="(xx) x xxxx-xxxx"
                                                className={styles.fieldInput}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {criandoConta && (
                                    <div className={styles.infoSection}>
                                        <h3 className={styles.sectionTitle}>
                                            <i className="pi pi-lock text-blue-500 text-sm" aria-hidden="true"></i>
                                            {" "}Dados de Acesso
                                        </h3>

                                        <div className={styles.sectionText}>
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.fieldLabel} htmlFor="email">E-mail</label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    id="email"
                                                    required
                                                    maxLength={255}
                                                    autoComplete="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="exemplo@email.com"
                                                    className={styles.fieldInput}
                                                />
                                            </div>

                                            <div className={styles.fieldGroup}>
                                                <label className={styles.fieldLabel} htmlFor="senha">Senha (mínimo 8 caracteres, com letras e números)</label>
                                                <input
                                                    type="password"
                                                    name="senha"
                                                    id="senha"
                                                    required
                                                    minLength={8}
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
                                                    type="password"
                                                    name="confirmarSenha"
                                                    id="confirmarSenha"
                                                    required
                                                    minLength={8}
                                                    maxLength={72}
                                                    autoComplete="new-password"
                                                    value={formData.confirmarSenha}
                                                    onChange={handleChange}
                                                    className={styles.fieldInput}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>

                    {/* Botões */}
                    <div className={styles.buttonGroup}>
                        <button
                            type="submit"
                            disabled={salvando}
                            className={styles.buttonPrimary}
                        >
                            {salvando
                                ? (criandoConta ? 'Criando conta...' : 'Cadastrando...')
                                : (criandoConta ? 'Criar conta' : 'Cadastrar Paciente')}
                        </button>

                        {criandoConta ? (
                            <Link to="/login" className={styles.buttonSecondary}>Já tenho conta</Link>
                        ) : (
                            <button
                                type="button"
                                className={styles.buttonSecondary}
                                onClick={() => navigate(`/lista/paciente`)}
                            >
                                Voltar
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </main>
    );
}

export default FormPaciente;
