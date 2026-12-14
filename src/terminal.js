// @ts-check
/** Resumo colorido para o terminal. */
import { formatadores, textos } from './i18n.js';

/** @typedef {import('./analise.js').Retrospectiva} Retrospectiva */

const BLOCOS = ' ▁▂▃▄▅▆▇█';

/**
 * @param {Retrospectiva} r
 * @param {{ idioma?: import('./i18n.js').Idioma, cores?: boolean, arquivo?: string }} [opcoes]
 */
export function resumoTerminal(r, { idioma = 'pt', cores = true, arquivo } = {}) {
  const t = textos(idioma);
  const f = formatadores(idioma);
  /** @param {string} cod */
  const c = (cod) => (/** @type {string} */ s) => (cores ? `\x1b[${cod}m${s}\x1b[0m` : s);
  const rosa = c('38;5;205');
  const azul = c('38;5;69');
  const amarelo = c('38;5;221');
  const verde = c('38;5;42');
  const fraco = c('2');
  const negrito = c('1');

  const max = Math.max(1, ...r.porSemana.map((s) => s.commits));
  const onda = r.porSemana
    .map((s) => (s.commits ? BLOCOS[Math.max(1, Math.round((s.commits / max) * 8))] : '·'))
    .join('');
  const persona = t.personas[r.persona] ?? { emoji: '🌀', titulo: r.persona, texto: '' };
  const lingua = r.linguagens[0];
  const linhas = [
    '',
    `  ${rosa('▍')}${negrito(t.marca.toUpperCase())} ${fraco('·')} ${t.terminal.cabecalho(t.periodo(r, f))}`,
    '',
    `  ${azul(negrito(f.numero(r.totais.commits)))} ${t.terminal.commits}   ${negrito(f.numero(r.totais.diasAtivos))} ${t.terminal.diasAtivos}   ${negrito(f.numero(r.maiorSequencia.dias))} ${t.dias} ${fraco(`(${t.terminal.sequencia})`)}`,
    `  ${verde(`+${f.numero(r.totais.adicionadas)}`)} ${rosa(`−${f.numero(r.totais.removidas)}`)} ${t.terminal.linhas}`,
    '',
    `  ${fraco(t.terminal.semanas)}  ${azul(onda)}`,
    '',
  ];
  if (lingua) linhas.push(`  ${fraco(t.terminal.linguagem.padEnd(20))} ${negrito(lingua.nome)} ${fraco(`${f.decimal(lingua.percentual)}%`)}`);
  if (r.horaPico !== null) linhas.push(`  ${fraco(t.terminal.pico.padEnd(20))} ${negrito(f.hora(r.horaPico))}`);
  linhas.push(`  ${fraco(t.terminal.persona.padEnd(20))} ${persona.emoji} ${amarelo(negrito(persona.titulo))}`);
  if (r.conquistas.length) {
    linhas.push(`  ${fraco(t.terminal.conquistas.padEnd(20))} ${r.conquistas.map((id) => t.listaConquistas[id]?.emoji ?? '').join(' ')}`);
  }
  if (arquivo) linhas.push('', `  ${rosa('→')} ${t.terminal.salvo(arquivo)}`);
  linhas.push('');
  return linhas.join('\n');
}
