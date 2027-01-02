# Registro de decisões

Decisões aprovadas pelo autor. Cada uma indica o que muda nos docs e o que depende de outra decisão. Até a revisão integrada da arquitetura, os docs de 1A continuam valendo onde não houver conflito.

## D1. Potencial fora da urna (P11), 17/11/2026

> Revista por D34: o potencial não tem efeito eleitoral direto, mas as aptidões que ajuda a desenvolver agem normalmente. O texto abaixo é histórico.

**Decisão:** o potencial não modifica o resultado eleitoral. Afeta aprendizado, evolução das aptidões e aproveitamento de oportunidades. A urna responde a fatores políticos, eleitorais, territoriais, partidários e conjunturais.

**Impacto nos docs:**
- `motor-eleitoral.md`: remover `potencialMod` das fórmulas proporcional e majoritária.
- `carreira-e-poder.md` seção 3: remover o efeito eleitoral do potencial e acrescentar o aproveitamento de oportunidades.
- `roadmap.md`: a meta de 1 a 3% de Presidência por faixa de potencial passa a ser medida, não imposta.

**Pendência:** definir como "aproveitamento de oportunidades" age sem virar modificador indireto de urna (por exemplo, afetando a frequência das oportunidades e não o seu resultado).

## D2. Escopo das propostas, 17/11/2026

| Proposta | Decisão |
|---|---|
| P2 facções partidárias | Fase 2 |
| P3 base territorial | MVP simplificado |
| P6 compromissos com atores | MVP simplificado |
| P9 conjuntura autônoma | MVP simplificado |
| P11 potencial fora da urna | MVP |
| P1, P4, P5, P7, P8, P10, P12, P13 | Sem classificação até análise integral |

**Dependências afetadas por P2 na Fase 2:**
- P7 (nomeações e direção partidária) perde o mecanismo de indicação por facção. Alternativa provisória: indicação via Cúpula.
- P8 (influência) perde o componente de comando partidário.

**Dependências das aprovadas:**
- P3 depende de `municipios.json` (1B) e do motor municipal.
- P6 depende de agentes individuais e precisa de um tipo de custo "compromisso" na regra de acoplamento das cartas (`GDD.md` seção 4).
- P9 depende de um fluxo de RNG de mundo separado do fluxo de cartas.

## D3. Sistemas institucionais e reputacionais, 17/11/2026

| Conceito | Natureza | Visível | Quem tem |
|---|---|---|---|
| Relação com Executivo | relacional | sim | todos |
| Governabilidade | institucional e contextual | sim | ocupantes de cargo executivo |
| Credibilidade | reputacional | sim | todos |
| Capital político | derivado de relações, influência, reputação e mobilização | não | todos |

**Impacto nos docs:**
- `carreira-e-poder.md` seções 1, 8 e 10: incluir governabilidade e credibilidade; capital político deixa de ser estado guardado e passa a ser calculado.
- `GDD.md` seção 5: governabilidade e credibilidade competem pelo limite de cerca de 6 números na tela de decisão. Proposta a avaliar: exibição por faixa.

**Pendências:**
- Se P4 não entrar no MVP, de onde vem a governabilidade (bancada aliada simulada exige base parlamentar mínima).
- Se P6 não fornecer o histórico de compromissos, o que alimenta a credibilidade.

## D4. Avaliação final em cinco dimensões, 17/11/2026

Alcance institucional, influência política, realizações, reputação e legado. O cargo mais alto é relevante e não decide sozinho. Pesos a calibrar sem privilegiar a Presidência.

**Fonte de cada dimensão no estado atual:**
| Dimensão | Já existe | Falta |
|---|---|---|
| Alcance institucional | cargos, mandatos | valor do cargo por contexto (P12, não classificada) |
| Influência política | relações, cargo | grupo político (P1) e comando partidário (P2, Fase 2) |
| Realizações | Capital de Entrega gasto | definição do que conta como entrega |
| Reputação | indicadores, credibilidade (D3), Arquivo Vermelho | nada essencial |
| Legado | títulos, tags | sucessores e grupo político (P1) |

**Pendência:** sem P1, as dimensões influência e legado ficam fracas no MVP.

**Impacto nos docs:** `carreira-e-poder.md` seção 12 e `titulos.md` seção 4.

## D5. Diretriz, 17/11/2026

Não iniciar o motor completo nem expandir o MVP antes da revisão integrada da arquitetura. Preservar a identidade própria: nenhum equivalente político de mecânica esportiva só para reproduzir a referência.

## D6. Grupo político (P1), 17/11/2026

**Decisão:** MVP simplificado. Representado por indicadores agregados (influência, relações, presença institucional). Atravessa partidos. Mantém influência fora do cargo. Membros individuais, disputa interna, facções e sucessão detalhada: Fase 2.

**Incorporado em:** `carreira-e-poder.md` 10.1 e 12; `GDD.md` pilar 7.

## D7. Base parlamentar e governabilidade (P4), 17/11/2026

**Decisão:** MVP simplificado. Por casa legislativa, blocos de partido ou federação com cadeiras, alinhamento e coesão; custo de manutenção; perda de apoio durante o mandato. Governabilidade não equivale ao percentual de cadeiras. Sem parlamentares individuais.

**Incorporado em:** `motor-eleitoral.md` 8.

## D1 complemento, 17/11/2026

O potencial pode aumentar a disponibilidade de oportunidades de desenvolvimento e formação. Não pode aumentar quantidade ou qualidade de oportunidades eleitorais, candidaturas competitivas, alianças ou recursos de campanha.

**Incorporado em:** `carreira-e-poder.md` 3 e 8; `motor-eleitoral.md` 3 e 4; `roadmap.md` teste 26.

## Revisão integrada, 17/11/2026

D1 a D7 incorporadas a `GDD.md`, `docs/motor-eleitoral.md`, `docs/carreira-e-poder.md`, `docs/eventos-e-risco.md`, `docs/regras-e-mundo.md`, `docs/roadmap.md` e `titulos.md`.

Pendências de arquitetura para a revisão do MVP:
1. P7 (nomeações) segue sem classificação; sem ela, presença institucional do grupo conta só mandatos.
2. P6 depende de contrapartes agregadas; agentes individuais continuam restritos aos municípios selecionados.
3. Estado salvo cresce com grupo, base, compromissos e bases parlamentares; revisar o formato do delta.
4. Ritmo Express resolve automaticamente janelas com compromissos vencendo; a opção segura precisa definir se cumpre ou rompe (proposta: cumpre se houver recurso).

## Revisão de arquitetura, 17/11/2026

| Id | Decisão | Incorporado em |
|---|---|---|
| D8 | P7 cargos de nomeação: MVP simplificado, lista fechada, oferta por relação, composição do governo e articulação | `carreira-e-poder.md` 10.4 e 11 |
| D9 | Conjuntura: 4 variáveis com alcance nacional, estadual (desvio) e local simplificado; limiar habilita, probabilidade decide, bloqueio de repetição | `eventos-e-risco.md` 2.1 |
| D10 | Compromissos: 4 tipos; repasse só institucional ou orçamentário; registro de ator, objeto, prazo, custo, contrapartida e consequências | `carreira-e-poder.md` 10.3 |
| D11 | Governabilidade: 4 faixas; considera cadeiras, coesão, estabilidade, custo e negociação; sem barra | `motor-eleitoral.md` 8 |
| D12 | Limites: 10 municípios individualizados, 5 compromissos ativos; vencidos no histórico | `carreira-e-poder.md` 10.2 e 10.3 |
| D13 | Save versionado com `saveVersion`, ids estáveis, só estado mutável, migração em cadeia | `CLAUDE.md` |
| D14 | Express: cumpre com recurso; falta de recurso prioriza maior custo político de romper, desempate determinístico; rompidos registrados | `GDD.md` seção 3 |
| D15 | Mapa de causalidade: cada causa chega à urna por um único caminho; `conjuntura` e `desempenho` saem da fórmula de voto | `motor-eleitoral.md` 0, 3 e 4 |

As pendências 1, 3 e 4 da revisão integrada foram resolvidas por D8, D13 e D14. A pendência 2 segue: contrapartes são agregadas e agentes individuais continuam restritos.

## Consolidação do motor eleitoral, 17/11/2026

| Id | Mudança | Onde |
|---|---|---|
| D16 | Mapa de causalidade por fenômeno; urna lê estados; três fenômenos nacionais separados; hipótese H1 (palanque) documentada e não implementada | `motor-eleitoral.md` 0 e 1 |
| D17 | Forma de repartição limitada (pontuação logarítmica e participação nos válidos) no lugar de produto aberto | 4.1 |
| D18 | Proporcional em dois níveis: lista (com identificação) e nominal (sem identificação) | 5.1 |
| D19 | Majoritária sem `notoriedade`, `tempoTV`, `redes`, `gasto` e `coligacao` como termos; `identChapa` e máquina no lugar | 6 |
| D20 | Gasto dividido em exposição (fluxo) e mobilização (dia); transferência de prefeito limitada e exclusiva da máquina | 4.2, 4.3 |
| D21 | Cadeia do dinheiro em cinco etapas; candidato não recebe parcela automática | 7.1 |
| D22 | Teste de dupla contagem por desligamento de caminho, sem proporção fixa | `roadmap.md` teste 32 |

Correção registrada: o teste de dupla contagem é o 32, não o 37. A versão da `main` ainda contém `potencialMod` e `caronaNacional`; a branch de revisão já os havia removido desde D1.

### Recomendação de classificação (aguarda aprovação)
| Proposta | Recomendação | Justificativa |
|---|---|---|
| P5 credibilidade | MVP, já absorvida por D3 | não cria variável nova; fechar como incorporada |
| P8 influência | MVP, absorvida pela dimensão influência do grau e por `grupo.influencia` | medida separada duplicaria o grupo |
| P10 estados temporários | MVP simplificado: investigação, afastamento cautelar, licença de saúde, licença para nomeação | já exigidos por status jurídico, saúde e D8; sem eles essas regras ficam sem forma |
| P12 valor do cargo por contexto | MVP simplificado na ficha de oportunidade, derivado de escopo, governabilidade e posição na coalizão; orçamento real na Fase 2 | orçamento exige dados não previstos na 1B |
| P13 coalizão de governo | Fase 2 para formação completa da coalizão federal com distribuição de ministérios; MVP já cobre base parlamentar (D11) e nomeações (D8) | evita o item mais caro sem perder o essencial |

## Decisões finais de pendências, 17/11/2026

| Id | Decisão | Onde |
|---|---|---|
| D23 | P5 credibilidade MVP, só sobre atores políticos, quadro de não duplicação | `carreira-e-poder.md` 1 |
| D24 | H1 fora do MVP, hipótese futura sem implementação | `motor-eleitoral.md` 1.3 |
| D25 | Posições partidárias sem Capital de Entrega; efeitos de influência partidária e organizacional | `carreira-e-poder.md` 10.4 |
| D26 | P8 influência MVP, dimensão própria sem cargo | `carreira-e-poder.md` 12 |
| D27 | P10 estados temporários MVP simplificado com origem, duração e efeitos | `eventos-e-risco.md` 6.1 |
| D28 | P12 valor do cargo MVP simplificado, descritivo, sem bônus | `carreira-e-poder.md` 10.5 |
| D29 | P13 coalizão completa na Fase 2 | `carreira-e-poder.md` 10.6 |
| D30 | Repartição detalhada: pontuação normalizada, τ = 1 estrutural, maior resto, legenda, candidato genérico | `motor-eleitoral.md` 4 e 5 |
| D31 | Eleitores que conhecem sem opinião formada (`semOpiniao`) | `motor-eleitoral.md` 4.6 |
| D32 | Gasto em alocações distintas com reserva | `motor-eleitoral.md` 4.4 |
| D33 | Quatro canais de aliança sem duplicação | `motor-eleitoral.md` 4.5 e 6.1 |

## Revisão pós-auditoria, 17/11/2026

| Id | Decisão | Onde |
|---|---|---|
| D34 | Potencial sem efeito eleitoral direto; aptidões adquiridas agem normalmente. D1 atualizada | `motor-eleitoral.md` 0 e 1.2; `carreira-e-poder.md` 3; testes 26 e 60 |
| D35 | Proporcional por competição única com segmentos fiéis e livre, voto de legenda e candidatos sintéticos prévios | `motor-eleitoral.md` 5 |
| D36 | Novas origens, todos sem mandato, origem como caminho | `carreira-e-poder.md` 1 |
| D37 | Só presidente de diretório no MVP; demais posições partidárias na Fase 2 | `carreira-e-poder.md` 10.4 |
| D38 | Aposentadoria voluntária, sem idade máxima | `GDD.md` 1 |
| D39 | O Fenômeno por trajetória; quadro de desenvolvimento no lugar de potencial versus alcançado | `titulos.md`; `carreira-e-poder.md` 12 |

Correções técnicas da auditoria, aplicadas sem decisão nova por não alterarem escopo:
- Ruído e transferência com multiplicador de média 1 (`exp(σZ - σ²/2)`).
- Pontuação descrita como positiva sem teto.
- Mobilização alocada por município.
- Transferência generalizada para lideranças individuais.
- Grupo político retirado da máquina (fica em influência).
- Senado por matriz condicional de pares distintos.
- `identChapa` inclui o próprio partido ou federação.
- Eleitorado, comparecimento, brancos, nulos e válidos separados; 2º turno sobre o eleitorado.
- Simulação própria de cada um dos 5.570 municípios, sem agentes.
- Condenação distinta de inelegibilidade.
- Capital de Entrega definido como capacidade institucional abstrata.
- Capital político sem uso conjunto com seus componentes.
- Influência ao longo da carreira e legado só após a saída.
- Senado com influência legislativa alta; vice com notoriedade no escopo da chapa; vice e suplente separados.
- Tempo legal de TV separado da distribuição interna de exposição.
- Contrapartida legítima e ilícita de emenda definida pelo tipo de apoio.
- Teste 19 dividido em determinístico e estatístico.
- Fonte única por regra declarada em `CLAUDE.md`.

## Ajustes finais da revisão documental, 17/11/2026

| Id | Mudança | Onde |
|---|---|---|
| D40 | O Improvável por condições políticas desfavoráveis observáveis, sem potencial | `titulos.md` |
| D41 | Amostragem das câmaras municipais não validada; critério de validação registrado; decisão na etapa 2 | `motor-eleitoral.md` 9.1 |
| D42 | Comparecimento, abstenção, brancos e nulos fixos e não dinâmicos no MVP | `motor-eleitoral.md` 4.2.1 |
| D43 | Afinidade no Senado como hipótese futura sem fórmula | `motor-eleitoral.md` 6.2 |
| D44 | Calendário oficial único no `GDD.md` 3; demais docs referenciam | `GDD.md`, `regras-e-mundo.md`, `roadmap.md` |
| D45 | Pendências legais L1 a L32 com objeto e tipo de fonte | `roadmap.md` 7.1 |
| D46 | Correção de definição: `identPartidaria` como fração dos válidos, normalizada, sem sobreposição. A arquitetura D35 não muda | `motor-eleitoral.md` 2 e 5.2 |

## Correções de fechamento, 17/11/2026

| Id | Mudança | Onde |
|---|---|---|
| D47 | Propriedade `redePoliticaPrevia` (nenhuma, indireta, direta) por origem; O Improvável a consulta; comparações com a média dos registrados na disputa, início da campanha | `carreira-e-poder.md` 1; `titulos.md` |
| D48 | Identificação como distribuição exclusiva com categoria residual, atualização conservativa, normalização só como proteção | `motor-eleitoral.md` 2 e 5.2 |
| D49 | Segmentos convertidos em inteiros por maior resto antes da repartição interna | `motor-eleitoral.md` 5.2 |

Os valores de `redePoliticaPrevia` por origem são proposta para revisão do autor.

## Correções da auditoria de consistência cruzada, 17/11/2026

Base: `3b9b68e`. Itens R1 a R24 e A1 do relatório de auditoria.

| Id | Decisão | Onde |
|---|---|---|
| D50 (R1) | Segmento livre repartido em dois níveis (listas por `S_L = Σ S_i`, depois candidatos), equivalente à competição única antes do arredondamento; erro do total da lista menor que `2 + s_L` | `motor-eleitoral.md` 5.2 |
| D51 (R2) | `k` fixo por cargo; a polarização não entra na pontuação eleitoral e age só antes da urna (conversão de exposição em rejeição, alcance das redes, gatilhos de eventos, vantagem de partidos pequenos). Redação corrigida em 17/11/2026 | `motor-eleitoral.md` 4.6 e 6 |
| D52 (R4) | Dois conjuntos municipais: agentes (fixo, inicial mais nove maiores eleitorados da UF inicial) e base (dinâmico, até 10, qualquer UF). D12 interpretada: o limite de 10 vale para cada conjunto | `regras-e-mundo.md` 4; `motor-eleitoral.md` 4.5 e 9 |
| D53 (R3) | Base territorial sem apoio local; força das lideranças só na transferência | `carreira-e-poder.md` 10.2 |
| D54 (R6) | Oferta de nomeação sem capital político | `carreira-e-poder.md` 10.4 |
| D55 (R8) | Suplência mínima no MVP; detalhamento na Fase 2 | `eventos-e-risco.md` 6.1; `regras-e-mundo.md` 1 |
| A1 | Professor/Educador mantém `nenhuma`; descrição como vínculo profissional | `carreira-e-poder.md` 1 |

Demais correções (R5, R7, R9 a R24) são de redação, referência e testes, sem nova decisão de projeto. Pendências L33 a L35 incluídas e abertas.

## Ajustes pós-auditoria, 17/11/2026

| Id | Mudança | Onde |
|---|---|---|
| D51 (redação) | Polarização fora da pontuação e do `k`; caminhos anteriores à urna mantidos como em 1.2 | `motor-eleitoral.md` 4.6; teste 85 |
| D56 | Fora do conjunto da base, `baseTerritorial = 0` na máquina municipal; agregado regional só em disputa estadual ou nacional | `motor-eleitoral.md` 2 e 4.5; teste 91 |
| D55 (redação) | Suplente só quando a regra do cargo determinar convocação | `eventos-e-risco.md` 6.1; teste 92 |
| D57 | Tela de decisão: no máximo 6 números simultâneos; faixas fora da contagem | `GDD.md` 5; teste 22 |
| Títulos | O Articulador passa à Fase 2 | `titulos.md` |
| Teste 42 | Enunciado (c) corrigido: convergência para máquina igual a 1 | `roadmap.md` |

D50 inalterada.

## Dados estatísticos, 17/11/2026

| Id | Decisão | Onde |
|---|---|---|
| D58 | Três conjuntos: 5.571 municípios do cadastro IBGE; 5.569 com eleição municipal própria (sem Brasília e Fernando de Noronha); unidades estatísticas eleitorais variáveis, com exterior sem associação a município | `regras-e-mundo.md` 4; `motor-eleitoral.md` 9 |
| D59 | Identidade do comparecimento com as seis parcelas do TSE (válidos, brancos, nulos com técnicos, anulados, anulados sub judice, anulados em apuração separada) e votos por eleitor; agregação em `anuladosTotal` só com transformação explícita | `motor-eleitoral.md` 4.2.1 |
| D60 | (Substituída pela D60 revisada abaixo.) Mundo inicial só com dados publicados até 31/12/2025; dados de 2026 só para calibração. Consequência: a regra do conjunto de agentes (D52) passa a usar o último retrato de eleitorado até essa data, em vez do snapshot de 2026 | `regras-e-mundo.md` 4; `roadmap.md` 4 |
| D61 | Eleições ordinária e suplementares separadas por `CD_ELEICAO`; suplementares mantidas nos brutos e fora dos parâmetros da ordinária | `roadmap.md` 4; `coleta-estatistica.md` 2 |
| D62 | No MVP, as três categorias de votos anulados são parâmetros históricos fixos por unidade eleitoral e tipo de eleição, da última eleição ordinária anterior a 31/12/2025 (municipal: 2024; geral: 2022), calculadas sobre o total de votos possíveis com `votosPorEleitor`, mantidas separadas e não atribuídas a candidatos. Ausência de referência tem fallback explícito (taxa da UF, marcada como estimativa) ou lacuna registrada, nunca zero. Relação com a situação jurídica das candidaturas: Fase 2 | `motor-eleitoral.md` 4.2.1; teste 97 |

## D60 revisada: corte temporal e admissibilidade das fontes, 17/11/2026

O mundo inicial da carreira representa as informações publicamente disponíveis até 31/12/2025. A admissibilidade de cada fonte depende de dois critérios simultâneos:

1. **Data de referência:** o fenômeno, período ou situação representada é anterior ou igual a 31/12/2025.
2. **Disponibilidade pública:** a informação utilizada foi publicada ou disponibilizada até 31/12/2025, naquela versão ou em conteúdo comprovadamente equivalente.

A data de download não determina a admissibilidade. Arquivos obtidos depois podem ser usados quando houver comprovação de que o conteúdo é idêntico ao de uma versão disponibilizada até a data de corte. Arquivos históricos regenerados ou atualizados após 31/12/2025 não são automaticamente admissíveis, mesmo quando representam eleições ou fenômenos anteriores ao corte; sem comprovação de equivalência, recebem o estado `admissibilidade_temporal_nao_comprovada` e não alimentam o mundo inicial.

O manifesto registra, sempre que disponíveis: data de referência, data de publicação ou atualização da versão, data de acesso, URL, órgão, formato e SHA-256. A data de criação de um recurso no catálogo não comprova a data de cada versão.

Resultados eleitorais de 2026 servem só para calibração e validação posterior, nunca para o estado inicial.

Estados de admissibilidade (padronizados):
- `admissivel`: os dois critérios temporais foram comprovados.
- `admissibilidade_temporal_nao_comprovada`: a referência é compatível com o corte, mas não há evidência suficiente de que a versão utilizada estava disponível até 31/12/2025.
- `nao_admissivel`: a informação ou versão utilizada foi publicada após o corte, ou representa período posterior ao corte.
- `pendente`: a investigação ainda não foi concluída.

Nenhuma fonte é classificada como `admissivel` com base apenas na data de criação do recurso, na data de referência eleitoral ou no `Last-Modified` isoladamente. Cada classificação registra a evidência que a fundamenta. Esta redação substitui a linha D60 da tabela "Dados estatísticos" acima.

### Questão registrada sobre a D60 (sem alteração da decisão), 17/11/2026

A admissibilidade da fonte e a de cada informação extraída dela são relacionadas, mas não idênticas. Uma fonte pode ter informações comprovadamente disponíveis antes do corte, informações atualizadas depois e campos de temporalidade indeterminável. Se aparecer fonte com conteúdo misto, avaliar a separação das parcelas, com rastreabilidade preservada, em vez de descartar o conjunto inteiro. Ausência de histórico de versões não é evidência de publicação posterior: fonte sem prova fica `admissibilidade_temporal_nao_comprovada`, não `nao_admissivel`.

## D63. Revisão da política temporal: fenômeno e fonte em eixos separados, 17/11/2026

Complementa e revisa a D60 revisada, que continua registrada acima com o histórico da investigação.

**Diagnóstico.** A D60 revisada exigia comprovar que a versão usada estava publicamente disponível até 31/12/2025. Os arquivos oficiais do TSE de 2022 e 2024 representam eleições anteriores ao corte, mas as versões disponíveis foram regeradas em novembro de 2026; o catálogo não guarda histórico de versões; o Internet Archive não respondeu a partir deste ambiente. Pela regra, nenhuma fonte entrava no mundo inicial, embora os conteúdos tenham passado em todos os controles de consistência. A regra confundia a data de publicação do arquivo com a data do fenômeno.

**Decisão.** O corte de 31/12/2025 continua sendo a referência do mundo simulado. A admissibilidade passa a ter dois eixos independentes, registrados por fonte e, quando preciso, por parcela (conjunto, tabela, coluna ou linha):

1. Temporalidade do fenômeno: `historico_compativel` (fenômeno até 31/12/2025), `posterior_ao_corte`, `temporalidade_nao_comprovada`. Decidida só pela data do fenômeno; a data de coleta não entra.
2. Proveniência da versão: `publicacao_historica_comprovada` (versão comprovadamente disponível até o corte), `versao_posterior_validada` (publicação até o corte não comprovada, com origem oficial identificada, hash registrado e conteúdo histórico validado pelos controles de integridade e consistência), `proveniencia_nao_comprovada`, `integridade_pendente`.

Regras:
- Mundo inicial: só `historico_compativel` com `publicacao_historica_comprovada` ou `versao_posterior_validada`.
- Calibração: também aceita `posterior_ao_corte`, com as mesmas exigências de proveniência. Os dois usos ficam separados no código (`docs/pipeline-dados.md` 2).
- Dados de eleições de 2026 nunca alimentam o mundo inicial.
- Versão posterior não é presumida idêntica à histórica, e não recebe `publicacao_historica_comprovada` sem prova de publicação.
- A limitação documental continua registrada: nenhuma fonte coletada tem publicação histórica comprovada.
- Hashes, datas, URLs, órgãos e evidências ficam preservados no manifesto e em `data/fontes.json`.

Relação com os estados da D60 revisada: `admissivel` corresponde a `historico_compativel` com `publicacao_historica_comprovada`; `admissibilidade_temporal_nao_comprovada` se desdobra em `versao_posterior_validada` (quando os controles passaram) ou `integridade_pendente`; `nao_admissivel` corresponde a `posterior_ao_corte` para o mundo inicial; `pendente` corresponde a `integridade_pendente`.

## D42, complemento metodológico aprovado pelo autor, 17/11/2026

Detalha a D42 (comparecimento, abstenção, brancos e nulos como parâmetros fixos no MVP). A D62 não muda.

1. **Seções não instaladas:** `QT_ELEITORES_SECOES_NAO_INSTALADAS` é parcela própria, não somada à abstenção. Identidade: `aptos = comparecimento + abstenção + eleitores de seções não instaladas`.
2. **Brancos e nulos:** denominador `comparecimento × votosPorEleitor`, o mesmo da D62. Nulos incluem os nulos técnicos (`QT_TOTAL_VOTOS_NULOS`).
3. **Granularidade:** unidade eleitoral × cargo × turno. Aptos e comparecimento nunca são somados entre cargos (repetem-se nos registros de cargos diferentes); só zonas do mesmo cargo e turno são somadas.
4. **Fallback:** só quando não existe referência histórica para a unidade, taxa da UF no mesmo tipo de eleição, marcada como estimativa.
5. **Unidade incompleta:** se a fonte tem registros incompletos, divergentes ou segregados da unidade, a unidade fica bloqueada para aquela parcela. Não se agregam só as zonas restantes, e o fallback estadual não encobre fonte incompleta. Situações distintas: ausência legítima de referência histórica (fallback com estimativa); ausência de dados na fonte (lacuna); dados segregados por inconsistência (bloqueio); unidade sem eleição própria (não se aplica).

Implementação: `tools/dados/pipeline/transformacoes.py` (`parcelas_d42_d62`) e `completude.py`; especificação em `pipeline-dados.md` 7.

## Correção factual na aplicação da D61, 17/11/2026

A D61 (separação por `CD_ELEICAO`) não muda. A identificação da eleição ordinária de 2024 como "619" estava incompleta: 619 é o 1º turno e 620 o 2º turno da ordinária municipal; os arquivos de vagas só têm 619 porque vagas não têm turno. Em 2022, a ordinária tem quatro códigos (544 e 545, federal, 1º e 2º turnos; 546 e 547, estadual). Códigos registrados com evidência em `tools/dados/pipeline/eleicoes.py`. O arquivo de 2022 contém também uma eleição suplementar para governador realizada em 2026 (código 6278), classificada como posterior ao corte pela data da linha.

## D64. Validação não circular, 17/11/2026

Aprovada pelo autor na revisão de aa05379.
1. Uma fonte pode ser usada para levantar hipótese de consistência.
2. Concordância entre fontes pendentes não promove nenhuma delas.
3. Promoção exige confronto com referência de integridade já estabelecida que não dependa da fonte avaliada.
4. Sem referência independente, a classificação permanece pendente.

Aplicação imediata: `tse_vagas_2022`, `tse_vagas_2024` e a situação final da votação por candidato de 2022 seguem pendentes.

## D65. Encerramento de L1 e simplificação de L2-a, 18/11/2026

Aprovada pelo autor.
1. L1 encerrada com: transcrição dos arts. 106 a 113 do Código Eleitoral (limitação explicitada), cópia de consulta da compilação da Res. TSE 23.677/2021 (impressão, não arquivo do servidor) e original da Res. TSE 23.748/2026.
2. L2-a (10% do QE na 2ª fase ordinária das sobras) continua como dúvida jurídica registrada, sem nova pesquisa. No MVP: parâmetro interno `minimoNominalFase2 = 0`; valor alternativo 0,10 × QE só para teste de sensibilidade; sem exposição ao jogador. Simplificação provisória de gameplay, não interpretação jurídica. Com o alternativo, vaga sem candidato elegível fica não preenchida, sem redistribuição.
3. A validação legal deixa de bloquear o motor. Regra: `motor-eleitoral.md` 5.4.

## D66. Desempate técnico, 18/11/2026

Aprovada pelo autor. Mecânica de gameplay para empate sem critério confirmado ou com critérios esgotados (majoritário; candidatos da mesma lista após idade; médias de listas após os critérios do art. 11, §§ 6º e 7º, da Res. 23.677). Votação técnica entre os empatados por carisma (capacidade efetiva de Comunicação) e poder financeiro eleitoral (gasto efetivo da candidatura, incluídas despesas pagas com FEFC e Fundo Partidário quando representadas nas alocações de exposição e mobilização; saldos não contam), pesos 0,5 e 0,5 (calibrar), sobre os válidos da disputa, inteiros por maior resto; persistindo, sorteio no fluxo de RNG de eleição. Sintéticos sem dado próprio recebem a mediana dos candidatos reais da disputa; sem referência ou sem diferença, sorteio. Empate de médias: representante é o candidato que efetivamente ocuparia a vaga, pelo requisito da fase, sem critério adicional; regra documentada até o art. 11, § 7º, da Res. 23.677, simplificação depois (ajustes do autor, 18/11/2026). Não altera votos oficiais nem é visível ao jogador. Não é regra legal. Fórmula: `motor-eleitoral.md` 5.5.

## D67. Contrato explícito de RNG e separação de módulos, 18/11/2026

Aprovada pelo autor. Substitui a forma `(estado, dados, rng) => novoEstado` do CLAUDE.md:
1. Módulos do motor: `(estado, dados, rngState) => { resultado, rngStateNext }`. Estado do RNG explícito, serializável e por domínio (mundo, eleição, eventos, cartas); um módulo só lê e avança o fluxo do seu domínio.
2. Mesma semente e mesmas entradas produzem os mesmos resultados.
3. Apuração proporcional, apuração majoritária e 2º turno são módulos distintos; o 2º turno não passa pela distribuição de cadeiras.
4. Elegibilidade e registro (antes da eleição) separados de substituição, vacância e posse (depois).
5. Empate residual nunca interrompe a simulação: resolvido por D66 ou devolvido como resultado estruturado.
Especificação: `especificacao-motor.md`.

## D68. Regras de implementação da distribuição de cadeiras, 18/11/2026

Aprovada pelo autor antes da etapa 2.
1. Denominador da média: `QP_L + sobras obtidas`, contando todas as vagas obtidas, inclusive a do QP não preenchida por falta de candidato com 10% (Código Eleitoral, art. 109, § 2º; Res. TSE 23.677, art. 11, § 5º). Interpretação registrada como nota de implementação.
2. Lista sem candidato não eleito que cumpra o piso da fase sai da disputa da vaga; a vaga só fica não preenchida se nenhuma lista tiver candidato elegível.
3. Ordem única por lista: votos decrescentes, idade decrescente, desempate técnico; usada para QP, sobras e suplência.
4. Empate de médias: média, votação da lista, votação nominal do candidato que disputa a vaga (art. 11, §§ 6º e 7º), idade desse candidato (simplificação), desempate técnico.
5. Suplentes: todos os não eleitos da lista que obteve vaga, sem mínimo de votos; lista sem vaga não gera suplência (Res. 23.677, art. 14).
6. Módulo 10 recebe votos prontos e idade inteira; desempate técnico só como interface injetável até o módulo 14.

## D69. Apuração majoritária e harmonização de fórmulas, 18/11/2026

Aprovada pelo autor antes da etapa 3.
1. Pontuação majoritária com ε, como na 4.1: `(x + ε)^m` em cada fator, para que um fator zero não zere a chapa (`motor-eleitoral.md` 6).
2. `D` (não modelados) é concorrente reservado na repartição dos válidos; seus votos saem em `votosNaoModelados`, entram no denominador da maioria e não concorrem. Se igualarem ou superarem a última posição decisiva, o resultado é recusado (insuficiência de modelagem).
3. A decisão de 2º turno é do módulo 11: maioria absoluta (2 × votos > válidos) para presidente, governador e prefeito com mais de 200 mil eleitores; maioria simples para senador e prefeito com até 200 mil. O módulo 12 só executa o 2º turno.
4. Normal padrão no RNG e ordem de desempate explícita no maior resto ("F por último", 5.2).

## D70. Segundo turno e Senado, 18/11/2026

Aprovada pelo autor antes da etapa 4.
1. Senado com 2 vagas (módulo 13): `validos1` e `taxaInvalidos2` como entradas explícitas, sem dado separado por voto confirmado (L19); `validos1` dividido em `validos2` e `invalidos2` por maior resto; ao menos duas chapas; `D = 0`.
2. O módulo 11 trata o Senado só com 1 vaga; o módulo 13 trata 1 vaga (delegando ao 11) e 2 vagas (matriz sem diagonal), com a mesma rotina de eleitos, empates e limite de modelagem.
3. 2º turno (módulo 12) em três estágios: seções não instaladas do 2º turno (informadas ou as do 1º); matriz origem e destino com abstenção ajustada e peso positivo nos quatro destinos; branco/nulo do 2º turno repartido entre as cinco parcelas não válidas pelas proporções históricas do 2º turno. Identidades do eleitorado e D59 conferidas.
4. Não modelados do 1º turno entram como origem própria; vencedor é o mais votado, empate ao desempate técnico; pesos da matriz recebidos prontos até os módulos 5 a 7.

## D71. Concorrentes, opinião, máquina e campanha, 18/11/2026

Aprovada pelo autor antes da etapa 5.
1. Escopo da etapa 5: módulos 2, 4, 5, 6 e 7; o módulo 3 é da etapa 6.
2. Pontuação proporcional com ε, `(x + ε)^v`, como na D69. Pontuação efetiva da legenda `λ_L × ruido` gerada pela pontuação comum e entregue ao `lambda` do módulo 9.
3. Funções sem fórmula aprovada (`escalaGasto`, distribuições de `q_g` e `r_g`, `estruturaAliada`, conversão da exposição em opinião, decaimento) entram como parâmetros ou funções injetadas, marcadas para calibração, sem forma inventada no núcleo.
4. Sintéticos e transferência derivam subfluxos da semente com chaves fixas; número de sintéticos por lista é entrada; `mobAliada` entra já debitada do orçamento do aliado.
5. Agregação estadual e nacional da máquina recebe base detalhada e agregado regional prontos, disjuntos.

## D72. Elegibilidade, posse e fechamento do ciclo, 18/11/2026

Aprovada pelo autor antes da etapa 6.
1. Módulo 3: data de nascimento como entrada e idade civil na data de referência do cargo; histórico de mandatos, renúncia e filiação recebidos prontos; calendário de 2028 como parâmetro (a confirmar); `limiteLista` como parâmetro (L21).
2. Módulo 15: evento de vacância recebido pronto; primeiro suplente da lista ordenada; prazos da vaga sem suplente pelo texto literal ("salvo se faltarem menos de"). Vacância de cargo majoritário com vice fica fora da etapa e é recusada com erro.
3. Módulo 16: ordem obrigatória dos cinco passos por funções injetadas; `apoioEfetivo` e `folgaDeCusto` calculados; `estabilidade`, `negociacao` e faixa injetadas (calibrar).
4. Conflito com a D55 resolvido pelo autor: no módulo 15 (motor eleitoral), a vaga definitiva com suplente efetiva o primeiro suplente da lista ordenada do módulo 10 (Código Eleitoral, art. 112). A D55 (`eventos-e-risco.md` 6.1) continua valendo para os gatilhos políticos e as negociações de abertura de vaga no sistema de eventos, na Fase 2.

## D73. Simulação headless, orquestrador e desempate técnico mínimo, 18/11/2026

Aprovada pelo autor antes da etapa 7a.
1. Etapa 7 dividida: 7a (simulação headless, orquestrador e módulo 14) e 7b (metas de calibração e backtest de 2024, quando houver dados).
2. Nenhum parâmetro calibrável nasce no motor nem em `tools/sim.js`: valores e formas das distribuições vêm do arquivo de cenário, marcados (calibrar).
3. Módulo 1 como orquestrador de uma disputa (`Eleicao.executar`); módulo 14 com votação técnica quando houver atributos e forma mínima por sorteio sem eles.
4. `tools/sim.js` com execução única (hash SHA-256 do resultado canônico) e lote com telemetria de casos-limite.

## D74. Montagem das disputas ordinárias do ano, 19/11/2026

Aprovada pelo autor antes da implementação.
1. `Eleicao.montarAno` gera as disputas ordinárias de um ano por circunscrição do cargo: país (presidente), UF (governador, senador, deputado federal, estadual ou distrital no DF) e município com eleição própria (prefeito e vereador).
2. Exterior e Fernando de Noronha são unidades de apuração, não circunscrições. Brasília e Fernando de Noronha saem das eleições municipais pela lista `excluidosMunicipais`, recebida como dado.
3. Eleitorado municipal recebido como dado; `segundoTurnoPrevisto` de prefeito acima de 200 mil eleitores (D69); ausência é erro.
4. Calendário recebido pronto, sem deslocar datas de 2026. Aceita subconjunto de municípios.
5. Id da disputa `ano:CARGO:unidade`; cada disputa passa por `Dados.disputa`.

## D75. Estado da carreira, ciclo de janelas e save, 19/11/2026

Aprovada pelo autor antes da implementação.
1. Estado da carreira e save são o mesmo objeto (D13), com `saveVersion` 1; funções `Carreira.criar`, `Carreira.avancar`, `Carreira.validar` e o módulo `Save`.
2. Ano calmo em quatro trimestres (C1 a C4) como convenção do jogo; Normal decide em C1 e C3, Express em C1. A sequência simulada é a mesma em qualquer ritmo.
3. Escalas: reais de 0 a 1 para indicadores, relações, grupo, base, aptidões e capacidade; potencial inteiro de 0 a 100; dinheiro em centavos inteiros; Capital de Entrega em unidades inteiras.
4. Simplificação do MVP: Capital de Entrega é um inteiro único. Os tipos de entrega (emenda, indicação, prioridade) não se convertem entre si (carreira-e-poder 1), mas ainda não têm saldos separados; quando os compromissos distinguirem a moeda, o bolso passa a objeto por tipo, com migração de save.
5. Compromisso vencido em janela automática só é cumprido se o saldo do recurso cobrir o custo; os não cobertos ficam rompidos (GDD 3).
6. Base com mais de 10 municípios é erro, sem regra de substituição (lacuna de carreira-e-poder 10.2).
7. Em J5 rodam só as disputas informadas (personagem e agentes), sem as 5.569 municipais.
8. Export `DG1:` mais base64 do JSON canônico, síncrono, sem compressão no MVP. Escopo local dos indicadores é o município de atuação (`municipioLocal`, inicialmente o município inicial).
9. Nenhum valor inicial no código: tudo em `dados.inicio` (calibrar). Decisão automática, desfecho de compromisso, evento e manutenção entram como funções injetadas até existirem cartas, eventos e fórmulas.

## D76. Cartas e ações por janela, 19/11/2026

Aprovada pelo autor antes da implementação.
1. Carta é dado: catálogo com textos e magnitudes (calibrar); o motor valida a regra de acoplamento (GDD 4) e executa no fluxo de cartas.
2. Ordem da janela: abertura, compromissos vencidos, eventos, cartas, eleição em J5, manutenção, fechamento (eventos-e-risco 1; GDD 2). Sem catálogo, mantém-se o comportamento da D75.
3. Mão sorteada em toda janela; a manual joga a carta escolhida, a automática a segura. Sucesso e risco consomem sempre dois sorteios.
4. Mão mínima: com só a segura elegível, mão de 1 carta, sem completar com armadilha nem carta inventada.
5. Talento por forma linear com `base` e `pesoCapacidade` por carta (calibrar); qualidade fora do MVP.
6. Ambição do personagem validada contra a lista fechada `dados.ambicoes`; segura escolhida pela maior contagem de ambições em comum, desempate por id.
7. Convenção de invariante: popularidade e rejeição reduzidas na mesma proporção quando a soma passa da notoriedade; com notoriedade 0, zeradas.
8. Catálogo artificial de teste em `tools/cenarios/cartas-exemplo.json`; o catálogo real é etapa própria.

## D77. Eventos e risco, 19/11/2026

Aprovada pelo autor antes da implementação.
1. Evento é dado: catálogo com condição declarativa (testes ligados por "e"), opções e magnitudes (calibrar). Pontos de Inflexão, conjuntura autônoma e agentes ficam para a parte 2.
2. Fluxo de eventos: um sorteio por item vencido da fila e um por gatilho, dispare ou não; na janela automática, a opção de contenção. O ritmo não altera a simulação.
3. Gatilho: `chance = probBase × min(1, |x - valor| / escala)`, com bloqueio da família por N janelas. Descoberta atrasada: `prob = min(probMax, prob + incrementoProb)` a cada reagendamento.
4. Desfecho de compromisso em dados (`efeitosCumprir`, `efeitosRomper`) e retaliação agendada quando rompido; `aplicarDesfecho` continua como alternativa.
5. Escada jurídica com tabela fechada de transições; inelegibilidade só após condenação de evento com `enquadramentoInelegibilidade` (hipóteses legais a confirmar). Investigado vencido sem denúncia é arquivado na abertura da janela.
6. Módulo 3 ganha o motivo `inelegibilidadeReconhecida`, lido da candidatura.
7. Save na versão 2, com `MIGRAR[1]`. Os testes da D75 foram ajustados à versão 2 (versão atual 2; versão mais nova de teste 3; texto acentuado do teste de export passou de `statusJuridico`, agora em lista fechada, para `tags`).
8. `Carreira.previa` em duas fases: `{ eventos, mao }`. Os testes da D76 e o simulador foram ajustados a esse formato.
9. Catálogo artificial em `tools/cenarios/eventos-exemplo.json`; o compromisso da carta de acordo em `cartas-exemplo.json` ganhou desfecho em dados e retaliação.

## D78. Candidatura em J3 e ficha de oportunidade, 19/11/2026

Aprovada pelo autor antes da implementação.
1. Modelos de disputa recebidos por ano (`dados.modelosDisputa`), no formato dos cenários, sem o personagem; os modelos reais virão da 1B (D64) sem mudar o contrato.
2. Oferta determinística, sem sorteio: modelo, módulo 3, saldo e condições declarativas do catálogo; capital político não é calculado (regra de não duplicação).
3. Custo da candidatura só em Caixa Pessoal ou nenhum; Fundo de Campanha só a partir de J4 (D76).
4. Risco na ficha em texto do catálogo; o motor não estima chance de vitória.
5. Prévia em três fases: `{ eventos, candidaturas, mao }`. Na janela automática, `naoConcorrer`.
6. Save na versão 3: `personagem.dataFiliacao` e `candidaturas`; `MIGRAR[2]` exige a data de filiação no save ou em `ctx`, sem inventar.
7. Unidade do personagem: `municipioLocal` nos cargos municipais, `ufInicial` nos estaduais, unidade do modelo para presidente.
8. Vice fica para decisão própria (corrigido na D80: a D79 tratou da interface). A desincompatibilização por renúncia entrou na D80.
9. `semOpiniao = max(0, notoriedade - popularidade - rejeicao)` na montagem da disputa, contra resíduo de ponto flutuante. Em disputa estadual ou nacional, a base própria fora dos municípios detalhados entra pelo `base.agregadoRegional` (motor-eleitoral 4.5).
10. Personagem em mais de uma disputa no mesmo ano é erro. Os testes das D75 e D77 foram ajustados à versão 3 do save, e `carreira.json` ganhou `dataFiliacao`.

## D79. Esqueleto da interface, 19/11/2026

Aprovada pelo autor antes da implementação.
1. Arquivo único sem build: `<style>` com tokens, casca no `<body>`, motor intocado, catálogos de exemplo embutidos em JSON e `<script id="ui">`. Funciona por `file://`. A escolha entre arquivo único e `public/data/*.json` fica para a entrada dos dados da 1B (D64).
2. A interface só chama o motor; nenhuma regra de jogo vive nela.
3. Prévia com fase zero de compromissos: `{ compromissos, eventos, candidaturas, mao }`.
4. Histórico da eleição com votos, válidos, posição e 2º turno do personagem.
5. Criação: nome, data de nascimento (18 a 60 anos em 01/01/2026), ambição, ritmo e semente; origem, UF, município, partido e dificuldade fixos no exemplo até os dados reais. `personagem.nome` opcional, sem nova versão do save.
6. Semente sugerida por `crypto.getRandomValues`, só na interface. `Carreira.mudarRitmo` no motor.
7. Janelas automáticas processadas em lote até a próxima manual (no máximo 12 por vez), com resumo.
8. Faixas de exibição (calibrar): credibilidade e grupo em frágil (abaixo de 0,25), regular (abaixo de 0,5), boa (abaixo de 0,75) e sólida; risco da carta pela `probBase` em baixo (abaixo de 0,15), moderado (abaixo de 0,35) e alto.
9. Testes de interface com Playwright em `tests/ui`, separados da suíte do motor. Sorteadores de distribuição movidos para o motor (`Distribuicoes`), sem mudar resultados.
10. Sistema visual "Plano Piloto: Dossiê e Palanque", aprovado pelo autor a partir de um protótipo, substitui a pixel art do GDD 6: horizonte vetorial com shader de céu, painel de situação e mesa de despacho. Sem o botão "Simular cena" nem atalhos de depuração do protótipo.
11. Painel de situação: notoriedade, popularidade, rejeição e Caixa Pessoal sempre; Fundo de Campanha só de J4 a J6 de ano eleitoral; Capacidade de entrega só com mandato em exercício (no máximo 6 números, GDD 5).
12. "Capacidade de entrega" é só o rótulo de tela para Capital de Entrega; documentos, motor e save mantêm Capital de Entrega e `capitalEntrega`. Outros rótulos de tela: "Ações disponíveis", "Decisão do período", "Oferta de candidatura", "Alinhada à sua ambição".
13. Trajetória partidária na aba Carreira, acima do registro biográfico, com a filiação atual e pronta para vários registros. Partidos em `<script type="application/json" id="parties-data">` só com sigla, nome e cor dos partidos fictícios do exemplo; sem logos (GDD 6). Logos oficiais ficam para a 1B, com fonte e licença verificadas. Os desenhos de logos do protótipo não foram usados: imitavam marcas reais e atribuíam fontes oficiais a desenhos feitos à mão.
14. Borda de cartão escurecida de #CFC7B8 (protótipo) para #857C6C, para 3:1 com a mesa e o cartão (WCAG 1.4.11, controles).
15. Faixas só de exibição (calibrar): clima de rua hostil com rejeição a partir de 0,15 e maior que a popularidade; favorável com popularidade a partir de 0,2 e maior que a rejeição.

## D80. Nomeações e desincompatibilização, 20/11/2026

Aprovada pelo autor antes da implementação.
1. Regra 3 do CLAUDE.md ampliada: instituições públicas reais pelo nome (ministérios, secretarias, autarquias e estatais, como Embratur e BNDES), com ocupantes sempre fictícios.
2. Catálogo de posições (`dados.posicoes`): governamentais e partidárias, por escopo, com condição na linguagem dos eventos, exigência de governo aliado e valores por janela (Capital de Entrega, experiência, notoriedade), todos (calibrar). Posição partidária não rende Capital de Entrega (D25). Capital político não entra (D54).
3. Ofertas em C1 e C3 dos anos calmos, sem nomeação ativa; chefe do Executivo não recebe; legislador recebe só posição governamental e entra em licença do mandato, reassumindo a cadeira ao sair. Recusa na janela automática. Uma nomeação por vez. Quem sai por vontade própria não recebe oferta na mesma janela.
4. Saída voluntária, por evento (`encerrarNomeacao`), pela posse do novo governo do âmbito (C1 do ano seguinte à eleição do escopo; nova oferta possível na mesma C1) ou por desincompatibilização.
5. Desincompatibilização em J1 do ano eleitoral, prazo único de 04/04 (a confirmar): nomeado governamental e chefe do Executivo decidem sair (renúncia) ou permanecer. Nomeado que permanece fica inapto no módulo 3 (motivo `semDesincompatibilizacao`); chefe do Executivo que permanece só disputa a reeleição.
6. Save na versão 4, com `MIGRAR[3]` (só lista vazia de nomeações tem correspondência).
7. Prévia com as fases `{ compromissos, eventos, desincompatibilizacao, nomeacoes, candidaturas, mao }`.
8. Catálogo artificial em `tools/cenarios/nomeacoes-exemplo.json`; três cartas de cargo em `cartas-exemplo.json` e dois eventos de cargo em `eventos-exemplo.json`.

## D81. Cenário vivo, 20/11/2026

Aprovada pelo autor antes da implementação.
1. Só interface, em SVG e CSS sobre o horizonte e o shader de céu existentes; sem biblioteca, sem mudança no motor ou no save, sem número novo na tela. Cena decorativa (oculta de leitores de tela) e função direta do estado, sem sorteio.
2. Figura genérica do personagem na praça, só durante a partida, com postura pelo clima de rua: parada (atenção discreta), acenando (onda favorável), recolhida entre dois assessores (pressão nas ruas).
3. Multidão em cinco níveis pela popularidade do escopo, limites 0,05, 0,10, 0,20 e 0,30 (calibrar, só exibição); bandeiras a partir do terceiro nível, na cor do partido (`parties-data`).
4. Fogos só na posse de mandato eletivo, uma vez por posse, cerca de 2,5 s, com céu noturno durante a queima.
5. Movimento reduzido (sistema ou menu): nenhuma animação na cena, sem fogos; na posse, brilho dourado parado no céu, junto ao horizonte e atrás das cúpulas do Congresso, acima do painel de situação (ajuste do autor na revisão). Animações em laço pausadas com a aba em segundo plano.
6. Correção de experiência encontrada nas capturas: cada fase nova começa no topo da página, com o horizonte à vista, e o foco vai ao título sem rolar.

## D82. Candidatura livre com indicação partidária incerta, 20/11/2026

Aprovada pelo autor antes da implementação.
1. Em J3, aparece todo cargo com modelo de disputa no ano, na unidade do personagem, com o partido no modelo e o personagem apto no módulo 3. Saem as condições de entrada da D78: `oportunidades` vira `regrasIndicacao` (por cargo), mais `faixasFicha`. Cargo sem modelo ou sem regra não aparece.
2. Lista proporcional: vaga garantida, sem incerteza. Cabeça de chapa: pedido de indicação, com `chance = clamp(base + cúpula × pc + notoriedade do escopo × pn + influência do grupo × pg - rejeição do escopo × pr + institucional × pi, piso, teto)` (calibrar). Institucional vale 1 com mandato já exercido, ou nomeação governamental, no escopo do cargo ou acima. Capital político não entra (D54).
3. Sorteio no fluxo derivado `RNG.criar(semente, "mundo", "indicacao", ano, disputaId)`: não desloca outros sorteios; mesmo estado, mesmo resultado, por isso a prévia pode mostrar o desfecho.
4. Indicação negada: segunda escolha obrigatória na mesma J3, só lista proporcional ou não concorrer, sem segundo pedido majoritário. A candidatura gravada ganha `indicacao` opcional (`pedida`, `concedida`, `pedidoDisputaId`), sem nova versão do save.
5. Ficha só com faixas (calibrar): chance de indicação baixa abaixo de 0,35, média abaixo de 0,7, alta acima; competitividade pela popularidade no escopo frente ao concorrente mais popular de outras chapas (majoritária) ou à mediana da lista (proporcional): baixa abaixo da metade, média abaixo do líder, alta acima. A urna continua decidida pelo motor eleitoral.
6. Os testes da D78 e de etapas seguintes foram ajustados aos ids `lista:` e `indicacao:` e à oferta livre; o simulador passou a preferir a lista no empate e a tratar a negativa.

## D83. Troca de partido e de domicílio, 20/11/2026

Aprovada pelo autor antes da implementação. O vice ficou para a D84.
1. Troca de partido em J1 do ano eleitoral (janela partidária e prazo de filiação de 04/04, a confirmar) e em C1 do ano calmo; mudança de domicílio só em J1 do ano eleitoral. Decisões opcionais do jogador, tomadas junto com a ação da janela manual; recusadas na janela automática.
2. Mandato proporcional fora da janela: troca recusada com o aviso "Fora da janela partidária, trocar de partido acarretaria perda do mandato", sem modelar justa causa antes da 1B. Mandato majoritário troca sem perda (a confirmar). Mudança de domicílio com mandato eletivo em exercício recusada até a 1B.
3. Filiação livre no partido de destino; a incerteza fica na indicação (D82). Efeitos do catálogo `trocaPartido` (calibrar): Cúpula vai ao valor de entrada, Bancada cai, credibilidade cai (mais fora da janela), tag `infidelidadePartidaria` com mandato. Compromissos com o partido antigo continuam ativos.
4. Domicílio: o escopo local passa ao novo município com os indicadores do escopo estadual; em outra UF, tag `paraquedista`, UF atual nova e estadual a partir dos nacionais, com popularidade = notoriedade nacional × fator (calibrar, a confirmar). `ufInicial` guarda a origem; candidaturas usam `ufAtual`. A base do município antigo continua no conjunto da base (D52).
5. Save na versão 5, com `personagem.filiacoes` (histórico com `desde`, `ate`, `tipo` e `dentroDaJanela`) e `personagem.ufAtual`; `MIGRAR[4]` recria a filiação a partir do partido e da data de filiação.
6. Trajetória partidária na aba Carreira lê o histórico de filiações; painel "Filiação e domicílio" na fase de ações, com o bloqueio explicado em texto.

## D84. Vice e sucessão, 20/11/2026

Aprovada pelo autor antes da implementação.
1. Cargos `VICE_PREFEITO`, `VICE_GOVERNADOR` e `VICE_PRESIDENTE`, com a idade mínima do titular (regras-e-mundo 1) e o escopo do titular. Não têm disputa própria: o modelo de disputa de vice é recusado.
2. Convite em J3, como oferta `vice:<disputa>` ao lado das demais (D82): chapa majoritária do próprio partido, da federação ou com o partido na adesão, com titular no modelo, e personagem apto no módulo 3 para o cargo de vice. Regra própria em `regrasIndicacao` (tipo `vice`, chance obrigatória, calibrar). Sorteio no fluxo derivado `RNG.criar(semente, "mundo", "indicacao", ano, disputaId, "vice")`. Convite desfeito segue a negativa da D82: só lista proporcional ou não concorrer.
3. A chapa disputa com os indicadores do titular, sem notoriedade do vice. Na J5, eleito quando o titular vence: mandato com o cargo de vice, `papel: "vice"`, `chapaId` e `titularId`.
4. Cartas próprias de vice pelo pool de cargos (`agenda-do-vice`, `bastidor-do-vice`, textos provisórios, calibrar).
5. Substituição temporária por evento: opção `substituirTitular { duracaoJanelas }` cria o estado temporário `substituicaoTitular`; enquanto durar, o vice também exerce o cargo do titular (cartas e condições), com o mandato preservado.
6. Sucessão só por evento: opção `sucederTitular` efetiva o vice no cargo do titular até o fim do mandato (`sucedeu: true`, `sucessao`). A legitimidade reduzida vem dos efeitos da opção (exemplo: Bancada, Cúpula e credibilidade em queda, calibrar). As duas opções exigem a condição `cargos.vice == true`.
7. Personagem titular: o vice é sintético, do mesmo partido, sem efeito no jogo. Módulo 15 deixa de recusar a vacância com vice: convocação põe o vice em exercício e preserva o mandato; vaga definitiva efetiva o vice. Sem vice, erro (linha sucessória seguinte a confirmar). Na renúncia para disputar outro cargo (D80), o histórico registra o vice sintético como sucessor.
8. Revisão do autor: as duas ofertas na chapa própria ficam (pedido de cabeça de chapa e convite de vice); vice disputa outro cargo sem renunciar no MVP (a confirmar na 1B, substituição nos 6 meses anteriores ao pleito); sucessão mantém o fim do mandato original e não conta para a reeleição no MVP (a confirmar na 1B); gatilho de conjuntura `crise-do-titular` com probabilidade base baixa quando há vice em exercício (calibrar). Pendente na interface: ficha da convenção compacta, com detalhes abertos ao tocar e confirmar ou cancelar por opção.
9. Save na versão 6, com `papel` (e `sucedeu` quando houver) no mandato; `MIGRAR[5]` marca todo mandato como titular e recusa mandato de vice, que não existia antes.

## D85. Catálogo em escada, Lote 1, 21/11/2026

Aprovada pelo autor antes da implementação.
1. Cartas, eventos e posições ganham `degrau` de 1 a 5, sem trava linear (GDD 1). Degrau atual: maior escopo exercido (mandato com posse ou degrau da posição de nomeação) e notoriedade estadual ou nacional acima de limiares (calibrar).
2. Peso: degrau até o atual + 1, cheio; atual + 2, fator de salto (convite inesperado, calibrar); acima, fora. Em posições, o salto é sorteado no fluxo derivado `RNG.criar(semente, "mundo", "salto", ano, janela, posicaoId)`; em gatilhos, multiplica a chance. Item sem degrau vale 1 (catálogos de teste).
3. Volume inicial: metade do contrato, cerca de 6 cartas, 4 eventos e 3 posições por degrau, em `data/catalogo/degrau-N.json`, com revisão do autor por degrau. Integração ao jogo quando os degraus estiverem revisados.
4. Ficha compacta: na convenção e nas nomeações, o card mostra o resumo; o toque abre a folha de detalhe com "Escolher esta opção" e "Cancelar" (Esc fecha, foco preso na folha). Seta no grupo continua selecionando direto.
5. Revisões dos lotes 2 a 5: investigações agendadas com probabilidade (calibrar), nunca imediatas; denúncia, julgamento e inelegibilidade em `data/catalogo/eventos-comuns.json`, sem degrau; auditoria do TCU contestada pode agendar investigação (15%, calibrar). Catálogo consolidado por `node tools/catalogo.js` em `data/catalogo/catalogo-jogo.json`, conferido em `tests/motor/degraus.test.js`.
6. Catálogo ligado ao jogo: os dados embutidos no HTML trazem `catalogo` (cópia de `catalogo-jogo.json`) no lugar de `cartas`, `eventos` e `nomeacoes` de exemplo; `tools/cenarios` segue só para os testes do motor. Cartas e eventos de vice da D84 passam aos itens comuns, sem degrau.

## D86. Etapa 1B: dados reais no MVP e cláusula de desempenho, 22/11/2026

Aprovada pelo autor antes da implementação (opção 1: respeitar o corte da D60 revisada).
1. Bases: 2024 para partidos, federações e disputas municipais; 2022 para as disputas gerais de 2026 e 2030 e para a projeção da cláusula. Dados de 2026 (candidaturas e resultados) ficam fora do mundo inicial. Páginas de partidos e federações do TSE deram 403: lista do registro de 2024, mudanças de 2025 (a confirmar). Legendas de 2022 extintas até 2024 somam na sucessora: PSC em Podemos, PROS em Solidariedade, PTB e Patriota em PRD, PMN em Mobiliza (a confirmar).
2. Saídas: `public/data/municipios.json` (27 UFs, 5.571 municípios com eleitores aptos de 2024; Brasília e Fernando de Noronha, 2022) e `public/data/eleicoes/<UF>.json` e `BR.json` (contagens oficiais por cargo, votos válidos por partido, vagas e deputados federais eleitos em 2022), gerados por `tools/dados/gerar_mundo.py` e `gerar_modelos.py`; registro de partidos, FEFC e parâmetros em `data/consolidado/`. Vagas vêm de fonte com integridade pendente (a confirmar). FEFC de 2022 e 2024 registrado só como referência.
3. Modelos: `Modelos.doAno` monta as disputas do ano a partir das contagens (taxas exatas), da identificação partidária pela votação (fator de sem identificação, calibrar), de listas por federação, de até 3 chapas majoritárias por votação e de rivais sintéticos sem nome real. Senado com 2 vagas em 2026 e 1 em 2030. Pesos do 2º turno por regra (finalistas mantêm a base própria). Calendários e posses (a confirmar).
4. Interface: no site, a criação escolhe estado, município (busca por nome) e partido; a base da UF carrega sob demanda; domicílio com busca. Aberto por `file://`, o jogo segue o cenário de exemplo.
5. Cláusula (EC 97/2017, L10): depois da J5 de 2026 e 2030, projeção do resultado nacional da Câmara pela base de 2022 com desvio por partido e UF (sigma, calibrar) e D'Hondt por UF; avaliação por votos (patamar nacional e em 9 UFs) ou bancada (deputados em 9 UFs), federação como agremiação, arredondamento a uma casa (a confirmar). Vale a partir do ano seguinte: a legenda abaixo perde exposição nas disputas (fator, calibrar). O personagem filiado recebe o evento "Partido abaixo da cláusula": federação, fusão ou saída por justa causa; a saída marca a tag que libera a troca sem perda do mandato fora da janela (EC 97/2017, art. 17, § 5º; a confirmar).

## D87. Origens do personagem e calibração básica, 22/11/2026

Aprovada pelo autor antes da implementação.
1. Cinco origens da D36 no MVP (`data/catalogo/origens.json`): líder comunitário, servidor, empresário ou profissional liberal, liderança sindical ou associativa e assessor. Cada uma define aptidões, capacidade, indicadores locais, caixa, relações, grupo e base inicial (calibrar), sem mandato, nomeação ou Capital de Entrega. `Origens.inicio` monta o início no motor; a criação escolhe a origem.
2. Uma carta própria por origem no degrau 1 (`pool.origens`).
3. Indicadores locais iniciais escalados pelo eleitorado do município (`escalaPorte`, calibrar): começar em município pequeno é mais acessível.
4. `tools/sim.js --lote` (`tools/lote.js`): 300 carreiras de 12 anos com dados reais por rodada, sementes fixas; ajustes e resultados em `docs/roadmap.md`.
5. Correções encontradas pelo lote: ano calmo sem modelos; Senado de uma vaga com votos por eleitor; limite de lista no majoritário; município sem votos válidos na base fica sem modelo; a perda de identificação pela cláusula passa a sem identificação (soma 1).

## D88. Acabamento do MVP, 22/11/2026

Aprovada pelo autor antes da implementação.
1. Guia rápido opcional: aparece logo após criar a primeira carreira (preferência local `guiaVisto`) e fica no Menu. Quatro pontos: janelas e prazo de 04/04, opinião do eleitorado, ações e riscos, caminhos (lista, indicação e nomeação).
2. Textos: ocorrências de cláusula de desempenho, filiação e domicílio com nomes reais; domicílio na aba Carreira; aba Partido com a situação na cláusula e a nota do registro de 2024. Varredura sem travessões nem termos internos visíveis.
3. Acessibilidade conferida nos testes: guia fechado só com teclado (Tab e Enter), setas no grupo de ações, folha de detalhe com foco preso e Esc, movimento reduzido, contraste de texto e bordas.
4. Link privado com os dados reais publicados junto da página (`data/municipios.json` e `data/eleicoes/*.json`).

## D89. Estilo de atuação, 22/11/2026

Aprovada pelo autor antes da implementação.
1. Quatro estilos em `data/catalogo/estilos.json`: Influencer / Redes, Técnico / Gestor, Combativo / Polêmico e Articulador / Discreto. Guardados como etiqueta `estilo:<id>` no personagem, sem mudar o save (versão 6). Ajustes leves de aptidão, indicadores locais e relações somados ao início da origem (`Origens.aplicarEstilo`, calibrar).
2. Oito cartas próprias no degrau 1, duas por estilo, por `pool.tagsExigidas`. "Cortina de fumaça", "Desconversar" e "Fingir que não viu" baixam a rejeição na hora e agendam o evento "A manobra veio à tona" com chance (calibrar).
3. Opção de evento com `exigeTag`: só aparece e só pode ser escolhida com a etiqueta; a contenção nunca exige etiqueta. Uma opção própria por estilo em crises e cobranças existentes: o vídeo repercute (influencer), disputa no diretório (articulador), fila no posto de saúde (técnico) e a obra não sai (combativo).
4. Troca de estilo só em C1 do ano calmo, no painel de filiação e domicílio, com perda de credibilidade (calibrar).
5. Lote de 300 carreiras dentro das faixas aprovadas, sem novo ajuste (`docs/roadmap.md`).

## D90. Ajustes do teste no celular, 22/11/2026

Aprovada pelo autor; entregue em etapas.
1. Etapa A: calendário calculado para qualquer ano par sem entrada no catálogo (1º domingo de outubro, filiação e desincompatibilização 6 meses antes, registro em 15/08; a confirmar). Mão com 3 ações; a ação jogada na janela anterior não volta na mão seguinte. Oito cartas pagas com saúde nos degraus 1 e 2. Nenhuma carta do jogo tirava notoriedade (a perda existia só no catálogo de teste). Reduto conferido sem novo ajuste de rivais.
2. Etapa B: talento nato. Etapa C: textos do deputado estadual, cores por espectro (tabela para aprovação), linha do ciclo, troca de partido na aba Partido, linguagem natural, ordem alfabética, mês e ano de nascimento, origem Família Política e eventos de imprensa e redes.

## D91. Redesign narrativo, 20/11/2026

Aprovada pelo autor após a auditoria da etapa 0. Plano e continuidade em `docs/PLANO-REDESIGN-NARRATIVO.md`.
1. Trabalho na branch `implementacao-motor`. Mão de 4 cartas (1 segura e 3 ações sem repetir a da janela anterior), como no código.
2. Ação segura com efeito defensivo leve: reduzir rejeição ou subir uma relação até 0,003 por jogada (calibrar). Textos sem "sem ganho visível".
3. `pool.cargos: "comMandato"` exige cargo eletivo em exercício; nomeação e cargo partidário não bastam. Aplicado a "Divulgar o mandato em vídeos curtos".
4. Origens: as 5 atuais mais Família Política. Influenciador, Pastor, Gestor Público e Professor ficam documentados como pendência.
5. Lista das 24 cartas adicionais registrada no plano para a etapa 3. Adendo de calibragem (notoriedade em popularidade e votos, piso no reduto, repasse mínimo de campanha) nas etapas 5 e 6.
6. Etapa 2: cinco personagens fictícios em `data/catalogo/personagens.json` (Osvaldo Teixeira, Cida Ramos, Renato Faria, Lúcia Prado, Jairo Mendes). Relação interna de -2 a 2 em `relacoesPessoais`, sem barra na tela; o cartão do evento mostra só nome e papel de quem fala. Save 7 com `migrar[6]` (relações neutras). Seis arcos: primeira oportunidade, promessa no bairro, disputa interna, exposição pública, primeira derrota e peso do mandato. Marcas de arco como etiqueta `arco:<id>`.
7. Etapa 3: 24 cartas novas (8, 6, 5, 3 e 2 nos degraus 1 a 5). Pool com `cargos` e `nomeacao` passa a ser alternativa. Adaptações: ofício ao Ministério Público custa relação com o Executivo e exige a demanda assumida (`arco:promessa`); mutirões municipal e estadual custam Capital de Entrega; caravana custa só caixa e soma grupo político; "base estadual" virou popularidade estadual ou grupo político; bloco suprapartidário troca credibilidade por grupo político (uma relação por carta); LDO só em C2 e C3 do ano calmo.
8. Etapa 4: sexta origem Família política (`familiaPolitica`, calibrada no lote até ficar perto do Servidor). Assessor com caixa de R$ 5.000 e relação com o Executivo de 0,32, mais a carta "Abrir caminho na prefeitura", para alcançar nomeações municipais. Sinergias como dados em `estilos.json`. Talento nato pela semente em `RNG.criar(semente, "mundo", "talentoNato")`, sem deslocar outros sorteios. Carreira mostra origem, afinidade e talento, sem números.

## D92. Mundo vivo, progressão e troca de partido explícita, 09/12/2026

1. Nomeação: a prévia considera a troca marcada; escolha que deixou de valer volta como pendência com aviso; o motor recusa a decisão velha com erro de domínio "decisão desatualizada".
2. Troca de partido: semântica de confirmação acoplada (a troca vale com a ação do período, D83). Aviso de janela e painel na Jornada, confirmação, cancelamento e rascunho local fora do save.
3. Acontecimentos autônomos: tipo `autonomo`, oito famílias, fluxo derivado próprio (eventos/autonomo/ano/janela), limite por janela e bloqueios por família e por evento (calibrar).
4. Progressão: potencial por semente em quatro faixas; experiência e capacidade crescem com a prática; rede e poder institucional derivados; fase de carreira de 1 a 5 lida do histórico. Sem campo novo: o save continua na versão 7.
5. Ações de bastidor liberadas por fase (`pool.faseMin`), não por idade.
6. Fórmulas eleitorais inalteradas. Detalhes e números em `docs/PLANO-D92.md`.

## D93. Reforma de ritmo, decisões e tela, Etapa A (protótipo), 10/12/2026

1. Tela única atrás de `?novo=1`, desligada por padrão: cartão do personagem no topo, linha do tempo com uma linha por turno (futuras apagadas, eleições marcadas), painel com 2 ou 3 opções, carimbo "Apurando..." ou "Governando...", apuração por etapas e cartão de legado. Consultas (indicadores, partido, histórico, menu e save) numa gaveta aberta pelo cartão. Mesma identidade visual.
2. Ritmo da tela nova é o tamanho do turno: Intenso 1 ano, Normal 2, Expresso 4. Fica na etiqueta `turno:<ritmo>`; o motor roda com todas as janelas manuais e a simulação é a mesma nos três (D75). Sem campo novo: save continua na versão 7.
3. Turno: momento principal no ano sem eleição (ou um convite de nomeação no lugar dele, no máximo um por turno), janela de candidaturas em cada ano eleitoral e, às vezes, uma micro-crônica no início (35%, calibrar). Sem candidatura possível, entra uma oferta de bastidor ou um momento do catálogo. O resto da janela segue a regra de janela pulada; a mão de cartas joga a segura.
4. Cacife (0 a 99) e Papel: leituras derivadas, só de leitura, em módulo isolado (`Motor.Turno`). Não entram em nenhuma fórmula de voto. Contradiz o pilar 9 do GDD (variável nova só com função nova) e a escolha de não ter número síntese: decisão pendente do autor.
5. Hierarquia (A2b): com mandato em curso, nenhuma candidatura abaixo do cargo atual. Ofertas de bastidor com licença e com renúncia reais (Nomeacoes e encerramento do mandato). Alinhamento por esfera lido de `dados.governos`; sem dado, independente. Oposição não recebe secretaria.
6. Momentos em `data/catalogo/momentos.json` (12 na Etapa A, 8 formatos). Chance em número só em aposta e tentação; demais efeitos em palavras. Cooldown por momento e por família; agendamento com dedupe por evento.
7. Pesquisa de véspera na apuração: resultado do próprio motor com erro de amostra de 3 pontos (calibrar), em fluxo derivado.
8. Tom: regra 2 do CLAUDE.md atualizada (ironia leve nas micro-crônicas).

### D93, correções da Etapa A (120 carreiras jogadas), 10/12/2026

1. Cartas e acontecimentos antigos voltam à tela nova. A mão do motor (`Cartas.montarMao`, com os filtros de degrau, ambição, origem e estilo) vira o momento "Rotina", com 2 ou 3 opções e sempre a segura. Acontecimentos agendados ou autônomos viram momento com as opções que já têm. Por turno: janela de candidaturas quando há eleição, uma rotina ou acontecimento e no máximo um momento novo.
2. Repetição: nada repete antes de todos os elegíveis do mesmo formato terem aparecido. Aposta (crônica), tentação e disputa são únicas na carreira. Momentos de mandato e de partido têm intervalo mínimo de 6 turnos. A carta segura é a exceção: está em toda rotina. Sem elegível, o turno segue sem aquele momento.
3. Janela partidária na tela nova: a cada ciclo, em J1 do ano eleitoral, e depois do racha ("ir com o grupo novo"). No máximo 3 destinos, por afinidade com o alinhamento e pela força no município (votos para vereador em 2024). Custos antes da escolha; infidelidade só com mandato (regra de `Mudancas`).
4. Situação e oposição dos dados reais, como simplificação: o partido mais votado para o Executivo na última eleição (prefeito 2024 no município, governador 2022 na UF, presidente 2022 no primeiro turno) e os partidos da sua federação são situação; os demais, oposição. Coligações não estão no repositório. Sem dado, independente. Vale só na tela nova (`?novo=1`); o jogo antigo segue com `governos` vazio.
5. Convites além dos do motor dependem de Cacife (piso por degrau), esfera, alinhamento e partido. Com nomeação ativa, só convite de degrau acima (promoção). Executivo eleito ou em exercício não recebe convite.
6. Cacife: desincompatibilização passa a ser escolha do jogador, com o custo antes ("Disputar exige deixar o cargo de X: Cacife do cargo -N"). Derrota custa no máximo 3 pontos além do cargo perdido. Sem mandato, piso pela origem (10 a 16, calibrar). Linha do ano mostra o motivo quando o Cacife muda mais de 3 pontos.
7. Apoio de campanha (calibrar): em J4, o partido soma notoriedade e popularidade proporcionais ao Papel e ao Cacife acima de 24. Não altera fórmula de voto; muda os indicadores que o motor já usa. Calibrado em Passa e Fica (RN), vereador, 200 simulações por combinação (`tools/calibrar-vereador.js`). Protagonista sem cargo exige direção do partido forte.
8. Pesquisa de véspera: em eleição proporcional ou para candidato pequeno, erro relativo de 25%; abaixo de 0,5% a pesquisa não aparece.
9. Identidade na tela nova: só o ano de nascimento, padrão de 18 anos no início, mínimo de 16. Até os 18, a janela de candidaturas dá lugar a um momento com o aviso "Ainda sem idade para disputar." O último nome fica no navegador.

### D93, rodada 3 da Etapa A, 10/12/2026

1. Convites: nível 3 ou mais exige Cacife 40 e, sem mandato já exercido, Cacife 55; nunca mais de um nível acima do mais alto ocupado; o primeiro convite é de nível 1 (calibrar). Vale para os convites do motor, os extras e os momentos que nomeiam.
2. Troca de partido pelo botão "Mudar de partido" (cartão e Detalhes), habilitado só em J1 do ano eleitoral, com o motivo escrito fora do prazo. Partidos ordenados pela chance de se eleger no próximo cargo: 40 eleições do próprio motor com sementes fixas, em cache por município, ano, cargo, partido e Cacife, calculadas ao abrir para os 10 partidos mais fortes. A janela automática fica só para o racha.
3. Espectro em `data/catalogo/espectro.json`, simplificação revisável pelo autor. Distância 0 ou 1: custo normal; 2: credibilidade em dobro e Papel um degrau abaixo; 3 ou 4: triplo, rejeição maior e perda de influência do grupo, só para Cacife abaixo de 25 sem cargo nem mandato.
4. Apuração proporcional explicada em até 3 frases (posição entre os mais votados, fração do quociente eleitoral e vagas da lista, ou posição na lista do partido). O histórico da eleição guarda um resumo do quociente, só de leitura. Força do partido no município (eleição de vereador de 2024, quociente e sobras com 80% do QE) na criação, na candidatura e na troca.
5. Cabeçalho e linha do ano: mandato antes da nomeação. Cargo no partido acumula com o mandato sem licença; cargo no Executivo sem licença é encerrado na posse, com aviso.
6. Votos de deputado: no modelo, o eleitorado regional vinha zerado e a máquina da cidade natal valia para o estado inteiro. Na tela nova, a camada de turnos completa o eleitorado regional e escala a máquina sem base pelo Cacife (cheia com mandato de deputado ou acima). Fórmulas do motor intactas (calibrar).

## D94. Reforma da carreira, terceira rodada, 25/12/2026 (aprovada pelo autor)

1. A camada de jogo foi reescrita em `public/index.html`. A anterior foi preservada em `public/classico.html`, com seus testes e ferramentas apontando para ela.
2. Ciclo de dois anos, até três cartas por ciclo, três destinos por eleição. Substitui na tela nova a rotina anual, as abas e os bolsos separados da D93.
3. Toda carta declara os cargos em que existe. Fonte em `data/catalogo/carreira/`, compilada e conferida por `tools/carreira.js`.
4. A tela de partido não informa força. A aposta nas cartas e nas disputas mostra a chance real; os demais efeitos aparecem por ícone e seta, sem número.
5. Trajetórias reais calculadas do TSE (2004 a 2024) em `data/consolidado/trajetorias.json`; parâmetros do jogo são (calibrar).
6. Diagnóstico, retiradas e medições em `docs/REFORMA-CARREIRA-3.md`.
7. Jogo sem rostos: ícone do cargo e do papel no lugar de avatar.
8. Escada de cargos explícita, sem oferta de descida, e limite de dois mandatos seguidos no Executivo mesmo com renúncia.
9. Legado em cartão de imagem. Nome, origem e cidade ficam guardados no navegador entre carreiras.
10. Redação de cartas pode ser encomendada a outra ferramenta conforme `docs/BRIEFING-CARTAS.md`; motor, tela e testes não.
11. Profissão de origem pesa a carreira inteira (dom, voto, convites, jogadas e cartas próprias). Tela de sonho retirada.
12. Cartas raras podem se inspirar em fato real da política, sem nome de pessoa ou partido, com fonte em `docs/fontes-raras.md`. Complementa a D93.
13. Golpe de Estado é possível e quase sempre custa a carreira. Nunca rende legado positivo.
14. Debate na TV em três blocos antes das disputas para prefeito, senador, governador e presidente. Promessa de campanha com meta à vista, cobrada no fim do mandato ou na saída do cargo.
15. Fim por idade só sem mandato em curso, a partir dos 70. Saúde no limite abre a roleta, no lugar da morte seca.
16. Idade de entrada: 21, 33 ou 50 anos. Três velocidades: lenta, normal e expressa.
17. Quem perde a disputa pelo Executivo não é convidado pelo governo que o derrotou.
18. Campanha por fora existe só para quem já tem rastro, com risco à vista. Humor de submundo sem facção real.
19. Avaliação das ideias externas em `docs/AVALIACAO-IDEIAS.md`. Ramificações são encomendadas por `docs/BRIEFING-RAMIFICACOES.md`.
20. Quem ocupa secretaria, ministério ou estatal só decide assunto da própria pasta (`se=pasta:`). O compilador recusa carta de pasta sem essa condição.
21. Tratamento (ela ou ele) muda só o nome do cargo e fica em um botão pequeno ao lado do nome.
22. Profissão nova: Líder religioso, sem religião definida e sem piada com fé.
23. Velocidade se escolhe no cadastro e vale até o fim da carreira. O rodapé do jogo fica só com Redes e Partido.
24. Seis idades de entrada: 15 (Militante Jr.), 18, 24, 35, 50 e 65. Substitui 21, 33 e 50.
25. Antes dos 18 não há disputa, convite nem carta de adulto: contexto próprio `jov`. Vereador exige 18 anos no registro; os demais cargos, idade na posse.
26. Aos 65 só há Executivo ou vice, com cacife alto desde o início. É a última chance, com poucas eleições.
27. Cada profissão tem faixa de idade em `00-mundo.json` (último campo). Estudante até 35; aos 65, só profissões que pedem experiência.
28. Tratamento virou dois bonecos lado a lado (substitui o item 21). Profissão nova: Desempregado. São 18, em 6 linhas de 3.
29. Oposição tem duas frentes que se alternam na carreira: o plano do rival e o cabo de guerra no plenário. O duelo foi descartado.
30. Toda carreira tem um momento absurdo garantido, entre cinco, sem repetir o da carreira anterior.
31. Folclore eleitoral entra como carta rara, com fonte e sem nome de pessoa ou partido. Fato controverso é descrito como controverso.
32. O autor autorizou sátira de partido (revê a D93 nesse ponto). Fica em cartas `tipo=mil`, com `se=partido:`, sobre o comportamento da militância. Sem pessoa real, sem piada com fé, e fato só com fonte.
33. Prefeito no meio do mandato só renuncia para disputar governo ou Presidência. Revê a oferta de deputado estadual nesse caso; ela continua para quem já saiu da prefeitura.
34. Advogado pode chegar ao Supremo (sabatina, salto no tempo e volta à política) e, por concurso do MPF, à PGR. Ninguém vira PGR sem ser da carreira.
35. Descoberta de recurso natural é evento único por carreira, na Presidência ou em Minas e Energia. O fundo social, se der certo, abre a história do espaço e o legado "Cratera na Lua".
36. PCO e PSTU na Presidência abrem a assembleia do golpe. O jogador ainda pode recusar.
37. Administrador saiu do cadastro e deu lugar a Ex-atleta. O id antigo continua legível em `antigas`, para partidas salvas.
38. Negociação no plenário usa o que o cargo tem na mão: Legislativo cede relatoria e troca votos; Executivo reparte cargos e libera emendas.
39. Quem governou o Brasil leva a faixa presidencial no cartão final.
40. A descoberta de recurso natural não chega a governador. Continua rara, por decisão do autor.
41. Plano do rival: seis tipos, três cenas cada, com respostas próprias em cada cena. Nenhum tipo volta antes de os outros passarem.
42. Convite de partido: no máximo dois por carreira, com doze anos entre eles. A cláusula de barreira pergunta uma vez só.
43. A Defesa pode articular o Exército (marca `quartel`), e isso muda a minuta do golpe. O presidente escolhe o ministro.
44. A página avisa quando sai versão nova, comparando o próprio carimbo com `public/versao.txt`, no mesmo domínio. Nada é enviado.
45. Publicação só na Netlify. A ligação com a Cloudflare é desfeita pelo autor no painel. `wrangler.jsonc` continua no repositório, sem uso.
46. **Encenações (14º pedido, aprovado pelo autor):** debate com seis imprevistos (no máximo um por debate, em metade deles) e três jogos, uma vez cada por carreira: truco com o rival, quem vazou e os cinco indecisos. Uma encenação por ciclo, no lugar de cartas. A carta rara da cadeira saiu do sorteio e virou imprevisto do debate.
47. **Arquétipos:** quatro papéis (outsider, salvador da pátria, "fé, família e pátria" e vilão favorito), abertos por três respostas no mesmo tom nos doze primeiros anos de vida adulta. A chance soma profissão e partido (calibrar). O vilão é caminho de sucesso: rastro pesa menos e condenação não tira voto. Trair a torcida é estelionato eleitoral: perde o arquétipo e mais da metade dos seguidores.
48. **Caso Miragem:** banqueiro e banco fictícios. Convite, favor, quebra e roleta (cadeia, pizza ou Flórida) em 6 a 10 anos; para ministro do Supremo, a festa e o favor vêm antes da toga e a quebra, na volta.
49. **Coligação só em eleição majoritária** (EC 97/2017). A distância no espectro pesa pouco na prefeitura, mais no estado e muito no país (calibrar).
50. **Convites de partido:** legenda pequena recebe de dois a quatro na carreira; legenda grande, ao menos um. Substitui o teto de dois.
51. **A fita da inauguração** é só para prefeito, governador e presidente.
52. **Piadas por estado:** as 27 foram aprovadas pelo autor e aparecem uma vez por carreira, quando a pessoa assume o governo. A do Tocantins só vale para quem nasceu antes de 1988. Texto novo ou trocado precisa de nova aprovação.
53. **Operação às seis (aprovada pelo autor):** uma vez por carreira, só para quem tem rastro (`sujo`). Três decisões mexem em seis caixas de prova: até uma, a investigação cai; duas ou três, inquérito; quatro ou mais, processo (calibrar). Sem cronômetro, por acessibilidade.
54. **Duas pesquisas (aprovada pelo autor):** uma vez por carreira, em campanha majoritária. Só uma está certa; a de amostra melhor acerta 80% das vezes (calibrar). Pagar uma terceira revela a certa.
55. **Adversário nunca é da casa:** seu partido, a federação dele e a sua coligação (com as federações dela) não disputam contra você, nem no segundo turno (`familia`).
56. **Segundo turno em duas telas (pedido do autor):** a apuração para no primeiro turno, um derrotado pode ser procurado, com chance e preço à vista, e só então sai o resultado (calibrar). Vale para governador, presidente e prefeito de cidade com mais de 200 mil eleitores.
57. **Teleprompter e jingle só em campanha.**
58. **Papel por comportamento (aprovada pelo autor):** outsider, salvador, fé e pátria e vilão nascem das escolhas nas cartas comuns, sem pergunta, tom nem placar. A imprensa cola o apelido no máximo uma vez por carreira, com um sorteio único para continuar raro. Três saídas: abraçar, desmentir (pode falhar) ou ignorar.
59. **O papel se perde (aprovada pelo autor):** quatro escolhas contrárias (as coerentes descontam) ou, para o outsider, virar ministro. Substitui a trilha dos doze primeiros anos.
60. **Amigos do autor (pedido dele, exceção à regra de nomes fictícios):** onze nomes entram no sorteio de personagens com o mesmo peso dos demais, uma vez por carreira. Quem usa o mesmo primeiro nome não os encontra. O banqueiro do caso Miragem continua sempre inventado.
61. **Fuga depois da derrota (pedido do autor):** quem tem rastro e fica sem mandato pode tentar a Flórida (custa caixa, escapa mais) ou o Paraguai, na roleta, ou ficar e responder. Uma vez por carreira (calibrar).
62. **Roletas separadas:** a legenda mostra só as casas que existem naquela roleta. Saúde, Miragem e fuga não se misturam.
63. **Alianças pelo espectro (pedido do autor):** `podeAliar` vale para vice, coligação e governo após troca de partido. Na cidade, até três casas de distância; no estado e no país, até duas; PCB, PSTU e UP, só vizinho imediato. O PCO nunca se coliga: vai sozinho, sem apoio no segundo turno, e vice só em chapa do próprio partido.
64. **Cargo perdido fica na linha do tempo (pedido do autor):** a linha fecha no ano da queda, marcada "caiu", e abre outra. Vale também para vice que assume.
65. **Cassação mais rara (pedido do autor):** votação do mandato só com 1 de 10 no plenário, e chance maior de ficar (calibrar).
66. **Cabeçalho da carta:** a crise do momento só aparece em carta sobre ela. Nas demais, sai o lugar: na cidade, no estado, em Brasília.
67. **Pena e cargo (auditoria):** condenado ou preso fica dois ciclos sem nomeação nem posto de partido; Justiça, Segurança, Defesa e PGR, só com a pena vencida (calibrar). Prisão derruba também o mandato de quem estava licenciado.
68. **Posto de direção é do partido (auditoria):** quem troca de partido larga presidência, tesouraria, diretório, fundação ou secretaria-geral. No convite de partido, mantém posto equivalente (convite é sem perdas).
69. **Cartas sem data fixa (auditoria):** título e texto não citam ano; o ano real fica só na linha de fato. Condições novas: `npartido` e `inelegivel`.
70. **Publicação pela Cloudflare por enquanto (pedido do autor):** a Netlify pausou publicações por falta de créditos; o site de lá segue no ar em versão antiga. Substitui a decisão 45 até nova ordem. `wrangler.jsonc` não muda.
71. **Uma candidatura por partido (relato de jogador):** nas disputas majoritárias, partido e federação têm um candidato só. Na chapa de vice, vale o partido do titular; o rival muda de sigla se você entrar na dele; quem vence a chapa do vice fica com o governo.
72. **Convite de partido e mandato:** posto de partido ou gabinete só chega a quem está no fim do mandato, e nunca abaixo do cargo ocupado.
73. **Cassação ainda mais rara (pedido do autor):** a votação do mandato só acontece se o apoio no plenário zerar, com 55% a 94% de chance de ficar; a CPI derruba em 10% dos planos completos (calibrar). Substitui os números da decisão 65.
74. **Marechal Gabriel Higa (pedido do autor):** se chegar à Presidência, tem 1% de chance de dar golpe na posse, o que encerra a carreira. Nos outros 99%, sai só uma nota. Giovanni França entra na lista de amigos, agora com 12 nomes.
75. **Auditoria do Gemini (19 achados):** corrigidos G1 a G4, G6, G7, G10 a G14, G17, G18 e parte do G15 (cacife de chefe de gabinete). Descartados: G5 (o portão `cabe` já barra carta de estatal para a PGR), G8 (adversário já é filtrado antes da urna), G9 (a LC 64/1990, art. 1º, § 2º, deixa o vice disputar sem renunciar se não substituiu o titular nos seis meses anteriores), G16 (a posse vem depois dos 35) e G19 (sem efeito hoje). A PGR segue com cacife baixo porque só chega lá quem é da carreira.
76. **Um dia de trabalho (piada pedida pelo autor):** influencer do PL, Republicanos ou Novo grava um dia de trabalho e passa mal. Sorteio único por carreira, com 50% de chance. A graça é com o personagem, não com quem trabalha.
77. **Seguidores em escala real (pedido do autor):** o número passa a ser uma parte de quem conhece o personagem na maior praça dele, mais o que as redes renderam. Vereador fica nos milhares, governador e presidente nos milhões (calibrar).
78. **Quem vazou:** o jogo do vazamento existe em 25% das carreiras, sorteado uma vez (antes, 93%).
79. **Fuga e exílio (pedido do autor):** a fuga só aparece para quem tem rastro e perde a Presidência. Quem escapa não encerra mais: tem até duas rodadas de dois anos para inflar a base de longe (live ou ligação), o que aumenta as casas de anistia na roleta. Aliado na Presidência soma duas. Desfechos: anistia (volta elegível e sem processo), cadeia ou esquecido (fim).
80. **Marechal presidente em cerca de 3% das carreiras** (antes, 12%). A chance de golpe segue em 1% por posse.
81. **Lembranças do fim:** `data/catalogo/carreira/33-lembrancas.json` guarda variações por nível, com condição opcional. O nível antigo continua valendo na estante e na carta do antecessor.
82. **Diretas Já (pedido do autor, substitui o fim automático da 74):** o golpe do Marechal abre cinco atos (manifesto, passeata, narrativa, plenário e queda). A média dos quatro primeiros define a zona verde da queda, de 8% a 14% da barra, com 1% de folga de cada lado; três erros perdem. Vencer devolve as eleições e a carreira segue; perder encerra. "Pular o ato" resolve na sorte, para quem não pode jogar no tempo. O endereço com `#diretas` abre um ensaio que não grava nada.
83. **Jornais:** seis nomes com o mesmo peso, um por carreira. No Rio Grande do Sul, sempre O SemMinuto.
84. **Marechal, números do autor:** chega à Presidência em cerca de 2% das carreiras (média das idades iniciais; carreira longa vê mais posses) e dá o golpe em 50% das posses. As Diretas Já aparecem em cerca de 1% das carreiras. Substitui os números das decisões 74 e 80.
85. **Truco** em cerca de 40% das carreiras (antes, 97%), sorteado uma vez, como o vazamento.
86. **Caixa (queixa dos jogadores):** cargo público passa a render por ciclo (salário, e emendas no Legislativo) e o fundo eleitoral cobre de 40% a 75% da campanha, conforme a votação nacional do partido; abaixo da cláusula, 25%. Em troca, a campanha custa mais quanto maior o cargo e a praça. "Caixa" é a força financeira do personagem, não o dinheiro público em si. Todos os valores (calibrar). Antes, o caixa mediano ficava entre 7 e 20; agora, entre 23 e 41 ao acaso e entre 34 e 58 jogando com cuidado, com a mesma chance de chegar a cada cargo.
87. **Cabo de guerra mais raro (queixa do autor):** no máximo um por carreira e em cerca de 30% delas (antes, 66%, às vezes mais de um), com até três rodadas em vez de cinco.
88. **Lembranças do fim, lote 1:** 84 textos escritos no Gemini e revisados; cinco ajustados. São 98, 14 por nível.
89. Piadas dos amigos: só quando a pessoa é a adversária na urna, uma vez por carreira (`OVOS`). Yan, Larissa, Amoedinho e Stevens saem e dão lugar a outro nome; Neto revela que se chama outra coisa, com nome que não existe no resto do jogo (`CERTIDAO`), e segue na disputa pelo mesmo partido; Giovanni deixa o herdeiro. Os demais são só notícia. Yan vira papa se o jogador chegar à Presidência. Stevens, José e Giovanni pesam o triplo no sorteio; Daniel só existe em disputa ao Senado ou à Presidência, em cerca de 3% das carreiras.
90. Truco fora do sorteio: a regra muda de estado para estado. Entram o dado da sorte (2d6, bônus de -2 a 2, até três vezes por carreira) e o duelo de debate (2d6 de cada lado, com cacife dos dois), que se alterna com o debate antigo.
91. Oposição: plano no máximo uma vez, em cerca de 56% das carreiras; cabo de guerra em cerca de 15%; indecisos em cerca de 15%. Impeachment e Conselho de Ética um pouco mais fáceis de vencer. Quem tem honra positiva prova a inocência com mais facilidade e pode ter o inquérito arquivado.
92. Herdeiro, empresário e agricultor em cidade com menos de 146 mil eleitores (estimativa para 200 mil habitantes, calibrar): vereança certa e prefeitura com pelo menos 78%.
93. Depois de duas derrotas seguidas, cidades menores do mesmo estado convidam para a próxima eleição municipal.
94. Regime do Marechal dura vinte anos: dois decretos antes de cada ato das Diretas Já (`34-decretos.json`, 20 cartas). A adesão somada mexe na nota final. Quem vence pode seguir carreira até os 82 anos.
95. Presidente nacional do partido recebe propostas e faz convites de coligação, federação e fusão, com 2d6 contra um alvo que depende do tamanho e da distância no espectro. Na fusão, as duas siglas somem daquela partida e o jogador batiza a nova (`S.mapa` e `mundo()`; o conteúdo original nunca muda). No máximo duas fusões por carreira.
96. Auditoria 2 do Gemini (`AUDITORIA-GEMINI-2.md`): os 14 achados B1 a B14 foram conferidos no código e corrigidos.
97. Capa: o desenho ocupa só o espaço que os botões deixam (antes, altura fixa, e o título caía em cima das cartas). Entram a urna com a faixa presidencial no púlpito, o Congresso, a Catedral e o Alvorada.
98. Telas com dados dizem que a soma extra é bônus ("Bônus +2: 76%", "+2 de bônus").
99. Bloco MANDATO no motor, no máximo uma tela por ciclo (frequências medidas em simulação ao acaso, calibrar). Frente parlamentar ao entrar na Assembleia, Câmara ou Senado: voto na urna, +10 pontos nas apostas do tema e até três votações em que a frente briga com o partido; duas traições seguidas expulsam.
100. Noite do orçamento: deputado federal e senador escolhem o destino da emenda; o presidente escolhe quanto liberar. Reforma do secretariado ou ministério com oposição a partir de 36 e dois anos de cargo, três cadeiras, até duas vezes por carreira.
101. Presidente indica Banco Central, PGR ou Supremo entre três perfis; o Senado aprova ou rejeita, e o efeito dura dois ciclos. Senador vota uma sabatina.
102. Depois de 2030, partido abaixo da cláusula pode ser incorporado ou fundido (cerca de 5% das carreiras). O mandato fica, e o diretório passa a ter disputa interna. PCO, PCB, PSTU e UP ficam fora.
103. Paraquedista: com nome nacional a partir de 55 e mandato no fim, dois estados oferecem vaga ao Senado ou ao governo, com pelo menos 10% de chance. Uma mudança por carreira. A marca abre duas perguntas de debate e uma carta de imprensa. Os seis estados possíveis vêm dos dados do TSE, pela semente; sem eles, o convite não aparece.
104. Gato e rato: esquemas em `35-esquemas.json` (ampliável; todo campo é conferido por `tools/carreira.js`), motor na seção `/* == GATO E RATO == */`. A proposta sempre traz recusa e denúncia; duas recusas encerram as ofertas. Quem aceita ganha caixa por ciclo e passa a ser seguido. Quatro jogos em rodízio: dados, triturador, malas e esconderijo. Seis provas levam ao juiz; quatro ciclos parado prescreve. No máximo dois esquemas por carreira (tudo calibrar). Quem nunca para é preso pelo caçador em cerca de 20% das carreiras, por escolha do autor.
105. O caçador e o juiz são os amigos do autor que ainda não apareceram na carreira. Cada um tem uma mania sorteada, que mexe em um dos jogos. Eles nunca são os criminosos.
106. Dezesseis postos novos: Petrobras, ANP, Anatel, Aneel, Anvisa, ANS, ANTT, INSS, FNDE, Itaipu, Banco do Brasil, Banco do Nordeste, Embrapa, EBC, companhia estadual de água e Ceasa. Convite para estatal perdeu peso, para o jogo seguir eleitoral. ANP e Petrobras têm pastas separadas (`combustivel` e `petroleo`), porque uma fiscaliza e a outra vende.
107. `36-tentacoes.txt`: caixa dois, lobby, fora do cargo e escola. Marca `lobby-x` rende caixa por ciclo e volta como pergunta no debate. Toda carta tem saída limpa.
108. Ícone sem desenho virava estrela sem aviso: doze foram desenhados, e a ferramenta agora recusa ícone inexistente.
109. Gato e rato variado: quatro títulos com frase por número de provas (24 no total), sem repetir na carreira; manchetes de cada desfecho em rodízio; "Virar obra" uma vez por esquema; parte das rodadas vai direto à perseguição, nunca duas seguidas nem com quatro provas ou mais.
110. Auditoria 3 do Gemini: oito dos nove achados corrigidos (o da PGR valia só para os esquemas, as cartas já eram filtradas). Daniel Carvalho segue como caçador, porque o autor pediu todos os amigos.
111. Afilhado político: a manchete diz o lugar ("a Prefeitura de São Paulo"), usa a cidade ou o estado vizinho se a cadeira já tem dono, e ele só vence no ano da eleição do cargo.
112. Golpe do jogador: seis títulos para o regime (Ditador benevolente, Autocrata entreguista, Monarca absolutista, Grande profeta, Supremo líder, O Marechal). O título vira o nome do cargo, tem efeito por ciclo, muda a chance de prorrogar ou abrir e traz duas cartas próprias. O profeta prevê tempo e economia, sem tocar em fé.
113. O resultado dos dados fica 2 s na tela (antes 0,85 a 1 s); tocar adianta.

114. Uma polícia só: a Operação às seis virou a véspera do cerco no Gato e Rato, uma vez por carreira. Até uma caixa apreendida, o caso esfria; com mais, vai ao juiz e as caixas pesam na chance. O caso do banco e o esquema não correm juntos. Os esquemas seguem todos.
115. Dado da sorte: no máximo um, em cerca de um terço das carreiras. Os momentos absurdos ficam.
116. Arquétipo (LIM_PAPEL menor, sorteio de 75%) e cláusula de desempenho (60% para partido abaixo do piso) ficaram mais frequentes. Fuga, exílio e toga seguem raros. (calibrar)
117. Teto de três cenas por campanha: uma negociação, uma disputa pública e, no segundo turno, a conversa com os derrotados. O debate conta como uma cena de três blocos. Coligação tem no máximo duas tentativas.
118. Redes sociais entram na partida, depois da notícia, em uma tela com desenho de celular. O botão do rodapé só mostra seguidores e postagens antigas.
119. Vídeo antigo: até três opiniões gravadas no começo, entre cinco temas; doze anos depois, em outro cargo, o tema volta. Mudar de lado abre a cobrança e vira pergunta de debate se der errado.
120. Projeto do mandato (prefeito, governador, presidente): escolha, dinheiro e reta final. Pronto vale voto e legado; parado vira apelido.
121. Gente da sua geração: colega, quem perdeu para você e jornalista sobem junto e voltam no máximo quatro vezes por carreira.
122. CPI em três rodadas, uma por carreira, como relator ou convocado.
123. Lua de mel (primeiro ciclo do primeiro mandato no Executivo): perda de povo e base pela metade e 8 pontos a mais nas apostas. Fadiga (do terceiro mandato seguido do partido em diante): perda em dobro e desconto na urna. (calibrar)
124. Exigência de voto subiu um pouco para senador, governador e presidente, para compensar os bônus novos. (calibrar)
125. Cartas de derrota só saem no ciclo seguinte a uma derrota (condição `perdeu`). Quem só terminou o mandato recebe outra versão da ligação do afilhado.
126. O rival tem mandato com prazo: quem venceu ocupa o cargo até o fim, tenta ficar uma vez e só depois mira outro. Enquanto ocupa, não some nem troca de alvo.
127. Auditoria 4 do Gemini conferida. Aceitos onze dos doze achados do motor. O H9 virou texto: a busca segue uma vez por carreira (decisão 114), e no segundo caso o investigador explica por que a dispensou.
128. CPI só convoca quem fez algo: precisa de uma escolha anterior que aumentou o rastro, e a primeira tela diz o ano e a escolha. Fora do Legislativo, exige também cacife 40. (calibrar)
129. O caderno da rifa só volta a partir dos 35 anos, como o autor havia pedido.
130. Uma cadeira, uma pessoa: quem assume o Executivo tira o rival do cargo. No Distrito Federal o rival disputa só cargo estadual, e nenhum rival tem terceiro mandato seguido.
131. Projeto do segundo mandato seguido ajuda o sucessor indicado (8 pontos), e não a própria urna. (calibrar)
132. Auditoria de design 1: corrigidos os defeitos sem mudar o visual. A troca de identidade (jornal, repartição ou urna) espera a escolha do autor.
133. Visual "Jornal" é opcional, em Opções, guardado no aparelho. O padrão continua o Clássico. Só muda cor, letra, borda e fundo, sob a classe `impresso`: nada muda de lugar. Tela nova precisa ser conferida nos dois (`VISUAL=jornal node --test tests/carreira/tela.test.js`).
134. Criação de carreira tem voltar em todos os passos, mantendo o que já foi escolhido. A partida anterior só é substituída quando o partido é confirmado.
135. Sorteio de profissão (só as permitidas para a idade) na criação e de partido na urna. O sorteio só seleciona; o jogador confirma.
136. Piadas dos amigos têm variantes de mesmo peso; a chance por pessoa não muda. Stevens José tem duas que dependem da urna: perde e funda o "Camarote da República" (vira o jornal da carreira, menos no RS) ou vence um cargo executivo e nomeia quatro primeiros-damos. Pensão atrasada é de bicho de estimação e o desvio é para salvar time, com exagero claro, porque são nomes de pessoas reais.
137. Família: ninguém é citado antes de ser apresentado. Quem começa com 35 anos ou mais já tem filho; os outros decidem na conversa da cozinha e podem não ter. A relação mexe na saúde e, com filho adulto, no voto. Mandato desgasta a relação. Carta com {filho} exige se=filho>N, e tools/carreira.js acusa quando falta. (calibrar)
138. Idade mínima por nível do posto, em IDP e IDPX: regra de jogo, não de lei. Oito postos novos de partido, com peso maior nos convites até os 30 anos. (calibrar)
139. ONU: convite que encerra a carreira, só para quem sai da Presidência com povo 65 ou mais, rastro abaixo de 25, honra e obra, sem pena nem golpe. O órgão depende da origem. (calibrar)
140. Antes dos 18, são 18 caminhos entre um ciclo e outro, sem repetir na mesma carreira e com peso menor para os que saíram nas últimas.
141. Discurso para o mercado: só para Presidência, vice, ministro (menos AGU e secretário-executivo), presidente de banco público e candidato a presidente ou a vice. Na campanha ao Planalto, conta como uma das três cenas e mexe na urna. (calibrar)
142. Cartão de compartilhar mostra partidos e cidades com o ano da mudança, só quando houve troca. Partida antiga recupera o que der pela linha do tempo.
143. Manchete precisa fazer sentido fora da carta, porque reaparece no celular. No celular ela tem até três linhas, sem corte. O número onze, usado em excesso, foi variado.
144. Lote 9 (`38-inicio.txt`): 90 cartas de início de carreira, 40 de 15 a 17 anos, 25 de ajudante de partido e 25 sem cargo. Antes dos 18, trabalho só como aprendiz. Cartas de faculdade só até os 23 anos. Segundo capítulo sai dois anos depois, então não diz "uma semana depois".
145. Filho é raro (muda a 137): 5% de quem começa com 35 anos ou mais. Quem começa jovem recebe a conversa da cozinha em 40% dos casos e decide. Quem entra em esquema ou perde a honra (-3 ou menos) chega a 50% a partir dos 36 anos, e em 80% dessas famílias o filho dá dor de cabeça (`fam-p-*`, oito cartas, até três por carreira). (calibrar)
146. Opinião gravada segue o espectro: em venda de estatal, pedágio e imposto, a base de esquerda e a de direita aplaudem lados opostos; no centro, a base fica com o "a favor". Quando o vídeo volta, manter a palavra agrada à base que já pensava assim. A venda da companhia de água segue a mesma regra. (calibrar)
147. Sem avanço automático: a notícia espera o toque, em todas as velocidades, e o resultado dos dados também. A resposta de cada bloco do debate continua passando sozinha. O botão de avanço saiu de Opções.
148. Virada (pacote "volta por cima", inspirado em trajetórias possíveis, sem pessoa real): condenado há pelo menos dois anos pode pedir anulação, até duas vezes, menos quem tentou golpe. Anulada, a inelegibilidade zera e a prisão fica na história. O limite para disputar sobe de 70 para 80 anos (70 para quem entra aos 65), com desconto na urna depois dos 70. (calibrar)
149. Vice: deputado pode disputar a vice-prefeitura, o titular sai no meio do mandato em parte das vezes e o vice pode acumular uma pasta, que rende feitos e nome e cansa. (calibrar)
150. Partido novo: quem tem cacife 45 ou mais pode colher assinaturas (Lei 9.096/1995, art. 7º), escolher quem vem junto e batizar a sigla. Entra no mapa da carreira como a fusão, começa pequeno e sofre a cláusula. Sem perda de mandato: regra de jogo. (calibrar)
151. Descer para voltar: ex-governador sem cadeira disputa a prefeitura, com desconto na urna, ou vira secretário de estado.
152. Clã político: herdeiro escolhe o tamanho do sobrenome (voto e base contra oposição), e o passado da família volta uma vez. Quem está inelegível e sem cadeira no Executivo pode lançar um parente (Constituição, art. 14, § 7º), até três vezes. O resultado sai no ano da eleição. (calibrar)
153. Dono do partido: quem tem mandato, menos vice e presidente da República, pode comandar a sigla sem deixar o cargo. Fundador com mandato já começa no comando. Rende a mesa do partido e a tela em que governo e oposição disputam a bancada. (calibrar)
154. Candidatura de protesto: em eleição geral, quem não tem degrau para governo ou Presidência pode disputar mesmo assim, com chance de 2% a 12%. A derrota dá nome, base e partido. (calibrar)
155. Quem perdeu uma disputa maior pode pedir a cadeira antiga de volta. Antes, essa opção quase nunca aparecia. (calibrar)
156. Prévias: quem não é dono do partido pode ter de disputar a vaga ao governo ou à Presidência, no máximo uma vez a cada quatro ciclos. Dá para ir ao voto, fechar com os diretórios ou desistir e negociar. Quem perde ou desiste escolhe outro caminho no mesmo ano. (calibrar)
157. Plano B: o tribunal barra o candidato do partido e você pode entrar no lugar, uma vez por carreira. Só para quem não ocupa Executivo, ministério ou secretaria (Lei 9.504/1997, art. 13, § 3º). Parte do voto é herdada. (calibrar)
158. Suplente de senador: vaga na chapa em eleição geral, até duas vezes. Se o titular sair, você assume até o fim do mandato dele. (calibrar)
159. Cargos novos: Banco Central, Ministério dos Transportes e Ministério da Ciência e Tecnologia, com cartas próprias em `39-cargos-novos.txt`. Origens novas: ex-militar e engenheiro. São 20 profissões, em cinco linhas de quatro.
160. Volta de veterano: a partir dos 48 anos, quem já teve cadeira grande e está sem mandato aceita secretaria ou estatal menor. Ex-senador pode ser candidato a vice-prefeito. (calibrar)
161. Convite final aceito (ONU, embaixada ou tribunal) aparece no cartão de compartilhar como última linha da carreira, em destaque, e também na estante.
162. Plano econômico: quem está na Fazenda, no Banco Central ou na Presidência escolhe entre trocar a moeda, congelar preços ou cortar gastos, uma vez por carreira. O resultado sai no ciclo seguinte, mesmo que a pessoa já tenha deixado o cargo. Se vingar, abre a disputa à Presidência por até dois ciclos e ajuda na urna. Se falhar, vem recessão e pesa na próxima eleição. O convite para a Fazenda ficou mais frequente. (calibrar)
163. Racha: depois de dois anos no comando do partido, um aliado pode convocar convenção para tomar a cadeira, até duas vezes por carreira. Quem perde mantém o mandato e escolhe entre trocar de sigla, fundar outra ou tentar retomar. A saída sem perda de mandato segue a justa causa por grave discriminação política pessoal (Lei 9.096/1995, art. 22-A, parágrafo único, II). (calibrar)
164. Coligação com peso (`telaColig`, `forcaCol`, `pesoCol`, `precoCol`): o convite traz um partido grande e um menor. O bônus na urna cresce com os votos do partido e da federação inteira; o grande topa menos e custa caixa. Quem fala pela federação é o maior partido dela. O resultado da segunda conversa aparece, com o total ganho. PCB, PSTU e UP só se aliam entre si, inclusive na cidade, e não entram no apoio do segundo turno; o PCO continua sem aliados. Valores (calibrar).
165. Cláusula com prioridade (`clausulaPede`): depois de 2030, a fusão de quem está abaixo do piso passa na frente das outras cenas do ciclo, até duas por carreira.
166. Dança das siglas (`telaDanca`, `juntarOutros`): depois de eleição geral, a partir de 2030, partidos pequenos que não são o do jogador também se fundem, até três vezes por carreira. A sigla antiga some de rivais, governos e titulares. O adversário inusitado só usa sigla que ainda existe.
167. Pós-cargo (`40-pos-cargo.txt`, condição `auge`): quem já foi prefeito ou mais não recebe mais cartas de iniciante, e o baralho próprio de quem ocupou cadeira grande sai com prioridade. Há cartas para ex-presidente, ex-governador, ex-senador e ex-prefeito, para qualquer cadeira grande e para quem volta em cargo menor. O patamar é o maior posto da carreira (`S.max`). (calibrar)
168. Hierarquia na fusão (`pesaNoPartido`): só decide sobre fusão quem dirige o partido em nível estadual ou nacional, tem mandato de prefeito ou deputado para cima, é ministro ou já teve cadeira grande. Os demais recebem a notícia da fusão alheia e, na do próprio partido, reagem como filiados.
169. Fusão em números (`filTab`, `contaFus`, `somaFus`, `fechaFus`): o partido novo soma os filiados dos dois, menos os dissidentes. Base oficial: TSE, perfil de filiação partidária, 11/2026, 16.095.341 filiações, em `data/consolidado/filiados.json` (PMB aparece no arquivo como DEMOCRATA). O percentual de saída é estimativa do jogo (calibrar): cresce com a distância no espectro, com a sigla que some e com a briga pelo comando. Metade de quem sai fica sem partido e a outra metade vai para siglas vizinhas, levando votos na mesma proporção. Na fusão do próprio partido, o saldo mexe na base e na próxima urna. O tamanho da militância dá um bônus pequeno na urna em qualquer eleição.
170. Esplanada: no começo do mandato, o presidente escolhe entre 15, 23, 31 ou 39 ministérios (opções de jogo, não números oficiais). Governo grande rende base e gasta caixa todo ciclo; o enxuto faz o contrário. Até 23, uma pasta fecha e não convida ninguém até o fim do mandato; a partir de 31, uma pasta inventada é criada. (calibrar)
171. Entraram 11 ministérios, 4 secretarias estaduais, subprefeito e secretário de Governo, com cartas próprias em `42-esplanada.txt`. Ministério e secretaria podem chamar de novo a mesma pessoa oito anos depois; estatal continua uma vez só. (calibrar)
172. Comando da Casa: quem preside câmara municipal, Assembleia, Câmara ou Senado decide a pauta e os pedidos de afastamento e, fora do Senado, governa por alguns dias no lugar do chefe. A eleição da mesa chega com mais frequência a quem tem base. (calibrar)
173. Impeachment em etapas para prefeito, governador e presidente: abertura, julgamento e pena, com placar de votos e o terço que barra o processo. Presidente: 342 de 513 e 54 de 81 (Constituição, arts. 52 e 86). Governador: dois terços da Assembleia e tribunal misto (Lei 1.079/1950, art. 78). Prefeito: dois terços da câmara (DL 201/1967). Condenação ou renúncia com pedido aberto custa oito anos de urna (LC 64/1990). A carta antiga `o-impeachment` só existe para partida salva nela. (calibrar)
174. Toga: advogado, estudante e policial podem passar em concurso para juiz federal ou procurador. Na ativa ninguém disputa eleição. Largar a carreira ajuda na urna; sair com processo disciplinar aberto pode derrubar o registro depois da posse (LC 64/1990, art. 1º, I, q). (calibrar)
175. Descartados pelo autor: voltar a vereador, renúncia antes da cassação como mecânica, cônjuge com carreira própria e mandato coletivo.
176. Prefeito de várias cidades: depois de dois mandatos e um período fora, uma cidade maior do mesmo estado pode chamar, até duas vezes por carreira. O terceiro mandato seguido é vedado também em outro município (STF, RE 637.485). A conta de desgaste recomeça na cidade nova. (calibrar)
177. Ex-governador pode voltar como deputado federal e puxar votos para a chapa. Exceção à regra de não descer de cargo, aprovada pelo autor.
178. Suplente de deputado: quem perde por pouco para deputado estadual ou federal pode ficar na fila e assumir quando o titular vira secretário. Trocar de partido perde o lugar. (calibrar)
179. Conselho de ética: com pouca força no partido, a sigla pode tentar expulsar. O expulso escolhe outro partido ou funda um, e mantém o mandato (a confirmar na jurisprudência do TSE).
180. Banco Mundial: convite final para quem acertou o plano econômico ou passou pela Fazenda ou pelo Banco Central, com ficha limpa. (calibrar)
181. Lote 10 (`41-pos-cargo-2.txt`): 84 cartas de pós-cargo. Carta que cita {uf} ou {cidade} do mandato antigo não sai para quem trocou de estado ou de cidade.
182. Auditoria de cargo: condição nova `nuf:DF` tira do Distrito Federal as cartas de prefeito e interior. Segundo capítulo que exigia caneta ganhou texto que serve a quem já saiu, porque restringir o cargo apagaria a consequência.
183. Troca de partido: vale em toda tela que não depende da sigla. Quando não vale, o botão diz o motivo em vez de abrir a lista.
184. Redes sociais: no máximo quatro telas por carreira, com três ciclos de intervalo, três saídas por vez e dez situações próprias que não se repetem na carreira.
185. Cena combina com o cargo: nomeado só opina no microfone sobre a própria pasta; exoneração diz qual cargo acabou; Banco Central e agências não caem no primeiro ciclo de governo novo; bico de começo de carreira não é oferecido a quem já foi grande.
186. José Augusto não aparece para quem tem José, Zé ou Augusto em qualquer parte do nome (pedido do autor). Os outros amigos seguem a regra do primeiro nome.
187. Tela de votação (queixa do autor): antes abria em toda aposta ligada à base, com 75 bolinhas para qualquer casa. Agora só em carta marcada com `voto=regra:opções`, no projeto próprio de quem preside a Casa e na votação do mandato. O desenho tem uma bolinha por cadeira: Câmara 513, Senado 81, Assembleia pela regra da Constituição, art. 27, e câmara municipal pelo teto do art. 29, IV, com população estimada pelo eleitorado. Regras: `sim` maioria dos presentes, `q35` três quintos, `cai` dois terços a favor, `fica` votos para barrar a cassação. O placar segue a margem da manchete e aparece no resultado. O cabo de guerra passou de "6 de 10" para percentual.
188. Depois da fuga (queixa do autor), a tela de recomeço conta como ela acabou: deportado, processo prescrito, preso, ficou, anistia ou regime derrubado. Só a anistia e a queda do regime trazem convite de governo. Ex-presidente recebe convite só para cargo federal.
189. Piadas dos amigos (queixa do autor): só saíam com a pessoa como adversária na urna, em 27% das carreiras. Agora também saem como notícia, até duas por carreira, com peso menor para quem apareceu nas últimas partidas. Na urna, a chance subiu de 50% para 80%. Xará do jogador continua de fora. (calibrar)
190. Herança maldita vale só no primeiro mandato e nunca quando o governo anterior era do próprio jogador (`temHeranca`).
191. Descoberta de recurso natural vira jogo de sorte (pedido do autor): sócio, até quatro furos em nove pontos com vazamento que perde tudo, e destino do dinheiro. O fundo sempre agrada ao povo. Substitui as cinco saídas com percentual. (calibrar)
192. Cargo com mandato fixo (Banco Central e agências) oferece seguir no posto mesmo com governo novo. Quando o tempo acaba, a tela diz o motivo.
193. Filho mais raro (muda a 145): conversa da cozinha em 15% dos casos e corrupto em 20%, antes 40% e 50%. O filho leva o sobrenome do jogador na primeira menção de cada texto. (calibrar)
194. Tela "Próximo passo": o texto segue os cartões. Eleição, clima e rival só aparecem quando há disputa entre as opções; o rival, só quando mira a mesma cadeira. Sem disputa, o texto fala do mandato ou do tempo fora.
195. Piadas dos estados: SP, PR, SC, RS, RJ, MG, ES, PE, PB, RN, GO, TO e BA ganham mais quatro cada, com rodízio entre partidas. As 27 da decisão 52 continuam. As 52 novas foram aprovadas pelo autor.
196. Travas soltas depois da auditoria de trajetórias: ex-juiz ou ex-procurador pode chegar a ministro da Justiça; ex-prefeito que foi ministro (auge 6) e quem ocupou pasta de auge 7 sem mandato podem disputar a Presidência; volta de veterano a partir dos 38 anos, antes 48. Na carta do ovo, acertar passou a render mais que errar. (calibrar)
197. PMB vira Democrata na tela (TSE, dezembro de 2025, número 35). O id interno continua `PMB`, e nenhuma partida salva muda.
198. Começar sem partido: marcador próprio `SEM`, fora de `C.partidos`, com força zero. `S.partido` vazio continua querendo dizer "carreira não começou". Sem partido não há disputa (Constituição, art. 14, § 3º, V), vice, suplência nem cargo de partido; nomeações dispensam governo aliado. `cabe()` tira as cartas que falam de partido e `proxima()` pula as cenas do motor que falam dele. A filiação vem por convite, pela opção "Assinar uma ficha" ou pelo botão Partido, sem castigo de troca. Quem está na toga não se filia. Movimento pode fundar partido com cacife 32. (calibrar)
199. Dezoito cartas servem a mais cargos, com o texto ajustado onde citava um cargo só.
200. Carreira jurídica estadual: `promotor` (concurso `x-promotor`) e `desembargador`. A vaga no tribunal sai pelo quinto constitucional (Constituição, art. 94) para promotor ou procurador com dez anos de cargo e para advogado experiente, ou por promoção para juiz com oito anos (regra de jogo). Cada carreira vê no máximo duas vagas. O desembargador pode ser indicado ao Supremo. Chances (calibrar).
201. Banco dos BRICS (`ndb`, fim `brics`): convite final a partir de 2030, para ex-presidente e quem comandou Fazenda, Relações Exteriores, Planejamento, Banco Central ou BNDES, sem processo. O mandato atual vai até julho de 2030.
202. `43-blocos.txt`: cartas do Mercosul, do acordo com a União Europeia, dos BRICS, da ALADI e da CPLP, cada uma no cargo que decide ou participa. O acordo com a União Europeia é tratado como em vigor (aplicação provisória desde maio de 2026). A ratificação definitiva não é citada.
203. O presidente tem vaga própria para política externa: as cenas de governo ocupavam o ciclo inteiro, e nenhuma carta externa saía (0 em 69 presidentes simulados; depois, 52).
204. Toga na ativa tem ciclo próprio (auditoria 5, J1 a J3): baralho `44-toga.txt` (24 cartas, condições `se=toga` e `se=cargo:a,b`), poucas cartas gerais (`VIDA_TOGA`) e próximo passo com focos da carreira (`FOCOT`) ou saída. Sem convite, protesto ou carta de quem está sem cargo. Aposentadoria compulsória aos 75 anos (Constituição, art. 40, § 1º, II; LC 152/2015).
205. Vaga no tribunal não sai para quem tem processo na Corregedoria. Pedir mandados é do Ministério Público, liberar é do juiz. Desembargador recebe as cenas próprias mesmo depois de esgotar as da carreira anterior.
206. ONU, Banco Mundial e Banco dos BRICS se revezam na prioridade do convite final; o dos BRICS também vale na saída da Presidência.
207. A carta externa do presidente troca de lugar com uma carta comum quando o ciclo está cheio. Herança municipal ganha duas versões e rodízio entre partidas.
208. Auditoria 5, J8 descartado: a toga já recebe o salário todo ciclo pelos efeitos do posto.
209. `45-penduricalhos.txt`: aumento do próprio salário e penduricalhos por cargo, em tom sarcástico (pedido do autor). Salário de prefeito e governador é lei do Legislativo local, que o chefe sanciona ou veta; o do Congresso e o do presidente são decididos pelo Congresso (Constituição, arts. 27, 28, 29 e 49).
210. Auxílio inventado (`AUX`, cenas `aux1` a `aux3`): três opções por cargo e, para vereador e prefeito, por tamanho da cidade: até 30 mil eleitores, até 200 mil e acima. Quem consegue recebe caixa por ciclo enquanto ficar no cargo, até o jornal descobrir. No máximo duas vezes por carreira. Valores (calibrar).
211. Supremo jogável (`S.stf`, `46-supremo.txt`): depois da sabatina, quatro avisos do roteirista. Quem pula segue no salto de anos que já existia; quem insiste joga cada ciclo, com fase da casa, julgamento e cartas próprias. Pedido do autor.
212. Fases por ordem de chegada: gabinete, substituto, titular e presidente do TSE (Constituição, art. 119: ministros do Supremo compõem o TSE), relatoria, vice-presidência, presidência do Supremo com o CNJ (art. 103-B, § 1º), volta à bancada e decano. A ordem e os prazos são regra de jogo.
213. Julgamentos (`JUL`): 21 casos fictícios, um por competência do art. 102, com placar de 11 no plenário, 5 na turma e 8 votos para súmula vinculante (art. 103-A). A chance soma colegas, técnica e tese. Vista volta em dois anos.
214. Impeachment de ministro no Senado, com 54 de 81 votos e oito anos de inelegibilidade (art. 52, II e parágrafo único). Só com oposição ou rastro altos, uma vez por passagem.
215. Quem está no Supremo não troca de partido nem decide fusão. Saída por renúncia, aposentadoria voluntária ou aos 75. A indicação de advogado e desembargador ficou mais frequente. Valores (calibrar).
216. Lote 11 (`47-supremo-2.txt`): 36 cartas do Supremo e 8 segundos capítulos, inspirados em episódios públicos de ministros, sem nome nem detalhe que identifique alguém. Segundo capítulo do Supremo some da fila quando o jogador deixa a toga.
217. Perfil do ministro (`PF`, `PERF`, `S.stf.pf`): cada decisão pesa 1 ou 2 em um de seis jeitos de julgar, sem aviso na tela. Com 6 pontos e 2 de vantagem, a imprensa dá o apelido; muda até duas vezes, com 11 e 16 pontos. O perfil soma 8 pontos de chance nos votos do mesmo jeito, mexe na simpatia dos colegas e muda o limite de oposição e as defesas no impeachment. Valores (calibrar).
218. Revisão do Gemini em `docs/PERFIL-STF.md`, parte d: aplicados os achados 4, 5, 7, 9, 10, 11, 12 e, no 1, a menção ao prazo de 90 dias. Descartados: 2 (a tela comporta três opções), 3 (a pausa em `ORDEM` é proposital e todo ciclo do jogo tem eleição), 6 (a frase não diz que a súmula passou) e 8 (o jogo não acompanha o governo federal enquanto o jogador está na toga).
219. Quem já viu os avisos do roteirista em carreira recente pode vestir a toga no primeiro. A tabela de perfis que vale é `PF`; cinco opções diferem do documento do Gemini.
220. Caso Miragem dentro do Supremo (`S.stf.mi`, `telaMi`, `jogarMi`), pedido do autor: sorteio da relatoria, celular do banqueiro, ligação achada por um repórter e delação, em cerca de quatro anos. Quem foi à festa ou a recusou antes da toga sempre recebe o caso a partir do segundo ciclo; quem não conhecia o banqueiro, 30% por ciclo. Banqueiro, banco e ministros fictícios, sem alusão a pessoa real. Valores (calibrar).
221. Ligação do repórter: festa, carona no jatinho (`sp-jatinho`) ou contrato da prima. Se vaza, o impeachment abre com menos oposição ou rastro e fica mais difícil de vencer. Largar a relatoria encerra o caso.
222. O caso encerrado na toga não volta depois. Quem foi à festa e deixa o Supremo no meio ainda recebe a Operação Tridente.
223. Inventar auxílio deixou de ser obrigatório: a tela ganhou "Não criar nenhum", sugestão de um jogador trazida pelo autor. Povo e honra sobem, base cai, e a proposta não volta na carreira. Conquista "Paletó próprio". Valores (calibrar).
224. Caravana (ideia vista em outro jogo político, só o conceito: regras e textos próprios). Entra na vaga da negociação, dentro do teto de três cenas. Presidência: cinco regiões, três paradas. Governo: capital, cidades com 50 mil eleitores ou mais e interior, duas paradas; fora em DF e RR. Fatias calculadas de `public/data/municipios.json`. A cada campanha sorteiam-se um reduto do adversário e uma praça aberta. Se houver debate, o segundo bloco cobra uma área que ficou de fora. Valores (calibrar).
225. Crise em turnos: o golpe do dia é avisado, e há quatro defesas (atacar, explicar, tangente, demitir o assessor uma vez). Até quatro dias, no máximo duas por carreira, com quatro ciclos entre elas. Toma o lugar de uma cena da oposição ou da Justiça no ciclo. Não aparece com o gato e rato ligado. Valores (calibrar).
226. Gaveta de trunfos descartada pelo autor, pelo risco de quebrar o equilíbrio do jogo.
227. Correção antiga: quem aceitava a vaga do Plano B e era preso ou ficava inelegível no mesmo ciclo ainda ia à urna. Agora a campanha marcada confere a inelegibilidade e volta ao próximo passo.
228. Calibragem geral (pedido do autor, 8 pontos), sem tela nem mecânica nova. Medida com `chance` e jogadores simulados honesto, corrupto e ao acaso, cerca de 2.600 carreiras antes e 4.400 depois. Valores (calibrar):
    - Impeachment: com rastro abaixo de 15 e honra de 2 ou mais, só abre com povo abaixo de 28 e com um terço da chance. Honesto: de 8% para 1%.
    - Caixa e base viram escudo (`blinda`) no julgamento, na pena, na CPI como convocado e, pela metade, no cerco do gato e rato, que é onde o corrupto de fato caía. A Banca de ouro vai de 56% a 80%, conforme o caixa. Prisão do corrupto: de 28% para 23%.
    - Distrito Federal: 60% da fama local vale na disputa distrital (antes, 100%), e a exigência subiu. Senado: de 54% para 43%.
    - Porte do partido: sem TV custa 7 pontos na majoritária (antes, 3), e a força do partido pesa mais na disputa do Executivo.
    - Prefeitura: a exigência sobe mais rápido acima de cerca de 80 mil eleitores. Cidade de 9 milhões: de 86% para 67% das carreiras. Quem começa aos 65 sente menos.
    - Motoboy troca a perda de saúde por povo. Influencer ganha 2 de nome por ciclo (antes, 3).
    - Quem começa aos 50 ou aos 65 tem mais nome estadual e nacional. Aos 65 o Senado segue fechado, pela regra de ir direto ao Executivo.
    - `LIM_PAPEL` caiu cerca de 20%. Acima de 85, a base cresce 60% mais devagar.
229. Crises em dois atos (`48-crises-dois-atos.txt`): apagão, greve, saúde e obra, no Executivo. Cada uma das três saídas planta um segundo ato próprio, no ciclo seguinte, com 85% de chance, que cita o que você fez.
230. A caravana da decisão 224 mudou a pedido do autor: só na disputa presidencial, três regiões sorteadas e uma parada. A chance do encontro soma a casa do jogador, o tamanho do partido e o assunto do país. A apuração presidencial termina com uma linha do mapa por região, e a média das regiões fecha com o resultado. A versão do governo saiu. Valores (calibrar).
231. Imprensa como escudo ou lupa: em carta de imprensa, de Justiça e de crise, relação de 3 ou mais pode cortar a perda de povo pela metade ("Jornal segurou a capa"), e de -3 ou menos pode aumentar em 40% ("Manchete de capa dura"). Valores (calibrar).
232. Estilo de carreira no cartão final, na linha de "A carreira": seis rótulos tirados dos eixos, medidores e marcas. Não muda o jogo.
233. Rodada de interface (pedido do autor), sem regra nova no motor: três textos curtos para caber a 360x640; "ré na Justiça" conforme o gênero; atalho "Ficha" no rodapé, com o toque no cargo ainda valendo; aviso "rastro alto" a partir de 45, quando não há processo nem investigação, no lugar de "lua de mel" ou "fadiga"; linha do tempo sem a coluna de feitos, que seguem na Ficha e no cartão final; toque nos cinco medidores mostra valor e efeito em uma linha; letras menores subiram; "Toque para seguir" virou botão; cartas de imprensa e de política externa têm cor própria nos dois visuais.
234. Vice: "A cadeira ao lado" (titular renuncia para disputar outro cargo) só aparece para vice-prefeito e vice-governador, antes de eleição geral. Vice-presidente tem carta própria, "O titular quer sair".
235. Ficar no partido tem dez manchetes, e guardar a ficha sem assinar tem quatro. Nenhuma se repete na carreira antes de a lista acabar.
236. Partido Missão (TSE, registro de 04/11/2025, número 14) entra no jogo: são 30 partidos. Ficou de fora porque a base vinha da votação de 2024. Dados em `data/consolidado/partidos-novos.json`: força pela votação de deputado federal de 2026, no país e por estado; filiados do TSE de 11/2026. Posição no espectro simplificada, como as demais (calibrar). Na força municipal vale a do estado, porque ainda não houve eleição municipal com ele. Três cartas de militância próprias. Os demais partidos seguem com a base de 2022 e 2024. Cor do Avante escurecida: o número branco tinha contraste abaixo de 3:1 no convite de partido.
237. Urna de partidos em grade de cinco colunas por seis linhas, para os 30 caberem sem rolar. Republicanos, Solidariedade e Democrata aparecem abreviados só na grade.
238. Base de votos de 2026 (TSE, deputado federal, `public/data/votos-2026.json`) para a força nacional e estadual; a municipal segue com vereador de 2024, a eleição municipal mais recente. Entram as federações PP com União Brasil e PRD com Solidariedade. O jogo já começava em 2027. A versão clássica continua com a base antiga.
239. Noite da derrota: o presidente que perde a reeleição, ou cujo indicado perde, decide entre passar a faixa, sumir na posse e ligar para o quartel. Uma vez por carreira, entre a apuração e a virada; o ciclo seguinte abre com uma carta a menos. Passar a faixa soma 4 pontos nas disputas de estado e país. Sumir vira a lembrança final e piada na imprensa. O quartel usa a base, a marca `quartel` (quem comanda a Defesa) e o risco: dá regime, ou processo com inelegibilidade e a tela de fuga, ou cadeia para quem já gastou a fuga. Quem já tentou golpe só pede recontagem. Valores (calibrar).
240. Lei que volta: uma lei do Legislativo (ou um decreto, para quem quase não passou por ele) fica em `S.lei` e volta uma vez, de 2 a 5 ciclos depois, sempre na vaga de uma carta comum. Conta: aprovou e agora paga no Executivo do mesmo lugar (lei federal vale em qualquer Executivo). Acerto: só lei que custou povo ou base. Bumerangue: pesa mais com oposição ou rastro altos. Catálogo aberto em `49-leis.txt` (`tipo=lei` e `tipo=retorno`), com as regras conferidas por `tools/carreira.js`. `S.lei` guarda lugar, ano e dor da época, para o Pacote 2 (veto e Supremo) reaproveitar.
241. Carimbo da apuração sobe para a linha de cima e não encosta mais no título. Conquistas do cartão final seguem o gênero de quem jogou.
242. Número do partido no convite: a cor da sigla escurece 24% atrás do número branco, para passar de 4,5:1 em qualquer partido. Sete siglas ficavam abaixo.
243. Lote 12 (`50-leis-2.txt`): 24 leis e decretos, 55 retornos e 10 cartas da noite da derrota. Ajustes na revisão: conta de ligação muda, mala grátis e meia-entrada só para o presidente (prefeito não manda em agência nem em passagem); terreno baldio recebe multa, porque imposto não sobe por decreto (Constituição, art. 150, I); posse sem data fixa, já que mudou para 5 de janeiro em 2027 (Emenda 111/2021); fuso sem citar região.
244. Auditoria 6: dos 18 achados, 17 tratados e 1 já resolvido antes (textos cortados). Queda no Supremo fecha ONU, Banco Mundial e Banco dos BRICS. Renúncia com o impeachment na rua não dá inelegibilidade, porque no jogo o processo ainda não foi aberto pelo Senado (a confirmar para quem renuncia depois da abertura, MS 21.689), mas perde a saída honrosa: sem piso de povo e base, com menos honra. Auxílio rebatizado alterna verba e gratificação. Primeiro apelido de ministro com 5 pontos; a troca pede 11 e vantagem de 3, com manchete própria. Cinco entradas de perfil corrigidas. Impeachment espera o ciclo seguinte quando o Miragem tem dois capítulos. Segunda cena para o afilhado desleal e manchetes alternadas no projeto do mandato. Mantidos: lagosta na câmara pequena, com número que serve a qualquer câmara.
