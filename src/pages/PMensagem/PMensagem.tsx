import { type JSX } from "react";
import { Link } from "react-router-dom";
import Navegacao from "../../components/Navegacao/Navegacao";
import Rodape from "../../components/Rodape/Rodape";
import "./PMensagem.css";

interface PMensagemProps {
    icone: string;
    titulo: string;
    texto: string;
    linkTexto: string;
    linkDestino: string;
}

/**
 * Página simples de aviso (404, acesso negado, recuperar senha...).
 */
function PMensagem({ icone, titulo, texto, linkTexto, linkDestino }: PMensagemProps): JSX.Element {
    return (
        <div className="page-shell">
            <Navegacao />
            <main className="pagina-mensagem">
                <section className="pagina-mensagem-card" aria-labelledby="pagina-mensagem-titulo">
                    <i className={`pi ${icone} pagina-mensagem-icone`} aria-hidden="true" />
                    <h1 id="pagina-mensagem-titulo">{titulo}</h1>
                    <p>{texto}</p>
                    <Link to={linkDestino} className="pagina-mensagem-link">{linkTexto}</Link>
                </section>
            </main>
            <Rodape />
        </div>
    );
}

export function PNaoEncontrado(): JSX.Element {
    return (
        <PMensagem
            icone="pi-map"
            titulo="Página não encontrada"
            texto="O endereço que você tentou acessar não existe ou foi removido."
            linkTexto="Voltar para o início"
            linkDestino="/"
        />
    );
}

export function PAcessoNegado(): JSX.Element {
    return (
        <PMensagem
            icone="pi-lock"
            titulo="Acesso negado"
            texto="O seu perfil de usuário não tem permissão para acessar esta página."
            linkTexto="Ir para a página inicial"
            linkDestino="/bem-vindo"
        />
    );
}

export function PRecuperarSenha(): JSX.Element {
    return (
        <PMensagem
            icone="pi-key"
            titulo="Esqueceu sua senha?"
            texto="Por segurança, a redefinição de senha é feita pela clínica. Entre em contato com a recepção informando o seu e-mail cadastrado: o administrador irá gerar uma nova senha de acesso para você."
            linkTexto="Voltar para o login"
            linkDestino="/login"
        />
    );
}

export default PMensagem;
