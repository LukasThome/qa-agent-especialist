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
      {
        id: "sec-01",
        content: "Verificar headers de CORS",
        order: 1,
        steps: [
          "Envie uma requisição com Origin de domínio não autorizado e confirme que o servidor retorna erro 403 ou ausência do header Access-Control-Allow-Origin.",
          "Verifique que Access-Control-Allow-Methods lista apenas os verbos necessários (não use *).",
          "Confirme que Access-Control-Allow-Credentials: true só aparece junto com uma origem explícita, nunca com wildcard.",
          "Teste preflight OPTIONS e valide que o status retornado é 204 com os headers corretos.",
        ],
      },
      {
        id: "sec-02",
        content: "Validar autenticação JWT (expiração, assinatura, claims)",
        order: 2,
        steps: [
          "Envie um token com assinatura adulterada (altere um caractere no payload) e confirme que a API retorna 401.",
          "Use um token expirado (exp no passado) e valide a resposta 401 com mensagem de token expirado.",
          "Remova o campo exp do payload e confirme que tokens sem expiração são rejeitados.",
          "Verifique que claims obrigatórios (sub, iss, aud) são validados e que a ausência de qualquer um resulta em rejeição.",
          "Teste o algoritmo 'none' no header do JWT — a API deve recusar explicitamente algoritmos não assinados.",
        ],
      },
      {
        id: "sec-03",
        content: "Testar rate limiting e throttling",
        order: 3,
        steps: [
          "Dispare mais requisições do que o limite configurado (ex.: 100 req/min) e confirme que a API retorna 429.",
          "Verifique os headers Retry-After ou X-RateLimit-Reset na resposta 429.",
          "Teste rate limit por IP: use diferentes IPs e confirme que o limite é por cliente, não global.",
          "Valide que após o período de reset o acesso é restaurado automaticamente.",
        ],
      },
      {
        id: "sec-04",
        content: "Verificar exposição de dados sensíveis nas respostas",
        order: 4,
        steps: [
          "Inspecione todas as respostas JSON em busca de campos como password, passwordHash, secret, apiKey, token.",
          "Confirme que dados de cartão de crédito (PAN, CVV) nunca aparecem completos — apenas mascarados.",
          "Verifique que IDs internos de banco de dados não são expostos quando há alternativa (use UUIDs públicos).",
          "Analise os headers de resposta e remova Server, X-Powered-By e outros que revelem stack técnico.",
        ],
      },
      {
        id: "sec-05",
        content: "Testar SQL/NoSQL injection",
        order: 5,
        steps: [
          "Injete payloads clássicos como ' OR '1'='1 em campos de busca e filtros.",
          'Para MongoDB, teste operadores como {"$gt": ""} em campos de login ou filtro.',
          "Confirme que erros de banco de dados não são expostos — mensagens genéricas devem ser retornadas.",
          "Use uma ferramenta como SQLMap (com autorização) para varredura automatizada dos endpoints.",
          "Verifique que o código usa prepared statements ou ORM com parametrização, nunca concatenação de strings.",
        ],
      },
      {
        id: "sec-06",
        content: "Verificar autorização em todos os endpoints (IDOR)",
        order: 6,
        steps: [
          "Autentique com usuário A, obtenha o ID de um recurso seu, depois autentique com usuário B e tente acessar o mesmo ID.",
          "Teste todos os verbos (GET, PUT, PATCH, DELETE) para o recurso alheio.",
          "Verifique endpoints administrativos com um token de usuário comum — devem retornar 403.",
          "Tente acessar recursos com IDs sequenciais (ex.: /users/1, /users/2) para verificar enumeração.",
        ],
      },
      {
        id: "sec-07",
        content: "Testar respostas com dados de outros usuários (isolamento)",
        order: 7,
        steps: [
          "Em listagens paginadas, confirme que só aparecem registros do usuário autenticado.",
          "Teste filtros de busca tentando injetar condições que retornem dados de outros usuários.",
          "Verifique que operações em batch (bulk update/delete) aplicam o filtro de ownership.",
          "Confirme que webhooks e callbacks só entregam eventos para o usuário correto.",
        ],
      },
      {
        id: "sec-08",
        content: "Validar que tokens expirados retornam 401",
        order: 8,
        steps: [
          "Gere um token válido e espere sua expiração (ou manipule o exp para o passado).",
          "Faça uma requisição com esse token e confirme o status 401.",
          "Verifique que a mensagem de erro não revela informações internas (ex.: stack trace).",
          "Confirme que o cliente recebe indicação de que deve renovar o token (ex.: header WWW-Authenticate).",
        ],
      },
      {
        id: "sec-09",
        content: "Verificar logs de auditoria para ações sensíveis",
        order: 9,
        steps: [
          "Execute ações sensíveis (login, troca de senha, exclusão de conta) e verifique que foram registradas no log.",
          "Confirme que o log inclui: timestamp, userId, IP, endpoint e resultado (sucesso/falha).",
          "Teste falha de autenticação e verifique que tentativas malsucedidas também são logadas.",
          "Verifique que logs não contêm senhas ou tokens em claro.",
        ],
      },
      {
        id: "sec-10",
        content: "Testar HTTPS obrigatório (sem fallback para HTTP)",
        order: 10,
        steps: [
          "Acesse a API via HTTP e confirme redirecionamento 301/308 para HTTPS (ou rejeição com 400).",
          "Verifique o header Strict-Transport-Security (HSTS) com max-age adequado (≥ 1 ano).",
          "Confirme que cookies possuem a flag Secure.",
          "Teste com ferramenta como SSL Labs para verificar configuração TLS (versão mínima TLS 1.2, suites seguras).",
        ],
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
        steps: [
          "Abra o DevTools e teste nos breakpoints 320px, 375px, 768px, 1024px e 1440px.",
          "Verifique que nenhum elemento causa scroll horizontal indesejado em nenhuma largura.",
          "Confirme que imagens e vídeos redimensionam proporcionalmente e não transbordam o container.",
          "Teste em dispositivo físico (ou BrowserStack) além do simulador do browser.",
          "Verifique que menus de navegação colapsam corretamente em mobile.",
        ],
      },
      {
        id: "fe-02",
        content: "Testar navegação por teclado (Tab, Enter, Escape)",
        order: 2,
        steps: [
          "Use Tab para percorrer todos os elementos interativos e confirme que a ordem segue o fluxo visual.",
          "Pressione Enter/Space em botões e links e confirme que as ações esperadas são disparadas.",
          "Abra modais/dropdowns e confirme que Escape os fecha e devolve o foco ao elemento que os abriu.",
          "Verifique que o foco nunca fica preso em elementos não visíveis ou fora do fluxo.",
        ],
      },
      {
        id: "fe-03",
        content: "Verificar mensagens de erro em formulários inválidos",
        order: 3,
        steps: [
          "Submeta o formulário vazio e confirme que cada campo obrigatório exibe sua mensagem de erro.",
          "Teste formatos inválidos (email sem @, CPF com letras) e verifique mensagens específicas.",
          "Confirme que mensagens de erro são associadas ao campo via aria-describedby.",
          "Verifique que após correção do campo o erro desaparece (ou ao menos na próxima submissão).",
        ],
      },
      {
        id: "fe-04",
        content: "Testar estados de loading e skeleton screens",
        order: 4,
        steps: [
          "Simule conexão lenta (DevTools > Network > Slow 3G) e confirme que skeletons aparecem durante o carregamento.",
          "Verifique que botões de submit ficam desabilitados durante o loading para evitar duplo envio.",
          "Confirme que o estado de loading tem duração máxima — se a requisição demorar demais, exiba erro.",
          "Teste loading em listagens paginadas: confirme que o skeleton reflete o número esperado de itens.",
        ],
      },
      {
        id: "fe-05",
        content: "Verificar comportamento com conexão lenta (throttle 3G)",
        order: 5,
        steps: [
          "Ative o throttle 3G no DevTools e navegue pelos fluxos principais.",
          "Confirme que a aplicação permanece utilizável — sem telas em branco ou travamentos.",
          "Verifique que requisições com timeout exibem mensagem de erro adequada ao usuário.",
          "Teste offline mode: confirme mensagem clara quando não há conexão.",
        ],
      },
      {
        id: "fe-06",
        content: "Testar fluxos com JavaScript desabilitado",
        order: 6,
        steps: [
          "Desabilite JavaScript no browser (DevTools > Settings > Disable JavaScript).",
          "Acesse as páginas principais e confirme que conteúdo essencial ainda é renderizado (SSR).",
          "Verifique que formulários críticos (login, cadastro) funcionam sem JS via ação POST nativa.",
          "Identifique e documente funcionalidades que dependem de JS e que devem ter fallback ou aviso.",
        ],
      },
      {
        id: "fe-07",
        content: "Validar títulos de página e meta tags (SEO básico)",
        order: 7,
        steps: [
          "Verifique que cada página tem um <title> único e descritivo (50–60 caracteres).",
          'Confirme a presença de <meta name="description"> com texto relevante (120–160 caracteres).',
          "Verifique Open Graph tags (og:title, og:description, og:image) para compartilhamento social.",
          "Use a extensão Lighthouse ou SEO checker para auditar todas as rotas principais.",
        ],
      },
      {
        id: "fe-08",
        content: "Verificar contraste de cores (WCAG AA mínimo)",
        order: 8,
        steps: [
          "Use a ferramenta de acessibilidade do DevTools ou extensão axe para verificar contraste.",
          "Confirme que texto normal tem contraste ≥ 4.5:1 e texto grande (≥ 18pt) tem ≥ 3:1.",
          "Verifique placeholders e textos desabilitados — devem ter contraste suficiente para leitura.",
          "Teste o modo escuro (se existir) com os mesmos critérios.",
        ],
      },
      {
        id: "fe-09",
        content: "Testar comportamento de inputs com caracteres especiais",
        order: 9,
        steps: [
          "Insira caracteres como <script>, ', \", &, %, # em campos de texto e confirme que são tratados corretamente.",
          "Verifique que conteúdo inserido pelo usuário é escapado ao ser exibido (sem XSS).",
          "Teste emojis e caracteres Unicode (japonês, árabe, acentos) e verifique que são salvos e exibidos corretamente.",
          "Confirme que campos numéricos rejeitam letras e vice-versa.",
        ],
      },
      {
        id: "fe-10",
        content: "Validar feedbacks de sucesso e erro (toasts, alertas)",
        order: 10,
        steps: [
          "Execute ações de sucesso (salvar, criar, deletar) e confirme que toast/alert de confirmação aparece.",
          "Simule falha de API e verifique mensagem de erro amigável (não stack trace).",
          "Confirme que toasts têm tempo de exibição adequado (3–5s) e podem ser fechados manualmente.",
          'Verifique que mensagens de erro são anunciadas por screen readers (role="alert" ou aria-live).',
        ],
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
        steps: [
          "Documente o schema esperado para cada endpoint (use JSON Schema ou OpenAPI).",
          "Use uma biblioteca de validação (ex.: Zod, Ajv) para fazer assertions nos testes.",
          "Confirme que todos os campos obrigatórios estão presentes e com os tipos corretos.",
          "Verifique que campos opcionais possuem tipo correto quando presentes (sem null inesperado).",
          "Teste que a resposta não contém campos extras não documentados.",
        ],
      },
      {
        id: "be-02",
        content:
          "Testar todos os status codes esperados (200, 201, 400, 401, 403, 404, 500)",
        order: 2,
        steps: [
          "Para cada endpoint, mapeie os cenários que devem produzir cada status code.",
          "Escreva um teste para cada cenário: recurso não encontrado → 404, sem auth → 401, etc.",
          "Confirme que 500 só aparece em erros genuinamente inesperados, nunca para input inválido.",
          "Verifique que 201 é usado para criação e inclui o header Location com a URL do recurso criado.",
        ],
      },
      {
        id: "be-03",
        content: "Validar paginação (limites, offsets, total count)",
        order: 3,
        steps: [
          "Teste com page=1 e confirme que retorna os primeiros N itens.",
          "Solicite uma página além do total disponível e confirme que retorna lista vazia (não erro).",
          "Verifique os metadados: total, page, pageSize, totalPages estão presentes e corretos.",
          "Teste com limit=0 ou limit negativo e confirme que a API retorna 400 com mensagem clara.",
          "Confirme que a ordenação padrão é consistente entre páginas (sem itens duplicados ou ausentes).",
        ],
      },
      {
        id: "be-04",
        content: "Testar endpoints com payload vazio ou malformado",
        order: 4,
        steps: [
          "Envie uma requisição POST/PUT com body vazio ({}) e confirme 400 com erros de validação.",
          "Envie JSON malformado (ex.: {name: 'sem aspas'}) e confirme 400.",
          "Envie Content-Type errado (ex.: text/plain ao invés de application/json) e verifique a resposta.",
          "Teste com campos com tipos errados (number onde espera string) e confirme 400.",
        ],
      },
      {
        id: "be-05",
        content: "Verificar que campos obrigatórios ausentes retornam 400",
        order: 5,
        steps: [
          "Para cada campo obrigatório, envie o payload sem ele e confirme 400.",
          "Confirme que a mensagem de erro identifica qual campo está ausente.",
          "Teste ausência de múltiplos campos simultaneamente e verifique que todos os erros são reportados.",
          "Confirme que campos com valor null são tratados como ausentes quando são required.",
        ],
      },
      {
        id: "be-06",
        content: "Testar limites de tamanho de payload",
        order: 6,
        steps: [
          "Envie um payload que exceda o limite configurado (ex.: string com 1MB) e confirme 413.",
          "Teste upload de arquivo acima do limite e verifique o status e mensagem retornados.",
          "Confirme que o limite de tamanho está documentado na API.",
          "Verifique que strings em campos de texto têm maxLength validado (ex.: nome > 255 chars → 400).",
        ],
      },
      {
        id: "be-07",
        content: "Validar ordenação e filtros de listagens",
        order: 7,
        steps: [
          "Teste sort=createdAt&order=desc e confirme que os itens estão em ordem decrescente.",
          "Aplique um filtro (ex.: status=active) e confirme que apenas itens ativos retornam.",
          "Combine múltiplos filtros e valide que o resultado respeita todos.",
          "Teste filtro com valor inválido (ex.: status=xyz) e confirme 400.",
        ],
      },
      {
        id: "be-08",
        content: "Testar idempotência em operações PUT/PATCH",
        order: 8,
        steps: [
          "Envie o mesmo PUT duas vezes seguidas e confirme que o estado final é o mesmo.",
          "Verifique que a segunda chamada não cria um registro duplicado.",
          "Para PATCH, confirme que apenas os campos enviados são alterados (os demais permanecem intactos).",
          "Teste PUT com dados idênticos aos existentes e confirme que o status retornado é coerente (200 ou 204).",
        ],
      },
      {
        id: "be-09",
        content: "Verificar headers de resposta (Content-Type, Cache-Control)",
        order: 9,
        steps: [
          "Confirme que todas as respostas JSON incluem Content-Type: application/json; charset=utf-8.",
          "Verifique Cache-Control nos endpoints de listagem (ex.: no-store para dados sensíveis).",
          "Confirme que endpoints de mutação (POST, PUT, DELETE) retornam Cache-Control: no-store.",
          "Verifique que X-Content-Type-Options: nosniff está presente para evitar MIME sniffing.",
        ],
      },
      {
        id: "be-10",
        content: "Testar comportamento sob carga (pelo menos 10 req/s)",
        order: 10,
        steps: [
          "Use k6 ou Artillery para disparar 10 req/s por 30 segundos no endpoint mais crítico.",
          "Monitore o tempo de resposta p95 — deve ficar abaixo do SLA definido (ex.: < 500ms).",
          "Verifique a taxa de erro: deve ser 0% em carga normal.",
          "Identifique se há degradação progressiva de performance conforme a carga aumenta.",
          "Confirme que o serviço se recupera normalmente após o pico de carga.",
        ],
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
        steps: [
          "Abra o painel de acessibilidade do DevTools e execute a auditoria automática.",
          "Para cada combinação de cor de texto e fundo, use o WebAIM Contrast Checker para validar.",
          "Inclua estados hover, focus e visited nos testes de contraste.",
          "Documente as combinações que falham e proponha alternativas com contraste adequado.",
        ],
      },
      {
        id: "a11y-02",
        content: "Todos os elementos interativos acessíveis por teclado",
        order: 2,
        steps: [
          "Percorra toda a interface usando apenas Tab e Shift+Tab, sem mouse.",
          "Confirme que cada botão, link, input, select e widget customizado recebe foco.",
          "Verifique que a ordem de foco segue o fluxo visual da página (não pula ou vai para lugar errado).",
          "Confirme que elementos puramente decorativos (ex.: ícones) não recebem foco desnecessariamente.",
        ],
      },
      {
        id: "a11y-03",
        content: "Imagens com atributo alt descritivo",
        order: 3,
        steps: [
          "Inspecione todas as tags <img> e confirme a presença do atributo alt.",
          "Imagens informativas devem ter alt descritivo do conteúdo/função.",
          'Imagens decorativas devem ter alt="" (vazio) para serem ignoradas por leitores de tela.',
          "Ícones funcionais (ex.: botão de fechar com ícone X) devem ter aria-label ou alt descritivo.",
        ],
      },
      {
        id: "a11y-04",
        content: "Formulários com labels associados corretamente",
        order: 4,
        steps: [
          "Confirme que cada input tem um <label> com for igual ao id do input.",
          "Verifique que clicar no label move o foco para o input correspondente.",
          "Inputs sem label visível devem ter aria-label ou aria-labelledby.",
          "Confirme que grupos de radio/checkbox têm <fieldset> e <legend> descritivos.",
        ],
      },
      {
        id: "a11y-05",
        content: "Hierarquia de headings lógica (H1 → H2 → H3)",
        order: 5,
        steps: [
          "Instale uma extensão como HeadingsMap ou use o outline do DevTools para visualizar a estrutura.",
          "Confirme que há exatamente um H1 por página, representando o título principal.",
          "Verifique que a sequência não pula níveis (ex.: H1 → H3 sem H2 é incorreto).",
          "Confirme que headings são usados para estrutura semântica, não apenas para estilização.",
        ],
      },
      {
        id: "a11y-06",
        content: "Focus visível em todos os elementos interativos",
        order: 6,
        steps: [
          "Percorra a interface por teclado e confirme que o indicador de foco é sempre claramente visível.",
          "Verifique que outline: none ou outline: 0 não foi aplicado sem um estilo de foco alternativo.",
          "Confirme que o estilo de foco tem contraste suficiente com o fundo (≥ 3:1).",
          "Teste em modo de alto contraste do sistema operacional.",
        ],
      },
      {
        id: "a11y-07",
        content: "Testar com leitor de tela (NVDA/VoiceOver)",
        order: 7,
        steps: [
          "No Windows, use NVDA (gratuito) com Chrome ou Firefox para percorrer os fluxos principais.",
          "No macOS, use VoiceOver (Cmd+F5) com Safari.",
          "Confirme que o leitor de tela anuncia corretamente: títulos, links, botões, erros de formulário.",
          "Teste modais: o leitor deve anunciar o título do modal ao abrir e reter o foco dentro dele.",
          "Verifique que regiões dinâmicas (notificações, loading) são anunciadas com aria-live.",
        ],
      },
      {
        id: "a11y-08",
        content: "Verificar aria-labels em botões sem texto visível",
        order: 8,
        steps: [
          "Identifique todos os botões que contêm apenas ícones sem texto visível.",
          'Confirme que cada um tem aria-label descritivo da ação (ex.: aria-label="Fechar modal").',
          'Verifique que aria-label descreve a ação, não o ícone (ex.: "Salvar" não "ícone de disco").',
          "Confirme que botões com estado (ex.: favoritar) têm aria-label dinâmico refletindo o estado atual.",
        ],
      },
      {
        id: "a11y-09",
        content: "Testar com zoom de 200% sem perda de funcionalidade",
        order: 9,
        steps: [
          "No browser, pressione Ctrl+= até atingir 200% de zoom.",
          "Navegue pelos fluxos principais e confirme que nenhum conteúdo fica cortado ou inacessível.",
          "Verifique que textos não transbordam seus containers ou se sobrepõem.",
          "Confirme que menus e dropdowns ainda são utilizáveis com zoom aplicado.",
        ],
      },
      {
        id: "a11y-10",
        content:
          "Validar que erros de formulário são anunciados por screen readers",
        order: 10,
        steps: [
          "Submeta o formulário com campos inválidos e confirme que o leitor de tela anuncia os erros.",
          'Verifique que os campos com erro têm aria-invalid="true" e aria-describedby apontando para a mensagem.',
          "Confirme que o foco é movido para o primeiro campo com erro após a submissão.",
          "Teste que a mensagem de erro é anunciada em tempo real (aria-live) quando aparece sem recarregar a página.",
        ],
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
        steps: [
          "Abra o DevTools, vá em Lighthouse e gere um relatório em modo incógnito (sem extensões).",
          "Execute o teste em ambiente similar à produção — não em localhost com dados mockados.",
          "Analise as oportunidades e diagnósticos reportados e priorize os de maior impacto.",
          "Documente o score atual como baseline e execute novamente após cada otimização.",
        ],
      },
      {
        id: "perf-02",
        content: "LCP (Largest Contentful Paint) < 2.5s",
        order: 2,
        steps: [
          "Identifique o elemento LCP na página (geralmente hero image ou título principal).",
          'Confirme que o elemento LCP é carregado com prioridade alta (fetchpriority="high" em imagens).',
          "Verifique se há redirect chains ou recursos bloqueantes antes do LCP.",
          "Use o painel Performance do DevTools para identificar o momento exato do LCP e o que o atrasa.",
          "Teste em conexão 4G simulada para valores realistas.",
        ],
      },
      {
        id: "perf-03",
        content: "FID (First Input Delay) < 100ms",
        order: 3,
        steps: [
          "Use o painel Performance para identificar Long Tasks (> 50ms) no thread principal.",
          "Verifique se scripts de terceiros (analytics, chat) estão bloqueando o thread.",
          "Quebre tasks longas usando setTimeout(0) ou scheduler.postTask().",
          "Confirme que event listeners custosos são registrados após o carregamento inicial da página.",
        ],
      },
      {
        id: "perf-04",
        content: "CLS (Cumulative Layout Shift) < 0.1",
        order: 4,
        steps: [
          "Carregue a página e observe se há elementos que mudam de posição durante o carregamento.",
          "Garanta que imagens e vídeos têm atributos width e height definidos para reservar espaço.",
          "Verifique que fontes web usam font-display: swap e têm fallback com métricas similares.",
          "Inspecione ads e embeds — devem ter container com tamanho fixo reservado.",
        ],
      },
      {
        id: "perf-05",
        content: "Imagens otimizadas (WebP, tamanho correto, lazy loading)",
        order: 5,
        steps: [
          "Confirme que imagens são servidas em formato WebP ou AVIF (com fallback PNG/JPG).",
          "Verifique que cada imagem é servida no tamanho máximo em que aparece — não serve 2000px para um thumbnail de 200px.",
          'Confirme que imagens abaixo do fold têm loading="lazy".',
          "Use o painel Network filtrado por Img e verifique que nenhuma imagem é desnecessariamente grande.",
          "Confirme que Next.js Image (ou equivalente) está sendo usado para otimização automática.",
        ],
      },
      {
        id: "perf-06",
        content: "Verificar cache de assets estáticos (Cache-Control headers)",
        order: 6,
        steps: [
          "Inspecione os headers de resposta de JS, CSS e imagens no painel Network.",
          "Assets com hash no nome devem ter Cache-Control: public, max-age=31536000, immutable.",
          "HTML principal deve ter Cache-Control: no-cache ou max-age curto.",
          "Confirme que o servidor retorna 304 para recursos não modificados quando o cliente envia If-None-Match.",
        ],
      },
      {
        id: "perf-07",
        content: "Bundle JS < 200KB gzipped na primeira carga",
        order: 7,
        steps: [
          "Use next build && next analyze (com @next/bundle-analyzer) para inspecionar o bundle.",
          "Identifique os maiores módulos e avalie se são necessários na carga inicial.",
          "Verifique que dependências grandes (ex.: moment, lodash) têm alternativas menores ou são importadas por partes.",
          "Confirme que code splitting está ativo e que rotas carregam apenas seu próprio JS.",
          'Meça o tamanho gzipped no painel Network (coluna "Transferred").',
        ],
      },
      {
        id: "perf-08",
        content: "Testar time to first byte (TTFB) < 600ms",
        order: 8,
        steps: [
          'No painel Network, selecione o documento HTML principal e veja o tempo "Waiting (TTFB)".',
          "Teste em diferentes regiões geográficas (ou use WebPageTest com múltiplas localizações).",
          "Verifique se a geração de HTML no servidor tem cache (ISR, CDN cache).",
          "Identifique queries lentas de banco ou chamadas de API externas que atraem o TTFB.",
        ],
      },
      {
        id: "perf-09",
        content: "Verificar que fontes não causam FOUT/FOIT",
        order: 9,
        steps: [
          "Confirme que @font-face declara font-display: swap (mostra fallback enquanto carrega).",
          'Verifique que fontes críticas são pré-carregadas com <link rel="preload">.',
          "Observe a página carregando em conexão lenta e confirme que não há flash de texto invisível.",
          "Escolha fontes de sistema similares como fallback para reduzir CLS ao trocar a fonte.",
        ],
      },
      {
        id: "perf-10",
        content: "Testar performance em dispositivo mobile real (não simulado)",
        order: 10,
        steps: [
          "Conecte um dispositivo Android via USB e use o DevTools remoto (chrome://inspect) para profiling.",
          "Execute os mesmos testes Lighthouse no dispositivo físico — scores tendem a ser 30–50% menores.",
          "Monitore o uso de CPU e memória durante a interação com a página.",
          "Identifique animações ou transições que causam jank (quedas abaixo de 60fps).",
          "Compare os resultados com e sem service worker para avaliar o impacto do cache offline.",
        ],
      },
    ],
  },
}
