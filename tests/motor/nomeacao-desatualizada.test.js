"use strict";
// D92-B: a oferta de nomeação exibida e a validada na confirmação vêm do mesmo estado lógico da janela.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { carregarMotor, plano } = require("./carregar");

const { Carreira, Save } = carregarMotor().Motor;
const RAIZ = path.join(__dirname, "..", "..");
const html = fs.readFileSync(path.join(RAIZ, "public", "classico.html"), "utf8");
const B = JSON.parse(html.match(/id="dados-exemplo">([\s\S]*?)<\/script>/)[1]);
const CEN = JSON.parse(fs.readFileSync(path.join(RAIZ, "tools", "cenarios", "carreira.json"), "utf8"));
const clone = (x) => JSON.parse(JSON.stringify(x));
const D = () => ({ cartas: B.catalogo.cartas, ambicoes: B.catalogo.ambicoes, parametrosCartas: B.catalogo.parametrosCartas, parametrosDegrau: B.catalogo.parametrosDegrau,
  eventos: B.catalogo.eventos, personagens: B.catalogo.personagens, modelosDisputa: B.candidatura.modelosDisputa, regrasIndicacao: B.candidatura.regrasIndicacao,
  faixasFicha: B.candidatura.faixasFicha, regrasCargo: B.candidatura.regrasCargo, ambicoesCargos: B.candidatura.ambicoesCargos, governos: clone(B.candidatura.governos),
  posicoes: B.catalogo.posicoes, estilos: B.estilos, trocaPartido: B.troca.trocaPartido });
const base = (cred) => { const c = clone(CEN); delete c.eleicoes; const e = clone(Carreira.criar({}, c, null).resultado); e.tempo = { ano: 2027, janela: "C1" }; e.relacoes.credibilidade = cred; return e; };
const NOM = "conselheiro-saude-municipal";
const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, c) => (o[c] = v[c], o), {}) : v));
const ids = (l) => plano((l || []).map((o) => o.id));

test("oferta válida apresentada e aceita", () => {
  const e = base(0.42), d = D();
  assert.ok(ids(Carreira.previa(e, d, { decisoes: {} }).nomeacoes).includes(NOM));
  const p = Carreira.previa(e, d, { decisoes: { nomeacao: NOM } });
  const r = Carreira.avancar(e, d, { decisoes: { nomeacao: NOM, carta: p.mao.segura } }).resultado.estado;
  assert.equal(r.cargos.nomeacoes[0].posicaoId, NOM);
});

test("reprodução: troca de partido depois da escolha derruba a credibilidade; a prévia devolve a lista nova e a confirmação dá erro controlado", () => {
  const e = base(0.42), d = D();
  const p = Carreira.previa(e, d, { decisoes: { nomeacao: NOM, trocaPartido: "P2" } });
  assert.equal(p.desatualizada.nomeacao, NOM);
  assert.ok(Array.isArray(p.nomeacoes) && !ids(p.nomeacoes).includes(NOM));
  assert.throws(() => Carreira.avancar(e, d, { decisoes: { nomeacao: NOM, trocaPartido: "P2", carta: "x" } }), /decisão desatualizada/);
  const p2 = Carreira.previa(e, d, { decisoes: { nomeacao: p.nomeacoes[0].id, trocaPartido: "P2" } });
  assert.equal(p2.desatualizada, null); assert.ok(p2.mao);
});

test("troca de estilo e governo que deixa de ser aliado também invalidam a escolha", () => {
  const e = base(0.40), d = D();
  const est = Carreira.previa(e, d, { decisoes: {} }).mudancas.estilos[0];
  assert.equal(Carreira.previa(e, d, { decisoes: { nomeacao: NOM, estilo: est } }).desatualizada.nomeacao, NOM);
  const gov = D().posicoes.filter((x) => x.exigeGovernoAliado && x.escopo === "municipal")[0];
  if (gov) {
    const x = clone(e); x.relacoes.credibilidade = 0.9; x.relacoes.executivo = 0.9;
    const dd = D(); dd.governos.local = { [x.personagem.partidoId]: "aliado" };
    const of = ids(Carreira.previa(x, dd, { decisoes: {} }).nomeacoes);
    if (of.includes(gov.id)) assert.equal(Carreira.previa(x, dd, { decisoes: { nomeacao: gov.id, trocaPartido: "P2" } }).desatualizada.nomeacao, gov.id);
  }
});

test("recusa, nomeação ativa, troca de governo e save com decisão pendente", () => {
  const e = base(0.42), d = D();
  const p = Carreira.previa(e, d, { decisoes: { nomeacao: "recusar" } });
  assert.equal(p.desatualizada, null);
  const ac = Carreira.avancar(e, d, { decisoes: { nomeacao: NOM, carta: Carreira.previa(e, d, { decisoes: { nomeacao: NOM } }).mao.segura } }).resultado.estado;
  const c3 = clone(ac); c3.tempo = { ano: 2027, janela: "C3" }; c3.ritmo = "normal";
  assert.ok(Carreira.ehManual(c3));
  assert.equal(Carreira.previa(c3, d, { decisoes: {} }).nomeacoes, null);                  // com nomeação ativa, não há oferta
  const p3 = Carreira.previa(c3, d, { decisoes: { nomeacao: NOM } });                      // decisão velha sem oferta: descartada na prévia
  assert.equal(p3.desatualizada.nomeacao, NOM);
  const lido = Save.ler(Save.serializar(e));                                                // reabrir: mesmo estado, mesma lista
  assert.deepEqual(ids(Carreira.previa(lido, d, { decisoes: {} }).nomeacoes), ids(Carreira.previa(e, d, { decisoes: {} }).nomeacoes));
  const r1 = Carreira.avancar(e, d, { decisoes: { nomeacao: NOM, carta: p.mao ? p.mao.segura : Carreira.previa(e, d, { decisoes: { nomeacao: NOM } }).mao.segura } }).resultado.estado;
  const r2 = Carreira.avancar(lido, d, { decisoes: { nomeacao: NOM, carta: Carreira.previa(lido, d, { decisoes: { nomeacao: NOM } }).mao.segura } }).resultado.estado;
  assert.equal(canon(r1), canon(r2));                                    // determinismo após reabrir
});
