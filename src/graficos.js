// @ts-check
/**
 * Gráficos em SVG puro, gerados como texto. Sem JavaScript no navegador.
 */
import { diasEntre, somarDias } from './analise.js';

/** @typedef {import('./analise.js').Retrospectiva} Retrospectiva */
/** @typedef {import('./i18n.js').Formatadores} Formatadores */

/** Escapa texto para HTML/SVG. @param {unknown} valor */
export function esc(valor) {
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** @param {number} n */
const r1 = (n) => Math.round(n * 10) / 10;

/**
 * Forma de onda: commits por semana, espelhados em torno do eixo.
 * @param {Retrospectiva} r
 * @param {Formatadores} f
 * @param {string} rotulo
 */
export function formaDeOnda(r, f, rotulo) {
  const semanas = r.porSemana;
  const largura = 1100;
  const altura = 190;
  const meio = 82;
  const max = Math.max(1, ...semanas.map((s) => s.commits));
  const passo = largura / Math.max(1, semanas.length);
  const barra = Math.max(2, passo * 0.58);
  let azul = '';
  let rosa = '';
  let meses = '';
  let mesAnterior = '';
  semanas.forEach((s, i) => {
    const x = i * passo + (passo - barra) / 2;
    const h = s.commits ? Math.max(3, (s.commits / max) * (meio - 6)) : 1.2;
    const titulo = `<title>${esc(f.data(s.semana))}: ${s.commits} ${esc(rotulo)}</title>`;
    azul += `<rect x="${r1(x)}" y="${r1(meio - h)}" width="${r1(barra)}" height="${r1(h * 2)}" rx="${r1(barra / 2)}">${titulo}</rect>`;
    if (s.commits) rosa += `<rect x="${r1(x + 3)}" y="${r1(meio - h + 2)}" width="${r1(barra)}" height="${r1(h * 2)}" rx="${r1(barra / 2)}"/>`;
    // rótulo do mês: a semana que contém o dia 1
    const mesDaSemana = somarDias(s.semana, 6).slice(0, 7);
    const dentro = mesDaSemana >= r.periodo.desde.slice(0, 7) && mesDaSemana <= r.periodo.ate.slice(0, 7);
    if (dentro && mesDaSemana !== mesAnterior && somarDias(s.semana, 6).slice(8) <= '07') {
      meses += `<text x="${r1(i * passo + passo / 2)}" y="${altura - 8}">${esc(f.mes(mesDaSemana))}</text>`;
    }
    mesAnterior = mesDaSemana;
  });
  return `<svg class="onda" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${esc(rotulo)}">
<line x1="0" x2="${largura}" y1="${meio}" y2="${meio}" class="eixo"/>
<g class="tinta-rosa">${rosa}</g><g class="tinta-azul">${azul}</g>
<g class="rotulos">${meses}</g></svg>`;
}

/** Limiares de intensidade pelos quartis dos dias com commit. @param {number[]} valores */
function limiares(valores) {
  const v = valores.filter((x) => x > 0).sort((a, b) => a - b);
  if (!v.length) return [1, 1, 1];
  /** @param {number} p */
  const q = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))] ?? 1;
  return [q(0.25), q(0.5), q(0.75)];
}

/**
 * Calendário em retícula: um ponto por dia, raio proporcional à intensidade.
 * @param {Retrospectiva} r
 * @param {Formatadores} f
 * @param {string} rotulo
 */
export function calendario(r, f, rotulo) {
  let { desde, ate } = r.periodo;
  if (diasEntre(desde, ate) > 370) desde = somarDias(ate, -364);
  const inicio = somarDias(desde, -new Date(`${desde}T00:00:00Z`).getUTCDay());
  const colunas = Math.floor(diasEntre(inicio, ate) / 7) + 1;
  const celula = 20;
  const esquerda = 40;
  const topo = 26;
  const largura = esquerda + colunas * celula;
  const altura = topo + 7 * celula + 4;
  const [l1 = 1, l2 = 1, l3 = 1] = limiares(Object.values(r.porDia));
  const raios = [1.3, 3.4, 4.9, 6.4, 8];
  const seq = r.maiorSequencia;
  let pontos = '';
  let meses = '';
  for (let d = desde; d <= ate; d = somarDias(d, 1)) {
    const i = diasEntre(inicio, d);
    const col = Math.floor(i / 7);
    const lin = i % 7;
    const n = r.porDia[d] ?? 0;
    const nivel = n === 0 ? 0 : n <= l1 ? 1 : n <= l2 ? 2 : n <= l3 ? 3 : 4;
    const naSequencia = seq.dias >= 2 && seq.inicio && seq.fim && d >= seq.inicio && d <= seq.fim;
    const classe = n === 0 ? 'vazio' : naSequencia ? 'seq' : d === r.diaMaisIntenso?.data ? 'pico' : '';
    const cx = esquerda + col * celula + celula / 2;
    const cy = topo + lin * celula + celula / 2;
    pontos += `<circle cx="${cx}" cy="${cy}" r="${raios[nivel]}"${classe ? ` class="${classe}"` : ''}><title>${esc(f.dataCompleta(d))}: ${n} ${esc(rotulo)}</title></circle>`;
    if (d.endsWith('-01') || d === desde) {
      if (!(d === desde && Number(d.slice(8)) > 20)) {
        meses += `<text x="${esquerda + col * celula}" y="14">${esc(f.mes(d.slice(0, 7)))}</text>`;
      }
    }
  }
  const dias = [1, 3, 5]
    .map((i) => `<text x="0" y="${topo + i * celula + celula / 2 + 4}">${esc(f.diaSemana(i))}</text>`)
    .join('');
  return `<svg class="calendario" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${esc(rotulo)}">
<g class="rotulos">${meses}${dias}</g><g class="pontos">${pontos}</g></svg>`;
}

/**
 * @param {number} cx @param {number} cy @param {number} raio @param {number} ang
 * @returns {[number, number]}
 */
const polar = (cx, cy, raio, ang) => [r1(cx + raio * Math.cos(ang)), r1(cy + raio * Math.sin(ang))];

/**
 * Relógio de 24 horas com barras radiais.
 * @param {Retrospectiva} r
 * @param {Formatadores} f
 * @param {{ horaPico: string, commits: string }} t
 */
export function relogio(r, f, t) {
  const tam = 420;
  const c = tam / 2;
  const r0 = 70;
  const R = 168;
  const max = Math.max(1, ...r.porHora);
  const meia = (Math.PI / 24) * 0.82;
  let fatias = '';
  r.porHora.forEach((n, h) => {
    const ang = (h / 24) * Math.PI * 2 - Math.PI / 2;
    if (!n) {
      const [x1, y1] = polar(c, c, r0 + 4, ang);
      const [x2, y2] = polar(c, c, r0 + 9, ang);
      fatias += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="zero"><title>${esc(f.hora(h))}: 0</title></line>`;
      return;
    }
    const r2 = r0 + 4 + (n / max) * (R - r0 - 4);
    const [ax, ay] = polar(c, c, r0 + 4, ang - meia);
    const [bx, by] = polar(c, c, r2, ang - meia);
    const [cx2, cy2] = polar(c, c, r2, ang + meia);
    const [dx, dy] = polar(c, c, r0 + 4, ang + meia);
    const classe = h === r.horaPico ? ' class="pico"' : '';
    fatias += `<path${classe} d="M${ax} ${ay}L${bx} ${by}A${r1(r2)} ${r1(r2)} 0 0 1 ${cx2} ${cy2}L${dx} ${dy}A${r0 + 4} ${r0 + 4} 0 0 0 ${ax} ${ay}Z"><title>${esc(f.hora(h))}: ${n} ${esc(t.commits)}</title></path>`;
  });
  const marcas = [0, 3, 6, 9, 12, 15, 18, 21]
    .map((h) => {
      const [x, y] = polar(c, c, R + 22, (h / 24) * Math.PI * 2 - Math.PI / 2);
      return `<text x="${x}" y="${y + 4}">${esc(f.hora(h))}</text>`;
    })
    .join('');
  const pico = r.horaPico === null ? '—' : f.hora(r.horaPico);
  return `<svg class="relogio" viewBox="0 0 ${tam} ${tam}" role="img" aria-label="${esc(t.horaPico)}: ${esc(pico)}">
<circle cx="${c}" cy="${c}" r="${R}" class="aro"/><circle cx="${c}" cy="${c}" r="${r0}" class="miolo"/>
<g class="fatias">${fatias}</g><g class="rotulos">${marcas}</g>
<text x="${c}" y="${c + 12}" class="pico-valor">${esc(pico)}</text>
<text x="${c}" y="${c + 34}" class="pico-rotulo">${esc(t.horaPico)}</text></svg>`;
}

/**
 * Barras por dia da semana.
 * @param {Retrospectiva} r
 * @param {Formatadores} f
 * @param {string} rotulo
 */
export function barrasSemana(r, f, rotulo) {
  const largura = 480;
  const linha = 32;
  const esquerda = 58;
  const max = Math.max(1, ...r.porDiaSemana);
  const util = largura - esquerda - 56;
  const barras = r.porDiaSemana
    .map((n, i) => {
      const y = i * linha;
      const w = Math.max(2, (n / max) * util);
      const classe = i === r.diaSemanaPico ? ' class="pico"' : '';
      return `<text x="0" y="${y + 21}" class="dia">${esc(f.diaSemana(i))}</text>
<rect x="${esquerda}" y="${y + 7}" width="${r1(w)}" height="18"${classe}><title>${esc(f.diaSemanaLongo(i))}: ${n} ${esc(rotulo)}</title></rect>
<text x="${r1(esquerda + w + 8)}" y="${y + 21}" class="valor">${esc(f.numero(n))}</text>`;
    })
    .join('');
  return `<svg class="semana" viewBox="0 0 ${largura} ${7 * linha}" role="img" aria-label="${esc(rotulo)}">${barras}</svg>`;
}

/**
 * Matriz dia × hora em retícula.
 * @param {Retrospectiva} r
 * @param {Formatadores} f
 * @param {string} rotulo
 */
export function matriz(r, f, rotulo) {
  const celula = 18;
  const esquerda = 44;
  const largura = esquerda + 24 * celula;
  const altura = 7 * celula + 22;
  const max = Math.max(1, ...r.matriz.flat());
  let pontos = '';
  r.matriz.forEach((linha, d) => {
    linha.forEach((n, h) => {
      const raio = n ? 1.6 + Math.sqrt(n / max) * 6.6 : 0.9;
      pontos += `<circle cx="${esquerda + h * celula + celula / 2}" cy="${d * celula + celula / 2}" r="${r1(raio)}"${n ? '' : ' class="vazio"'}><title>${esc(f.diaSemanaLongo(d))}, ${esc(f.hora(h))}: ${n}</title></circle>`;
    });
  });
  const dias = Array.from({ length: 7 }, (_, d) => `<text x="0" y="${d * celula + celula / 2 + 4}">${esc(f.diaSemana(d))}</text>`).join('');
  const horas = [0, 6, 12, 18, 23]
    .map((h) => `<text x="${esquerda + h * celula + celula / 2}" y="${altura - 4}" class="meio">${esc(f.hora(h))}</text>`)
    .join('');
  return `<svg class="matriz" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${esc(rotulo)}">
<g class="rotulos">${dias}${horas}</g><g class="pontos">${pontos}</g></svg>`;
}

/** Hash simples e estável (FNV-1a). @param {string} s */
export function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

const TINTAS = ['#ff3f8e', '#2a4bd7', '#ffd23f', '#00a07a', '#ff6b2b'];

/**
 * Capa de "álbum" gerada a partir do nome do repositório.
 * @param {string} nome
 * @param {string | null} cor
 */
export function capa(nome, cor) {
  const h = hash(nome);
  const fundo = TINTAS[h % TINTAS.length] ?? '#ff3f8e';
  const frente = TINTAS[(h >>> 3) % TINTAS.length] === fundo ? '#1d1b18' : (TINTAS[(h >>> 3) % TINTAS.length] ?? '#1d1b18');
  const destaque = cor ?? '#1d1b18';
  const estilo = (h >>> 7) % 3;
  let formas = '';
  if (estilo === 0) {
    for (let i = 5; i >= 1; i--) {
      formas += `<circle cx="${40 + ((h >>> 9) % 80)}" cy="${40 + ((h >>> 13) % 80)}" r="${i * 22}" fill="${i % 2 ? frente : fundo}"/>`;
    }
  } else if (estilo === 1) {
    for (let i = -4; i < 10; i++) formas += `<rect x="${i * 24}" y="-40" width="12" height="260" fill="${frente}" transform="rotate(${30 + ((h >>> 11) % 30)} 80 80)"/>`;
  } else {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const r = 2 + ((x * y + (h >>> 5)) % 7);
        formas += `<circle cx="${x * 20 + 10}" cy="${y * 20 + 10}" r="${r}" fill="${frente}"/>`;
      }
    }
  }
  return `<svg viewBox="0 0 160 160" class="capa" aria-hidden="true"><rect width="160" height="160" fill="${fundo}"/>${formas}
<circle cx="${120 - ((h >>> 17) % 40)}" cy="${118 - ((h >>> 21) % 30)}" r="18" fill="${esc(destaque)}" stroke="#1d1b18" stroke-width="3"/></svg>`;
}
