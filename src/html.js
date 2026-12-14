// @ts-check
/**
 * O pôster: um único arquivo HTML, CSS embutido, gráficos em SVG e nenhum JavaScript.
 */
import { barrasSemana, calendario, capa, esc, formaDeOnda, matriz, relogio } from './graficos.js';
import { formatadores, textos } from './i18n.js';

/** @typedef {import('./analise.js').Retrospectiva} Retrospectiva */
/** @typedef {import('./i18n.js').Idioma} Idioma */

const FONTES =
  'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;900&family=Instrument+Serif:ital@0;1&family=Martian+Mono:wght@400;600&display=swap';

const CSS = `
:root{
  --papel:#f1e9d6;--papel-2:#e7dcc2;--tinta:#1d1b18;--tinta-2:#5b554b;
  --rosa:#ff3f8e;--azul:#2a4bd7;--amarelo:#ffd23f;--verde:#00a07a;--laranja:#ff6b2b;
  --display:"Big Shoulders Display","Big Shoulders","Oswald","Arial Narrow",Impact,sans-serif;
  --serif:"Instrument Serif","Iowan Old Style","Palatino Linotype",Georgia,serif;
  --mono:"Martian Mono",ui-monospace,"Cascadia Mono","SFMono-Regular",Menlo,Consolas,monospace;
}
*{box-sizing:border-box}
html{background:var(--papel);color:var(--tinta)}
body{margin:0;font:13px/1.6 var(--mono);background:
  radial-gradient(circle at 10% 6%,rgba(255,63,142,.06),transparent 34%),
  radial-gradient(circle at 94% 28%,rgba(42,75,215,.05),transparent 32%),var(--papel);
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:50;opacity:.3;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .11 0 0 0 0 .1 0 0 0 0 .09 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.folha{max-width:1180px;margin:0 auto;padding:28px clamp(16px,4vw,44px) 60px}
.cabeca{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;text-transform:uppercase;letter-spacing:.14em;font-size:11px;
  border-bottom:4px solid var(--tinta);padding-bottom:10px;box-shadow:0 5px 0 -3px var(--papel),0 6px 0 -3px var(--tinta)}
.cabeca b{font-weight:600}
.selo-anon{background:var(--tinta);color:var(--papel);padding:2px 8px}
h1,h2,h3{margin:0;font-weight:900}
.riso{position:relative;display:inline-block;color:var(--azul);font-family:var(--display);line-height:.82;letter-spacing:-.01em}
.riso::after{content:attr(data-t);position:absolute;left:.045em;top:.03em;color:var(--rosa);mix-blend-mode:multiply;pointer-events:none}
.heroi{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:end;padding:44px 0 34px}
.heroi .riso{font-size:clamp(110px,19vw,262px)}
.heroi .sub{font:italic 400 clamp(30px,4vw,48px)/1 var(--serif);margin-top:12px}
.heroi .sub em{font-style:normal;font-family:var(--mono);font-size:.32em;letter-spacing:.12em;text-transform:uppercase;vertical-align:middle;margin-left:10px;color:var(--tinta-2)}
.persona{position:relative;justify-self:center;width:min(300px,78vw);aspect-ratio:1;border-radius:50%;background:var(--amarelo);
  display:grid;place-content:center;text-align:center;padding:34px;transform:rotate(-7deg);border:3px solid var(--tinta);
  box-shadow:9px 9px 0 var(--rosa);animation:carimbo .7s cubic-bezier(.2,1.6,.4,1) both .35s}
.persona .emoji{font-size:50px;line-height:1}
.persona .rotulo{font-size:10px;letter-spacing:.2em;text-transform:uppercase;margin-top:6px}
.persona h2{font:900 clamp(30px,3.4vw,40px)/.9 var(--display);text-transform:uppercase;margin:6px 0 8px}
.persona p{margin:0;font:italic 17px/1.15 var(--serif)}
.estatisticas{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border:3px solid var(--tinta);background:var(--papel)}
.estatisticas div{padding:14px 14px 12px;border-right:2px solid var(--tinta)}
.estatisticas div:last-child{border-right:0}
.estatisticas b{display:block;font:900 clamp(30px,3.4vw,46px)/1 var(--display)}
.estatisticas span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--tinta-2)}
.estatisticas .mais b{color:var(--verde)}.estatisticas .menos b{color:var(--rosa)}
.estatisticas .cheio{background:var(--azul);color:var(--papel)}.estatisticas .cheio span{color:var(--papel)}
section{padding:54px 0 8px;border-bottom:2px dashed rgba(29,27,24,.35)}
section:last-of-type{border-bottom:0}
.titulo{display:flex;align-items:baseline;gap:18px;flex-wrap:wrap;margin-bottom:22px}
.titulo .num{font-size:11px;letter-spacing:.2em;background:var(--tinta);color:var(--papel);padding:3px 8px;transform:translateY(-6px)}
.titulo h2{font:900 clamp(40px,6vw,76px)/.9 var(--display);text-transform:uppercase;letter-spacing:-.005em}
.titulo p{margin:0;font:italic 22px/1.1 var(--serif);color:var(--tinta-2)}
svg{display:block;width:100%;height:auto;overflow:visible}
svg text{font-family:var(--mono);font-size:11px;fill:var(--tinta-2)}
.onda .eixo{stroke:var(--tinta);stroke-width:1;stroke-dasharray:2 4}
.tinta-azul rect{fill:var(--azul)}.tinta-rosa rect{fill:var(--rosa);mix-blend-mode:multiply;opacity:.9}
.onda .rotulos text{text-anchor:middle;text-transform:uppercase;letter-spacing:.08em}
.calendario circle{fill:var(--tinta)}.calendario circle.vazio{fill:rgba(29,27,24,.28)}
.calendario circle.seq{fill:var(--rosa)}.calendario circle.pico{fill:var(--azul)}
.calendario .rotulos text{text-transform:uppercase;letter-spacing:.08em;font-size:10px}
.legenda{display:flex;gap:10px 22px;flex-wrap:wrap;margin-top:16px;font-size:11px;text-transform:uppercase;letter-spacing:.1em}
.legenda span::before{content:"";display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:7px;vertical-align:-1px;background:var(--c,var(--tinta))}
.relogio-grade{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(20px,4vw,60px);align-items:center}
.relogio .aro{fill:none;stroke:var(--tinta);stroke-width:1;stroke-dasharray:1 5}
.relogio .miolo{fill:var(--papel-2);stroke:var(--tinta);stroke-width:2}
.relogio .fatias path{fill:var(--azul)}.relogio .fatias path.pico{fill:var(--rosa)}
.relogio .zero{stroke:var(--tinta-2);stroke-width:2}
.relogio .rotulos text{text-anchor:middle;font-size:12px}
.relogio .pico-valor{font:900 46px var(--display);fill:var(--tinta);text-anchor:middle}
.relogio .pico-rotulo{font-size:9px;text-anchor:middle;text-transform:uppercase;letter-spacing:.16em}
.semana rect{fill:var(--tinta)}.semana rect.pico{fill:var(--rosa)}
.semana .dia{text-transform:uppercase;letter-spacing:.06em}.semana .valor{fill:var(--tinta)}
.matriz circle{fill:var(--azul)}.matriz circle.vazio{fill:rgba(29,27,24,.25)}
.matriz .meio{text-anchor:middle}
.subtitulo{font-size:10px;letter-spacing:.18em;text-transform:uppercase;margin:0 0 10px;color:var(--tinta-2)}
.lineup{position:relative;margin:0 calc(-1 * clamp(16px,4vw,44px));padding:64px clamp(16px,5vw,70px) 70px;background:var(--azul);color:var(--papel);
  text-align:center;overflow:hidden;border-block:4px solid var(--tinta)}
.lineup::before{content:"";position:absolute;inset:0;background:radial-gradient(rgba(241,233,214,.16) 1.4px,transparent 1.8px) 0 0/9px 9px;pointer-events:none}
.lineup>*{position:relative}
.lineup .topo{font-size:11px;letter-spacing:.3em;text-transform:uppercase}
.lineup h2{font:900 clamp(56px,9vw,120px)/.85 var(--display);text-transform:uppercase;margin:12px 0 4px;color:var(--papel)}
.lineup .sub{font:italic 22px var(--serif);margin-bottom:34px;opacity:.9}
.lineup .nivel{font-family:var(--display);font-weight:900;text-transform:uppercase;line-height:.95;margin:0 auto 14px;max-width:1000px}
.lineup .n1{font-size:clamp(64px,12vw,150px);color:var(--amarelo)}
.lineup .n2{font-size:clamp(40px,6.4vw,82px)}
.lineup .n3{font-size:clamp(28px,4vw,50px)}
.lineup .n4{font-size:clamp(20px,2.6vw,32px);opacity:.92}
.lineup .nivel span{white-space:nowrap}
.lineup sup{font:600 .2em var(--mono);letter-spacing:.06em;vertical-align:top;margin-left:.25em;opacity:.85}
.lineup i{font-style:normal;color:var(--rosa);margin:0 .28em;font-size:.6em;vertical-align:.18em}
.hits{list-style:none;margin:0;padding:0;border-top:3px solid var(--tinta)}
.hits li{display:grid;grid-template-columns:86px minmax(0,1fr) 120px;gap:18px;align-items:center;padding:12px 0;border-bottom:1px solid rgba(29,27,24,.3);position:relative}
.hits .pos{font:900 58px/.9 var(--display);color:transparent;-webkit-text-stroke:1.6px var(--tinta)}
.hits li:nth-child(-n+3) .pos{color:var(--rosa);-webkit-text-stroke:0}
.hits .arq{overflow:hidden}
.hits .arq b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hits .arq small{display:block;color:var(--tinta-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hits .barra{height:6px;background:var(--azul);margin-top:8px;max-width:100%}
.hits .conta{text-align:right}
.hits .conta b{display:block;font:900 34px/1 var(--display)}
.hits .conta span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--tinta-2)}
.cartoes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}
.cartao{border:3px solid var(--tinta);background:var(--papel);padding:16px 16px 14px;box-shadow:7px 7px 0 var(--c,var(--rosa));min-width:0}
.cartao.largo{grid-column:span 2}
.cartao h3{font:600 10px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--tinta-2)}
.cartao b{display:block;font:900 clamp(38px,4.4vw,58px)/.95 var(--display);margin:10px 0 8px;overflow-wrap:anywhere}
.cartao p{margin:0;font:italic 18px/1.2 var(--serif);overflow-wrap:anywhere}
.tipos{display:flex;height:14px;margin-top:12px;border:2px solid var(--tinta)}
.tipos span{height:100%}
.tipos-legenda{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:10px;text-transform:uppercase}
.tipos-legenda span::before{content:"";display:inline-block;width:9px;height:9px;margin-right:5px;background:var(--c)}
.adesivos{display:flex;flex-wrap:wrap;gap:26px 30px;justify-content:center;padding:10px 0 20px}
.adesivo{width:208px;min-height:208px;border-radius:50%;border:3px solid var(--tinta);background:var(--c);display:grid;place-content:center;text-align:center;
  padding:26px;transform:rotate(var(--r));box-shadow:5px 5px 0 var(--tinta)}
.adesivo .emoji{font-size:38px;line-height:1}
.adesivo h3{font:900 25px/.92 var(--display);text-transform:uppercase;margin:8px 0 6px}
.adesivo p{margin:0;font:italic 15px/1.15 var(--serif)}
.feat{display:flex;flex-wrap:wrap;gap:6px 26px;font:900 clamp(26px,3.6vw,44px)/1.05 var(--display);text-transform:uppercase}
.feat span small{font:600 12px var(--mono);margin-left:8px;color:var(--tinta-2);vertical-align:.5em}
.feat span:nth-child(3n+1){color:var(--azul)}.feat span:nth-child(3n+2){color:var(--tinta)}.feat span:nth-child(3n){color:var(--rosa)}
.discos{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:26px}
.disco{min-width:0}
.disco .capa{overflow:hidden;border:3px solid var(--tinta);box-shadow:6px 6px 0 var(--tinta);margin-bottom:12px}
.disco b{display:block;font:900 24px/1 var(--display);text-transform:uppercase;overflow-wrap:anywhere}
.disco span{font-size:11px;color:var(--tinta-2)}
.disco span i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:var(--c)}
.vazio-msg{font:italic 28px var(--serif);padding:40px 0}
footer{margin-top:44px;padding-top:14px;border-top:4px solid var(--tinta);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:11px;color:var(--tinta-2)}
footer a{color:inherit}
@keyframes carimbo{from{transform:rotate(-30deg) scale(1.6);opacity:0}to{transform:rotate(-7deg) scale(1);opacity:1}}
@keyframes subir{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
.heroi .riso,.heroi .sub,.estatisticas{animation:subir .8s cubic-bezier(.2,.8,.2,1) both}
.heroi .sub{animation-delay:.12s}.estatisticas{animation-delay:.22s}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
@media (max-width:900px){
  .heroi,.relogio-grade{grid-template-columns:1fr}
  .estatisticas{grid-template-columns:repeat(3,minmax(0,1fr))}
  .estatisticas div:nth-child(3){border-right:0}
  .estatisticas div:nth-child(-n+3){border-bottom:2px solid var(--tinta)}
  .cartoes{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:560px){
  .cartoes{grid-template-columns:1fr}.cartao.largo{grid-column:auto}
  .hits li{grid-template-columns:54px minmax(0,1fr) 70px;gap:10px}.hits .pos{font-size:40px}
}
@media print{body::before{display:none}section{break-inside:avoid}.lineup{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;

const CORES_TIPOS = {
  feat: '#2a4bd7', fix: '#ff3f8e', chore: '#5b554b', docs: '#ffd23f', refactor: '#00a07a',
  test: '#ff6b2b', style: '#a77bf3', perf: '#e6007e', build: '#8a6d3b', ci: '#1d1b18', revert: '#c0392b',
};
const CORES_ADESIVOS = ['#ffd23f', '#ff3f8e', '#7fb8ff', '#00a07a', '#ff6b2b', '#f1e9d6'];

/** @param {string} texto @param {number} max */
const cortar = (texto, max) => (texto.length > max ? `${texto.slice(0, max - 1)}…` : texto);

/**
 * @param {Retrospectiva} r
 * @param {{ idioma?: Idioma, titulo?: string, geradoEm?: Date, comFontes?: boolean }} [opcoes]
 */
export function gerarHtml(r, { idioma = 'pt', titulo, geradoEm = new Date(), comFontes = true } = {}) {
  const t = textos(idioma);
  const f = formatadores(idioma);
  const periodo = t.periodo(r, f);
  const nome = titulo ?? (r.repos.length === 1 ? (r.repos[0]?.nome ?? '') : `${r.repos.length} ${t.repositorios}`);
  const total = r.totais.commits;
  const persona = t.personas[r.persona] ?? { emoji: '🌀', titulo: r.persona, texto: '' };
  let secao = 0;
  const numero = () => `Nº ${String(++secao).padStart(2, '0')}`;
  /** @param {string} h @param {string} p */
  const titulo2 = (h, p) => `<div class="titulo"><span class="num">${numero()}</span><h2>${esc(h)}</h2><p>${esc(p)}</p></div>`;

  const cabeca = `<header class="cabeca"><b>${esc(t.marca)}</b><span>${esc(t.edicao)} ${esc(periodo)}</span>
<span>${r.anonimo ? `<span class="selo-anon">${esc(t.modoAnonimo)}</span> ` : ''}${esc(nome)}</span></header>`;

  const ultima = r.repos.length > 1
    ? { valor: f.numero(r.repos.length), rotulo: t.repositorios }
    : { valor: f.decimal(r.totais.mediaPorDiaAtivo), rotulo: t.media };
  const heroi = `<div class="heroi"><div>
<h1 class="riso" data-t="${esc(f.numero(total))}">${esc(f.numero(total))}</h1>
<div class="sub">${esc(t.commitsEm(r))}</div></div>
<div class="persona" role="note"><div class="emoji">${persona.emoji}</div><div class="rotulo">${esc(t.persona)}</div>
<h2>${esc(persona.titulo)}</h2><p>${esc(persona.texto)}</p></div></div>
<div class="estatisticas">
<div><b>${esc(f.numero(r.totais.diasAtivos))}</b><span>${esc(t.diasAtivos)}</span></div>
<div class="cheio"><b>${esc(f.numero(r.maiorSequencia.dias))}</b><span>${esc(t.maiorSequencia)} (${esc(t.dias)})</span></div>
<div class="mais"><b>+${esc(f.numero(r.totais.adicionadas))}</b><span>${esc(t.linhasEscritas)}</span></div>
<div class="menos"><b>−${esc(f.numero(r.totais.removidas))}</b><span>${esc(t.linhasApagadas)}</span></div>
<div><b>${esc(f.numero(r.totais.arquivos))}</b><span>${esc(t.arquivos)}</span></div>
<div><b>${esc(ultima.valor)}</b><span>${esc(ultima.rotulo)}</span></div></div>`;

  if (!total) {
    return documento(t.tituloDocumento, periodo, nome, comFontes, `${cabeca}${heroi}<p class="vazio-msg">${esc(t.vazio)}</p>${rodape(r, t, f, geradoEm)}`, idioma);
  }

  const partes = [];

  partes.push(`<section>${titulo2(t.trilha, t.trilhaSub)}${formaDeOnda(r, f, t.commits)}</section>`);

  const seq = r.maiorSequencia;
  partes.push(`<section>${titulo2(t.calendario, t.calendarioSub)}${calendario(r, f, t.commits)}
<div class="legenda">${seq.dias >= 2 && seq.inicio && seq.fim ? `<span style="--c:var(--rosa)">${esc(t.sequencia(seq.dias, f.data(seq.inicio), f.data(seq.fim)))}</span>` : ''}
${r.diaMaisIntenso ? `<span style="--c:var(--azul)">${esc(t.diaIntenso)}: ${esc(f.data(r.diaMaisIntenso.data))} · ${r.diaMaisIntenso.commits} ${esc(t.commits)}</span>` : ''}
${r.maiorPausa.dias >= 2 ? `<span style="--c:rgba(29,27,24,.3)">${esc(t.pausa(r.maiorPausa.dias))}</span>` : ''}</div></section>`);

  partes.push(`<section>${titulo2(t.quando, t.quandoSub)}<div class="relogio-grade">
<div>${relogio(r, f, { horaPico: t.horaPico, commits: t.commits })}</div>
<div><p class="subtitulo">${esc(t.porDiaSemana)}</p>${barrasSemana(r, f, t.commits)}
<p class="subtitulo" style="margin-top:28px">${esc(t.matriz)}</p>${matriz(r, f, t.matriz)}</div></div></section>`);

  if (r.linguagens.length) {
    // a atração principal é sempre uma linguagem de programação, não JSON ou Markdown
    const coadjuvantes = new Set(['JSON', 'YAML', 'TOML', 'Markdown', 'MDX']);
    const principal = r.linguagens.find((l) => !coadjuvantes.has(l.nome));
    const nomes = (principal ? [principal, ...r.linguagens.filter((l) => l !== principal)] : r.linguagens).slice(0, 16);
    /** @param {number} p */
    const pct = (p) => (p > 0 && p < 0.1 ? `<${f.decimal(0.1)}` : f.decimal(p));
    /** @param {typeof nomes} lista */
    const linha = (lista) => lista.map((l) => `<span>${esc(l.nome)}<sup>${esc(pct(l.percentual))}%</sup></span>`).join('<i>✦</i>');
    const niveis = [nomes.slice(0, 1), nomes.slice(1, 3), nomes.slice(3, 7), nomes.slice(7)]
      .map((lista, i) => (lista.length ? `<div class="nivel n${i + 1}">${linha(lista)}</div>` : ''))
      .join('');
    partes.push(`<section class="lineup"><div class="topo">${numero()} · ${esc(t.marca)} ${esc(t.edicao)} ${esc(periodo)}</div>
<h2>${esc(t.lineup)} ${esc(periodo.length <= 4 ? periodo : '')}</h2><div class="sub">${esc(t.lineupSub)}</div>${niveis}</section>`);
  }

  if (r.topArquivos.length) {
    const max = Math.max(1, ...r.topArquivos.map((a) => a.commits));
    const itens = r.topArquivos
      .map((a, i) => {
        const barra = a.caminho.lastIndexOf('/');
        const pasta = barra >= 0 ? a.caminho.slice(0, barra + 1) : '';
        const arquivo = barra >= 0 ? a.caminho.slice(barra + 1) : a.caminho;
        return `<li><span class="pos">${String(i + 1).padStart(2, '0')}</span>
<div class="arq"><b title="${esc(a.caminho)}">${esc(arquivo)}</b><small>${esc(pasta || './')} · ${esc(f.numero(a.linhas))} ${esc(t.linhas)}</small>
<div class="barra" style="width:${Math.round((a.commits / max) * 100)}%"></div></div>
<div class="conta"><b>${esc(f.numero(a.commits))}</b><span>${esc(t.commits)}</span></div></li>`;
      })
      .join('');
    partes.push(`<section>${titulo2(t.hits, t.hitsSub)}<ol class="hits">${itens}</ol></section>`);
  }

  const cartoes = [];
  if (r.diaMaisIntenso) {
    const dia = new Date(`${r.diaMaisIntenso.data}T00:00:00Z`).getUTCDay();
    cartoes.push(`<div class="cartao" style="--c:var(--azul)"><h3>${esc(t.diaIntenso)}</h3><b>${esc(f.data(r.diaMaisIntenso.data))}</b>
<p>${esc(f.numero(r.diaMaisIntenso.commits))} ${esc(t.commits)} · ${esc(f.diaSemanaLongo(dia))}</p></div>`);
  }
  if (r.maiorCommit) {
    const mc = r.maiorCommit;
    const detalhe = mc.assunto ? `“${cortar(mc.assunto, 90)}”` : f.dataCompleta(mc.data);
    cartoes.push(`<div class="cartao largo" style="--c:var(--rosa)"><h3>${esc(t.maiorCommit)}</h3>
<b><span style="color:var(--verde)">+${esc(f.numero(mc.adicionadas))}</span> <span style="color:var(--rosa)">−${esc(f.numero(mc.removidas))}</span></b>
<p>${esc(detalhe)}${r.repos.length > 1 ? ` · ${esc(mc.repo)}` : ''}</p></div>`);
  }
  const palavra = r.palavras[0];
  if (palavra) {
    cartoes.push(`<div class="cartao" style="--c:var(--amarelo)"><h3>${esc(t.palavraDoAno)}</h3><b>${esc(cortar(palavra.palavra, 18))}</b><p>${esc(t.vezes(palavra.vezes))}</p></div>`);
  }
  if (r.tipos.length) {
    const soma = r.tipos.reduce((s, x) => s + x.commits, 0);
    const cor = (/** @type {string} */ tipo) => /** @type {Record<string,string>} */ (CORES_TIPOS)[tipo] ?? '#5b554b';
    const faixas = r.tipos.map((x) => `<span style="width:${((x.commits / soma) * 100).toFixed(2)}%;background:${cor(x.tipo)}" title="${esc(x.tipo)}: ${x.commits}"></span>`).join('');
    const legenda = r.tipos.slice(0, 6).map((x) => `<span style="--c:${cor(x.tipo)}">${esc(x.tipo)} ${x.commits}</span>`).join('');
    cartoes.push(`<div class="cartao largo" style="--c:var(--verde)"><h3>${esc(t.estilo)}</h3><b>${Math.round(r.percentualConvencional)}%</b>
<p>${esc(t.estiloDesc(Math.round(r.percentualConvencional)))}</p><div class="tipos">${faixas}</div><div class="tipos-legenda">${legenda}</div></div>`);
  }
  cartoes.push(`<div class="cartao" style="--c:var(--laranja)"><h3>${esc(t.sexta)}</h3><b>${esc(f.numero(r.curiosidades.sextaTarde))}</b><p>${esc(t.commits)}</p></div>`);
  cartoes.push(`<div class="cartao" style="--c:var(--azul)"><h3>${esc(t.madrugada)}</h3><b>${esc(f.numero(r.curiosidades.madrugada))}</b><p>${esc(t.commits)}</p></div>`);
  cartoes.push(`<div class="cartao" style="--c:var(--rosa)"><h3>${esc(t.fimDeSemana)}</h3><b>${esc(f.numero(r.curiosidades.fimDeSemana))}</b><p>${esc(t.commits)}</p></div>`);
  partes.push(`<section>${titulo2(t.numeros, '')}<div class="cartoes">${cartoes.join('')}</div></section>`);

  if (r.conquistas.length) {
    const adesivos = r.conquistas
      .map((id, i) => {
        const c = t.listaConquistas[id];
        if (!c) return '';
        const giro = [-6, 4, -2, 7, -8, 3, -4, 6, -3, 5][i % 10];
        return `<div class="adesivo" style="--c:${CORES_ADESIVOS[i % CORES_ADESIVOS.length]};--r:${giro}deg"><div class="emoji">${c.emoji}</div>
<h3>${esc(c.titulo)}</h3><p>${esc(c.texto(r, f))}</p></div>`;
      })
      .join('');
    partes.push(`<section>${titulo2(t.conquistas, '')}<div class="adesivos">${adesivos}</div></section>`);
  }

  if (r.autores.length > 1) {
    const feat = r.autores
      .slice(0, 12)
      .map((a) => `<span>${esc(a.nome)}<small>${esc(f.numero(a.commits))}</small></span>`)
      .join('');
    partes.push(`<section>${titulo2(t.participacoes, t.participacoesSub)}<div class="feat">${feat}</div></section>`);
  }

  if (r.repos.length > 1) {
    const discos = r.repos
      .slice(0, 24)
      .map((x) => `<div class="disco">${capa(x.nome, x.cor)}<b>${esc(x.nome)}</b>
<span>${x.linguagem ? `<i style="--c:${esc(x.cor ?? '#1d1b18')}"></i>${esc(x.linguagem)} · ` : ''}${esc(f.numero(x.commits))} ${esc(t.commits)}</span></div>`)
      .join('');
    partes.push(`<section>${titulo2(t.discografia, t.discografiaSub)}<div class="discos">${discos}</div></section>`);
  }

  return documento(t.tituloDocumento, periodo, nome, comFontes, `${cabeca}${heroi}${partes.join('\n')}${rodape(r, t, f, geradoEm)}`, idioma);
}

/**
 * @param {Retrospectiva} r
 * @param {import('./i18n.js').Textos} t
 * @param {import('./i18n.js').Formatadores} f
 * @param {Date} geradoEm
 */
function rodape(r, t, f, geradoEm) {
  return `<footer><span>${esc(t.rodape(f.dataCompleta(geradoEm.toISOString().slice(0, 10))))}${r.anonimo ? ` ${esc(t.rodapeAnonimo)}` : ''}</span>
<a href="https://github.com/Davidpupp/git-retrospectiva">github.com/Davidpupp/git-retrospectiva</a></footer>`;
}

/**
 * @param {string} tituloDoc @param {string} periodo @param {string} nome @param {boolean} comFontes @param {string} corpo @param {Idioma} idioma
 */
function documento(tituloDoc, periodo, nome, comFontes, corpo, idioma) {
  const fontes = comFontes
    ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${FONTES}">`
    : '';
  return `<!doctype html>
<html lang="${idioma === 'en' ? 'en' : 'pt-BR'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="generator" content="git-retrospectiva">
<title>${esc(tituloDoc)} ${esc(periodo)} · ${esc(nome)}</title>
${fontes}
<style>${CSS}</style>
</head>
<body><main class="folha">
${corpo}
</main></body>
</html>
`;
}
