"use strict";
// D93 (correções da Etapa A): 30 carreiras por ritmo com escolhas sorteadas pela semente. Cobertura das cartas e dos
// acontecimentos antigos, repetição, troca de partido, situação e oposição, convites, hierarquia, Cacife e idade.
const test = require("node:test");
const assert = require("node:assert/strict");
const { carregarMotor } = require("./carregar");
const { contexto } = require("../../tools/lote.js");
const { carreiraTurnos, iniciar } = require("../../tools/turnos.js");

const { Motor: M } = carregarMotor();
const ctx = contexto(M);
ctx.dados.momentos = ctx.cat.momentos;
const N = 30, ANOS = 30, RITMOS = ["intenso", "normal", "express"];
const ESC = { municipal: "local", estadual: "estadual", federal: "nacional" };

function hash(s) { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; }
function sorteada(sem, migrar) {
  return (p, e) => {
    const pick = (l) => l[hash(sem + e.tempo.ano + e.tempo.janela + p.tipo) % l.length];
    if (p.tipo === "cronica" || p.tipo === "momento") return pick(p.momento.opcoes).id;
    if (p.tipo === "rotina") return pick(p.cartas);
    if (p.tipo === "evento") return pick(p.pendencia.opcoes).id;
    if (p.tipo === "desincompatibilizacao") return pick(["sair", "permanecer"]);
    if (p.tipo === "janelaPartidaria" || p.tipo === "trocaPartido") return migrar ? p.destinos[0] : pick(["ficar", "ficar", "ficar", "ficar", "ficar"].concat(p.destinos));
    return pick(p.ofertas).id;
  };
}

const R = { trava: [], prop: 0, propSemExp: 0, pesq: [], cartas: new Set(), eventos: new Set(), repUnico: 0, maior: { k: null, v: 0 }, alinh: {}, execOpos: 0, abaixo: 0, pos: {}, nivel: {} };
const seguras = new Set(ctx.cat.cartas.filter((c) => c.segura).map((c) => c.id));
const unicos = new Set(ctx.cat.momentos.filter((m) => m.unico).map((m) => "m-" + m.id));
for (const r of RITMOS) for (let i = 0; i < N; i++) {
  const sem = "v1-LOTE-" + r + i, vis = {};
  const res = carreiraTurnos(ctx, sem, r, ANOS, sorteada(sem, false), (e, x) => {
    const p = x.pausa;
    const deg = (id) => (ctx.cat.posicoes.find((y) => y.id === id) || {}).degrau || 1;
    const turno = e.historico.filter((h) => h.tipo === "turno").length + 1, cac = M.Turno.cacife(e).total;
    const altos = p.tipo === "nomeacao" ? p.ofertas.filter((o) => deg(o.posicaoId) >= 3).map((o) => o.posicaoId)
      : p.momento ? (p.momento.opcoes || []).filter((o) => o.nomear && deg(o.nomear) >= 3).map((o) => o.nomear) : [];
    if (altos.length && (turno < 3 || cac < 40)) R.trava.push({ sem, turno, cac, altos });
    if (p.tipo === "nomeacao") {
      const g = M.Turno.alinhamento(e, ctx.dados);
      p.ofertas.forEach((o) => {
        const a = g[ESC[o.escopo]], pos = ctx.cat.posicoes.find((y) => y.id === o.posicaoId);
        R.alinh[a] = (R.alinh[a] || 0) + 1; R.pos[o.posicaoId] = (R.pos[o.posicaoId] || 0) + 1;
        R.nivel[pos.degrau] = (R.nivel[pos.degrau] || 0) + 1;
        if (o.tipo === "governamental" && a === "oposicao") R.execOpos++;
      });
    }
    if (p.tipo === "candidatura" || p.tipo === "alternativa") {
      const n = M.Turno.nivelExercido(e);
      p.ofertas.forEach((o) => { const k = o.tipo === "vice" && o.cargo.indexOf("VICE_") ? "VICE_" + o.cargo : o.cargo; if (M.Turno.NIVEL[k] < n) R.abaixo++; });
    }
  });
  res.pausas.forEach((p) => {
    let k = null;
    if (p.tipo === "rotina") { p.pausa.cartas.forEach((c) => R.cartas.add(c)); if (!seguras.has(p.escolha)) k = "c-" + p.escolha; }
    if (p.tipo === "evento") { R.eventos.add(p.id); k = "v-" + p.id; }
    if (p.tipo === "cronica" || p.tipo === "momento") k = "m-" + p.id;
    if (k) vis[k] = (vis[k] || 0) + 1;
  });
  res.estado.historico.forEach((h) => {
    if (h.tipo === "carta") R.cartas.add(h.cartaId);
    if (h.tipo === "eleicao" && h.votos !== null && h.votos !== undefined && /VEREADOR|DEPUTADO/.test(h.cargo) && h.papel !== "vice") {
      R.prop++; const ex = M.Turno.explicarProporcional(h, (id) => id);
      if (!ex || ex.length < 2 || ex.length > 3) R.propSemExp++;
      const q = M.Turno.pesquisa(res.estado, h); if (q) R.pesq.push({ est: q.estimativa, real: h.votos / h.validos });
    }
  });
  for (const [k, v] of Object.entries(vis)) { if (v > 1 && unicos.has(k)) R.repUnico++; if (v > R.maior.v) R.maior = { k, v }; }
}

test("cartas e acontecimentos antigos voltam como momentos: ao menos 70% de cada", () => {
  const cartas = ctx.cat.cartas.filter((c) => !c.segura).length, vistas = [...R.cartas].filter((c) => !seguras.has(c)).length;
  // acontecimento de opção única não pede decisão: resolve sozinho e não conta como momento
  const comEscolha = ctx.cat.eventos.filter((x) => x.opcoes.filter((o) => !o.exigeTag).length >= 2).length;
  console.log("# cartas " + vistas + "/" + cartas + ", acontecimentos " + R.eventos.size + "/" + comEscolha + " com escolha (" + ctx.cat.eventos.length + " no catálogo)");
  assert.ok(vistas / cartas >= 0.7, "cartas " + vistas + "/" + cartas);
  assert.ok(R.eventos.size / comEscolha >= 0.7, "acontecimentos " + R.eventos.size + "/" + comEscolha);
});

test("repetição: crônica, tentação e disputa nunca repetem; maior repetição fora da carta segura", () => {
  console.log("# maior repetição por carreira: " + R.maior.k + " x" + R.maior.v);
  assert.equal(R.repUnico, 0);
});

test("situação e oposição dos dados reais: convite do Executivo nunca vai para a oposição", () => {
  console.log("# alinhamento nos convites: " + JSON.stringify(R.alinh));
  assert.equal(R.execOpos, 0);
  assert.ok((R.alinh.situacao || 0) > 0 && (R.alinh.oposicao || 0) > 0);
});

test("convites: variedade de posições e de níveis", () => {
  console.log("# posições oferecidas: " + JSON.stringify(R.pos) + " por nível: " + JSON.stringify(R.nivel));
  assert.ok(Object.keys(R.pos).length >= 6, Object.keys(R.pos).join(","));
  assert.ok(Object.keys(R.nivel).length >= 2); // trava da rodada 3 segura o nível 3 no começo da carreira
});

test("hierarquia: nenhuma candidatura abaixo do cargo exercido", () => { assert.equal(R.abaixo, 0); });

test("janela partidária: quem sempre migra troca de partido; infidelidade só com mandato", () => {
  let trocas = 0;
  for (let i = 0; i < N; i++) {
    const sem = "v1-MIGRA-" + i;
    const res = carreiraTurnos(ctx, sem, "normal", 16, sorteada(sem, true));
    const hs = res.estado.historico, tr = hs.filter((h) => h.tipo === "trocaPartido");
    assert.ok(tr.length > 0, sem);
    trocas += tr.length;
    const ultima = tr[tr.length - 1];
    assert.equal(res.estado.personagem.partidoId, ultima.para, sem + ": partido atual é o da última troca");
    const linha = hs.filter((h) => h.tipo === "ano" && h.ano === ultima.ano)[0]; // a linha do tempo do ano da troca leva a sigla nova
    if (linha) assert.equal(linha.partidoId, ultima.para, sem);
    const comMandato = res.estado.cargos.mandatos.length > 0;
    if (res.estado.personagem.tags.includes("infidelidadePartidaria")) assert.ok(comMandato, sem + ": infidelidade sem mandato");
  }
  console.log("# trocas de partido em " + N + " carreiras: " + trocas);
});

test("Cacife: aviso de custo ao deixar o cargo, derrota limitada e piso da origem sem mandato", () => {
  const e = iniciar(ctx, "v1-CAC-PISO", "normal");
  M.Nomeacoes.aceitar(e, { posicaoId: "assessor-camara-municipal", tipo: "governamental", escopo: "municipal" });
  assert.ok(M.Turno.custoSaida(e) > 0);
  assert.equal(M.Turno.cacife(e).cargo, "bastidor");
  const x = JSON.parse(JSON.stringify(e));
  x.indicadores.local = { notoriedade: 0, popularidade: 0, rejeicao: 0 }; x.relacoes = { cupula: 0, bancada: 0, executivo: 0, credibilidade: 0 };
  x.cargos.nomeacoes.forEach((n) => { n.situacao = "encerrada"; });
  x.historico.push({ ano: x.tempo.ano, janela: "J5", tipo: "eleicao", votos: 10, validos: 1000, personagemEleito: false, cargo: "VEREADOR" });
  const c = M.Turno.cacife(x);
  assert.equal(c.partes.eleicao, M.Turno.PAR.derrota);
  assert.ok(M.Turno.PAR.derrota >= -3);
  assert.equal(c.total, M.Turno.PISO[x.personagem.origem]);
});

test("menor de 18: sem candidatura, decisão vem de momento com aviso", () => {
  const e = iniciar(ctx, "v1-JOVEM", "normal");
  e.personagem.dataNascimento = "2010-01-01";
  let dec = {}, est = e, aviso = false, cand = false;
  const opcoes = { opcoesEleicao: (c) => M.Distribuicoes.opcoesDoCenario(c) };
  const preparar = (x) => { ctx.dados.modelosDisputa = { [x.tempo.ano]: M.Modelos.doAno(x.tempo.ano, ctx.base(x.personagem.ufAtual), ctx.br, ctx.reg, ctx.cfg, x.personagem.municipioLocal, x.personagem.ufAtual) }; };
  for (let g = 0; g < 40 && est.tempo.ano <= 2026; g++) {
    const r = M.Turno.seguir(est, ctx.dados, { opcoes, preparar, decisoes: dec }); est = r.estado; dec = r.decisoes || {}; const p = r.pausa, tu = dec.turno = dec.turno || {};
    if (p.tipo === "candidatura") cand = true;
    if (p.tipo === "momento" && p.aviso) aviso = true;
    if (p.tipo === "cronica" || p.tipo === "momento") est = M.Turno.resolver(est, ctx.dados, p.momento.id, p.momento.opcoes[0].id).estado;
    else if (p.tipo === "rotina") { dec.carta = p.segura; tu.rotina = true; }
    else if (p.tipo === "evento") { dec.eventos[p.pendencia.id] = p.pendencia.opcoes[0].id; tu.rotina = true; }
    else if (p.tipo === "janelaPartidaria") tu.ficarPartido = true;
    else if (p.tipo === "nomeacao") tu.recusouConvite = true;
    else if (p.tipo === "desincompatibilizacao") dec.desincompatibilizacao = "sair";
  }
  assert.equal(cand, false);
  assert.equal(aviso, true);
});

test("convites: nenhum nível 3 ou mais antes do terceiro turno nem com Cacife abaixo de 40", () => {
  assert.deepEqual(R.trava, []);
});

test("apuração proporcional: explicação em 100% das eleições; pesquisa na mesma ordem de grandeza", () => {
  console.log("# eleições proporcionais: " + R.prop + ", pesquisas: " + R.pesq.length);
  assert.ok(R.prop > 50);
  assert.equal(R.propSemExp, 0);
  R.pesq.forEach((q) => { assert.ok(q.est > 0 && q.est >= q.real * 0.5 && q.est <= q.real * 2 + 0.06, JSON.stringify(q)); });
});

test("troca de partido: prazo, distância no espectro e bloqueio da troca extrema", () => {
  const e = iniciar(ctx, "v1-TROCA", "normal");
  e.tempo = { ano: 2027, janela: "C1" };
  const fora = M.Turno.podeTrocar(e, ctx.dados);
  assert.equal(fora.pode, false); assert.match(fora.motivo, /prazo/);
  e.tempo = { ano: 2028, janela: "J1" };
  assert.equal(M.Turno.podeTrocar(e, ctx.dados).pode, true);
  e.personagem.partidoId = "PSB";
  assert.equal(M.Turno.custoTroca(e, ctx.dados, "PDT").mult, 1);
  const dois = M.Turno.custoTroca(e, ctx.dados, "UNIAO"); assert.equal(dois.mult, 2); assert.ok(dois.textos.some((t) => /Papel/.test(t)));
  M.Nomeacoes.aceitar(e, { posicaoId: "assessor-camara-municipal", tipo: "governamental", escopo: "municipal" });
  const pl = M.Turno.custoTroca(e, ctx.dados, "PL");
  assert.equal(pl.distancia, 3); assert.equal(pl.permitido, false); assert.match(pl.motivo, /histórico no partido/);
});
