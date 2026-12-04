import { type JSX } from "react";
import { useParams } from "react-router-dom";
import Navegacao from "../../../components/Navegacao/Navegacao";
import Rodape from "../../../components/Rodape/Rodape";
import FormUsuario from "../../../components/Formularios/FormUsuario/FormUsuario";

function PAtualizarUsuario(): JSX.Element {
    const { id_usuario } = useParams();

    return (
        <div className="page-shell">
            <Navegacao />
            <main className="page-main">
                <FormUsuario idUsuario={Number(id_usuario)} />
            </main>
            <Rodape />
        </div>
    );
}

export default PAtualizarUsuario;
