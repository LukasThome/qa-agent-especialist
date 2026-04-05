import {
  PrismaClient,
  ChecklistCategory,
} from "../src/generated/prisma/index.js"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({} as any)

async function main() {
  console.log("🌱 Seeding checklist templates...")

  const templates = [
    {
      title: "Checklist de Segurança de API",
      description:
        "Validações essenciais de segurança para APIs REST e GraphQL.",
      category: ChecklistCategory.SECURITY,
      locale: "pt",
      items: [
        {
          id: "sec-01",
          content: "Verificar headers de CORS",
          order: 1,
          steps: [
            "Envie uma requisição `OPTIONS` com origem não autorizada e inspecione os headers de resposta:",
            '`curl -si -X OPTIONS {{BASE_URL}}/{{ENDPOINT}} -H "Origin: https://evil.com" | grep -i access-control`',
            "Confirme que `Access-Control-Allow-Origin` não retorna `*` quando `Access-Control-Allow-Credentials: true` está presente.",
            "Repita com `Origin: {{BASE_URL}}` (origem legítima) e valide que o header aparece corretamente.",
          ],
        },
        {
          id: "sec-02",
          content: "Validar autenticação JWT (expiração, assinatura, claims)",
          order: 2,
          steps: [
            "Teste com token de assinatura adulterada (altere um caractere no payload) — esperado: `401`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT_PROTEGIDO}} -H "Authorization: Bearer {{TOKEN_ADULTERADO}}" | head -1`',
            "Teste com token sem o campo `exp` ou com `exp` no passado — esperado: `401 token expired`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT_PROTEGIDO}} -H "Authorization: Bearer {{TOKEN_EXPIRADO}}" | head -1`',
            "Teste com algoritmo `none` no header JWT — a API deve rejeitar explicitamente.",
          ],
        },
        {
          id: "sec-03",
          content: "Testar rate limiting e throttling",
          order: 3,
          steps: [
            "Dispare requisições acima do limite configurado e confirme status `429`:",
            '`for i in $(seq 1 {{LIMITE_MAIS_1}}); do curl -si {{BASE_URL}}/{{ENDPOINT}} -o /dev/null -w "%{http_code}\\n"; done`',
            "Inspecione os headers `Retry-After` ou `X-RateLimit-Reset` na resposta `429`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT}} -H "Authorization: Bearer {{TOKEN}}" | grep -i retry`',
          ],
        },
        {
          id: "sec-04",
          content: "Verificar exposição de dados sensíveis nas respostas",
          order: 4,
          steps: [
            "Inspecione a resposta completa do endpoint e procure campos sensíveis:",
            "`curl -s {{BASE_URL}}/{{ENDPOINT}} -H \"Authorization: Bearer {{TOKEN}}\" | grep -iE 'password|secret|apiKey|token|cvv'`",
            "Verifique os headers de resposta — remova `Server` e `X-Powered-By` que revelam stack técnico:",
            "`curl -si {{BASE_URL}}/{{ENDPOINT}} -H \"Authorization: Bearer {{TOKEN}}\" | grep -iE 'server:|x-powered-by:'`",
          ],
        },
        {
          id: "sec-05",
          content: "Testar SQL/NoSQL injection",
          order: 5,
          steps: [
            "Injete payload clássico em campo de busca — esperado: sem dados vazados, sem erro 500:",
            "`curl -s \"{{BASE_URL}}/{{ENDPOINT_BUSCA}}?q=' OR '1'='1\" -H \"Authorization: Bearer {{TOKEN}}\"`",
            "Para MongoDB, teste operador `$gt` no body de login — esperado: `401`, nunca `200`:",
            '`curl -s -X POST {{BASE_URL}}/{{ENDPOINT_LOGIN}} -H \'Content-Type: application/json\' -d \'{"email":{"$gt":""},"password":{"$gt":""}}\'`',
            "Confirme que mensagens de erro não expõem detalhes internos do banco (ex.: stack trace).",
          ],
        },
        {
          id: "sec-06",
          content: "Verificar autorização em todos os endpoints (IDOR)",
          order: 6,
          steps: [
            "Com o token do Usuário B, tente acessar um recurso do Usuário A — esperado: `403` ou `404`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT}}/{{ID_DO_USUARIO_A}} -H "Authorization: Bearer {{TOKEN_USUARIO_B}}" | head -1`',
            "Repita para `PUT`, `PATCH` e `DELETE` no mesmo recurso:",
            '`curl -si -X DELETE {{BASE_URL}}/{{ENDPOINT}}/{{ID_DO_USUARIO_A}} -H "Authorization: Bearer {{TOKEN_USUARIO_B}}" | head -1`',
          ],
        },
        {
          id: "sec-07",
          content: "Testar respostas com dados de outros usuários (isolamento)",
          order: 7,
          steps: [
            "Autenticado como Usuário B, liste recursos e confirme que nenhum pertence ao Usuário A:",
            '`curl -s {{BASE_URL}}/{{ENDPOINT_LISTAGEM}} -H "Authorization: Bearer {{TOKEN_USUARIO_B}}" | grep -c {{ID_DO_USUARIO_A}}`',
            "O comando acima deve retornar `0`. Se retornar outro valor, há vazamento de dados.",
            "Teste também em buscas com filtros: injete o ID do Usuário A como parâmetro e confirme rejeição.",
          ],
        },
        {
          id: "sec-08",
          content: "Validar que tokens expirados retornam 401",
          order: 8,
          steps: [
            "Use um token com `exp` no passado e confirme `401`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT_PROTEGIDO}} -H "Authorization: Bearer {{TOKEN_EXPIRADO}}" | head -1`',
            "Confirme que a resposta não contém stack trace ou detalhes internos:",
            '`curl -s {{BASE_URL}}/{{ENDPOINT_PROTEGIDO}} -H "Authorization: Bearer {{TOKEN_EXPIRADO}}"`',
          ],
        },
        {
          id: "sec-09",
          content: "Verificar logs de auditoria para ações sensíveis",
          order: 9,
          steps: [
            "Execute uma ação sensível (ex.: troca de senha) e depois consulte os logs da aplicação.",
            "Confirme que o log registra: `timestamp`, `userId`, `IP`, `endpoint`, `resultado` (sucesso/falha).",
            "Execute uma tentativa de login com credenciais erradas e valide que também é logada.",
            "Confirme que os logs não contêm senhas ou tokens em texto claro — use `grep -i password` nos arquivos de log.",
          ],
        },
        {
          id: "sec-10",
          content: "Testar HTTPS obrigatório (sem fallback para HTTP)",
          order: 10,
          steps: [
            "Acesse via HTTP e confirme redirecionamento `301`/`308` para HTTPS:",
            "`curl -si http://{{DOMINIO}}/{{ENDPOINT}} | head -5`",
            "Confirme o header `Strict-Transport-Security` com `max-age` adequado (≥ 1 ano = 31536000):",
            "`curl -si https://{{DOMINIO}}/{{ENDPOINT}} | grep -i strict-transport`",
          ],
        },
      ],
    },
    {
      title: "Checklist de Frontend",
      description:
        "Validações de qualidade para interfaces web: funcionalidade, responsividade e UX.",
      category: ChecklistCategory.FRONTEND,
      locale: "pt",
      items: [
        {
          id: "fe-01",
          content: "Validar responsividade em mobile (320px), tablet e desktop",
          order: 1,
          steps: [
            "Abra o DevTools (`F12`) → clique no ícone de dispositivo (`Ctrl+Shift+M`) e teste os breakpoints: `320px`, `375px`, `768px`, `1024px` e `1440px`.",
            "Confirme que nenhum elemento causa scroll horizontal — verifique no DevTools com `document.documentElement.scrollWidth > window.innerWidth`.",
            "`document.documentElement.scrollWidth > window.innerWidth`",
            "Confirme que imagens e vídeos redimensionam sem transbordar. Verifique no console:",
            "`document.querySelectorAll('img').forEach(i => { if(i.offsetWidth > window.innerWidth) console.warn('Imagem larga:', i.src) })`",
          ],
        },
        {
          id: "fe-02",
          content: "Testar navegação por teclado (Tab, Enter, Escape)",
          order: 2,
          steps: [
            "Clique fora da página e pressione `Tab` repetidamente — confirme que cada elemento interativo recebe foco visível na ordem correta.",
            "Pressione `Enter` ou `Space` em cada botão e link — confirme que a ação esperada é disparada.",
            "Abra modais e dropdowns com teclado, depois pressione `Escape` — confirme que fecham e o foco retorna ao elemento que os abriu.",
            "Execute no console para encontrar elementos sem foco visível (outline removido sem alternativa):",
            "`document.querySelectorAll('*').forEach(el => { const s = getComputedStyle(el); if(s.outlineStyle==='none'&&s.outlineWidth==='0px') console.log(el) })`",
          ],
        },
        {
          id: "fe-03",
          content: "Verificar mensagens de erro em formulários inválidos",
          order: 3,
          steps: [
            "Submeta o formulário completamente vazio e confirme que cada campo obrigatório exibe sua mensagem de erro.",
            "Insira formatos inválidos: email sem `@`, CEP com letras, telefone incompleto — valide mensagens específicas por campo.",
            "Inspecione no DevTools se as mensagens têm `aria-describedby` apontando para o input correspondente.",
            "Após corrigir um campo, confirme que o erro desaparece (validação em tempo real ou ao submeter novamente).",
          ],
        },
        {
          id: "fe-04",
          content: "Testar estados de loading e skeleton screens",
          order: 4,
          steps: [
            "No DevTools → aba `Network` → selecione `Slow 3G` no throttle e recarregue a página.",
            "Confirme que skeletons aparecem enquanto o conteúdo carrega e não há tela em branco.",
            "Clique em botões de submit rapidamente várias vezes — confirme que ficam desabilitados durante o loading (sem envio duplo).",
            "Execute no console para encontrar botões não desabilitados durante requisições pendentes:",
            "`document.querySelectorAll('button[type=submit]').forEach(b => console.log(b.disabled, b.textContent))`",
          ],
        },
        {
          id: "fe-05",
          content: "Verificar comportamento com conexão lenta (throttle 3G)",
          order: 5,
          steps: [
            "DevTools → `Network` → selecione `Slow 3G` e navegue pelos fluxos principais.",
            "Confirme que a aplicação permanece utilizável — sem telas em branco, sem travamento de botões.",
            "Desabilite a rede completamente (`Network` → `Offline`) e confirme mensagem de erro adequada ao usuário.",
            "Reabilite a rede e confirme que a aplicação se recupera sem necessidade de recarregar a página.",
          ],
        },
        {
          id: "fe-06",
          content: "Testar fluxos com JavaScript desabilitado",
          order: 6,
          steps: [
            "DevTools → `Settings` (⚙️) → `Preferences` → marque `Disable JavaScript` e recarregue.",
            "Confirme que o conteúdo essencial ainda é renderizado (SSR ativo).",
            "Verifique que formulários críticos (login, cadastro) funcionam via `POST` nativo sem JS.",
            "Documente quais funcionalidades dependem de JS e devem exibir aviso ou fallback para o usuário.",
          ],
        },
        {
          id: "fe-07",
          content: "Validar títulos de página e meta tags (SEO básico)",
          order: 7,
          steps: [
            "Execute no console para listar title e meta description de cada página:",
            "`console.log('Title:', document.title, '\\nDescription:', document.querySelector('meta[name=description]')?.content)`",
            'Confirme `<title>` único por página com 50–60 caracteres e `<meta name="description">` com 120–160 caracteres.',
            "Verifique Open Graph tags para compartilhamento social:",
            "`['og:title','og:description','og:image'].forEach(p => console.log(p, document.querySelector(`meta[property=\"${p}\"]`)?.content))`",
          ],
        },
        {
          id: "fe-08",
          content: "Verificar contraste de cores (WCAG AA mínimo)",
          order: 8,
          steps: [
            "Instale a extensão `axe DevTools` no browser e execute a auditoria automática na página.",
            "Para verificar manualmente, acesse `webaim.org/resources/contrastchecker` e insira as cores `{{COR_TEXTO}}` e `{{COR_FUNDO}}`.",
            "Confirme: texto normal ≥ `4.5:1`, texto grande (≥ 18pt ou 14pt bold) ≥ `3:1`.",
            "Repita em modo escuro (se existir) com as mesmas combinações de cores.",
          ],
        },
        {
          id: "fe-09",
          content: "Testar comportamento de inputs com caracteres especiais",
          order: 9,
          steps: [
            "Insira os payloads abaixo em todos os campos de texto e confirme que são exibidos literalmente (sem XSS):",
            "`<script>alert('xss')</script>`",
            'Teste também: `\'; DROP TABLE users; --`, `"onmouseover="alert(1)`, `%00`, `../../../etc/passwd`.',
            "Confirme que emojis e Unicode (japonês, árabe, acentos) são salvos e exibidos corretamente após round-trip com a API.",
          ],
        },
        {
          id: "fe-10",
          content: "Validar feedbacks de sucesso e erro (toasts, alertas)",
          order: 10,
          steps: [
            "Execute ações de sucesso (salvar, criar, deletar) e confirme que toast/alert aparece com mensagem clara.",
            "Simule falha de API no DevTools (`Network` → clique direito na requisição → `Block request URL`) e confirme mensagem de erro amigável.",
            "Confirme que toasts têm duração adequada (3–5s) e possuem botão para fechar manualmente.",
            'Inspecione se mensagens de erro têm `role="alert"` ou `aria-live="assertive"` para screen readers:',
            "`document.querySelectorAll('[role=alert], [aria-live]').forEach(el => console.log(el.tagName, el.textContent))`",
          ],
        },
      ],
    },
    {
      title: "Checklist de Testes de Backend",
      description:
        "Cobertura de testes para APIs de backend: contratos, schemas e edge cases.",
      category: ChecklistCategory.BACKEND,
      locale: "pt",
      items: [
        {
          id: "be-01",
          content: "Validar schema JSON das respostas de sucesso",
          order: 1,
          steps: [
            "Faça uma requisição ao endpoint e inspecione o schema da resposta:",
            "`curl -s {{BASE_URL}}/{{ENDPOINT}} -H \"Authorization: Bearer {{TOKEN}}\" | jq 'keys'`",
            "Confirme que todos os campos obrigatórios estão presentes e com os tipos corretos usando `jq`:",
            "`curl -s {{BASE_URL}}/{{ENDPOINT}} -H \"Authorization: Bearer {{TOKEN}}\" | jq '{id: .id|type, name: .name|type, createdAt: .createdAt|type}'`",
            "Confirme que campos opcionais, quando presentes, têm o tipo correto (sem `null` inesperado).",
          ],
        },
        {
          id: "be-02",
          content:
            "Testar todos os status codes esperados (200, 201, 400, 401, 403, 404, 500)",
          order: 2,
          steps: [
            "Sem token de autenticação — esperado `401`:",
            "`curl -si {{BASE_URL}}/{{ENDPOINT_PROTEGIDO}} | head -1`",
            "Com token válido mas sem permissão — esperado `403`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT_ADMIN}} -H "Authorization: Bearer {{TOKEN_USUARIO_COMUM}}" | head -1`',
            "Com ID inexistente — esperado `404`:",
            '`curl -si {{BASE_URL}}/{{ENDPOINT}}/{{ID_INEXISTENTE}} -H "Authorization: Bearer {{TOKEN}}" | head -1`',
          ],
        },
        {
          id: "be-03",
          content: "Validar paginação (limites, offsets, total count)",
          order: 3,
          steps: [
            "Solicite a primeira página e confirme metadados (`total`, `page`, `pageSize`, `totalPages`):",
            '`curl -s "{{BASE_URL}}/{{ENDPOINT_LISTA}}?page=1&limit={{PAGE_SIZE}}" -H "Authorization: Bearer {{TOKEN}}" | jq \'{total,page,pageSize,totalPages}\'`',
            "Solicite uma página além do total disponível — esperado: lista vazia, não erro:",
            '`curl -s "{{BASE_URL}}/{{ENDPOINT_LISTA}}?page=9999&limit={{PAGE_SIZE}}" -H "Authorization: Bearer {{TOKEN}}" | jq \'.data | length\'`',
            "Teste `limit=0` e `limit=-1` — esperado `400` com mensagem de validação:",
            '`curl -si "{{BASE_URL}}/{{ENDPOINT_LISTA}}?limit=0" -H "Authorization: Bearer {{TOKEN}}" | head -1`',
          ],
        },
        {
          id: "be-04",
          content: "Testar endpoints com payload vazio ou malformado",
          order: 4,
          steps: [
            "Envie body vazio `{}` — esperado `400` com erros de validação:",
            "`curl -si -X POST {{BASE_URL}}/{{ENDPOINT}} -H 'Content-Type: application/json' -H \"Authorization: Bearer {{TOKEN}}\" -d '{}' | head -1`",
            "Envie JSON malformado (sem aspas nas chaves) — esperado `400`:",
            "`curl -si -X POST {{BASE_URL}}/{{ENDPOINT}} -H 'Content-Type: application/json' -H \"Authorization: Bearer {{TOKEN}}\" -d '{name: sem_aspas}' | head -1`",
            "Envie `Content-Type: text/plain` com body JSON — confirme que a API rejeita corretamente.",
          ],
        },
        {
          id: "be-05",
          content: "Verificar que campos obrigatórios ausentes retornam 400",
          order: 5,
          steps: [
            "Para cada campo obrigatório, envie o payload sem ele e confirme `400`:",
            "`curl -si -X POST {{BASE_URL}}/{{ENDPOINT}} -H 'Content-Type: application/json' -H \"Authorization: Bearer {{TOKEN}}\" -d '{{PAYLOAD_SEM_CAMPO_OBRIGATORIO}}' | head -1`",
            'Confirme que a resposta identifica qual campo está ausente (ex.: `"field": "email", "error": "required"`).',
            "Teste ausência de múltiplos campos simultaneamente e verifique que todos os erros são reportados de uma vez.",
          ],
        },
        {
          id: "be-06",
          content: "Testar limites de tamanho de payload",
          order: 6,
          steps: [
            "Gere um payload de 2MB e envie — esperado `413 Payload Too Large`:",
            '`curl -si -X POST {{BASE_URL}}/{{ENDPOINT}} -H \'Content-Type: application/json\' -H "Authorization: Bearer {{TOKEN}}" -d "$(python3 -c "print(\'{\\"data\\":\\"\' + \'x\'*2000000 + \'\\"}\')")"`',
            "Teste string em campo de texto com mais de `{{MAX_LENGTH}}` caracteres — esperado `400` com mensagem de validação.",
            "Confirme que o limite de tamanho está documentado na resposta de erro ou na documentação da API.",
          ],
        },
        {
          id: "be-07",
          content: "Validar ordenação e filtros de listagens",
          order: 7,
          steps: [
            "Teste ordenação descendente e confirme que o primeiro item tem `createdAt` mais recente:",
            '`curl -s "{{BASE_URL}}/{{ENDPOINT_LISTA}}?sort=createdAt&order=desc" -H "Authorization: Bearer {{TOKEN}}" | jq \'.[0].createdAt\'`',
            "Aplique um filtro e confirme que apenas itens filtrados retornam:",
            '`curl -s "{{BASE_URL}}/{{ENDPOINT_LISTA}}?{{CAMPO_FILTRO}}={{VALOR_FILTRO}}" -H "Authorization: Bearer {{TOKEN}}" | jq \'[.[] | select(.{{CAMPO_FILTRO}} != "{{VALOR_FILTRO}}")]\'`',
            "Teste filtro com valor inválido — esperado `400`:",
            '`curl -si "{{BASE_URL}}/{{ENDPOINT_LISTA}}?status=INVALIDO" -H "Authorization: Bearer {{TOKEN}}" | head -1`',
          ],
        },
        {
          id: "be-08",
          content: "Testar idempotência em operações PUT/PATCH",
          order: 8,
          steps: [
            "Envie o mesmo `PUT` duas vezes e compare os resultados — devem ser idênticos:",
            "`curl -s -X PUT {{BASE_URL}}/{{ENDPOINT}}/{{ID}} -H 'Content-Type: application/json' -H \"Authorization: Bearer {{TOKEN}}\" -d '{{PAYLOAD}}' | jq .updatedAt`",
            "Para `PATCH`, confirme que apenas os campos enviados são alterados (os demais permanecem intactos):",
            '`curl -s -X PATCH {{BASE_URL}}/{{ENDPOINT}}/{{ID}} -H \'Content-Type: application/json\' -H "Authorization: Bearer {{TOKEN}}" -d \'{"{{CAMPO}}": "{{VALOR}}"}\' | jq .`',
          ],
        },
        {
          id: "be-09",
          content:
            "Verificar headers de resposta (Content-Type, Cache-Control)",
          order: 9,
          steps: [
            "Inspecione os headers de resposta do endpoint principal:",
            "`curl -si {{BASE_URL}}/{{ENDPOINT}} -H \"Authorization: Bearer {{TOKEN}}\" | grep -iE 'content-type|cache-control|x-content-type'`",
            "Confirme: `Content-Type: application/json; charset=utf-8`, `X-Content-Type-Options: nosniff`.",
            "Para endpoints de mutação (`POST`, `PUT`, `DELETE`), confirme `Cache-Control: no-store`:",
            "`curl -si -X POST {{BASE_URL}}/{{ENDPOINT}} -H 'Content-Type: application/json' -H \"Authorization: Bearer {{TOKEN}}\" -d '{{PAYLOAD}}' | grep -i cache-control`",
          ],
        },
        {
          id: "be-10",
          content: "Testar comportamento sob carga (pelo menos 10 req/s)",
          order: 10,
          steps: [
            "Instale o k6 (`brew install k6` no Mac ou `choco install k6` no Windows) e crie o script abaixo:",
            "`k6 run --vus 10 --duration 30s --env BASE_URL={{BASE_URL}} --env TOKEN={{TOKEN}} script.js`",
            "Use o script k6 básico salvo em `k6/load-test.js` (crie se não existir) com `http.get(BASE_URL + '/{{ENDPOINT}}')`.",
            "Monitore: p95 de tempo de resposta deve ser `< {{SLA_MS}}ms`, taxa de erro deve ser `0%`.",
          ],
        },
      ],
    },
    {
      title: "Checklist de Acessibilidade",
      description:
        "Verificações de acessibilidade baseadas nas diretrizes WCAG 2.1 AA.",
      category: ChecklistCategory.ACCESSIBILITY,
      locale: "pt",
      items: [
        {
          id: "a11y-01",
          content: "Verificar contraste mínimo de 4.5:1 para texto normal",
          order: 1,
          steps: [
            "Execute a extensão `axe DevTools` (ou `Lighthouse` no DevTools → categoria `Accessibility`) na página.",
            "Para verificar uma combinação específica, acesse `webaim.org/resources/contrastchecker` e insira `{{COR_TEXTO_HEX}}` e `{{COR_FUNDO_HEX}}`.",
            "Encontre a cor CSS de um elemento no DevTools e execute no console:",
            "`getComputedStyle(document.querySelector('{{SELETOR}}')).color`",
            "Critério: texto normal ≥ `4.5:1`, texto grande (≥ 18px bold ou 24px regular) ≥ `3:1`.",
          ],
        },
        {
          id: "a11y-02",
          content: "Todos os elementos interativos acessíveis por teclado",
          order: 2,
          steps: [
            "Clique fora da página e pressione `Tab` repetidamente até percorrer todos os elementos.",
            "Confirme que cada botão, link, input, select e widget recebe foco com indicador visível.",
            "Liste elementos focáveis sem `outline` visível no console:",
            "`document.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(el => { const s = getComputedStyle(el, ':focus'); if(!s.outline || s.outline === 'none') console.log(el) })`",
            "Use `Shift+Tab` para navegar na ordem reversa e confirme que o fluxo é coerente.",
          ],
        },
        {
          id: "a11y-03",
          content: "Imagens com atributo alt descritivo",
          order: 3,
          steps: [
            "Liste todas as imagens sem `alt` no console:",
            "`document.querySelectorAll('img:not([alt])').forEach(i => console.warn('Sem alt:', i.src))`",
            "Liste imagens com `alt` vazio (decorativas) — confirme que são de fato decorativas:",
            "`document.querySelectorAll('img[alt=\"\"]').forEach(i => console.log('Alt vazio:', i.src))`",
            "Para ícones funcionais (ex.: botão fechar), confirme que têm `aria-label` descritivo:",
            "`document.querySelectorAll('button').forEach(b => { if(!b.textContent.trim() && !b.getAttribute('aria-label')) console.warn('Botão sem label:', b) })`",
          ],
        },
        {
          id: "a11y-04",
          content: "Formulários com labels associados corretamente",
          order: 4,
          steps: [
            "Liste inputs sem `label` associado no console:",
            "`document.querySelectorAll('input,select,textarea').forEach(el => { if(!el.id || !document.querySelector(`label[for=\"${el.id}\"]`)) console.warn('Sem label:', el) })`",
            "Clique no texto da label — o foco deve ir diretamente para o input correspondente.",
            "Confirme que grupos de `radio`/`checkbox` têm `<fieldset>` com `<legend>` descritivo.",
          ],
        },
        {
          id: "a11y-05",
          content: "Hierarquia de headings lógica (H1 → H2 → H3)",
          order: 5,
          steps: [
            "Liste todos os headings da página em ordem no console:",
            "`document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => console.log(h.tagName, h.textContent.trim()))`",
            "Confirme que há exatamente um `H1` por página representando o título principal.",
            "Verifique que a sequência não pula níveis (ex.: `H1 → H3` sem `H2` é incorreto).",
            "Instale a extensão `HeadingsMap` para visualizar a estrutura hierárquica em árvore.",
          ],
        },
        {
          id: "a11y-06",
          content: "Focus visível em todos os elementos interativos",
          order: 6,
          steps: [
            "Percorra a interface com `Tab` e confirme que o indicador de foco é sempre claramente visível.",
            "Encontre elementos com `outline` removido sem substituto:",
            "`document.querySelectorAll('*').forEach(el => { const s = getComputedStyle(el); if(s.outlineStyle==='none' && el.tabIndex>=0) console.log(el) })`",
            "Confirme que o estilo de foco tem contraste ≥ `3:1` com o fundo ao redor.",
            "Teste em modo de alto contraste do sistema (`Windows: Configurações → Facilidade de Acesso → Alto Contraste`).",
          ],
        },
        {
          id: "a11y-07",
          content: "Testar com leitor de tela (NVDA/VoiceOver)",
          order: 7,
          steps: [
            "No Windows: baixe o `NVDA` (nvaccess.org, gratuito), abra com `Ctrl+Alt+N` e navegue com `Tab` e teclas de atalho.",
            "No macOS: ative o VoiceOver com `Cmd+F5` e navegue com `VO+Seta`.",
            "Confirme que headings, links, botões e erros de formulário são anunciados corretamente.",
            "Abra um modal e confirme que o leitor anuncia o título e o foco fica retido dentro do modal.",
          ],
        },
        {
          id: "a11y-08",
          content: "Verificar aria-labels em botões sem texto visível",
          order: 8,
          steps: [
            "Liste botões que contêm apenas ícones sem texto visível:",
            "`document.querySelectorAll('button').forEach(b => { if(!b.textContent.trim() && !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby')) console.warn('Sem label acessível:', b) })`",
            'Para cada botão ícone, confirme `aria-label` descritivo da ação (ex.: `aria-label="Fechar modal"`, não `aria-label="X"`).',
            "Botões com estado (ex.: favoritar) devem ter `aria-label` dinâmico refletindo o estado atual (`Adicionar aos favoritos` / `Remover dos favoritos`).",
          ],
        },
        {
          id: "a11y-09",
          content: "Testar com zoom de 200% sem perda de funcionalidade",
          order: 9,
          steps: [
            "Pressione `Ctrl+=` (Windows/Linux) ou `Cmd+=` (Mac) até atingir `200%` de zoom.",
            "Navegue pelos fluxos principais e confirme que nenhum conteúdo fica cortado ou inacessível.",
            "Verifique que menus e dropdowns continuam operacionais com zoom aplicado.",
            "Reduza a janela para `320px` de largura com zoom em 200% (cenário de acessibilidade extrema) e confirme usabilidade mínima.",
          ],
        },
        {
          id: "a11y-10",
          content:
            "Validar que erros de formulário são anunciados por screen readers",
          order: 10,
          steps: [
            "Submeta o formulário com campos inválidos e confirme que o leitor de tela anuncia os erros.",
            'Verifique que campos com erro têm `aria-invalid="true"` e `aria-describedby` apontando para a mensagem:',
            "`document.querySelectorAll('[aria-invalid=true]').forEach(el => console.log(el.id, el.getAttribute('aria-describedby')))`",
            'Confirme que mensagens de erro dinâmicas usam `aria-live="assertive"` ou `role="alert"` para anúncio imediato.',
          ],
        },
      ],
    },
    {
      title: "Checklist de Performance",
      description:
        "Validações de performance para aplicações web: carregamento, métricas Core Web Vitals e otimizações.",
      category: ChecklistCategory.PERFORMANCE,
      locale: "pt",
      items: [
        {
          id: "perf-01",
          content: "Lighthouse score ≥ 90 em Performance",
          order: 1,
          steps: [
            "Abra uma janela anônima (sem extensões), vá em DevTools → `Lighthouse` → selecione `Performance` → `Analyze page load`.",
            "Execute o teste apontando para a URL de produção ou staging — não use localhost com dados mockados.",
            "Via CLI (mais reproduzível):",
            "`npx lighthouse {{URL_PRODUCAO}} --output=html --output-path=./lighthouse-report.html --only-categories=performance`",
            "Documente o score como baseline e execute novamente após cada otimização.",
          ],
        },
        {
          id: "perf-02",
          content: "LCP (Largest Contentful Paint) < 2.5s",
          order: 2,
          steps: [
            "Identifique o elemento LCP no DevTools → `Performance` → grave e procure o marcador `LCP`.",
            'Confirme no HTML que imagens hero têm `fetchpriority="high"` e `loading="eager"`:',
            "`document.querySelectorAll('img').forEach(i => console.log(i.fetchPriority, i.loading, i.src))`",
            "Meça o LCP real no console:",
            "`new PerformanceObserver(list => list.getEntries().forEach(e => console.log('LCP:', e.startTime.toFixed(0)+'ms', e.element))).observe({type:'largest-contentful-paint', buffered:true})`",
          ],
        },
        {
          id: "perf-03",
          content: "FID (First Input Delay) < 100ms",
          order: 3,
          steps: [
            "No DevTools → `Performance` → grave durante interação com a página e procure `Long Tasks` (barras vermelhas acima de 50ms).",
            "Meça o INP (substituto moderno do FID) no console:",
            "`new PerformanceObserver(list => list.getEntries().forEach(e => console.log('INP:', e.processingStart - e.startTime, 'ms'))).observe({type:'event', buffered:true})`",
            "Identifique scripts de terceiros bloqueando o thread principal na aba `Network` → filtre por `JS`.",
          ],
        },
        {
          id: "perf-04",
          content: "CLS (Cumulative Layout Shift) < 0.1",
          order: 4,
          steps: [
            "Meça o CLS acumulado no console durante o carregamento da página:",
            "`let cls=0; new PerformanceObserver(list => list.getEntries().forEach(e => { if(!e.hadRecentInput) cls+=e.value; console.log('CLS acumulado:', cls.toFixed(4)) })).observe({type:'layout-shift', buffered:true})`",
            "Confirme que imagens e vídeos têm atributos `width` e `height` definidos no HTML.",
            "Verifique que fontes web usam `font-display: swap` para evitar FOIT (flash de texto invisível).",
          ],
        },
        {
          id: "perf-05",
          content: "Imagens otimizadas (WebP, tamanho correto, lazy loading)",
          order: 5,
          steps: [
            "Liste imagens que não estão em formato WebP ou AVIF:",
            "`document.querySelectorAll('img').forEach(i => { if(!i.src.match(/\\.(webp|avif)/i)) console.warn('Não otimizada:', i.src) })`",
            'Liste imagens abaixo do fold sem `loading="lazy"`:',
            "`document.querySelectorAll('img:not([loading=lazy])').forEach(i => { if(i.getBoundingClientRect().top > window.innerHeight) console.warn('Deveria ser lazy:', i.src) })`",
            "No DevTools → `Network` → filtre por `Img` e verifique que nenhuma imagem transferida é maior que `{{TAMANHO_MAX_KB}}KB`.",
          ],
        },
        {
          id: "perf-06",
          content:
            "Verificar cache de assets estáticos (Cache-Control headers)",
          order: 6,
          steps: [
            "Inspecione os headers de cache de um asset JS com hash no nome:",
            "`curl -si {{BASE_URL}}/_next/static/chunks/{{NOME_DO_CHUNK}}.js | grep -i cache-control`",
            "Assets com hash devem ter: `Cache-Control: public, max-age=31536000, immutable`.",
            "HTML principal deve ter: `Cache-Control: no-cache` ou `max-age=0, must-revalidate`.",
            "Confirme que o servidor retorna `304` em segunda requisição com `If-None-Match`:",
            "`curl -si {{BASE_URL}}/{{ASSET}} -H 'If-None-Match: {{ETAG_DA_PRIMEIRA_RESPOSTA}}' | head -1`",
          ],
        },
        {
          id: "perf-07",
          content: "Bundle JS < 200KB gzipped na primeira carga",
          order: 7,
          steps: [
            "Instale e execute o bundle analyzer:",
            "`ANALYZE=true npm run build`",
            "Adicione `@next/bundle-analyzer` se não tiver: `npm install -D @next/bundle-analyzer` e configure no `next.config.ts`.",
            "No DevTools → `Network` → filtre por `JS` → coluna `Transferred` — soma deve ser `< 200KB` para a carga inicial.",
            "Identifique os maiores módulos no relatório do analyzer e avalie alternativas menores (ex.: `date-fns` no lugar de `moment`).",
          ],
        },
        {
          id: "perf-08",
          content: "Testar time to first byte (TTFB) < 600ms",
          order: 8,
          steps: [
            "Meça o TTFB via curl:",
            '`curl -si -w "\\nTTFB: %{time_starttransfer}s\\nTotal: %{time_total}s\\n" -o /dev/null {{URL_PRODUCAO}}`',
            "No DevTools → `Network` → selecione o documento HTML → aba `Timing` → veja `Waiting (TTFB)`.",
            "Teste de múltiplas regiões com WebPageTest em `webpagetest.org` — insira `{{URL_PRODUCAO}}` e selecione `{{REGIAO_TESTE}}`.",
          ],
        },
        {
          id: "perf-09",
          content: "Verificar que fontes não causam FOUT/FOIT",
          order: 9,
          steps: [
            "Confirme que `@font-face` usa `font-display: swap` no CSS:",
            "`document.styleSheets[0] && [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.constructor.name==='CSSFontFaceRule').forEach(r => console.log(r.style.fontDisplay))`",
            "Verifique que fontes críticas têm preload no `<head>`:",
            "`document.querySelectorAll('link[rel=preload][as=font]').forEach(l => console.log(l.href))`",
            "Simule conexão lenta (`Slow 3G`) e observe se há flash de texto invisível ou layout shift durante troca de fontes.",
          ],
        },
        {
          id: "perf-10",
          content:
            "Testar performance em dispositivo mobile real (não simulado)",
          order: 10,
          steps: [
            "Conecte um dispositivo Android via USB, habilite `Depuração USB` e acesse `chrome://inspect` no desktop.",
            "Execute o Lighthouse remoto via CLI apontando para o dispositivo:",
            "`npx lighthouse {{URL_PRODUCAO}} --output=html --output-path=mobile-report.html --form-factor=mobile --throttling-method=devtools`",
            "Compare o score mobile com o score desktop — scores mobile tendem a ser 30–50% menores.",
            "Identifique animações com jank (abaixo de 60fps) usando o `FPS meter` no DevTools: `...` → `More tools` → `Rendering` → `FPS meter`.",
          ],
        },
      ],
    },
  ]

  for (const template of templates) {
    const existing = await prisma.template.findFirst({
      where: { title: template.title, locale: template.locale },
      select: { id: true },
    })

    if (existing) {
      await prisma.template.update({
        where: { id: existing.id },
        data: { items: template.items },
      })
      console.log(`  ↺ ${template.title} (atualizado)`)
    } else {
      await prisma.template.create({ data: template })
      console.log(`  ✓ ${template.title} (criado)`)
    }
  }

  console.log(`\n✅ Seed completo — ${templates.length} templates processados.`)
}

main()
  .catch((e) => {
    console.error("❌ Seed falhou:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
