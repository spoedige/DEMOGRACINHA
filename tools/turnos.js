"use strict";
// D93: carreiras headless pela tela nova (Turno.seguir), com dados reais. Política fixa e determinística: escolhe a opção
// indicada por `escolha` (padrão: a primeira de cada pausa; na candidatura, a oferta de cargo mais alto).
// Uso: node tools/sim.js --turnos [--n 30] [--anos 30] [--semente-base v1-TURNO]
const { contexto, PORTES } = require("./lote.js");

function escolher(lista, chave) { let h = 0; for (const ch of chave) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return lista[h % lista.length]; }

function iniciar(ctx, semente, ritmo) {
  const { Motor: M } = ctx;
  const porte = escolher(Object.keys(PORTES), semente + "porte"), [lo, hi] = PORTES[porte];
  const muns = ctx.mun.filter((m) => m.eleitorado >= lo && m.eleitorado <= hi && ctx.base(m.uf).municipios[m.id]);
  const mun = escolher(muns, semente + "m"), org = escolher(ctx.orig.origens, semente + "o");
  const cen = JSON.parse(JSON.stringify(ctx.car)); delete cen.eleicoes;
  cen.semente = semente; cen.ritmo = "intenso";
  const v = (ctx.base(mun.uf).municipios[mun.id] || { votos: {} }).votos.VEREADOR || {};
  const top = Object.keys(v).sort((a, b) => v[b] - v[a] || (a < b ? -1 : 1)).slice(0, 5);
  cen.inicio = M.Origens.inicio(ctx.car.inicio, org, mun.id, mun.uf, top.length ? escolher(top, semente + "p") : ctx.reg.partidos[0].id, mun.eleitorado, ctx.orig.escalaPorte);
  cen.inicio.personagem.ambicao = [escolher(["legislativo", "executivo", "bastidor"], semente + "a")];
  M.Origens.aplicarPotencial(cen.inicio, semente, ctx.orig.potencial);
  const est = escolher(ctx.est.estilos, semente + "e"); // estilo de atuação, como na criação do personagem
  M.Origens.aplicarEstilo(cen.inicio, est); M.Origens.aplicarTalento(cen.inicio, semente, est.id, ctx.est.talentoNato);
  return M.Turno.definirRitmo(M.Carreira.criar({}, cen, null).resultado, ritmo);
}

function politicaPadrao(p) {
  if (p.tipo === "cronica" || p.tipo === "momento") return p.momento.opcoes[0].id;
  if (p.tipo === "nomeacao") return p.ofertas[0].id;
  if (p.tipo === "rotina") return p.cartas[0];
  if (p.tipo === "evento") return p.pendencia.opcoes[0].id;
  if (p.tipo === "desincompatibilizacao") return "sair";
  if (p.tipo === "janelaPartidaria" || p.tipo === "trocaPartido") return "ficar";
  const nivel = (o) => (o.tipo === "proporcional" ? 1 : 0) + 2 * (["VEREADOR", "PREFEITO", "DEPUTADO_ESTADUAL", "DEPUTADO_FEDERAL", "SENADOR", "GOVERNADOR", "PRESIDENTE"].indexOf(o.cargo.replace(/^VICE_/, "")));
  return p.ofertas.slice().sort((a, b) => (a.tipo === "proporcional" ? 0 : 1) - (b.tipo === "proporcional" ? 0 : 1) || nivel(b) - nivel(a) || (a.id < b.id ? -1 : 1))[0].id;
}

// Roda até `anos` anos. Devolve estado, lista de pausas e turnos (cada turno com o número de decisões).
function carreiraTurnos(ctx, semente, ritmo, anos, politica, observar) {
  const { Motor: M, dados, cfg, reg } = ctx, decide = politica || politicaPadrao;
  dados.momentos = ctx.cat.momentos;
  if (!dados.trocaPartido) dados.trocaPartido = Object.assign({}, ctx.troca.trocaPartido, { partidos: reg.partidos.map((x) => x.id), municipios: [] });
  let e = iniciar(ctx, semente, ritmo);
  const fim = e.tempo.ano + anos, cache = {}, opcoes = { opcoesEleicao: (c) => M.Distribuicoes.opcoesDoCenario(c) };
  const preparar = (x) => {
    const p = x.personagem, k = x.tempo.ano + "|" + p.municipioLocal + "|" + p.ufAtual;
    cache[k] = cache[k] || M.Modelos.doAno(x.tempo.ano, ctx.base(p.ufAtual), ctx.br, reg, cfg, p.municipioLocal, p.ufAtual);
    dados.modelosDisputa = { [x.tempo.ano]: cache[k] };
    const kg = "g|" + p.municipioLocal + "|" + p.ufAtual;
    cache[kg] = cache[kg] || { g: M.Turno.governosReais(ctx.base(p.ufAtual), ctx.br, reg, p.municipioLocal), f: M.Turno.forcaReal(ctx.base(p.ufAtual), p.municipioLocal) };
    dados.governos = cache[kg].g; dados.forcaMunicipal = cache[kg].f;
  };
  const pausas = [], turnos = [];
  let dec = {}, nesta = 0, guarda = 0;
  while (e.tempo.ano < fim && guarda++ < 2000) {
    const r = M.Turno.seguir(e, dados, { opcoes, preparar, decisoes: dec });
    e = r.estado; dec = r.decisoes || {};
    if (observar) observar(e, r);
    const p = r.pausa;
    if (p.tipo === "fim") break;
    if (p.tipo === "fimTurno") {
      turnos.push(nesta); nesta = 0;
      const pt = M.Turno.podeTrocar(e, dados); // botão "Mudar de partido": a política decide se usa
      if (pt.pode) {
        const ds = pt.partidos.filter((x) => M.Turno.custoTroca(e, dados, x).permitido).sort((a, b) => ((dados.forcaMunicipal || {})[b] || 0) - ((dados.forcaMunicipal || {})[a] || 0) || (a < b ? -1 : 1)).slice(0, 3);
        const esc = ds.length ? decide({ tipo: "trocaPartido", destinos: ds }, e) : "ficar";
        if (esc && esc !== "ficar") { dec.trocaPartido = esc; pausas.push({ tipo: "trocaPartido", id: null, ano: e.tempo.ano, janela: e.tempo.janela, escolha: esc, pausa: null }); }
      }
      continue;
    }
    nesta++;
    const escolha = decide(p, e);
    pausas.push({ tipo: p.tipo, id: p.momento ? p.momento.id : p.tipo === "evento" ? p.pendencia.eventoId : null, ano: e.tempo.ano, janela: e.tempo.janela, escolha, pausa: p });
    const tu = dec.turno = dec.turno || {};
    if (p.tipo === "cronica" || p.tipo === "momento") e = M.Turno.resolver(e, dados, p.momento.id, escolha).estado;
    else if (p.tipo === "rotina") { dec.carta = escolha; tu.rotina = true; }
    else if (p.tipo === "evento") { dec.eventos = dec.eventos || {}; dec.eventos[p.pendencia.id] = escolha; tu[p.extra ? "eventoExtra" : "rotina"] = true; }
    else if (p.tipo === "desincompatibilizacao") { dec.desincompatibilizacao = escolha; if (escolha === "permanecer") tu.escolheuFicar = true; }
    else if (p.tipo === "janelaPartidaria") { if (escolha === "ficar") tu.ficarPartido = true; else dec.trocaPartido = escolha; }
    else if (p.tipo === "nomeacao") { const o = p.ofertas.filter((x) => x.id === escolha)[0]; if (o && o.extra) tu.nomearExtra = o.posicaoId; else if (escolha === "recusar") tu.recusouConvite = true; else dec.nomeacao = escolha; }
    else if (p.tipo === "candidatura") dec.candidatura = escolha;
    else if (p.tipo === "alternativa") dec.alternativa = escolha;
  }
  return { estado: e, pausas, turnos };
}

function lote(Motor, n, anos, sementeBase) {
  const ctx = contexto(Motor), out = {};
  for (const ritmo of ["intenso", "normal", "express"]) {
    const rs = [];
    for (let i = 0; i < n; i++) rs.push(carreiraTurnos(ctx, sementeBase + "-" + i, ritmo, anos));
    const t = rs.map((r) => r.turnos.length), vazios = rs.reduce((a, r) => a + r.turnos.filter((x) => x === 0).length, 0);
    const pausas = rs.reduce((a, r) => a + r.pausas.length, 0), tipos = {};
    rs.forEach((r) => r.pausas.forEach((p) => { tipos[p.tipo] = (tipos[p.tipo] || 0) + 1; }));
    out[ritmo] = { carreiras: n, anos, turnosMin: Math.min(...t), turnosMax: Math.max(...t), turnosSemDecisao: vazios,
      decisoesPorCarreira: Math.round((pausas / n) * 10) / 10, porTipo: tipos,
      eleitos: rs.filter((r) => r.estado.historico.some((h) => h.tipo === "eleicao" && h.personagemEleito)).length };
  }
  return out;
}
module.exports = { carreiraTurnos, lote, iniciar, politicaPadrao };
