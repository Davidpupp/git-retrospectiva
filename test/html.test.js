// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analisar } from '../src/analise.js';
import { anonimizar } from '../src/anonimizar.js';
import { gerarHtml } from '../src/html.js';
import { resumoTerminal } from '../src/terminal.js';

/** @returns {import('../src/git.js').Commit[]} */
function commits() {
  const base = { email: 'x@y.z', timestamp: 0, fuso: 0, merge: false };
  return [
    { ...base, hash: 'aaaaaaaa1', autor: '<b>Hacker</b>', data: '2026-05-01', hora: 2, diaSemana: 5, assunto: 'feat: <script>alert(1)</script> "pagamento"', repo: 'cliente-secreto', alteracoes: [{ caminho: 'src/cliente-secreto/<img src=x>.ts', adicionadas: 50, removidas: 1, binario: false }] },
    { ...base, hash: 'aaaaaaaa2', autor: 'Ana', data: '2026-05-02', hora: 3, diaSemana: 6, assunto: 'fix: pagamento duplicado', repo: 'outro', alteracoes: [{ caminho: 'app/page.tsx', adicionadas: 5, removidas: 5, binario: false }] },
  ];
}

test('escapa tudo que vem do repositório', () => {
  const html = gerarHtml(analisar(commits(), { desde: '2026-01-01', ate: '2026-12-31' }), { comFontes: false });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img src=x>'));
  assert.ok(!html.includes('<b>Hacker</b>'));
  assert.ok(html.includes('&lt;b&gt;Hacker&lt;/b&gt;'));
  assert.ok(!html.includes('fonts.googleapis.com'));
});

test('modo anônimo esconde nomes de projetos, arquivos, pessoas e mensagens', () => {
  const r = anonimizar(analisar(commits(), { desde: '2026-01-01', ate: '2026-12-31' }));
  const html = gerarHtml(r);
  for (const segredo of ['cliente-secreto', 'Hacker', 'Ana', 'pagamento', 'alert', 'outro']) {
    assert.ok(!html.includes(segredo), `vazou: ${segredo}`);
  }
  assert.deepEqual(r.repos.map((x) => x.nome).sort(), ['projeto-a', 'projeto-b']);
  assert.ok(r.topArquivos.some((a) => a.caminho.endsWith('app/page.tsx')), 'nomes genéricos ficam');
  assert.ok(r.topArquivos.every((a) => !a.caminho.includes('secreto')));
  assert.match(html, /modo anônimo/);
});

test('inglês e estado vazio', () => {
  const vazio = gerarHtml(analisar([], { desde: '2026-01-01', ate: '2026-12-31' }), { idioma: 'en' });
  assert.match(vazio, /<html lang="en">/);
  assert.match(vazio, /No commits in this period/);
  const en = gerarHtml(analisar(commits(), { desde: '2026-01-01', ate: '2026-12-31' }), { idioma: 'en' });
  assert.match(en, /Night owl|Weekend warrior/);
  assert.match(en, /Greatest hits/);
});

test('resumo de terminal sem cores', () => {
  const texto = resumoTerminal(analisar(commits(), { desde: '2026-01-01', ate: '2026-12-31' }), { cores: false, arquivo: 'x.html' });
  assert.ok(!texto.includes('\x1b['));
  assert.match(texto, /2 commits/);
  assert.match(texto, /x\.html/);
});
