# EvangLar: documentação técnica

Aplicativo web (PWA) para o Evangelho no Lar: leituras de *O Evangelho Segundo o Espiritismo*, mensagens, orações e um roteiro guiado para a reunião em família.

**Versão 1.051** · HTML, CSS e JavaScript puros · sem frameworks, sem dependências e sem etapa de build

Site: [GitHub Pages](https://antoninocs1.github.io/EvangLar/) · [Vercel](https://evanglar1.vercel.app/)

Este arquivo trata da programação. O guia de uso, com cada recurso explicado, está no [LEIA-ME.md](LEIA-ME.md).

## Sumário

- [Começar](#começar)
- [Funcionalidades](#funcionalidades)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Arquitetura](#arquitetura)
- [Módulos](#módulos)
- [Dados](#dados)
- [Armazenamento local](#armazenamento-local)
- [Endereços e atalhos](#endereços-e-atalhos)
- [PWA e modo offline](#pwa-e-modo-offline)
- [Versão e publicação](#versão-e-publicação)
- [Tarefas comuns](#tarefas-comuns)

## Começar

```
git clone https://github.com/antoninocs1/EvangLar.git
cd EvangLar
npm start            # http://localhost:8080
```

Não é preciso rodar `npm install`. O Node.js só é usado pelo servidor local ([server.js](server.js)) e pelos scripts. Para trocar a porta: `node server.js 3000`.

O `index.html` também abre com dois cliques (`file://`), mas assim o service worker e a instalação como app ficam desligados.

| Comando | O que faz |
|---|---|
| `npm start` | Sobe o servidor estático local |
| `npm run versao` | Aumenta a versão (veja [Versão e publicação](#versão-e-publicação)) |
| `npm run icones` | Gera de novo os ícones PNG (Python com Pillow) |

O projeto não tem testes automatizados.

## Funcionalidades

| Área | Recursos | Código principal |
|---|---|---|
| Leitura | Sorteio sem repetição, leitura sequencial, voltar, escolha por capítulo e tema | `hub/leitura.js` |
| Idiomas | Português, original francês, inglês e italiano (traduções feitas com IA, não revisadas) e a edição em espanhol (texto de PDF por OCR, não revisado) | `hub/leitura.js` |
| Mensagens | Minutos de Sabedoria, Vida Feliz, Novo Testamento e frases, com mensagem do dia | `hub/mensagens.js`, `hub/frases.js` |
| Orações | Listas de escolha, busca, salmos, oração conforme a hora | `hub/oracoes.js` |
| Busca | Procura em todos os textos, sem diferenciar acentos nem maiúsculas | `hub/busca.js` |
| Ações | Ouvir em voz alta com destaque da frase, favoritar, compartilhar, copiar | `hub/acoes.js` |
| Roteiro | Passos, cronômetro, perguntas, anotações e minuto de silêncio | `hub/roteiro.js` |
| Meu Evangelho | Favoritos, histórico, calendário, lembrete semanal e progresso | `hub/meu.js`, `hub/progresso.js` |
| Aparência | Tema claro/escuro, fundo conforme a hora, modo TV, tamanho da letra | `hub/hub.js`, `hub/config.js`, `hub/acoes.js`, `hub/leitura.js` |
| Aplicativo | Instalação, modo offline, aviso de nova versão, cópia de segurança | `sw.js`, `hub/hub.js`, `hub/config.js` |

## Estrutura de pastas

```
EvangLar/
├── index.html              página única com todas as telas
├── manifest.webmanifest    nome, ícones e atalhos do app instalado
├── sw.js                   service worker (modo offline)
├── server.js               servidor estático para uso local
├── package.json            comandos npm
├── hub/                    código do aplicativo e hub.css
├── dados/                  textos: livro, traduções, mensagens, orações
├── assets/                 imagens, ícones e a lista de escolha para celular
├── ferramentas/            scripts que geram os arquivos de dados/ e os ícones
│   ├── ingles/             tradução inglesa, um JSON por parte do livro
│   ├── italiano/           tradução italiana, idem
│   └── espanol/            edição em espanhol (texto de PDF por OCR), idem
└── scripts/
    └── bump-version.js     troca o número da versão em todos os lugares
```

## Arquitetura

É uma aplicação de página única. O `index.html` contém uma seção `#page-*` por tela, e `hub/hub.js` mostra ou esconde cada uma conforme o `#` do endereço.

Os arquivos são scripts comuns, não módulos ES, para que o app funcione também em `file://`. Cada arquivo de `hub/` é uma função autoexecutável que expõe só o necessário em `window`.

### Ordem de carregamento

A ordem das tags `<script>` no fim do `index.html` importa:

1. `hub/icons.js`
2. `dados/`: `evangelho`, `mensagens`, `frases`, `perguntas`, `roteiro`, `oracoes`, `apoio`
3. `hub/util.js`
4. `hub/hub.js` e `hub/config.js`
5. `hub/leitura.js`, `mensagens.js`, `frases.js`, `busca.js`
6. `hub/acoes.js`, `oracoes.js`, `roteiro.js`, `meu.js`, `progresso.js`
7. `assets/combobox.js`

Três dependências explicam boa parte dessa ordem:

- `dados/roteiro.js`, `dados/oracoes.js` e `dados/apoio.js` inserem HTML na página. Por isso vêm antes de `hub/`, que procura esses elementos ao iniciar.
- `dados/frases.js` acrescenta listas ao objeto criado por `dados/mensagens.js`.
- `hub/oracoes.js`, `roteiro.js`, `meu.js` e `progresso.js` usam `EVLAR_ACOES`, criado por `hub/acoes.js`.

Os arquivos de idioma (`evangile.js`, `gospel.js`, `vangelo.js`, `evangelio.js`) têm cerca de 800 KB cada e só são baixados quando a pessoa escolhe o idioma.

### Comunicação entre módulos

Os módulos conversam de duas formas: chamando os objetos globais ou ouvindo eventos no `document`.

| Evento | Quando dispara | `detail` |
|---|---|---|
| `evlar:leitura` | Uma leitura foi exibida | `{ origem, id, bloco }` |
| `evlar:mensagem` | Uma mensagem foi exibida | `{ id, quadro }` |
| `evlar:config` | Uma configuração mudou | `{ k, v }` |
| `evlar:tema` | O tema claro/escuro foi aplicado | nenhum |
| `evlar:favoritos` | A lista de favoritos mudou | nenhum |
| `evlar:historico` | O histórico mudou | nenhum |

## Módulos

| Arquivo | Responsabilidade | Objeto global |
|---|---|---|
| `hub/icons.js` | Ícones SVG e logo | `EVLAR_ICONS`, `EVLAR_LOGO` |
| `hub/util.js` | Armazenamento, sorteio, datas, atalhos, baixar arquivo | `EVLAR_UTIL` |
| `hub/hub.js` | Páginas, menu, tema, instalação, relógio, contador de visitas; guarda `APP_VERSION` | `EVLAR_TEMA` |
| `hub/config.js` | Página Configurações, valores padrão e cópia de segurança | `EVLAR_CONFIG` |
| `hub/leitura.js` | Sorteio, sequência, idiomas e exibição do livro | `EVLAR_LEITURA` |
| `hub/mensagens.js` | Quadros de mensagens e mensagem do dia | `EVLAR_MSG` |
| `hub/frases.js` | Quadro do Novo Testamento e das frases; converte links antigos | nenhum |
| `hub/busca.js` | Caixa de busca e resultados | nenhum |
| `hub/acoes.js` | Voz, favoritos, histórico, compartilhar, copiar, modo TV, tela acesa | `EVLAR_ACOES` |
| `hub/oracoes.js` | Listas de orações, busca de orações, oração da hora | `EVLAR_ORACOES` |
| `hub/roteiro.js` | Passos, cronômetro, anotações, minuto de silêncio | nenhum |
| `hub/meu.js` | Favoritos, histórico, calendário e lembrete | nenhum |
| `hub/progresso.js` | Trechos lidos, Continuar o livro e mapas | nenhum |
| `assets/combobox.js` | No celular, troca a lista do sistema dos `<select>` por uma compacta | nenhum |

Todo o estilo do app fica em `hub/hub.css`, exceto o da lista de escolha (`assets/combobox.css`).

## Dados

| Arquivo | Conteúdo | Como alterar |
|---|---|---|
| `evangelho.js` | O livro em português: 30 partes, 204 temas, 239 trechos | Gerado: `ferramentas/build.py` e `junta.js` |
| `evangile.js` | Original francês (3ª edição, 1866) | Gerado: `ferramentas/frances.py` |
| `gospel.js`, `vangelo.js` | Traduções inglesa e italiana | Edite os JSON de `ferramentas/` e rode `traducao.js` |
| `evangelio.js` | Edição em espanhol (PDF com OCR, sem revisão) | Edite os JSON de `ferramentas/espanol/` e rode `node ferramentas/traducao.js es` |
| `mensagens.js` | 288 de Minutos de Sabedoria e 200 de Vida Feliz | Gerado: `ferramentas/mensagens.js` |
| `frases.js` | 169 do Novo Testamento e 91 frases | À mão |
| `perguntas.js` | Perguntas para conversar, por capítulo | À mão |
| `roteiro.js`, `oracoes.js`, `apoio.js` | HTML dos passos, das orações e das mensagens de apoio | À mão, sem crase nem barra invertida nos textos |

Os comandos completos para gerar os dados estão no [LEIA-ME.md](LEIA-ME.md#como-gerar-os-dados-de-novo-opcional).

### Formato do livro

```js
EVANGELHO = {
  fonte, notas,
  capitulos: [{
    id: "cap12", rotulo, titulo,
    secoes: [{                          // um tema
      titulo, itens: "11 a 16",
      parte: "instrucoes",              // ou "kardec"
      blocos: [{                        // um trecho; nas instruções, um por autor
        autor, local, itens, notas,
        paras: [{ t: "tx", x: "..." }]
      }]
    }]
  }]
}
```

Tipos de parágrafo (`t`): `tx` texto, `ev` citação do Evangelho, `ref` referência bíblica, `nota` nota da editora. Nem todos os campos aparecem em todos os trechos.

### Formato das mensagens

```js
MENSAGENS.minutos = {
  titulo, autor,
  mensagens: [{ n: "1", t: "texto" }]   // em frases.js também há r (referência ou autor) e c (comentário)
}
```

## Armazenamento local

Não há servidor nem cadastro. Os dados da pessoa ficam no `localStorage` do aparelho, com o prefixo `evlar.`:

| Chaves | Conteúdo |
|---|---|
| `config`, `opcoes` | Configurações e opções do sorteio |
| `tema`, `tam`, `idioma`, `menu`, `lanterna`, `telaAcesa` | Aparência e tela |
| `voz`, `vozRitmo` | Velocidade escolhida e ritmo medido da voz |
| `lidos`, `precesLidas` | Ciclo do sorteio |
| `progresso`, `livroPos` | Trechos lidos e posição no livro |
| `favoritos`, `historico`, `lembrete` | Meu Evangelho |
| `encontro`, `nomesOracao` | Rascunho das anotações do encontro |
| `frases` | Lista escolhida no quadro do Novo Testamento |

A cópia de segurança exporta e importa todas as chaves `evlar.*` em um arquivo JSON. Cada endereço do site (GitHub Pages e Vercel) tem o seu próprio armazenamento.

**Serviços externos.** O site publicado chama o Abacus (contador de acessos) e o Flag Counter (visitantes por país). Nenhum dos dois é chamado em `localhost` ou `file://`.

## Endereços e atalhos

| Endereço | Abre |
|---|---|
| `#como-fazer`, `#apoio`, `#roteiro`, `#meu`, `#config`, `#sobre` | Uma página |
| `#cap12-5.1` | Tema de índice 5 do capítulo 12, trecho de índice 1 (ambos contam a partir de zero) |
| `#minutos-193`, `#vidafeliz-200`, `#nt-12`, `#frases-30` | Uma mensagem (conta a partir de 1) |
| `#cap12-5.1&minutos-193&vidafeliz-200` | Leitura e mensagens juntas (link do grupo) |
| `#salmo-91`, `#oracao-da-noite` | Uma oração |
| `#apoio-jesus-contigo` | Uma mensagem de apoio |

Esses links são compartilhados pelas pessoas. Mudar a ordem dos temas ou das mensagens faz links e favoritos antigos abrirem outro texto.

**Teclas na tela de leitura:** `S` nova leitura · `P` prece · `B` voltar · `←` `→` trecho anterior/próximo · `M` `V` `J` nova mensagem · `/` busca · `O` ouvir · `L` `E` `I` idiomas · `T` modo TV · `F` tela cheia · `Esc` sair. No roteiro, `←` `→` mudam de passo.

## PWA e modo offline

O [sw.js](sw.js) usa a estratégia **rede primeiro**: com internet, busca sempre o arquivo mais novo; sem internet, usa o cache.

- `evanglar-v<versão>` guarda os arquivos do app, listados em `APP_FILES`. O cache da versão anterior é apagado na atualização.
- `evanglar-idiomas` guarda os idiomas já usados e continua de uma versão para a outra.
- Quando uma nova versão assume, o app mostra o aviso de atualização.

A limpeza só mexe em caches que começam com `evanglar-`, porque outros apps dividem o mesmo domínio no GitHub Pages.

## Versão e publicação

A versão tem o formato `1.048`, e a referência é `APP_VERSION`, em `hub/hub.js`. O campo `version` do `package.json` não é usado.

```
npm run versao             # 1.048 -> 1.049
npm run versao -- 1.100    # define um número
```

O script atualiza:

- `APP_VERSION` em `hub/hub.js`
- `CACHE_VERSION` em `sw.js`
- os `?v=` do `index.html`
- a versão no `LEIA-ME.md`

A versão no topo deste README não é alterada pelo script e precisa ser trocada à mão.

Cada `git push` no ramo `main` publica no GitHub Pages e na Vercel. A configuração dos dois está no [LEIA-ME.md](LEIA-ME.md#publicar). O histórico de mudanças está nas mensagens de commit.

## Tarefas comuns

**Criar um módulo.** Crie o arquivo em `hub/`, inclua a tag `<script>` no `index.html` com `?v=` e acrescente o caminho a `APP_FILES` no `sw.js`. Sem o último passo, o módulo pode faltar no modo offline.

**Criar uma configuração.** Acrescente o valor padrão a `PADRAO`, em `hub/config.js`, e um campo com `data-cfg="nome"` na página Configurações. Leia com `EVLAR_CONFIG.get("nome")` e reaja a mudanças com `evlar:config`.

**Incluir uma oração.** Copie um bloco `<details>` em `dados/oracoes.js` e ajuste os textos e atributos.

**Incluir uma mensagem de apoio.** Copie um bloco `<details>` em `dados/apoio.js` e use o mesmo valor em `id` e `data-slug`, começando por `apoio-`.

**Publicar uma mudança.** Teste com `npm start`, rode `npm run versao`, atualize a versão neste README, faça o commit e o push.

## Fontes e autoria dos textos

As obras e os autores usados no app estão em [LEIA-ME.md](LEIA-ME.md#fontes).
