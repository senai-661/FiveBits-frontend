import { type JSX } from "react";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import FormUsuario from "../../../components/Formularios/FormUsuario/FormUsuario";

function PCadastroUsuario(): JSX.Element {
    return (
        <div className="page-shell">
            <Navegacao />
            <main className="page-main">
                <FormUsuario />
            </main>
            <Rodape />
        </div>
    );
}

export default PCadastroUsuario;
