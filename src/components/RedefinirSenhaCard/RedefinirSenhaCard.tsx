import { useEffect, useRef, useState, type FormEvent } from "react";
import Utilitario from "../../utils/Utilitario";
import "../ConfirmacaoCard/ConfirmacaoCard.css";
import "./RedefinirSenhaCard.css";

interface RedefinirSenhaCardProps {
    /** Nome ou e-mail de quem terá a senha trocada (só para exibir) */
    usuario: string;
    salvando?: boolean;
    onConfirmar: (senha: string) => void;
    onCancelar: () => void;
}

/**
 * Janela em que o administrador digita a nova senha de um usuário.
 * Valida com as mesmas regras do cadastro (8+ caracteres, letras e números).
 */
function RedefinirSenhaCard({ usuario, salvando = false, onConfirmar, onCancelar }: RedefinirSenhaCardProps) {
    const [senha, setSenha] = useState("");
    const [confirmacao, setConfirmacao] = useState("");
    const [erro, setErro] = useState<string | null>(null);
    const primeiroCampo = useRef<HTMLInputElement>(null);

    useEffect(() => {
        primeiroCampo.current?.focus();

        const fecharComEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCancelar();
        };
        document.addEventListener("keydown", fecharComEsc);
        return () => document.removeEventListener("keydown", fecharComEsc);
    }, [onCancelar]);

    const enviar = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const problema = Utilitario.validarSenha(senha)
            ?? (senha !== confirmacao ? "As senhas não conferem." : null);
        if (problema) {
            setErro(problema);
            return;
        }
        onConfirmar(senha);
    };

    return (
        <div className="confirmacao-overlay" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onCancelar();
        }}>
            <section className="confirmacao-card" role="dialog" aria-modal="true" aria-labelledby="senha-titulo">
                <div className="confirmacao-icon senha-icone" aria-hidden="true">
                    <i className="pi pi-key" />
                </div>
                <form className="confirmacao-content" onSubmit={enviar} noValidate>
                    <h2 id="senha-titulo">Redefinir senha</h2>
                    <p>Defina uma nova senha para <strong>{usuario}</strong> e informe-a pessoalmente ao usuário.</p>

                    <label className="senha-campo">
                        Nova senha
                        <input
                            ref={primeiroCampo}
                            type="password"
                            autoComplete="new-password"
                            maxLength={72}
                            value={senha}
                            onChange={(e) => { setSenha(e.target.value); setErro(null); }}
                        />
                    </label>
                    <label className="senha-campo">
                        Confirmar senha
                        <input
                            type="password"
                            autoComplete="new-password"
                            maxLength={72}
                            value={confirmacao}
                            onChange={(e) => { setConfirmacao(e.target.value); setErro(null); }}
                        />
                    </label>
                    <small className="senha-dica">Mínimo de 8 caracteres, com letras e números.</small>
                    {erro && <p className="senha-erro" role="alert">{erro}</p>}

                    <div className="confirmacao-actions">
                        <button type="button" className="confirmacao-btn cancel" onClick={onCancelar}>
                            Voltar
                        </button>
                        <button type="submit" className="confirmacao-btn confirm senha-salvar" disabled={salvando}>
                            {salvando ? "Salvando..." : "Salvar nova senha"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default RedefinirSenhaCard;
