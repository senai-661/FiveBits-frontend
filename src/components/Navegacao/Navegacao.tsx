import { type JSX, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menubar } from 'primereact/menubar';
import type { MenuItem } from 'primereact/menuitem';
import AuthRequests from '../../fetch/AuthRequests';
import { nomeDoPerfil, usuarioLogado, type Perfil } from "../../utils/sessao";
import logoImg from "../../assets/logo.png";
import "./Navegacao.css";

interface ItemMenu {
    label: string;
    icon: string;
    rota: string;
    perfis: Perfil[];
}

/**
 * Itens do menu e quais perfis podem vê-los.
 * (o back-end também bloqueia o acesso, isto só organiza a tela)
 */
const ITENS_MENU: ItemMenu[] = [
    { label: 'Pacientes', icon: 'pi pi-users', rota: '/lista/paciente', perfis: ['ADMIN'] },
    { label: 'Médicos', icon: 'pi pi-user-plus', rota: '/lista/medico', perfis: ['ADMIN'] },
    { label: 'Consultas', icon: 'pi pi-calendar', rota: '/lista/consulta', perfis: ['ADMIN'] },
    { label: 'Usuários', icon: 'pi pi-id-card', rota: '/lista/usuario', perfis: ['ADMIN'] },
    { label: 'Minha agenda', icon: 'pi pi-calendar', rota: '/lista/consulta', perfis: ['MEDICO'] },
    { label: 'Minhas consultas', icon: 'pi pi-calendar', rota: '/lista/consulta', perfis: ['PACIENTE'] },
    { label: 'Agendar consulta', icon: 'pi pi-calendar-plus', rota: '/cadastro/consulta', perfis: ['PACIENTE'] },
];

function Navegacao(): JSX.Element {
    const navigate = useNavigate();
    const [usuario] = useState(() => (AuthRequests.tokenValido() ? usuarioLogado() : null));

    const logout = () => {
        AuthRequests.removeToken();
    };

    const items: MenuItem[] = [
        { label: 'Home', icon: 'pi pi-home', command: () => navigate(usuario ? "/bem-vindo" : "/") },
        ...ITENS_MENU
            .filter(item => usuario && item.perfis.includes(usuario.role))
            .map(item => ({ label: item.label, icon: item.icon, command: () => navigate(item.rota) })),
    ];

    // Logo encapsulada para o lado esquerdo
    const startSection = (
        <div className="nav-logo-wrapper">
            <img alt="MedFlow Logo" src={logoImg} className="logo-img-prime" />
        </div>
    );

    // Seção de usuário para o lado direito
    const endSection = (
        <div className="nav-user-controls">
            {usuario ? (
                <>
                    <div className="user-text-container">
                        <span className="welcome-span">Olá, {nomeDoPerfil(usuario.role)}</span>
                        <span className="email-span">{usuario.nome || usuario.email}</span>
                    </div>
                    <button onClick={logout} className="btn-logout-modern">
                        <i className="pi pi-power-off" aria-hidden="true"></i> Sair
                    </button>
                </>
            ) : (
                <Link to="/login" className="btn-login-modern">Entrar</Link>
            )}
        </div>
    );

    return (
        <header className="header-glass">
            <Menubar
                model={items}
                start={startSection}
                end={endSection}
                className="main-menubar"
            />
        </header>
    );
}

export default Navegacao;
