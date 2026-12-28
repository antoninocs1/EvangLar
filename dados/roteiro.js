// EvangLar — textos da página Roteiro: os passos do Evangelho no Lar, da preparação ao encerramento (HTML).
// Carregado antes de hub/. O funcionamento (passos, cronômetro, anotações, silêncio) fica em hub/roteiro.js,
// e as orações das listas vêm de dados/oracoes.js. Não use crase nem barra invertida dentro dos textos.
document.getElementById("page-roteiro").innerHTML = `
    <h1>Roteiro do Evangelho no Lar</h1>
    <p class="info">Sigam os passos com calma. O cronômetro é só uma referência: o encontro costuma durar de 30 minutos a 1 hora.</p>

    <div class="roteiro-barra">
        <span id="rotPasso">Passo 1 de 8</span>
        <span class="cronometro" id="rotCronometro">
            <!-- anel que vai se fechando até a duração prevista (Configurações) -->
            <svg class="anel" viewBox="0 0 36 36" aria-hidden="true"><circle class="anel-fundo" cx="18" cy="18" r="15.9155"/><circle class="anel-prog" id="rotAnel" cx="18" cy="18" r="15.9155" pathLength="100"/></svg>
            <span data-icon="clock"></span> <span id="rotTempo">00:00</span><small class="anel-meta" id="rotMeta"></small>
        </span>
        <div class="rot-controles" role="group" aria-label="Controles do roteiro">
            <button type="button" id="rotVoltar" title="Voltar ao passo anterior" aria-label="Voltar ao passo anterior"><span data-icon="skipBack"></span></button>
            <button type="button" id="rotCrono" class="principal" title="Iniciar o cronômetro" aria-label="Iniciar o cronômetro"></button>
            <button type="button" id="rotAdiantar" title="Adiantar para o próximo passo" aria-label="Adiantar para o próximo passo"><span data-icon="skipForward"></span></button>
            <button type="button" id="rotParar" title="Parar e zerar o cronômetro" aria-label="Parar e zerar o cronômetro"><span data-icon="stop"></span></button>
        </div>
    </div>
    <ol class="roteiro-pontos" id="rotPontos" aria-label="Passos"></ol>

    <article class="passo" data-curto="Preparação">
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Preparação</h2>
        <p>Escolham um lugar tranquilo da casa. Desliguem a televisão e silenciem os celulares.</p>
        <p>Se quiserem, coloquem sobre a mesa uma jarra ou copos com água, para ser fluidificada pelos Amigos Espirituais durante o encontro.</p>
        <p>Quando todos estiverem sentados e em silêncio, toquem em <strong>▶ Iniciar</strong> (acima da linha dos passos) para o cronômetro começar a contar. Ele só começa quando vocês pedirem: dá para consultar os passos à vontade.</p>
        <label class="campo-nota nao-ler" for="rotParticipantes"><span>Quem participa hoje <small>(opcional)</small></span>
            <input type="text" id="rotParticipantes" autocomplete="off" placeholder="Ex.: Ana, João e a vovó">
        </label>
    </article>

    <article class="passo" data-curto="Prece inicial" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Prece inicial</h2>
        <p>Uma pessoa faz a prece, em voz alta, com as próprias palavras ou com uma destas sugestões:</p>
        <div class="abas-prece" data-abas="Sugestões de prece inicial">
            <blockquote class="evangelho" data-aba="1" data-titulo="Prece inicial (sugestão 1)">
                <p>Deus, nosso Pai, antes de tudo, nós vos agradecemos pelo vosso amor e pela vossa bondade infinita. Agradecemos a Jesus, nosso Mestre e Amigo, pelos seus ensinamentos e pelo seu exemplo. E agradecemos pela vida, pela nossa família e por mais esta oportunidade de nos reunirmos em nosso lar.</p>
                <p>Pedimos o amparo dos Bons Espíritos para este momento de estudo e de paz. Afastai de nós as preocupações do dia e abri os nossos corações aos ensinamentos do Evangelho. Que a vossa luz envolva esta casa e todos os que nela vivem. Assim seja.</p>
                <p class="ref">Sugestão de prece do EvangLar.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="2" data-titulo="Prece inicial (sugestão 2)">
                <p>Senhor Jesus, abençoa-nos neste instante em que estamos reunidos em Teu nome!</p>
                <p>Visita o nosso lar, para que a Tua luz nos envolva e possamos nos fortalecer para aprender a viver os Teus ensinamentos, que agora vamos estudar.</p>
                <p>Inclina-nos para o bem de que necessitamos e faze-nos conhecer os Teus desígnios, a fim de que abracemos na vida o que for melhor para nós.</p>
                <p>Assim seja.</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="3" data-titulo="Prece inicial (sugestão 3)">
                <p>Pai de amor e bondade, rogamos, neste instante, que a Tua luz nos envolva, para que possamos entender, sentir e, assim, agir conforme a Tua vontade, trazida por Jesus, nosso Mestre maior.</p>
                <p>Faze desta casa uma morada da Tua presença. Por meio dos nossos pensamentos, ajuda-nos a amar mais, ensina-nos a servir, instrui-nos no serviço do bem e levanta-nos para prosseguir e perseverar sempre.</p>
                <p>Envolvidos na Tua paz, pedimos permissão para iniciar o Evangelho de hoje. Graças a Deus!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="4" data-titulo="Prece inicial (sugestão 4)">
                <p>Jesus, Mestre amado, abençoa-nos neste instante em que nos reunimos em Teu nome!</p>
                <p>Já entendemos que necessitamos conhecer e viver a Tua mensagem, para que possamos afastar a dor do nosso caminho.</p>
                <p>A nossa alma precisa estudar para aprender a amar, tanto quanto o nosso corpo necessita respirar e nutrir-se para viver.</p>
                <p>Ajuda-nos para que a nossa fé cresça e se expresse em ação permanente no bem.</p>
                <p>Envolve este lar (esta casa) na Tua luz, para que possamos, finalmente, entender e respeitar a vontade de Deus! Assim seja.</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="5" data-titulo="Prece inicial (sugestão 5)">
                <p>Pai amoroso, justo e bom, neste instante nos reunimos em nome de Jesus para que, pelo estudo da Tua mensagem de amor e luz, possamos aprender a nos aproximar de Ti!</p>
                <p>Hoje já sabemos que Jesus é o caminho para nos reencontrarmos Contigo, Senhor, e o porto seguro para todos nós! Envolve o nosso lar na Tua proteção e concede-nos o amparo necessário, para que possamos renovar os nossos pensamentos, sentimentos e ações e, finalmente, conquistar a paz. Graças a Deus!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="6" data-titulo="Prece inicial (sugestão 6)">
                <p>Pai nosso! Criador nosso! Senhor da vida!</p>
                <p>Abençoa o nosso lar (esta casa) neste momento em que nos reunimos para lembrar e estudar a mensagem de Jesus!</p>
                <p>Necessitamos da Tua proteção para que possamos renovar a nossa vida e aprender com Jesus a fazer brilhar a nossa luz!</p>
                <p>Ampara-nos para que, finalmente, tenhamos a sabedoria necessária para entender a Tua vontade e viver as Tuas leis! Que a presença amorosa de Jesus acalme o nosso coração e tranquilize a nossa mente! Assim seja!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="7" data-titulo="Prece inicial (sugestão 7)">
                <p>Mestre Jesus, estamos reunidos em Teu nome para Te pedir que abençoes este lar.</p>
                <p>Desperta a nossa consciência, para que tenhamos paz no coração, leveza nos pensamentos e amor para suavizar a caminhada. Lembramos, neste instante, a prece que nos deixaste: <a href="#roteiro" class="ir-oracao" data-oracao="pai-nosso">Pai Nosso...</a></p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
        </div>
        <p class="rot-sub">Ou, se preferirem, uma destas orações:</p>
        <label class="oracao-escolha"><span>Oração</span>
            <select class="sel-oracao" aria-label="Orações para a prece inicial"><option value="">— Escolha uma oração —</option></select>
        </label>
        <div class="oracao-escolhida" aria-live="polite" hidden></div>
        <!-- textos das orações (só a fonte: aparecem pela lista acima, na prece final e na tela inicial) -->
        <div class="oracoes" id="oracoes" hidden></div>
    </article>

    <article class="passo" data-curto="Leitura" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Leitura do Evangelho</h2>
        <p>Leitura de hoje: <strong id="rotLeitura">—</strong></p>
        <p class="info nao-ler" id="rotLeituraSub"></p>
        <p>Uma pessoa lê em voz alta, devagar, enquanto os outros acompanham. Também é possível usar o botão de ouvir no canto da leitura.</p>
        <div class="botoes-linha nao-ler">
            <button type="button" class="principal" data-rot="abrir-leitura">Abrir a leitura</button>
            <button type="button" data-rot="nova-leitura">↻ Nova leitura</button>
            <button type="button" data-rot="continuar-livro"><span data-icon="book"></span> Continuar o livro</button>
        </div>
    </article>

    <article class="passo" data-curto="Comentários" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Comentários</h2>
        <p>Conversem sobre o trecho lido, com simplicidade, buscando o ensino moral. Todos podem falar, inclusive as crianças.</p>
        <h3 class="rot-perg-titulo">Perguntas para conversar</h3>
        <ul id="rotPerguntas">
            <li>O que este trecho nos ensina?</li>
            <li>Já vivemos alguma situação parecida?</li>
            <li>O que podemos pôr em prática nesta semana, aqui em casa?</li>
        </ul>
        <div class="botoes-linha nao-ler">
            <button type="button" id="rotOutrasPerguntas">↻ Outras perguntas</button>
        </div>
        <label class="campo-nota nao-ler" for="rotReflexao"><span>O que refletimos <small>(opcional; vai para o histórico ao concluir)</small></span>
            <textarea id="rotReflexao" rows="3"></textarea>
        </label>
    </article>

    <article class="passo" data-curto="Mensagem" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Mensagem para refletir</h2>
        <p>Leiam uma das mensagens abaixo, ou as duas.</p>
        <blockquote class="evangelho" id="rotMsg-minutos">
            <p class="rot-msg-texto"></p>
            <p class="ref rot-msg-ref"></p>
        </blockquote>
        <blockquote class="evangelho" id="rotMsg-vidafeliz">
            <p class="rot-msg-texto"></p>
            <p class="ref rot-msg-ref"></p>
        </blockquote>
        <div class="botoes-linha nao-ler">
            <button type="button" data-rot="msg-minutos">↻ Outra de Minutos de Sabedoria</button>
            <button type="button" data-rot="msg-vidafeliz">↻ Outra de Vida Feliz</button>
        </div>
    </article>

    <article class="passo" data-curto="Vibrações" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Vibrações</h2>
        <div class="abas-prece" data-abas="Sugestões de vibrações">
            <blockquote class="evangelho" data-aba="1" data-titulo="Vibrações (sugestão 1)">
                <p>Em silêncio, de olhos fechados, mentalizemos e vibremos:</p>
                <ul>
                    <li>pela harmonia do nosso lar e de todos os que nele vivem;</li>
                    <li>pelos familiares e amigos, encarnados e desencarnados;</li>
                    <li>pelos doentes do corpo e da alma, nos hospitais e nos lares;</li>
                    <li>pelos que passam fome, frio e solidão;</li>
                    <li>pelos governantes e pela paz entre os povos;</li>
                    <li>pelas Casas Espíritas e por todos os que trabalham no bem.</li>
                </ul>
                <p class="ref">Sugestão de vibrações do EvangLar.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="2" data-titulo="Vibrações (sugestão 2)">
                <p>Vamos agora direcionar as nossas vibrações, lembrando que vibrar é emitir sentimentos e pensamentos de amor, tranquilidade, fraternidade e paz. Vibrar é amar em pensamento; é doar amor por meio do nosso pensamento.</p>
                <p>Vamos vibrar para que haja paz, fraternidade e equilíbrio em toda a humanidade. Vamos vibrar pela expansão e pela vivência da mensagem de Jesus em todos os lares. Vamos vibrar pelo nosso lar, envolvendo a nossa família em vibrações de amor, harmonia, união e muita paz.</p>
                <p class="ref">Texto adaptado de: FEESP — Federação Espírita do Estado de São Paulo.</p>
            </blockquote>
        </div>
        <p class="rot-nomes" id="rotNomesLidos" hidden></p>
        <label class="campo-nota nao-ler" for="rotNomes"><span>Por quem vamos orar <small>(opcional; os nomes ficam aqui para os próximos encontros)</small></span>
            <textarea id="rotNomes" rows="2" placeholder="Um nome por linha ou separados por vírgula"></textarea>
        </label>
        <p class="rot-sub"><strong>Obs.:</strong> Uma pessoa conduz as vibrações, com as próprias palavras ou com uma das sugestões acima.</p>
        <div class="botoes-linha nao-ler">
            <button type="button" id="rotSilencio">Iniciar 1 minuto de silêncio</button>
        </div>
    </article>

    <article class="passo" data-curto="Prece final" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Prece final</h2>
        <p>Uma pessoa encerra com uma prece de agradecimento, com as próprias palavras ou com uma destas sugestões:</p>
        <div class="abas-prece" data-abas="Sugestões de prece final">
            <blockquote class="evangelho" data-aba="1" data-titulo="Prece final (sugestão 1)">
                <p>Deus, nosso Pai, antes de tudo, nós vos agradecemos de coração por este encontro e pela paz que sentimos. Agradecemos a Jesus, nosso Mestre e Amigo, pelos ensinamentos recebidos. Agradecemos pela vida, pela nossa família e aos Amigos Espirituais que estiveram conosco.</p>
                <p>Pedimos que esta água seja fluidificada, para o bem do corpo e da alma de quem a beber. Que a harmonia permaneça em nosso lar durante toda a semana e que saibamos viver o que aprendemos hoje.</p>
                <p>Que o Senhor nos abençoe, faça morada na intimidade do nosso coração e reine na profundeza de nossa consciência. Assim seja.</p>
                <p class="ref">Sugestão de prece do EvangLar.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="2" data-titulo="Prece final (sugestão 2)">
                <p>Obrigado(a), Pai, por estes instantes de harmonia.</p>
                <p>Estamos aprendendo, com o Evangelho de Jesus, a cumprir os nossos deveres com alegria. Ajuda-nos a manter o pensamento vigilante durante toda esta semana. Despedimo-nos na Tua paz.</p>
                <p>Na próxima semana, no mesmo horário, estaremos aqui reunidos para mais um aprendizado. Graças a Deus!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="3" data-titulo="Prece final (sugestão 3)">
                <p>E assim, com a alma envolvida na paz destes momentos, agradecemos profundamente a Jesus pela Sua visita de amor e sabedoria!</p>
                <p>Que possamos aproveitar as reflexões de hoje para melhorar os nossos relacionamentos e a nossa vida.</p>
                <p>Que sejamos, onde estivermos, instrumentos da paz, e que Deus abençoe a nossa família e nos fortaleça, para que o nosso lar seja de paz e união! Assim seja! Graças a Deus!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="4" data-titulo="Prece final (sugestão 4)">
                <p>Obrigado(a), Pai, por estes momentos de paz!</p>
                <p>Que o amor seja a tônica da nossa vida, sabendo que a melhor maneira de agradecer é servir no bem.</p>
                <p>Lembramos, neste instante, a prece que Jesus nos deixou: <a href="#roteiro" class="ir-oracao" data-oracao="pai-nosso">Pai Nosso...</a></p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="5" data-titulo="Prece final (sugestão 5)">
                <p>Agradecemos-Te, Jesus, a Tua visita de amor ao nosso lar.</p>
                <p>Aqui nos situaste por amor, para que aprendamos a servir ao próximo, servindo a nós mesmos.</p>
                <p>Inspira-nos resoluções elevadas, a fim de que a correção no desempenho dos nossos deveres nos faça mais felizes e mais úteis.</p>
                <p>Não permitas, Jesus amado, que venhamos a esquecer as nossas obrigações perante os Teus ensinamentos, e abençoa-nos, hoje e sempre. Assim seja!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="6" data-titulo="Prece final (sugestão 6)">
                <p>Senhor Jesus, agradecemos as bênçãos desta hora e rogamos-Te forças para fixar as Tuas lições sublimes em nossa própria conduta.</p>
                <p>Ajuda-nos, Mestre, a cumprir a Tua vontade. Que possamos, cada vez mais, entender e valorizar o lar em que Deus nos colocou e compreender a importância de amar e perdoar sempre. Assim seja!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
            <blockquote class="evangelho" data-aba="7" data-titulo="Prece final (sugestão 7)">
                <p>Senhor Jesus, estamos aprendendo Contigo que a Terra é a nossa escola e a dor, a nossa lição.</p>
                <p>Ampara-nos, para que tenhamos paciência e o aprendizado não se perca, pois o fardo das provas corresponde sempre às nossas forças.</p>
                <p>Amado Jesus, procurando-Te na luz divina do Evangelho que nos deixaste, queremos ser mais úteis. Agradecemos, Senhor, o amparo que nos dispensas e contamos com o Teu auxílio para que sejamos, amanhã, melhores do que hoje. Assim seja!</p>
                <p class="ref">Texto adaptado de: MILLANO, Vera Cristina de Oliveira. <em>Evangelho no Lar: nosso encontro com a paz</em>. São Paulo: Edições FEESP, 2013.</p>
            </blockquote>
        </div>
        <p class="rot-sub">Ou encerrem com uma destas orações:</p>
        <!-- as mesmas orações da prece inicial (#oracoes) -->
        <label class="oracao-escolha"><span>Oração</span>
            <select class="sel-oracao" aria-label="Orações para a prece final"><option value="">— Escolha uma oração —</option></select>
        </label>
        <div class="oracao-escolhida" aria-live="polite" hidden></div>
    </article>

    <article class="passo" data-curto="Encerramento" hidden>
        <div class="acoes" data-acoes="passo" data-botoes="ouvir"></div>
        <h2>Encerramento</h2>
        <p>Bebam a água fluidificada e combinem o dia do próximo encontro.</p>
        <p class="info" id="rotResumo"></p>
        <div class="botoes-linha nao-ler">
            <button type="button" class="principal" id="rotConcluir"><span data-icon="check"></span> Concluir e registrar no histórico</button>
            <button type="button" class="discreto" id="rotRecomecar">Recomeçar o roteiro</button>
        </div>
    </article>

    <div class="roteiro-nav">
        <button type="button" id="rotAnt"><span data-icon="setaEsq"></span> Anterior</button>
        <button type="button" class="principal" id="rotProx">Próximo <span data-icon="setaDir"></span></button>
    </div>
`;
