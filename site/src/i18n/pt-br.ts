import type { Dict } from './en';

export const ptBr: Dict = {
  meta: {
    home: {
      title: 'Open Dictionary API: API de dicionário de inglês grátis e aberta',
      description:
        'API de dicionário aberta e grátis para inglês: 1,36 milhão de palavras com definições, áudio, etimologias e traduções do Wiktionary. Sem chave de API e sem cadastro. Alternativa direta ao dictionaryapi.dev.',
    },
    docs: {
      title: 'Referência da API: endpoints, erros e limites | Open Dictionary API',
      description:
        'Referência da API gratuita de dicionário de inglês: entradas v2 e v3, traduções, regras de palavras, tratamento do 404, limite de requisições, CORS, cache e licenças.',
    },
    notFound: {
      title: 'Página não encontrada | Open Dictionary API',
      description: 'Esta página não existe. Volte para o início da Open Dictionary API ou para a documentação.',
    },
    ogAlt: 'Open Dictionary API: uma API de dicionário de inglês gratuita e sem chave',
  },
  nav: {
    label: 'Principal',
    home: 'Início',
    docs: 'Documentação',
    github: 'GitHub',
    skip: 'Pular para o conteúdo',
    language: 'Idioma',
    theme: 'Alternar entre tema claro e escuro',
  },
  englishOnly: {
    title: 'Somente em inglês',
    text: 'A API e todo o conteúdo do dicionário estão somente em inglês. Só este site é traduzido: palavras, definições e exemplos voltam em inglês.',
  },
  hero: {
    title: 'A API de dicionário aberta e grátis para inglês',
    lead: 'Definições, pronúncias, áudio, etimologias e traduções de 1,36 milhão de palavras em inglês, a partir do Wiktionary. Sem chave de API, sem cadastro e compatível com o dictionaryapi.dev.',
    docs: 'Ler a documentação',
    github: 'Ver no GitHub',
    facts: {
      words: { value: '1,36 mi', label: 'palavras e expressões em inglês' },
      audio: { value: '115 mil', label: 'áudios com licença e autor' },
      translations: { value: '143 mil', label: 'palavras com traduções' },
      key: { value: 'Nenhuma', label: 'chave de API ou cadastro necessários' },
    },
  },
  playground: {
    label: 'Experimente',
    route: 'Rota',
    routes: {
      v2: 'Entradas v2',
      v3: 'Entradas v3',
      translations: 'Traduções',
    },
    routeHints: {
      v2: 'A mesma resposta do dictionaryapi.dev.',
      v3: 'Entrada completa com etimologias, áudio e relações.',
      translations: 'A palavra em centenas de outros idiomas.',
    },
    word: 'Palavra em inglês',
    placeholder: 'Digite uma palavra em inglês',
    submit: 'Buscar',
    loading: 'Buscando',
    examples: 'Exemplos',
    examplesNote: 'São só exemplos. Você pode buscar qualquer uma das cerca de 1,36 milhão de palavras e expressões em inglês.',
    status: 'Status',
    time: 'Tempo',
    requestUrl: 'URL da requisição',
    curl: 'A mesma requisição com curl',
    copy: 'Copiar',
    copied: 'Copiado',
    response: 'Resposta',
    showAll: 'Mostrar tudo',
    showLess: 'Mostrar menos',
    hiddenLines: 'linhas a mais',
    idle: 'Escolha um exemplo ou digite uma palavra e clique em Buscar.',
    empty: 'Digite uma palavra primeiro.',
    notFound: 'Essa palavra não está no dicionário. Confira a grafia, use um apóstrofo reto como em don\'t e tente de novo.',
    rateLimited: 'Muitas buscas em pouco tempo. Aguarde alguns segundos e tente de novo.',
    failed: 'O dicionário não respondeu como esperado. Tente de novo daqui a pouco.',
    network: 'Não foi possível acessar o dicionário. Confira sua conexão e tente de novo.',
  },
  quickstart: {
    title: 'Início rápido',
    lead: 'Faça uma requisição GET. Não há nada para instalar nem chave para gerenciar.',
    terminal: 'Terminal',
    javascript: 'JavaScript',
    python: 'Python',
  },
  migration: {
    titleStart: 'Vindo do',
    titleEnd: '?',
    lead: 'A rota v2 mantém os mesmos caminhos, campos e ordem. Troque o host e mantenha o resto do seu código.',
    note: 'Uma diferença: uma palavra desconhecida retorna 404 com um corpo que não é JSON, então confira o código de status em vez de ler o corpo.',
  },
  how: {
    title: 'Como funciona',
    lead: 'Sem servidor de aplicação e sem banco de dados. Cada palavra é um arquivo JSON estático servido a partir da borda.',
    steps: {
      source: { title: 'Wiktionary', text: 'Voluntários escrevem e revisam as entradas.' },
      extract: { title: 'Wiktextract e kaikki.org', text: 'O dump em inglês vira dados estruturados.' },
      build: { title: 'Build mensal', text: 'Cada palavra é refeita todo mês a partir do dump mais recente.' },
      serve: { title: 'JSON estático no R2', text: 'Os arquivos ficam atrás de uma CDN, com cache de 24 horas.' },
    },
  },
  docsCta: {
    title: 'Todo o resto está na documentação',
    text: 'Endpoints, exemplos completos de resposta, regras de palavras, erros, limite de requisições e licenças numa página só.',
    link: 'Abrir a documentação',
  },
  faq: {
    title: 'Perguntas frequentes',
    items: {
      free: {
        question: 'A Open Dictionary API é mesmo grátis?',
        answer:
          'Sim. Todas as rotas são grátis, sem chave de API, sem cadastro e sem plano pago. O único limite é de uso justo: até 100 requisições a cada 10 segundos por endereço IP.',
      },
      lookup: {
        question: 'Como pego a definição de uma palavra com a API?',
        answer:
          'Faça uma requisição GET para https://api.opendictionary.dev/api/v2/entries/en/ seguido da palavra, por exemplo /api/v2/entries/en/hello. A resposta é um JSON com as definições, exemplos, fonética, sinônimos e antônimos de cada significado.',
      },
      alternative: {
        question: 'Posso usar no lugar da Free Dictionary API do dictionaryapi.dev?',
        answer:
          'Sim. A rota v2 devolve os mesmos campos na mesma ordem do dictionaryapi.dev, então basta trocar o host. A única diferença é o 404 de palavras desconhecidas, cujo corpo não é JSON.',
      },
      audio: {
        question: 'A API devolve pronúncia e áudio?',
        answer:
          'Sim. A rota v3 devolve pronúncias IPA agrupadas por sotaque e cerca de 115 mil áudios do Wikimedia Commons, cada um com links MP3 e OGG, licença e autor. A rota v2 devolve os mesmos áudios no formato do dictionaryapi.dev.',
      },
      limit: {
        question: 'Qual é o limite de requisições?',
        answer:
          'Até 100 requisições a cada 10 segundos por endereço IP. Acima disso a API responde HTTP 429 por alguns segundos. As respostas ficam em cache por 24 horas, então fazer cache do seu lado mantém você bem abaixo do limite.',
      },
      source: {
        question: 'De onde vêm os dados do dicionário?',
        answer:
          'Do Wiktionary, extraídos pelo Wiktextract e publicados pelo kaikki.org. Os dados são refeitos todo mês a partir do dump mais recente e compartilhados sob CC BY-SA 4.0.',
      },
      languages: {
        question: 'Tem outros idiomas além do inglês?',
        answer:
          'O dicionário cobre só palavras em inglês. A rota de traduções dá cada palavra inglesa em centenas de outros idiomas.',
      },
      browser: {
        question: 'Posso chamar a API direto do navegador?',
        answer:
          'Sim. Todas as respostas liberam qualquer origem por CORS, então um fetch simples funciona em qualquer página sem proxy.',
      },
      relations: {
        question: 'Devolve sinônimos, antônimos e exemplos?',
        answer:
          'Sim. A rota v2 devolve sinônimos, antônimos e um exemplo por definição. A rota v3 acrescenta hiperônimos, hipônimos, termos derivados e relacionados, citações e marcações de uso em cada acepção.',
      },
      commercial: {
        question: 'Posso usar a API em um app comercial?',
        answer:
          'Sim. A API é grátis para qualquer projeto, comercial ou não. Os dados do dicionário estão sob CC BY-SA 4.0: dê crédito ao Wiktionary e compartilhe sob a mesma licença os dados do dicionário que você adaptar. Cada áudio tem a própria licença, que vem junto com ele.',
      },
      dataset: {
        question: 'Posso baixar o dicionário inteiro?',
        answer:
          'Sim. Baixe o dump em inglês do kaikki.org ou gere os mesmos arquivos JSON com o repositório de código aberto no GitHub. Faça isso em vez de varrer a API.',
      },
      mcp: {
        question: 'Assistentes de IA como Claude, Cursor ou VS Code podem usar o dicionário?',
        answer:
          'Sim. Instale o servidor MCP gratuito com npx open-dictionary-mcp. Ele dá aos assistentes três ferramentas para definir, pronunciar e traduzir palavras em inglês, e encurta entradas longas para caberem no contexto do modelo.',
      },
    },
  },
  docs: {
    title: 'Referência da API',
    lead: 'Três rotas somente leitura sob o mesmo host. As respostas são JSON em UTF-8.',
    toc: 'Nesta página',
    updated: 'Última atualização',
    baseUrl: 'URL base',
    machine: 'Também disponível como <a href="/openapi.json">especificação OpenAPI 3.1</a> e como <a href="/llms-full.txt">texto puro para assistentes de IA</a>, em inglês.',
    example: 'Exemplo',
    endpoints: {
      title: 'Endpoints',
      v2: 'Substituto direto do <code>api.dictionaryapi.dev</code>. Mesmos campos, mesma ordem.',
      v3: 'Entrada completa: cada etimologia, pronúncias por sotaque, áudio com licença e autor, formas flexionadas, sentidos com tags, exemplos e todo tipo de relação.',
      translations: 'Traduções da palavra para outros idiomas, com classe gramatical e sentido. Só a palavra <code>hello</code> já tem 884.',
      trimmed: 'Respostas reais para <code>hello</code>, encurtadas.',
      shape: 'Arrays estão sempre presentes. Campos opcionais são omitidos quando o Wiktionary não tem valor.',
    },
    words: {
      title: 'Regras de palavras',
      case: 'Maiúsculas e minúsculas não importam: <code>Hello</code>, <code>HELLO</code> e <code>hello</code> retornam a mesma entrada.',
      apostrophe: 'Use apóstrofo reto, como em <code>don\'t</code>. Apóstrofos tipográficos não são encontrados.',
      spaces: 'Expressões com mais de uma palavra usam espaço normal codificado na URL: <code>ice%20cream</code>.',
    },
    errors: {
      title: 'Erros',
      text: 'Uma palavra desconhecida retorna HTTP 404. O corpo de um 404 é uma página HTML, não JSON, e pode mudar. Sempre confira o código de status antes de ler o corpo.',
      compat: 'Diferente do dictionaryapi.dev, a v2 não retorna um corpo JSON <code>No Definitions Found</code>.',
    },
    fairUse: {
      title: 'Uso justo e limite de requisições',
      limit: 'Cada endereço IP pode fazer até 100 requisições a cada 10 segundos. Não há chave nem plano pago.',
      cache: 'Guarde as respostas em cache do seu lado quando puder e envie um <code>User-Agent</code> descritivo se fizer muitas requisições.',
      dump: 'Precisa do conjunto de dados inteiro? Baixe o <a href="https://kaikki.org/dictionary/English/">dump do kaikki.org</a> ou gere com o <a href="https://github.com/Samuel-MM/open-dictionary-api">repositório</a> em vez de varrer a API.',
    },
    cors: {
      title: 'CORS e cache',
      text: 'As respostas são <code>application/json; charset=utf-8</code>, aceitam qualquer origem (<code>Access-Control-Allow-Origin: *</code>) e ficam em cache por 24 horas, então dá para chamar a API direto do navegador.',
    },
    mcp: {
      title: 'Servidor MCP para assistentes de IA',
      text: 'O pacote <a href="https://www.npmjs.com/package/open-dictionary-mcp">open-dictionary-mcp</a> deixa o Claude, o Cursor, o VS Code e outros clientes MCP usarem o dicionário com três ferramentas: <code>define_word</code>, <code>get_pronunciation</code> e <code>translate_word</code>. Ele roda na sua máquina com Node.js 20 ou mais novo, não precisa de chave e encurta entradas longas para caberem no contexto do modelo.',
      claudeCode: 'Claude Code',
      config: 'Outros clientes, no arquivo de configuração MCP',
    },
    license: {
      title: 'Licença e créditos',
      data: 'O conteúdo do dicionário vem do Wiktionary, extraído pelo Wiktextract e publicado pelo kaikki.org, sob CC BY-SA 4.0. Toda resposta traz a licença e as URLs de origem no Wiktionary.',
      audio: 'Os áudios vêm do Wikimedia Commons. Cada arquivo tem licença e autor próprios, retornados junto com ele.',
      code: 'O código da API e deste site está sob a licença MIT.',
    },
  },
  footer: {
    data: 'Dados do dicionário do Wiktionary via Wiktextract e kaikki.org, sob CC BY-SA 4.0. Áudio do Wikimedia Commons, cada arquivo com sua própria licença.',
    code: 'Código sob a licença MIT.',
  },
  notFound: {
    title: 'Página não encontrada',
    text: 'Esta página não existe. Se você queria buscar uma palavra, use a área de teste da página inicial.',
    home: 'Ir para o início',
    docs: 'Abrir a documentação',
  },
};
