// @ts-check
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { analisar } from '../src/analise.js';
import { coletar, descobrirRepositorios } from '../src/git.js';
import { commitar, criarRepo, git, linhas, pastaTemporaria } from './ajuda.js';

const BIN = fileURLToPath(new URL('../bin/git-retrospectiva.js', import.meta.url));

function montarCenario() {
  const raiz = pastaTemporaria();
  const loja = criarRepo(join(raiz, 'clientes', 'loja'));
  commitar(loja, { data: '2025-12-31T23:00:00-03:00', mensagem: 'chore: ano velho', arquivos: { 'a.txt': 'x\n' } });
  commitar(loja, { data: '2026-03-14T23:30:00-03:00', mensagem: 'feat: carrinho', arquivos: { 'src/carrinho.ts': linhas(30) } });
  commitar(loja, { data: '2026-03-15T00:30:00-03:00', mensagem: 'fix: total do carrinho', arquivos: { 'src/carrinho.ts': linhas(32), 'package-lock.json': linhas(900) } });
  commitar(loja, { data: '2026-03-16T09:00:00-03:00', mensagem: 'feat: frete', arquivos: { 'src/frete.py': linhas(12) }, autor: 'Bruno', email: 'bruno@exemplo.dev' });
  // commit em UTC que, no fuso do autor (+09:00), já é 2027
  commitar(loja, { data: '2027-01-01T05:00:00+09:00', mensagem: 'feat: virada', arquivos: { 'b.txt': 'y\n' } });

  const blog = criarRepo(join(raiz, 'pessoal', 'blog'));
  commitar(blog, { data: '2026-07-04T14:00:00+00:00', mensagem: 'docs: primeiro post', arquivos: { 'posts/ola.md': linhas(5) } });

  // clone do blog: os commits repetidos não podem contar duas vezes
  git(raiz, ['clone', '-q', join(raiz, 'pessoal', 'blog'), join(raiz, 'pessoal', 'blog-copia')]);
  // pasta com .git dentro de node_modules não é varrida
  criarRepo(join(raiz, 'pessoal', 'node_modules', 'pacote'));
  return raiz;
}

const cenario = montarCenario();

test('descobre repositórios dentro de pastas, sem entrar em node_modules', async () => {
  const repos = await descobrirRepositorios(cenario);
  assert.equal(repos.length, 3);
  assert.ok(repos.every((r) => !r.includes('node_modules')));
  assert.deepEqual(await descobrirRepositorios(join(cenario, 'clientes', 'loja', 'src')), [await descobrirRepositorios(join(cenario, 'clientes', 'loja')).then((r) => r[0])]);
});

test('coleta no fuso do autor, filtra o ano e remove duplicados', async () => {
  const { repos, commits } = await coletar({ caminhos: [cenario], desde: '2026-01-01', ate: '2026-12-31' });
  assert.equal(repos.length, 3);
  assert.equal(commits.length, 4, '3 da loja (sem o de 2025 e o de 2027) + 1 do blog, sem a cópia');
  const carrinho = commits.find((c) => c.assunto === 'feat: carrinho');
  assert.equal(carrinho?.data, '2026-03-14');
  assert.equal(carrinho?.hora, 23);
  assert.equal(carrinho?.fuso, -180);
  assert.equal(commits.find((c) => c.assunto.startsWith('fix'))?.hora, 0);
});

test('filtro por autor (nome ou e-mail)', async () => {
  const { commits } = await coletar({ caminhos: [cenario], desde: '2026-01-01', ate: '2026-12-31', autores: ['BRUNO@'] });
  assert.deepEqual(commits.map((c) => c.assunto), ['feat: frete']);
});

test('análise ponta a ponta', async () => {
  const { commits } = await coletar({ caminhos: [join(cenario, 'clientes', 'loja')], desde: '2026-01-01', ate: '2026-12-31' });
  const r = analisar(commits, { desde: '2026-01-01', ate: '2026-12-31' });
  assert.equal(r.totais.commits, 3);
  assert.equal(r.totais.adicionadas, 30 + 2 + 12, 'package-lock.json fora da conta');
  assert.equal(r.maiorSequencia.dias, 3);
  assert.equal(r.linguagens[0]?.nome, 'TypeScript');
  assert.equal(r.linguagens[1]?.nome, 'Python');
  assert.equal(r.autores.length, 2);
});

test('CLI gera HTML e JSON', () => {
  const saida = join(cenario, 'saida', 'poster.html');
  const texto = execFileSync(process.execPath, [BIN, cenario, '--ano', '2026', '-o', saida], { encoding: 'utf8' });
  assert.match(texto, /4 commits/);
  assert.ok(existsSync(saida));
  const html = readFileSync(saida, 'utf8');
  assert.match(html, /^<!doctype html>/);
  assert.ok(!/<script/i.test(html), 'o pôster não tem JavaScript');
  assert.match(html, /carrinho\.ts/);

  const json = JSON.parse(execFileSync(process.execPath, [BIN, cenario, '--ano', '2026', '--json', '--anonimo'], { encoding: 'utf8' }));
  assert.equal(json.totais.commits, 4);
  assert.equal(json.anonimo, true);
  assert.ok(!JSON.stringify(json).includes('loja'));
  assert.ok(!JSON.stringify(json).includes('Bruno'));
});

test('CLI recusa datas inválidas e caminhos sem repositório', () => {
  assert.throws(() => execFileSync(process.execPath, [BIN, cenario, '--desde', '2026-02-30'], { stdio: 'pipe' }), /data inexistente/);
  const vazia = pastaTemporaria();
  assert.throws(() => execFileSync(process.execPath, [BIN, vazia], { stdio: 'pipe' }), /nenhum repositório/);
});
