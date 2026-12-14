// @ts-check
/** Utilitários de teste: cria repositórios git descartáveis com datas controladas. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export function pastaTemporaria() {
  return mkdtempSync(join(tmpdir(), 'retro-'));
}

/**
 * @param {string} dir
 * @param {string[]} args
 * @param {Record<string, string>} [env]
 */
export function git(dir, args, env = {}) {
  return execFileSync('git', ['-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], {
    cwd: dir,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

/** @param {string} dir */
export function criarRepo(dir) {
  mkdirSync(dir, { recursive: true });
  git(dir, ['init', '-q', '-b', 'main']);
  return dir;
}

/**
 * Cria um commit com arquivos, autor e data fixos.
 * @param {string} dir
 * @param {{ data: string, mensagem: string, arquivos: Record<string, string>, autor?: string, email?: string }} c
 */
export function commitar(dir, { data, mensagem, arquivos, autor = 'Ana Teste', email = 'ana@exemplo.dev' }) {
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    const completo = join(dir, caminho);
    mkdirSync(dirname(completo), { recursive: true });
    writeFileSync(completo, conteudo);
  }
  git(dir, ['add', '-A']);
  git(dir, ['-c', `user.name=${autor}`, '-c', `user.email=${email}`, 'commit', '-q', '--allow-empty', '-m', mensagem], {
    GIT_AUTHOR_DATE: data,
    GIT_COMMITTER_DATE: data,
  });
}

/** @param {number} n */
export const linhas = (n) => Array.from({ length: n }, (_, i) => `linha ${i}`).join('\n') + '\n';
