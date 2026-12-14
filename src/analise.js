// @ts-check
/**
 * Transforma a lista de commits na retrospectiva: números, séries, persona e conquistas.
 * Função pura — não toca no disco nem no git.
 */
import { criarFiltroIgnorados, linguagemDe } from './linguagens.js';

/** @typedef {import('./git.js').Commit} Commit */

/**
 * @typedef {object} Retrospectiva
 * @property {{ desde: string, ate: string, ano: number | null }} periodo
 * @property {{ nome: string, commits: number, linhas: number, linguagem: string | null, cor: string | null }[]} repos
 * @property {{ commits: number, merges: number, adicionadas: number, removidas: number, arquivos: number, diasAtivos: number, diasNoPeriodo: number, mediaPorDiaAtivo: number }} totais
 * @property {{ dias: number, inicio: string | null, fim: string | null }} maiorSequencia
 * @property {{ dias: number, inicio: string | null, fim: string | null }} maiorPausa
 * @property {Record<string, number>} porDia
 * @property {number[]} porHora
 * @property {number[]} porDiaSemana
 * @property {number[][]} matriz           [diaSemana][hora]
 * @property {{ mes: string, commits: number }[]} porMes
 * @property {{ semana: string, commits: number }[]} porSemana
 * @property {{ nome: string, cor: string, linhas: number, percentual: number }[]} linguagens
 * @property {{ caminho: string, commits: number, linhas: number }[]} topArquivos
 * @property {{ hash: string, assunto: string, adicionadas: number, removidas: number, data: string, repo: string } | null} maiorCommit
 * @property {{ data: string, commits: number } | null} diaMaisIntenso
 * @property {number | null} horaPico
 * @property {number | null} diaSemanaPico
 * @property {{ palavra: string, vezes: number }[]} palavras
 * @property {{ tipo: string, commits: number }[]} tipos
 * @property {number} percentualConvencional
 * @property {{ nome: string, commits: number }[]} autores
 * @property {string} persona
 * @property {string[]} conquistas
 * @property {{ sextaTarde: number, madrugada: number, fimDeSemana: number, tamanhoMedioMensagem: number, mensagensCurtas: number }} curiosidades
 * @property {boolean} anonimo
 */

/** @param {string} iso @param {number} dias */
export function somarDias(iso, dias) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** @param {string} a @param {string} b */
export function diasEntre(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** Segunda-feira (ISO) da semana de uma data. @param {string} iso */
function inicioDaSemana(iso) {
  const dia = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return somarDias(iso, -((dia + 6) % 7));
}

/**
 * Maior sequência de dias consecutivos dentro de um conjunto de datas.
 * @param {string[]} datasOrdenadas
 */
export function maiorSequencia(datasOrdenadas) {
  let melhor = { dias: 0, inicio: /** @type {string|null} */ (null), fim: /** @type {string|null} */ (null) };
  let inicio = datasOrdenadas[0] ?? null;
  let anterior = inicio;
  let atual = inicio ? 1 : 0;
  for (let i = 1; i <= datasOrdenadas.length; i++) {
    const d = datasOrdenadas[i];
    if (d && anterior && diasEntre(anterior, d) === 1) {
      atual++;
    } else {
      if (atual > melhor.dias) melhor = { dias: atual, inicio, fim: anterior };
      inicio = d ?? null;
      atual = 1;
    }
    anterior = d ?? null;
  }
  return melhor;
}

const TIPOS_CONVENCIONAIS = ['feat', 'fix', 'chore', 'docs', 'refactor', 'test', 'style', 'perf', 'build', 'ci', 'revert'];
const REGEX_CONVENCIONAL = new RegExp(`^(${TIPOS_CONVENCIONAIS.join('|')})(\\([^)]*\\))?!?:\\s`, 'i');

const PALAVRAS_VAZIAS = new Set(
  `a o as os um uma uns umas de da do das dos em no na nos nas por para pra pro com sem sob que se e ou mas mais menos ao aos à às
  é ser foi era isso esse essa este esta aquele aquela como quando onde já não sim também até entre sobre pelo pela pelos pelas
  the a an of to in on for with without from by at and or but not is are was be been this that these those it its as into
  merge merged branch pull request remote tracking origin main master head develop dev wip tmp temp
  add adds added adding adiciona adicionado adicionada adicionar update updates updated atualiza atualizado atualizada atualizar
  fix fixes fixed fixing corrige corrigido corrigida corrigir ajusta ajustado ajuste ajustes ajustar remove removes removed removido
  remover change changes changed altera alterado alteração alterações create creates created cria criado criada criar
  refactor refatora refatoração improve improves improved melhora melhoria melhorias initial inicial commit commits version versão
  feat chore docs test tests style perf build revert new novo nova use usa usar make makes file files arquivo arquivos
  some minor small more less first primeira primeiro other outro outra all todos todas`
    .split(/\s+/)
    .filter(Boolean),
);

/** @param {string} s */
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/**
 * Palavras mais frequentes nos assuntos dos commits.
 * @param {string[]} assuntos
 * @param {number} limite
 */
export function palavrasFrequentes(assuntos, limite = 10) {
  /** @type {Map<string, { vezes: number, formas: Map<string, number> }>} */
  const contagem = new Map();
  for (const assunto of assuntos) {
    const texto = assunto.replace(REGEX_CONVENCIONAL, ' ').replace(/https?:\/\/\S+/g, ' ');
    const vistas = new Set();
    for (const bruta of texto.match(/[\p{L}][\p{L}\p{N}_-]*/gu) ?? []) {
      const forma = bruta.replace(/[-_]+$/, '');
      const chave = semAcento(forma.toLowerCase());
      if (chave.length < 4 || PALAVRAS_VAZIAS.has(chave) || PALAVRAS_VAZIAS.has(forma.toLowerCase())) continue;
      if (/^[0-9a-f]{7,}$/.test(chave)) continue;
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      const item = contagem.get(chave) ?? { vezes: 0, formas: new Map() };
      item.vezes++;
      item.formas.set(forma.toLowerCase(), (item.formas.get(forma.toLowerCase()) ?? 0) + 1);
      contagem.set(chave, item);
    }
  }
  return [...contagem.values()]
    .filter((i) => i.vezes >= 2)
    .map((i) => ({
      palavra: [...i.formas.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? '',
      vezes: i.vezes,
    }))
    .sort((a, b) => b.vezes - a.vezes || a.palavra.localeCompare(b.palavra))
    .slice(0, limite);
}

/** @param {number[]} lista */
function indiceDoMaior(lista) {
  let melhor = -1;
  let valor = 0;
  lista.forEach((v, i) => {
    if (v > valor) {
      valor = v;
      melhor = i;
    }
  });
  return melhor < 0 ? null : melhor;
}

/**
 * Escolhe a persona a partir de quando os commits acontecem.
 * @param {number[]} porHora
 * @param {number[]} porDiaSemana
 */
export function escolherPersona(porHora, porDiaSemana) {
  const total = porHora.reduce((s, v) => s + v, 0);
  if (!total) return 'fantasma';
  /** @param {number} de @param {number} ate */
  const faixa = (de, ate) => porHora.slice(de, ate + 1).reduce((s, v) => s + v, 0) / total;
  const fimDeSemana = ((porDiaSemana[0] ?? 0) + (porDiaSemana[6] ?? 0)) / total;
  if (faixa(0, 4) >= 0.25) return 'coruja';
  if (fimDeSemana >= 0.4) return 'fim-de-semana';
  if (faixa(5, 8) >= 0.25) return 'madrugador';
  if (faixa(18, 23) >= 0.4) return 'turno-da-noite';
  if (faixa(9, 17) >= 0.7) return 'relogio-suico';
  return 'onipresente';
}

/**
 * @param {Commit[]} commits
 * @param {{ desde: string, ate: string, ignorar?: string[] }} opcoes
 * @returns {Retrospectiva}
 */
export function analisar(commits, { desde, ate, ignorar = [] }) {
  const ignorado = criarFiltroIgnorados(ignorar);
  const porHora = Array.from({ length: 24 }, () => 0);
  const porDiaSemana = Array.from({ length: 7 }, () => 0);
  const matriz = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  /** @type {Record<string, number>} */
  const porDia = {};
  /** @type {Map<string, { nome: string, cor: string, linhas: number }>} */
  const linguagens = new Map();
  /** @type {Map<string, { commits: number, linhas: number }>} */
  const arquivos = new Map();
  /** @type {Map<string, { commits: number, linhas: number, porLinguagem: Map<string, { cor: string, linhas: number }> }>} */
  const repos = new Map();
  /** @type {Map<string, number>} */
  const autores = new Map();
  /** @type {Map<string, number>} */
  const tipos = new Map();
  /** @type {Retrospectiva['maiorCommit']} */
  let maiorCommit = null;
  let maiorTamanho = 0;
  let adicionadas = 0;
  let removidas = 0;
  let merges = 0;
  let convencionais = 0;
  let sextaTarde = 0;
  let madrugada = 0;
  let fimDeSemana = 0;
  let somaMensagens = 0;
  let mensagensCurtas = 0;

  for (const c of commits) {
    porHora[c.hora] = (porHora[c.hora] ?? 0) + 1;
    porDiaSemana[c.diaSemana] = (porDiaSemana[c.diaSemana] ?? 0) + 1;
    const linhaMatriz = matriz[c.diaSemana];
    if (linhaMatriz) linhaMatriz[c.hora] = (linhaMatriz[c.hora] ?? 0) + 1;
    porDia[c.data] = (porDia[c.data] ?? 0) + 1;
    autores.set(c.autor, (autores.get(c.autor) ?? 0) + 1);
    if (c.merge) merges++;
    if (c.diaSemana === 5 && c.hora >= 16) sextaTarde++;
    if (c.hora < 5) madrugada++;
    if (c.diaSemana === 0 || c.diaSemana === 6) fimDeSemana++;
    somaMensagens += c.assunto.length;
    if (!c.merge && c.assunto.trim().split(/\s+/).length <= 1) mensagensCurtas++;

    const tipo = REGEX_CONVENCIONAL.exec(c.assunto)?.[1]?.toLowerCase();
    if (tipo) {
      convencionais++;
      tipos.set(tipo, (tipos.get(tipo) ?? 0) + 1);
    }

    const repo = repos.get(c.repo) ?? { commits: 0, linhas: 0, porLinguagem: new Map() };
    repo.commits++;
    let tamanho = 0;
    let adCommit = 0;
    let rmCommit = 0;
    for (const a of c.alteracoes) {
      if (a.binario || ignorado(a.caminho)) continue;
      const linhas = a.adicionadas + a.removidas;
      adicionadas += a.adicionadas;
      removidas += a.removidas;
      adCommit += a.adicionadas;
      rmCommit += a.removidas;
      tamanho += linhas;
      const chave = `${c.repo}\u0000${a.caminho}`;
      const arq = arquivos.get(chave) ?? { commits: 0, linhas: 0 };
      arq.commits++;
      arq.linhas += linhas;
      arquivos.set(chave, arq);
      const lang = linguagemDe(a.caminho);
      if (lang && linhas > 0) {
        const l = linguagens.get(lang.nome) ?? { ...lang, linhas: 0 };
        l.linhas += linhas;
        linguagens.set(lang.nome, l);
        const rl = repo.porLinguagem.get(lang.nome) ?? { cor: lang.cor, linhas: 0 };
        rl.linhas += linhas;
        repo.porLinguagem.set(lang.nome, rl);
      }
    }
    repo.linhas += tamanho;
    repos.set(c.repo, repo);
    if (!c.merge && tamanho > maiorTamanho) {
      maiorTamanho = tamanho;
      maiorCommit = { hash: c.hash, assunto: c.assunto, adicionadas: adCommit, removidas: rmCommit, data: c.data, repo: c.repo };
    }
  }

  const datas = Object.keys(porDia).sort();
  const sequencia = maiorSequencia(datas);

  // maior pausa entre dois dias ativos
  let maiorPausa = { dias: 0, inicio: /** @type {string|null} */ (null), fim: /** @type {string|null} */ (null) };
  for (let i = 1; i < datas.length; i++) {
    const a = /** @type {string} */ (datas[i - 1]);
    const b = /** @type {string} */ (datas[i]);
    const pausa = diasEntre(a, b) - 1;
    if (pausa > maiorPausa.dias) maiorPausa = { dias: pausa, inicio: somarDias(a, 1), fim: somarDias(b, -1) };
  }

  /** @type {{ mes: string, commits: number }[]} */
  const porMes = [];
  for (let m = desde.slice(0, 7); m <= ate.slice(0, 7); ) {
    porMes.push({ mes: m, commits: 0 });
    const [ano = 0, mes = 0] = m.split('-').map(Number);
    m = mes === 12 ? `${ano + 1}-01` : `${ano}-${String(mes + 1).padStart(2, '0')}`;
  }
  /** @type {Map<string, number>} */
  const semanas = new Map();
  for (let s = inicioDaSemana(desde); s <= ate; s = somarDias(s, 7)) semanas.set(s, 0);
  for (const [data, n] of Object.entries(porDia)) {
    const mes = porMes.find((x) => x.mes === data.slice(0, 7));
    if (mes) mes.commits += n;
    const s = inicioDaSemana(data);
    semanas.set(s, (semanas.get(s) ?? 0) + n);
  }

  const totalLinguagens = [...linguagens.values()].reduce((s, l) => s + l.linhas, 0);
  const listaLinguagens = [...linguagens.values()]
    .sort((a, b) => b.linhas - a.linhas || a.nome.localeCompare(b.nome))
    .map((l) => ({ ...l, percentual: totalLinguagens ? (l.linhas / totalLinguagens) * 100 : 0 }));

  const variosRepos = repos.size > 1;
  const topArquivos = [...arquivos.entries()]
    .sort((a, b) => b[1].commits - a[1].commits || b[1].linhas - a[1].linhas || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([chave, v]) => {
      const [repo = '', caminho = ''] = chave.split('\u0000');
      return { caminho: variosRepos && repo ? `${repo}/${caminho}` : caminho, ...v };
    });

  const diaPico = datas.reduce((melhor, d) => ((porDia[d] ?? 0) > (porDia[melhor] ?? 0) ? d : melhor), datas[0] ?? '');
  const total = commits.length;
  const diasNoPeriodo = diasEntre(desde, ate) + 1;
  const linguagensRelevantes = listaLinguagens.filter((l) => l.percentual >= 3).length;

  /** @type {string[]} */
  const conquistas = [];
  if (sequencia.dias >= 7) conquistas.push('maratonista');
  if (total && sextaTarde >= Math.max(3, total * 0.05)) conquistas.push('deploy-de-sexta');
  if (removidas > adicionadas && removidas > 0) conquistas.push('faxineiro');
  if (total >= 10 && convencionais / total >= 0.6) conquistas.push('convencional');
  if (total >= 10 && (tipos.get('fix') ?? 0) / total >= 0.25) conquistas.push('cacador-de-bugs');
  if (linguagensRelevantes >= 5) conquistas.push('poliglota');
  if (total >= 10 && mensagensCurtas / total >= 0.2) conquistas.push('telegrafico');
  if (total && madrugada / total >= 0.1) conquistas.push('vampiro');
  if (diasNoPeriodo && datas.length / diasNoPeriodo >= 0.5) conquistas.push('onipresenca');
  if (variosRepos && repos.size >= 5) conquistas.push('malabarista');

  const anoUnico = desde.slice(0, 4) === ate.slice(0, 4) && desde.endsWith('-01-01') && ate.endsWith('-12-31');

  return {
    periodo: { desde, ate, ano: anoUnico ? Number(desde.slice(0, 4)) : null },
    repos: [...repos.entries()]
      .sort((a, b) => b[1].commits - a[1].commits || a[0].localeCompare(b[0]))
      .map(([nome, r]) => {
        const principal = [...r.porLinguagem.entries()].sort((a, b) => b[1].linhas - a[1].linhas)[0];
        return { nome, commits: r.commits, linhas: r.linhas, linguagem: principal?.[0] ?? null, cor: principal?.[1].cor ?? null };
      }),
    totais: {
      commits: total,
      merges,
      adicionadas,
      removidas,
      arquivos: arquivos.size,
      diasAtivos: datas.length,
      diasNoPeriodo,
      mediaPorDiaAtivo: datas.length ? total / datas.length : 0,
    },
    maiorSequencia: sequencia,
    maiorPausa,
    porDia,
    porHora,
    porDiaSemana,
    matriz,
    porMes,
    porSemana: [...semanas.entries()].map(([semana, n]) => ({ semana, commits: n })),
    linguagens: listaLinguagens,
    topArquivos,
    maiorCommit,
    diaMaisIntenso: diaPico ? { data: diaPico, commits: porDia[diaPico] ?? 0 } : null,
    horaPico: indiceDoMaior(porHora),
    diaSemanaPico: indiceDoMaior(porDiaSemana),
    palavras: palavrasFrequentes(commits.filter((c) => !c.merge).map((c) => c.assunto)),
    tipos: [...tipos.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tipo, n]) => ({ tipo, commits: n })),
    percentualConvencional: total ? (convencionais / total) * 100 : 0,
    autores: [...autores.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([nome, n]) => ({ nome, commits: n })),
    persona: escolherPersona(porHora, porDiaSemana),
    conquistas,
    curiosidades: {
      sextaTarde,
      madrugada,
      fimDeSemana,
      tamanhoMedioMensagem: total ? Math.round(somaMensagens / total) : 0,
      mensagensCurtas,
    },
    anonimo: false,
  };
}
