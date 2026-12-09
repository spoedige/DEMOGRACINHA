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

## Pendências e riscos

- Espectro partidário: aguarda tabela aprovada.
- Smoke test publicado depende do deploy da Cloudflare a partir da `main`.
