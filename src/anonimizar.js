// @ts-check
/**
 * Modo anônimo: mantém os números e o formato, troca tudo que identifica
 * cliente, projeto ou pessoa. Útil para publicar a retrospectiva de repositórios privados.
 */

/** @typedef {import('./analise.js').Retrospectiva} Retrospectiva */

/** Pastas e arquivos genéricos que não revelam nada sobre o projeto. */
const GENERICOS = new Set(
  `src app apps lib libs packages package pages components component ui hooks utils util helpers services service
  api routes route controllers controller models model views view middleware middlewares modules module core common shared
  config configs scripts script test tests __tests__ spec e2e docs doc public static assets styles style css img images
  prisma migrations migration seeds database db schema schemas types typings interfaces store stores state context contexts
  layouts layout templates template resources http jobs workers queues events listeners providers server client web mobile
  admin auth dashboard home settings internal cmd bin tools infra deploy docker k8s github workflows .github
  index main page route layout loading error not-found middleware schema config settings utils types constants
  readme license changelog package tsconfig vite next nuxt tailwind postcss eslint prettier jest vitest dockerfile makefile
  globals global app server client styles style theme env .env.example .gitignore .gitattributes`
    .split(/\s+/)
    .filter(Boolean),
);

/** @param {number} i */
function letra(i) {
  let s = '';
  let n = i;
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return s;
}

/**
 * Cria um gerador estável de pseudônimos: o mesmo valor recebe sempre o mesmo apelido.
 * @param {(i: number) => string} formato
 */
function apelidos(formato) {
  /** @type {Map<string, string>} */
  const mapa = new Map();
  return (/** @type {string} */ valor) => {
    let a = mapa.get(valor);
    if (!a) {
      a = formato(mapa.size);
      mapa.set(valor, a);
    }
    return a;
  };
}

/**
 * Troca nomes de pastas/arquivos que não são genéricos, preservando a extensão.
 * @param {string} caminho
 * @param {(s: string) => string} pasta
 * @param {(s: string) => string} arquivo
 */
function anonimizarCaminho(caminho, pasta, arquivo) {
  const partes = caminho.split('/');
  return partes
    .map((parte, i) => {
      const ultimo = i === partes.length - 1;
      const ponto = ultimo ? parte.indexOf('.', 1) : -1;
      const base = ponto > 0 ? parte.slice(0, ponto) : parte;
      const ext = ponto > 0 ? parte.slice(ponto) : '';
      if (GENERICOS.has(base.toLowerCase()) || GENERICOS.has(parte.toLowerCase())) return parte;
      if (/^\[.*\]$/.test(base) || /^\(.*\)$/.test(base)) return parte; // rotas do Next.js: [id], (grupo)
      return ultimo ? `${arquivo(base)}${ext}` : pasta(parte);
    })
    .join('/');
}

/**
 * @param {Retrospectiva} r
 * @returns {Retrospectiva}
 */
export function anonimizar(r) {
  const repo = apelidos((i) => `projeto-${letra(i).toLowerCase()}`);
  const pessoa = apelidos((i) => `Pessoa ${i + 1}`);
  const pasta = apelidos((i) => `pasta-${i + 1}`);
  const arquivo = apelidos((i) => `arquivo-${i + 1}`);

  const repos = r.repos.map((x) => ({ ...x, nome: repo(x.nome) }));
  const variosRepos = r.repos.length > 1;
  const nomesOriginais = new Set(r.repos.map((x) => x.nome));

  return {
    ...r,
    repos,
    topArquivos: r.topArquivos.map((a) => {
      let caminho = a.caminho;
      let prefixo = '';
      if (variosRepos) {
        const [primeiro = '', ...resto] = caminho.split('/');
        if (nomesOriginais.has(primeiro)) {
          prefixo = `${repo(primeiro)}/`;
          caminho = resto.join('/');
        }
      }
      return { ...a, caminho: prefixo + anonimizarCaminho(caminho, pasta, arquivo) };
    }),
    maiorCommit: r.maiorCommit ? { ...r.maiorCommit, hash: '', assunto: '', repo: repo(r.maiorCommit.repo) } : null,
    palavras: [],
    autores: r.autores.map((a) => ({ ...a, nome: pessoa(a.nome) })),
    anonimo: true,
  };
}
