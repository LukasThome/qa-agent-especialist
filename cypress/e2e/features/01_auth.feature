Feature: Autenticação de Usuário (Google SSO)

  Como um Especialista de QA (Usuário)
  Eu quero poder fazer login usando minha conta do Google
  Para que eu possa acessar o Agente de IA e as planilhas de checklist de forma segura

  Contexto:
    Dado que a aplicação está rodando
    E a integração com o Google OAuth está configurada

  Cenário: Redirecionamento para a página de login
    Dado que eu não estou autenticado
    Quando eu acesso a rota "/"
    Então eu devo ser redirecionado para a página "/login"
    E eu devo ver o botão "Entrar com Google"

  Cenário: Login com sucesso via Google SSO
    Dado que eu não estou autenticado
    E eu estou na página "/login"
    Quando eu clico no botão "Entrar com Google"
    E eu aprovo o acesso na tela do provedor do Google
    Então eu devo ser redirecionado para o "/dashboard"
    E eu devo ver meu nome de usuário no cabeçalho
    # Nota: a verificação de criação de sessão no banco de dados é coberta por um teste de API separado,
    # pois requer acesso direto ao DB e não é verificável via UI no E2E.

  Cenário: Usuário nega permissão na tela do Google OAuth
    Dado que eu não estou autenticado
    E eu estou na página "/login"
    Quando eu clico no botão "Entrar com Google"
    E eu cancelo ou nego o acesso na tela do provedor do Google
    Então eu devo ser redirecionado de volta para a página "/login"
    E eu devo ver uma mensagem de erro "Não foi possível autenticar com o Google. Tente novamente."

  Cenário: Restrição de acesso a rotas protegidas
    Dado que eu não estou autenticado
    Quando eu tento acessar a rota "/chat" diretamente
    Então eu devo ser redirecionado para a página "/login"
    # Nota: o middleware do Next.js realiza um redirect 307, não retorna 401 diretamente na UI.
    # A validação de 401 para chamadas diretas à API é coberta nos testes de API (cy.request).

  Cenário: Logout da aplicação
    Dado que eu estou autenticado via Google SSO
    E eu estou na página "/dashboard"
    Quando eu clico no botão "Sair"
    Então minha sessão deve ser destruída
    E eu devo ser redirecionado para a página "/login"
