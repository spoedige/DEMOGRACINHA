"use strict";
// D92-C: acontecimentos autônomos. Determinismo, frequência, elegibilidade e anti-repetição com o catálogo do jogo.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { carregarMotor, plano } = require("./carregar");

const M = carregarMotor().Motor;
const RAIZ = path.join(__dirname, "..", "..");
const J = (f) => JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8"));
const CAT = J("data/catalogo/catalogo-jogo.json"), CEN = J("tools/cenarios/carreira.json");
const clone = (x) => JSON.parse(JSON.stringify(x));
const dados = (mod) => { const d = { eventos: clone(CAT.eventos), cartas: CAT.cartas, personagens: CAT.personagens, parametrosDegrau: CAT.parametrosDegrau, posicoes: CAT.posicoes,
  parametrosAutonomos: clone(CAT.parametrosAutonomos) }; if (mod) mod(d); return d; };
const AUTO = new Set(CAT.eventos.filter((e) => e.tipo === "autonomo").map((e) => e.id));
const estado = (semente, ano, janela, mod) => { const c = clone(CEN); delete c.eleicoes; c.semente = semente; const e = clone(M.Carreira.criar({}, c, null).resultado);
  e.tempo = { ano, janela }; if (mod) mod(e); return e; };
const autonomosDa = (r) => plano(r.ocorrencias).filter((o) => o.tipo === "evento" && AUTO.has(o.eventoId)).map((o) => o.eventoId);
const resolver = (e, d) => M.Eventos.resolverJanela(e, d, { manual: false, decisoes: {} });

test("catálogo: oito famílias, raridades válidas, sem travessão, opções com uma contenção quando há escolha", () => {
  const evs = CAT.eventos.filter((e) => e.tipo === "autonomo");
  assert.ok(evs.length >= 24);
  assert.deepEqual([...new Set(evs.map((e) => e.familia))].sort(), [...M.Eventos.FAMILIAS_AUTONOMAS].sort());
  for (const e of evs) assert.doesNotMatch(JSON.stringify(e), /[—–]/);
  assert.doesNotThrow(() => M.Eventos.validarCatalogo(dados()));
  assert.throws(() => M.Eventos.validarCatalogo(dados((d) => { d.eventos.find((e) => e.tipo === "autonomo").raridade = "lendario"; })), { name: "TypeError" });
  assert.throws(() => M.Eventos.validarCatalogo(dados((d) => { d.eventos.find((e) => e.tipo === "autonomo").familia = "juridico"; })), { name: "TypeError" });
});

test("acontecem sem ação prévia do jogador, com a mesma semente reproduzindo o mesmo acontecimento", () => {
  let vistos = 0;
  for (let i = 0; i < 60; i++) {
    const e = estado("v1-AUTO-" + i, 2027, "C2");
    assert.equal(e.filaEventos.length, 0);
    const a = autonomosDa(resolver(e, dados())), b = autonomosDa(resolver(e, dados()));
    assert.deepEqual(a, b);
    vistos += a.length;
  }
  assert.ok(vistos >= 5 && vistos <= 30, "frequência por janela fora da faixa: " + vistos + "/60");
});

test("não consomem o fluxo de eventos: sem parâmetros, a sequência antiga é idêntica", () => {
  const e = estado("v1-AUTO-X", 2027, "C2");
  const sem = resolver(e, dados((d) => { delete d.parametrosAutonomos; }));
  const com = resolver(e, dados());
  assert.deepEqual(plano(sem.estado.rng.eventos), plano(com.estado.rng.eventos));
});

test("elegibilidade: sem mandato não há evento de mandato; fora do ano eleitoral não há evento eleitoral", () => {
  const exigeCargo = new Set(CAT.eventos.filter((e) => e.tipo === "autonomo" && (e.condicao || []).some((c) => (c.alvo === "cargos.ativo" && c.valor === true) || c.alvo === "carreira.mandatosEletivos")).map((e) => e.id));
  const eleitorais = new Set(CAT.eventos.filter((e) => e.tipo === "autonomo" && e.familia === "eleitoral").map((e) => e.id));
  for (let i = 0; i < 200; i++) {
    const ids = autonomosDa(resolver(estado("v1-ELEG-" + i, 2027, ["C1", "C2", "C3", "C4"][i % 4]), dados()));
    for (const id of ids) { assert.ok(!exigeCargo.has(id), id); assert.ok(!eleitorais.has(id), id); }
  }
});

test("anti-repetição: família e evento recentes ficam bloqueados; limite por janela", () => {
  const d = dados((x) => { x.parametrosAutonomos.probJanela = { comum: 1, raro: 0, crise: 0 }; });
  const e = estado("v1-REP", 2027, "C2");
  const id = autonomosDa(resolver(e, d))[0];
  assert.ok(id);
  const fam = CAT.eventos.find((x) => x.id === id).familia;
  const b = clone(e); b.eventosRecentes[fam] = { ano: 2027, janela: "C1" };
  assert.notEqual(CAT.eventos.find((x) => x.id === autonomosDa(resolver(b, d))[0] || "").familia, fam);
  const c = clone(e); c.eventosRecentes["a-" + id] = { ano: 2027, janela: "C1" };
  assert.notEqual(autonomosDa(resolver(c, d))[0], id);
  const z = dados((x) => { x.parametrosAutonomos.probJanela = { comum: 1, raro: 0, crise: 0 }; x.parametrosAutonomos.limitePorJanela = 0; });
  assert.deepEqual(autonomosDa(resolver(e, z)), []);
});

test("variante de texto por cargo na pendência manual", () => {
  const d = dados((x) => { x.parametrosAutonomos.probJanela = { comum: 1, raro: 0, crise: 0 }; x.eventos = x.eventos.filter((y) => y.tipo !== "autonomo" || y.id === "posto-sem-medico"); });
  const e = estado("v1-VAR", 2027, "C2", (x) => { x.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", unidadeId: "EX001", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio" }];
    x.eventosRecentes["peso-do-mandato"] = { ano: 2026, janela: "J1" }; });
  const r = M.Eventos.resolverJanela(e, d, { manual: true, previa: true, decisoes: {} });
  const p = r.pendentes.find((x) => x.eventoId === "posto-sem-medico");
  assert.ok(p && p.autonomo); assert.match(p.texto, /galeria da Câmara/);
});

test("carreiras de 12 anos: frequência calibrada, nenhuma família domina, repetição controlada e janelas tranquilas", { timeout: 120000 }, () => {
  const r = require(path.join(RAIZ, "tools", "lote.js")).lote(M, 12, 12, "v1-TESTE-AUTO");
  assert.ok(r.geral.autonomosPorJanela >= 0.1 && r.geral.autonomosPorJanela <= 0.35, String(r.geral.autonomosPorJanela));
  const tot = Object.values(r.familiasAutonomas).reduce((a, b) => a + b, 0);
  for (const f in r.familiasAutonomas) assert.ok(r.familiasAutonomas[f] / tot < 0.4, f);
  assert.ok(r.maiorRepeticao <= 5, String(r.maiorRepeticao));
});
