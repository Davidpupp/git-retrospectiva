# git retrospectiva

**Sua retrospectiva do ano em commits, impressa como um pôster.**

Aponte para um repositório, ou para a pasta onde ficam todos os seus projetos. O `git-retrospectiva` lê o `git log` e devolve **um único arquivo HTML**, sem JavaScript, com estas seções:

- trilha sonora do ano
- calendário em retícula
- relógio de 24 horas
- line-up de linguagens em estilo cartaz de festival
- os hits do ano (os arquivos mais mexidos)
- persona e conquistas

**[Ver o pôster de exemplo →](https://davidpupp.github.io/git-retrospectiva/)** (repositório público [honojs/hono](https://github.com/honojs/hono), 2026)

![Capa do pôster: 575 commits, persona, forma de onda e calendário](docs/poster.webp)

```bash
npx github:Davidpupp/git-retrospectiva ~/projetos --eu --abrir
```

- **Zero dependências.** Só Node 20+ e o `git` que você já tem.
- **Nada sai da sua máquina.** Ele só lê o histórico local: sem API, sem token, sem upload.
- **Vários repositórios de uma vez.** Passe uma pasta e ele encontra os repositórios dentro dela. Commits repetidos entre clones e forks contam uma vez só.
- **Modo anônimo** para publicar a retrospectiva de projetos de clientes sem expor nomes.
- **Português e inglês.**

## O que vem no pôster

| Seção | O que mostra |
| --- | --- |
| **Capa** | total de commits, dias ativos, maior sequência, linhas escritas e apagadas, arquivos tocados |
| **Trilha sonora** | commits por semana desenhados como forma de onda |
| **O ano em pontos** | um ponto por dia, com raio proporcional aos commits, destacando a maior sequência e o dia mais intenso |
| **Quando você coda** | relógio radial de 24h, barras por dia da semana e matriz dia × hora, tudo **no fuso de quem fez o commit** |
| **Line-up** | linguagens por linhas alteradas, em cartaz de festival |
| **Os hits do ano** | os 10 arquivos que mais apareceram nos commits |
| **Números que ninguém pediu** | maior commit, palavra do ano, % de Conventional Commits por tipo, commits de sexta depois das 16h, de madrugada e de fim de semana |
| **Persona e conquistas** | *Coruja da madrugada*, *Relógio suíço*, *Maratonista*, *Deploy de sexta*, *Faxineiro*, *Poliglota*… |
| **Participações especiais / Discografia** | quem mais commitou e, com vários repositórios, uma capa de álbum gerada para cada projeto |

![Line-up de linguagens em estilo cartaz de festival](docs/lineup.webp)

![Relógio de 24h, barras por dia da semana e matriz dia × hora](docs/relogio.webp)

## Instalação

Sem instalar:

```bash
npx github:Davidpupp/git-retrospectiva
```

Instalando globalmente, ele também vira um subcomando do git:

```bash
npm i -g github:Davidpupp/git-retrospectiva
git retrospectiva --ano 2026
```

## Uso

```text
git-retrospectiva [caminhos...] [opções]

Período (padrão: o ano atual)
  -a, --ano <aaaa>        ano inteiro
      --desde <data>      início, AAAA-MM-DD
      --ate <data>        fim, AAAA-MM-DD
      --ultimos <dias>    os últimos N dias

Filtros
      --eu                só os seus commits (user.name/user.email do git)
      --autor <texto>     nome ou e-mail contém o texto (pode repetir)
      --ignorar <padrão>  fora da contagem de linhas, ex.: "docs/**" (pode repetir)
      --todas-branches    lê todas as branches, não só a atual
      --profundidade <n>  até onde procurar repositórios nas pastas (padrão 3)

Saída
  -o, --saida <arquivo>   padrão retrospectiva-<período>.html (.json gera JSON)
      --json              imprime a análise em JSON no stdout
      --anonimo           troca nomes de projetos, pastas, arquivos e pessoas por apelidos
      --idioma <pt|en>    idioma do pôster
      --titulo <texto>    título do cabeçalho
      --sem-fontes        não carrega fontes externas (arquivo 100% offline)
      --abrir             abre no navegador
```

Exemplos:

```bash
# o seu ano em todos os projetos, sem expor clientes, pronto para postar
git-retrospectiva ~/projetos --eu --anonimo --abrir

# um repositório, em inglês, ano passado
git-retrospectiva . --ano 2025 --idioma en -o 2025.html

# últimos 90 dias, ignorando código gerado
git-retrospectiva . --ultimos 90 --ignorar "src/gen/**" --ignorar "*.pb.go"

# só os números, para usar em outro lugar
git-retrospectiva . --json | jq .totais
```

O terminal também ganha um resumo:

```text
  ▍GIT RETROSPECTIVA · retrospectiva 2026

  575 commits   158 dias ativos   9 dias (maior sequência)
  +47.847 −18.596 linhas

  semanas  ▁▁▁▁▂▁▁▄▂▃▂▁▁▁▂▁▁▁▁▂▃▁▁▂▁▁▂▃▃▃▁▆▂▄▂▁▂▁▃█▇▂▁▂▄▁▆▄▂▅▂··

  linguagem do ano     TypeScript 93,2%
  hora de pico         18h
  persona              🌀 Onipresente
  conquistas           🏃 🔥 📐 🪲
```

## Modo anônimo

Com `--anonimo`:

- **Ficam:** os números, o formato e os nomes genéricos (`src/`, `components/`, `page.tsx`, `package.json`…).
- **Viram apelidos:**
  - repositórios → `projeto-a`
  - pastas e arquivos próprios → `pasta-3/arquivo-7.ts`
  - pessoas → `Pessoa 1`
- **Somem:** mensagens de commit, hashes e a palavra do ano.

Assim dá para mostrar o ano de trabalho em projetos de clientes sem citar nenhum deles.

## Como as contas são feitas

- **Fuso de quem commitou.** Hora e dia vêm da data do autor no fuso dele. Um commit às 23h30 em São Paulo conta como 23h, mesmo que em UTC já seja o dia seguinte.
- **Linhas** são adicionadas + removidas do `--numstat`. Ficam de fora:
  - lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `composer.lock`…)
  - pastas de build e dependências (`dist/`, `.next/`, `node_modules/`, `vendor/`…)
  - minificados e mapas, imagens, fontes e binários

  Os commits continuam contando; só as linhas desses arquivos saem da conta.
- **Linguagem** é decidida pela extensão ou pelo nome do arquivo (`Dockerfile`, `Makefile`, `*.blade.php`…), com as cores do GitHub Linguist.
- **Persona** sai da distribuição por hora e por dia da semana. As regras estão em [`src/analise.js`](src/analise.js).

## API

```js
import { coletar, analisar, anonimizar, gerarHtml } from 'git-retrospectiva';

const { commits } = await coletar({ caminhos: ['.'], desde: '2026-01-01', ate: '2026-12-31' });
const retro = analisar(commits, { desde: '2026-01-01', ate: '2026-12-31' });
const html = gerarHtml(anonimizar(retro), { idioma: 'pt' });
```

## Desenvolvimento

```bash
npm install        # só para o TypeScript, que confere os tipos do JSDoc
npm run typecheck
npm test           # 19 testes, incluindo repositórios git reais criados no teste
```

O código é JavaScript puro com tipos em JSDoc, conferidos pelo `tsc --checkJs`. Não há etapa de build: o que está em `src/` é o que roda.

## Licença

MIT © Davi Pupp
