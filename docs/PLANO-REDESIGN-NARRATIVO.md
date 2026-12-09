# Plano do redesign narrativo

Documento de controle e continuidade (D91). Atualizar ao fim de cada etapa. Decisões aprovadas ficam em `docs/decisoes.md`; aqui só o estado do trabalho.

## Estado

| Campo | Valor |
|---|---|
| Branch | `implementacao-motor` (sem commit nem push sem autorização) |
| Etapa atual | UX concluída, aguardando revisão do autor (etapa 4 em `80becff`) |
| Próxima ação | Etapa 5: partidos, espectro, troca e repasse mínimo de campanha |

## Diagnóstico consolidado (etapa 0)

| Área | Achado | Prioridade | Etapa |
|---|---|---|---|
| Cartas (53) | Textos no padrão "X tende a subir"; explicavam indicador em vez de situação | P0 | 1 (feito) |
| Ação segura (5) | "Sem ganho visível", sem efeito | P0 | 1 (feito) |
| Elegibilidade | "Divulgar o mandato em vídeos curtos" aparecia sem mandato | P0 | 1 (feito) |
| Eventos (31) | 11 com uma só opção; sem personagens nem memória | P1 | 2 (feito) |
| Personagens e arcos | Inexistentes; motor já tem `familia`, `atrasado`, `gatilho`, `exigeTag`, `eventosRecentes` | P1 | 2 (feito) |
| Origens | 5 no código, 10 no doc; Família Política ausente | P1 | 4 (feito) |
| Estilos (4) | Só bônus e 2 cartas cada | P2 | 4 (feito) |
| Talento Nato | Não implementado | P2 | 4 (feito) |
| Partidos (29) | Sem campo de espectro | P2 | 5 |
| Nascimento | Data completa, sem seletor de mês e ano | P2 | UX (feito) |
| Calibragem (adendo) | Ver seção própria | P0 | 5 e 6 |

## Etapas

| Etapa | Escopo | Situação |
|---|---|---|
| 0 | Auditoria | Aprovada |
| 1 | Tom, reescrita de cartas e eventos, segura, textos provisórios | Concluída (`5fd860c`) |
| 2 | 5 personagens, relações internas, save 7, 6 arcos | Concluída (`be701a5`) |
| 3 | 24 cartas adicionais (lista abaixo) | Concluída (`89af67a`) |
| 4 | Família Política, estilos, sinergias, Talento Nato | Concluída (`80becff`) |
| UX | Interface em tela única: Jornada, criação em 4 passos, 3 abas, cláusula sem mandato | Concluída |
| 5 | Partidos: espectro, ordem alfabética, troca; calibragem de recursos | Pendente |
| 6 | Biografia, eleições, carimbo; calibragem de votos | Pendente |
| 7 | Interface restante (o que a etapa UX não cobriu) | Pendente |
| 8 | Testes completos | Pendente |

## Padrão de texto (etapa 1)

- Situação concreta em segunda pessoa, ação e risco, em duas ou três frases. Sem nome de indicador no texto.
- Ambiente institucional pelo cargo: Câmara Municipal, Assembleia Legislativa, Congresso, Esplanada.
- Rótulo de interface: "Cúpula" passou a "Direção do partido". Demais termos mantidos.

## Etapa 1: entregue

- 53 cartas reescritas (títulos ajustados onde o antigo era técnico ou incoerente); 24 textos de evento e 1 opção.
- Segura com defesa leve (calibrar): degraus 1 e 2 reduzem rejeição local em 0,003; degrau 3 sobe credibilidade, 4 bancada, 5 direção do partido, em 0,003.
- `pool.cargos: "comMandato"` no motor e em "Divulgar o mandato em vídeos curtos". "Transmissão ao vivo do gabinete" virou "Transmissão ao vivo respondendo moradores".
- Removidos da tela: "(a confirmar)" de inelegibilidade (foi para `_nota`), do prazo de 04/04 e do registro de partidos.
- Arquivos: `data/catalogo/degrau-1..5.json`, `eventos-comuns.json`, `catalogo-jogo.json`, `public/index.html` (Cartas, UI e JSON embutido), `tests/motor/cartas.test.js`, `docs/especificacao-motor.md`, `docs/decisoes.md`.
- Testes: motor 232 pass / 0 fail; UI 17 / 0.
- Lote de 300 carreiras (12 anos): eleito alguma vez 50,0% para 48,7%; deputado ou senador 17,0% para 16,7%. Queda maior em empresário (65,0% para 58,3%) e liderança sindical (52,0% para 46,7%). O jogador automático passa a escolher a segura em parte das janelas. Monitorar na etapa 5.

## Etapa 2: entregue

- `data/catalogo/personagens.json`: Osvaldo Teixeira (padrinho), Cida Ramos (liderança), Renato Faria (rival), Lúcia Prado (jornalista), Jairo Mendes (articulador). Consolidados em `catalogo-jogo.json` por `tools/catalogo.js`.
- Motor: opção `relacoes` (-2 a 2), `agendar` em lista, evento com `pessoa` e `arco`, alvos `pessoa.<id>.confianca`, `carreira.derrotas`, `carreira.mandatosEletivos`. Save 7 com `migrar[6]`.
- 18 eventos novos e 3 de entrada ajustados. Arcos (entrada entre parênteses):
  - Primeira oportunidade (carta "Café com um vereador"): convite, provocação do rival, cobrança do padrinho, padrinho adversário.
  - Promessa no bairro (cobrança da associação, agora com 3 opções): reportagem, prazo cobrado, reconhecimento ou rompimento pela confiança.
  - Disputa interna (disputa no diretório): rival fecha o caminho, composição de Jairo, cobrança da contrapartida.
  - Exposição pública (o vídeo repercute): recorte dos adversários, jornalista recupera a declaração.
  - Primeira derrota (gatilho após eleição perdida, uma vez): reação e reconstrução da base.
  - Peso do mandato (gatilho no primeiro cargo eletivo, degrau 2): promessa trava, Jairo cobra um voto.
- Tela: o cartão do acontecimento mostra nome e papel de quem fala no lugar de "Ocorrência pendente".
- Testes: novo `tests/motor/arcos.test.js` (6); ajustes de versão do save e de roteiro em `tests/ui` (posse agora abre "O peso do mandato"). Motor 238 / 0; UI 17 / 0; pipeline OK.
- Lote de 300: eleito alguma vez 48,7% para 51,0%; deputado ou senador 16,7% para 17,7%; inelegível 0% para 0,7% (sorteios do fluxo de eventos deslocados pelos dois gatilhos novos e jogador automático que escolhe a opção de maior ganho).

## Etapa 3: entregue

- 24 cartas nos lotes (degraus 1 a 5: 8, 6, 5, 3, 2); catálogo com 77 cartas (31, 16, 11, 9, 8 por degrau). Consolidado e JSON embutido regenerados.
- Motor: `cargos` e `nomeacao` no mesmo pool valem como alternativa (vereador ou secretário municipal, governador ou secretário estadual, presidente ou ministro).
- Adaptações: ofício ao MP com custo em relação com o Executivo e exigência de demanda assumida; mutirões com Capital de Entrega (2 e 3); caravana só com caixa (R$ 2.500) e grupo político no lugar de base estadual; audiência com prefeitos e Casa Civil com grupo político ou popularidade estadual; bloco suprapartidário com bancada e grupo político; LDO em C2 e C3 do ano calmo; risco leve em todas.
- Distinção de funções: caravana (grupo político) difere do roteiro pelo interior (notoriedade); prestação de contas em vídeo não fala em mandato e serve a quem não tem cargo.
- Testes: 2 novos em `tests/motor/cartas.test.js`. Motor 240 / 0; UI 17 / 0.
- Lote de 300: eleito alguma vez 51,0% para 52,7%; deputado ou senador 17,7% para 16,7%; inelegível 0,7% para 0%. Assessor 23,3% para 26,7%, ainda a origem mais fraca.

## Etapa 4: entregue

- Origem Família política em `origens.json` (campo novo `estadual` para notoriedade estadual de partida), 2 cartas próprias e o evento "Só o sobrenome?" no degrau 1.
- Assessor: caixa R$ 4.000 para R$ 5.000, relação com o Executivo 0,25 para 0,32 e carta "Abrir caminho na prefeitura".
- Sinergias em `estilos.json` (6 pares) e Talento nato (`talentoNato` em `estilos.json`; `Origens.temTalento` e `Origens.aplicarTalento`). UI e lote aplicam no início. Carreira mostra origem, afinidade e talento (`[data-tracos]`).
- Estilos: com as etapas 3 e 4, cada estilo tem de 4 a 5 cartas próprias, opção própria em eventos e sinergia com ao menos uma origem.
- Testes: 3 novos em `tests/motor/estilos.test.js`, 1 em `tests/ui/troca.test.js`. Motor 243 / 0; UI 18 / 0; pipeline OK.
- Lote de 300 (6 origens, amostra diferente da etapa 3): eleito alguma vez 63,0%, deputado ou senador 19,0%, inelegível 0,3%, talento nato 11,3%.
  - Por origem (eleito / deputado ou senador): Assessor 56,3 / 10,4; Empresário 82,4 / 17,6; Família 72,9 / 31,3; Líder comunitário 70,6 / 15,7; Liderança sindical 37,3 / 9,8; Servidor 58,8 / 29,4.
  - Família calibrada em três passes: a primeira versão dava 85,4 / 58,3. O que mais pesa é caixa e notoriedade estadual; os indicadores locais são reduzidos pelo porte do município.
  - Sem Família e sem talento, a mesma amostra dá 57,7%: o ganho vem das sinergias, do ajuste do Assessor e das cartas novas.

## Etapa UX: entregue

Motor, regras, determinismo e save 7 intactos. Única mudança no motor: a fila de eventos repassa `textoSemMandato` da opção (só exibição).

| Item | Entrega |
|---|---|
| A. Cláusula | Opção "Preparar a saída do partido sem perda do mandato" ganhou `textoSemMandato`: sem mandato eletivo em exercício aparece "Sair do partido e buscar nova legenda para a próxima eleição". Efeitos iguais. Auditoria: os demais textos com "mandato" só disparam com cargo (posse, sucessão, vice, arco do mandato) |
| B. Criação | 4 passos com barra de progresso e Voltar e Continuar fixos: identidade (nome, mês e ano; dia 01), origem (6 cartões com vantagem e contrapartida), estilo (4 cartões, selo de afinidade com a origem, ambição), território e partido (UF, município com busca, partidos em ordem alfabética). Ritmo em pílulas na tela inicial; ritmo e semente em "Opções avançadas" |
| C. Jornada | 3 abas (Jornada, Carreira, Menu). Painel com "Mês de ano · momento", cargo, nome, sigla, município, 4 números (Reconhecimento, Apoio, Rejeição e o recurso ativo) e o eleitorado do escopo. Faixa dos 3 últimos marcos reais, que abre a Carreira. Um acontecimento por vez; "Contenção de danos"; botão "Confirmar decisão" fixo acima da navegação; cartas com título, uma linha de contexto, custo e risco. Dicas burocráticas removidas |
| C. Urna | Carimbo ELEITO ou NÃO ELEITO com cargo, votos e colocação no resumo do período da eleição |
| C. Convenção | O motor já oferece toda candidatura que passa no módulo 3; a ficha agora marca "Alto risco: fora do degrau" (degrau do cargo acima do atual + 1, tabela `DEGRAU_CARGO`, calibrar) e "Legalmente possível, politicamente arriscada" |
| D. Carreira | Biografia montada com fatos da partida (inclui origem, afinidade e talento), Trajetória cronológica com resultados das urnas, Partido e filiações (painel de troca de partido, domicílio e estilo trazido da Jornada), Números da carreira (cidade, estado, país, recursos, relações) em seções recolhíveis |
| E. Validação | Testes novos: cláusula com e sem mandato, save 7 com campos opcionais vazios, passos da criação, 3 abas, um evento por vez, carimbo da urna. Alvos de 44 px, 360 px sem rolagem horizontal, contraste com os tokens já validados |

- Referência visual (Copero) usada só para estrutura: nenhum código, texto ou imagem copiado (CLAUDE.md, regra 5).
- Cabeçalho do jogo passou de 166 px para 96 px; o teste do brilho da posse aceita a nova altura.
- Testes: motor 243 / 0; UI 20 / 0; pipeline OK.

## Lote 2: aprovado

No degrau 1 a mão passa a ter três ações no total (a segura e duas do pool); os demais degraus seguem com `acoesPorMao` (calibrar). Com isso, a sequência de cartas sorteadas no degrau 1 pode mudar em relação à versão anterior para a mesma semente. O determinismo se mantém: mesma semente e mesmas escolhas geram a mesma sequência. Piloto de consequência: a opção `procurar-osvaldo` do evento de reconstrução só aparece para quem entrou na chapa do padrinho (`arco:afilhado`). O caminho B não recebe texto alternativo.

## Pendências registradas

- Eventos de opção única restantes (jurídicos, operações e sucessão) continuam como notícia, por decisão de projeto.
- Arcos ainda não citam o cargo: textos do degrau 1 servem a qualquer escopo. Revisar versões por cargo na etapa 6.
- Origens futuras: Influenciador, Pastor, Gestor Público, Professor.
- Liderança sindical caiu para 37,3% nesta amostra (48,3% na amostra de 5 origens). Reavaliar com a calibragem de votos da etapa 6.
- Taxa geral de eleição subiu para 63%: conferir na etapa 6 se a primeira eleição de vereador não ficou fácil demais junto com o adendo.
- "Mutirão de atendimento" e "Pôr em dia os pedidos" pressupõem equipe; avaliar restrição no degrau 2.
- Etapa UX: `DEGRAU_CARGO` (calibrar) só sinaliza; avaliar na etapa 6 se a convenção deve oferecer mais cargos fora do degrau, já que a oferta depende dos modelos de disputa da unidade.
- Etapa UX: textos de vantagem e contrapartida das origens e estilos ficam na UI; se os valores mudarem na etapa 5 ou 6, revisar `ORIGEM_TXT` e `ESTILO_TXT`.

## Adendo de calibragem (teste real 2026 a 2048)

1. Notoriedade alta com rejeição baixa presa em popularidade baixa (55,1% / 4% / 10,1%, 10 derrotas). Converter parte do ganho de notoriedade com baixa rejeição em popularidade e usar `notoriedade - rejeição` na fórmula de votos. Etapa 6.
2. 23.122 votos para deputado estadual em 2038 e 231 para vereador em 2040. Piso de força no reduto a partir do desempenho estadual. Etapa 6.
3. Primeira eleição travada (Caixa R$ 430, Fundo R$ 0). Repasse mínimo do partido em janela eleitoral para notoriedade local acima de 30% e calibrar a primeira disputa de vereador para que 4 a 8 anos de construção consistente elejam. Etapa 5.
4. Cartas que falam em mandato exigem cargo eletivo. Feito na etapa 1; nas 24 novas, nenhum texto fala em mandato sem exigir cargo.

## 24 cartas adicionais (etapa 3)

Custos em saúde e caixa conforme o autor (calibrar). Restrições de cargo e estilo a conferir no motor.

| N | Degrau | Carta | Exige | Custo | Efeito e risco |
|---|---|---|---|---|---|
| 1 | 1 | Abaixo-assinado por melhoria no bairro | | Saúde 2% | Base e popularidade local; cobrança da associação |
| 2 | 1 | Transmissão ao vivo andando pelas ruas | estilo:influencer | Saúde 1% | Notoriedade local; rejeição leve |
| 3 | 1 | Artigo de opinião no jornal ou portal local | estilo:tecnico | Saúde 1% | Credibilidade e notoriedade local |
| 4 | 1 | Caminhada no comércio e pontos de ônibus | | Saúde 3% | Popularidade e base local |
| 5 | 1 | Ofício formal ao Ministério Público ou Defensoria | problema concreto | Saúde 1% | Credibilidade; relação com Executivo cai |
| 6 | 1 | Apoiar campeonato de várzea ou evento cultural | | Caixa R$ 800 | Popularidade e base local |
| 7 | 1 | Reunião reservada com lideranças de bairro | estilo:articulador | Saúde 1% | Base local e direção do partido |
| 8 | 1 | Debate acalorado em grupo de WhatsApp da cidade | estilo:combativo | Saúde 1% | Notoriedade local; rejeição leve |
| 9 | 2 | Fiscalização surpresa em obra ou hospital municipal | vereador | Saúde 2% | Notoriedade e popularidade local; Executivo cai |
| 10 | 2 | Audiência pública sobre transporte ou saúde | vereador ou secretário municipal | Saúde 2% | Credibilidade e base local |
| 11 | 2 | Mutirão de regularização fundiária ou zeladoria | prefeito ou secretário municipal | Saúde 2% | Popularidade local; rejeição cai |
| 12 | 2 | Negociar emenda com deputado aliado | acesso institucional | Saúde 2% | Capital de Entrega e bancada |
| 13 | 2 | Pressionar líderes na votação da LDO ou do orçamento | vereador, calendário | Saúde 1% | Base local |
| 14 | 2 | Gravar prestação de contas semanal em vídeo curto | estilo:influencer | Saúde 1% | Notoriedade e popularidade local; sem "mandato" sem cargo eletivo |
| 15 | 3 | Caravana regional pelo interior do estado | | Saúde 3% e Caixa R$ 2.500 | Notoriedade e base estadual |
| 16 | 3 | Audiência com prefeitos na Assembleia Legislativa | deputado estadual | Saúde 2% | Base estadual e articulação |
| 17 | 3 | Entrevista a rádio e TV regional no horário nobre | | Saúde 1% | Notoriedade estadual |
| 18 | 3 | Lançar mutirão estadual de cirurgias ou habitação | governador ou secretário estadual | Saúde 2% | Popularidade estadual; rejeição cai |
| 19 | 3 | Articular bloco suprapartidário na Assembleia | estilo:articulador | Saúde 2% | Bancada e credibilidade |
| 20 | 4 | Discurso de repercussão nacional na tribuna do Congresso | deputado federal ou senador | Saúde 1% | Notoriedade nacional; rejeição leve |
| 21 | 4 | Negociar liberação de recursos com a Casa Civil | | Saúde 2% | Capital de Entrega e base estadual |
| 22 | 4 | Sabatina técnica em comissão da Câmara ou do Senado | estilo:tecnico | Saúde 2% | Credibilidade e notoriedade nacional |
| 23 | 5 | Cúpula com governadores e prefeitos de capitais | presidente ou ministro | Saúde 2% | Popularidade nacional e direção do partido |
| 24 | 5 | Convocar coletiva de imprensa no Palácio | presidente ou ministro | Saúde 2% | Notoriedade nacional; rejeição cai |

Pontos a resolver na etapa 3: a regra de acoplamento admite no máximo 2 estoques e 1 relação por carta; a carta 15 tem dois custos, e o motor aceita uma moeda só; as cartas 11, 18 e 24 têm só ganho, o que exige um risco próprio; "base estadual" (15, 16, 21) não existe como estoque, só `base.local.forca`.
