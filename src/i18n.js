// @ts-check
/** Textos em português (padrão) e inglês. */

/** @typedef {import('./analise.js').Retrospectiva} Retrospectiva */
/** @typedef {'pt' | 'en'} Idioma */

/**
 * Formatação de números e datas para o idioma escolhido.
 * @param {Idioma} idioma
 */
export function formatadores(idioma) {
  const locale = idioma === 'en' ? 'en-US' : 'pt-BR';
  const num = new Intl.NumberFormat(locale);
  const dec = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const diaMes = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const diaMesAno = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const mesCurto = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const semana = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const semanaLonga = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  /** @param {string} iso */
  const d = (iso) => new Date(`${iso}T00:00:00Z`);
  /** @param {string} s */
  const limpar = (s) => s.replace(/\.$/, '').replace(/ de /g, ' ');
  // 2023-01-01 foi um domingo
  /** @param {number} i */
  const diaDaSemana = (i) => new Date(Date.UTC(2023, 0, 1 + i));
  return {
    locale,
    /** @param {number} n */
    numero: (n) => num.format(Math.round(n)),
    /** @param {number} n */
    decimal: (n) => dec.format(n),
    /** @param {string} iso */
    data: (iso) => limpar(diaMes.format(d(iso))),
    /** @param {string} iso */
    dataCompleta: (iso) => limpar(diaMesAno.format(d(iso))),
    /** @param {string} anoMes YYYY-MM */
    mes: (anoMes) => limpar(mesCurto.format(d(`${anoMes}-01`))),
    /** @param {number} i 0 = domingo */
    diaSemana: (i) => limpar(semana.format(diaDaSemana(i))),
    /** @param {number} i 0 = domingo */
    diaSemanaLongo: (i) => semanaLonga.format(diaDaSemana(i)),
    /** @param {number} h */
    hora: (h) => (idioma === 'en' ? `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}` : `${h}h`),
  };
}

/** @typedef {ReturnType<typeof formatadores>} Formatadores */

const PT = {
  marca: 'git retrospectiva',
  edicao: 'edição',
  modoAnonimo: 'modo anônimo',
  /** @param {Retrospectiva} r @param {Formatadores} f */
  periodo: (r, f) => (r.periodo.ano ? String(r.periodo.ano) : `${f.dataCompleta(r.periodo.desde)} → ${f.dataCompleta(r.periodo.ate)}`),
  /** @param {Retrospectiva} r */
  commitsEm: (r) => (r.periodo.ano ? `commits em ${r.periodo.ano}` : 'commits no período'),
  tituloDocumento: 'Retrospectiva',
  diasAtivos: 'dias ativos',
  maiorSequencia: 'maior sequência',
  linhasEscritas: 'linhas escritas',
  linhasApagadas: 'linhas apagadas',
  arquivos: 'arquivos tocados',
  repositorios: 'repositórios',
  dias: 'dias',
  trilha: 'A trilha sonora do ano',
  trilhaSub: 'commits por semana, como uma forma de onda',
  calendario: 'O ano em pontos',
  calendarioSub: 'cada ponto é um dia; quanto maior, mais commits',
  /** @param {number} n @param {string} a @param {string} b */
  sequencia: (n, a, b) => `${n} dias seguidos · ${a} → ${b}`,
  /** @param {number} n */
  pausa: (n) => `maior pausa: ${n} dias`,
  quando: 'Quando você coda',
  quandoSub: 'no fuso de quem fez o commit',
  horaPico: 'hora de pico',
  porDiaSemana: 'por dia da semana',
  matriz: 'dia × hora',
  persona: 'sua persona',
  lineup: 'Line-up',
  lineupSub: 'linguagens, por linhas alteradas',
  hits: 'Os hits do ano',
  hitsSub: 'arquivos que mais apareceram nos commits',
  commits: 'commits',
  linhas: 'linhas',
  numeros: 'Números que ninguém pediu',
  diaIntenso: 'Dia mais intenso',
  maiorCommit: 'Maior commit',
  palavraDoAno: 'Palavra do ano',
  /** @param {number} n */
  vezes: (n) => `em ${n} mensagens`,
  estilo: 'Conventional Commits',
  /** @param {number} p */
  estiloDesc: (p) => `${p}% das mensagens seguem o padrão`,
  sexta: 'Sexta depois das 16h',
  madrugada: 'Entre 0h e 5h',
  fimDeSemana: 'No fim de semana',
  media: 'Média por dia ativo',
  conquistas: 'Conquistas desbloqueadas',
  participacoes: 'Participações especiais',
  participacoesSub: 'quem mais commitou no período',
  discografia: 'Discografia',
  discografiaSub: 'repositórios do período',
  /** @param {string} quando */
  rodape: (quando) => `Gerado em ${quando} pelo git-retrospectiva. Nenhum dado saiu da sua máquina.`,
  rodapeAnonimo: 'Nomes de projetos, pastas, arquivos e pessoas foram trocados por apelidos.',
  vazio: 'Nenhum commit no período. Confira o caminho, o --ano ou o --autor.',
  /** @type {Record<string, { emoji: string, titulo: string, texto: string }>} */
  personas: {
    coruja: { emoji: '🦉', titulo: 'Coruja da madrugada', texto: 'Um quarto dos seus commits saiu entre meia-noite e 5h. O servidor agradece a companhia.' },
    'fim-de-semana': { emoji: '🛹', titulo: 'Guerreiro de fim de semana', texto: 'Sábado e domingo foram os seus dias de palco.' },
    madrugador: { emoji: '🌅', titulo: 'Madrugador', texto: 'Você commita antes de o café esfriar.' },
    'turno-da-noite': { emoji: '🌙', titulo: 'Turno da noite', texto: 'O expediente de verdade começa quando o sol se põe.' },
    'relogio-suico': { emoji: '⏱️', titulo: 'Relógio suíço', texto: 'Horário comercial, com pontualidade de cartão de ponto.' },
    onipresente: { emoji: '🌀', titulo: 'Onipresente', texto: 'Manhã, tarde ou noite: não existe hora ruim para um commit.' },
    fantasma: { emoji: '👻', titulo: 'Fantasma', texto: 'Nenhum commit no período. Ano sabático?' },
  },
  /** @type {Record<string, { emoji: string, titulo: string, texto: (r: Retrospectiva, f: Formatadores) => string }>} */
  listaConquistas: {
    maratonista: { emoji: '🏃', titulo: 'Maratonista', texto: (r) => `${r.maiorSequencia.dias} dias seguidos commitando.` },
    'deploy-de-sexta': { emoji: '🔥', titulo: 'Deploy de sexta', texto: (r) => `${r.curiosidades.sextaTarde} commits em sextas depois das 16h. Coragem.` },
    faxineiro: { emoji: '🧹', titulo: 'Faxineiro', texto: () => 'Apagou mais linhas do que escreveu.' },
    convencional: { emoji: '📐', titulo: 'Conventional Commits', texto: (r) => `${Math.round(r.percentualConvencional)}% das mensagens no padrão.` },
    'cacador-de-bugs': { emoji: '🪲', titulo: 'Caçador de bugs', texto: () => 'Pelo menos um em cada quatro commits é um fix.' },
    poliglota: { emoji: '🗺️', titulo: 'Poliglota', texto: (r) => `${r.linguagens.filter((l) => l.percentual >= 3).length} linguagens com presença relevante.` },
    telegrafico: { emoji: '📟', titulo: 'Telegráfico', texto: () => 'Muitas mensagens de uma palavra só.' },
    vampiro: { emoji: '🧛', titulo: 'Vampiro', texto: (r) => `${r.curiosidades.madrugada} commits entre meia-noite e 5h.` },
    onipresenca: { emoji: '📅', titulo: 'Presença constante', texto: () => 'Commitou em mais da metade dos dias.' },
    malabarista: { emoji: '🤹', titulo: 'Malabarista', texto: (r) => `${r.repos.length} repositórios no mesmo período.` },
  },
  terminal: {
    /** @param {string} p */
    cabecalho: (p) => `retrospectiva ${p}`,
    commits: 'commits',
    diasAtivos: 'dias ativos',
    sequencia: 'maior sequência',
    linhas: 'linhas',
    linguagem: 'linguagem do ano',
    persona: 'persona',
    pico: 'hora de pico',
    semanas: 'semanas',
    conquistas: 'conquistas',
    /** @param {string} arq */
    salvo: (arq) => `pôster salvo em ${arq}`,
  },
};

/** @type {typeof PT} */
const EN = {
  marca: 'git retrospectiva',
  edicao: 'edition',
  modoAnonimo: 'anonymous mode',
  periodo: (r, f) => (r.periodo.ano ? String(r.periodo.ano) : `${f.dataCompleta(r.periodo.desde)} → ${f.dataCompleta(r.periodo.ate)}`),
  commitsEm: (r) => (r.periodo.ano ? `commits in ${r.periodo.ano}` : 'commits in this period'),
  tituloDocumento: 'Year in commits',
  diasAtivos: 'active days',
  maiorSequencia: 'longest streak',
  linhasEscritas: 'lines written',
  linhasApagadas: 'lines deleted',
  arquivos: 'files touched',
  repositorios: 'repositories',
  dias: 'days',
  trilha: 'The soundtrack of the year',
  trilhaSub: 'commits per week, drawn as a waveform',
  calendario: 'The year in dots',
  calendarioSub: 'one dot per day; bigger means more commits',
  sequencia: (n, a, b) => `${n} days in a row · ${a} → ${b}`,
  pausa: (n) => `longest break: ${n} days`,
  quando: 'When you code',
  quandoSub: "in the committer's own time zone",
  horaPico: 'peak hour',
  porDiaSemana: 'by weekday',
  matriz: 'day × hour',
  persona: 'your persona',
  lineup: 'Line-up',
  lineupSub: 'languages, by lines changed',
  hits: 'Greatest hits',
  hitsSub: 'files that showed up in the most commits',
  commits: 'commits',
  linhas: 'lines',
  numeros: 'Numbers nobody asked for',
  diaIntenso: 'Busiest day',
  maiorCommit: 'Biggest commit',
  palavraDoAno: 'Word of the year',
  vezes: (n) => `in ${n} messages`,
  estilo: 'Conventional Commits',
  estiloDesc: (p) => `${p}% of messages follow the convention`,
  sexta: 'Friday after 4pm',
  madrugada: 'Between midnight and 5am',
  fimDeSemana: 'On weekends',
  media: 'Average per active day',
  conquistas: 'Achievements unlocked',
  participacoes: 'Featuring',
  participacoesSub: 'top committers in this period',
  discografia: 'Discography',
  discografiaSub: 'repositories in this period',
  rodape: (quando) => `Generated on ${quando} by git-retrospectiva. No data left your machine.`,
  rodapeAnonimo: 'Project, folder, file and people names were replaced with aliases.',
  vazio: 'No commits in this period. Check the path, --ano or --autor.',
  personas: {
    coruja: { emoji: '🦉', titulo: 'Night owl', texto: 'A quarter of your commits landed between midnight and 5am. The server appreciates the company.' },
    'fim-de-semana': { emoji: '🛹', titulo: 'Weekend warrior', texto: 'Saturdays and Sundays were your main stage.' },
    madrugador: { emoji: '🌅', titulo: 'Early bird', texto: 'You commit before the coffee gets cold.' },
    'turno-da-noite': { emoji: '🌙', titulo: 'Night shift', texto: 'The real workday starts at sunset.' },
    'relogio-suico': { emoji: '⏱️', titulo: 'Swiss watch', texto: 'Business hours, punctual as a time clock.' },
    onipresente: { emoji: '🌀', titulo: 'Omnipresent', texto: 'Morning, afternoon or night: there is no bad time for a commit.' },
    fantasma: { emoji: '👻', titulo: 'Ghost', texto: 'No commits in this period. Sabbatical?' },
  },
  listaConquistas: {
    maratonista: { emoji: '🏃', titulo: 'Marathoner', texto: (r) => `${r.maiorSequencia.dias} days in a row.` },
    'deploy-de-sexta': { emoji: '🔥', titulo: 'Friday deploy', texto: (r) => `${r.curiosidades.sextaTarde} commits on Fridays after 4pm. Brave.` },
    faxineiro: { emoji: '🧹', titulo: 'Janitor', texto: () => 'Deleted more lines than you wrote.' },
    convencional: { emoji: '📐', titulo: 'Conventional Commits', texto: (r) => `${Math.round(r.percentualConvencional)}% of messages by the book.` },
    'cacador-de-bugs': { emoji: '🪲', titulo: 'Bug hunter', texto: () => 'At least one in four commits is a fix.' },
    poliglota: { emoji: '🗺️', titulo: 'Polyglot', texto: (r) => `${r.linguagens.filter((l) => l.percentual >= 3).length} languages with a real share.` },
    telegrafico: { emoji: '📟', titulo: 'Telegraphic', texto: () => 'Lots of one-word messages.' },
    vampiro: { emoji: '🧛', titulo: 'Vampire', texto: (r) => `${r.curiosidades.madrugada} commits between midnight and 5am.` },
    onipresenca: { emoji: '📅', titulo: 'Always there', texto: () => 'Committed on more than half of the days.' },
    malabarista: { emoji: '🤹', titulo: 'Juggler', texto: (r) => `${r.repos.length} repositories in the same period.` },
  },
  terminal: {
    cabecalho: (p) => `retrospective ${p}`,
    commits: 'commits',
    diasAtivos: 'active days',
    sequencia: 'longest streak',
    linhas: 'lines',
    linguagem: 'language of the year',
    persona: 'persona',
    pico: 'peak hour',
    semanas: 'weeks',
    conquistas: 'achievements',
    salvo: (arq) => `poster saved to ${arq}`,
  },
};

/** @param {Idioma} idioma */
export function textos(idioma) {
  return idioma === 'en' ? EN : PT;
}

/** @typedef {typeof PT} Textos */
