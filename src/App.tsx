import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PHome from './pages/PHome/PHome'
import PLogin from './pages/PLogin/Plogin'
import PListagemPaciente from './components/Listagens/ListagemPaciente/ListagemPaciente'
import PListagemMedico from './components/Listagens/ListagemMedico/ListagemMedico'
import PListagemConsulta from './components/Listagens/ListagemConsulta/ListagemConsulta'
import ProtectedRoute from './components/Rotas/ProtectedRoute'
import PHomeLogin from './pages/PHomeLogin/PHomeLogin'
import PDetalhesConsulta from "./pages/PDetalhes/PDetalhesConsulta/PDetalhesConsulta";
import PDetalhesPaciente from './pages/PDetalhes/PDetalhesPaciente/PDetalhesPaciente'
import PDetalhesMedico from './pages/PDetalhes/PDetalhesMedico/PDetalhesMedico'
import PCadastroPaciente from './pages/PCadastro/PCadastroPaciente/PCadastroPaciente'
import PCadastroMedico from './pages/PCadastro/PCadastroMedico/PCadastroMedico'
import PCadastroConsulta from './pages/PCadastro/PCadastroConsulta/PCadastroConsulta'
import PCadastroConta from './pages/PCadastro/PCadastroConta/PCadastroConta'
import PAtualizarPaciente from './pages/PAtualizar/PAtualizarPaciente/PAtualizarPaciente'
import PAtualizarMedico from './pages/PAtualizar/PAtualizarMedico/PAtualizarMedico'
import PAtualizarConsulta from './pages/PAtualizar/PAtualizarConsulta/PAtualizarConsulta'
import { PAcessoNegado, PNaoEncontrado, PRecuperarSenha } from './pages/PMensagem/PMensagem'
import PListagemUsuario from './components/Listagens/ListagemUsuario/ListagemUsuario'
import PCadastroUsuario from './pages/PCadastro/PCadastroUsuario/PCadastroUsuario'
import PAtualizarUsuario from './pages/PAtualizar/PAtualizarUsuario/PAtualizarUsuario'

/**
 * Rotas da aplicação.
 * "roles" define quais perfis podem abrir cada página
 * (o back-end também confere o perfil em toda requisição).
 */
function App() {

  return (
    <BrowserRouter>
      <Routes>
        {/* Páginas públicas */}
        <Route path='/' element={<PHome />} />
        <Route path='/login' element={<PLogin />} />
        <Route path='/cadastro' element={<PCadastroConta />} />
        <Route path='/recuperar-senha' element={<PRecuperarSenha />} />
        <Route path='/acesso-negado' element={<PAcessoNegado />} />

        {/* Qualquer usuário logado */}
        <Route path='/bem-vindo' element={<ProtectedRoute element={<PHomeLogin />} />} />
        <Route path='/lista/consulta' element={<ProtectedRoute element={<PListagemConsulta />} />} />
        <Route path='/detalhes/consulta/:id_consulta' element={<ProtectedRoute element={<PDetalhesConsulta />} />} />

        {/* Agendar: administrador ou o próprio paciente */}
        <Route path='/cadastro/consulta/' element={<ProtectedRoute roles={['ADMIN', 'PACIENTE']} element={<PCadastroConsulta />} />} />

        {/* Médico vê os pacientes que atende */}
        <Route path='/detalhes/paciente/:id_paciente' element={<ProtectedRoute roles={['ADMIN', 'MEDICO']} element={<PDetalhesPaciente />} />} />

        {/* Somente administrador */}
        <Route path='/lista/paciente' element={<ProtectedRoute roles={['ADMIN']} element={<PListagemPaciente />} />} />
        <Route path='/lista/medico' element={<ProtectedRoute roles={['ADMIN']} element={<PListagemMedico />} />} />
        <Route path='/detalhes/medico/:id_medico' element={<ProtectedRoute roles={['ADMIN']} element={<PDetalhesMedico />} />} />
        <Route path='/cadastro/paciente/' element={<ProtectedRoute roles={['ADMIN']} element={<PCadastroPaciente />} />} />
        <Route path='/cadastro/medico/' element={<ProtectedRoute roles={['ADMIN']} element={<PCadastroMedico />} />} />
        <Route path='/atualizar/paciente/:id_paciente' element={<ProtectedRoute roles={['ADMIN']} element={<PAtualizarPaciente />} />} />
        <Route path='/atualizar/medico/:id_medico' element={<ProtectedRoute roles={['ADMIN']} element={<PAtualizarMedico />} />} />
        <Route path='/atualizar/consulta/:id_consulta' element={<ProtectedRoute roles={['ADMIN']} element={<PAtualizarConsulta />} />} />
        <Route path='/lista/usuario' element={<ProtectedRoute roles={['ADMIN']} element={<PListagemUsuario />} />} />
        <Route path='/cadastro/usuario' element={<ProtectedRoute roles={['ADMIN']} element={<PCadastroUsuario />} />} />
        <Route path='/atualizar/usuario/:id_usuario' element={<ProtectedRoute roles={['ADMIN']} element={<PAtualizarUsuario />} />} />

        {/* Qualquer outro endereço */}
        <Route path='*' element={<PNaoEncontrado />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App;
