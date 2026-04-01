# AI Agent Strategy (Vertex AI)

To create an agent that answers based on specific PDFs and books, we must implement a **Retrieval-Augmented Generation (RAG)** architecture using Google Cloud tools.

## 1. Knowledge Ingestion Pipeline (Offline Process)

Before the web app can answer questions, the documents must be processed:

1. **Document Parsing**: Extract text from the provided PDFs and Books.
2. **Chunking**: Split the text into smaller, manageable chunks (e.g., 500-1000 tokens) with some overlap.
3. **Embedding**: Pass these chunks through an embedding model. Use Vertex AI **`text-multilingual-embedding-002`** (replaces the deprecated `textembedding-gecko`; supports Portuguese and English natively, which aligns with the i18n requirement).
4. **Vector Store**: Os vetores são armazenados no **MongoDB Atlas Vector Search** — o mesmo cluster já usado para os dados da aplicação. Isso elimina a necessidade do Vertex AI Vector Search (~$65/mês fixo) e mantém o custo em $0 no tier M0.

> **Por que não Vertex AI Vector Search?** Custo fixo alto independente de uso. O Atlas Vector Search é equivalente para o volume de documentos deste projeto e está incluso no plano gratuito do Atlas.

## 2. Querying Pipeline (Runtime / Next.js Backend)

When a user asks a question in the app:

1. User prompt is sent to the Next.js backend along with the last N conversation turns (e.g., last 6 messages) to maintain conversational context.
2. Backend creates an embedding of the user's current question.
3. Backend consulta o **MongoDB Atlas Vector Search** para recuperar os top-K chunks mais relevantes dos PDFs/livros. Cada chunk deve carregar metadados: `{ sourceTitle, pageNumber, chunkIndex }`.
4. Backend constructs a prompt for the LLM via **Vertex AI Gemini** (`gemini-1.5-flash` por padrão — econômico; upgrade para `gemini-1.5-pro` disponível para contas Premium via configuração):

   ```text
   You are an expert QA Specialist. Answer the user's question using ONLY the following context.
   If the answer is not in the context, say exactly: "Não possuo informações em minha base de conhecimento especialista para responder a esta pergunta."
   After your answer, list the sources you used in the format: "Fonte: [Book/PDF Title], p. [Page]".

   Context:
   [Insert retrieved chunks here, each prefixed with its source metadata]

   Conversation History:
   [Insert last N turns here]

   Question:
   [User Question]
   ```

5. The LLM generates the response, which is streamed back to the frontend UI via the Vercel AI SDK.
6. The complete user message and agent response are persisted to the database as a new chat history entry.

## 3. System Prompt Customization

The agent needs a strict persona:

- **Role**: Senior Quality Assurance Engineer.
- **Tone**: Professional, analytical, precise.
- **Language**: Respond in the same language the user wrote in (Portuguese or English).
- **Constraint**: Must rely exclusively on the retrieved context chunks. Must cite the source (book title and page) after every answer.
- **Out-of-scope fallback**: If the retrieved context does not contain relevant information, respond with: `"Não possuo informações em minha base de conhecimento especialista para responder a esta pergunta."` (or the English equivalent if the user wrote in English).
