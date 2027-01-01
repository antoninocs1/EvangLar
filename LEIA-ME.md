# EvangLar — Evangelho no Lar

Aplicativo em **HTML, CSS e JavaScript puros** (sem frameworks e sem instalação), no mesmo modelo do MathAcs: menu lateral, tema claro/escuro, PWA e modo offline.

**Versão 1.051**

## Como usar
Abra `index.html` com dois cliques. Funciona sem internet e sem servidor. Publicado em HTTPS (GitHub Pages ou Vercel), também pode ser **instalado como app** e funciona offline.

- Ao abrir, a página **já abre uma nova leitura** (com a referência e a tradução logo abaixo) de *O Evangelho Segundo o Espiritismo* e, logo abaixo, a mensagem do dia de **Minutos de Sabedoria** (C. Torres Pastorino) e a de **Vida Feliz** (Joanna de Ângelis / Divaldo P. Franco). A mensagem do dia depende só da data: é a mesma em todos os aparelhos e percorre o livro inteiro antes de repetir. Em Configurações, dá para voltar ao sorteio.
- **↻ Nova Leitura** (`S`): por padrão, um subtema só volta a sair depois que todos os outros foram lidos.
- **↻ Prece Espírita** (`P`): uma prece da Coletânea (cap. XXVIII).
- **↶ Voltar** (`B`), ao lado de Nova Leitura, e em cada quadro de mensagem: volta à leitura ou à mensagem que estava na tela antes (sorteada, do livro, da busca...).
- **← Trecho anterior / Próximo trecho →** (`←` `→`): segue o livro na ordem, mensagem por mensagem; no começo e no fim de cada capítulo aparece *Início do Capítulo …* / *Fim do Capítulo …*.
- **Leitura ao abrir** (Configurações): *Aleatória* (padrão) ou *Sequencial*, que abre o próximo trecho do livro ainda não lido. No Roteiro, o passo Leitura também tem **Continuar o livro**.
- **Pesquisar** (caixa com lupa, tecla `/`): procura palavras ou frases nas leituras, em Minutos de Sabedoria, em Vida Feliz, nas falas de Jesus e no Novo Testamento, nas frases impulsionadoras e nas orações e salmos (ignora acentos); clique no resultado para abrir.
- O livro ao lado do título balança e passa as páginas quando uma leitura é escolhida.
- Temas das *Instruções dos Espíritos* com várias mensagens aparecem separados por autor: `←` `→`.
- **Nova mensagem** em cada quadro (`M` Minutos de Sabedoria, `V` Vida Feliz); **← Anterior** e **Próxima →** seguem a ordem do livro, com aviso de *Início* e *Fim* do livro; em **nº** digite o número da mensagem (em Vida Feliz, que o livro numera em romanos, vale `200` ou `CC`; aparece *Mensagem CC (200)*). Compartilhar uma mensagem manda o link dela (`#minutos-193`, `#vidafeliz-200`).
- **Compartilhar com o grupo**: um só link com a leitura e as duas mensagens da tela (`#cap12-5.1&minutos-193&vidafeliz-200`); quem abrir vê exatamente o mesmo — para o Evangelho em grupo pela internet (WhatsApp, Meet, Zoom...).
- `A−` / `A+` mudam o tamanho da letra; `F` liga a tela cheia.
- **Idioma** (lista de escolha na barra da leitura): **PT · Português**, **FR · Original** (`L`) — o mesmo trecho, com os títulos, no original em francês de Allan Kardec (3ª edição, 1866, domínio público), lido em voz francesa —, **EN · English** (`E`) e **IT · Italiano** (`I`) — traduções para o inglês e o italiano feitas com IA a partir do original francês, ainda não revisadas, lidas em voz inglesa e italiana — e **ES · Español** (`H`) — a edição em língua espanhola do livro (Editorial Barcelona), lida de um PDF por reconhecimento de texto (OCR), ainda não revisada e com possíveis erros de leitura, lida em voz espanhola. Os arquivos (`dados/evangile.js`, 840 KB; `dados/gospel.js`, 760 KB; `dados/vangelo.js`, 790 KB; `dados/evangelio.js`, 760 KB) só são baixados quando se escolhe o idioma (a partir daí o service worker os guarda para o modo offline).
- **Opções**: escolher capítulo e subtema à mão, incluir Prefácio, Introdução e preces em Nova Leitura e recomeçar o ciclo.
- No canto da leitura e de cada mensagem: **ouvir** em voz alta (`O`, com ajuste de velocidade), guardar nos **favoritos**, **compartilhar** (WhatsApp e outros) e **copiar**. Ao ouvir, a frase e a palavra lidas ficam marcadas no texto (CSS Custom Highlight API; a palavra depende de a voz informar as palavras).
- A leitura entra deslizando (para o lado no trecho anterior/próximo); as páginas aparecem suavemente.
- **Modo TV** (`T`, sai com `Esc`): letras grandes e fundo escuro, para a família ler junto na TV.
- **Roteiro**: os passos do Evangelho no Lar, da prece inicial à prece final, com cronômetro e minuto de silêncio (`←` `→` mudam de passo). Acima da linha dos passos ficam os controles: **voltar**, **▶ iniciar / ⏸ pausar**, **adiantar** e **■ parar** (zera o cronômetro); o cronômetro só começa quando você toca em iniciar. Na prece inicial e na final, as orações ficam numa lista de escolha, como na tela inicial.
  Cada oração (Pai Nosso, Ave Maria, Prece de Cáritas, Oração de São Francisco, poemas do *Parnaso de Além-Túmulo* e as sugestões de prece) fica numa caixa, com botões para **ouvir**, **compartilhar** e **copiar**, sempre com a referência. As sugestões de prece inicial e final (Vera Cristina de Oliveira Millano, *Evangelho no Lar: nosso encontro com a paz*, FEESP, 2013) ficam em sub-abas numeradas; as Vibrações trazem o texto da FEESP.
- **Orações** (tela inicial, abaixo das mensagens): uma **caixa de busca** (título, autor ou texto, sem precisar de acentos) e uma lista, dividida em *Orações*, *Mensagens e poemas*, *Salmos* e sugestões de prece, com as orações do app — as do roteiro (orações, sugestões de prece inicial e final, vibrações) e as **Orações da Manhã** e **da Noite**, 14 mensagens (*Vencerás*, *Inteligência e Amor*, *Sempre com Jesus*, *Na noite de Natal*, *A morte não é nada*, *Mantra para conexão com Deus*, *Procurando a verdade*, *Oração em Metáforas*, *Agradecimento*, *Poema de Gratidão*, *Pegadas na Areia*, *Pai Nosso* de Emmanuel e de *Fonte Viva*, *Deus*) e os **Salmos** 1, 23, 27, 40, 46, 51, 91, 100, 121 e 130 (num grupo próprio da lista), que só aparecem aqui. A oração escolhida vem numa caixa com **ouvir**, **favoritos**, **compartilhar** e **copiar**. Cada uma tem seu link (`#salmo-91`, `#oracao-da-noite`, `#prece-inicial-sugestao-1`). Das 5h às 12h a Oração da Manhã já vem aberta, e das 18h às 5h a da Noite (opção em Configurações). No celular, as listas de escolha (`<select>`) abrem a lista compacta do DinoGames (`assets/combobox.js`).
- **Novo testamento** (tela inicial, abaixo das Orações): uma lista separa **Novo testamento** (falas de Jesus e outras passagens) e **Frases impulsionadoras**, cada mensagem com a referência ou o autor; nas falas de Jesus a referência começa por *Jesus -* (*Jesus - (Mateus 5:14)*); nas outras passagens vem só a referência entre parênteses (*(Romanos 13:10)*). Tem mensagem do dia, **Nova mensagem** (`J`), Voltar, Anterior e Próxima, ouvir, favoritos, compartilhar e copiar; cada uma tem seu link (`#nt-12`, `#frases-30`; os antigos `#jesus-12`, `#novotestamento-7` e `#impulso-30` continuam abrindo a mesma mensagem). A escolha da lista fica guardada no aparelho.
- **Compartilhar**: a leitura começa com *O Evangelho Segundo o Espiritismo (Allan Kardec)* — ou *L’Évangile selon le Spiritisme (Allan Kardec)* quando o original em francês está na tela, *The Gospel According to Spiritism (Allan Kardec)* em inglês ou *Il Vangelo secondo lo Spiritismo (Allan Kardec)* em italiano ou *El Evangelio según el Espiritismo (Allan Kardec)* em espanhol, com a referência no mesmo idioma — e termina com a referência completa. Vai só o texto com o link (sem anexar imagem); a prévia do link (WhatsApp etc.) não traz imagem.
- **Configurações** (`#config`): mensagem do dia ou sorteio ao abrir, oração conforme a hora, Nova Leitura com qualquer mensagem do tema (2ª, 3ª, 4ª..., preferindo as não lidas), tamanho da letra, velocidade da voz, voz em português, em francês, em inglês, em italiano e em espanhol (as instaladas no aparelho, com botão para experimentar), destacar a palavra e a frase lidas, manter a tela acesa, fundo que segue a hora do dia (madrugada, manhã, dia, entardecer, noite; padrão ligado), tema (automático/claro/escuro), transições suaves, duração prevista do encontro, respiração guiada e bip suave no fim do minuto de silêncio e **cópia de segurança** (salvar e abrir um arquivo `.json` com todos os dados `evlar.*` do aparelho). Tudo em `evlar.config` (`hub/config.js`).
- **Botão Início** (casinha) no canto direito do topo, em todas as páginas fora da tela inicial.
- **Roteiro**: o anel do cronômetro vai se fechando até a duração prevista (fica laranja ao passar); o minuto de silêncio escurece a tela com um círculo que cresce e diminui (inspire… expire…) e um anel que se fecha em 60 segundos.
- **Leitura do livro** (Meu Evangelho): um trecho ou mensagem conta como lido depois de uns 15 segundos à vista; mostra a porcentagem lida, **Continuar o livro** (próximo trecho não lido a partir de onde parou) e os mapas dos capítulos (Prefácio, Introdução, I a XXVIII, coloridos conforme o que já foi lido; tocar abre o próximo trecho não lido do capítulo) e das mensagens de Minutos de Sabedoria e Vida Feliz.
- **Anotações do encontro**: no Roteiro, *Quem participa hoje* (Preparação), *O que refletimos* (Comentários) e *Por quem vamos orar* (Vibrações; os nomes continuam para os próximos encontros). Ao concluir, vão para o histórico, onde podem ser editadas (**Anotar** / **Editar anotações**). Ficam só no aparelho e entram na cópia de segurança.
- **Perguntas para conversar** (passo Comentários): duas sobre o capítulo lido, uma geral e uma para as crianças; **↻ Outras perguntas** troca as duas últimas (`dados/perguntas.js`).
- **Calendário dos encontros** (Meu Evangelho): dias realizados e o próximo encontro; tocar num dia realizado mostra o registro.
- **Cartão de abertura** e **Barra inferior no celular**: opções em Configurações, desligadas por padrão.
- **Meu Evangelho**: favoritos, histórico dos encontros (botão **Registrar** ou ao concluir o roteiro) e lembrete semanal (notificação, com o app aberto ou instalado, e evento na agenda do celular). Tudo fica guardado só neste aparelho (`localStorage`); limpar o cache pelo botão do topo não apaga esses dados.
- **Mensagens de Apoio** (`#apoio`): sete textos sobre a importância do Evangelho no Lar e da família, em caixas que abrem, com ouvir, favoritos, compartilhar e copiar; entram na busca e cada um tem seu link (`#apoio-jesus-contigo`).
- Menu: **Início**, **Leitura do Evangelho**, **Mensagens**, **Como fazer o Evangelho no Lar**, **Mensagens de Apoio**, **Roteiro**, **Meu Evangelho**, **Configurações**, **Sobre** e **Outros apps** (MathAcs, SSena, PCF, DinoGames).
- Topo: data e hora (relógio que se atualiza; no modo TV, relógio grande no canto), instalar como app, limpar cache e carregar a versão atual, tema claro/escuro e efeito lanterna.
- Aviso de nova versão e letreiro. No rodapé, o cartão **Visitantes** junta o contador de acessos e o quadro de visitantes por país (Flag Counter, com o link *Ver todos os países e estatísticas*); os dois só aparecem e só contam no site publicado (abrir o arquivo no computador não conta visita).
- Um link como `index.html#cap12-5` abre direto aquela leitura.

## Rodar localmente e nova versão
```
npm start                 # ou: node server.js  ->  http://localhost:8080
npm run versao            # 1.000 -> 1.001: rodapé, cache do PWA, ?v= dos arquivos e este LEIA-ME
```

## Publicar
Cada `git push` no `main` atualiza os dois endereços:

- **GitHub Pages** — `https://antoninocs1.github.io/EvangLar/`. Ative em *Settings → Pages → Deploy from a branch → main / (root)*.
- **Vercel** — `https://evanglar1.vercel.app/`. Projeto ligado ao repositório em *Settings → Git*; em *Build and Deployment*, **Framework Preset: Other**, sem comando de build e com a raiz (`./`) como pasta. (Com o preset *Node*, detectado por causa do `package.json`, o site dá 404.)

Os dados do navegador (favoritos, histórico, lembrete) ficam em cada endereço e não passam de um para o outro.

## Estrutura
```
index.html              # páginas: leitura, como fazer, roteiro, meu evangelho, sobre
manifest.webmanifest    # PWA
sw.js                   # modo offline (aumente CACHE_VERSION a cada nova versão)
hub/hub.css             # estilos (menu lateral + leitura + mensagens), tema claro/escuro
hub/hub.js              # menu, páginas, tema, instalar como app, botão Início
hub/config.js           # página Configurações, fundo da hora do dia, transições, cópia de segurança
hub/util.js             # funções usadas por vários módulos (dados guardados, sorteio, data, atalhos, baixar arquivo)
hub/icons.js            # ícones SVG e logo
hub/leitura.js          # sorteio e exibição das leituras do Evangelho
hub/mensagens.js        # quadros de mensagens: Minutos de Sabedoria e Vida Feliz
hub/frases.js           # quadro do Novo testamento e das frases impulsionadoras (lista de escolha, links antigos)
hub/busca.js            # caixa de busca
hub/acoes.js            # ouvir, favoritar, compartilhar, copiar; modo TV e tela sempre acesa
hub/oracoes.js          # orações: listas de escolha, sugestões em abas, busca de orações, oração conforme a hora
hub/roteiro.js          # roteiro guiado: passos, cronômetro, perguntas, anotações, minuto de silêncio
hub/meu.js              # página Meu Evangelho (favoritos, histórico, calendário, lembrete)
hub/progresso.js        # trechos e mensagens lidos, Continuar o livro e mapas
dados/oracoes.js        # textos das orações, mensagens, poemas e salmos
dados/roteiro.js        # textos dos passos do roteiro
dados/apoio.js          # textos da página Mensagens de Apoio
dados/evangelho.js      # o livro dividido (capítulo → subtema → mensagem por autor → parágrafos)
dados/evangile.js       # o original francês (3ª edição, 1866): capítulo → número do item → parágrafos
dados/gospel.js         # tradução inglesa (IA, a partir do francês), mesma estrutura
dados/vangelo.js        # tradução italiana (IA, a partir do francês), mesma estrutura
dados/evangelio.js      # edição em espanhol (PDF com OCR, sem revisão), mesma estrutura
dados/perguntas.js      # perguntas para conversar, por capítulo (passo Comentários)
dados/mensagens.js      # 288 mensagens de Minutos de Sabedoria e 200 de Vida Feliz
dados/frases.js         # 169 mensagens do Novo testamento (104 falas de Jesus e 65 outras passagens) e 91 frases impulsionadoras
assets/                 # logo (evanglar.svg) e ícones PNG do PWA
ferramentas/            # scripts que geram os dados e os ícones
```

## Como gerar os dados de novo (opcional)
Evangelho — Python 3, `pdfplumber` (pip) e `pdftotext` (Poppler):
```
pdftotext -bbox-layout livro.pdf bbox.html
python ferramentas/lines.py livro.pdf lines.json
python ferramentas/merge.py bbox.html lines.json merged.json
python ferramentas/build.py merged.json dados/evangelho.js
node ferramentas/junta.js dados/evangelho.js   # junta parágrafos quebrados no meio da frase
```
Original em francês — `pdftotext` (Poppler), a partir do PDF da Union Spirite Française et Francophone:
```
pdftotext -enc UTF-8 evangile.pdf evangile.txt
python ferramentas/frances.py evangile.txt dados/evangile.js   # usa dados/evangelho.js para casar os itens
```
Traduções inglesa e italiana — uma parte por capítulo em `ferramentas/ingles/*.json` e `ferramentas/italiano/*.json`, conferidas com o francês (mesmos itens, parágrafos e títulos). A edição espanhola (`ferramentas/espanol/*.json`, extraída de um PDF com `pdftotext`) não é tradução do francês: só os itens e os títulos são conferidos, e os parágrafos podem estar divididos de outro jeito:
```
node ferramentas/traducao.js partes PASTA   # exporta as partes em francês para traduzir
node ferramentas/traducao.js en             # confere as partes e grava dados/gospel.js
node ferramentas/traducao.js it             # confere as partes e grava dados/vangelo.js
node ferramentas/traducao.js es             # confere as partes e grava dados/evangelio.js
```
Mensagens — Node.js, a partir do widget de mensagens aleatórias do WordPress:
```
node ferramentas/mensagens.js "widget.txt" dados/mensagens.js   # uma mensagem por linha, agrupadas por livro
node ferramentas/mensagens.js --formatar dados/mensagens.js   # só reorganiza o arquivo existente
```
Ícones — Python com Pillow: `python ferramentas/icones.py assets/icons`

## Fontes
- *O Evangelho Segundo o Espiritismo* — Allan Kardec. Tradução de Guillon Ribeiro (FEB), versão digital de Ery Lopes (2007).
- *L’Évangile selon le Spiritisme* — Allan Kardec, 3ª edição (1866), domínio público. Texto digital da Union Spirite Française et Francophone.
- *El Evangelio según el Espiritismo* — Allan Kardec. Edición en lengua española (Editorial Barcelona), texto obtenido por reconocimiento óptico (OCR) de um PDF, sem revisão.
- *Minutos de Sabedoria* — C. Torres Pastorino.
- *Vida Feliz* — Joanna de Ângelis (Espírito), psicografia de Divaldo Pereira Franco.
