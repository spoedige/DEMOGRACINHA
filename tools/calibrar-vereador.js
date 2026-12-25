"use strict";
// D93: taxa de eleição para vereador num município pequeno, por Cacife e Papel (calibrar). Fixa o estado na janela de
// candidaturas de 2028 e varia só a semente da eleição. Uso: node tools/calibrar-vereador.js [--n 200] [--mun 2409100]
const { contexto } = require("./lote.js");
const copia = (x) => JSON.parse(JSON.stringify(x));

// Relações de cada Papel (média das quatro e direção do partido); Protagonista exige direção forte (calibrar)
const PAPEL = { isolado: [0.15, 0.1], coadjuvante: [0.3, 0.3], aliadoForte: [0.44, 0.45], protagonista: [0.56, 0.65] };

function base(ctx, munId, partido, origem) {
  const { Motor: M, dados, cfg, reg } = ctx;
  dados.momentos = ctx.cat.momentos;
  if (!dados.trocaPartido) dados.trocaPartido = Object.assign({}, ctx.troca.trocaPartido, { partidos: reg.partidos.map((x) => x.id), municipios: [] });
  const mun = ctx.mun.filter((m) => m.id === munId)[0];
  const top = partido;
  const cen = copia(ctx.car); delete cen.eleicoes; cen.semente = "v1-CAL-BASE"; cen.ritmo = "intenso";
  const org = ctx.orig.origens.filter((o) => o.id === origem)[0];
  cen.inicio = M.Origens.inicio(ctx.car.inicio, org, mun.id, mun.uf, top, mun.eleitorado, ctx.orig.escalaPorte);
  cen.inicio.personagem.ambicao = ["legislativo"];
  let e = M.Turno.definirRitmo(M.Carreira.criar({}, cen, null).resultado, "normal");
  const cache = {}, opcoes = { opcoesEleicao: (c) => M.Distribuicoes.opcoesDoCenario(c) };
  const preparar = (x) => {
    const p = x.personagem, k = x.tempo.ano;
    cache[k] = cache[k] || M.Modelos.doAno(x.tempo.ano, ctx.base(p.ufAtual), ctx.br, reg, cfg, p.municipioLocal, p.ufAtual);
    dados.modelosDisputa = { [k]: cache[k] };
    dados.governos = M.Turno.governosReais(ctx.base(p.ufAtual), ctx.br, reg, p.municipioLocal); dados.forcaMunicipal = M.Turno.forcaReal(ctx.base(p.ufAtual), p.municipioLocal);
  };
  return { e, opcoes, preparar, mun };
}
// segue com escolhas neutras; em 2028 J3 devolve o estado da janela de candidaturas
function rodar(ctx, b, e, dec, parar) {
  const M = ctx.Motor;
  for (let g = 0; g < 400; g++) {
    const r = M.Turno.seguir(e, ctx.dados, { opcoes: b.opcoes, preparar: b.preparar, decisoes: dec });
    e = r.estado; dec = r.decisoes || {}; const p = r.pausa, tu = dec.turno = dec.turno || {};
    const s = parar(e, p, dec); if (s) return s;
    if (p.tipo === "fim") return null;
    if (p.tipo === "fimTurno") continue;
    if (p.tipo === "cronica" || p.tipo === "momento") { const o = p.momento.opcoes.filter((x) => x.segura)[0] || p.momento.opcoes[0]; e = M.Turno.resolver(e, ctx.dados, p.momento.id, o.id).estado; }
    else if (p.tipo === "rotina") { dec.carta = p.segura; tu.rotina = true; }
    else if (p.tipo === "evento") { dec.eventos[p.pendencia.id] = p.pendencia.opcoes[0].id; tu.rotina = true; }
    else if (p.tipo === "desincompatibilizacao") dec.desincompatibilizacao = "sair";
    else if (p.tipo === "janelaPartidaria") tu.ficarPartido = true;
    else if (p.tipo === "nomeacao") tu.recusouConvite = true;
    else if (p.tipo === "candidatura" || p.tipo === "alternativa") {
      const o = p.ofertas.filter((x) => x.cargo === "VEREADOR")[0];
      dec[p.tipo] = o ? o.id : "naoConcorrer";
    }
  }
  return null;
}
function ajustar(M, e, alvo, papel) {
  const [med, cup] = PAPEL[papel], r = e.relacoes;
  r.cupula = cup; r.credibilidade = Math.max(0.26, med); r.bancada = r.executivo = Math.max(0, (4 * med - cup - r.credibilidade) / 2);
  // indicadores como o jogo os deixou em 2028 (Cacife alto vem de relações, cargo e fatos recentes, não de voto pronto);
  // acima do natural, a diferença entra como fato recente; abaixo, os indicadores encolhem na mesma proporção
  const p = e.personagem, i = e.indicadores.local, b = e.base.municipios[p.municipioLocal];
  const c0 = M.Turno.cacife(e).total;
  if (alvo >= c0) { e.historico.push({ ano: e.tempo.ano, janela: e.tempo.janela, tipo: "momento", momentoId: "calibracao", opcaoId: "calibracao", bom: null, cacife: alvo - c0 }); return M.Turno.cacife(e).total; }
  const i0 = { n: i.notoriedade, p: i.popularidade, r: i.rejeicao, f: b ? b.forca : 0 };
  let lo = 0, hi = 1;
  for (let k = 0; k < 30; k++) {
    const s = (lo + hi) / 2; i.notoriedade = i0.n * s; i.popularidade = i0.p * s; i.rejeicao = i0.r * s; if (b) b.forca = i0.f * s;
    if (M.Turno.cacife(e).total < alvo) lo = s; else hi = s;
  }
  return M.Turno.cacife(e).total;
}
// Amostra: cada partido com voto para vereador no município em 2024 e cada origem, em rodízio pela simulação
function calibrar(Motor, n, munId) {
  const ctx = contexto(Motor), M = Motor, mun = ctx.mun.filter((m) => m.id === munId)[0];
  const v = ctx.base(mun.uf).municipios[munId].votos.VEREADOR, partidos = Object.keys(v).filter((k) => v[k] > 0).sort();
  const combos = [];
  partidos.forEach((pt) => ctx.orig.origens.forEach((o) => combos.push([pt, o.id])));
  const bases = combos.map(([pt, o]) => {
    const b = base(ctx, munId, pt, o);
    const j3 = rodar(ctx, b, b.e, {}, (e, p) => e.tempo.ano === 2028 && p.tipo === "candidatura" ? { e, dec: {} } : e.tempo.ano > 2028 ? { e: null } : null);
    return j3 && j3.e ? { b, j3 } : null;
  }).filter(Boolean);
  const out = {};
  for (const c of [18, 25, 35, 45, 55]) for (const papel of Object.keys(PAPEL)) {
    let el = 0, disp = 0, soma = 0, paps = {};
    for (let i = 0; i < n; i++) {
      const { b, j3 } = bases[i % bases.length], e = copia(j3.e); e.semente = "v1-CAL-" + c + papel + i;
      soma += ajustar(M, e, c, papel); const pp = M.Turno.papel(e); paps[pp] = (paps[pp] || 0) + 1;
      const res = rodar(ctx, b, e, {}, (x) => { const h = x.historico.filter((y) => y.tipo === "eleicao" && y.ano === 2028 && y.votos !== null && y.votos !== undefined)[0]; return h ? { h } : x.tempo.ano > 2028 ? { h: null } : null; });
      if (res && res.h) { disp++; if (res.h.personagemEleito) el++; }
    }
    out[c + "|" + papel] = { cacifeMedio: Math.round(soma / n), papel: paps, disputou: disp, eleito: el, taxa: Math.round((1000 * el) / n) / 10 };
  }
  return { amostra: bases.length + " estados (" + partidos.join(", ") + " x origens)", out };
}
module.exports = { calibrar, base, rodar };
if (require.main === module) {
  const a = process.argv, arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const fs = require("fs"), html = fs.readFileSync(__dirname + "/../public/classico.html", "utf8"), vm = require("vm");
  const ctxv = vm.createContext({}); vm.runInContext(html.match(/<script id="motor">([\s\S]*?)<\/script>/)[1] + ";globalThis.Motor=Motor;", ctxv);
  if (a.includes("--sem-apoio")) Object.keys(ctxv.Motor.Turno.APOIO).forEach((k) => { ctxv.Motor.Turno.APOIO[k] = 0; });
  const r = calibrar(ctxv.Motor, +arg("--n", 200), arg("--mun", "2409100"));
  console.log(r.amostra);
  for (const [k, v] of Object.entries(r.out)) console.log(k.padEnd(18), JSON.stringify(v));
}
