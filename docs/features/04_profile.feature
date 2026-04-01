Feature: Gerenciamento de Perfil do Usuário

  Como um Especialista de QA autenticado
  Eu quero visitar a página de perfil para gerenciar minhas informações e preferências
  Para que eu possa personalizar minha experiência, gerenciar minha assinatura e configurar integrações (LLM, Idioma)

  Contexto:
    Dado que eu estou autenticado no sistema
    E eu estou na página "/perfil"

  Cenário: Atualização de dados pessoais e avatar
    Quando eu altero meu "Nome" para "Lucas QA"
    E eu faço o upload de uma nova imagem para o "Avatar"
    E eu clico em "Salvar Alterações"
    Então eu devo ver uma mensagem de sucesso "Perfil atualizado com sucesso"
    E minha nova foto e nome devem refletir no cabeçalho do sistema

  Cenário: Alteração de e-mail e senha (contas com credenciais vinculadas)
    # Aplicável apenas a usuários SSO que configuraram uma senha local no perfil (conta vinculada).
    # Usuários com login exclusivamente via Google SSO não veem esta seção.
    Dado que minha conta SSO possui uma senha local vinculada
    Quando eu preencho o campo "Novo E-mail"
    E eu preencho os campos "Senha Atual" e "Nova Senha"
    E eu clico em "Atualizar Credenciais"
    Então eu devo ver uma mensagem de confirmação de segurança
    E um e-mail de verificação deve ser enviado para o novo endereço

  Cenário: Configuração de Chave de API própria válida (LLM)
    Dado que eu desejo usar minha própria cota de uso de IA
    Quando eu insiro minha chave válida no campo "Custom LLM API Key"
    E eu clico em "Salvar API Key"
    Então eu devo ver a mensagem de sucesso "API Key salva com sucesso"
    E o campo deve exibir a chave mascarada (ex: "sk-...xxxx")
    # Nota: a verificação de armazenamento criptografado é coberta por um teste de API.
    # A verificação de que a chave é usada nas interações do chat é coberta em 02_ai_agent_chat.feature.

  Cenário: Configuração de Chave de API própria inválida (LLM)
    Dado que eu desejo usar minha própria cota de uso de IA
    Quando eu insiro uma chave inválida no campo "Custom LLM API Key"
    E eu clico em "Salvar API Key"
    Então eu devo ver uma mensagem de erro "A API Key informada é inválida. Verifique a chave e tente novamente."
    E a chave inválida não deve ser armazenada

  Cenário: Gerenciamento de Assinatura Premium
    Quando eu acesso a aba "Assinatura" dentro do Perfil
    Então eu devo ver o status atual do meu plano (ex: "Gratuito" ou "Premium")
    E eu devo ver opções para "Fazer Upgrade" ou "Gerenciar Assinatura" (via Stripe/pagamento)

  Cenário: Alteração do Idioma do Sistema (i18n)
    Quando eu seleciono "Inglês (EN)" no menu suspenso de "Idioma Preferido"
    E eu clico em "Salvar Preferências"
    Então toda a interface do sistema (menus, botões, mensagens) deve mudar imediatamente para o idioma selecionado
