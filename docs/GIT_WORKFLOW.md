# Git Branching Strategy & Workflow

## Overview

O projeto segue um modelo de versionamento baseado no Git Flow simplificado, voltado para manter um histórico limpo e facilitar a revisão de código via Pull Requests (PRs) antes de integrações.

## 1. Branches Principais

- **`main`**: Reflete sempre o estado de produção da aplicação (deployado na Vercel). O código nesta branch deve ser estável e completamente testado. **Push direto bloqueado** — apenas via Pull Request aprovado.
- **`develop`**: A branch de integração principal. Funciona como um ambiente de _staging_ ou de homologação. Todas as novas features concluídas são mergeadas aqui primeiro. **Push direto bloqueado** — apenas via Pull Request aprovado.

## 1.1. Regras de Proteção de Branch (Branch Protection Rules)

Configure as seguintes regras no GitHub para `main` e `develop`:

- Exigir pelo menos **1 aprovação** de code review antes do merge.
- Exigir que a **pipeline de CI passe** (status checks) antes do merge.
- Bloquear push direto (sem PR) para ambas as branches.
- Deletar a branch automaticamente após o merge do PR.

## 2. Padrão de Nomenclatura para Branches Secundárias

Cada nova implementação, correção de bug ou refatoração deve ser feita a partir de uma nova branch originada da `develop`.

Use os seguintes prefixos seguidos de um identificador curto (em inglês ou português, com hifens):

- `feature/` -> Para novas funcionalidades (ex: `feature/google-sso-login`, `feature/chat-ui`)
- `bugfix/` -> Para correção de erros encontrados durante o desenvolvimento ou staging (ex: `bugfix/chat-timeout`)
- `hotfix/` -> **Apenas se originando da `main`**, para correções críticas urgentes em produção (ex: `hotfix/db-connection-crash`)
- `test/` -> Para adição ou ajuste de testes sem mudança de código de produção (ex: `test/e2e-checklist-flow`)
- `chore/` -> Atualização de bibliotecas, configurações de infraestrutura, formatação (ex: `chore/setup-cypress`)
- `docs/` -> Atualizações na documentação.

## 3. Fluxo de Trabalho (Workflow)

### Passo 1: Criar a branch

Antes de iniciar uma tarefa, certifique-se de estar com a `develop` atualizada:

```bash
git checkout develop
git pull origin develop
git checkout -b feature/minha-nova-funcionalidade
```

### Passo 2: Desenvolvimento Orientado por BDD (TDD/BDD Loop)

1. Escreva o arquivo `.feature` na pasta `docs/features/` (ou `cypress/e2e/features/` se for código).
2. Escreva o Step Definition (Cypress/TypeScript) que vai falhar inicialmente.
3. Desenvolva o código (Next.js) realizando _commits_ pequenos e semânticos.
4. Faça o teste passar.

### Passo 3: Commits Semânticos

Utilize o padrão _Conventional Commits_:

- `feat: adiciona componente de lista de checklists`
- `fix: resolve redirecionamento na página de login`
- `test: adiciona cenário para falha de login`
- `docs: atualiza workflow do git no readme`

### Passo 4: Pull Request (PR)

1. Faça o push da sua branch para o repositório remoto:
   ```bash
   git push origin feature/minha-nova-funcionalidade
   ```
2. Abra um Pull Request no GitHub apontando da sua `feature/*` para a `develop`.
3. O PR acionará o CI (GitHub Actions) que vai rodar Linting, Testes Unitários e Testes de Componente.

### Passo 5: Code Review & Merge

1. Outro desenvolvedor ou responsável deve revisar o código, garantindo que as regras de negócios descritas nos arquivos `.feature` foram contempladas.
2. Após a aprovação e a passagem verde da pipeline do CI, a branch é mergeada na `develop`.
3. A branch da feature pode ser deletada.

### Passo 6: Lançamento em Produção (Release)

Quando um conjunto de features estiver testado e validado na `develop`:

1. Um Pull Request é aberto da `develop` apontando para a `main`.
2. Após o merge na `main`, a Vercel automaticamente detectará o push e fará o deploy em ambiente de Produção.
3. Crie uma **tag de release** semântica no commit de merge:
   ```bash
   git tag -a v1.2.0 -m "release: v1.2.0 - adiciona módulo de checklists"
   git push origin v1.2.0
   ```
   Siga o padrão [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`.

### Passo 6.1: Hotfix — Back-merge para `develop`

Após o merge de um `hotfix/*` na `main` e o deploy em produção, é **obrigatório** back-mergear a correção para a `develop` para evitar regressão no próximo release:

```bash
git checkout develop
git pull origin develop
git merge --no-ff hotfix/nome-do-hotfix
git push origin develop
```
