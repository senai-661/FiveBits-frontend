import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/Rotas/ProtectedRoute'

/*
 * Code splitting: cada página vira um arquivo JS separado, baixado só quando
 * o usuário abre aquela rota (antes o app inteiro vinha num arquivo só de
 * mais de 500 kB, pesado para internet móvel).
 * lazy() + import() dinâmico criam esses arquivos; o <Suspense> mostra o
 * "Carregando..." enquanto a página é baixada.
 */
const PHome = lazy(() => import('./pages/PHome/PHome'));
const PLogin = lazy(() => import('./pages/PLogin/Plogin'));
const PListagemPaciente = lazy(() => import('./components/Listagens/ListagemPaciente/ListagemPaciente'));
const PListagemMedico = lazy(() => import('./components/Listagens/ListagemMedico/ListagemMedico'));
const PListagemConsulta = lazy(() => import('./components/Listagens/ListagemConsulta/ListagemConsulta'));
const PHomeLogin = lazy(() => import('./pages/PHomeLogin/PHomeLogin'));
const PDetalhesConsulta = lazy(() => import('./pages/PDetalhes/PDetalhesConsulta/PDetalhesConsulta'));
const PDetalhesPaciente = lazy(() => import('./pages/PDetalhes/PDetalhesPaciente/PDetalhesPaciente'));
const PDetalhesMedico = lazy(() => import('./pages/PDetalhes/PDetalhesMedico/PDetalhesMedico'));
const PCadastroPaciente = lazy(() => import('./pages/PCadastro/PCadastroPaciente/PCadastroPaciente'));
const PCadastroMedico = lazy(() => import('./pages/PCadastro/PCadastroMedico/PCadastroMedico'));
const PCadastroConsulta = lazy(() => import('./pages/PCadastro/PCadastroConsulta/PCadastroConsulta'));
const PCadastroConta = lazy(() => import('./pages/PCadastro/PCadastroConta/PCadastroConta'));
const PAtualizarPaciente = lazy(() => import('./pages/PAtualizar/PAtualizarPaciente/PAtualizarPaciente'));
const PAtualizarMedico = lazy(() => import('./pages/PAtualizar/PAtualizarMedico/PAtualizarMedico'));
const PAtualizarConsulta = lazy(() => import('./pages/PAtualizar/PAtualizarConsulta/PAtualizarConsulta'));
const PAcessoNegado = lazy(() => import('./pages/PMensagem/PMensagem').then(m => ({ default: m.PAcessoNegado })));
const PNaoEncontrado = lazy(() => import('./pages/PMensagem/PMensagem').then(m => ({ default: m.PNaoEncontrado })));
const PRecuperarSenha = lazy(() => import('./pages/PMensagem/PMensagem').then(m => ({ default: m.PRecuperarSenha })));
const PListagemUsuario = lazy(() => import('./components/Listagens/ListagemUsuario/ListagemUsuario'));
const PCadastroUsuario = lazy(() => import('./pages/PCadastro/PCadastroUsuario/PCadastroUsuario'));
const PAtualizarUsuario = lazy(() => import('./pages/PAtualizar/PAtualizarUsuario/PAtualizarUsuario'));

/**
 * Rotas da aplicação.
 * "roles" define quais perfis podem abrir cada página
 * (o back-end também confere o perfil em toda requisição).
 */
function App() {

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="carregando-pagina" role="status">Carregando...</div>}>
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
      </Suspense>
    </BrowserRouter>
  )
}

export default App;
