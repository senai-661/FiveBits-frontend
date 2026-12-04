import { type JSX, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AuthRequests from '../../../fetch/AuthRequests';
import { mensagemDoErro } from '../../../fetch/apiFetch';
import { AlertCard, type AlertVariant } from '../../AlertCard';
import styles from './FormLogin.module.css';

/**
 * Usuários de demonstração (os mesmos do seed do banco: infra/create_inserts.sql).
 * Só aparecem quando VITE_MODO_DEMO=true no .env do front-end.
 */
const USUARIOS_DEMO = [
    { perfil: 'Administrador', icone: 'pi-shield', email: 'admin@medflow.com', senha: 'Admin@123' },
    { perfil: 'Médico', icone: 'pi-briefcase', email: 'rafael.moura@medflow.com', senha: 'Medico@123' },
    { perfil: 'Paciente', icone: 'pi-user', email: 'ana.beatriz@email.com', senha: 'Paciente@123' },
];
const MODO_DEMO = import.meta.env.VITE_MODO_DEMO === 'true';

interface AlertaState {
    variant: AlertVariant;
    message: string;
}

function LoginForm(): JSX.Element {
    const navigate = useNavigate();
    const location = useLocation();
    const [params] = useSearchParams();

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [entrando, setEntrando] = useState(false);

    // Mensagem inicial: sessão expirada ou conta recém-criada
    const [alerta, setAlerta] = useState<AlertaState | null>(() => {
        const mensagemCadastro = (location.state as { mensagem?: string } | null)?.mensagem;
        if (mensagemCadastro) return { variant: 'success', message: mensagemCadastro };
        if (params.get('sessao') === 'expirado') {
            return { variant: 'warning', message: 'Sua sessão expirou. Faça o login novamente.' };
        }
        return null;
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setAlerta(null);
        setEntrando(true);

        try {
            await AuthRequests.login({ email: email.trim(), senha });
            navigate('/bem-vindo');
        } catch (error) {
            setAlerta({ variant: 'danger', message: mensagemDoErro(error) });
        } finally {
            setEntrando(false);
        }
    };

    const preencherDemo = (usuario: typeof USUARIOS_DEMO[number]) => {
        setEmail(usuario.email);
        setSenha(usuario.senha);
        setAlerta(null);
    };

    return (
        <main className={styles.loginStage}>
            <section className={styles.loginCard} aria-labelledby="login-title">
                <div className={styles.brand} aria-label="MedFlow">
                    <span>Med</span><strong>Flow</strong>
                </div>

                <h1 id="login-title">Acesse sua conta</h1>
                <p className={styles.subtitle}>Pacientes, médicos e administradores entram por aqui.</p>

                {alerta && (
                    <div className={styles.alerta}>
                        <AlertCard
                            variant={alerta.variant}
                            type="banner"
                            message={alerta.message}
                            onClose={() => setAlerta(null)}
                        />
                    </div>
                )}

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="login-email">E-mail</label>
                        <input
                            id="login-email"
                            type="email"
                            placeholder="exemplo@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            maxLength={255}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <div className={styles.passwordLabel}>
                            <label htmlFor="login-password">Senha</label>
                            <Link to="/recuperar-senha">Esqueci minha senha</Link>
                        </div>
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Sua senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button type="submit" className={styles.loginButton} disabled={entrando}>
                        {entrando ? 'Entrando...' : 'Entrar na sua conta'}
                    </button>
                </form>

                {MODO_DEMO && (
                    <div className={styles.demo} aria-labelledby="demo-titulo">
                        <p id="demo-titulo" className={styles.demoTitulo}>
                            <i className="pi pi-info-circle" aria-hidden="true" /> Acesso de demonstração
                        </p>
                        <div className={styles.demoBotoes}>
                            {USUARIOS_DEMO.map((usuario) => (
                                <button
                                    key={usuario.email}
                                    type="button"
                                    className={styles.demoBotao}
                                    onClick={() => preencherDemo(usuario)}
                                    title={`Preencher com ${usuario.email}`}
                                    aria-label={`Entrar como ${usuario.perfil} (demonstração)`}
                                >
                                    <i className={`pi ${usuario.icone}`} aria-hidden="true" />
                                    {usuario.perfil}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <p className={styles.registerPrompt}>
                    Ainda não tem conta? <Link to="/cadastro">Cadastre-se grátis</Link>
                </p>
            </section>
        </main>
    );
}

export default LoginForm;
