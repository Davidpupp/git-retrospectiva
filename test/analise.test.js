// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analisar, escolherPersona, maiorSequencia, palavrasFrequentes } from '../src/analise.js';
import { interpretarLog, lerFuso, momentoLocal } from '../src/git.js';
import { criarFiltroIgnorados, linguagemDe, padraoParaRegex } from '../src/linguagens.js';

/** @typedef {import('../src/git.js').Commit} Commit */

/** @param {Partial<Commit> & { data: string, hora?: number }} c @returns {Commit} */
function commit(c) {
  const dia = new Date(`${c.data}T00:00:00Z`).getUTCDay();
  return {
    hash: c.hash ?? Math.random().toString(16).slice(2).padEnd(12, '0'),
    autor: c.autor ?? 'Ana',
    email: c.email ?? 'ana@x.dev',
    timestamp: Date.parse(`${c.data}T00:00:00Z`) / 1000,
    fuso: 0,
    data: c.data,
    hora: c.hora ?? 10,
    diaSemana: c.diaSemana ?? dia,
    merge: c.merge ?? false,
    assunto: c.assunto ?? 'feat: algo novo',
    repo: c.repo ?? 'repo',
    alteracoes: c.alteracoes ?? [{ caminho: 'src/a.ts', adicionadas: 10, removidas: 2, binario: false }],
  };
}

test('lerFuso e momentoLocal usam o fuso do autor', () => {
  assert.equal(lerFuso('2026-03-14 23:30:00 -0300'), -180);
  assert.equal(lerFuso('2026-03-14 23:30:00 +0530'), 330);
  // 2026-03-15 02:30 UTC = 2026-03-14 23:30 em UTC−3 (sábado)
  const m = momentoLocal(Date.parse('2026-03-15T02:30:00Z') / 1000, -180);
  assert.deepEqual(m, { data: '2026-03-14', hora: 23, diaSemana: 6 });
});

test('interpretarLog lê cabeçalho, numstat, binários e merges', () => {
  const saida =
    '\x1eabc1234def\x1fAna\x1fana@x.dev\x1f1773455400\x1f2026-03-14 23:30:00 -0300\x1fp1 p2\x1fMerge branch x\n\n' +
    '\x1e0123456789ab\x1fBia\x1fbia@x.dev\x1f1773455400\x1f2026-03-14 23:30:00 +0000\x1fp1\x1ffeat: a\x1fb\n\n' +
    '5\t1\tsrc/app.ts\n-\t-\timg/logo.png\n3\t0\tdocs/tab\tcom tab.md\n';
  const cs = interpretarLog(saida, 'r');
  assert.equal(cs.length, 2);
  assert.equal(cs[0]?.merge, true);
  assert.equal(cs[1]?.assunto, 'feat: a\x1fb');
  assert.deepEqual(cs[1]?.alteracoes, [
    { caminho: 'src/app.ts', adicionadas: 5, removidas: 1, binario: false },
    { caminho: 'img/logo.png', adicionadas: 0, removidas: 0, binario: true },
    { caminho: 'docs/tab\tcom tab.md', adicionadas: 3, removidas: 0, binario: false },
  ]);
});

test('maiorSequencia encontra a corrida mais longa', () => {
  assert.deepEqual(maiorSequencia([]), { dias: 0, inicio: null, fim: null });
  assert.deepEqual(maiorSequencia(['2026-01-01']), { dias: 1, inicio: '2026-01-01', fim: '2026-01-01' });
  assert.deepEqual(
    maiorSequencia(['2026-01-01', '2026-01-02', '2026-01-05', '2026-01-06', '2026-01-07', '2026-02-28', '2026-03-01']),
    { dias: 3, inicio: '2026-01-05', fim: '2026-01-07' },
  );
  // virada de mês e de ano
  assert.equal(maiorSequencia(['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02']).dias, 4);
});

test('linguagemDe reconhece extensões e nomes especiais', () => {
  assert.equal(linguagemDe('src/app/page.tsx')?.nome, 'TypeScript');
  assert.equal(linguagemDe('resources/views/home.blade.php')?.nome, 'Blade');
  assert.equal(linguagemDe('Dockerfile')?.nome, 'Dockerfile');
  assert.equal(linguagemDe('infra/Dockerfile.prod')?.nome, 'Dockerfile');
  assert.equal(linguagemDe('prisma/schema.prisma')?.nome, 'Prisma');
  assert.equal(linguagemDe('LICENSE'), null);
  assert.equal(linguagemDe('.env'), null);
});

test('filtro de ignorados: embutidos e padrões do usuário', () => {
  const ign = criarFiltroIgnorados(['docs/**', '*.generated.ts']);
  assert.ok(ign('package-lock.json'));
  assert.ok(ign('apps/web/pnpm-lock.yaml'));
  assert.ok(ign('node_modules/x/index.js'));
  assert.ok(ign('apps/web/.next/server.js'));
  assert.ok(ign('public/app.min.js'));
  assert.ok(ign('docs/guia/intro.md'));
  assert.ok(ign('src/api.generated.ts'));
  assert.ok(!ign('src/docs.ts'));
  assert.ok(!ign('src/app.ts'));
  assert.ok(padraoParaRegex('src/*.ts').test('src/a.ts'));
  assert.ok(!padraoParaRegex('src/*.ts').test('src/x/a.ts'));
  assert.ok(padraoParaRegex('src/**/*.ts').test('src/x/y/a.ts'));
});

test('palavrasFrequentes ignora tipos convencionais, palavras vazias e acentos', () => {
  const p = palavrasFrequentes([
    'feat(pagamento): integra pagamento via PIX',
    'fix: corrige cálculo do pagamento',
    'Pagamento recorrente',
    'chore: atualiza dependências',
    'Merge branch main into develop',
    'calculo de frete',
  ]);
  assert.equal(p[0]?.palavra, 'pagamento');
  assert.equal(p[0]?.vezes, 3);
  assert.equal(p.find((x) => x.palavra.startsWith('c'))?.vezes, 2); // cálculo/calculo
  assert.ok(!p.some((x) => ['merge', 'branch', 'feat', 'main'].includes(x.palavra)));
});

test('escolherPersona', () => {
  const h = (/** @type {Record<number, number>} */ m) => Array.from({ length: 24 }, (_, i) => m[i] ?? 0);
  const semana = [0, 10, 10, 10, 10, 10, 0];
  assert.equal(escolherPersona(h({ 1: 5, 2: 5, 14: 10 }), semana), 'coruja');
  assert.equal(escolherPersona(h({ 10: 30, 14: 20 }), semana), 'relogio-suico');
  assert.equal(escolherPersona(h({ 20: 30, 14: 20 }), semana), 'turno-da-noite');
  assert.equal(escolherPersona(h({ 6: 30, 14: 20 }), semana), 'madrugador');
  assert.equal(escolherPersona(h({ 14: 10 }), [5, 0, 0, 0, 0, 0, 5]), 'fim-de-semana');
  assert.equal(escolherPersona(h({}), semana), 'fantasma');
});

test('analisar: totais, linguagens, arquivos, maior commit e conquistas', () => {
  const cs = [
    commit({ data: '2026-03-02', assunto: 'feat: login', alteracoes: [
      { caminho: 'src/login.ts', adicionadas: 120, removidas: 0, binario: false },
      { caminho: 'package-lock.json', adicionadas: 5000, removidas: 0, binario: false },
    ] }),
    commit({ data: '2026-03-03', assunto: 'fix: login', alteracoes: [{ caminho: 'src/login.ts', adicionadas: 3, removidas: 3, binario: false }] }),
    commit({ data: '2026-03-04', assunto: 'feat: estilos', alteracoes: [{ caminho: 'src/estilo.css', adicionadas: 40, removidas: 0, binario: false }] }),
    commit({ data: '2026-03-06', hora: 17, assunto: 'merge', merge: true, alteracoes: [] }),
  ];
  const r = analisar(cs, { desde: '2026-01-01', ate: '2026-12-31' });
  assert.equal(r.periodo.ano, 2026);
  assert.equal(r.totais.commits, 4);
  assert.equal(r.totais.merges, 1);
  assert.equal(r.totais.adicionadas, 163, 'lockfile fica fora das linhas');
  assert.equal(r.totais.removidas, 3);
  assert.equal(r.totais.diasAtivos, 4);
  assert.deepEqual(r.maiorSequencia, { dias: 3, inicio: '2026-03-02', fim: '2026-03-04' });
  assert.equal(r.maiorPausa.dias, 1);
  assert.equal(r.linguagens[0]?.nome, 'TypeScript');
  assert.equal(Math.round(r.linguagens.reduce((s, l) => s + l.percentual, 0)), 100);
  assert.deepEqual(r.topArquivos[0], { caminho: 'src/login.ts', commits: 2, linhas: 126 });
  assert.equal(r.maiorCommit?.assunto, 'feat: login');
  assert.equal(r.maiorCommit?.adicionadas, 120);
  assert.equal(r.porMes.length, 12);
  assert.equal(r.porMes[2]?.commits, 4);
  assert.equal(r.porSemana.reduce((s, x) => s + x.commits, 0), 4);
  assert.equal(r.horaPico, 10);
  assert.deepEqual(r.tipos, [{ tipo: 'feat', commits: 2 }, { tipo: 'fix', commits: 1 }]);
  assert.equal(r.curiosidades.sextaTarde, 1);
});

test('analisar sem commits não quebra', () => {
  const r = analisar([], { desde: '2026-01-01', ate: '2026-12-31' });
  assert.equal(r.totais.commits, 0);
  assert.equal(r.persona, 'fantasma');
  assert.equal(r.maiorCommit, null);
  assert.equal(r.diaMaisIntenso, null);
  assert.equal(r.horaPico, null);
});
