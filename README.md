# MedFlow — Front-end (FiveBits)

Interface web do MedFlow, sistema de agendamento de consultas médicas (TCC).
Feita com **React 19 + Vite + React Router + PrimeReact**. A API fica no repositório `FiveBits-backend`.

## Requisitos

- Node.js 20 ou mais novo (testado no 24)
- O back-end rodando (local em `http://localhost:3333` ou o publicado)

## Configuração

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie o `.env.example` para `.env.development.local` e ajuste:

   | Variável | Para que serve |
   |---|---|
   | `VITE_SERVER_URL` | Endereço da API. Local: `http://localhost:3333` (sem ela, usa a API publicada no Render) |
   | `VITE_MODO_DEMO` | `true` mostra na tela de login os botões de acesso de demonstração. Nunca use em produção |

   > Arquivos `.env*.local` não vão para o Git.

O back-end só aceita requisições (CORS) do endereço configurado no `FRONT_URL` dele. Em desenvolvimento é `http://localhost:5173`.

## Rodando

```bash
npm run dev       # desenvolvimento, em http://localhost:5173
npm run build     # checa os tipos e gera a versão de produção em dist/
npm run preview   # serve o dist/ localmente
```

## Verificação

```bash
npm test          # testes (vitest) das funções de src/utils/Utilitario.ts
npm run lint      # ESLint
npx tsc -b --noEmit
```

## Usuários de demonstração

Dados do seed do banco (veja o README do back-end para recriá-lo):

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | `admin@medflow.com` | `Admin@123` |
| Médico | `rafael.moura@medflow.com` | `Medico@123` |
| Paciente | `ana.beatriz@email.com` | `Paciente@123` |

Com `VITE_MODO_DEMO=true`, a tela de login tem um botão para entrar com cada um.

## Perfis e telas

| Perfil | Vê no menu | Pode |
|---|---|---|
| **ADMIN** | Pacientes, Médicos, Consultas, Usuários | Tudo, inclusive criar logins, desativar contas e redefinir senhas |
| **MEDICO** | Minha agenda | Ver as próprias consultas e os pacientes delas; confirmar, concluir ou cancelar |
| **PACIENTE** | Minhas consultas, Agendar consulta | Agendar para si (fica `Pendente`) e cancelar as próprias pendentes |

Qualquer pessoa pode criar uma conta de paciente pela tela de cadastro.
As rotas são protegidas por perfil (`components/Rotas/ProtectedRoute.tsx`) e o menu só mostra o que o perfil pode usar.
Mesmo assim, quem decide é sempre a API.

## Regras importantes nas telas

- Datas e horas das consultas são mostradas e digitadas na **hora local**; a API recebe em ISO com fuso.
- O status só oferece as transições permitidas (`Utilitario.transicoesPermitidas`), as mesmas do banco.
- Os formulários usam as mesmas validações da API (CPF, nome, telefone, CRM, senha…), em `utils/Utilitario.ts`.
- Nas listagens o CPF aparece mascarado (`***.456.789-**`); completo só nos detalhes.
- Token expirado ou conta desativada: a sessão é encerrada e o usuário volta ao login com o aviso.

## Estrutura

```
src/
  pages/          páginas (login, home, cadastro, atualizar, detalhes…)
  components/     formulários, listagens, detalhes, navegação, cards de alerta/confirmação
  fetch/          chamadas à API (apiFetch + um arquivo por entidade)
  dto/            tipos dos dados da API
  utils/          Utilitario (formatação e validação), sessao, useListaApi
  styles/         CSS compartilhado das listagens e detalhes
```

## Deploy

Publicado na Vercel (`vercel.json` redireciona todas as rotas para o `index.html`).
Configure `VITE_SERVER_URL` com o endereço da API publicada e não ative o `VITE_MODO_DEMO`.
