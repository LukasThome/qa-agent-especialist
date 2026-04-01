# Design System — QA Agent Specialist

Estilo visual: **Dark Web3** — moderno, técnico e profissional. Voltado para QA Engineers que passam horas na ferramenta. A estética comunica precisão, tecnologia e confiança.

---

## 1. Identidade Visual

### 1.1. Paleta de Cores

#### Base (backgrounds)

| Token         | Hex       | Uso                                |
| ------------- | --------- | ---------------------------------- |
| `bg-deep`     | `#050A14` | Background global (página inteira) |
| `bg-surface`  | `#0C1524` | Cards, painéis, sidebar            |
| `bg-elevated` | `#111E30` | Modais, dropdowns, tooltips        |
| `bg-border`   | `#1A2D45` | Bordas sutis de separação          |

#### Accent (identidade da marca)

| Token              | Hex         | Uso                                                   |
| ------------------ | ----------- | ----------------------------------------------------- |
| `accent-primary`   | `#00D4FF`   | Cyan elétrico — CTAs principais, links, ícones ativos |
| `accent-secondary` | `#7C3AED`   | Violeta — destaques secundários, badges Premium       |
| `accent-glow`      | `#00D4FF33` | Versão 20% opaca do cyan — glows, halos               |

#### Semânticas

| Token     | Hex       | Uso                                |
| --------- | --------- | ---------------------------------- |
| `success` | `#10B981` | Testes passando, ações confirmadas |
| `warning` | `#F59E0B` | Alertas, limite de quota próximo   |
| `error`   | `#EF4444` | Erros, testes falhando             |
| `info`    | `#3B82F6` | Informações neutras                |

#### Texto

| Token            | Hex       | Uso                                      |
| ---------------- | --------- | ---------------------------------------- |
| `text-primary`   | `#E8F4FD` | Títulos, texto principal                 |
| `text-secondary` | `#7A9BBC` | Labels, descrições, texto de suporte     |
| `text-muted`     | `#3D5A73` | Placeholders, texto desabilitado         |
| `text-code`      | `#A8D8A8` | Blocos de código nas respostas do agente |

---

### 1.2. Tipografia

| Papel          | Fonte            | Peso | Tamanho          |
| -------------- | ---------------- | ---- | ---------------- |
| Títulos (H1)   | `Inter`          | 700  | 2rem (32px)      |
| Títulos (H2)   | `Inter`          | 600  | 1.5rem (24px)    |
| Títulos (H3)   | `Inter`          | 600  | 1.25rem (20px)   |
| Corpo de texto | `Inter`          | 400  | 0.9375rem (15px) |
| Labels / UI    | `Inter`          | 500  | 0.8125rem (13px) |
| Código / mono  | `JetBrains Mono` | 400  | 0.875rem (14px)  |

Fontes via **Google Fonts** / **next/font** (sem FOUT):

```typescript
// src/app/layout.tsx
import { Inter, JetBrains_Mono } from "next/font/google"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })
```

---

### 1.3. Efeitos Visuais

#### Glassmorphism

Cards e painéis principais usam o efeito de vidro fosco:

```css
.glass-card {
  background: rgba(12, 21, 36, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 12px;
}
```

#### Gradient Borders

Bordas com gradiente nos cards de destaque (ex: plano Premium, card do agente):

```css
.gradient-border {
  border: 1px solid transparent;
  background:
    linear-gradient(#0c1524, #0c1524) padding-box,
    linear-gradient(135deg, #00d4ff, #7c3aed) border-box;
  border-radius: 12px;
}
```

#### Glow / Neon

Botões e ícones ativos emitem um halo cyan:

```css
.glow-cyan {
  box-shadow:
    0 0 20px rgba(0, 212, 255, 0.3),
    0 0 60px rgba(0, 212, 255, 0.1);
}
```

#### Grid de fundo

Background da aplicação tem um grid sutil para reforçar a estética técnica:

```css
body {
  background-color: #050a14;
  background-image:
    linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px);
  background-size: 40px 40px;
}
```

---

### 1.4. Iconografia

- Biblioteca: **Lucide React** (clean, consistente, treeshakeable)
- Tamanhos: `16px` (inline), `20px` (UI padrão), `24px` (destaque)
- Cor padrão: `text-secondary (#7A9BBC)`
- Cor ativo: `accent-primary (#00D4FF)`

---

### 1.5. Bordas e Raios

| Token          | Valor    | Uso                  |
| -------------- | -------- | -------------------- |
| `rounded-sm`   | `6px`    | Badges, tags, inputs |
| `rounded-md`   | `10px`   | Botões, chips        |
| `rounded-lg`   | `12px`   | Cards, painéis       |
| `rounded-xl`   | `16px`   | Modais, drawers      |
| `rounded-full` | `9999px` | Avatares, toggles    |

---

## 2. Componentes

### 2.1. Botões

```
Primário:  [  Enviar Mensagem  ]
           bg: gradient cyan→violet | texto: branco | glow-cyan no hover

Secundário: [  Ver Templates  ]
            bg: transparente | border: 1px #1A2D45 | hover: border cyan 20%

Destrutivo: [  Sair  ]
            bg: transparente | texto: error | hover: bg error/10
```

**Variantes de tamanho:** `sm` (32px altura) | `md` (40px) | `lg` (48px)

**Estado de loading:** spinner animado substitui ícone, texto vira "Carregando..."

---

### 2.2. Input / Textarea

```
┌─────────────────────────────────────────────────────┐
│  Digite sua pergunta para o agente de QA...          │
│                                                      │
│                                          [ Enviar ↑ ]│
└─────────────────────────────────────────────────────┘
```

- Background: `bg-elevated`
- Border: `bg-border` em repouso → `accent-primary` em foco (com glow sutil)
- O textarea do chat expande verticalmente (auto-resize)
- `JetBrains Mono` para campos de API Key e código

---

### 2.3. Cards de Checklist

```
┌──────────────────────────────┐  ← gradient-border
│  🔒  SECURITY                │  ← categoria com cor semântica
│                              │
│  API Security Checklist      │  ← título
│  32 itens · ~15 min          │  ← metadado
│                              │
│  ████████░░░░  62%           │  ← progress bar (só se em progresso)
│                              │
│  [ Abrir Checklist → ]       │
└──────────────────────────────┘
```

Cores por categoria:
| Categoria | Cor da badge |
|---|---|
| FRONTEND | `#00D4FF` (cyan) |
| BACKEND | `#7C3AED` (violeta) |
| SECURITY | `#EF4444` (vermelho) |
| ACCESSIBILITY | `#10B981` (verde) |
| PERFORMANCE | `#F59E0B` (âmbar) |

---

### 2.4. Chat Bubble

**Usuário:**

```
                           ┌──────────────────────────┐
                           │ O que é teste de fumaça? │
                           └──────────────────────────┘
                                               Lucas ▸ agora
```

**Agente:**

````
  ┌─────────────────────────────────────────────────────┐
  │ 🤖  QA Agent                                        │
  ├─────────────────────────────────────────────────────┤
  │ Teste de fumaça (*Smoke Test*) é...                 │
  │                                                     │
  │ ```typescript                                       │
  │ // exemplo de código                                │
  │ ```                                                 │
  │                                                     │
  │ **Fonte:** Testing Computer Software, p. 87         │
  └─────────────────────────────────────────────────────┘
````

- Background usuário: `accent-primary/10` com border `accent-primary/20`
- Background agente: `bg-surface` com border `bg-border`
- Markdown renderizado (`react-markdown` + `rehype-highlight` para syntax highlighting)
- Streaming: cursor piscante `▋` enquanto a resposta chega

---

### 2.5. Sidebar de Navegação

```
┌─────────────────┐
│  ⬡  QA Agent   │  ← logo
├─────────────────┤
│                 │
│  ◉  Dashboard   │  ← item ativo: linha vertical cyan à esquerda
│  ○  Chat        │
│  ○  Checklists  │
│  ○  Perfil      │
│                 │
├─────────────────┤
│  🟢  FREE PLAN  │  ← badge de plano
│  [Fazer Upgrade]│
├─────────────────┤
│  [Avatar] Lucas │  ← avatar + nome
│         [Sair]  │
└─────────────────┘
```

- Largura: `240px` desktop | collapsible em tablet | drawer em mobile
- Item ativo: `bg-elevated` + barra vertical `2px accent-primary` à esquerda
- Badge de plano: FREE em `bg-border` / PREMIUM com `gradient-border` violet→cyan

---

### 2.6. Badge de Plano

```
FREE:     [ ○  FREE    ]   → bg: bg-border, texto: text-secondary
PREMIUM:  [ ★  PREMIUM ]   → gradient-border, texto: cyan, glow sutil
```

---

### 2.7. Feedback de Estado (Toast/Notifications)

Posição: canto inferior direito

```
┌────────────────────────────────┐
│  ✓  Perfil atualizado          │  success: borda verde
└────────────────────────────────┘

┌────────────────────────────────┐
│  ⚠  Limite diário atingido     │  warning: borda âmbar
└────────────────────────────────┘
```

Biblioteca: **Sonner** (leve, moderna, compatível com Next.js App Router)

---

## 3. Layout das Páginas

### 3.1. `/login` — Tela de entrada

```
┌─────────────────────────────────────────────────────────┐
│                   [grid de fundo]                        │
│                                                         │
│              ⬡  QA Agent Specialist                     │  ← logo centralizado
│         Seu assistente de QA com IA                     │
│                                                         │
│    ┌────────────────────────────────────────┐           │
│    │          glass-card centralizado       │           │
│    │                                        │           │
│    │   Bem-vindo                            │           │
│    │   Faça login para acessar o agente     │           │
│    │                                        │           │
│    │   [G]  Entrar com Google               │  ← botão primário (glow)
│    │                                        │           │
│    │   ─────── ou ──────────────────────    │           │
│    │   E-mail  [_____________________]      │           │
│    │   Senha   [_____________________]      │           │
│    │              [ Entrar com e-mail ]      │           │
│    └────────────────────────────────────────┘           │
│                                                         │
│         ✦ partículas animadas ao fundo                  │
└─────────────────────────────────────────────────────────┘
```

---

### 3.2. `/dashboard` — Visão geral

```
┌──────────┬────────────────────────────────────────────┐
│          │  Olá, Lucas 👋                              │
│ Sidebar  │  Aqui está seu resumo de hoje               │
│          │                                             │
│          │  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│          │  │Msgs hoje │ │Checklists│ │  Plano   │   │  ← stat cards
│          │  │  12/20   │ │  3 abrt. │ │  FREE    │   │
│          │  └──────────┘ └──────────┘ └──────────┘   │
│          │                                             │
│          │  Conversas Recentes                         │
│          │  ┌─────────────────────────────────────┐   │
│          │  │ "O que é teste de regressão?"  14:22│   │
│          │  │ "BDD vs TDD explicado"         13:05│   │
│          │  └─────────────────────────────────────┘   │
│          │                                             │
│          │  Checklists em Progresso                    │
│          │  ┌──────────────┐ ┌──────────────┐         │
│          │  │ API Security │ │  Frontend QA │         │
│          │  │ ████░░  62%  │ │ ██░░░░  30%  │         │
│          │  └──────────────┘ └──────────────┘         │
└──────────┴────────────────────────────────────────────┘
```

---

### 3.3. `/chat` — Agente de IA

```
┌──────────┬──────────────────────────────┬─────────────┐
│          │  🤖 QA Agent Specialist       │  Histórico  │
│ Sidebar  │  Baseado em literatura QA     │  ──────────│
│          │ ─────────────────────────────│  > Conversa │
│          │                              │    de hoje  │
│          │  [área de mensagens]         │  > Ontem    │
│          │                              │  > 28/03    │
│          │  [bubble usuário]            │             │
│          │  [bubble agente streaming]   │             │
│          │                              │             │
│          │ ─────────────────────────────│             │
│          │  [textarea com auto-resize]  │             │
│          │  Shift+Enter = nova linha    │             │
│          │              [ Enviar ↑ ]    │             │
└──────────┴──────────────────────────────┴─────────────┘
```

- Painel de histórico: colapsável, `280px` de largura
- Área de mensagens: scroll infinito, mais novas embaixo
- Warning de quota: banner fixo no topo da área de chat quando usuário FREE está em 80% do limite

---

### 3.4. `/checklists` — Biblioteca de templates

```
┌──────────┬────────────────────────────────────────────┐
│          │  QA Checklists                              │
│ Sidebar  │  Filtre por categoria:                      │
│          │  [Todos] [Frontend] [Backend] [Security]... │  ← filter pills
│          │                                             │
│          │  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│          │  │  card 1  │ │  card 2  │ │  card 3  │   │
│          │  └──────────┘ └──────────┘ └──────────┘   │
│          │  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│          │  │  card 4  │ │  card 5  │ │  card 6  │   │
│          │  └──────────┘ └──────────┘ └──────────┘   │
└──────────┴────────────────────────────────────────────┘
```

---

### 3.5. `/checklists/[id]` — Detalhe do template

```
┌──────────┬────────────────────────────────────────────┐
│          │  ← Voltar   API Security Checklist          │
│ Sidebar  │  SECURITY · 32 itens                        │
│          │                                             │
│          │  Progresso: ████████░░░░░░  50%  16/32      │
│          │                                             │
│          │  ☑  Verificar headers de CORS               │
│          │  ☑  Validar autenticação JWT                │
│          │  ☐  Testar rate limiting                    │  ← checkbox interativo
│          │  ☐  Verificar exposição de dados sensíveis  │
│          │  ☐  Testar SQL injection                    │
│          │  ...                                        │
└──────────┴────────────────────────────────────────────┘
```

---

### 3.6. `/perfil` — Perfil do usuário

```
┌──────────┬────────────────────────────────────────────┐
│          │  Meu Perfil                                 │
│ Sidebar  │                                             │
│          │  [ Dados Pessoais | Segurança | Assinatura ]│  ← tabs
│          │                                             │
│          │  ┌────────────────────────────────────┐    │
│          │  │  [Avatar]  Lucas Ferreira           │    │
│          │  │           QA Engineer               │    │
│          │  │                                     │    │
│          │  │  Nome  [____________________]       │    │
│          │  │  Email [____________________]       │    │
│          │  │                                     │    │
│          │  │  Custom LLM API Key                 │    │
│          │  │  [sk-...████████████████] [👁]      │    │
│          │  │                                     │    │
│          │  │  Idioma  [ Português ▾ ]            │    │
│          │  │                                     │    │
│          │  │           [ Salvar Alterações ]     │    │
│          │  └────────────────────────────────────┘    │
└──────────┴────────────────────────────────────────────┘
```

---

## 4. Responsividade

| Breakpoint | Largura    | Comportamento da Sidebar                      |
| ---------- | ---------- | --------------------------------------------- |
| `mobile`   | < 768px    | Sidebar vira **bottom navigation** (4 ícones) |
| `tablet`   | 768–1024px | Sidebar colapsada (só ícones, `64px`)         |
| `desktop`  | > 1024px   | Sidebar expandida (`240px`) com labels        |

**Bottom navigation (mobile):**

```
┌──────────────────────────────────────────┐
│  [⊞ Dashboard] [💬 Chat] [☑ Lists] [👤] │
└──────────────────────────────────────────┘
```

---

## 5. Motion & Animações

Princípio: animações **rápidas e funcionais** — comunicam estado, não distraem.

| Elemento             | Animação                              | Duração                   |
| -------------------- | ------------------------------------- | ------------------------- |
| Entrada de página    | fade + slide up `8px`                 | `200ms ease-out`          |
| Cards no hover       | `translateY(-2px)` + glow intensifica | `150ms ease`              |
| Botão primário hover | glow aumenta, scale `1.02`            | `150ms ease`              |
| Chat bubble entrada  | fade + slide from bottom `8px`        | `200ms ease-out`          |
| Streaming cursor `▋` | blink                                 | `800ms step-end infinite` |
| Sidebar item ativo   | barra lateral desliza da esquerda     | `200ms ease`              |
| Toast notification   | slide in from right                   | `300ms spring`            |
| Progress bar         | fill animado                          | `600ms ease-in-out`       |
| Skeleton loading     | shimmer da esquerda para direita      | `1.5s infinite`           |

Biblioteca recomendada: **Framer Motion** — integra com Next.js App Router, suporta layout animations e gestos.

```typescript
// Exemplo de entrada de página
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.2, ease: 'easeOut' }}
>
```

---

## 6. Configuração Tailwind

Adicione os tokens ao `tailwind.config.ts`:

```typescript
import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          deep: "#050A14",
          surface: "#0C1524",
          elevated: "#111E30",
          border: "#1A2D45",
        },
        accent: {
          primary: "#00D4FF",
          secondary: "#7C3AED",
          glow: "rgba(0, 212, 255, 0.2)",
        },
        text: {
          primary: "#E8F4FD",
          secondary: "#7A9BBC",
          muted: "#3D5A73",
          code: "#A8D8A8",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        "glow-cyan":
          "0 0 20px rgba(0, 212, 255, 0.3), 0 0 60px rgba(0, 212, 255, 0.1)",
        "glow-violet":
          "0 0 20px rgba(124, 58, 237, 0.3), 0 0 60px rgba(124, 58, 237, 0.1)",
      },
      backgroundImage: {
        "grid-pattern": `
          linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px)
        `,
      },
      backgroundSize: {
        grid: "40px 40px",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        blink: "blink 800ms step-end infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
}

export default config
```

---

## 7. Referências Visuais

Projetos e interfaces que capturam a estética alvo:

- **Linear.app** — sidebar clean, dark, tipografia precisa
- **Vercel Dashboard** — densidade de informação sem poluição visual
- **Raycast** — glassmorphism funcional, não decorativo
- **Planetscale Dashboard** — dark theme para desenvolvedores
- **Resend.com** — Web3-adjacent, minimalista e técnico
