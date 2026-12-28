// EvangLar — textos das orações, mensagens, poemas e salmos (HTML). Para incluir uma oração, copie um <details> inteiro.
// Carregado depois de dados/roteiro.js e antes de hub/. O funcionamento (listas, busca, botões) fica em hub/oracoes.js.
// Não use crase nem barra invertida dentro dos textos.

// Orações do roteiro: aparecem nas listas da prece inicial, da prece final e da tela inicial.
document.getElementById("oracoes").innerHTML = `
    <details class="pai-nosso" data-oracao="pai-nosso">
        <summary>Pai Nosso</summary>
        <p>Pai Nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.</p>
        <p class="ref">Oração ensinada por Jesus — Mateus, 6:9-13 e Lucas, 11:2-4.</p>
    </details>
    <details class="pai-nosso">
        <summary>Ave Maria</summary>
        <p>Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.</p>
        <p class="ref">Oração tradicional, a partir de Lucas, 1:28 e 1:42.</p>
    </details>
    <details class="pai-nosso poema">
        <summary>Prece de Cáritas</summary>
        <p>Deus nosso Pai,<br>
           que Sois todo poder e bondade,<br>
           dai força àqueles que passam pela provação,<br>
           dai luz àqueles que procuram a verdade,<br>
           e ponde no coração do homem a compaixão e a caridade.</p>
        <p>Deus,<br>
           dai ao viajante a estrela Guia,<br>
           ao aflito a consolação,<br>
           ao doente o repouso.</p>
        <p>Pai,<br>
           dai ao culpado o arrependimento,<br>
           ao espírito, a verdade,<br>
           à criança o guia,<br>
           ao órfão, o pai.<br>
           Que a vossa bondade se estenda sobre tudo que criastes.<br>
           Piedade, Senhor, para aqueles que não Vos conhecem, e<br>
           esperança para aqueles que sofrem.<br>
           Que a Vossa bondade permita aos espíritos consoladores derramarem por toda a parte a paz, a esperança e a fé.</p>
        <p>Deus,<br>
           um raio, uma faísca do Vosso divino amor pode abrasar (iluminar) a Terra, deixai-nos beber na fonte dessa bondade fecunda e infinita, e todas as lágrimas secarão, todas as dores acalmar-se-ão.<br>
           Um só coração, um só pensamento subirá até Vós,<br>
           como um grito de reconhecimento e de amor.<br>
           Como Moisés sobre a montanha,<br>
           nós Vos esperamos com os braços abertos.<br>
           Oh! bondade, Oh! Poder, Oh! beleza, Oh! perfeição,<br>
           queremos de alguma sorte merecer Vossa misericórdia.</p>
        <p>Deus,<br>
           Dai-nos a força no progresso de subir até Vós,<br>
           Dai-nos a caridade pura,<br>
           Dai-nos a fé e a razão,<br>
           Dai-nos a simplicidade que fará de nossas almas<br>
           O espelho onde refletirá um dia a Vossa Santíssima imagem.<br>
           Que assim seja!</p>
        <p class="ref">Prece de Cáritas — recebida pela médium Madame W. Krell, em Bordeaux (França), em 25 de dezembro de 1873.</p>
    </details>
    <details class="pai-nosso poema">
        <summary>Oração de São Francisco</summary>
        <p>Senhor! fazei-me instrumento de vossa paz.<br>
           Onde houver ódio, que eu leve o amor.<br>
           Onde houver ofensa, que eu leve o perdão.<br>
           Onde houver discórdia, que eu leve a união.<br>
           Onde houver dúvida, que eu leve a fé.<br>
           Onde houver erro, que eu leve a verdade.<br>
           Onde houver desespero, que eu leve a esperança.<br>
           Onde houver tristeza, que eu leve a alegria.<br>
           Onde houver trevas, que eu leve a luz.</p>
        <p>Ó Mestre! fazei que eu procure mais<br>
           Consolar que ser consolado;<br>
           Compreender, que ser compreendido;<br>
           Amar, que ser amado.<br>
           Pois é dando que se recebe,<br>
           é perdoando que se é perdoado,<br>
           e é morrendo que se vive<br>
           para a vida eterna!...</p>
        <p class="ref">Atribuída a São Francisco de Assis.</p>
    </details>
    <details class="pai-nosso poema">
        <summary>Pai Nosso <small>(José Silvério Horta - Parnaso de Além-Túmulo - Francisco Cândido Xavier)</small></summary>
        <p>Pai Nosso que estais nos Céus<br>
           Na luz dos sóis infinitos,<br>
           Pai de todos os aflitos<br>
           Neste mundo de escarcéus.</p>
        <p>Santificado Senhor,<br>
           Seja o teu nome sublime,<br>
           Que em todo Universo exprime<br>
           Concórdia, ternura e amor.</p>
        <p>Venha ao nosso coração,<br>
           O teu reino de bondade,<br>
           De paz e de claridade<br>
           Na estrada redenção.</p>
        <p>Cumpra-se o teu mandamento<br>
           Que não vacila e nem erra,<br>
           Nos Céus como em toda a Terra<br>
           De luta e de sofrimento.</p>
        <p>Evita-nos todo o mal,<br>
           Dá-nos o pão no caminho,<br>
           Feito de luz, no carinho<br>
           Do pão espiritual.</p>
        <p>Perdoa-nos, meu Senhor,<br>
           Os débitos tenebrosos,<br>
           De passados escabrosos,<br>
           De iniquidade e de dor.</p>
        <p>Auxilia-nos também,<br>
           Nos sentimentos cristãos,<br>
           A amar nossos irmãos<br>
           Que vivem longe do bem.</p>
        <p>Com a proteção de Jesus<br>
           Livra a nossa alma do erro,<br>
           Neste mundo de desterro,<br>
           Distante da Vossa luz.</p>
        <p>Que a nossa ideal igreja,<br>
           Seja o altar da caridade,<br>
           Onde se faça a vontade<br>
           Do Vosso Amor… Assim seja</p>
        <p class="ref">Francisco Cândido Xavier, <em>Parnaso de Além-Túmulo</em>, pelo Espírito Monsenhor José Silvério Horta.</p>
    </details>
    <details class="pai-nosso poema">
        <summary>Ave Maria <small>(Amaral Ornellas - Parnaso de Além-Túmulo - Francisco Cândido Xavier)</small></summary>
        <p>Ave Maria! Senhora<br>
           Do Amor que ampara e redime,<br>
           Ai do mundo se não fora<br>
           A vossa missão sublime!</p>
        <p>Cheia de graça e bondade,<br>
           É por vós que conhecemos<br>
           A eterna revelação<br>
           Da vida em seus dons supremos.</p>
        <p>O Senhor sempre é convosco,<br>
           Mensageira da ternura,<br>
           Providência dos que choram<br>
           Nas sombras da desventura.</p>
        <p>Bendita sois vós, Rainha!<br>
           Estrela da Humanidade,<br>
           Rosa mística da fé,<br>
           Lírio puro da humildade!</p>
        <p>Entre as mulheres sois vós<br>
           A Mãe das mães desvalidas,<br>
           Nossa porta de esperança,<br>
           E Anjo de nossas vidas!</p>
        <p>Bendito o fruto imortal<br>
           Da vossa missão de luz,<br>
           Desde a paz da Manjedoura,<br>
           As dores, além da Cruz.</p>
        <p>Assim seja para sempre,<br>
           Oh! Divina Soberana,<br>
           Refúgio dos que padecem<br>
           Nas dores da luta humana.</p>
        <p>Ave Maria! Senhora<br>
           Do Amor que ampara e redime,<br>
           Ai do mundo se não fora<br>
           A vossa missão sublime!</p>
        <p class="ref">Francisco Cândido Xavier, <em>Parnaso de Além-Túmulo</em>, pelo Espírito Amaral Ornellas.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary data-artigo="">Maria <small>(Auta de Souza - Parnaso de Além-Túmulo - Francisco Cândido Xavier)</small></summary>
        <p>Toda a expressão de ternura<br>
           Do mundo de provação,<br>
           Nos Céus ditosos procura<br>
           A sua excelsa afeição.</p>
        <p>Consolo das mães piedosas,<br>
           Cheias de mágoa e de pranto,<br>
           Sobre quem atira as rosas<br>
           Do seu Amor sacrossanto.</p>
        <p>Ninguém diz, ninguém traduz<br>
           Essa visão da Harmonia,<br>
           Visão de paz e de luz,<br>
           Paz dos Céus! Ave-Maria!</p>
        <p class="ref">Francisco Cândido Xavier, <em>Parnaso de Além-Túmulo</em>, pelo Espírito Auta de Souza.</p>
    </details>
    <details class="pai-nosso" data-grupo="Mensagens e poemas">
        <summary data-artigo="a prece">Confia Sempre <small>(Meimei - Cartas do Coração - Francisco Cândido Xavier)</small></summary>
        <p>Não percas a tua fé entre as sombras do mundo.</p>
        <p>Ainda que os teus pés estejam sangrando, segue para a frente, erguendo-a por luz celeste, acima de ti mesmo.</p>
        <p>Crê e batalha.</p>
        <p>Esforça-te no bem e espera com paciência.</p>
        <p>Tudo passa e tudo se renova na Terra, mas o que vem do céu permanecerá.</p>
        <p>De todos os infelizes, os mais desditosos são os que perderam a confiança em Deus e em si mesmos, porque o maior infortúnio é sofrer a privação da fé e prosseguir vivendo.</p>
        <p>Eleva, pois, o teu olhar e caminha.</p>
        <p>Luta e serve.</p>
        <p>Aprende e adianta-te.</p>
        <p>Brilha a alvorada além da noite.</p>
        <p>Hoje é possível que a tempestade te amarfanhe o coração e te atormente o ideal, aguilhoando-te com aflição ou ameaçando-te com a morte…</p>
        <p>Não te esqueças, porém, de que amanhã será outro dia.</p>
        <p class="ref">Francisco Cândido Xavier, <em>Cartas do Coração</em>, pelo Espírito Meimei.</p>
    </details>
`;

// Orações que aparecem só na lista da tela inicial.
document.getElementById("oracoesExtras").innerHTML = `
    <details class="pai-nosso">
        <summary>Oração da Manhã</summary>
            <p>Senhor, no silêncio deste dia que amanhece, venho pedir-Te saúde, força, sabedoria, paz.</p>
            <p>Quero olhar hoje o mundo com olhos cheios de amor, ser paciente, compreensivo, justo, prudente.</p>
            <p>Quero ver, além das aparências, teus filhos, como Tu os vês, e assim não ver senão o bem em cada um.</p>
            <p>Fecha meus ouvidos a toda a calúnia.</p>
            <p>Guarda minha língua de toda a maldade.</p>
            <p>Que só de bênçãos viva o meu espírito.</p>
            <p>Que eu seja tão bondoso e alegre, que todos quantos se aproximarem de mim, sintam a Tua presença.</p>
            <p>Senhor, reveste-me interiormente da Tua beleza, e que, no decurso deste dia, eu Te revele a todos.</p>
            <p>Amém.</p>
            <p class="ref">Autor desconhecido.</p>
    </details>
    <details class="pai-nosso">
        <summary>Oração da Noite</summary>
            <p>Senhor, no silêncio desta noite que chega, venho agradecer-Te por mais este dia.</p>
            <p>Obrigado pelo ar que respiro, pelo alimento, pelas pequenas alegrias e pelos livramentos que eu vi e não vi.</p>
            <p>Agradeço pela força que me sustentou e pelas pessoas que colocaste em meu caminho.</p>
            <p>Se hoje faltei com a paciência, com a bondade ou com a justiça, perdoa-me, e ajuda-me a perdoar a quem me ofendeu.</p>
            <p>Acalma minha mente e meu coração. Afasta de mim toda preocupação, todo medo, ansiedade e angústia.</p>
            <p>Abençoa os que amo, os que sofrem e os que ainda não me compreendem.</p>
            <p>Enquanto o corpo repousa, que meu espírito, amparado pelos bons Espíritos, se eleve até Ti.</p>
            <p>Concede-me um sono tranquilo e reparador, e renova minhas forças para o dia de amanhã.</p>
            <p>Em nome de Jesus, Amém.</p>
            <p class="ref">Autor desconhecido (adaptação).</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Vencerás <small>(Emmanuel - Astronautas do Além - Francisco Cândido Xavier)</small></summary>
            <p>Não desanimes.<br>
               Persiste mais um tanto.<br>
               Não cultives pessimismo.<br>
               Centraliza-te no bem a fazer.<br>
               Esquece as sugestões do medo destrutivo.<br>
               Segue adiante, mesmo varando a sombra dos próprios erros.</p>
            <p>Avança, ainda que seja por entre lágrimas.<br>
               Trabalha constantemente.<br>
               Edifica sempre.<br>
               Não consintas que o gelo do desencanto te entorpeça o coração.<br>
               Não te impressiones à dificuldade.<br>
               Convence-te de que a vitória espiritual é construção para o dia-a-dia.</p>
            <p>Não desistas da paciência.<br>
               Não creias em realização sem esforço.<br>
               Silêncio para a injúria.<br>
               Olvido para o mal.<br>
               Perdão às ofensas.<br>
               Recorda que os agressores são doentes.<br>
               Não permitas que os irmãos desequilibrados te destruam o trabalho ou te apaguem a esperança.<br>
               Não menosprezes o dever que a consciência te impõe.<br>
               Se te enganaste em algum trecho do caminho, reajusta a própria visão e procura o rumo certo.</p>
            <p>Não contes vantagens nem fracassos.<br>
               Estuda buscando aprender.<br>
               Não te voltes contra ninguém.<br>
               Não dramatizes provações ou problemas.<br>
               Conserva o hábito da oração para que se te faça luz na vida íntima.</p>
            <p>Resguarda-te em Deus e persevera no trabalho que Deus te confiou.<br>
               Ama sempre, fazendo pelos outros o melhor que possas realizar.<br>
               Age auxiliando.<br>
               Serve sem apego.<br>
               E assim vencerás.</p>
            <p class="ref">Francisco Cândido Xavier, <em>Astronautas do Além</em>, pelo Espírito Emmanuel.</p>
    </details>
    <details class="pai-nosso" data-grupo="Mensagens e poemas">
        <summary>Inteligência e Amor <small>(Emmanuel - Francisco Cândido Xavier)</small></summary>
            <p>Amigos, Jesus nos abençoe!</p>
            <p>A inteligência humana conseguirá atingir as maiores realizações:</p>
            <p>Poderá conhecer a estrutura de outros mundos;</p>
            <p>construir no piso dos mares;</p>
            <p>escalar os mais altos montes;</p>
            <p>interferir no código genético das criaturas;</p>
            <p>decifrar os segredos da vida cósmica;</p>
            <p>penetrar os domínios da mente e controlá-los;</p>
            <p>inventar os mais sofisticados aparelhos que propiciem o reconforto;</p>
            <p>criar estatutos para o relacionamento social e transformá-los, segundo as suas próprias conveniências;</p>
            <p>levantar arranha-céus ou materializar as mais arrojadas fantasias…</p>
            <p>Entretanto, nunca poderá alterar as leis fundamentais de Deus e nem viver sem amor.</p>
            <p class="ref">Mensagem de Emmanuel psicografada por Francisco Cândido Xavier no programa “Sexta Super Especial”, da TV Globo, em 23 de maio de 1980, às 21 horas, em homenagem a Chico Xavier: <em>Um Homem Chamado Amor</em>. O programa surgia como apoio e divulgação à campanha para indicação de Chico Xavier ao Prêmio Nobel da Paz.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Sempre com Jesus <small>(Auta de Souza - A Gentil Mensageira do Amor - Francisco Cândido Xavier)</small></summary>
            <p>Não te detenhas! Segue, alma querida,<br>
               Vara o próprio caminho em sombra e vento,<br>
               Resguarda o coração tranquilo e atento<br>
               E enriquece de amor o chão da vida.</p>
            <p>Não te amargure o temporal violento<br>
               Que invade a Terra em fúria desmedida,<br>
               De esperança a esperança e lida em lida,<br>
               Dissiparás a angústia e o sofrimento.</p>
            <p>Segue, plantando o bem por onde fores,<br>
               Deixando ao tempo o fel das próprias dores,<br>
               Por mais que a provação te envolva a estrada!…</p>
            <p>Além da imensa noite, espessa e fria,<br>
               Cristo é o Divino Sol do novo Dia,<br>
               Anunciando a Nova Madrugada!…</p>
            <p class="ref">Francisco Cândido Xavier, <em>A Gentil Mensageira do Amor</em>, pelo Espírito Auta de Souza.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Na noite de Natal <small>(João de Deus - Parnaso de Além-Túmulo - Francisco Cândido Xavier)</small></summary>
            <p>― Minha mãe, por que Jesus,<br>
               Cheio de amor e grandeza,<br>
               Preferiu nascer no mundo<br>
               Nos caminhos da pobreza?</p>
            <p>Por que não veio até nós,<br>
               Entre flores e alegrias,<br>
               Num berço todo enfeitado<br>
               De sedas e pedrarias?</p>
            <p>― Acredito, meu filhinho,<br>
               Que o Mestre da Caridade<br>
               Mostrou, em tudo e por tudo,<br>
               A luminosa humildade!...</p>
            <p>Às vezes, penso também<br>
               Nos trabalhos deste mundo,<br>
               Que a Manjedoura revela<br>
               Ensino bem mais profundo!</p>
            <p>E a pobre mãe de olhos fixos<br>
               Na luz do céu que sorria,<br>
               Concluiu com sentimento,<br>
               Em terna melancolia:</p>
            <p>― Por certo, Jesus ficou<br>
               Nas palhas, sem proteção,<br>
               Por não lhe abrirmos na Terra<br>
               As portas do coração.</p>
            <p class="ref">Francisco Cândido Xavier, <em>Parnaso de Além-Túmulo</em>, pelo Espírito João de Deus.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>A morte não é nada <small>(Henry Scott Holland)</small></summary>
            <p>A morte não é nada.<br>
               Eu somente passei<br>
               para o outro lado do Caminho.</p>
            <p>Eu sou eu, vocês são vocês.<br>
               O que eu era para vocês,<br>
               eu continuarei sendo.</p>
            <p>Me dêem o nome<br>
               que vocês sempre me deram,<br>
               falem comigo<br>
               como vocês sempre fizeram.</p>
            <p>Vocês continuam vivendo<br>
               no mundo das criaturas,<br>
               eu estou vivendo<br>
               no mundo do Criador.</p>
            <p>Não utilizem um tom solene<br>
               ou triste, continuem a rir<br>
               daquilo que nos fazia rir juntos.</p>
            <p>Rezem, sorriam, pensem em mim.<br>
               Rezem por mim.</p>
            <p>Que meu nome seja pronunciado<br>
               como sempre foi,<br>
               sem ênfase de nenhum tipo.<br>
               Sem nenhum traço de sombra<br>
               ou tristeza.</p>
            <p>A vida significa tudo<br>
               o que ela sempre significou,<br>
               o fio não foi cortado.<br>
               Porque eu estaria fora<br>
               de seus pensamentos,<br>
               agora que estou apenas fora<br>
               de suas vistas?</p>
            <p>Eu não estou longe,<br>
               apenas estou<br>
               do outro lado do Caminho…</p>
            <p>Você que aí ficou, siga em frente,<br>
               a vida continua, linda e bela<br>
               como sempre foi.</p>
            <p class="ref">Henry Scott Holland, a partir de um sermão de 1910; muitas vezes atribuída a Santo Agostinho.</p>
    </details>
    <details class="pai-nosso poema">
        <summary>Mantra para conexão com Deus</summary>
            <p>A luz de Deus me envolve;<br>
               O amor de Deus me cinge;<br>
               O poder de Deus me protege;<br>
               A presença de Deus zela por mim;<br>
               Onde quer que eu esteja, Deus está.<br>
               Meu coração não está inquieto, nem sinto medo quando me lembro que Deus está comigo.<br>
               Encaro o futuro com confiança, pois sei que estou protegido.<br>
               O Senhor é meu pastor, e nada me faltará.<br>
               Eu me refugio no meu santuário íntimo.<br>
               Aí estou salvo, seguro e sereno.</p>
            <p class="ref">Grupo Espírita Deus, Cristo e Caridade, <em>Caminhos para harmonia interior. Práticas para um viver melhor: mantrans e exercícios</em>. Salvador: O Grupo, 2009.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Procurando a verdade <small>(Casimiro Cunha - Cartas do Evangelho - Francisco Cândido Xavier)</small></summary>
            <p>Se buscas os bens do céu,<br>
               Leva o amor por companhia.<br>
               Sem amor, ninguém consegue<br>
               A luz da sabedoria.</p>
            <p>Dirás: – “E a razão do mundo?”<br>
               E eu te digo, em pensamento:<br>
               – “É nula se não possui<br>
               As luzes do sentimento”.</p>
            <p>Se procuras no invisível<br>
               Soluções ao teu estudo,<br>
               O amigo desencarnado<br>
               Não sabe, nem pode tudo.</p>
            <p>Muita gente busca o Além,<br>
               No instante da experiência,<br>
               Com receio de escutar<br>
               As vozes da consciência.</p>
            <p>Vens procurar a Verdade?<br>
               Ouve a minh’alma de irmão:<br>
               A verdade é Jesus Cristo.<br>
               A chave é o teu coração.</p>
            <p class="ref">Francisco Cândido Xavier, <em>Cartas do Evangelho</em>, cap. 75, pelo Espírito Casimiro Cunha.</p>
    </details>
    <details class="pai-nosso">
        <summary>Oração em Metáforas <small>(Eros - Divaldo Pereira Franco)</small></summary>
            <p>O delicado botão ora, e o raio de Sol aquecendo-o faz que desabroche.</p>
            <p>O perfume retido na flor ora, e a brisa suave esparze-o nos rios invisíveis da Natureza.</p>
            <p>O vapor de água generoso ora na intimidade da nuvem, e se transforma em chuva abençoada que reverdece a paisagem.</p>
            <p>O grão silencioso ora, e a terra o doa para transformar-se em pão e alimento que sustenta os seres.</p>
            <p>A noite sombria ora com tristeza, e Deus a veste de estrelas e de luar, para que não permaneça tenebrosa.</p>
            <p>O rio estrangulado na garganta das montanhas ora, e prosseguindo mergulha no mar que lhe é o destino final.</p>
            <p>O carvão bruto, esmagado no solo profundo ora, e o tempo o transforma em diamante estelar.</p>
            <p>O metal sem utilidade ora, e o fogo molda-o, transformando-o em utilidade.</p>
            <p>A dor, esmagando o ser humano ora, e liberta a alma da escravidão.</p>
            <p>A vida ora, e o Senhor a sublima.</p>
            <p>Ora sempre e sem cessar, abrindo-te ao amor de Nosso Pai, que não cessa de amar e escuta a oração de todos, transformando-a em felicidade de retorno.</p>
            <p class="ref">Eros / Divaldo Pereira Franco.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Agradecimento</summary>
            <p>Se eu fosse medir o tamanho da minha gratidão<br>
               Pela intensidade do brilho de sol<br>
               E pelas estrelas que cintilam no céu<br>
               Por todas as flores que perfumam e embelezam a vida<br>
               As árvores amigas que dão frutos e sombra<br>
               Pelas paisagens deslumbrantes<br>
               Os campos verdejantes<br>
               As nuvens que viajam<br>
               O vento que vai e vem<br>
               Ou a brisa que acaricia<br>
               As nascentes dos rios<br>
               As ondas que beijam o mar<br>
               O ar para respirar<br>
               Os pingos da chuva<br>
               As pedras do caminho<br>
               As sementes que brotam na terra<br>
               As vidas que nascem<br>
               Os pássaros que cantam<br>
               Os professores que ensinam<br>
               As pessoas queridas<br>
               As companhias amigas<br>
               A alegria esboçada nos sorrisos<br>
               A saudade dos que vão<br>
               O colo de mãe que afaga e dá carinho<br>
               Por todos aqueles que amam<br>
               Todos aqueles que trabalham<br>
               As mãos que ajudam<br>
               A oportunidade de servir<br>
               O fluxo de bênçãos e consolações<br>
               A boa nova do Mestre<br>
               Pela força que faz o mundo girar<br>
               Os dias que terminam<br>
               O descanso da noite<br>
               e eu acordar todo dia<br>
               para tudo isso contemplar<br>
               porquanto se estende ao infinito<br>
               Mas cabe no meu coração<br>
               Pois eu trago o amor diante disso<br>
               O amor de quem tudo criou<br>
               Está presente em mim!</p>
            <p class="ref">Antonino Costa da Silva.</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Poema de Gratidão <small>(Amélia Rodrigues - Divaldo Pereira Franco)</small></summary>
            <p>Muito obrigado Senhor!<br>
               Muito obrigado pelo que me deste.<br>
               Muito obrigado pelo que me dás.</p>
            <p>Obrigado pelo pão, pela vida, pelo ar, pela paz.<br>
               Muito obrigado pela beleza que os meus olhos vêem no altar da natureza.<br>
               Olhos que fitam o céu, a terra e o mar<br>
               Que acompanham a ave ligeira que corre fagueira pelo céu de anil<br>
               E se detém na terra verde, salpicada de flores em tonalidades mil.</p>
            <p>Muito obrigado Senhor!<br>
               Porque eu posso ver meu amor.<br>
               Mas diante da minha visão<br>
               Eu detecto cegos guiando na escuridão<br>
               que tropeçam na multidão<br>
               que choram na solidão.</p>
            <p>Por eles eu oro e a ti imploro comiseração<br>
               porque eu sei que depois desta lida, na outra vida, eles também enxergarão!</p>
            <p>Muito obrigado Senhor!<br>
               Pelos ouvidos meus que me foram dados por Deus.<br>
               Ouvidos que ouvem o tamborilar da chuva no telheiro<br>
               A melodia do vento nos ramos do olmeiro<br>
               As lágrimas que vertem os olhos do mundo inteiro!</p>
            <p>Ouvidos que ouvem a música do povo que desce do morro na praça a cantar.<br>
               A melodia dos imortais, que se ouve uma vez e ninguém a esquece nunca mais!<br>
               A voz melodiosa, canora, melancólica do boiadeiro.<br>
               E a dor que geme e que chora no coração do mundo inteiro!</p>
            <p>Pela minha alegria de ouvir, pelos surdos, eu te quero pedir<br>
               Porque eu sei<br>
               Que depois desta dor, no teu reino de amor, voltarão a sentir!</p>
            <p>Obrigado pela minha voz<br>
               Mas também pela sua voz<br>
               Pela voz que canta<br>
               Que ama, que ensina, que alfabetiza,<br>
               Que trauteia uma canção<br>
               E que o Teu nome profere com sentida emoção!</p>
            <p>Diante da minha melodia<br>
               Eu quero rogar pelos que sofrem de afasia.<br>
               Eles não cantam de noite, eles não falam de dia.<br>
               Oro por eles<br>
               Porque eu sei, que depois desta prova, na vida nova<br>
               Eles cantarão!</p>
            <p>Obrigado Senhor!<br>
               Pelas minhas mãos<br>
               Mas também pelas mãos que aram<br>
               Que semeiam, que agasalham.<br>
               Mãos de ternura que libertam da amargura<br>
               Mãos que apertam mãos<br>
               De caridade, de solidariedade<br>
               Mãos dos adeuses<br>
               Que ficam feridas<br>
               Que enxugam lágrimas e dores sofridas!</p>
            <p>Pelas mãos de sinfonias, de poesias, de cirurgias, de psicografias!<br>
               Pelas mãos que atendem a velhice<br>
               A dor<br>
               O desamor!<br>
               Pelas mãos que no seio embalam o corpo de um filho alheio sem receio!<br>
               E pelos pés que me levam a andar, sem reclamar!</p>
            <p>Obrigado Senhor!<br>
               Porque me posso movimentar.<br>
               Diante do meu corpo perfeito<br>
               Eu te quero rogar<br>
               Porque eu vejo na Terra<br>
               Aleijados, amputados, decepados, paralisados, que se não podem movimentar.</p>
            <p>Eu oro por eles<br>
               Porque eu sei, que depois desta expiação<br>
               Na outra reencarnação<br>
               Eles também bailarão!</p>
            <p>Obrigado por fim, pelo meu Lar.<br>
               É tão maravilhoso ter um lar!<br>
               Não é importante se este Lar é uma mansão, se é uma favela, uma tapera, um ninho, um grabato de dor, um bangalô, uma casa do caminho ou seja lá o que for.</p>
            <p>Que dentro dele, exista a figura<br>
               do amor de mãe, ou de pai<br>
               De mulher ou de marido<br>
               De filho ou de irmão<br>
               A presença de um amigo<br>
               A companhia de um cão<br>
               Alguém que nos dê a mão!</p>
            <p>Mas se eu a ninguém tiver para me amar<br>
               Nem um teto para me agasalhar,<br>
               nem uma cama para me deitar<br>
               Nem aí reclamarei.<br>
               Pelo contrário, eu te direi</p>
            <p>Obrigado Senhor!<br>
               Porque eu nasci!<br>
               Obrigado porque creio em ti<br>
               Pelo teu amor, obrigado senhor!</p>
            <p class="ref">Amélia Rodrigues (Divaldo Pereira Franco).</p>
    </details>
    <details class="pai-nosso poema" data-grupo="Mensagens e poemas">
        <summary>Pegadas na Areia <small>(José Spera - adaptação de Manoelito Nunes - Mizael)</small></summary>
            <p>O sonho que tive esta noite<br>
               Foi um exemplo de amor<br>
               Sonhei que na praia deserta<br>
               Eu caminhava com nosso Senhor...</p>
            <p>Ao longo da praia deserta<br>
               Quis o Senhor me mostrar<br>
               Cenas por mim esquecidas<br>
               Que tudo que fiz nesta vida<br>
               Ele me fez recordar...</p>
            <p>Cenas das horas felizes<br>
               Que a mesa era farta na hora da ceia<br>
               Por onde eu havia passado<br>
               Ficaram dois pares de rastros na areia<br>
               Então o Senhor me falou<br>
               Em teus belos momentos passados<br>
               Para guiar os teus passos<br>
               Eu caminhava ao teu lado</p>
            <p>Porém minha falta de fé<br>
               Tinha que aparecer<br>
               Quando passavam as cenas<br>
               Das horas mais tristes de todo meu ser...</p>
            <p>Então ao Senhor reclamei<br>
               Somente meu rastro ficou<br>
               Quando eu mais precisava<br>
               Quando eu sofria e chorava<br>
               O Senhor me abandonou...</p>
            <p>Foi neste instante sagrado<br>
               Que ele abraçou-me, dizendo-me assim<br>
               Usei a coroa de espinhos<br>
               Morri numa cruz e duvidas de mim<br>
               Filho estes rastros são meus<br>
               Ouça o que vou lhe dizer<br>
               Nas tuas horas de angústias<br>
               Eu carregava você</p>
            <p>Filho estes rastros são meus<br>
               Ouça o que vou lhe dizer<br>
               Nas tuas horas de angústias<br>
               Eu carregava você.</p>
            <p class="ref">José Spera, adaptação de Manoelito Nunes - Mizael.</p>
    </details>
    <details class="pai-nosso poema">
        <summary>Pai Nosso <small>(Emmanuel - Francisco Cândido Xavier)</small></summary>
            <p>Nosso Pai,<br>
               Que estás em toda parte;<br>
               Santificado seja o Teu nome, no louvor de todas as criaturas;<br>
               Venha a nós o Teu reino de amor e sabedoria;<br>
               Seja feita a Tua vontade, acima de nossos desejos;<br>
               Tanto na Terra, quanto nos círculos espirituais<br>
               O pão nosso da mente e do corpo dá-nos hoje;</p>
            <p>Perdoa as nossas dívidas, ensinando-nos a perdoar<br>
               nossos devedores com esquecimento de todo mal;<br>
               Não permitas que venhamos a cair sob os golpes da tentação<br>
               de nossa própria inferioridade;<br>
               livra-nos do mal que ainda reside em nós mesmos;<br>
               Porque só em Ti brilha a luz eterna do reino e do poder,<br>
               da glória e da paz,<br>
               da justiça e do amor<br>
               para sempre</p>
            <p>Assim Seja!</p>
            <p class="ref">Mensagem de Emmanuel / Chico Xavier, 17.07.1948.</p>
    </details>
    <details class="pai-nosso" data-grupo="Mensagens e poemas">
        <summary>Pai Nosso <small>(Fonte Viva - Emmanuel - Francisco Cândido Xavier)</small></summary>
            <p>“Pai Nosso…” — Jesus (Mateus, 6:9).</p>
            <p>A grandeza da prece dominical nunca será devidamente compreendida por nós que lhe recebemos as lições divinas.</p>
            <p>Cada palavra, dentro dela, tem a fulguração de sublime luz.</p>
            <p>De início, o Mestre Divino lança-lhe os fundamentos em Deus, ensinando que o Supremo Doador da Vida deve constituir, para nós todos, o princípio e a finalidade de nossas tarefas.</p>
            <p>É necessário começar e continuar em Deus, associando nossos impulsos ao plano divino, a fim de que nosso trabalho não se perca no movimento ruinoso ou inútil.</p>
            <p>O Espírito Universal do Pai há de presidir-nos o mais humilde esforço, na ação de pensar e falar, ensinar e fazer.</p>
            <p>Em seguida, com um simples pronome possessivo, o Mestre exalta a comunidade.</p>
            <p>Depois de Deus, a Humanidade será o tema fundamental de nossas vidas.</p>
            <p>Compreenderemos as necessidades e as aflições, os males e as lutas de todos os que nos cercam ou estaremos segregados no egoísmo primitivista.</p>
            <p>Todos os triunfos e fracassos que iluminam e obscurecem a Terra pertencem-nos, de algum modo.</p>
            <p>Os soluços de um hemisfério repercutem no outro.</p>
            <p>A dor do vizinho é uma advertência para a nossa casa.</p>
            <p>O erro de um irmão, examinado nos fundamentos, é igualmente nosso, porque somos componentes imperfeitos de uma sociedade menos perfeita, gerando causas perigosas e, por isso, tragédias e falhas dos outros afetam-nos por dentro.</p>
            <p>Quando entendemos semelhante realidade o “império do eu” passa a incorporar-se por célula bendita à vida santificante.</p>
            <p>Sem amor a Deus e à Humanidade, não estamos suficientemente seguros na oração.</p>
            <p>“Pai nosso…” – disse Jesus para começar.</p>
            <p>Pai do Universo… Nosso mundo…</p>
            <p>Sem nos associarmos aos propósitos do Pai, na pequenina tarefa que nos foi permitido executar, nossa prece será, muitas vezes, simples repetição do “eu quero”, invariavelmente cheio de desejos, mas quase sempre vazio de sensatez e de amor.</p>
            <p class="ref">Francisco Cândido Xavier, <em>Fonte Viva</em>, cap. 77 (Pai Nosso), pelo Espírito Emmanuel, FEB.</p>
    </details>
    <details class="pai-nosso">
        <summary>Deus <small>(Eurípedes Barsanulfo)</small></summary>
            <p>O Universo é obra inteligentíssima; obra que transcende a mais genial inteligência humana; e, como todo efeito inteligente tem uma causa inteligente, é forçoso inferir que a do universo é superior a toda inteligência; é a inteligência das inteligências; a causa das causas; a lei das leis; o princípio dos princípios; a razão das razões; a consciência das consciências; é Deus! Deus! Nome mil vezes santo, que Newton jamais pronunciava sem se descobrir!</p>
            <p>Ó Deus que vos revelais pela natureza, vossa filha e nossa mãe, reconheço-vos eu, Senhor, na poesia da criação; na criancinha que sorri; no ancião que tropeça; no mendigo que implora; na mão que assiste; na mãe querida que vela; no pai extremoso que instrui; no apóstolo abnegado que evangeliza as multidões.</p>
            <p>Ó Deus! Reconheço-vos eu, Senhor, no amor do esposo; no afeto do filho; na estima da irmã; na justiça do justo; na misericórdia do indulgente; na fé do homem piedoso; na esperança dos povos; na caridade dos bons; na inteireza dos íntegros.</p>
            <p>Ó Deus! Reconheço-vos eu, Senhor! no estro do vate; na eloquência do orador; na inspiração do artista; na santidade do mestre; na sabedoria do filósofo e nos fogos eternos do gênio!</p>
            <p>Ó Deus! Reconheço-vos eu, Senhor! na flor dos vergéis, na relva dos vales; no matiz dos campos; na brisa dos prados; no perfume das campinas; no murmúrio das fontes; no rumorejo das franças; na música dos bosques; na placidez dos lagos; na altivez dos montes; na amplidão dos oceanos e na majestade do firmamento!</p>
            <p>Ó Deus! Reconheço-vos eu, Senhor! nos lindos antélios, no íris multicor; nas auroras polares; no argênteo da Lua; no brilho do Sol; na fulgência das estrelas; no fulgor das constelações!</p>
            <p>Ó Deus! Reconheço-vos eu, Senhor! na formação das nebulosas; na origem dos mundos; na gênese dos sóis; no berço das humanidades; na maravilha, no esplendor e no sublime do Infinito!</p>
            <p>Ó Deus! Reconheço-vos eu, Senhor! com Jesus, quando ora: “Pai nosso que estais nos céus...” ou com os anjos quando cantam: “Glória a Deus nas alturas, Paz na Terra aos Homens e Mulheres da Boa Vontade de Deus”.</p>
            <p class="ref">Poema de Eurípedes Barsanulfo.</p>
            <p class="ref"><strong>Vocabulário:</strong> <em>estro</em>: inspiração ou entusiasmo poético ou artístico; <em>vate</em>: poeta, profeta; <em>vergel</em>: lugar com árvores, horto, jardim, pomar; <em>antélio</em>: fenômeno luminoso solar; <em>argênteo</em>: prata.</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 1</summary>
            <p><sup>1</sup> Bem-aventurado o homem que não anda segundo o conselho dos ímpios, nem se detém no caminho dos pecadores, nem se assenta na roda dos escarnecedores.</p>
            <p><sup>2</sup> Antes tem o seu prazer na lei do Senhor, e na sua lei medita de dia e de noite.</p>
            <p><sup>3</sup> Pois será como a árvore plantada junto a ribeiros de águas, a qual dá o seu fruto no seu tempo; as suas folhas não cairão, e tudo quanto fizer prosperará.</p>
            <p><sup>4</sup> Não são assim os ímpios; mas são como a moinha que o vento espalha.</p>
            <p><sup>5</sup> Por isso os ímpios não subsistirão no juízo, nem os pecadores, na congregação dos justos.</p>
            <p><sup>6</sup> Porque o Senhor conhece o caminho dos justos; porém o caminho dos ímpios perecerá.</p>
            <p class="ref">Bíblia Sagrada, Salmos 1 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 23 <small>(Salmo de Davi)</small></summary>
            <p><sup>1</sup> O Senhor é o meu pastor, nada me faltará.</p>
            <p><sup>2</sup> Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.</p>
            <p><sup>3</sup> Refrigera a minha alma; guia-me pelas veredas da justiça por amor do seu nome.</p>
            <p><sup>4</sup> Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.</p>
            <p><sup>5</sup> Preparas uma mesa perante mim na presença dos meus inimigos, unges a minha cabeça com óleo, o meu cálice transborda.</p>
            <p><sup>6</sup> Certamente que a bondade e a misericórdia me seguirão todos os dias da minha vida; e habitarei na casa do Senhor por longos dias.</p>
            <p class="ref">Bíblia Sagrada, Salmos 23 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 27 <small>(Salmo de Davi)</small></summary>
            <p><sup>1</sup> O Senhor é a minha luz e a minha salvação; a quem temerei? O Senhor é a força da minha vida; de quem me recearei?</p>
            <p><sup>2</sup> Quando os malvados, meus adversários e meus inimigos, se chegaram contra mim, para comerem as minhas carnes, tropeçaram e caíram.</p>
            <p><sup>3</sup> Ainda que um exército me cercasse, o meu coração não temeria; ainda que a guerra se levantasse contra mim, nisto confiaria.</p>
            <p><sup>4</sup> Uma coisa pedi ao Senhor, e a buscarei: que possa morar na casa do Senhor todos os dias da minha vida, para contemplar a formosura do Senhor, e inquirir no seu templo.</p>
            <p><sup>5</sup> Porque no dia da adversidade me esconderá no seu pavilhão; no oculto do seu tabernáculo me esconderá; pôr-me-á sobre uma rocha.</p>
            <p><sup>6</sup> Também agora a minha cabeça será exaltada sobre os meus inimigos que estão em redor de mim; por isso oferecerei sacrifício de júbilo no seu tabernáculo; cantarei, sim, cantarei louvores ao Senhor.</p>
            <p><sup>7</sup> Ouve, Senhor, a minha voz quando clamo; tem também piedade de mim, e responde-me.</p>
            <p><sup>8</sup> Quando tu disseste: Buscai o meu rosto; o meu coração disse a ti: O teu rosto, Senhor, buscarei.</p>
            <p><sup>9</sup> Não escondas de mim a tua face, não rejeites ao teu servo com ira; tu foste a minha ajuda, não me deixes nem me desampares, ó Deus da minha salvação.</p>
            <p><sup>10</sup> Porque, quando meu pai e minha mãe me desampararem, o Senhor me recolherá.</p>
            <p><sup>11</sup> Ensina-me, Senhor, o teu caminho, e guia-me pela vereda direita, por causa dos meus inimigos.</p>
            <p><sup>12</sup> Não me entregues à vontade dos meus adversários; pois se levantaram falsas testemunhas contra mim, e os que respiram crueldade.</p>
            <p><sup>13</sup> Pereceria sem dúvida, se não cresse que veria a bondade do Senhor na terra dos viventes.</p>
            <p><sup>14</sup> Espera no Senhor. Anima-te, e ele fortalecerá o teu coração; espera, pois, no Senhor.</p>
            <p class="ref">Bíblia Sagrada, Salmos 27 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 40 <small>(Salmo de Davi)</small></summary>
            <p><sup>1</sup> Esperei com paciência no Senhor, e ele se inclinou para mim, e ouviu o meu clamor.</p>
            <p><sup>2</sup> Tirou-me de um lago horrível, de um charco de lodo, pôs os meus pés sobre uma rocha, firmou os meus passos.</p>
            <p><sup>3</sup> E pôs um novo cântico na minha boca, um hino ao nosso Deus; muitos o verão, e temerão, e confiarão no Senhor.</p>
            <p><sup>4</sup> Bem-aventurado o homem que põe no Senhor a sua confiança, e que não respeita os soberbos nem os que se desviam para a mentira.</p>
            <p><sup>5</sup> Muitas são, Senhor meu Deus, as maravilhas que tens operado para conosco, e os teus pensamentos não se podem contar diante de ti; se eu os quisera anunciar, e deles falar, são mais do que se podem contar.</p>
            <p><sup>6</sup> Sacrifício e oferta não quiseste; os meus ouvidos abriste; holocausto e expiação pelo pecado não reclamaste.</p>
            <p><sup>7</sup> Então disse: Eis aqui venho; no rolo do livro de mim está escrito.</p>
            <p><sup>8</sup> Deleito-me em fazer a tua vontade, ó Deus meu; sim, a tua lei está dentro do meu coração.</p>
            <p><sup>9</sup> Preguei a justiça na grande congregação; eis que não retive os meus lábios, Senhor, tu o sabes.</p>
            <p><sup>10</sup> Não escondi a tua justiça dentro do meu coração; apregoei a tua fidelidade e a tua salvação. Não escondi da grande congregação a tua benignidade e a tua verdade.</p>
            <p><sup>11</sup> Não retires de mim, Senhor, as tuas misericórdias; guardem-me continuamente a tua benignidade e a tua verdade.</p>
            <p><sup>12</sup> Porque males sem número me têm rodeado; as minhas iniquidades me prenderam de modo que não posso olhar para cima. São mais numerosas do que os cabelos da minha cabeça; assim desfalece o meu coração.</p>
            <p><sup>13</sup> Digna-te, Senhor, livrar-me: Senhor, apressa-te em meu auxílio.</p>
            <p><sup>14</sup> Sejam à uma confundidos e envergonhados os que buscam a minha vida para destruí-la; tornem atrás e confundam-se os que me querem mal.</p>
            <p><sup>15</sup> Desolados sejam em pago da sua afronta os que me dizem: Ah! Ah!</p>
            <p><sup>16</sup> Folguem e alegrem-se em ti os que te buscam; digam constantemente os que amam a tua salvação: Magnificado seja o Senhor.</p>
            <p><sup>17</sup> Mas eu sou pobre e necessitado; contudo o Senhor cuida de mim. Tu és o meu auxílio e o meu libertador; não te detenhas, ó meu Deus.</p>
            <p class="ref">Bíblia Sagrada, Salmos 40 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 46 <small>(Cântico dos filhos de Corá)</small></summary>
            <p><sup>1</sup> Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.</p>
            <p><sup>2</sup> Portanto não temeremos, ainda que a terra se mude, e ainda que os montes se transportem para o meio dos mares.</p>
            <p><sup>3</sup> Ainda que as águas rujam e se perturbem, ainda que os montes se abalem pela sua braveza. (Selá.)</p>
            <p><sup>4</sup> Há um rio cujas correntes alegram a cidade de Deus, o santuário das moradas do Altíssimo.</p>
            <p><sup>5</sup> Deus está no meio dela; não se abalará. Deus a ajudará, já ao romper da manhã.</p>
            <p><sup>6</sup> Os gentios se embraveceram; os reinos se moveram; ele levantou a sua voz e a terra se derreteu.</p>
            <p><sup>7</sup> O Senhor dos Exércitos está conosco; o Deus de Jacó é o nosso refúgio. (Selá.)</p>
            <p><sup>8</sup> Vinde, contemplai as obras do Senhor; que desolações tem feito na terra!</p>
            <p><sup>9</sup> Ele faz cessar as guerras até ao fim da terra; quebra o arco e corta a lança; queima os carros no fogo.</p>
            <p><sup>10</sup> Aquietai-vos, e sabei que eu sou Deus; serei exaltado entre os gentios; serei exaltado sobre a terra.</p>
            <p><sup>11</sup> O Senhor dos Exércitos está conosco; o Deus de Jacó é o nosso refúgio. (Selá.)</p>
            <p class="ref">Bíblia Sagrada, Salmos 46 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 51 <small>(Salmo de Davi)</small></summary>
            <p><sup>1</sup> Tem misericórdia de mim, ó Deus, segundo a tua benignidade; apaga as minhas transgressões, segundo a multidão das tuas misericórdias.</p>
            <p><sup>2</sup> Lava-me completamente da minha iniquidade, e purifica-me do meu pecado.</p>
            <p><sup>3</sup> Porque eu conheço as minhas transgressões, e o meu pecado está sempre diante de mim.</p>
            <p><sup>4</sup> Contra ti, contra ti somente pequei, e fiz o que é mal à tua vista, para que sejas justificado quando falares, e puro quando julgares.</p>
            <p><sup>5</sup> Eis que em iniquidade fui formado, e em pecado me concebeu minha mãe.</p>
            <p><sup>6</sup> Eis que amas a verdade no íntimo, e no oculto me fazes conhecer a sabedoria.</p>
            <p><sup>7</sup> Purifica-me com hissopo, e ficarei puro; lava-me, e ficarei mais branco do que a neve.</p>
            <p><sup>8</sup> Faze-me ouvir júbilo e alegria, para que gozem os ossos que tu quebraste.</p>
            <p><sup>9</sup> Esconde a tua face dos meus pecados, e apaga todas as minhas iniquidades.</p>
            <p><sup>10</sup> Cria em mim, ó Deus, um coração puro, e renova em mim um espírito reto.</p>
            <p><sup>11</sup> Não me lances fora da tua presença, e não retires de mim o teu Espírito Santo.</p>
            <p><sup>12</sup> Torna a dar-me a alegria da tua salvação, e sustém-me com um espírito voluntário.</p>
            <p><sup>13</sup> Então ensinarei aos transgressores os teus caminhos, e os pecadores a ti se converterão.</p>
            <p><sup>14</sup> Livra-me dos crimes de sangue, ó Deus, Deus da minha salvação, e a minha língua louvará altamente a tua justiça.</p>
            <p><sup>15</sup> Abre, Senhor, os meus lábios, e a minha boca entoará o teu louvor.</p>
            <p><sup>16</sup> Pois não desejas sacrifícios, senão eu os daria; tu não te deleitas em holocaustos.</p>
            <p><sup>17</sup> Os sacrifícios para Deus são o espírito quebrantado; a um coração quebrantado e contrito não desprezarás, ó Deus.</p>
            <p><sup>18</sup> Faze o bem a Sião, segundo a tua boa vontade; edifica os muros de Jerusalém.</p>
            <p><sup>19</sup> Então te agradarás dos sacrifícios de justiça, dos holocaustos e das ofertas queimadas; então se oferecerão novilhos sobre o teu altar.</p>
            <p class="ref">Bíblia Sagrada, Salmos 51 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 91</summary>
            <p><sup>1</sup> Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.</p>
            <p><sup>2</sup> Direi do Senhor: Ele é o meu Deus, o meu refúgio, a minha fortaleza, e nele confiarei.</p>
            <p><sup>3</sup> Porque ele te livrará do laço do passarinheiro, e da peste perniciosa.</p>
            <p><sup>4</sup> Ele te cobrirá com as suas penas, e debaixo das suas asas te confiarás; a sua verdade será o teu escudo e broquel.</p>
            <p><sup>5</sup> Não terás medo do terror de noite nem da seta que voa de dia,</p>
            <p><sup>6</sup> Nem da peste que anda na escuridão, nem da mortandade que assola ao meio-dia.</p>
            <p><sup>7</sup> Mil cairão ao teu lado, e dez mil à tua direita, mas não chegará a ti.</p>
            <p><sup>8</sup> Somente com os teus olhos contemplarás, e verás a recompensa dos ímpios.</p>
            <p><sup>9</sup> Porque tu, ó Senhor, és o meu refúgio. No Altíssimo fizeste a tua habitação.</p>
            <p><sup>10</sup> Nenhum mal te sucederá, nem praga alguma chegará à tua tenda.</p>
            <p><sup>11</sup> Porque aos seus anjos dará ordem a teu respeito, para te guardarem em todos os teus caminhos.</p>
            <p><sup>12</sup> Eles te sustentarão nas suas mãos, para que não tropeces com o teu pé em pedra alguma.</p>
            <p><sup>13</sup> Pisarás sobre o leão e a cobra; calcarás aos pés o leão jovem e a serpente.</p>
            <p><sup>14</sup> Porquanto tão encarecidamente me amou, também eu o livrarei; pô-lo-ei em retiro alto, porque conheceu o meu nome.</p>
            <p><sup>15</sup> Ele me invocará, e eu lhe responderei; estarei com ele na angústia; dela o retirarei, e o glorificarei.</p>
            <p><sup>16</sup> Fartá-lo-ei com longura de dias, e lhe mostrarei a minha salvação.</p>
            <p class="ref">Bíblia Sagrada, Salmos 91 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 100 <small>(Salmo de louvor)</small></summary>
            <p><sup>1</sup> Celebrai com júbilo ao Senhor, todas as terras.</p>
            <p><sup>2</sup> Servi ao Senhor com alegria; e entrai diante dele com canto.</p>
            <p><sup>3</sup> Sabei que o Senhor é Deus; foi ele que nos fez, e não nós a nós mesmos; somos povo seu e ovelhas do seu pasto.</p>
            <p><sup>4</sup> Entrai pelas portas dele com gratidão, e em seus átrios com louvor; louvai-o, e bendizei o seu nome.</p>
            <p><sup>5</sup> Porque o Senhor é bom, e eterna a sua misericórdia; e a sua verdade dura de geração em geração.</p>
            <p class="ref">Bíblia Sagrada, Salmos 100 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 121 <small>(Cântico dos degraus)</small></summary>
            <p><sup>1</sup> Levantarei os meus olhos para os montes, de onde vem o meu socorro.</p>
            <p><sup>2</sup> O meu socorro vem do Senhor que fez o céu e a terra.</p>
            <p><sup>3</sup> Não deixará vacilar o teu pé; aquele que te guarda não tosquenejará.</p>
            <p><sup>4</sup> Eis que não tosquenejará nem dormirá o guarda de Israel.</p>
            <p><sup>5</sup> O Senhor é quem te guarda; o Senhor é a tua sombra à tua direita.</p>
            <p><sup>6</sup> O sol não te molestará de dia nem a lua de noite.</p>
            <p><sup>7</sup> O Senhor te guardará de todo o mal; guardará a tua alma.</p>
            <p><sup>8</sup> O Senhor guardará a tua entrada e a tua saída, desde agora e para sempre.</p>
            <p class="ref">Bíblia Sagrada, Salmos 121 (tradução de João Ferreira de Almeida).</p>
    </details>
    <details class="pai-nosso" data-grupo="Salmos">
        <summary>Salmo 130 <small>(Cântico dos degraus)</small></summary>
            <p><sup>1</sup> Das profundezas a ti clamo, ó Senhor.</p>
            <p><sup>2</sup> Senhor, escuta a minha voz; sejam os teus ouvidos atentos à voz das minhas súplicas.</p>
            <p><sup>3</sup> Se tu, Senhor, observares as iniquidades, Senhor, quem subsistirá?</p>
            <p><sup>4</sup> Mas contigo está o perdão, para que sejas temido.</p>
            <p><sup>5</sup> Aguardo ao Senhor; a minha alma o aguarda, e espero na sua palavra.</p>
            <p><sup>6</sup> A minha alma anseia pelo Senhor, mais do que os guardas pela manhã, mais do que aqueles que guardam pela manhã.</p>
            <p><sup>7</sup> Espere Israel no Senhor, porque no Senhor há misericórdia, e nele há abundante redenção.</p>
            <p><sup>8</sup> E ele remirá a Israel de todas as suas iniquidades.</p>
            <p class="ref">Bíblia Sagrada, Salmos 130 (tradução de João Ferreira de Almeida).</p>
    </details>
`;
