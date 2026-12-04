import { type JSX } from "react";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import FormPaciente from "../../../components/Formularios/FormPaciente/FormPaciente";

/** Página pública "Cadastre-se": o próprio paciente cria a conta. */
function PCadastroConta(): JSX.Element {
    return (
        <div className="page-shell">
            <Navegacao />
            <main className="page-main">
                <FormPaciente modo="conta" />
            </main>
            <Rodape />
        </div>
    );
}

export default PCadastroConta;
