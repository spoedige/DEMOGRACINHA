"use strict";
// D92-D: potencial, experiência, aptidões, rede e poder institucional separados; ações de bastidor por fase.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { carregarMotor, plano } = require("./carregar");

const M = carregarMotor().Motor;
const { Progressao, Cartas, Origens, Carreira, Eventos } = M;
const RAIZ = path.join(__dirname, "..", "..");
const J = (f) => JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8"));
const CAT = J("data/catalogo/catalogo-jogo.json"), CEN = J("tools/cenarios/carreira.json"), ORIG = J("data/catalogo/origens.json");
const BAST = new Set(J("data/catalogo/bastidores.json").cartas.map((c) => c.id));
const clone = (x) => JSON.parse(JSON.stringify(x));
const dados = () => ({ cartas: CAT.cartas, ambicoes: CAT.ambicoes, parametrosCartas: CAT.parametrosCartas, parametrosDegrau: CAT.parametrosDegrau,
  eventos: CAT.eventos, personagens: CAT.personagens, posicoes: CAT.posicoes, parametrosProgressao: CAT.parametrosProgressao });
const novo = (mod) => { const c = clone(CEN); delete c.eleicoes; const e = clone(Carreira.criar({}, c, null).resultado); e.tempo = { ano: 2027, janela: "C2" }; if (mod) mod(e); return e; };
const elegiveis = (e) => { const d = dados(), ids = new Set(); for (let i = 0; i < 40; i++) { const r = M.RNG.criar("v1-MAO-" + i, "cartas", "x"); Cartas.montarMao(e, d, r).resultado.acoes.forEach((x) => ids.add(x)); } return ids; };

test("fases: iniciante na entrada; experiência e rede levam à construção; mandato à entrada institucional; mandato federal à grande escala", () => {
  assert.equal(Progressao.fase(novo()), 1);
  assert.equal(Progressao.fase(novo((e) => { e.personagem.experiencia = 0.9; })), 2);
  assert.equal(Progressao.fase(novo((e) => { e.relacoesPessoais = { lideranca: { confianca: 1 } }; })), 2);
  assert.equal(Progressao.fase(novo((e) => { e.cargos.mandatos = [{ disputaId: "D", cargo: "VEREADOR", unidadeId: "EX001", inicio: "2025-01-01", fim: "2028-12-31", situacao: "exercicio" }]; })), 3);
  assert.equal(Progressao.fase(novo((e) => { e.cargos.mandatos = [{ disputaId: "D", cargo: "DEPUTADO_FEDERAL", unidadeId: "EX", inicio: "2027-02-01", fim: "2031-01-31", situacao: "exercicio" }]; })), 5);
  assert.equal(Progressao.fase(novo((e) => { e.personagem.experiencia = 4; e.relacoesPessoais = { lideranca: { confianca: 2 }, articulador: { confianca: 1 } }; })), 4);
});

test("influência sem mandato: articulador sem cargo chega à fase de liderança e tem poder institucional zero", () => {
  const e = novo((x) => { x.personagem.experiencia = 4; x.grupo.influencia = 0.45; });
  assert.equal(Progressao.fase(e), 4); assert.equal(Progressao.poder(e), 0);
  const ids = elegiveis(e);
  assert.ok(["costurar-coalizao", "preparar-sucessor"].some((x) => ids.has(x)));
});

test("ações de bastidor: iniciante não vê articulação de liderança; experiente vê", () => {
  const ini = elegiveis(novo());
  for (const id of ["montar-chapa-do-diretorio", "costurar-coalizao", "negociar-composicao-de-governo"]) assert.ok(!ini.has(id), id);
  const exp = elegiveis(novo((e) => { e.personagem.experiencia = 7; e.relacoesPessoais = { lideranca: { confianca: 2 }, articulador: { confianca: 2 }, jornalista: { confianca: 1 } }; e.bolsos.caixaPessoal = 5000000; }));
  assert.ok([...exp].some((x) => BAST.has(x)));
  assert.ok(exp.has("negociar-composicao-de-governo") || exp.has("definir-estrategia-de-sucessao"));
});

test("aprendizado: a capacidade cresce com a prática até o teto da aptidão; potencial maior aprende mais rápido; sem parâmetros, nada cresce", () => {
  const d = dados(), c = CAT.cartas.find((x) => !x.segura && x.aptidao === "articulacao");
  const pratica = (pot) => { const e = novo((x) => { x.personagem.potencial = pot; }); for (let i = 0; i < 30; i++) Progressao.aprender(e, d, [{ tipo: "carta", id: c.id, sucesso: true }]); return e.personagem; };
  const baixo = pratica(25), alto = pratica(90);
  assert.ok(alto.capacidade.articulacao > baixo.capacidade.articulacao);
  assert.ok(alto.capacidade.articulacao <= alto.aptidoes.articulacao + 1e-12);
  assert.ok(baixo.experiencia > 0);
  const e = novo(); const antes = clone(e.personagem); Progressao.aprender(e, { cartas: CAT.cartas }, [{ tipo: "carta", id: c.id, sucesso: true }]);
  assert.deepEqual(plano(e.personagem), plano(antes));
});

test("rede não cresce com a idade: janelas só com a segura não criam aliados", () => {
  const e = novo(); const r0 = Progressao.rede(e);
  const d = dados(), seg = CAT.cartas.find((x) => x.segura);
  for (let i = 0; i < 40; i++) Progressao.aprender(e, d, [{ tipo: "carta", id: seg.id, sucesso: true }]);
  assert.equal(Progressao.rede(e), r0);
});

test("potencial por semente: determinístico, faixas em proporção próxima da tabela, talento garante o mínimo, teto nunca abaixo da capacidade", () => {
  const faixa = (s, tal) => { const ini = clone(CEN.inicio); if (tal) ini.personagem.tags = ["talento:nato"]; Origens.aplicarPotencial(ini, s, ORIG.potencial); return ini.personagem; };
  assert.deepEqual(plano(faixa("v1-P-1")), plano(faixa("v1-P-1")));
  const cont = {}; for (let i = 0; i < 2000; i++) { const v = faixa("v1-P-" + i).potencial; const f = v < 35 ? "limitado" : v < 65 ? "comum" : v < 85 ? "alto" : "excepcional"; cont[f] = (cont[f] || 0) + 1; }
  for (const f of ORIG.potencial.faixas) assert.ok(Math.abs(cont[f.id] / 2000 - f.prob) < 0.04, f.id + " " + cont[f.id]);
  for (let i = 0; i < 200; i++) { const p = faixa("v1-T-" + i, true); assert.ok(p.potencial >= ORIG.potencial.minimoComTalento); for (const k in p.aptidoes) assert.ok(p.aptidoes[k] >= p.capacidade[k]); }
});

test("condição de fase disponível para eventos e cartas", () => {
  assert.equal(Eventos.vale(novo(), [{ alvo: "carreira.fase", op: ">=", valor: 2 }]), false);
  assert.equal(Eventos.vale(novo((e) => { e.personagem.experiencia = 1; }), [{ alvo: "carreira.fase", op: ">=", valor: 2 }]), true);
});
