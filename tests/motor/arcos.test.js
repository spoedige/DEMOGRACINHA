"use strict";
// Personagens recorrentes, relações internas e arcos narrativos (D91, etapa 2).
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { carregarMotor } = require("./carregar");

const { Carreira, Eventos, Save } = carregarMotor().Motor;
const RAIZ = path.join(__dirname, "..", "..");
const J = (f) => JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8"));
const CAT = J("data/catalogo/catalogo-jogo.json"), CEN = J("tools/cenarios/carreira.json");
const clone = (x) => JSON.parse(JSON.stringify(x));
const dados = () => ({ eventos: clone(CAT.eventos), cartas: clone(CAT.cartas), personagens: CAT.personagens, parametrosDegrau: CAT.parametrosDegrau, posicoes: CAT.posicoes });
const novo = () => { const c = clone(CEN); delete c.eleicoes; return Carreira.criar({}, c, null).resultado; };
const agendar = (e, eventoId) => e.filaEventos.push({ id: "T:" + eventoId, janelaAlvo: clone(e.tempo), dados: { eventoId, prob: 1, condicao: null } });
const resolver = (e, escolhas) => Eventos.resolverJanela(e, dados(), { manual: true, decisoes: { eventos: escolhas || {} } });

test("cinco personagens fictícios e seis arcos com começo alcançável e sem travessão", () => {
  assert.deepEqual(CAT.personagens.map((p) => p.id).sort(), ["articulador", "jornalista", "lideranca", "padrinho", "rival"]);
  const arcos = new Map();
  CAT.eventos.filter((e) => e.arco).forEach((e) => { if (!arcos.has(e.arco.id)) arcos.set(e.arco.id, []); arcos.get(e.arco.id).push(e); });
  assert.equal(arcos.size, 6);
  const alvos = new Set(CAT.cartas.map((c) => c.atraso && c.atraso.eventoId));
  CAT.eventos.forEach((e) => e.opcoes.forEach((o) => [].concat(o.agendar || []).forEach((a) => alvos.add(a.eventoId))));
  for (const [id, evs] of arcos) {
    const ini = evs.filter((e) => e.arco.passo === 1);
    assert.ok(ini.length >= 1, id + ": passo 1");
    ini.forEach((e) => assert.ok(e.tipo === "gatilho" || alvos.has(e.id), id + ": começo sem entrada " + e.id));
    evs.filter((e) => e.arco.passo > 1).forEach((e) => assert.ok(alvos.has(e.id), id + ": passo sem continuidade " + e.id));
    const passos = new Set(evs.map((e) => e.arco.passo));
    assert.ok(passos.size >= 2 && passos.size <= 4, id + ": de 2 a 4 acontecimentos");
  }
  assert.ok(!/[–—]/.test(JSON.stringify(CAT.personagens) + JSON.stringify([...arcos.values()])));
  assert.ok(!CAT.eventos.some((e) => e.opcoes.length === 1 && /^Registrar/.test(e.opcoes[0].texto)), "nenhum evento só com Registrar");
});

test("save 7: relações começam neutras, migração 6 para 7 e validação do limite", () => {
  const e = novo();
  assert.equal(e.saveVersion, 7); assert.equal(JSON.stringify(e.relacoesPessoais), "{}");
  const v6 = clone(e); v6.saveVersion = 6; delete v6.relacoesPessoais;
  const m = Save.ler(JSON.stringify(v6));
  assert.equal(m.saveVersion, 7); assert.equal(JSON.stringify(m.relacoesPessoais), "{}");
  const ruim = clone(e); ruim.relacoesPessoais = { lideranca: { confianca: 3 } };
  assert.throws(() => Save.ler(JSON.stringify(ruim)));
});

test("promessa no bairro: a escolha muda a relação, marca a promessa e agenda a cobrança; o personagem lembra", () => {
  let e = novo(); agendar(e, "cobranca-associacao");
  const r = resolver(e, { "T:cobranca-associacao": "prometer-prazo" });
  e = r.estado;
  assert.equal(e.relacoesPessoais.lideranca.confianca, 1);
  assert.ok(e.personagem.tags.includes("arco:promessa"));
  assert.ok(e.filaEventos.some((x) => x.dados.eventoId === "promessa-cobrada"));
  // cobrança e desfecho: com confiança 2 a liderança reconhece; o rompimento fica bloqueado pela condição
  e.filaEventos = []; agendar(e, "promessa-cobrada");
  e = resolver(e, { "T:promessa-cobrada": "prestar-contas" }).estado;
  assert.equal(e.relacoesPessoais.lideranca.confianca, 2);
  e.filaEventos = []; agendar(e, "lideranca-reconhece"); agendar(e, "lideranca-rompe");
  const fim = resolver(e, {});
  assert.equal(fim.ocorrencias.filter((o) => o.tipo === "evento").map((o) => o.eventoId).join(), "lideranca-reconhece");
});

test("relação limitada a -2..2 e condição de pessoa: o padrinho só vira adversário depois de romper", () => {
  let e = novo(); e.personagem.tags.push("arco:afilhado");
  agendar(e, "padrinho-vira-adversario");
  assert.equal(resolver(e, {}).ocorrencias.filter((o) => o.tipo === "evento").length, 0);   // confiança neutra
  e.filaEventos = [];
  e.relacoesPessoais.padrinho = { confianca: -1 };
  agendar(e, "padrinho-cobra");
  e = resolver(e, { "T:padrinho-cobra": "recusar-a-troca" }).estado;
  assert.equal(e.relacoesPessoais.padrinho.confianca, -2);                                  // -1 - 2, limitado
  assert.ok(e.filaEventos.some((x) => x.dados.eventoId === "padrinho-vira-adversario"));
});

test("primeira derrota: dispara depois de eleição perdida, uma vez só; peso do mandato com cargo eletivo", () => {
  let e = novo();
  const lista = (r) => r.ocorrencias.filter((o) => o.tipo === "evento").map((o) => o.eventoId);
  assert.ok(!lista(resolver(e)).includes("primeira-derrota"));
  e.historico.push({ ano: 2026, janela: "J5", tipo: "eleicao", disputaId: "D", cargo: "DEPUTADO_ESTADUAL", eleitos: [], personagemEleito: false, votos: 900 });
  const r = resolver(e, { ["primeira-derrota:" + e.tempo.ano + e.tempo.janela]: "avaliar-erros" });
  assert.ok(lista(r).includes("primeira-derrota"));
  e = r.estado; e.tempo = Carreira.deslocar(e.tempo, 1);
  assert.ok(!lista(resolver(e)).includes("primeira-derrota"));
  const v = novo(); v.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio", papel: "titular" }];
  assert.ok(lista(resolver(v, { ["peso-do-mandato:" + v.tempo.ano + v.tempo.janela]: "explicar-limites" })).includes("peso-do-mandato"));
});

test("evento com personagem desconhecido ou delta de relação fora do limite é recusado", () => {
  const d = dados(); d.eventos.find((x) => x.id === "rival-questiona").pessoa = "fulano";
  assert.throws(() => Eventos.validarCatalogo(d));
  const d2 = dados(); d2.eventos.find((x) => x.id === "rival-questiona").opcoes[1].relacoes = [{ pessoa: "rival", delta: 3 }];
  assert.throws(() => Eventos.validarCatalogo(d2));
});

// Lote 1: cobrança de gestão só com mandato ou nomeação ativa; cobrança de promessa só pela promessa
test("imprensa: sem cargo e sem promessa não há cobrança de gestão; promessa pertinente cobra; mandato ou nomeação cobram", () => {
  const ev = (r) => r.ocorrencias.filter((o) => o.tipo === "evento").map((o) => o.eventoId);
  const esc = (id, e) => ({ ["T:" + id]: CAT.eventos.find((x) => x.id === id).opcoes[0].id });
  let e = novo(); agendar(e, "cobranca-da-base");
  assert.equal(ev(resolver(e)).join(), "");                                                   // sem cargo, sem promessa
  e = novo(); agendar(e, "cobranca-da-base"); agendar(e, "promessa-repercute"); e.personagem.tags.push("arco:promessa");
  assert.equal(ev(resolver(e, esc("promessa-repercute"))).join(), "promessa-repercute");     // sem cargo, promessa pertinente
  e = novo(); e.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio", papel: "titular" }];
  e.eventosRecentes["peso-do-mandato"] = { ano: 2026, janela: "J1" }; agendar(e, "cobranca-da-base");
  assert.ok(ev(resolver(e, esc("cobranca-da-base"))).includes("cobranca-da-base"));          // com mandato
  e = novo(); e.cargos.nomeacoes = [{ posicaoId: "secretario-municipal-assistencia", tipo: "governamental", escopo: "municipal", inicio: { ano: 2026, janela: "J1" }, fim: null, situacao: "exercicio" }];
  agendar(e, "cobranca-da-base");
  assert.ok(ev(resolver(e, esc("cobranca-da-base"))).includes("cobranca-da-base"));          // com nomeação
});

test("domicílio: destino real 2409100 aceito; ID de sete dígitos fora do catálogo recusado", () => {
  const { Mudancas } = carregarMotor().Motor;
  const d = Object.assign(dados(), { trocaPartido: Object.assign({}, J("tools/cenarios/troca-exemplo.json").trocaPartido,
    { municipios: [{ id: "2408102", uf: "RN" }, { id: "2409100", uf: "RN" }] }) });
  const base = () => { const e = novo(); e.tempo = { ano: 2026, janela: "J1" }; e.personagem.municipioLocal = "2408102"; e.personagem.ufAtual = "RN"; return e; };
  assert.ok(Mudancas.opcoes(base(), d).municipios.some((x) => x.id === "2409100"));
  assert.ok(!Mudancas.opcoes(base(), d).municipios.some((x) => x.id === "2408102"));        // o atual não é destino
  const e = base(); Mudancas.aplicar(e, d, true, { domicilio: "2409100" }, []);
  assert.equal(e.personagem.municipioLocal, "2409100");
  assert.throws(() => Mudancas.aplicar(base(), d, true, { domicilio: "2499999" }, []), /município de destino inválido/);
});

test("imprensa: cobrança enfileirada durante o mandato não aparece se o mandato terminou antes do vencimento (Lote 1)", () => {
  const e = novo();
  e.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", inicio: "2021-01-01", fim: "2024-12-31", situacao: "encerrado", papel: "titular" }];
  agendar(e, "cobranca-da-base");                                                            // item criado no mandato, vence depois
  assert.equal(resolver(e).ocorrencias.filter((o) => o.tipo === "evento").length, 0);
});

// Lote 2: mão de três no degrau 1 (segura + duas do pool); demais degraus inalterados
test("mão: degrau 1 com três ações (sem repetir a anterior); degrau 2 com quatro; falta de cartas como antes", () => {
  const { Cartas, RNG, Degraus } = carregarMotor().Motor;
  const dm = () => Object.assign(dados(), { ambicoes: CAT.ambicoes, parametrosCartas: CAT.parametrosCartas });
  const rng = RNG.criar("v1-LOTE2", "cartas"), d = dm();
  const e1 = novo(); assert.equal(Degraus.atual(e1, d), 1);
  const m1 = Cartas.montarMao(e1, d, rng).resultado;
  assert.equal(m1.ids.length, 3); assert.equal(m1.acoes.length, 2); assert.equal(m1.ids[0], m1.segura);
  assert.equal(JSON.stringify(Cartas.montarMao(e1, d, rng).resultado), JSON.stringify(m1));          // determinístico
  const ult = clone(e1); ult.historico.push({ ano: 2025, janela: "C4", tipo: "carta", cartaId: m1.acoes[0] });
  assert.ok(!Cartas.montarMao(ult, d, rng).resultado.acoes.includes(m1.acoes[0]));                   // não repete a anterior
  const e2 = novo(); e2.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio", papel: "titular" }];
  assert.equal(Degraus.atual(e2, d), 2);
  assert.equal(Cartas.montarMao(e2, d, rng).resultado.ids.length, 4);
  const pouco = dm(); const um = pouco.cartas.find((c) => !c.segura && Cartas.montarMao(e1, d, rng).resultado.acoes.includes(c.id));
  pouco.cartas = pouco.cartas.filter((c) => c.segura || c.id === um.id);
  assert.equal(Cartas.montarMao(e1, pouco, rng).resultado.ids.length, 2);                            // só a segura e a única elegível
});

// Lote 2, piloto de consequência: entrar na chapa de Osvaldo abre, depois da derrota, a volta a ele
test("piloto A/B: a escolha no convite de Osvaldo muda as opções de Recomeçar a base", () => {
  const caminho = (opcao) => {
    let e = novo(); agendar(e, "convite-do-padrinho");
    e = resolver(e, { "T:convite-do-padrinho": opcao }).estado; e.filaEventos = [];
    agendar(e, "reconstrucao");
    const p = Eventos.resolverJanela(e, dados(), { manual: true, previa: true, decisoes: { eventos: {} } });
    return (p.resultado || p).pendentes.find((x) => x.eventoId === "reconstrucao" || /reconstrucao/.test(x.id)).opcoes.map((o) => o.id + ":" + o.texto);
  };
  const a = caminho("entrar-na-chapa"), b = caminho("seguir-sozinho");
  assert.ok(a.some((x) => /^procurar-osvaldo:Voltar a Osvaldo Teixeira, que já levou você na chapa dele/.test(x)));
  assert.ok(!b.some((x) => /^procurar-osvaldo/.test(x)));
  assert.equal(a.length, 3); assert.equal(b.length, 2);
  assert.ok(b.some((x) => /^voltar-ao-bairro/.test(x)));                                             // a contenção continua
});
