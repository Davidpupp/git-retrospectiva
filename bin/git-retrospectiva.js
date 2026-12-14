#!/usr/bin/env node
// @ts-check
import { principal } from '../src/cli.js';

principal(process.argv.slice(2)).then(
  (codigo) => {
    process.exitCode = codigo;
  },
  (erro) => {
    console.error(`git-retrospectiva: ${erro instanceof Error ? erro.message : String(erro)}`);
    process.exitCode = 1;
  },
);
