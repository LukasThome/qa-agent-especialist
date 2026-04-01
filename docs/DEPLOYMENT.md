# Deployment Guidelines

Este documento descreve como provisionar o banco de dados MongoDB, subir o servidor Next.js e configurar os ambientes de nuvem do projeto.

---

## 1. Ambientes

O projeto opera em três ambientes distintos, cada um com sua própria base de dados e variáveis de ambiente:

| Ambiente      | Branch    | Plataforma        | URL                                |
| ------------- | --------- | ----------------- | ---------------------------------- |
| `development` | local     | localhost         | `http://localhost:3000`            |
| `staging`     | `develop` | Vercel Preview    | gerada automaticamente pela Vercel |
| `production`  | `main`    | Vercel Production | domínio configurado no projeto     |

---

## 2. MongoDB Atlas — Provisionamento

### 2.1. Criar a conta e o cluster

1. Acesse [mongodb.com/atlas](https://www.mongodb.com/atlas) e crie uma conta (ou faça login).
2. Crie um novo **Project** com o nome `qa-agent-especialist`.
3. Clique em **Build a Database** e escolha:
   - **Tier**: `M0` (gratuito) para staging/dev ou `M10+` para produção.
   - **Provider**: AWS (recomendado `us-east-1` para menor latência com Vercel).
   - **Cluster name**: `qa-agent-cluster`.

### 2.2. Configurar acesso

**Usuário do banco:**

1. Vá em **Database Access** → **Add New Database User**.
2. Crie um usuário com autenticação por senha (ex: `qa-agent-app`).
3. Role: `readWrite` restrito ao database do projeto (`qa-agent-prod` / `qa-agent-staging` / `qa-agent-test`).
4. **Nunca use o usuário `admin` na aplicação.**

**Network Access:**

1. Vá em **Network Access** → **Add IP Address**.
2. Para **produção/staging**: adicione os IPs do Vercel. Como o Vercel usa IPs dinâmicos, adicione `0.0.0.0/0` e compense com autenticação forte (usuário + senha + TLS — o Atlas já força TLS por padrão).
3. Para **desenvolvimento local**: adicione seu IP atual.

### 2.3. Obter a connection string

1. No cluster, clique em **Connect** → **Drivers**.
2. Selecione **Node.js** e copie a connection string no formato:
   ```
   mongodb+srv://<user>:<password>@qa-agent-cluster.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority
   ```
3. Substitua `<user>`, `<password>` e `<dbname>` pelos valores corretos para cada ambiente:

| Ambiente    | `<dbname>`         |
| ----------- | ------------------ |
| development | `qa-agent-dev`     |
| staging     | `qa-agent-staging` |
| production  | `qa-agent-prod`    |
| test (CI)   | `qa-agent-test`    |

### 2.4. Aplicar o schema com Prisma

O Prisma com MongoDB **não usa migrations** — o schema é sincronizado diretamente:

```bash
# Instalar dependências
npm install

# Gerar o Prisma Client
npx prisma generate

# Sincronizar o schema com o Atlas (sem migrations)
npx prisma db push

# Popular o banco com os dados iniciais (templates de checklist)
npx prisma db seed
```

> Rode `prisma db push` e `prisma db seed` para cada ambiente (dev, staging, prod), apontando a `DATABASE_URL` correta.

---

## 3. Next.js — Deploy na Vercel

### 3.1. Conectar o repositório

1. Acesse [vercel.com](https://vercel.com) e faça login com GitHub.
2. Clique em **Add New Project** → importe o repositório `qa-agent-especialist`.
3. Framework Preset: **Next.js** (detectado automaticamente).
4. Clique em **Deploy** — a Vercel criará automaticamente dois ambientes:
   - **Production**: vinculado à branch `main`.
   - **Preview**: gerado automaticamente para cada PR/branch (usado como staging).

### 3.2. Configurar variáveis de ambiente

Na Vercel, vá em **Project Settings → Environment Variables** e adicione as variáveis abaixo. Configure cada uma para o ambiente correto (Production / Preview / Development).

| Variável                                | Descrição                                                             | Ambientes           |
| --------------------------------------- | --------------------------------------------------------------------- | ------------------- |
| `DATABASE_URL`                          | Connection string do MongoDB Atlas                                    | Production, Preview |
| `NEXTAUTH_SECRET`                       | Secret aleatório para NextAuth (min 32 chars)                         | Production, Preview |
| `NEXTAUTH_URL`                          | URL base da aplicação (ex: `https://meudominio.com`)                  | Production          |
| `GOOGLE_CLIENT_ID`                      | Client ID do Google OAuth                                             | Production, Preview |
| `GOOGLE_CLIENT_SECRET`                  | Client Secret do Google OAuth                                         | Production, Preview |
| `GOOGLE_APPLICATION_CREDENTIALS_BASE64` | JSON da Service Account do GCP em Base64                              | Production, Preview |
| `VERTEX_AI_MODEL`                       | Modelo Gemini a usar: `gemini-1.5-flash` (padrão) ou `gemini-1.5-pro` | Production, Preview |
| `VERTEX_AI_LOCATION`                    | Região do Vertex AI (ex: `us-central1`)                               | Production, Preview |
| `ENCRYPTION_KEY`                        | Chave AES para encriptar LLM API Keys dos usuários                    | Production, Preview |
| `SONAR_TOKEN`                           | Token do SonarCloud (usado apenas no CI)                              | —                   |

**Gerar o `NEXTAUTH_SECRET`:**

```bash
openssl rand -base64 32
```

**Gerar o `GOOGLE_APPLICATION_CREDENTIALS_BASE64`:**

```bash
# Faça o download do JSON da Service Account no Google Cloud Console
# e encode em Base64:
base64 -i service-account.json | tr -d '\n'
```

**Gerar o `ENCRYPTION_KEY`:**

```bash
openssl rand -hex 32
```

### 3.3. Configurar o Google OAuth para os ambientes

No [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → Credentials → OAuth 2.0 Client**:

1. Adicione as **Authorized redirect URIs**:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Preview: `https://*.vercel.app/api/auth/callback/google`
   - Production: `https://meudominio.com/api/auth/callback/google`

### 3.4. Domínio customizado (Produção)

1. Em **Project Settings → Domains**, adicione seu domínio (ex: `qaagent.com.br`).
2. Configure os registros DNS conforme instruído pela Vercel (geralmente um `CNAME` ou `A record`).
3. Atualize `NEXTAUTH_URL` para o domínio definitivo.

---

## 4. Google Cloud — Vertex AI

### 4.1. Criar o projeto e habilitar APIs

```bash
# Autenticar na CLI do Google Cloud
gcloud auth login

# Criar projeto (ou usar um existente)
gcloud projects create qa-agent-especialist --name="QA Agent Especialist"
gcloud config set project qa-agent-especialist

# Habilitar as APIs necessárias
gcloud services enable aiplatform.googleapis.com
gcloud services enable storage.googleapis.com
```

### 4.2. Criar a Service Account

```bash
# Criar a service account
gcloud iam service-accounts create qa-agent-app \
  --display-name="QA Agent App Service Account"

# Conceder apenas as permissões necessárias (princípio do menor privilégio)
gcloud projects add-iam-policy-binding qa-agent-especialist \
  --member="serviceAccount:qa-agent-app@qa-agent-especialist.iam.gserviceaccount.com" \
  --role="roles/aiplatform.user"

# Gerar o arquivo JSON de credenciais
gcloud iam service-accounts keys create service-account.json \
  --iam-account=qa-agent-app@qa-agent-especialist.iam.gserviceaccount.com

# Encode para Base64 e adicione como variável de ambiente na Vercel
base64 -i service-account.json | tr -d '\n'
```

> Após gerar o Base64, **delete o arquivo `service-account.json` localmente** e nunca o comite no repositório.

### 4.3. Configurar MongoDB Atlas Vector Search

Os vetores dos PDFs são armazenados no próprio Atlas (sem Vertex AI Vector Search). É necessário criar o índice vetorial uma vez:

1. No Atlas, acesse o cluster → **Browse Collections** → selecione o database de produção.
2. Vá em **Search Indexes** → **Create Search Index** → selecione **JSON Editor**.
3. Selecione a collection `knowledgeChunks` e cole o seguinte índice:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 768,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "locale"
    }
  ]
}
```

> `numDimensions: 768` corresponde ao modelo `text-multilingual-embedding-002` do Vertex AI.

4. Nomeie o índice como `knowledge_vector_index` e clique em **Create**.
5. Repita para os databases `staging` e `dev`.

### 4.4. Pipeline de ingestão dos PDFs (Knowledge Base)

Este processo é **offline** — executado manualmente sempre que novos documentos forem adicionados à base de conhecimento:

```bash
# 1. Coloque os PDFs em /scripts/knowledge-base/pdfs/

# 2. Rode o script de ingestão apontando para o ambiente correto
DATABASE_URL="<connection string do ambiente>" \
GOOGLE_APPLICATION_CREDENTIALS_BASE64="<base64>" \
npx ts-node scripts/ingest-knowledge-base.ts

# O script faz:
# - Parseia os PDFs (pdf-parse)
# - Divide em chunks de ~800 tokens com overlap de 100 tokens
# - Gera embeddings via Vertex AI text-multilingual-embedding-002
# - Upsert dos chunks + vetores na collection knowledgeChunks do MongoDB Atlas
```

**Estrutura de cada documento na collection `knowledgeChunks`:**

```json
{
  "_id": "ObjectId",
  "sourceTitle": "Lessons Learned in Software Testing",
  "pageNumber": 42,
  "chunkIndex": 3,
  "content": "texto do chunk...",
  "embedding": [0.023, -0.041, ...],
  "locale": "en"
}
```

---

## 5. Variáveis de Ambiente — Desenvolvimento Local

Crie um arquivo `.env.local` na raiz do projeto (nunca commite este arquivo):

```env
# MongoDB
DATABASE_URL="mongodb+srv://qa-agent-app:<password>@qa-agent-cluster.xxxxx.mongodb.net/qa-agent-dev?retryWrites=true&w=majority"

# NextAuth
NEXTAUTH_SECRET="<gerado com openssl rand -base64 32>"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="<seu client id>"
GOOGLE_CLIENT_SECRET="<seu client secret>"

# Vertex AI (Gemini — chat do agente)
GOOGLE_APPLICATION_CREDENTIALS_BASE64="<json da service account em base64>"
VERTEX_AI_MODEL="gemini-1.5-flash"
VERTEX_AI_LOCATION="us-central1"

# Encriptação
ENCRYPTION_KEY="<gerado com openssl rand -hex 32>"
```

O arquivo `.env.local` já deve estar no `.gitignore` por padrão no Next.js.

---

## 6. Checklist de Deploy — Produção

Antes de cada release para `main`, verifique:

- [ ] `DATABASE_URL` de produção aponta para `qa-agent-prod` no Atlas
- [ ] `NEXTAUTH_URL` está com o domínio correto (não localhost)
- [ ] Todas as variáveis de ambiente estão configuradas na Vercel (Production)
- [ ] `prisma db push` foi executado contra o banco de produção
- [ ] `prisma db seed` foi executado (se novos templates foram adicionados)
- [ ] Pipeline de CI passou (unit tests, component tests, Sonar, Trivy)
- [ ] PR da `develop` → `main` aprovado com pelo menos 1 review
- [ ] Tag de release criada após o merge (`git tag -a vX.Y.Z`)

---

## 7. Rollback

Em caso de problema em produção:

1. **Vercel**: acesse **Deployments** → selecione o deploy anterior → **Promote to Production** (rollback instantâneo, sem redeploy).
2. **MongoDB**: o Atlas mantém backups automáticos (a partir do tier M2+). Para `M0` (gratuito), faça backups manuais via `mongodump` antes de cada release importante.
