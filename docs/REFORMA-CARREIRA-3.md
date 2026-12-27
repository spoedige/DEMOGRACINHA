# Reforma da carreira, terceira rodada (D94)

A camada de jogo foi reescrita. A versão anterior continua jogável em `public/classico.html`, com os testes dela.

## O que estava errado, medido

| Queixa | Medição na versão anterior (60 carreiras, 32 anos) |
|---|---|
| Cartas escritas não aparecem | 54 de 143 momentos nunca apareceram |
| Repetição | os mesmos 10 momentos em 50 ou mais das 60 carreiras; "agenda em Brasília" em todas as 50 rotinas |
| Convites iguais | Ministério das Cidades 225 vezes, Turismo 204, Embratur 109, BNDES 101 |
| Partida quebra | 11 de 60 travaram (8 por capital de entrega negativo, 3 por filiação inválida) |
| Relatório anterior | dizia 280 de 280 testes; o conjunto tinha 282, com 1 falha |

A causa comum era a arquitetura: cartas sem dono de cargo, sorteio com reposição e três lugares diferentes guardando o cargo atual. Por isso não houve remendo.

## O que saiu
Rotina anual, cartas de agenda, abas, listas suspensas, avisos de força do partido, números de efeito na tela, bolsos separados, capital de entrega.

## O que entrou
1. **Ciclo de dois anos.** Até três cartas, uma escolha de destino e, se houver, a urna. Uma vida fica em torno de 65 toques.
2. **Portão de cargo.** Cada carta declara em que cargos existe. O compilador recusa carta sem cargo e o teste joga 240 carreiras conferindo.
3. **Baralho sem reposição.** 289 cartas. O que saiu numa carreira perde peso nas seguintes.
4. **Memória.** Escolhas plantam sementes que voltam anos depois, com a data e o rótulo do que o jogador fez.
5. **Oposição com nome.** Um rival por carreira, com cargo, partido, placar de confrontos e jogadas próprias. O medidor Oposição define a frequência dos ataques.
6. **Caráter.** Três eixos (honesto ou desonesto, conciliador ou brigão, populista ou técnico) formam 11 famas. Cada fama abre uma jogada exclusiva nas crises.
7. **Destino em três cartões.** Reeleição, disputa maior, vice, convite, partido ou volta para casa. A chance mostrada é a usada no sorteio.
8. **Sonho.** Objetivo de vida escolhido no começo e cobrado no fim.
9. **Escolha de partido na urna.** Tela exclusiva, só número e sigla. O jogo não diz se é forte ou fraco.
10. **Tela parada.** Painel de altura fixa; ícones e setas no lugar de texto; linha do tempo e cabeçalho leem o mesmo cargo.
11. **Legado.** Placa, 30 títulos e estante entre carreiras.

## Calibração (calibrar)
Medida em simulação, 250 carreiras por perfil, sem jogador humano.

| | Escolhas ao acaso | Sempre a melhor chance de subir |
|---|---|---|
| Decisões por carreira | 68 | 67 |
| Vitórias e derrotas | 5,5 e 5,8 | 9,8 e 4,4 |
| Prefeitura | 73% | 87% |
| Câmara dos Deputados | 16% | 48% |
| Governo estadual | 10% | 12% |
| Presidência | 4% | 4% |
| Jogadas da oposição | 5,5 | 6,5 |
| Memórias que voltaram | 2,6 | 2,5 |

O jogo é mais generoso que a realidade de propósito: na coorte de vereadores eleitos em 2008, 3,5% chegaram a prefeito e 0,14% a deputado federal até 2024 (`data/consolidado/trajetorias.json`).

Cobertura: em 250 carreiras apareceram 267 a 269 das 289 cartas. As restantes dependem de cargo raro ou de consequência específica. Quem joga seis carreiras seguidas com o mesmo estilo vê cerca de 120 cartas distintas, e na sexta 67% das cartas já são conhecidas. É o próximo ponto a melhorar, com mais cartas municipais e de bastidor.

## Pendências
- Duração real: a estimativa de 6 a 9 minutos vem da contagem de toques e tempos de animação (a confirmar com jogador).
- Parâmetros legais usados só como contorno (idades mínimas, reeleição única no Executivo, inelegibilidade de oito anos) seguem `docs/regras-e-mundo.md`.
- Presidência: poucas carreiras chegam lá, então suas cartas foram menos exercitadas.

## Ajustes de 25/12/2026, após o primeiro teste do autor
- Corrigido: o avanço automático mudava a partida sem redesenhar a tela, e o toque seguinte quebrava o jogo. Os testes usavam animação reduzida e não passavam por ali; há teste próprio agora.
- Corrigido: sair da tela durante a apuração ou uma aposta gerava erro.
- O jogo não tem mais rostos (decisão do autor). Ícone do cargo no cabeçalho e no legado, ícone do papel na aba Gente. A linha do tempo ganhou a altura.

## Escada de cargos e legado (segundo teste do autor)
- **Terceiro mandato seguido.** A contagem zerava com a renúncia no segundo mandato. Agora o jogo olha os dois períodos anteriores na linha do tempo: quem ocupou a cadeira nos dois precisa ficar um mandato fora, também como vice. Dois mandatos, um período fora e nova eleição continuam possíveis, como na lei; a partir da terceira eleição para a mesma cadeira há desgaste (calibrar).
- **Escada explícita.** Vereador, vice-prefeito, prefeito ou deputado estadual, deputado federal ou vice-governador, senador, governador, presidente. Cada topo tem um próximo degrau natural, que aparece sempre que a lei e a chance permitem, e saltos ousados. Não há oferta de descida: prefeito não volta a vereador, federal não volta a estadual.
- **Deputado estadual** sumia para prefeito no meio do mandato, porque os dois cargos tinham o mesmo nível.
- **Meio de mandato** ganhou escolhas próprias: obras, projetos, apoios, rua, caixa ou saúde. **Fim do segundo mandato** no Executivo oferece eleger o sucessor, e o resultado muda quem governa.
- **Fama** sai de "Em formação" depois de dez anos.
- **Criação** pede o estado e depois a cidade, e guarda nome, origem e lugar para a próxima carreira.
- **Legado** virou um cartão em imagem com cargos, eleições, feitos, manchete, conquistas e sonho. O mesmo cartão é compartilhado.
- As tabelas de calibração acima são anteriores a esta mudança. Medição nova, 250 carreiras por perfil: ao acaso, prefeitura 78%, estadual 40%, federal 40%, Senado 19%, governo 9%, Presidência 4%; buscando a melhor chance, 93%, 39%, 59%, 29%, 15% e 2%.

## Profissões, rivais, raras e golpe (terceiro teste do autor)
- **Profissões.** Antes só mudavam os números do primeiro dia, que sumiam em poucos anos. Agora são 16, cada uma com dom que rende todo ciclo, bônus de voto em certos cargos, convites da área, duas jogadas próprias e duas cartas exclusivas garantidas. O id `comunicador` virou Influencer.
- **Sonho.** Saiu. Valia só 15 pontos no fim. Três dos objetivos viraram conquistas silenciosas.
- **Rivais.** Um por esfera (cidade, estado, país). Disputa majoritária enfrenta o rival em menos da metade das vezes, e quem perde duas vezes ou envelhece sai de cena.
- **Jogadas de fama.** Eram uma por fama, oferecida a cada ciclo se não fosse usada. São três por fama, com intervalo de três ciclos e no máximo duas ofertas cada. O eixo técnico anda mais devagar: a fama de Técnico caía em dois terços das carreiras.
- **Convite de partido.** Cacife baixo ou legenda pequena atrai partido maior e próximo, com carta de anuência, sem perda de base nem de mandato (Constituição, art. 17, § 6º).
- **Cartas raras** (`tipo=rara`), com a linha "Aconteceu". Fontes em `docs/fontes-raras.md`.
- **Golpe.** Presidente pode receber uma minuta. Assinar dá certo em menos de 40% das vezes. O regime tem baralho próprio, cai mais fácil a cada ano e o legado é sempre "Placa arrancada".
- Exigência de voto recalibrada por causa dos dons (calibrar).

## Debate e promessa (quarto pedido do autor)

- Conteúdo em `data/catalogo/carreira/14-campanha.json`: 24 perguntas e 21 promessas. Código na seção `/* == CAMPANHA == */`.
- Ordem: disputar, promessa, debate, apuração. O adversário do debate é o mesmo da apuração. Vice não passa por debate nem promessa.
- Debate: sempre para governador e presidente e na primeira disputa de cada cargo; nas seguintes, metade das vezes. Repetir o estilo no mesmo debate tira 15 pontos de chance. Cada bloco vale 1,7 ponto na força eleitoral (calibrar).
- Promessa: sete tipos de meta (feitos, caixa, oposição, rastro, permanência, partido, povo). A ficha mostra o andamento. Cumprida vale +2,5 na próxima urna; quebrada, -3 (calibrar).
- Exigências de voto subiram para compensar: PREF 56, SEN 72,5, GOV 81, PRES 70 (calibrar).
- Lote 3 de cartas (40) integrado, com sete consequências restritas ao cargo de origem.

## Sétimo pedido: apadrinhar, idade, cláusula, redes e velocidades

- **Apadrinhar** (`S.afi`): dois nomes com traço, a partir do terceiro ciclo. Sobe de degrau, rende bônus, ajuda na urna e na sucessão. Com lealdade em -2 ou menos, pode romper e virar rival.
- **Cláusula de desempenho:** 2,5% até a eleição de 2030 e 3% depois, somada por federação (a confirmar em `docs/regras-e-mundo.md`). Abaixo dela: -4 de caixa por ciclo, -3 na força majoritária e saída livre do partido. A força nacional varia após cada eleição geral (calibrar).
- **Redes** (`S.rede`): uma postagem por ciclo, em carta ou na hora da eleição. O estilo em alta muda por semente. Vale até 4,5 pontos na urna (calibrar).
- **Imprensa:** relação `im` muda em 8% por ponto o tamanho das crises de oposição, e soma meio ponto na urna (calibrar).
- **Vice:** cabeça de chapa com nome, partido e força. Três acordos antes da apuração.
- **Roleta:** saúde abaixo de 12 ou sorteio por idade, com intervalo de dois ciclos. Operar custa 18 de caixa.
- **Velocidades** (`S.ritmo`, escolhida no cadastro): expressa usa uma carta por ciclo com efeito 1,4 vez maior, e debate só para governador e presidente. Medido: 57 toques contra 91 na normal e 108 na lenta.
- **Repetição entre carreiras:** 14% das cartas vieram de uma das duas carreiras anteriores, contra 28% antes. Carreira abandonada agora conta como vista.
- Exigências: EST 62, FED 65, SEN 78, GOV 88, PRES 79 (calibrar).

## Oitavo pedido: auditoria de cargo e pasta

- Lidas todas as cartas por cargo. 25 restritas à pasta certa ou ao cargo certo e 8 reescritas. Exemplos: "Três inaugurações" saía para qualquer secretário estadual; vereador fechava acordo da coleta de lixo; deputado parava mina.
- `se=pasta:` vale só para quem tem pasta. Prefeito, governador e presidente passam sempre.
- `26-pastas.txt`: 23 cartas para as pastas sem carta própria. Correios e Porto de Santos ganharam pasta própria.
- Lote 4 do Gemini integrado com um texto encurtado: 6 histórias em três níveis.

## Nono pedido: idades

- `FAIXA` no motor guarda as seis entradas; `JOV`, os caminhos de dois anos do Militante Jr.
- `27-jovem.txt`: 12 cartas para menores (`onde=jov`) e duas que voltam na vida adulta.
- Calibração (melhor chance, 160 carreiras por idade, tudo a calibrar): chegam a governador 55, 54, 48, 43, 8 e 44% (15, 18, 24, 35, 50, 65); a presidente 14, 11, 6, 3, 1 e 2%.
- Depois de 28 anos de vida pública, disputas de Senado para cima ficam mais difíceis; sem isso, quem começava aos 15 virava presidente em metade das carreiras.

## Décimo primeiro pedido: oposição e absurdo

Valores em (calibrar).

- **Frentes da oposição** (`== OPOSIÇÃO ==`, estado em `S.fr`). Ocupam a vaga de uma carta, então a carreira não fica mais longa. Entre uma frente e outra há pausa de dois ciclos com mandato e quatro sem.
  - Plano do rival: CPI (só com mandato), caça à base ou invasão do reduto. Três passos. Bloquear recua ou avança, negociar segura e custa caixa, ignorar avança. Dois acordos encerram. Completo: perda forte e desconto na urna por até dois ciclos; a CPI tira o mandato em 40% dos casos.
  - Cabo de guerra: só com mandato, dez pessoas no plenário. Toda carta com efeito grande em base ou oposição puxa uma. Com três ou menos, feito de carta trava. Com dois ou menos, votação do mandato: perder cassa e deixa inelegível por oito anos; renunciar antes do pedido preserva os direitos. Com nove, o jogador ganha o plenário.
- **Peso na urna:** a oposição desconta a partir de 15 (era 30), com fator 0,16 (era 0,11). A exigência de Senado, governo e Presidência caiu 1, 3 e 3 pontos para compensar.
- **Momento absurdo** (`== ABSURDO ==`, estado em `S.abs`): um por carreira, sorteado entre pastel, teleprompter, jingle, jegue e tesoura. O perfil guarda `a:<nome>` para não repetir o da carreira anterior. A frase do teleprompter e a rima do jingle vão para o cartão final; o jingle volta dois e cinco ciclos depois.
- **Medição** (simulação, 160 carreiras, início aos 18): chega a governador 44% antes, 44% agora respondendo bem à oposição, 33% respondendo ao acaso. Custo médio da oposição: 3,4 pontos de chance (era 0,4).

## Décimo segundo pedido: tesouro, toga e militância

Valores em (calibrar).

- **Condições novas nas cartas:** `partido:`, `uf:` e `cargo:`. Tipos novos: `mil` (militância) e `fixa` (acionada por `fixas()` no motor, com hora marcada).
- **Descoberta** (`== TESOURO ==`, `S.tes`): quatro recursos, cinco saídas, chance à vista. O texto dá uma pista que aumenta uma das chances. Acerto: poder e desconto na urna por dois ciclos. Erro: recessão e cabo de guerra começando em três. Desvio flagrado: perda do cargo, prisão e oito anos inelegível.
- **Supremo** (`== TOGA ==`): advogado com mais de 35 e menos de 70, cacife 50 ou mais. Saída por renúncia, aposentadoria voluntária (65 ou 62 anos, simplificada) ou compulsória aos 75. Quem volta pode disputar até os 82. Na simulação com 400 advogados, 29% passam pelo Supremo e 12% pela PGR.
- **Postos novos:** Meio Ambiente (município, estado e ministério), Minas e Energia, AGU, Justiça estadual, procuradoria do município, PGR e sete ocupações fora do cargo. Cada ocupação é oferecida uma vez por carreira.
- **Oposição:** pausa entre frentes caiu para um ciclo com mandato e três sem. Plano completo planta uma carta de consequência (`op-cpi`, `op-base`, `op-reduto`). A tela de eleição mostra quantos pontos a oposição tira.
- **Medição** (160 carreiras, início aos 18): chega a governador 44% respondendo bem à oposição e 33% ao acaso, igual à rodada anterior.

## Décimo terceiro pedido

- **Planos do rival** (`PLANO`): CPI, base, reduto, dossiê, legenda e vídeo. Cada um dura até três cenas; a tela diz o que acontece no passo 3. Pausa de dois ciclos com mandato e cinco sem. As telas de plano caíram de 8,5 para 5,3 por carreira.
- **Militância:** até quatro cartas em PL, Republicanos, PP, PSOL, UP, PCO e PSTU, com oito novas. Agora também saem para quem tem cargo de confiança.
- **Teleprompter:** cinco falas. PL, Republicanos e PP recebem as quatro novas e caem nele com mais frequência.
- **Defesa:** quatro cartas do ministério, a escolha do ministro e a minuta com o quartel (38% de base, calibrar).
- **Versão:** `node tools/carreira.js` grava o carimbo no HTML e em `public/versao.txt`. Rodar depois de qualquer mudança no HTML.
- **Medição** (480 carreiras, início aos 18): governador 40% jogando bem e 36% ao acaso. Antes, 42% e 33%.

## Décimo quarto pedido

- Motor: seção `/* == ENCENAÇÕES == */` até `/* == ROLETA == */`. Toda tela nova é `S.tela = { t: "cen", k, tit, tx, ops, vis }`, pintada por `pintarCen`. `extra()` escolhe a encenação do ciclo; `jogarCen()` despacha.
- Cartas em `32-arquetipos.txt`: herança do governo anterior, estelionato, forças ocultas, quem você formou e oito cartas de arquétipo. As de `tipo=fixa` entram por `fixas()`.
- Comandos novos em carta: `!urna:N` (soma N na chance até o próximo ciclo), `!trai`, `!posto:id`, `!rompe`. Efeito novo: `rede` (seguidores). Condição nova: `se=arq:out,sal,fe,vil`.
- Calibração (estimada, 160 carreiras por início, escolhendo a melhor chance): governador em 38% (início aos 18; antes 33%) e 39% (aos 24; antes 28%). Exigência de governador subiu de 85 para 86, de senador de 77 para 77,5 e de presidente de 76 para 77. A carreira ficou cerca de 10% mais longa (120 para 132 toques aos 18).

## Décimo quinto pedido

- Motor: seções `/* == OPERAÇÃO ÀS SEIS == */` e `/* == DUAS PESQUISAS == */`, no mesmo esquema das encenações.
- Lote 6 incorporado: 25 cartas, seis histórias de três capítulos para presidente e ministérios. Três textos ajustados na revisão.

## Décimo sexto pedido

- `NA_CAMPANHA` prende teleprompter e jingle à campanha. `familia` filtra adversários, coligação e derrotados. `primeiroTurno`, `telaApoio` e `jogarApoio` ficam na seção de campanha.

## Décimo sétimo pedido

- A trilha "Que tipo de figura é você?" e o placar saíram. `observar` compara cada escolha com as alternativas da mesma carta (`TOM`), e `papelPronto` decide se há padrão.
- Frequência simulada do apelido: 8% das carreiras ao acaso, 20% a 26% com estilo definido (estimativa).
- `GOV` 86 para 84 e `SEN` 77,5 para 76 em `chance`, porque as perguntas antigas davam pontos (calibrar).
- Publicação pela Cloudflare enquanto a Netlify estiver sem créditos (decisão 70). Envio para a `main` só com ok do autor.

## Décimo oitavo pedido

- Auditoria sem publicação: envio para a `main` só com ok do autor. Perda de mandato antes: 16% das carreiras ao acaso e 22% jogando com cuidado, 70% delas pela votação do cabo de guerra (simulação).
- Segunda passada: leitura das 667 cartas, 800 carreiras simuladas com checagem de estados impossíveis e partidas gravadas por 16 versões anteriores levadas até o fim na atual. Regras em `docs/decisoes.md`, 67 a 69.
- Relato de jogador: dois candidatos do PT ao governo. Causa: a urna do vice sorteava adversário pelo partido do jogador, não pelo do titular. Regras em `docs/decisoes.md`, 71 e 72.
- Auditoria externa conferida, cassação mais rara e golpe do Marechal: `docs/decisoes.md`, 73 a 75. Perda de mandato em simulação: 9% ao acaso e 6% jogando com cuidado (antes, 11% e 14%).
- Seguidores, vazamento raro, exílio com anistia, marechal em 3% e lembranças do fim: `docs/decisoes.md`, 77 a 81.
