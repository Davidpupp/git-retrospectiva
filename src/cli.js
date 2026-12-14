// @ts-check
/** Linha de comando: `git-retrospectiva [caminhos...] [opções]` (ou `git retrospectiva`). */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { analisar, somarDias } from './analise.js';
import { anonimizar } from './anonimizar.js';
import { coletar, identidadeGit } from './git.js';
import { gerarHtml } from './html.js';
import { resumoTerminal } from './terminal.js';

const AJUDA = `git-retrospectiva — sua retrospectiva do ano em commits, num pôster HTML.

Uso:
  git-retrospectiva [caminhos...] [opções]
  git retrospectiva [caminhos...] [opções]     (com o pacote instalado globalmente)

Caminhos podem ser repositórios ou pastas com vários repositórios dentro.

Período (padrão: o ano atual):
  -a, --ano <aaaa>        ano inteiro
      --desde <data>      início, AAAA-MM-DD
      --ate <data>        fim, AAAA-MM-DD
      --ultimos <dias>    os últimos N dias

Filtros:
      --eu                só os seus commits (user.name/user.email do git)
      --autor <texto>     nome ou e-mail contém o texto (pode repetir)
      --ignorar <padrão>  arquivos fora da contagem de linhas, ex.: "docs/**" (pode repetir)
      --todas-branches    lê todas as branches, não só a atual
      --profundidade <n>  até onde procurar repositórios dentro das pastas (padrão 3)

Saída:
  -o, --saida <arquivo>   padrão: retrospectiva-<período>.html (termine em .json para JSON)
      --json              imprime a análise em JSON no stdout
      --anonimo           troca nomes de projetos, pastas, arquivos e pessoas por apelidos
      --idioma <pt|en>    idioma do pôster (padrão pt)
      --titulo <texto>    título exibido no cabeçalho
      --sem-fontes        não carrega fontes do Google Fonts (arquivo 100% offline)
      --abrir             abre o pôster no navegador
  -h, --help              esta ajuda
  -v, --version           versão

Exemplos:
  git-retrospectiva
  git-retrospectiva ~/projetos --eu --anonimo --abrir
  git-retrospectiva . --ano 2025 --idioma en -o 2025.html
`;

/** @param {string} texto */
function validarData(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto) || Number.isNaN(Date.parse(`${texto}T00:00:00Z`))) {
    throw new Error(`data inválida: "${texto}" (use AAAA-MM-DD)`);
  }
  const normalizada = new Date(`${texto}T00:00:00Z`).toISOString().slice(0, 10);
  if (normalizada !== texto) throw new Error(`data inexistente: "${texto}"`);
  return texto;
}

/** Data de hoje no fuso local. @param {Date} agora */
function hojeLocal(agora) {
  const d = new Date(agora.getTime() - agora.getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 10);
}

/**
 * Resolve o período a partir das opções.
 * @param {{ ano?: string, desde?: string, ate?: string, ultimos?: string }} v
 * @param {Date} agora
 */
export function resolverPeriodo(v, agora = new Date()) {
  const hoje = hojeLocal(agora);
  if (v.ultimos) {
    const n = Number(v.ultimos);
    if (!Number.isInteger(n) || n < 1) throw new Error('--ultimos precisa ser um número inteiro positivo');
    return { desde: somarDias(hoje, -(n - 1)), ate: hoje };
  }
  if (v.desde || v.ate) {
    const desde = v.desde ? validarData(v.desde) : `${hoje.slice(0, 4)}-01-01`;
    const ate = v.ate ? validarData(v.ate) : hoje;
    if (desde > ate) throw new Error('--desde é depois de --ate');
    return { desde, ate };
  }
  const ano = v.ano ? Number(v.ano) : Number(hoje.slice(0, 4));
  if (!Number.isInteger(ano) || ano < 1970 || ano > 9999) throw new Error(`ano inválido: "${v.ano}"`);
  return { desde: `${ano}-01-01`, ate: `${ano}-12-31` };
}

/** @param {string} arquivo */
function abrirNoNavegador(arquivo) {
  const [cmd, args] =
    process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '""', arquivo]]
      : process.platform === 'darwin'
        ? ['open', [arquivo]]
        : ['xdg-open', [arquivo]];
  try {
    spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true }).on('error', () => {}).unref();
  } catch {
    // sem navegador disponível: tudo bem, o caminho já foi impresso
  }
}

function versao() {
  const pacote = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  return String(pacote.version);
}

/**
 * @param {string[]} argv
 * @returns {Promise<number>}
 */
export async function principal(argv) {
  const { values: v, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      ano: { type: 'string', short: 'a' },
      desde: { type: 'string' },
      ate: { type: 'string' },
      ultimos: { type: 'string' },
      eu: { type: 'boolean' },
      autor: { type: 'string', multiple: true },
      ignorar: { type: 'string', multiple: true },
      'todas-branches': { type: 'boolean' },
      profundidade: { type: 'string' },
      saida: { type: 'string', short: 'o' },
      json: { type: 'boolean' },
      anonimo: { type: 'boolean' },
      idioma: { type: 'string' },
      titulo: { type: 'string' },
      'sem-fontes': { type: 'boolean' },
      abrir: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });

  if (v.help) {
    process.stdout.write(AJUDA);
    return 0;
  }
  if (v.version) {
    process.stdout.write(`${versao()}\n`);
    return 0;
  }

  const idioma = v.idioma === 'en' ? 'en' : 'pt';
  if (v.idioma && v.idioma !== 'pt' && v.idioma !== 'en') throw new Error('--idioma aceita "pt" ou "en"');
  const { desde, ate } = resolverPeriodo(v);
  const caminhos = positionals.length ? positionals : ['.'];
  const profundidade = v.profundidade ? Number(v.profundidade) : 3;
  if (!Number.isInteger(profundidade) || profundidade < 1) throw new Error('--profundidade precisa ser um inteiro positivo');

  const autores = [...(v.autor ?? [])];
  if (v.eu) {
    const eu = await identidadeGit(resolve(caminhos[0] ?? '.'));
    if (!eu.email && !eu.nome) throw new Error('--eu: configure user.name/user.email no git ou use --autor');
    if (eu.email) autores.push(eu.email);
    if (eu.nome) autores.push(eu.nome);
  }

  const { repos, commits } = await coletar({
    caminhos,
    desde,
    ate,
    autores,
    todasBranches: Boolean(v['todas-branches']),
    profundidade,
  });
  if (!repos.length) throw new Error(`nenhum repositório git encontrado em: ${caminhos.join(', ')}`);

  let retro = analisar(commits, { desde, ate, ignorar: v.ignorar ?? [] });
  if (v.anonimo) retro = anonimizar(retro);

  if (v.json) {
    process.stdout.write(`${JSON.stringify(retro, null, 2)}\n`);
    return 0;
  }

  const rotuloPeriodo = retro.periodo.ano ? String(retro.periodo.ano) : `${desde}_${ate}`;
  const saida = resolve(v.saida ?? `retrospectiva-${rotuloPeriodo}.html`);
  mkdirSync(dirname(saida), { recursive: true });
  if (saida.toLowerCase().endsWith('.json')) {
    writeFileSync(saida, `${JSON.stringify(retro, null, 2)}\n`);
  } else {
    const titulo = v.titulo ?? (v.anonimo && repos.length === 1 ? retro.repos[0]?.nome : undefined);
    writeFileSync(saida, gerarHtml(retro, { idioma, titulo, comFontes: !v['sem-fontes'] }));
  }
  process.stdout.write(resumoTerminal(retro, { idioma, cores: Boolean(process.stdout.isTTY) && !process.env.NO_COLOR, arquivo: saida }));
  if (v.abrir) abrirNoNavegador(saida);
  return 0;
}
