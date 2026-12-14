// @ts-check
/** API programática do git-retrospectiva. */
export { coletar, descobrirRepositorios, lerCommits, interpretarLog, identidadeGit } from './git.js';
export { analisar, maiorSequencia, palavrasFrequentes, escolherPersona } from './analise.js';
export { anonimizar } from './anonimizar.js';
export { gerarHtml } from './html.js';
export { resumoTerminal } from './terminal.js';
export { linguagemDe, criarFiltroIgnorados } from './linguagens.js';
