// @ts-check
/**
 * Coleta de commits: roda `git log --numstat` e transforma a saída em objetos.
 * Nada aqui escreve no repositório.
 */
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

/**
 * @typedef {object} Alteracao
 * @property {string} caminho
 * @property {number} adicionadas
 * @property {number} removidas
 * @property {boolean} binario
 */

/**
 * @typedef {object} Commit
 * @property {string} hash
 * @property {string} autor
 * @property {string} email
 * @property {number} timestamp  segundos desde 1970 (UTC)
 * @property {number} fuso       deslocamento do autor em minutos (ex.: -180 para UTC−3)
 * @property {string} data       dia local do autor, YYYY-MM-DD
 * @property {number} hora       hora local do autor, 0–23
 * @property {number} diaSemana  0 = domingo … 6 = sábado (no fuso do autor)
 * @property {boolean} merge
 * @property {string} assunto
 * @property {string} repo
 * @property {Alteracao[]} alteracoes
 */

const SEP_COMMIT = '\x1e';
const SEP_CAMPO = '\x1f';
const FORMATO = `${SEP_COMMIT}%H${SEP_CAMPO}%an${SEP_CAMPO}%ae${SEP_CAMPO}%at${SEP_CAMPO}%ai${SEP_CAMPO}%P${SEP_CAMPO}%s`;

/**
 * Executa o git e devolve o stdout como UTF-8.
 * @param {string[]} args
 * @param {string} cwd
 * @returns {Promise<string>}
 */
export function executarGit(args, cwd) {
  return new Promise((ok, falha) => {
    const filho = spawn('git', ['-c', 'core.quotepath=off', '-c', 'log.showSignature=false', ...args], {
      cwd,
      windowsHide: true,
      env: { ...process.env, GIT_PAGER: 'cat', LC_ALL: 'C.UTF-8' },
    });
    /** @type {Buffer[]} */
    const saida = [];
    /** @type {Buffer[]} */
    const erros = [];
    filho.stdout.on('data', (b) => saida.push(b));
    filho.stderr.on('data', (b) => erros.push(b));
    filho.on('error', (e) => {
      const err = /** @type {NodeJS.ErrnoException} */ (e);
      falha(err.code === 'ENOENT' ? new Error('git não encontrado no PATH.') : e);
    });
    filho.on('close', (codigo) => {
      if (codigo === 0) ok(Buffer.concat(saida).toString('utf8'));
      else falha(new Error(Buffer.concat(erros).toString('utf8').trim() || `git saiu com código ${codigo}`));
    });
  });
}

/**
 * Raiz do repositório que contém `dir`, ou null se não for um repositório git.
 * @param {string} dir
 */
export async function raizDoRepositorio(dir) {
  try {
    const saida = await executarGit(['rev-parse', '--show-toplevel'], dir);
    return resolve(saida.trim());
  } catch {
    return null;
  }
}

const PULAR = new Set(['node_modules', 'vendor', 'dist', 'build', '.next', 'target', '.venv', 'venv']);

/**
 * Encontra repositórios: o próprio caminho, se for um, ou os repositórios
 * dentro dele (até `profundidade` níveis).
 * @param {string} caminho
 * @param {number} [profundidade]
 * @returns {Promise<string[]>}
 */
export async function descobrirRepositorios(caminho, profundidade = 3) {
  const absoluto = resolve(caminho);
  if (!existsSync(absoluto)) throw new Error(`Caminho não existe: ${caminho}`);
  const raiz = await raizDoRepositorio(absoluto);
  if (raiz) return [raiz];

  /** @type {string[]} */
  const achados = [];
  /** @param {string} dir @param {number} nivel */
  const varrer = (dir, nivel) => {
    if (nivel > profundidade) return;
    let entradas;
    try {
      entradas = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    if (entradas.some((e) => e.name === '.git')) {
      achados.push(dir);
      return;
    }
    for (const e of entradas) {
      if (e.isDirectory() && !e.name.startsWith('.') && !PULAR.has(e.name)) varrer(join(dir, e.name), nivel + 1);
    }
  };
  varrer(absoluto, 1);
  return achados.sort();
}

/**
 * Converte "+0300"/"-0530" em minutos.
 * @param {string} texto
 */
export function lerFuso(texto) {
  const m = /([+-])(\d{2})(\d{2})$/.exec(texto.trim());
  if (!m) return 0;
  const minutos = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === '-' ? -minutos : minutos;
}

/**
 * Data, hora e dia da semana no fuso do autor.
 * @param {number} timestamp
 * @param {number} fuso
 */
export function momentoLocal(timestamp, fuso) {
  const d = new Date((timestamp + fuso * 60) * 1000);
  return {
    data: d.toISOString().slice(0, 10),
    hora: d.getUTCHours(),
    diaSemana: d.getUTCDay(),
  };
}

/**
 * Interpreta a saída de `git log --format=FORMATO --numstat`.
 * @param {string} saida
 * @param {string} repo
 * @returns {Commit[]}
 */
export function interpretarLog(saida, repo) {
  /** @type {Commit[]} */
  const commits = [];
  for (const bloco of saida.split(SEP_COMMIT)) {
    if (!bloco.trim()) continue;
    const [cabecalho = '', ...linhas] = bloco.split('\n');
    const [hash = '', autor = '', email = '', at = '0', ai = '', pais = '', ...resto] = cabecalho.split(SEP_CAMPO);
    if (!/^[0-9a-f]{7,64}$/i.test(hash)) continue;
    const timestamp = Number(at);
    const fuso = lerFuso(ai);
    /** @type {Alteracao[]} */
    const alteracoes = [];
    for (const linha of linhas) {
      const partes = linha.split('\t');
      if (partes.length < 3) continue;
      const [a = '', r = ''] = partes;
      const caminho = partes.slice(2).join('\t').replace(/\r$/, '');
      const binario = a === '-' || r === '-';
      alteracoes.push({
        caminho,
        adicionadas: binario ? 0 : Number(a) || 0,
        removidas: binario ? 0 : Number(r) || 0,
        binario,
      });
    }
    commits.push({
      hash,
      autor,
      email,
      timestamp,
      fuso,
      ...momentoLocal(timestamp, fuso),
      merge: pais.trim().split(/\s+/).filter(Boolean).length > 1,
      assunto: resto.join(SEP_CAMPO),
      repo,
      alteracoes,
    });
  }
  return commits;
}

/** @param {string} iso @param {number} dias */
function somarDias(iso, dias) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/**
 * Lê os commits de um repositório no intervalo [desde, ate] (datas locais do autor).
 * @param {string} raiz
 * @param {{ desde: string, ate: string, todasBranches?: boolean, nome?: string }} opcoes
 */
export async function lerCommits(raiz, { desde, ate, todasBranches = false, nome }) {
  const args = [
    'log',
    `--format=${FORMATO}`,
    '--numstat',
    '--no-renames',
    '--no-color',
    // margem de dois dias: o git filtra pela data do committer e em UTC
    `--since=${somarDias(desde, -2)}T00:00:00Z`,
    `--until=${somarDias(ate, 2)}T23:59:59Z`,
  ];
  if (todasBranches) args.push('--all');
  let saida;
  try {
    saida = await executarGit(args, raiz);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // repositório sem nenhum commit
    if (/does not have any commits|bad default revision|unknown revision/i.test(msg)) return [];
    throw e;
  }
  return interpretarLog(saida, nome ?? basename(raiz)).filter((c) => c.data >= desde && c.data <= ate);
}

/**
 * @typedef {object} OpcoesColeta
 * @property {string[]} caminhos
 * @property {string} desde
 * @property {string} ate
 * @property {string[]} [autores]   trechos de nome/e-mail (sem diferenciar maiúsculas)
 * @property {boolean} [todasBranches]
 * @property {number} [profundidade]
 */

/**
 * Descobre os repositórios, lê os commits, remove duplicados (forks/clones) e filtra por autor.
 * @param {OpcoesColeta} opcoes
 */
export async function coletar({ caminhos, desde, ate, autores = [], todasBranches = false, profundidade }) {
  /** @type {string[]} */
  const raizes = [];
  for (const c of caminhos) {
    for (const r of await descobrirRepositorios(c, profundidade)) if (!raizes.includes(r)) raizes.push(r);
  }

  const nomesUsados = new Map();
  /** @type {{ nome: string, caminho: string }[]} */
  const repos = raizes.map((caminho) => {
    let nome = basename(caminho);
    const n = (nomesUsados.get(nome) ?? 0) + 1;
    nomesUsados.set(nome, n);
    if (n > 1) nome = `${nome}-${n}`;
    return { nome, caminho };
  });

  const filtros = autores.map((a) => a.toLowerCase()).filter(Boolean);
  const vistos = new Set();
  /** @type {Commit[]} */
  const commits = [];
  for (const repo of repos) {
    const lidos = await lerCommits(repo.caminho, { desde, ate, todasBranches, nome: repo.nome });
    for (const c of lidos) {
      if (vistos.has(c.hash)) continue;
      if (filtros.length && !filtros.some((f) => c.autor.toLowerCase().includes(f) || c.email.toLowerCase().includes(f))) continue;
      vistos.add(c.hash);
      commits.push(c);
    }
  }
  commits.sort((a, b) => a.timestamp - b.timestamp);
  return { repos, commits };
}

/**
 * Nome e e-mail configurados no git (para a opção --eu).
 * @param {string} cwd
 */
export async function identidadeGit(cwd) {
  /** @param {string} chave */
  const ler = async (chave) => {
    try {
      return (await executarGit(['config', '--get', chave], cwd)).trim();
    } catch {
      return '';
    }
  };
  return { nome: await ler('user.name'), email: await ler('user.email') };
}
