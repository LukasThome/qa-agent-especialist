Feature: Visualização e Avaliação de Templates de Checklist de QA

  Como um Especialista de QA autenticado
  Eu quero visualizar, avaliar e exportar templates pré-definidos de checklists
  Para padronizar, rastrear resultados e acelerar os processos de validação dos projetos

  Contexto:
    Dado que eu estou autenticado no sistema
    E o banco de dados contém templates de checklist (ex: "Testes de API", "Acessibilidade")

  Cenário: Listagem de todos os templates disponíveis
    Quando eu acesso a rota "/checklists"
    Então eu devo ver uma lista ou grade com todos os templates
    E cada template deve exibir seu "Título" e "Categoria"

  Cenário: Nenhum template disponível (estado vazio)
    Dado que o banco de dados não contém nenhum template de checklist
    Quando eu acesso a rota "/checklists"
    Então eu devo ver a mensagem "Nenhum checklist disponível no momento."
    E eu não devo ver nenhum card de template

  Cenário: Filtragem de templates por categoria
    Dado que existem templates das categorias "Frontend", "Backend" e "Segurança"
    Quando eu acesso a rota "/checklists"
    E eu seleciono o filtro de categoria "Backend"
    Então eu devo ver apenas os templates da categoria "Backend"
    E templates das categorias "Frontend" e "Segurança" não devem ser exibidos

  Cenário: Visualização dos detalhes de um template específico
    Dado que eu estou na rota "/checklists"
    Quando eu clico no template "Checklist de Segurança de API"
    Então eu devo ser redirecionado para a página de detalhes do template
    E eu devo ver o título do checklist
    E eu devo ver uma lista de itens com botões de "Passou" e "Falhou"

  Cenário: Marcar item como passou
    Dado que eu estou na página de detalhes de um template
    Quando eu clico no botão "Passou" do item "Verificar headers de CORS"
    Então o botão "Passou" deve aparecer ativo (aria-pressed="true")
    E a barra de progresso deve ser atualizada refletindo a porcentagem de itens aprovados

  Cenário: Marcar item como falhou e adicionar observação
    Dado que eu estou na página de detalhes de um template
    Quando eu clico no botão "Falhou" do item "Verificar headers de CORS"
    Então o botão "Falhou" deve aparecer ativo (aria-pressed="true")
    E uma área de texto de observação deve aparecer abaixo do item
    Quando eu digito "CORS wildcard encontrado em /api/users" na área de texto
    Então a observação deve ser salva e permanecer visível

  Cenário: Resetar avaliação de um item
    Dado que eu estou na página de detalhes de um template
    E o item "Verificar headers de CORS" está marcado como "Passou"
    Quando eu clico novamente no botão "Passou" do mesmo item
    Então o item deve voltar ao estado pendente
    E a barra de progresso deve ser atualizada

  Cenário: Exportar resultado do checklist
    Dado que eu estou na página de detalhes de um template
    E eu marquei pelo menos um item como "Passou" e um como "Falhou"
    Quando eu clico no botão "Exportar"
    Então um arquivo Markdown deve ser baixado com o resumo dos resultados
    E o arquivo deve conter as seções "Passou", "Falhou" e "Pendente"
