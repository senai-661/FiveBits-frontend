import { Navigate } from 'react-router-dom';
import { type ReactElement } from 'react';
import AuthRequests from '../../fetch/AuthRequests';
import { usuarioLogado, type Perfil } from '../../utils/sessao';

interface ProtectedRouteProps {
    element: ReactElement;
    /** Perfis que podem abrir a página. Sem informar = qualquer usuário logado. */
    roles?: Perfil[];
}

/**
 * Protege as rotas privadas do front-end:
 * - sem login ou com token expirado -> vai para /login
 * - logado, mas sem o perfil necessário -> vai para /acesso-negado
 *
 * Isso melhora a experiência do usuário, mas a segurança de verdade está no back-end,
 * que confere o token e o perfil em toda requisição.
 */
const ProtectedRoute = ({ element, roles }: ProtectedRouteProps) => {
    const usuario = usuarioLogado();

    if (!usuario || !AuthRequests.tokenValido()) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(usuario.role)) {
        return <Navigate to="/acesso-negado" replace />;
    }

    return element;
};

export default ProtectedRoute;
