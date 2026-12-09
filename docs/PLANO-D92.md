# PLANO D92: reequilíbrio da jornada, mundo vivo e progressão

Documento de trabalho do D92. Registra diagnóstico, decisões e pendências por etapa. Valores de balanceamento são (calibrar); fatos não verificados em fonte oficial são (a confirmar).

## D92-A: auditoria

### Estado do repositório

- Base: `origin/main` em f8be09a (merge dos Lotes 1 e 2). `implementacao-motor` sem commits fora da `main`.
- Branch de trabalho: `ccr-9495da84-msxv1z`, criada a partir de `origin/main`.
- Save versão 7. Catálogo externo (`data/catalogo/`) igual ao JSON embutido em `public/index.html`.
- Deploy: Cloudflare Workers Builds a partir da `main` (check "Workers Builds: demogracinha" no commit). Sem workflow próprio no repositório.

### Bug "oferta de nomeação inexistente: conselheiro-saude-municipal"

Reproduzido no motor com o catálogo do jogo (teste `tests/motor/nomeacao-desatualizada.test.js`).

Causa: em C1 do ano calmo a mesma janela oferece nomeação e permite troca de partido e de estilo. A interface montava a prévia sem a troca marcada (ela ficava só em `app.troca` e entrava na decisão final). O jogador escolhia o convite na fase de nomeações; depois marcava a troca na Carreira. Na confirmação, o motor aplica a troca antes de recalcular as ofertas: a troca de partido fora da janela tira 6 pontos de credibilidade (a de estilo também tira), e `conselheiro-saude-municipal` exige credibilidade 0,40. Com 0,42 na abertura, a oferta sumia e a validação lançava erro fatal. A troca de partido também muda a posição do novo partido no governo, o que derruba convites que exigem governo aliado.

Correção:

1. A prévia passa a receber a troca marcada. Lista exibida e lista validada saem do mesmo estado lógico.
2. Se a escolha de nomeação deixou de valer, a prévia devolve a lista nova com `desatualizada.nomeacao`. A interface limpa a escolha e explica o motivo. O motor continua recusando nomeação inválida na confirmação, agora com o erro de domínio "decisão desatualizada", que a interface trata sem texto interno.
3. Troca marcada que o motor recusa (destino fora do catálogo) é desfeita na prévia, com aviso.

Testes de regressão: oferta válida aceita; troca de partido, troca de estilo e governo que deixa de ser aliado invalidam a escolha; recusa; nomeação ativa; decisão velha em janela sem oferta; save relido com a mesma lista e o mesmo resultado; fluxo completo na interface.

### Troca de partido

Antes: painel recolhido na aba Carreira, escolha aplicada sem confirmação explícita, perdida ao fechar o jogo.

Semântica escolhida: B, confirmação acoplada. A arquitetura D83 aplica a troca no passo 3b' do avanço, antes de cargos e candidatura, e a data da filiação é a do início da janela. Aplicar a troca fora do avanço exigiria um segundo ponto de mutação do estado, com efeito sobre a ordem do motor. Por isso:

- A Jornada mostra "Janela partidária aberta" (ou o aviso de custo maior fora dela) e o painel "Avaliar mudança de partido".
- O painel lista partido atual e destinos em ordem, consequências em linguagem natural (credibilidade, direção do partido, bancada, infidelidade com mandato, o que se mantém) e bloqueios com motivo.
- Escolher no seletor não marca nada. "Confirmar mudança junto com a ação do período" marca; "Cancelar" volta ao que estava marcado; "Manter partido atual" limpa.
- Escolhas não confirmadas da janela (decisões e troca marcada) ficam num rascunho local (`demogracinha.rascunho`), fora do save, e voltam ao reabrir a mesma janela.

Pendência: espectro ideológico e distância entre legendas. Não há tabela de espectro aprovada no repositório (o PLANO-REDESIGN-NARRATIVO registra "Partidos (29): sem campo de espectro", para aprovação). Classificar partidos reais por ideologia é decisão de produto; não foi inventada. A interface mostra o espectro quando o campo existir.

### Eventos

O catálogo tem eventos atrasados (agendados por cartas e por outros eventos) e gatilhos por limiar. Nenhum acontece sem relação com uma variável do personagem ou com uma ação anterior. Daí a sensação de mundo parado.

### Progressão

- Experiência só crescia com nomeação (`experienciaPorJanela`). Mandato, campanha e ações não ensinavam nada.
- Capacidade efetiva nunca crescia: as aptidões eram teto sem caminho até ele.
- Potencial existia (0 a 100) sem efeito.
- Mão de cartas dependia só do degrau (cargo ou notoriedade).

## D92-C: acontecimentos autônomos

- 26 eventos fictícios em `data/catalogo/eventos-autonomos.json`, nas famílias imprensa, partido, território, relações, conjuntura, oportunidade, vida pública e eleitoral. Raridade comum, rara ou crise; peso; condições por cargo, fase, ano eleitoral, janela, relação com personagem recorrente e notoriedade; variantes de texto por cargo.
- Sorteio em fluxo derivado próprio por janela: um sorteio de raridade (com bônus pequeno por exposição) e uma escolha ponderada entre os elegíveis. Não consome `rng.eventos`: cadeias, gatilhos e sementes antigas seguem iguais.
- Anti-repetição: limite de acontecimentos por janela (contando cadeias e gatilhos), bloqueio por família (3 janelas) e por evento (14 janelas), em `eventosRecentes`. Janelas sem acontecimento continuam a maioria.
- Parâmetros (calibrar): comum 0,15; raro 0,05; crise 0,02 por janela; bônus de exposição 0,10; limite 2.
- Medido (120 carreiras, 12 anos): 0,23 acontecimento autônomo por janela; repetição máxima de um mesmo evento numa carreira, 4; nenhuma família passa de 40%.

## D92-D: progressão

| Dimensão | Onde está | Como cresce |
|---|---|---|
| Potencial | `personagem.potencial` (0 a 100), por semente: limitado 15%, comum 62%, alto 18%, excepcional 5% (calibrar) | Fixo. Acelera o aprendizado e ajusta o teto de duas aptidões |
| Experiência | `personagem.experiencia` | Ação (0,08), segura (0,03), campanha disputada (0,25), janela com mandato (0,06), nomeação (catálogo). Derrota também ensina |
| Aptidões | `aptidoes` (teto) e `capacidade` (efetiva) | Capacidade se aproxima do teto com a prática da aptidão da carta; mais devagar quando a ação falha |
| Rede | Derivada: personagens recorrentes com confiança 1 ou mais, relações e influência do grupo | Só por relações e decisões; não cresce com a idade |
| Poder institucional | Derivado dos cargos em exercício e do papel no grupo | Vem da posição, não da fama |

Fase da carreira (1 a 5): entrada na vida pública, construção de influência, entrada institucional, liderança e articulação, liderança de grande escala. Lida do histórico (cargos, nomeações, candidatura, experiência, rede e influência), sem campo novo no save. Quem não tem mandato chega à fase 4 por experiência e rede.

Ações de bastidor (`data/catalogo/bastidores.json`, 17 cartas): conversa reservada com dirigente e campanha de aliado (fase 1); chapa do diretório, apoio cruzado, presença em outro bairro, operador político e reorganização após derrota (fase 2); frente parlamentar, comissão, equipe técnica e prefeitos (fase 3); coalizão, campanha estadual, sucessor e liderança de bancada (fase 4); composição de governo e estratégia de sucessão (fase 5). Cada uma tem custo, risco e consequência agendada com personagem ou instituição. Peso no sorteio 0,6 (calibrar).

Save: continua na versão 7. Potencial já existia; experiência e capacidade já eram campos; fase, rede e poder são derivados. Não houve migração.

## D92-E: trajetórias

Ver `docs/pesquisa-trajetorias-politicas.md`. As fontes oficiais não carregaram neste ambiente (rede); os fatos por pessoa ficam (a confirmar). Doze arquétipos fictícios como tendências.

## D92-F: calibragem eleitoral

Lotes com `node tools/sim.js --lote --n 120 --anos 12 --semente-base v1-D92 [--politica escada]`. "Antes" é o código da `main` em f8be09a; "depois" é esta branch. Fórmulas eleitorais não mudaram.

| Medida | Antes (padrão) | Depois (padrão) | Depois (escada) |
|---|---|---|---|
| Eleito ao menos uma vez em 12 anos | 69,2% | 55,8% | 66,7% |
| Deputado ou senador | 12,5% | 12,5% | 5,8% |
| Vitória na primeira disputa | 5,8% | 5,0% | 18,5% |
| Vitória até a segunda disputa | 23,3% | 20,0% | 47,9% |
| Três derrotas seguidas | 67,5% | 75,0% | 34,2% |

Política padrão: o jogador automático disputa o cargo mais alto oferecido já em 2026 e escolhe a carta de maior soma de efeitos. Com as ações de bastidor na mão, ele passa a preferi-las (somam mais influência e experiência), e a taxa de eleitos cai. É escolha, não bloqueio: a política escada, que disputa cargo municipal até a primeira vitória e prioriza ações de voto, volta a 66,7%.

Escada por grupo (eleito ao menos uma vez / primeira disputa): cidade pequena 80% / 35%, média 65% / 15%, grande 55% / 5%. Potencial alto 69,7% / 27,3%, comum 65,2% / 15,4%, limitado 64,7% / 11,8%. Liderança comunitária 81%, empresário 85,7%, assessor 44,4%, família política 55,6%. Nenhum grupo tem vitória garantida; potencial muda a velocidade, não o resultado.

Em 20 anos (60 carreiras, escada, antes da redução de peso do bastidor): 88,3% eleitos ao menos uma vez e fase média 4,2.

Leitura: a primeira eleição é alcançável com construção consistente (quase metade vence até a segunda tentativa), difícil em cidade grande e sem garantia por origem ou talento. Nenhum bônus eleitoral foi acrescentado.

## D92-G: interface

- Jornada: aviso de janela partidária, painel "Avaliar mudança de partido" com consequências e três botões; aviso quando uma escolha deixa de valer; marca "aconteceu sem depender de você" nos acontecimentos do mundo; cartas de bastidor com "Liberada pela sua trajetória"; boletim com "Nova fase da carreira".
- Carreira: identidade da carreira (frases só quando o histórico sustenta: derrotas e reconstrução, herança, base comunitária ou sindical, bastidor, articulação sem mandato, gestão, atuação técnica) e quadro de desenvolvimento (fase, faixa de potencial, aptidões mais fortes, rede e poder em palavras, sem números).
- Mensagens internas do motor não aparecem mais ao jogador no erro de confirmação.

## Pendências e riscos

- Espectro partidário: aguarda tabela aprovada.
- Pesquisa de trajetórias: liberar `www.gov.br` e `www.camara.leg.br` para ler as fontes oficiais.
- Jogador automático do lote é simples; a calibragem fina das ações de bastidor pede teste com jogadores.
- Smoke test publicado depende do deploy da Cloudflare a partir da `main`.
