Feature: Visualização de Templates de Checklist de QA

  Como um Especialista de QA autenticado
  Eu quero visualizar templates pré-definidos de checklists
  Para padronizar e acelerar os processos de validação e testes dos projetos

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
    Então eu devo ser redirecionado para "/checklists/detalhes/{id}"
    E eu devo ver o título do checklist
    E eu devo ver uma lista de itens verificáveis (checkboxes) relacionados àquele template

  Cenário: Interação local com um checklist
    Dado que eu estou na página de detalhes de um template
    Quando eu marco o item "Verificar headers de CORS" como concluído
    Então o checkbox do item deve aparecer marcado
    E a barra de progresso (se existir) deve ser atualizada refletindo a porcentagem de conclusão
