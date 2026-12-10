"use strict";
// D93: turnos da tela nova. Determinismo nos três ritmos, número de turnos, cooldown, dedupe de agendamento,
// hierarquia de candidaturas e alinhamento nos convites.
const test = require("node:test");
const assert = require("node:assert/strict");
const { carregarMotor, plano } = require("./carregar");
const { contexto } = require("../../tools/lote.js");
const { carreiraTurnos, iniciar } = require("../../tools/turnos.js");

const { Motor: M } = carregarMotor();
const ctx = contexto(M);
ctx.dados.momentos = ctx.cat.momentos;

test("mesma semente e mesmas escolhas, mesma trajetória, nos três ritmos", () => {
  for (const r of ["intenso", "normal", "express"]) {
    const a = carreiraTurnos(ctx, "v1-DET-1", r, 10), b = carreiraTurnos(ctx, "v1-DET-1", r, 10);
    assert.equal(M.Save.serializar(a.estado), M.Save.serializar(b.estado), r);
    assert.deepEqual(plano(a.pausas), plano(b.pausas), r);
  }
});

test("turnos por carreira batem com o ritmo e nenhum turno fica sem decisão", () => {
  const esperado = { intenso: 12, normal: 6, express: 3 };
  for (const r of Object.keys(esperado)) {
    const c = carreiraTurnos(ctx, "v1-CONTA-2", r, 12);
    assert.equal(c.turnos.length, esperado[r], r);
    assert.ok(c.turnos.every((n) => n >= 1), r + ": " + c.turnos);
    assert.equal(c.estado.historico.filter((h) => h.tipo === "turno").length, esperado[r]);
  }
});

test("catálogo de momentos: 12 momentos, 8 formatos, opções curtas, chance numérica só em aposta e tentação", () => {
  const ms = M.Turno.validarCatalogo(ctx.dados);
  assert.equal(ms.length, 12);
  assert.deepEqual([...new Set(ms.map((m) => m.formato))].sort(), [...M.Turno.FORMATOS].sort());
  assert.ok(ms.filter((m) => m.formato === "aposta").length >= 2 && ms.filter((m) => m.formato === "oferta").length >= 2);
  assert.ok(ms.filter((m) => !m.gerado).every((m) => m.opcoes.some((o) => o.segura) || m.formato === "prioridade"));
  ms.forEach((m) => assert.ok(m.texto.split(/[.!?](\s|$)/).filter((x) => x && x.trim()).length <= 3, m.id + ": mais de 3 frases"));
  const ruim = JSON.parse(JSON.stringify(ctx.dados)); ruim.momentos[1].opcoes[0].texto = "uma duas três quatro cinco seis sete oito nove dez onze doze treze";
  assert.throws(() => M.Turno.validarCatalogo(ruim), /12 palavras/);
});

test("momento único não volta; momento de partido tem intervalo de 6 turnos; dedupe de agendamento", () => {
  let e = iniciar(ctx, "v1-COOL-3", "normal");
  e.tempo = { ano: 2027, janela: "C1" };
  const m = ctx.dados.momentos.find((x) => x.id === "grafica-sem-nota");
  assert.equal(m.unico, true);
  assert.ok(M.Turno.elegiveis(e, ctx.dados, "turno").some((x) => x.id === m.id));
  e = M.Turno.resolver(e, ctx.dados, m.id, "pagar-preco-cheio").estado;
  const longe = JSON.parse(JSON.stringify(e)); longe.tempo = { ano: 2051, janela: "C1" };
  assert.ok(!M.Turno.elegiveis(longe, ctx.dados, "turno").some((x) => x.id === m.id), "tentação: uma vez por carreira");
  const r = ctx.dados.momentos.find((x) => x.id === "racha-no-diretorio-municipal");
  assert.equal(r.cooldownTurnos, 6);
  const c = JSON.parse(JSON.stringify(e)); c.eventosRecentes["m-" + r.id] = { ano: 2027, janela: "C1" };
  c.tempo = { ano: 2037, janela: "C1" };
  assert.ok(!M.Turno.elegiveis(c, ctx.dados, "turno").some((x) => x.id === r.id), "dentro de 6 turnos");
  c.tempo = { ano: 2039, janela: "C1" };
  assert.ok(M.Turno.elegiveis(c, ctx.dados, "turno").some((x) => x.id === r.id), "volta depois de 6 turnos");
  ctx.dados.momentos.filter((x) => ["aposta", "tentacao", "disputa"].includes(x.formato)).forEach((x) => assert.equal(x.unico, true, x.id));
  const x = JSON.parse(JSON.stringify(e)); x.filaEventos = [];
  assert.equal(M.Turno.agendar(x, "a", { eventoId: "cobranca-por-autonomia", emJanelas: 2, prob: 1 }), true);
  assert.equal(M.Turno.agendar(x, "b", { eventoId: "cobranca-por-autonomia", emJanelas: 3, prob: 1 }), false);
  assert.equal(x.filaEventos.filter((f) => f.dados.eventoId === "cobranca-por-autonomia").length, 1);
});

test("risco do momento: sorteio em fluxo derivado, sem tocar nos fluxos do estado", () => {
  const e = iniciar(ctx, "v1-RISCO-4", "normal");
  const r1 = M.Turno.resolver(e, ctx.dados, "live-microfone-aberto", "foi-editado"), r2 = M.Turno.resolver(e, ctx.dados, "live-microfone-aberto", "foi-editado");
  assert.equal(r1.bom, r2.bom);
  assert.deepEqual(plano(r1.estado.rng), plano(e.rng));
});

test("hierarquia: com mandato, nenhuma candidatura abaixo do cargo atual; oposição não recebe secretaria", () => {
  const e = iniciar(ctx, "v1-HIER-5", "normal");
  e.cargos.mandatos.push({ disputaId: "x", cargo: "DEPUTADO_ESTADUAL", unidadeId: e.personagem.ufAtual, inicio: "2027-02-01", fim: "2031-01-31", situacao: "exercicio", papel: "titular" });
  const ofs = [{ id: "a", cargo: "VEREADOR", tipo: "proporcional" }, { id: "b", cargo: "PREFEITO", tipo: "cabecaDeChapa" }, { id: "c", cargo: "DEPUTADO_FEDERAL", tipo: "proporcional" }, { id: "d", cargo: "GOVERNADOR", tipo: "vice" }];
  assert.deepEqual(M.Turno.filtrarCandidaturas(e, ofs).map((o) => o.id), ["c", "d"]);
  const dados = Object.assign({}, ctx.dados, { governos: { estadual: { [e.personagem.partidoId]: "oposicao" } } });
  assert.equal(M.Turno.alinhamento(e, dados).estadual, "oposicao");
  assert.equal(M.Turno.alinhamento(e, Object.assign({}, ctx.dados, { governos: {} })).estadual, "independente"); // sem dado: independente
  const conv = [{ id: "s", tipo: "governamental", escopo: "estadual" }, { id: "p", tipo: "partidaria", escopo: "estadual" }, { id: "m", tipo: "governamental", escopo: "municipal" }];
  assert.deepEqual(M.Turno.filtrarNomeacoes(e, dados, conv).map((o) => o.id), ["p", "m"]);
  assert.ok(!M.Turno.elegiveis(e, dados, "semCandidatura").some((m) => m.id === "secretaria-com-licenca"));
});

test("Cacife e Papel: leitura pura, de 0 a 99, sem mudar o estado", () => {
  const e = iniciar(ctx, "v1-CAC-6", "normal"), antes = M.Save.serializar(e);
  const c = M.Turno.cacife(e);
  assert.ok(c.total >= 0 && c.total <= 99 && c.estrutural >= 0);
  assert.ok(Object.keys(M.Turno.PAPEIS).includes(M.Turno.papel(e)));
  assert.equal(M.Save.serializar(e), antes);
});

test("licença e renúncia de verdade nas ofertas de bastidor", () => {
  const e = iniciar(ctx, "v1-BAST-7", "normal");
  e.cargos.mandatos.push({ disputaId: "dep", cargo: "DEPUTADO_ESTADUAL", unidadeId: e.personagem.ufAtual, inicio: "2027-02-01", fim: "2031-01-31", situacao: "exercicio", papel: "titular" });
  e.tempo = { ano: 2028, janela: "J3" };
  const l = M.Turno.resolver(e, ctx.dados, "secretaria-com-licenca", "aceitar-licenca").estado;
  assert.equal(l.cargos.mandatos[0].licenciado, true);
  assert.equal(l.cargos.nomeacoes[0].licencaMandato, "dep");
  const r = M.Turno.resolver(e, ctx.dados, "estatal-com-renuncia", "renunciar-e-assumir").estado;
  assert.equal(r.cargos.mandatos[0].situacao, "encerrado");
  assert.equal(r.cargos.nomeacoes[0].posicaoId, "presidente-companhia-habitacao");
  assert.ok(r.historico.some((h) => h.tipo === "renuncia"));
});
