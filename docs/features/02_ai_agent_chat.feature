Feature: Interação com o Agente Especialista de IA (Vertex AI)

  Como um Especialista de QA autenticado
  Eu quero fazer perguntas sobre qualidade de software no chat
  Para obter respostas precisas baseadas na literatura especializada cadastrada

  Contexto:
    Dado que eu estou autenticado no sistema
    E eu estou na página "/chat"

  Cenário: Envio de pergunta e recebimento de resposta contextualizada (RAG)
    Dado que o campo de chat está vazio
    Quando eu digito "Quais são as melhores práticas para testes de regressão?"
    E eu clico em "Enviar"
    Então eu devo ver minha mensagem no histórico do chat
    E o sistema deve exibir um indicador de "Carregando resposta..."
    E o Agente de IA deve retornar uma resposta não vazia
    # Nota: a verificação de que "a resposta está estritamente baseada nos PDFs" é um teste manual/exploratório,
    # executado durante sprint review por um QA engineer. Não é automatizável de forma confiável.

  Cenário: Renderização de Markdown na resposta do Agente
    Dado que o Agente retornou uma resposta contendo elementos Markdown (negrito, listas, blocos de código)
    Então a resposta deve ser renderizada como HTML formatado no chat
    E eu não devo ver caracteres Markdown brutos (ex: "**texto**" deve aparecer como <strong>texto</strong>)

  Cenário: Pergunta fora do escopo da literatura especialista
    Dado que o campo de chat está vazio
    Quando eu digito "Qual a melhor receita para fazer um bolo de chocolate?"
    E eu clico em "Enviar"
    Então o Agente de IA deve retornar uma resposta em formato Markdown
    E a resposta deve conter o texto "Não possuo informações em minha base de conhecimento especialista para responder a esta pergunta."

  Cenário: Retenção do Histórico do Chat
    Dado que eu tenho conversas anteriores salvas
    Quando eu recarrego a página "/chat"
    Então eu devo ver o histórico das minhas últimas interações com o Agente

  Cenário: Serviço de IA indisponível
    Dado que o campo de chat está vazio
    E o serviço de IA (Vertex AI) está indisponível
    Quando eu digito "O que é teste de regressão?"
    E eu clico em "Enviar"
    Então eu devo ver uma mensagem de erro "Desculpe, o serviço de IA está temporariamente indisponível. Tente novamente em instantes."
    E o campo de input deve permanecer habilitado para nova tentativa

  Cenário: Usuário excede o limite de uso gratuito
    Dado que o usuário atingiu o limite de mensagens do plano gratuito
    E o campo de chat está vazio
    Quando eu digito "O que é teste exploratório?"
    E eu clico em "Enviar"
    Então eu devo ver uma mensagem "Você atingiu o limite do plano gratuito. Faça upgrade para Premium ou adicione sua própria API Key no seu perfil."
    E eu devo ver um link para a página "/perfil"
