// @ts-check
/**
 * Identificação de linguagem por extensão/nome de arquivo e lista de arquivos
 * que não contam como "código escrito" (lockfiles, builds, minificados).
 */

/** @typedef {{ nome: string, cor: string }} Linguagem */

/** @type {Record<string, Linguagem>} */
const L = {
  ts: { nome: 'TypeScript', cor: '#3178c6' },
  js: { nome: 'JavaScript', cor: '#f1e05a' },
  py: { nome: 'Python', cor: '#3572a5' },
  php: { nome: 'PHP', cor: '#4f5d95' },
  blade: { nome: 'Blade', cor: '#f7523f' },
  html: { nome: 'HTML', cor: '#e34c26' },
  css: { nome: 'CSS', cor: '#663399' },
  scss: { nome: 'SCSS', cor: '#c6538c' },
  less: { nome: 'Less', cor: '#1d365d' },
  go: { nome: 'Go', cor: '#00add8' },
  rs: { nome: 'Rust', cor: '#dea584' },
  java: { nome: 'Java', cor: '#b07219' },
  kt: { nome: 'Kotlin', cor: '#a97bff' },
  swift: { nome: 'Swift', cor: '#f05138' },
  dart: { nome: 'Dart', cor: '#00b4ab' },
  c: { nome: 'C', cor: '#555555' },
  cpp: { nome: 'C++', cor: '#f34b7d' },
  cs: { nome: 'C#', cor: '#178600' },
  rb: { nome: 'Ruby', cor: '#701516' },
  ex: { nome: 'Elixir', cor: '#6e4a7e' },
  lua: { nome: 'Lua', cor: '#000080' },
  r: { nome: 'R', cor: '#198ce7' },
  scala: { nome: 'Scala', cor: '#c22d40' },
  sh: { nome: 'Shell', cor: '#89e051' },
  ps1: { nome: 'PowerShell', cor: '#012456' },
  sql: { nome: 'SQL', cor: '#e38c00' },
  prisma: { nome: 'Prisma', cor: '#0c344b' },
  graphql: { nome: 'GraphQL', cor: '#e10098' },
  vue: { nome: 'Vue', cor: '#41b883' },
  svelte: { nome: 'Svelte', cor: '#ff3e00' },
  astro: { nome: 'Astro', cor: '#ff5a03' },
  md: { nome: 'Markdown', cor: '#083fa1' },
  mdx: { nome: 'MDX', cor: '#fcb32c' },
  json: { nome: 'JSON', cor: '#292929' },
  yaml: { nome: 'YAML', cor: '#cb171e' },
  toml: { nome: 'TOML', cor: '#9c4221' },
  docker: { nome: 'Dockerfile', cor: '#384d54' },
  make: { nome: 'Makefile', cor: '#427819' },
  hcl: { nome: 'HCL', cor: '#844fba' },
  nix: { nome: 'Nix', cor: '#7e7eff' },
  zig: { nome: 'Zig', cor: '#ec915c' },
  hs: { nome: 'Haskell', cor: '#5e5086' },
  clj: { nome: 'Clojure', cor: '#db5855' },
  ml: { nome: 'OCaml', cor: '#ef7a08' },
  jl: { nome: 'Julia', cor: '#a270ba' },
  sol: { nome: 'Solidity', cor: '#aa6746' },
  ipynb: { nome: 'Jupyter Notebook', cor: '#da5b0b' },
  twig: { nome: 'Twig', cor: '#c1d026' },
  m: { nome: 'Objective-C', cor: '#438eff' },
  pl: { nome: 'Perl', cor: '#0298c3' },
};

/** @type {Record<string, keyof typeof L>} */
const EXTENSOES = {
  ts: 'ts', tsx: 'ts', mts: 'ts', cts: 'ts',
  js: 'js', jsx: 'js', mjs: 'js', cjs: 'js',
  py: 'py', pyi: 'py',
  php: 'php',
  html: 'html', htm: 'html',
  css: 'css', scss: 'scss', sass: 'scss', less: 'less',
  go: 'go', rs: 'rs', java: 'java', kt: 'kt', kts: 'kt', swift: 'swift', dart: 'dart',
  c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp', hh: 'cpp',
  cs: 'cs', rb: 'rb', erb: 'rb', ex: 'ex', exs: 'ex', heex: 'ex', lua: 'lua', r: 'r',
  scala: 'scala', sc: 'scala',
  sh: 'sh', bash: 'sh', zsh: 'sh', fish: 'sh', ps1: 'ps1', psm1: 'ps1',
  sql: 'sql', prisma: 'prisma', graphql: 'graphql', gql: 'graphql',
  vue: 'vue', svelte: 'svelte', astro: 'astro',
  md: 'md', markdown: 'md', mdx: 'mdx',
  json: 'json', jsonc: 'json', json5: 'json',
  yml: 'yaml', yaml: 'yaml', toml: 'toml',
  tf: 'hcl', hcl: 'hcl', nix: 'nix', zig: 'zig', hs: 'hs',
  clj: 'clj', cljs: 'clj', edn: 'clj', ml: 'ml', mli: 'ml', jl: 'jl', sol: 'sol',
  ipynb: 'ipynb', twig: 'twig', m: 'm', mm: 'm', pl: 'pl', pm: 'pl',
};

/** Nomes de arquivo sem extensão significativa. */
/** @type {Record<string, keyof typeof L>} */
const NOMES = {
  dockerfile: 'docker',
  containerfile: 'docker',
  makefile: 'make',
  gnumakefile: 'make',
  gemfile: 'rb',
  rakefile: 'rb',
  jenkinsfile: 'scala',
};

/**
 * Descobre a linguagem de um caminho. Retorna null quando não reconhece.
 * @param {string} caminho
 * @returns {Linguagem | null}
 */
export function linguagemDe(caminho) {
  const nome = (caminho.split('/').pop() ?? caminho).toLowerCase();
  if (nome.endsWith('.blade.php')) return L.blade ?? null;
  const porNome = NOMES[nome] ?? (nome.startsWith('dockerfile.') ? 'docker' : undefined);
  if (porNome) return L[porNome] ?? null;
  const ponto = nome.lastIndexOf('.');
  if (ponto <= 0) return null;
  const chave = EXTENSOES[nome.slice(ponto + 1)];
  return chave ? (L[chave] ?? null) : null;
}

/** Arquivos gerados ou de dependências: entram na contagem de commits, não na de linhas. */
const NOMES_IGNORADOS = new Set([
  'package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'bun.lock',
  'composer.lock', 'cargo.lock', 'poetry.lock', 'pipfile.lock', 'uv.lock', 'gemfile.lock', 'go.sum',
  'mix.lock', 'pubspec.lock', 'podfile.lock', 'packages.lock.json', 'flake.lock',
]);

const PASTAS_IGNORADAS = [
  'node_modules/', 'vendor/', 'dist/', 'build/', 'out/', '.next/', '.nuxt/', '.svelte-kit/',
  'coverage/', '__pycache__/', '.venv/', 'venv/', 'target/', '.turbo/', '.vercel/', 'storage/framework/',
];

const SUFIXOS_IGNORADOS = ['.min.js', '.min.css', '.map', '.snap', '.lock', '.svg', '.pdf', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.mp3', '.zip'];

/**
 * Converte um padrão simples (com * e **) em RegExp. `*` não atravessa pastas; `**` atravessa.
 * Padrões sem "/" casam com o nome do arquivo em qualquer pasta.
 * @param {string} padrao
 */
export function padraoParaRegex(padrao) {
  const p = padrao.replace(/\\/g, '/').replace(/^\.\//, '');
  let fonte = '';
  for (let i = 0; i < p.length; i++) {
    const c = /** @type {string} */ (p[i]);
    if (c === '*') {
      if (p[i + 1] === '*') {
        fonte += '.*';
        i++;
        if (p[i + 1] === '/') i++;
      } else {
        fonte += '[^/]*';
      }
    } else if (c === '?') {
      fonte += '[^/]';
    } else {
      fonte += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  if (p.endsWith('/')) fonte += '.*';
  return p.includes('/') ? new RegExp(`^${fonte}$`, 'i') : new RegExp(`(^|/)${fonte}$`, 'i');
}

/**
 * Cria o filtro de arquivos ignorados (padrões do usuário + padrões embutidos).
 * @param {string[]} [extras]
 * @returns {(caminho: string) => boolean}
 */
export function criarFiltroIgnorados(extras = []) {
  const regexes = extras.map(padraoParaRegex);
  return (caminho) => {
    const c = caminho.toLowerCase();
    const nome = c.split('/').pop() ?? c;
    if (NOMES_IGNORADOS.has(nome)) return true;
    if (PASTAS_IGNORADAS.some((p) => c.startsWith(p) || c.includes(`/${p}`))) return true;
    if (SUFIXOS_IGNORADOS.some((s) => c.endsWith(s))) return true;
    return regexes.some((r) => r.test(caminho));
  };
}
