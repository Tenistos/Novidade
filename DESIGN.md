# DESIGN — Novidade

Registro das decisões de cada fase. Uma fase só é preenchida quando o Reynaldo escreve "aprovado".

## Passo 0 — Organização e ambiguidades das regras

**Aprovado em 26/11/2026.**

- Projeto organizado: REGRAS.md (fonte da verdade), DESIGN.md e git.
- Onde fica o projeto: pasta "Novidade" no Google Drive até a Fase 6; mudança para o GitHub no início da Fase 7.
- Protótipos: publicados como links que abrem no navegador, com cópia na pasta prototipos/.
- 12 ambiguidades das regras decididas e registradas na seção 7 do REGRAS.md ("Decisões do Passo 0").

## Fase 1 — Conceito e identidade

**Aprovado em 26/11/2026.**

**Direção escolhida: Taverna medieval** (prototipos/fase1c-medieval.html)
- Público: adultos que já jogam cartas e querem um desafio de memória.
- Sensação de jogo (inspirada no gênero de jogos de cartas em pixel art, sem copiar a arte de nenhum jogo): cartas com peso, que balançam e pulam; números grandes que crescem na tela; impacto em cada ação; fundo escuro para as cartas saltarem aos olhos.
- Pixel art.
- Cenário: taverna de fantasia sombria. Parede de pedra, janela em arco com chuva, lua e castelo no morro, velas tremulando. Inspiração no gênero, sem elementos de obras específicas (nada de The Witcher/Gwent).
- Tema só no ambiente: os textos do jogo não falam do cenário.
- Textos curtos, com um pouco de humor, sem slogans. Ex.: "Caio errou o corte e levou uma de lembrança." Avisos do sistema sem piada.
- Letras: Jacquard 24 (gótica em pixel: logo, títulos, avisos grandes), Jersey 15 (placar, rótulos, números), Atkinson Hyperlegible (regras, tutorial, textos longos).
- Logo: parte desta direção (wordmark "Novidade" em Jacquard 24) e é refinado na Fase 3.
- Cores com função fixa: fundo, painel, carta, verso, destaque (sua carta, sua vez), alerta (corte, penalidade, figuras), espiada (carta que alguém olhou), zero (o 8).

**Canais de cor**
- Padrão: Taverna (madeira, vela âmbar, vermelho).
- Opções que o jogador pode escolher nas configurações: Pedra e ferro (cinza frio, verde-musgo) e Brasão (verde-escuro, ouro, vermelho).

**Guardado como opção futura: Cidade à noite** (prototipos/fase1b-direcao.html)
- Mesa diante de uma janela com chuva, prédios em pixel e letreiros de neon. Canais Fita, Champanhe e Lo-fi; letras Silkscreen e VT323.
- Pode virar um segundo cenário selecionável depois da primeira versão.

**Descartado**
- Edição Extra, Truque e Fuzuê (prototipos/fase1-identidade.html).
- Tema "plantão de TV" e frases de efeito sobre memória e blefe.

## Fase 2 — A mesa

**Aprovado em 27/11/2026.** Cenário do design original: Lareira. Tampo de couro escuro com costura dourada, luz laranja da lareira tremulando de um lado e canecas na mesa (botão "Escolhido" em prototipos/fase2-mesa.html). Os outros cenários (incluindo a mistura com janela de chuva) ficam registrados como alternativas para o futuro.

**Modelo A (salvo como opção, aprovado como bom):** prototipos/fase2-mesa.html
- Perspectiva: vista de cima, mesa de madeira da taverna com luz de vela; no computador, a janela com chuva e lua aparece num canto.
- Você sempre embaixo, com as 4 cartas em 2 x 2, maiores que as dos outros. Carta conhecida (espiada ou vista por poder) com borda azul.
- Adversários: em arco no computador; em fileiras no celular (até 3 por fileira).
- Centro: monte e descarte lado a lado; aviso "Corte aberto" sobre o descarte, com barra de tempo que esvazia.
- Vez: moldura âmbar nas cartas e nome em destaque. Quem bateu: aviso "bateu" ao lado do nome.
- Carta comprada: levemente inclinada ao lado da sua mão, com etiqueta "Sua carta".
- Placar: não aparece durante a rodada, para sobrar espaço; durante o jogo só os nomes. No fim da rodada, um quadro mostra os pontos da rodada, o total (barra até 50) e quem foi eliminado, com o botão Próxima rodada.
- Ações enxutas: a carta comprada aparece ao lado da sua mão com um único botão, Descartar; para trocar, toca-se numa carta sua (dica no computador; no celular, só na primeira partida). Bater é um botão pequeno no canto inferior.
- Histórico: opcional, escondido por padrão; abre pelo botão ☰ na barra do topo (logo + rodada).
- Mãos e cartas maiores, aproveitando o espaço liberado.
- Logo na interface: Letreiro Inicial grande.

**Estrutura definida: Modelo A.** Modelos B (mesa redonda), C (foco na mão) e D (pano de jogo) descartados (prototipos/fase2-mesa-modelos.html, só como registro).

**Cenários testados para o Modelo A** (seletor "Cenário" em prototipos/fase2-mesa.html):
1. Taverna com chuva: madeira, velas, janela com lua e chuva.
2. Lareira: tampo de couro escuro costurado, luz alaranjada tremulando de um lado, canecas.
3. Adega de pedra: mesa de pedra, barris, lanterna de ferro; luz mais fria.
4. Banquete: madeira escura com caminho de mesa vinho bordado em ouro, candelabros, taça e moedas.
5. Tempestade: luz azulada, chuva forte por cima da cena e relâmpagos ocasionais.

## Fase 3 — O baralho

**Aprovado em 26/11/2026** (feita antes da Fase 2, a pedido).

**Decidido** (prototipos/fase3-baralho.html)
- Baralho comum: as 52 faces são os desenhos clássicos de Adrian Kennard, em domínio público (CC0), guardados em assets/cartas.json (licença em assets/LICENCA-CARTAS.md). Figuras tradicionais, diferentes em cada naipe e espelhadas; números e naipes na disposição tradicional.
- Ajustes nossos: fundo da carta em branco quente (#fbf7ee); o 8 com fundo dourado (#f3dc9a) porque vale zero; Ás de espadas sem o QR code e o endereço do site do autor.
- Verso: Treliça. Malha de círculos dourados com medalhão central; cor de fundo segue o canal (Taverna, Pedra e ferro, Brasão).
- Textura das cartas: Linho com pergaminho (trama de linho sobre papel quente, com fibras e bordas levemente mais escuras), aplicada como camada por cima da face, sem mexer no desenho. Descartadas: Limpa, Linho puro, Papel de trapo, Marca d'água, Pergaminho, Envelhecida, À luz de vela.
- Pontos e poderes não ficam impressos na carta; como mostrá-los durante o jogo fica para a Fase 4.

**Descartado**
- Cartas desenhadas por nós: pixel art, desenho chapado com fonte Cinzel, personagens diferentes por naipe, figuras clássicas redesenhadas.
- Versos: Carta lacrada, Janela da taverna, Olho e chave, Xadrez, Estrelas, Rosácea.

**Pendente**
- Logo principal: Letreiro "Inicial grande": nome todo na gótica em pixel Jacquard 24, em ouro com sombra, com o N ampliado e um filete com três naipes embaixo (versões para fundo escuro e para fundo claro em vinho). Ícone do aplicativo: "Capitular", o N em ouro dentro de uma caixa vinho com moldura dourada e ramos nos cantos (prototipos/fase3-logo.html). Descartados: Brasão, Placa da taverna, N em fraktur, nome em Pirata One, Floreio.
- Questão aberta (aguardando): as cartas não são pixel art; definir se a interface e o cenário seguem em pixel ou acompanham o visual clássico das cartas.

## Fase 4 — Mecânicas e interação

**Aprovado em 02/12/2026.**

**Decidido**
- Ações por toque: tocar no monte para comprar; tocar numa carta sua para trocar; botão Descartar para descartar a carta comprada. Funciona igual no celular e no computador.
- Janela de corte: ajustável nas configurações (2, 3, 4 ou 5 segundos), padrão 2 segundos.
- Pontos e poderes não aparecem durante a partida: ficam só no tutorial e na tela de regras (botão de regras sempre acessível).

**Protótipo jogável 1: ações básicas** (prototipos/fase4-acoes.html)
- Você contra 3 adversários automáticos, na mesa Lareira.
- Início: botão Espiar mostra a fileira de baixo por 3 segundos; essas cartas ficam com borda azul (conhecidas).
- Sua vez: o monte pulsa; tocar compra. A carta comprada aparece ao lado da mão com Descartar; tocar numa carta sua troca (a nova carta vira conhecida).
- Animações: carta comprada entra com "pop", descarte cai com impacto, carta trocada vira.
- Barra do topo: logo, Regras (valores e poderes), ⚙ (tempo do corte, recomeçar), ☰ (histórico).
- Janela de corte: barra vermelha pelo tempo configurado em ⚙ (padrão 2 s).

**Corte (implementado no protótipo)**
- Com a janela aberta, toque direto numa carta (sua ou de outro) para cortar; o aviso diz "Toque numa carta igual para cortar".
- Acertou com carta sua: ela vai ao descarte, o lugar fica vazio e o aviso vira "Corte!".
- Acertou carta de outro: a janela pausa e você escolhe uma carta sua para entregar na posição vazia; depois a janela reabre.
- Errou: a carta aparece com borda vermelha e tremida por 1,6 s, volta virada (sua carta passa a ser conhecida), você leva uma carta de penalidade numa posição nova e fica fora até a próxima janela.
- Um corte certo reabre a janela com o tempo cheio (o topo continua com o mesmo valor).
- Mãos que crescem com penalidades se reorganizam em mais colunas e cartas menores, sem invadir o centro.
- Adversários automáticos lembram das cartas que viram (fileira de baixo e cartas trocadas) e cortam com 75% de chance; às vezes chutam e erram.
- Decidido: corte certo reabre a janela com o tempo cheio; cortar é tocar direto na carta, sem botão.

**Poderes (implementado no protótipo)**
- Disparam ao descartar Dama, Valete ou Rei na própria vez (comprada e descartada, ou saída da mão numa troca), antes da janela de corte. Corte não dá poder.
- Dama: toque em 1 carta (sua ou de outro) para olhar. Valete: olha 1 e depois pode trocar 2. Rei: olha 2 (uma de cada vez) e depois pode trocar 2.
- Olhar: a carta olhada aparece grande no centro da mesa, com o nome dela e de quem é ("Carta de Ana"), por 4 s ou até tocar em Pronto; a posição de origem brilha em azul. Depois fica com borda azul (memória).
- Trocar: toque numa carta (fica destacada em âmbar) e depois numa carta de outro jogador; trocar duas do mesmo jogador é bloqueado com aviso. Botões "Não usar" e "Não trocar" para recusar.
- Borda azul de memória vale para cartas de qualquer jogador e acompanha a carta quando ela troca de lugar.
- Troca (sua ou de adversário): as duas cartas voam, viradas, uma para o lugar da outra, crescendo no meio do caminho, com uma linha dourada tracejada ligando as duas posições. Depois, as duas posições ficam com moldura dourada e um selo ⇄ por 5 s.
- Adversários usam os poderes: olham cartas próprias desconhecidas e, com Valete ou Rei, trocam uma carta alta que conhecem com uma carta de outro jogador (inclusive a sua, com aviso na tela).

**Bater e fim da rodada (implementado no protótipo)**
- Botão Bater fica aceso (pulsando) só quando pode: na sua vez, antes de comprar ou durante a sua própria janela de corte, e a partir da segunda volta. Fora disso, um aviso explica por quê.
- Bater antes de comprar encerra a sua vez na hora; bater depois de jogar deixa a janela de corte terminar.
- Quem bateu: etiqueta "bateu" no nome, cartas com moldura vermelha e travadas (ninguém olha, troca nem corta; quem bateu não corta). Aviso fixo "Última volta · X bateu".
- Quem fica sem cartas (por corte ou ao entregar a última) bate automaticamente, mesmo na primeira volta.
- Quando a vez voltaria para quem bateu: todas as cartas viram, cada nome mostra a soma ("Ana · 27 pts"), com o aviso "Cartas na mesa!" e o botão "Ver pontos"; após 6 s (ou ao tocar no botão) aparece o quadro da rodada: pontos da rodada, total acumulado com barra até 50, etiquetas "bateu" e "eliminado".
- Acima de 50 o jogador sai (assento esmaecido com "fora") e é pulado nas rodadas seguintes. Fim da partida: último que restar vence; se todos os restantes passarem de 50 na mesma rodada, vence o menor total, depois o menor ponto na rodada, e empate persistente divide a vitória. Se você for eliminado, a partida acaba para você ("Nova partida").
- Rodadas: o primeiro a jogar roda a cada rodada; cada rodada começa com o Espiar. Topo mostra "Rodada N".
- Adversários batem quando conhecem todas as cartas e a soma é baixa (até 7, ou até 12 com 2 cartas ou menos; mais tolerantes em rodadas longas).
- Regra opcional "risco de bater" (+10): desligada, como decidido.
- Qualidade dos adversários automáticos: revisada na Fase 5 (três níveis).

**Sons (implementado no protótipo)**
- Sintetizados no próprio jogo, sem arquivos: compra (folhear), virar carta, descarte com impacto, corte certo (sino curto), corte errado (zumbido grave), poder (arpejo), troca (vento), bater (duas batidas na madeira), revelação (cartas virando em sequência), fim de rodada (fanfarra curta) e eliminação (tom descendente), aviso discreto quando chega a sua vez.
- Música de fundo: alaúde, com som próximo de um instrumento real (cada nota simula uma corda dedilhada, com ressonância de caixa de madeira, um eco leve de sala, segunda corda levemente desafinada como nos cursos duplos do alaúde e pequenas variações humanas de tempo e força). Três peças em ⚙ → Música: Noite serena (arpejos lentos de acordes), Ao pé do lume (padrão; melodia modal com baixo) e Festa na taverna (dança ternária com pandeiro). Opção Silêncio. Removidos: Lareira, Chuva, Taverna e o bordão sintético.
- Composição (para não ficar repetitiva): cada música tem seções — introdução só com arpejo, tema, variação com contracanto, trecho de contraste em tom relativo com cordas graves em crescendo, clímax com melodia oitava acima, tambores graves cinematográficos e cordas, e final que se apaga. A melodia é recomposta a cada volta a partir de motivos rítmicos e dos acordes, então nunca se repete igual. Duração de uma volta: Noite serena ~1min45, Ao pé do lume ~1min10, Festa na taverna ~50s (sempre com variação).
- Configurações (⚙): Efeitos ligados/desligados e escolha do som de fundo; a escolha fica salva no aparelho. O som só começa depois do primeiro toque na tela (regra dos navegadores).

**Tutorial: partida guiada (implementado no protótipo)**
- Abertura (capa): fundo de couro escuro com luz de lareira, logo Letreiro em ouro com filete de naipes, leque de cinco cartas com o 8 de copas dourado no centro. Movimento leve: brasas subindo devagar, luz respirando, brilho pulsante no logo, leque balançando e a carta do centro flutuando com um reflexo que passa por ela. Botões: Jogar (dourado, grande, letra gótica) e, abaixo, Aprender e Opções (caixas escuras com filete dourado, letra legível em maiúsculas). Botões na parte de baixo da tela, separados do leque, com Jogar um pouco mais compacto. Ícone de som no canto superior direito liga e desliga todo o som. Opções abre as configurações e volta para a capa. Descartada: abertura com redemoinho e carta no lugar do "o". Imagem em assets/capa-16x9.png.
- Uma rodada de treino com cartas combinadas, passo a passo, numa caixa "Tutorial" que destaca com contorno pulsante o que tocar: objetivo e valores, espiar, comprar, trocar, janela de corte (Bruno corta), seu corte com um 7, a Dama olhando uma carta do Caio, Valete e Rei explicados, bater com soma 3, revelação e fim da rodada.
- Durante o tutorial só a ação pedida funciona (as outras mostram "Siga a dica do tutorial"); a janela de corte espera você; botão "Sair do tutorial" sempre visível. No fim, "Jogar uma partida".

**Toques extras (implementados no protótipo)**
- Revelação dramática: as cartas viram uma a uma, jogador por jogador (quem bateu por último), com som de cada carta; a soma de cada um sobe contando; ao final, quem tem a menor soma ganha brilho dourado pulsante e a etiqueta "menor soma".
- Reações: botão "Reagir" abre frases curtas (Duvido!, Eita!, Boa!, Hmm..., Tô tranquilo, Pode vir) que aparecem em balão sobre o seu nome por 2,6 s. Os adversários também reagem: provocam quando alguém erra um corte, comemoram cortes, duvidam de quem bate e respondem às suas provocações.

## Fase 5 — Adversários e modos

**Aprovado em 02/12/2026.** Calibragem fina dos níveis fica para os testes de jogo. Protótipo: prototipos/fase4-acoes.html (o mesmo jogo, agora com a tela de nova partida).

**Decidido**
- Três níveis de adversário, escolhidos para a mesa toda:
  - Aprendiz: lembra só cerca de metade do que viu, corta pouco, às vezes chuta; com Valete/Rei troca quase ao acaso; bate só com soma bem baixa e todas as cartas conhecidas.
  - Taverneiro: lembra da maioria, corta quando tem certeza, às vezes corta carta de outro que conhece; troca suas cartas altas conhecidas; bate com soma até cerca de 7.
  - Trapaceiro: lembra de tudo, acompanha cartas que trocam de lugar, corta cartas dos outros que conhece, usa Dama/Valete/Rei para espiar os outros e empurrar suas cartas altas para quem lidera (ou pegar uma carta baixa conhecida), bate cedo e pode arriscar com cartas desconhecidas.
- Modo na primeira versão: só contra o computador (2 a 6 jogadores à mesa, você + 1 a 5 adversários: Ana, Bruno, Caio, Duda, Edu).
- Mesmo aparelho: retirado por enquanto (decisão de 02/12/2026). O código continua no protótipo, desativado, para voltar no futuro.
- Online: fica para uma versão futura.
- Partida normal (até 50) e partida rápida (até 30).

**Implementado no protótipo**
- Capa → Jogar abre "Nova partida": número de jogadores, nível dos adversários, Normal ou Rápida, e Começar. As escolhas ficam salvas no aparelho.
- Memória por jogador: cada carta guarda quem já a viu; a borda azul mostra só o que o jogador da vez conhece. Trocas fazem os adversários esquecerem conforme o nível.
- (Desativado) Mesmo aparelho: tela "Vez de [nome] — passe o aparelho" esconde a mesa entre um jogador e outro, inclusive na hora de espiar; a mesa gira para quem joga ficar embaixo. Na janela de corte aparece "Quem corta?" com o nome de cada pessoa, para quem quiser cortar tocar no próprio nome antes da carta.
- Adversários mostram o nível ao lado do nome (escondido no celular com 5 ou 6 jogadores).
- Mesa com 5 e 6 jogadores: arco mais aberto no computador, duas fileiras no celular.
- Fim da partida: "Jogar de novo" ou "Menu inicial"; topo mostra "até 30" na partida rápida.

## Fase 6 — Tecnologia

**Aprovado em 02/12/2026.**
- Jogo web que roda no navegador (computador e celular) e pode ser instalado na tela inicial do celular (PWA), sem loja.
- Ferramentas: TypeScript, Vite (montagem e prévia ao vivo), testes automáticos para cada regra do REGRAS.md.
- Código no GitHub, conta do Reynaldo: Tenistos. Repositório público.
- Publicação gratuita no GitHub Pages (endereço previsto: tenistos.github.io/Novidade).
- Futuro, sem decisão: lojas de aplicativo (Google Play ~US$ 25 único; App Store ~US$ 99/ano), domínio próprio (~R$ 40/ano), modo online (servidor).

## Fase 7 — Plano de construção

**Plano aprovado em 02/12/2026.** Nove etapas, cada uma testável no link e aprovada antes da próxima:
1. Base do projeto e motor de regras com testes automáticos.
2. Mesa e cartas (Lareira, linho com pergaminho, treliça), computador e celular.
3. Turno básico (espiar, comprar, trocar, descartar) com animações.
4. Poderes (Dama, Valete, Rei).
5. Corte e penalidades.
6. Bater, revelação, pontos, eliminação, vencedor, partida normal e rápida.
7. Adversários (Aprendiz, Taverneiro, Trapaceiro) e reações.
8. Acabamento: capa, músicas, sons, tutorial, configurações, instalação no celular.
9. Publicação final.

**Etapa 1 — feita.** Código em github.com/Tenistos/Novidade; testes e montagem passam no GitHub; publicação aguardando ligar o GitHub Pages.
- Projeto em TypeScript + Vite; motor de regras em src/engine/ (cards.ts, game.ts), separado do visual; cada ação valida as regras e devolve o erro em português.
- 30 testes automáticos cobrindo REGRAS.md §1 a §7 (src/engine/game.test.ts), todos passando.
- Página da etapa: resultado dos testes por seção e simulador de 300 partidas aleatórias no navegador (0 erros).
- Publicação automática no GitHub Pages a cada versão (.github/workflows/publicar.yml), rodando os testes antes.
- Caso-limite novo, não previsto no REGRAS.md: se o monte e o descarte se esgotarem (só acontece com muitas penalidades), a rodada termina e todos revelam; se não houver carta para a penalidade, não há penalidade. Confirmado pelo Reynaldo em 02/12/2026.

**Etapa 2 — aprovada.** Mesa e cartas paradas no jogo de verdade (src/ui/): cenário Lareira em tela cheia, adversários em arco (computador) ou em fileiras (celular), monte e descarte no centro, sua mão embaixo com a fileira de baixo marcada em azul, barra do topo e botão Bater (ainda sem função). Cartas com as faces clássicas, textura linho com pergaminho e 8 dourado; verso em treliça. Barra de conferência temporária: 2 a 6 jogadores, mostrar todas as cartas, dar de novo. Os testes da Etapa 1 continuam rodando a cada publicação.
Ajuste pedido no computador: aproveitar melhor a tela. Tudo continua em 2×2 (a fileira de 4 foi testada e descartada); os tamanhos saem da altura da tela, dividida entre adversários, centro e sua mão, então as cartas dos adversários, o monte e o descarte ficaram bem maiores. No celular, sem mudança.

**Etapa 3 — aprovada.** Turno básico jogável, contra 3 adversários (4 jogadores por enquanto). No começo da rodada você toca em Espiar e a fileira de baixo fica aberta por 3 segundos. Na sua vez o monte pulsa: toque para comprar; a carta voa até o lado da sua mão. Então toque em Descartar ou numa carta sua para trocar (as duas cartas voam ao mesmo tempo, a que sai vira no caminho). Os adversários compram e trocam ou descartam com as mesmas animações, com um comportamento provisório (troca a pior carta que conhece ou arrisca com carta baixa); os níveis de verdade vêm na Etapa 7. Mensagens à esquerda da sua mão no computador e acima do centro no celular. A barra de conferência da Etapa 2 saiu. Ainda não há poderes (Etapa 4), corte (Etapa 5) nem bater (Etapa 6): figura descartada mostra um aviso e a vez segue.

Ajustes pedidos: voos mais lisos (a carta voa igual à da mesa, com o linho, e vira em 3D; imagens prontas antes do voo; sem pulo ao pousar) e compra refeita: a carta sobe do monte já virando para você, cresce no ar e assenta ao lado da mão; Descartar e a dica só aparecem quando ela chega.

**Etapa 4 — aprovada.** Poderes da Dama, do Valete e do Rei, como no protótipo aprovado. Ao descartar uma figura (direto ou na troca), aparece o pedido: toque em 1 carta (Rei: 2, uma de cada vez), sua ou de outro jogador, ou em Não usar. A carta olhada aparece grande no meio da tela, com nome, botão Pronto e barra de 4 segundos. Valete e Rei: depois de olhar, você pode trocar duas cartas de jogadores diferentes (toca na primeira, que fica destacada, e numa de outro jogador) ou tocar em Não trocar; tocar em duas do mesmo jogador mostra o aviso. Na troca, as duas cartas viradas voam uma para o lugar da outra com a linha dourada, e ficam com o sinal ⇄ pequeno por 5 segundos. Os adversários usam os poderes com o comportamento provisório: olham primeiro as próprias cartas que não conhecem (as cartas olhadas dão um pulinho azul) e, se conhecem uma carta ruim (8 pontos ou mais), trocam com uma carta de outro jogador; a mensagem conta o que fizeram. No celular, as mensagens quebram em linhas acima do centro.

**Etapa 5 — aprovada.** Corte e penalidades, como no protótipo aprovado. Depois de cada descarte (e do poder, se houver) abre a janela de corte de 4 segundos: aviso "Corte aberto" com barra vermelha à direita do descarte (computador) ou logo abaixo do centro (celular). Toque direto numa carta igual, sua ou de qualquer jogador. Acertou a sua: ela voa para o descarte, o lugar fica vazio e o aviso vira "Corte!". Acertou a de outro: você escolhe uma carta sua e ela voa virada para o lugar vazio dele. Errou: a carta aparece para todos com borda vermelha e tremida, volta virada, você leva uma carta de penalidade (voa do monte para uma posição nova) e fica fora até a janela fechar ("Você errou: espere a próxima"). Corte certo reabre a janela com o tempo cheio, e os cortes podem encadear. Os adversários cortam o que lembram (75%), às vezes cortam a carta de outro que conhecem, e de vez em quando chutam e erram; ao cortar a carta de alguém, entregam a pior carta que conhecem. Quem fica sem cartas bate automaticamente; por enquanto a rodada só mostra um aviso no fim (revelação e pontos na Etapa 6).
Confirmado em 02/12/2026: monte acabou continua como no REGRAS.md §3 (embaralha o descarte, menos o topo, e a rodada segue). A rodada termina por batida, inclusive a automática de quem fica sem cartas.

**Etapa 6 — aprovada.** Bater, revelação, pontos, eliminação e vencedor, como no protótipo aprovado. Ao abrir o jogo aparece "Nova partida" com Normal (até 50) ou Rápida (até 30); a escolha fica guardada e o topo mostra "até 30" na rápida. O botão Bater pulsa só quando pode (na sua vez, antes de comprar ou durante a sua janela de corte, a partir da segunda volta); fora disso, um aviso explica por quê. Quem bateu ganha a etiqueta "bateu", moldura vermelha nas cartas (ninguém olha, troca nem corta) e o aviso "Última volta · X bateu". Os adversários batem quando conhecem todas as cartas e a soma é baixa (provisório até a Etapa 7). Na revelação, as cartas viram uma a uma, jogador por jogador (quem bateu por último), a soma de cada um sobe contando ao lado do nome e a menor soma ganha brilho dourado. Depois de 6 segundos (ou em "Ver pontos") aparece o quadro: pontos da rodada, total com barra até o limite, etiquetas "bateu", "eliminado" e "vencedor". Acima do limite o jogador sai e é pulado. Fim da partida: último que restar vence; se todos os restantes passarem juntos, vence o menor total (depois o menor ponto na rodada; empate persistente divide a vitória). Se você for eliminado, a partida acaba para você. Botões: Próxima rodada, ou Jogar de novo / Mudar partida. No celular, durante a revelação, os nomes mostram só os pontos (a moldura vermelha e o brilho dourado indicam quem bateu e a menor soma).

**Etapa 7 — aprovada.** Adversários e reações. "Nova partida" agora tem jogadores à mesa (2 a 6: você + 1 a 5 adversários, Ana, Bruno, Caio, Duda, Edu), nível dos adversários (Aprendiz, Taverneiro, Trapaceiro) e Normal ou Rápida; as escolhas ficam salvas no aparelho e o nível aparece ao lado de cada nome (no computador). Os níveis seguem o protótipo aprovado (src/ai/bots.ts): Aprendiz lembra só cerca de metade do que viu, corta pouco, chuta às vezes, troca quase ao acaso com Valete/Rei e bate só com soma bem baixa; Taverneiro lembra da maioria, corta quando tem certeza, às vezes corta carta de outro que conhece, troca suas cartas altas conhecidas e bate com soma até cerca de 7; Trapaceiro lembra de tudo, acompanha as cartas que trocam de lugar, corta cartas dos outros que conhece, usa os poderes para espiar os outros e pegar uma carta baixa conhecida ou empurrar sua carta alta para quem lidera, e bate cedo, arriscando com cartas desconhecidas. Depois de uma troca de lugar, cada adversário pode perder o rastro da carta conforme o nível (você nunca esquece). Reações: botão Reagir abre as frases (Duvido!, Eita!, Boa!, Hmm..., Tô tranquilo, Pode vir), que aparecem em balão sobre o seu nome por 2,6 s; os adversários provocam quando alguém erra um corte, comemoram cortes, duvidam de quem bate, dizem "Toma!" ao entregar, "Hehe" ao trocar com você e respondem às suas provocações. Balões de quem está colado no topo aparecem abaixo do nome. Testes automáticos dos adversários: src/ai/bots.test.ts (7 testes). Calibragem fina dos níveis continua para os testes de jogo.

**Etapa 8 — feita (aguardando aprovação).** Acabamento, levado do protótipo aprovado.
- Capa (abre o jogo): couro escuro com luz de lareira, brasas subindo, logo Letreiro em ouro com filete de naipes, leque com o 8 de copas dourado e reflexo, botões Jogar, Aprender e Opções, ícone de som no canto. Jogar abre "Nova partida" (com Voltar); Opções abre as configurações e volta para a capa.
- Sons e música (src/ui/sound.ts): os mesmos efeitos sintetizados (compra, virar, descarte, corte certo e errado, poder, troca, bater, revelação, fanfarra, eliminação, aviso da sua vez, toque das reações) e as três peças de alaúde (Noite serena, Ao pé do lume, padrão, e Festa na taverna) mais Silêncio. O som começa no primeiro toque na tela.
- Configurações (⚙): tempo da janela de corte (2, 3, 4 ou 5 s, padrão 2), efeitos ligados/desligados, música, Ver tutorial e Menu inicial. Tudo fica salvo no aparelho.
- Regras (botão do topo): valores, poderes, a vez, corte e bater, com o limite da partida (50 ou 30).
- Histórico (☰): o que aconteceu na partida, mais recente primeiro (rodadas, descartes, cortes, poderes, batidas).
- Tutorial (Aprender): a rodada guiada do protótipo, com as mesmas cartas combinadas, caixa "Tutorial" com contorno pulsante no que tocar, só a ação pedida funciona ("Siga a dica do tutorial"), janela de corte esperando você, "Sair do tutorial" sempre visível e, no fim, "Jogar uma partida". No celular a caixa sobe para o topo quando o que tocar está embaixo.
- Fim da partida: Menu inicial, Mudar partida ou Jogar de novo.
- Instalação no celular (PWA): ícone com o N dourado, manifesto e service worker; o jogo pode ser adicionado à tela inicial e abre sem internet depois da primeira visita.
- Detalhe corrigido: as mensagens e a caixa do tutorial só fazem a animação de entrada quando o texto muda (antes repetiam a cada redesenho e piscavam).

**Conferência e melhorias (03/12/2026), pedidas depois da Etapa 8.**
- Comparação com jogos parecidos (Cabo, Golf, Skyjo, Rat-a-Tat Cat; Balatro como referência de clima): a ideia de cartas viradas e menor soma é comum; o corte em cima do descarte (inclusive na carta do outro) é o diferencial do Novidade.
- Celular deitado: mesa própria (adversários numa fileira em cima, ao lado da barra quando cabe; embaixo, monte e descarte à esquerda da sua mão e a carta comprada à direita; aviso de corte acima do monte; caixa do tutorial no lado oposto ao que tocar). Continua tudo em 2×2.
- Pausa: o jogo para (adversários, janela de corte, tempos) com Regras, ⚙ ou ☰ abertos e quando o app vai para segundo plano.
- Continuar: a partida fica guardada no aparelho; a capa mostra Continuar (com Nova partida, Aprender e Opções). Some quando a partida acaba.
- Ritmo dos adversários nas ⚙: Normal ou Rápido (esperas pela metade).
- Vibração no celular (⚙, ligada por padrão, só aparece se o aparelho tiver): sua vez, corte certo, erro, alguém trocou carta com você, alguém bateu, eliminação.
- Resumo da rodada: no quadro de pontos, no máximo duas frases curtas (a batida: se acertou a menor soma; e um destaque: corte da rodada com 2 ou mais cortes certos, ou o tropeço de quem errou).
- Estatísticas guardadas no aparelho, sem tela por enquanto (para um perfil futuro): partidas, vitórias por nível, rodadas, rodadas com a menor soma, menor soma já feita, cortes certos e errados, batidas e batidas certas.
- Decidido para depois: tela de perfil com as estatísticas.

**Desafio do dia (03/12/2026).** Decidido: uma rodada só, uma tentativa por dia, resultado em texto com emojis.
- Botão "Desafio do dia #N" na capa (#1 em 03/12/2026). Todos recebem as mesmas cartas no mesmo dia: a distribuição e os sorteios dos adversários saem da data. Mesa fixa: você + 3 adversários no nível Taverneiro. O topo mostra "Desafio #N".
- Começar já conta como a tentativa; dá para continuar se fechar no meio. Se começar outra partida antes de terminar, o desafio do dia fica como não concluído.
- Resultado: pontos, colocação (1º a 4º), se bateu certo ou errado, cortes certos e as cartas finais como quadradinhos coloridos (8 amarelo, 1 a 4 verde, 5 a 9 laranja, 10 a K vermelho, vazio preto), sem revelar as cartas. Botão Compartilhar (no celular abre o compartilhar do aparelho; no computador copia o texto). Exemplo:
  Novidade · Desafio #1 / 🥇 3 pontos · 1º de 4 / 🟨🟩⬛🟩 · ✅ bati certo · ✂️ 1 / link do jogo.
- Depois de jogado, o botão da capa mostra ✓ e abre o resultado do dia. O desafio não entra nas estatísticas da partida normal.
- Capa com o celular deitado: o leque de cartas some para o logo e os botões caberem.
- **Desligado por enquanto (03/12/2026):** o botão do desafio do dia saiu da capa. O código continua no jogo, desligado (`DAILY_ON` em src/main.ts), para voltar no futuro.

**Botões (03/12/2026).** Testadas seis bordas (prototipos/fase8-botoes.html): atual, placa entalhada, pesponto de couro, cantoneiras de ferro, pixel e rebites. Escolhida a placa entalhada; depois, entre as variações (original, filete duplo, cantos côncavos e linha mais fina), escolhida a **linha mais fina**: cantos chanfrados e moldura de ouro de 1 px em todos os botões do jogo (capa, topo, mesa, janelas, configurações e nova partida). Dourados: Jogar, Descartar, Começar e as escolhas ligadas. Bater em vinho, com brilho vermelho pulsando quando pode bater. O ícone redondo de som da capa continua igual.

**Personagens (03/12/2026).** Decidido: loja com moedas ganhas jogando (dinheiro de verdade fica para quando houver servidor e login), personagens entram antes da publicação, e primeiro a lista de peças e personagens, depois a arte. Lista aprovada em PERSONAGENS.md: loja só com personagens prontos (peças extras só por conquista), moedas calibradas para cerca de 20 partidas por personagem. Próximo: protótipo de estilos dos retratos.

**Retratos (03/12/2026).** Primeiro protótipo (gravura de baralho, pintado, papel recortado, camafeu) recusado: "básico e redondo". Segundo protótipo com cinco técnicas da época (vitral, xilogravura, iluminura, caricatura, peça entalhada; prototipos/fase9-retratos.html): escolhido o **vitral**. Elaboração em prototipos/fase9-vitral.html: personagens de perfil, vidro com textura e luz, chumbo acompanhando rosto e roupa, placa de vidro com o nome, cores próprias por personagem; comparação de fundos (raios com auréola, losangos, céu da noite), arcos (gótico ou pleno), expressões e troca de peças.

**Ideias do vitral aprovadas (03/12/2026):** registradas em PERSONAGENS.md §8 (efeitos na mesa, personalização, Oficina do Vidraceiro, moeda cacos, medalhões, perfil e capa). Próximo: traço dos personagens de frente, mais cartunesco.

**Traço dos personagens aprovado (03/12/2026):** vitral de frente com traço de HQ simples (prototipos/fase9-personagens.html): chumbo grosso como contorno, rostos de formatos diferentes, olhos grandes, fundo de losangos na cor de cada um e placa com o nome. Ajustes pedidos: lenço da Ana justo na cabeça, barba do Caio legível. Oficina do Vidraceiro desenhada no mesmo traço (prototipos/fase9-oficina.html): O Bardo, A Cartomante, O Ferreiro, A Caçadora, O Alquimista, A Ladra, O Cavaleiro, A Feiticeira, O Rei e A Rainha, com molduras de ouro, prata, ferro ou ouro real e preço em cacos.

**Montador de personagem (03/12/2026, aprovado em 06/12/2026):** protótipo em prototipos/fase9-montador.html; peças, regras de encaixe e conferência descritas em PERSONAGENS.md §9. Corrigidos na conferência: aba do capuz e do elmo mais fina, capuz com largura mínima nos rostos finos, bigodão sem cobrir a boca, coque e cabelo espetado presos debaixo de chapéu.

**Personagens no jogo (06/12/2026):** retratos em vitral na mesa com os efeitos combinados, cacos, medalhões, Perfil, Montador e Oficina do Vidraceiro (detalhes em PERSONAGENS.md §10). Otimizações para o jogo aguentar: retrato pintado uma vez como imagem, fundo como padrão repetido, miniaturas leves no montador. Com 6 jogadores no computador, as cartas dos adversários ficaram um pouco menores para caber o retrato de cada um. Testes automáticos: 43 (6 novos dos personagens).

**Ajustes pedidos (06/12/2026):**
- Capa: texto dos botões em maiúsculas centralizado (Aprender).
- Mensagens: os acontecimentos (descartes, cortes, erros, poderes, batidas) vão só para o histórico (☰); na tela ficam apenas os pedidos (Espiar, Sua vez, poderes, entrega de carta, avisos). "Vez de Fulano" saiu: a janela acesa mostra de quem é a vez.
- Reações: saem o botão Reagir e os balões de frases; ficam as expressões dos personagens.
- Mesa padronizada: cada lugar é um bloco igual (cartas 2×2, retrato à direita, nome embaixo). Computador: até 3 adversários numa fileira em cima; com 4 ou 5, um de cada lado na altura do monte e o resto em cima. O tamanho das cartas sai da tela para manter pelo menos 28 px entre os lugares e longe do monte e do aviso de corte. Conferido sem sobreposição de 2 a 6 jogadores em 11 tamanhos de tela; não foi preciso limitar a 5 jogadores.
- Bater maior, no canto de baixo à esquerda (no celular, a sua mão desliza para a direita para não encostar); aviso de última volta à direita.
- Montador: as miniaturas de Fundo mostram o desenho de verdade; escolher uma peça não volta mais para o topo da tela.
- Para depois: refazer os sons.

**Correções (06/12/2026):**
- Cores apagadas ao abrir pelo link dentro do app do Claude: o navegador embutido aplicava um "modo escuro automático" por cima. A página agora declara que já é escura (meta color-scheme), e o navegador deixa as cores como estão. Conferido com o modo escuro forçado ligado.
- Travada na animação de abertura: a capa era redesenhada a cada retrato pintado em segundo plano, reiniciando as animações. Agora a capa é desenhada uma vez; os retratos só são pintados quando a partida começa; a textura do vidro é gerada uma vez e reaproveitada; as 52 cartas são preparadas aos poucos; e a animação da capa só começa quando o carregamento termina. Medido num celular simulado 4× mais lento: abertura sem nenhum quadro travado; partida com 6 retratos também.

### Celular em pé: mesa em faixas (dez/2026)
- Testamos "celular obrigatoriamente deitado" e o tutorial em coluna à direita: **ficou estranho e foi desfeito**. O jogo continua livre (em pé ou deitado).
- **Celular em pé** agora é diagramado em faixas, de cima para baixo: barra → adversários (até 3 por fileira) → aviso → monte e descarte → espaço do corte → sua mão (com Bater à esquerda).
- O tamanho das cartas sai da tela; a sobra vira espaço igual entre as faixas. Nada se sobrepõe de 2 a 6 jogadores, até em celular pequeno (360×640).
- **Tutorial no celular em pé:** a explicação tem faixa própria no rodapé e a mesa sobe para dar lugar; a caixa nunca cobre cartas, monte ou botões.
- "Última volta" fica à esquerda do monte; avisos com botão ficam mais compactos no celular.
- **Ajuste (dez/2026):** sua mão fica **alinhada com o monte e o descarte** (uma coluna embaixo de cada pilha, do mesmo tamanho). As cartas ficaram maiores e a faixa vazia entre adversários e monte diminuiu. O **Bater** foi para a esquerda, entre o monte e a sua mão; "Última volta" fica à direita, na mesma altura. No celular saiu a frase "Toque numa carta igual para cortar" embaixo do "Corte aberto".

### Computador: mesa ajustada (dez/2026)
- **Adversários mudam de tamanho conforme a quantidade:** com poucos jogadores as cartas deles ficam maiores; com muitos, menores. O tamanho sai da altura da tela.
- **Sua mão alinhada com o baralho:** suas cartas têm o mesmo tamanho do monte, com uma coluna embaixo do monte e outra embaixo do descarte (igual ao celular).
- **Mensagem** ("Espie a sua fileira de baixo", "Sua vez…") fica **à esquerda do monte**, na altura dele, espelhando o "Corte aberto", que fica à direita do descarte.
- **Bater** fica logo à esquerda da sua mão; a carta comprada fica à direita.

### Adversários: não batem se isso os tiraria da partida (dez/2026)
- **Trapaceiro** e **Taverneiro** olham quanto falta para o limite (50 ou 30). Se a soma da mão ultrapassaria o limite, **não batem**: seguram a batida e continuam reduzindo.
- O Trapaceiro conta as cartas que ainda não viu como 6 (é cauteloso); o Taverneiro só faz essa conta quando conhece todas as suas cartas. O Aprendiz continua ingênuo.
- Motivo: a Ana bateu com mais de 5 pontos sabendo da soma, mesmo precisando de menos para continuar no jogo.

### Computador: mesa em arco e botão Espiar (dez/2026)
- **1×1:** todas as cartas do mesmo tamanho (adversário, monte e sua mão), e o adversário fica alinhado com o monte, como espelho seu.
- **2 ou 3 adversários:** fileira em cima; monte e mão um pouco maiores que os adversários.
- **4 ou 5 adversários:** em **arco**, como numa mesa redonda (dos lados, nas diagonais e em cima), ocupando os espaços vazios em volta do monte. Nada nos cantos.
- O tamanho é o maior possível sem nada encostar (barra, monte, corte, sua mão, Bater, avisos), calculado para cada tela.
- **Espiar:** no lugar da frase "Espie a sua fileira de baixo", um **botão curto "Espiar"** ao lado da sua mão (no celular em pé, entre o monte e a mão).
- Avisos no computador ficam à direita da sua mão; o tutorial, embaixo à esquerda; "Última volta", acima do Bater.

### Estudo de equilíbrio (simulador) (dez/2026)
- Novo simulador sem tela (`npm run sim`): milhares de partidas entre adversários, medindo rodadas, batidas, cortes e vitórias por nível.
- Achado: o Trapaceiro batia com 8+ pontos em 42% das batidas e só tinha a menor soma em 41%. **Ajuste aplicado:** ele compara a própria soma com o que sabe das mãos dos outros e bate com até 7 (antes 9). Batidas com 8+ caíram para 15%; contra o Taverneiro ganha 80–88%.
- Sugestões em aberto: regra opcional "risco de bater" para mesas de 6; botão "Passar" na janela de corte; nível intermediário entre Aprendiz e Taverneiro.

## Janela de corte: padrão de 2 segundos

- O tempo padrão da janela de corte passou de 4 para 2 segundos no total (ainda dá para escolher 3, 4 ou 5 s em ⚙). Quem já tinha escolhido um tempo volta para o novo padrão.
- Os adversários cortam dentro desse tempo (entre 0,6 e 1,7 s com 2 s).
- Decidido não fazer: regra "risco de bater". O Aprendiz continua como está.
