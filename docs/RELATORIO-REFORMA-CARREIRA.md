# Relatório da Reforma de Carreira do DEMOGRACINHA

Este documento registra todas as correções, recalibrações e novos sistemas implementados na reforma do simulador político **DEMOGRACINHA**, inspirada no ritmo de carreira de tela única do Copero e adaptada à dinâmica política e eleitoral brasileira.

## 1. Diagnóstico inicial e correções estruturais (Fase 1)

### 1.1 Bugs corrigidos no motor e na interface
- **Escolha de partido no Passo 4 (criação de personagem):** corrigido o bug em que selecionar manualmente um partido no Passo 4 era sobrescrito ao recarregar os dados reais da UF ou iniciar a partida. A seleção manual (`partidoManual`) agora é preservada inclusive após o carregamento assíncrono dos dados eleitorais do estado.
- **Loop infinito de cargos de entrada (Assessoria):** corrigido o travamento em que o personagem recebia convites de nível 1 repetidamente sem conseguir subir para cargos de nível 2 a 5. Foram adicionados trava antirregressão para quem já atingiu nível 2+, intervalo de repetição de 4 anos para nível 1 e redução dos patamares de destravamento (`TRAVA` em `32`/`45` e `CACIFE_DEGRAU` em `0/18/28/40/52`).
- **Mudança de domicílio eleitoral:** corrigida a ausência de inicialização de `base.municipios[dest.id]` ao trocar de cidade.
- **Fundo Eleitoral (FEFC) na campanha:** `Candidatura.maquinaDe` passou a somar `bolsos.fundoCampanha` na mobilização real da campanha, além da distribuição dinâmica do FEFC em `J4` (respeitando partidos que não recebem fundo, como o `NOVO`, e partidos que caíram na cláusula de barreira).
- **Fluxo de caixa pessoal e crescimento orgânico:** `Turno.manutencaoAnual` passou a creditar subsídio/renda anual determinística conforme o cargo ou função, evitando que o caixa pessoal zere automaticamente, e a gerar crescimento orgânico de `capitalEntrega` e conversão de notoriedade em popularidade durante mandatos com baixa rejeição.
- **Texto e calendário:** corrigido `"credibilidade -"` para `"credibilidade cai"` em `Turno.custoTroca`; corrigida a duplicação de `"Agosto"` em `quando(t)` (`J5` agora exibe `"Setembro de AAAA"`); corrigido o rótulo de nomeações para `"Cargo de confiança"` / `"Atuação partidária"` (em vez de `"Mandato em curso"`); corrigida a pontuação dupla na linha do tempo (`"Decisão de carreira"`).
- **Apuração de votos mais ágil:** reduzido o tempo de atraso da animação em `nvApuracao` para manter o ritmo fluido entre ciclos.
- **Gating de evento fora de contexto:** em `data/catalogo/degrau-2.json`, o evento `proposta-de-grupo-de-interesse` passou a exigir `carreira.mandatosEletivos >= 1`, evitando propostas de emenda parlamentar para personagens sem mandato.

### 1.2 Recalibração eleitoral por porte de município
- **`data/catalogo/origens.json`:** `escalaPorte` recalibrado de `{ referencia: 2000, expoente: 0.6, piso: 0.05 }` para `{ referencia: 8000, expoente: 0.35, piso: 0.18 }`, reduzindo a punição excessiva sobre municípios médios, grandes e capitais.
- **`Modelos.montar`:** rivais sintéticos na disputa de `VEREADOR` passaram a escalar suavemente conforme o eleitorado (`fpSint = Math.max(0.55, Math.pow(30000 / ctx.eleitorado, 0.18))`), refletindo o voto de nicho em grandes cidades.
- **`Turno.apoioCampanha`:** reduzido `APOIO_REF` de `24` para `14`, viabilizando a primeira eleição proporcional quando o jogador investe em base e articulação.

#### Resultado verificado em simulação de 16 anos (2026 a 2042, 4 portes de cidade)
| Município | Eleitorado | Vitórias / Disputas | Cacife final | Trajetória observada |
| :--- | :--- | :--- | :--- | :--- |
| Passa e Fica (RN) | 10 mil | 4 / 7 | 41 | Progressão local consistente |
| Barreiras (BA) | 107 mil | 4 / 8 | 55 | Ascensão municipal para estadual |
| Feira de Santana (BA) | 427 mil | 4 / 8 | 49 | Competitividade em cidade grande |
| São Paulo (SP) | 9,3 milhões | 4 / 6 | 45 | `VEREADOR x2 -> DEPUTADO_ESTADUAL x2` |

## 2. Coalizões políticas, Situação/Oposição e Cláusula de Barreira viva (Fase 2)

- **Coalizões em três blocos (`Turno.governosReais`):** o governo municipal, estadual e federal deixou de ser tratado como bloco de um único partido. A montagem agora forma coalizões realistas em três posições (`situacao`, `independente` e `oposicao`) com base no espectro partidário (`espectro.json`), renovadas a cada ciclo eleitoral.
- **Cláusula de barreira em todas as eleições gerais (`Carreira.avancar` / `aplicarClausula`):** a avaliação passou a rodar em `2026, 2030, 2034, 2038...` (usando o patamar permanente de 2030 a partir de 2030).
- **Reacomodação partidária (`Turno.reacomodarPartidos`):** partidos pequenos que não superam a cláusula de barreira podem ser incorporados por legendas maiores (até 2 por ciclo, com migração automática e justa causa sem perda de mandato se atingir o partido do jogador), e novas legendas fictícias (`NOVOS_PARTIDOS`) podem surgir periodicamente no tabuleiro nacional.
- **Identidade visual dos partidos:** atualizadas as cores dos 29 partidos em `data/consolidado/partidos.json` e no JSON embutido em `public/index.html`, removendo rótulos congelados de `"em 2024"` nos painéis de mercado e candidatura.
- **Aposentadoria voluntária:** `Turno.PAR.aposentadoriaVoluntaria = true`, permitindo que o jogador escolha quando encerrar a carreira, sem corte compulsório aos 75 anos.

## 3. Tela única unificada, Mercado de Cidades e Bastidor ativo (Fase 3)

- **Tela única como padrão em `/`:** a interface unificada estilo Copero passou a ser a entrada principal do jogo (`NOVO = true` por padrão), mantendo a tela antiga acessível por `?classico=1`.
- **Cartão de carreira com identidade visual:** destaque de **Cacife (0 a 99)** com cinco faixas visuais (`tier-grafite`, `tier-bronze`, `tier-prata`, `tier-ouro`, `tier-real`), borda colorida na cor do partido atual, indicador de saúde, faixa de troféus de mandatos (`nvTrofeus`), quebra limpa das etiquetas no celular (sem rolagem horizontal) e barra direta de 3 botões (`Partido | Cidade | Bastidor`).
- **Gaveta simplificada:** removidas duplicidades da gaveta (`Mudar de partido`, `Ritmo` conflitante e aba clássica embutida).
- **Bastidor ativo (`Turno.jogadasBastidor` / `Turno.executarBastidor`):** 1 jogada estratégica por ciclo usando Cacife, caixa ou saúde:
  - Limpas: *Pressionar a direção do partido*, *Apadrinhar aliado*, *Ofensiva de oposição contra o governo* (para oposição), *Pleitear espaço na coalizão* (para base/independentes) e *Tirar licença e cuidar da saúde*.
  - Trilha do Vilão (`Arquivo Vermelho`): *Caixa 2 e esquema de bastidor* (+R\$ 80.000 imediatos com risco de investigação futura) e *Dossiê contra adversário / Articular blindagem na bancada* (reduz rejeição ou tenta arquivar investigação em curso).
- **Mudança estratégica de domicílio (`Turno.podeMudarDomicilio` / `nvPainelDomicilio`):** botão `Cidade` no cartão principal com busca livre de municípios e 3 sugestões estratégicas (*Recomeço no interior*, *Subir de palco na UF* e *Outro estado*).
  - **Fuga estratégica para município menor (`recomeco:interior`):** quando o jogador se muda para uma cidade significativamente menor, reduz a rejeição local pela metade, permitindo reconstruir a imagem após crises ou escândalos.

## 4. Imprensa viva, 36 Momentos, Envelhecimento e Trilha do Vilão (Fase 4)

- **Imprensa viva (`Turno.manchete`):** faixa editorial `.nv-imprensa` no topo do painel de decisão com três níveis de cobertura conforme o escopo do personagem (*Gazeta de \<Cidade\>*, *Diário do Estado* e *Bastidor Brasília*), reagindo a resultados eleitorais, incorporações/novos partidos, desgaste de saúde, oposição/situação e entradas no Arquivo Vermelho.
- **Expansão do catálogo de momentos (`data/catalogo/momentos.json`):** ampliado de 12 para **36 momentos** distintos (sincronizados em `data/catalogo/catalogo-jogo.json` e `public/index.html`), cobrindo:
  - CPIs e embates de oposição;
  - entrevistas, vazamentos e crises de imprensa;
  - tentações, dossiês e blindagens da trilha do vilão;
  - disputas de liderança partidária e sucessão;
  - lapsos de envelhecimento e saúde debilitada (`lapso-na-entrevista`, `pressao-alta-na-votacao`, `agenda-embaralhada`) para personagens idosos com saúde baixa;
  - ajuste em `grafica-sem-nota` para ocorrer apenas em anos eleitorais.

## 5. Títulos de carreira, Grau de Legado e Verificação (Fase 5)

- **Títulos e Grau de Legado (`Turno.titulos` e `nvLegado`):** ao encerrar a carreira, o resumo exibe o grau final (`Discreta`, `Regional`, `Relevante`, `Destacada`, `Histórica`), até 3 títulos conquistados (como *O Presidente*, *O Governador*, *O Escalador*, *O Incombustível*, *O Fiel*, *O Andarilho*, *O Paraquedista*, *O Recomeço*, *O Persistente*, *O Articulador*) e o histórico colorido de passagens por partidos.
- **Testes automatizados e verificação em navegador:**
  - `node tools/catalogo.js --verificar`: aprovado sem erros.
  - Verificação editorial (`CLAUDE.md`): zero ocorrências de travessão nos arquivos modificados.
  - Suíte unitária do motor (`tests/motor/*.test.js`, incluindo novos testes em `tests/motor/turno.test.js` para Bastidor, Fuga para o Interior, Imprensa e Títulos): **276 testes executados, 276 aprovados, 0 falhas**.
  - Testes de interface (`tests/ui/*.test.js`): atualizados para apontar os testes clássicos de regressão para `?classico=1` e `tests/ui/novo.test.js` para a tela unificada padrão `/`.
  - Verificação ponta a ponta em navegador real na rota `/`: criação de personagem com escolha explícita de partido, carregamento da tela única sem barra `#abas`, funcionamento dos painéis `Partido`, `Cidade` e `Bastidor`, manchetes da `Imprensa`, avanço de múltiplos ciclos e zero erros de JavaScript.

## 6. Rodada de ajustes pós-teste em campo (v2)

Após testes reais de uma carreira completa no celular (95 anos, 24 eleições), foram corrigidos 10 pontos críticos adicionais:

1. **Desbloqueio de Senado, Governo e Presidência em qualquer partido (`Candidatura.ofertas` / `Candidatura.montarDisputa`):** antes, partidos sem chapa majoritária na base de 2022/2024 (como o PSD no RN) ficavam permanentemente bloqueados de lançar o jogador para Prefeito, Senador, Governador ou Presidente. Agora, jogadores com trajetória compatível podem puxar **chapa própria dinâmica (`CH_P_`)** na convenção em qualquer dos 29 partidos; o painel de candidaturas exibe até **4 ofertas** (priorizando cargos de topo) e `Turno.manutencaoAnual` passou a gerar projeção estadual e nacional para Prefeito, Deputado Federal, Senador, Governador e cargos de 1º escalão (Ministros e Secretários Estaduais).
2. **Prazo de desincompatibilização transparente (`Turno.decidir` / `nvPainelDesinc`):** o aviso agora informa exatamente quais disputas daquela eleição ficam liberadas ao deixar o cargo até abril, e pula automaticamente a pergunta se não houver disputa acima do cargo atual.
3. **Peso real ao assumir cargo nomeado (`Turno.seguir` / `nvTempo`):** aceitar um convite governamental (como Ministério ou Secretaria) agora licencia de fato o mandato legislativo (`comLicenca: true`), e tanto o cartão quanto a linha do tempo passam a destacar o cargo nomeado assumido.
4. **Hierarquia rígida de convites e fim da repetição (`Turno.cabeNaTrajetoria` / `Turno.convitesExtras`):** Chefes do Executivo (Prefeito, Governador, Presidente) e mandatários federais (Deputado Federal, Senador) não recebem mais convites de cargos municipais ou inferiores (como SAAE ou Secretaria Municipal). Convites recusados ou já exercidos entram em cooldown de **8 anos**, e cargos do mesmo degrau são embaralhados deterministicamente por semente e ano.
5. **Painel de decisão acima da Linha do Tempo (`telaNova`):** invertida a ordem visual para Cartão de Carreira, Painel de Decisão (com Imprensa) e Linha do Tempo abaixo, eliminando a necessidade de rolar a tela no celular a cada turno.
6. **Botões `Partido`, `Cidade` e `Bastidor` harmonizados (`.nv-acao-btn`):** reestilizados no mesmo sistema visual suave e arredondado do restante da interface.
7. **Tela de Legado legível (`nvLegado`):** substituída a caixa de texto esmagada por um bloco formatado `.nv-legado-resumo` legível, mantendo a cópia para a área de transferência intacta.
8. **Peso real e visível de Origem e Estilo (`Turno.vantagemPerfil` / `nvPainelMomento`):** opções alinhadas à origem ou ao estilo do personagem exibem badge de vantagem (`+15% chance / +35% efeito`) e aplicam bônus real na resolução.
9. **Feedback concreto de causa e efeito + Árvore de decisões (`Turno.resolver` / `momentos.json`):** cada decisão exibe seus impactos concretos na faixa de retorno (Cacife, Popularidade, Rejeição, Cúpula, Bancada, Executivo, Caixa, Saúde, Arquivo Vermelho ou Desdobramento armado) e foram adicionados **6 momentos encadeados** por tags (`retorno-da-vaga-cedida`, `cobranca-do-caixa-dois`, `cpi-do-financiamento`, `convite-da-frente-ampla`, `vitrine-da-grande-entrega`, `revanche-do-adversario`), totalizando **42 momentos** validados (**277 testes do motor aprovados, 0 falhas**).

## 7. Rodada v3: posse real, isolamento por patamar e 24 dilemas da política brasileira

Após novo teste de carreira até a Presidência da República, foram corrigidos os problemas estruturais de mandato, repetição de eventos e profundidade narrativa:

1. **Posse encerra mandato anterior (`Carreira.abrir`):** ao tomar posse em um novo cargo eletivo (ex.: Vereador eleito Deputado Estadual, ou Senador eleito Governador), o mandato anterior em exercício é encerrado automaticamente, eliminando o acúmulo indevido que fazia o cartão e a linha do tempo permanecerem presos no cargo antigo.
2. **Estabilidade em Ministérios e BNDES (`Nomeacoes.trocaDeGoverno` e `escopoAtual`):** corrigido o bug em que uma nomeação aceita em `C1` do ano pós-eleitoral era encerrada imediatamente na mesma abertura. Além disso, `Turno.escopo` e `escopoAtual` passaram a refletir o escopo da nomeação governamental ativa (ex.: Ministro e Presidente do BNDES passam a atuar em escopo nacional, com manchetes do *Bastidor Brasília*).
3. **Prestígio permanente de ex-mandatário e peso de Ministérios no Cacife (`Turno.cacife`):** ex-Governadores, ex-Senadores e ex-Presidentes mantêm 72% do peso institucional do cargo após o fim do mandato, eliminando a queda abrupta de 15+ pontos no Cacife; cargos federais nomeados (Ministérios e BNDES) passaram a somar peso equivalente ao cargo exercido.
4. **Reativação correta dos convites federais (`Turno.cabeNaTrajetoria`):** corrigido o filtro de escopo (`"federal"` em vez de `"nacional"`) e ajustado o cooldown de convites recusados para 4 anos.
5. **Regra constitucional de reeleição explícita (`nvPainelCandidatura`):** exibido aviso claro quando o jogador completa 2 mandatos consecutivos no Executivo (Prefeito, Governador ou Presidente) e fica impedido pela Constituição de concorrer ao 3º mandato seguido no mesmo cargo.
6. **Isolamento completo por patamar de cargo (`Turno.patamar`):** criado o patamar de carreira em 4 níveis (`local`, `estadual`, `federal` e `planalto`). Eventos antigos de bairro/prefeitura (`boato-no-bairro`, `ouvir-servidores`, `jairo`, `comitiva`) e cartas municipais são filtrados fora quando o personagem sobe para cargo estadual, Congresso/Esplanada/BNDES ou Palácio do Planalto.
7. **Fim da "cola" na vantagem de perfil (`nvPainelMomento` e `Turno.vantagemPerfil`):** removida a etiqueta explícita que indicava qual botão clicar; origem e estilo continuam atuando organicamente nos bastidores, avaliando apenas a opção escolhida.
8. **24 novos dilemas realistas por patamar de cargo (`data/catalogo/momentos.json`, total de 66 momentos):** adicionados 6 dilemas municipais, 6 estaduais, 6 de Congresso/Esplanada/BNDES e 6 do Palácio do Planalto, todos com 3 opções reais, jargão político brasileiro autêntico (Colégio de Líderes, Centrão, Emendas Pix, STF, pauta-bomba, fritura na Esplanada, BNDES vs Faria Lima, ICMS, reforma ministerial, impeachment) e alto impacto no rumo da carreira (**277/277 testes do motor aprovados, 0 falhas**).

## 8. DEMOGRACINHA 2.0: Conjuntura, Elenco Persistente, Memória das Ações e UI Enxuta

Implementação do plano aprovado em `docs/AUDITORIA-GAMEPLAY-DEMOGRACINHA.md` (P0 + P1 + Memória das Ações):

1. **Correções estruturais P0:**
   - **Posse imediata (EC 111/2021):** `Carreira.abrir` passou a comparar `AAAA-MM`, eliminando o bug em que Governador ou Presidente eleito aparecia "Sem cargo" em janeiro.
   - **Cacife sem queda em promoções (`Turno.cacife`):** base calculada pelo maior alcance consolidado (`local`, `estadual`, `nacional`) somado ao peso real de Ministérios e BNDES, impedindo quedas de `-7` a `-15` ao ser nomeado.
   - **Reeleição sem renúncia (`Turno.decidir` / `nvPainelDesinc`):** Chefes do Executivo em 1º mandato que permanecem no cargo mantêm o direito de concorrer à reeleição em `J3`, com texto explicando claramente a diferença entre reeleição e disputa de outro cargo.
   - **Coerência de cargos e nomes:** `cpi-contrato-lixo-camara` e `emendas-impositivas-camara` agora exigem `mandato: "legislativo"`; autarquia municipal renomeada para **Companhia de Saneamento e Água** (sem sigla estadual fixa); convites partidários explicitam que acumulam com mandato eletivo; bloqueio definitivo de cartas de degrau 1/2 (praça, moradores, R$ 50) em cargos estaduais/federais/Planalto e de eventos "cobrar o governo" para Chefes do Executivo.
   - **Menos burocracia em Brasília/Planalto:** quando já houve um momento relevante no ciclo, a rotina administrativa corre automaticamente no fundo sem interromper o jogador.
2. **Motor de Conjuntura e Crises Históricas (`Turno.climaAtual` + 5 momentos de crise, total 71 momentos):**
   - 7 climas/choques determinísticos por ciclo de 2 anos (*Tragédia Climática*, *Greve Geral*, *Operação Anticorrupção*, *Ciclo de Obras*, *Crise Fiscal*, *Onda Digital* e *Crise de Segurança*), exibidos como selo na faixa de Imprensa e conectados a 5 grandes momentos de virada (`tragedia-climatica-historica`, `greve-geral-nacional`, `megaoperacao-lava-contratos`, `recessao-corte-orcamento`, `onda-digital-corte-viral`).
3. **Elenco Persistente e Memória Permanente das Ações (`Turno.elenco`, `Turno.memorias` e painel `Relações`):**
   - 8 figuras fictícias recorrentes distribuídas pelos 4 patamares cujos cargos evoluem ao longo das décadas e cuja relação (`Aliado fiel` a `Inimigo declarado`) agora é visível na nova aba **Relações** no cartão principal.
   - **Memória das Ações:** decisões marcantes gravam marcas duradouras (`heroi:tragedia`, `relator:reforma`, `lider:greve`, `traicao:base`, `acordo:vaga-cedida`, etc.) exibidas no painel `Relações`, que alteram permanentemente o Cacife e destravam títulos exclusivos no Legado (*Herói da Reconstrução*, *Rei do Regimento*).
4. **Interface Mobile-First enxuta:**
   - **Linha do Tempo de 1 linha:** `Ano · Cargo · Partido · Cacife`, sem parágrafos ocupando tela (detalhe disponível ao passar o mouse/tocar).
   - **Agenda do ciclo compacta:** título + linha curta de custo/risco com descrição completa no tooltip/toque longo.
   - **Força subjetiva do partido na criação:** substituído o rótulo explícito por *legenda grande / média / menor* explicando o equilíbrio entre máquina forte e autonomia interna.
   - **Validação:** `node tools/catalogo.js --verificar` aprovado, zero travessões e **278/278 testes do motor aprovados (0 falhas)**.

## 9. Expansão de Conteúdo (+216 Ações), 15 Easter Eggs (2016 a 2026) e Auditoria Completa de Hierarquia

1. **+216 novas ações jogáveis (72 novos momentos com 3 opções cada, total de 143 momentos e 424 ações):**
   - **Sem cargo (`semCargo`, `mandato: "sem"`):** 11 novos momentos de construção de base, articulação de pré-campanha, podcast local, fila de chapa, fundação partidária e militância.
   - **Municipal (`local`):** 12 novos momentos separados estritamente entre Executivo (Prefeito: alvará, carnaval, terceirização de saúde, IPTU, drenagem, guarda municipal) e Legislativo (Vereador: plano diretor, aumento de subsídio, comissão de ética, empréstimo internacional, zona azul, CPI).
   - **Estadual (`estadual`):** 12 novos momentos cobrindo Governador, Secretariado Estadual e Deputado Estadual (pedágio, hospital regional, piso da educação, fundação de pesquisa, delegacia especializada, saneamento, dívida com a União, CPI estadual, orçamento impositivo).
   - **Federal (`federal`):** 12 novos momentos cobrindo Deputado Federal, Senador, Ministro e Presidente de Estatal/BNDES (derrubada de veto, reforma administrativa, fundo eleitoral, MP caducando, sabatina no Senado, orçamento secreto, leilão de concessão, crise no ministério).
   - **Planalto (`planalto`, `mandato: "executivo"`):** 10 novos momentos presidenciais (alerta de desmatamento na Amazônia, tensão entre Poderes, pacote fiscal, programa habitacional, juros do Banco Central, viagem de Estado, cúpula do clima, crise cambial, privatização estratégica, transição de governo).
2. **15 Easter Eggs inspirados nos maiores eventos políticos brasileiros dos últimos 10 anos (2016 a 2026, 100% ficcionalizados e sem nomes reais):**
   - `ee-gravacao-subsolo-palacio` (gravação comprometedora no subsolo do palácio), `ee-caminhoneiros-travam-rodovias` (paralisação nacional de caminhoneiros), `ee-planilha-emendas-sem-assinatura` (planilha de emendas de relator sem assinatura), `ee-mensagens-vazadas-operacao` (vazamento de mensagens de operação), `ee-cpi-saude-novela` (CPI da Saúde transmitida ao vivo como novela), `ee-debate-tv-confusao-palco` (confusão com cadeira no palco de debate de TV), `ee-pec-emergencia-eleitoral` (PEC de benefícios emergenciais em ano eleitoral), `ee-rede-social-suspensa` (suspensão judicial de rede social no país), `ee-presente-oficial-alfandega` (presente oficial retido na alfândega), `ee-aeroporto-submerso-calamidade` (calamidade climática com aeroporto submerso), `ee-frase-30-segundos-bolsa` (declaração de 30 segundos que derruba a bolsa), `ee-plenario-recados-familia` (votação histórica em plenário com recados para a família), `ee-manifesto-patio-faculdade` (manifesto pela democracia no pátio da faculdade de direito), `ee-cinco-dias-sem-luz` (apagão de cinco dias após temporal em metrópole), `ee-filiacao-23h55` (filiação partidária de última hora às 23h55 da janela).
3. **Auditoria Completa de Hierarquia (143 momentos, 76 eventos e 97 cartas):**
   - **100% dos momentos comuns com `patamar` explícito:** todos os 47 momentos antigos que não possuíam `condicoes.patamar` foram auditados e travados com seus patamares exatos (`semCargo`, `local`, `estadual`, `federal`, `planalto`) e com `mandato` rigoroso (`legislativo` em `relatoria-polemica`, `cpi-no-plenario`, `emenda-sem-carimbo`, `acordo-para-abafar-cpi`, `lideranca-de-bancada`, `cpi-do-financiamento`, `pressao-alta-na-votacao`, `colegio-lideres-reforma-tributaria`, `emendas-pix-fogo-stf-imprensa`, `disputa-mesa-diretora-congresso`; `executivo` em `obra-parada-hospital`, `orcamento-apertado`, `recessao-corte-orcamento`, `empreiteira-oferece-atalho`, `fritura-na-esplanada-fogo-amigo`, `cupula-internacional-embate-diplomatico`, `tragedia-climatica-historica`, `vitrine-da-grande-entrega`).
   - **Travamento no motor (`Turno.vale`, `opcoesRotina`, `eventoAdequado`):**
     - `mandato: "sem"` agora exige ausência de mandato eletivo E ausência de nomeação governamental (Ministro ou Presidente do BNDES sem mandato eletivo nunca recebe momentos de `semCargo`).
     - `mandato: "acimaMunicipal"` agora exige mandato legislativo ativo e não licenciado.
     - `opcoesRotina` (97 cartas) e `eventoAdequado` (76 eventos) agora aplicam filtros estritos por patamar e papel (`semCargo` bloqueia degrau >= 2 e termos de gabinete/mandato; Executivo bloqueia cartas e eventos legislativos de relatoria/bancada/plenário e "cobrar o governo"; Estadual/Federal/Planalto bloqueiam degrau <= 2 e eventos locais de bairro/prefeitura).
   - **Validação:** `node tools/catalogo.js --verificar` aprovado, zero travessões e **280/280 testes do motor aprovados (0 falhas)**, incluindo o novo teste automatizado de auditoria de hierarquia em `tests/motor/turno.test.js`.
