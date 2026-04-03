/**
 * Fixtures de desenvolvimento — usados como fallback quando o banco não está disponível.
 * Nunca importar em código de produção diretamente.
 */
import type { TemplateDetailDto, TemplateDto } from "./checklists"

export const DEV_TEMPLATES: TemplateDto[] = [
  {
    id: "dev-security",
    title: "Checklist de Segurança de API",
    description: "Validações essenciais de segurança para APIs REST e GraphQL.",
    category: "SECURITY",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "dev-frontend",
    title: "Checklist de Frontend",
    description:
      "Validações de qualidade para interfaces web: funcionalidade, responsividade e UX.",
    category: "FRONTEND",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "dev-backend",
    title: "Checklist de Testes de Backend",
    description:
      "Cobertura de testes para APIs de backend: contratos, schemas e edge cases.",
    category: "BACKEND",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "dev-accessibility",
    title: "Checklist de Acessibilidade",
    description:
      "Verificações de acessibilidade baseadas nas diretrizes WCAG 2.1 AA.",
    category: "ACCESSIBILITY",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "dev-performance",
    title: "Checklist de Performance",
    description:
      "Validações de performance para aplicações web: carregamento, métricas Core Web Vitals.",
    category: "PERFORMANCE",
    itemCount: 10,
    locale: "pt",
  },
]

export const DEV_TEMPLATE_DETAILS: Record<string, TemplateDetailDto> = {
  "dev-security": {
    ...DEV_TEMPLATES[0],
    items: [
      { id: "sec-01", content: "Verificar headers de CORS", order: 1 },
      {
        id: "sec-02",
        content: "Validar autenticação JWT (expiração, assinatura, claims)",
        order: 2,
      },
      { id: "sec-03", content: "Testar rate limiting e throttling", order: 3 },
      {
        id: "sec-04",
        content: "Verificar exposição de dados sensíveis nas respostas",
        order: 4,
      },
      { id: "sec-05", content: "Testar SQL/NoSQL injection", order: 5 },
      {
        id: "sec-06",
        content: "Verificar autorização em todos os endpoints (IDOR)",
        order: 6,
      },
      {
        id: "sec-07",
        content: "Testar respostas com dados de outros usuários (isolamento)",
        order: 7,
      },
      {
        id: "sec-08",
        content: "Validar que tokens expirados retornam 401",
        order: 8,
      },
      {
        id: "sec-09",
        content: "Verificar logs de auditoria para ações sensíveis",
        order: 9,
      },
      {
        id: "sec-10",
        content: "Testar HTTPS obrigatório (sem fallback para HTTP)",
        order: 10,
      },
    ],
  },
  "dev-frontend": {
    ...DEV_TEMPLATES[1],
    items: [
      {
        id: "fe-01",
        content: "Validar responsividade em mobile (320px), tablet e desktop",
        order: 1,
      },
      {
        id: "fe-02",
        content: "Testar navegação por teclado (Tab, Enter, Escape)",
        order: 2,
      },
      {
        id: "fe-03",
        content: "Verificar mensagens de erro em formulários inválidos",
        order: 3,
      },
      {
        id: "fe-04",
        content: "Testar estados de loading e skeleton screens",
        order: 4,
      },
      {
        id: "fe-05",
        content: "Verificar comportamento com conexão lenta (throttle 3G)",
        order: 5,
      },
      {
        id: "fe-06",
        content: "Testar fluxos com JavaScript desabilitado",
        order: 6,
      },
      {
        id: "fe-07",
        content: "Validar títulos de página e meta tags (SEO básico)",
        order: 7,
      },
      {
        id: "fe-08",
        content: "Verificar contraste de cores (WCAG AA mínimo)",
        order: 8,
      },
      {
        id: "fe-09",
        content: "Testar comportamento de inputs com caracteres especiais",
        order: 9,
      },
      {
        id: "fe-10",
        content: "Validar feedbacks de sucesso e erro (toasts, alertas)",
        order: 10,
      },
    ],
  },
  "dev-backend": {
    ...DEV_TEMPLATES[2],
    items: [
      {
        id: "be-01",
        content: "Validar schema JSON das respostas de sucesso",
        order: 1,
      },
      {
        id: "be-02",
        content:
          "Testar todos os status codes esperados (200, 201, 400, 401, 403, 404, 500)",
        order: 2,
      },
      {
        id: "be-03",
        content: "Validar paginação (limites, offsets, total count)",
        order: 3,
      },
      {
        id: "be-04",
        content: "Testar endpoints com payload vazio ou malformado",
        order: 4,
      },
      {
        id: "be-05",
        content: "Verificar que campos obrigatórios ausentes retornam 400",
        order: 5,
      },
      {
        id: "be-06",
        content: "Testar limites de tamanho de payload",
        order: 6,
      },
      {
        id: "be-07",
        content: "Validar ordenação e filtros de listagens",
        order: 7,
      },
      {
        id: "be-08",
        content: "Testar idempotência em operações PUT/PATCH",
        order: 8,
      },
      {
        id: "be-09",
        content: "Verificar headers de resposta (Content-Type, Cache-Control)",
        order: 9,
      },
      {
        id: "be-10",
        content: "Testar comportamento sob carga (pelo menos 10 req/s)",
        order: 10,
      },
    ],
  },
  "dev-accessibility": {
    ...DEV_TEMPLATES[3],
    items: [
      {
        id: "a11y-01",
        content: "Verificar contraste mínimo de 4.5:1 para texto normal",
        order: 1,
      },
      {
        id: "a11y-02",
        content: "Todos os elementos interativos acessíveis por teclado",
        order: 2,
      },
      {
        id: "a11y-03",
        content: "Imagens com atributo alt descritivo",
        order: 3,
      },
      {
        id: "a11y-04",
        content: "Formulários com labels associados corretamente",
        order: 4,
      },
      {
        id: "a11y-05",
        content: "Hierarquia de headings lógica (H1 → H2 → H3)",
        order: 5,
      },
      {
        id: "a11y-06",
        content: "Focus visível em todos os elementos interativos",
        order: 6,
      },
      {
        id: "a11y-07",
        content: "Testar com leitor de tela (NVDA/VoiceOver)",
        order: 7,
      },
      {
        id: "a11y-08",
        content: "Verificar aria-labels em botões sem texto visível",
        order: 8,
      },
      {
        id: "a11y-09",
        content: "Testar com zoom de 200% sem perda de funcionalidade",
        order: 9,
      },
      {
        id: "a11y-10",
        content:
          "Validar que erros de formulário são anunciados por screen readers",
        order: 10,
      },
    ],
  },
  "dev-performance": {
    ...DEV_TEMPLATES[4],
    items: [
      {
        id: "perf-01",
        content: "Lighthouse score ≥ 90 em Performance",
        order: 1,
      },
      {
        id: "perf-02",
        content: "LCP (Largest Contentful Paint) < 2.5s",
        order: 2,
      },
      { id: "perf-03", content: "FID (First Input Delay) < 100ms", order: 3 },
      {
        id: "perf-04",
        content: "CLS (Cumulative Layout Shift) < 0.1",
        order: 4,
      },
      {
        id: "perf-05",
        content: "Imagens otimizadas (WebP, tamanho correto, lazy loading)",
        order: 5,
      },
      {
        id: "perf-06",
        content: "Verificar cache de assets estáticos (Cache-Control headers)",
        order: 6,
      },
      {
        id: "perf-07",
        content: "Bundle JS < 200KB gzipped na primeira carga",
        order: 7,
      },
      {
        id: "perf-08",
        content: "Testar time to first byte (TTFB) < 600ms",
        order: 8,
      },
      {
        id: "perf-09",
        content: "Verificar que fontes não causam FOUT/FOIT",
        order: 9,
      },
      {
        id: "perf-10",
        content: "Testar performance em dispositivo mobile real (não simulado)",
        order: 10,
      },
    ],
  },
}
