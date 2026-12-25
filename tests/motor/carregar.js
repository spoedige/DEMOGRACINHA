// Carrega o motor de public/classico.html (bloco <script id="motor">) num contexto isolado, sem DOM.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const HTML = path.join(__dirname, "..", "..", "public", "classico.html");

function carregarMotor() {
  const html = fs.readFileSync(HTML, "utf8");
  const m = html.match(/<script id="motor">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("bloco do motor não encontrado em public/classico.html");
  const ctx = vm.createContext({});
  vm.runInContext("Math.random = function () { throw new Error('Math.random proibido no motor'); };", ctx);
  vm.runInContext(m[1] + "\n;globalThis.Motor = Motor;", ctx, { filename: "classico.html#motor" });
  return { Motor: ctx.Motor, codigo: m[1] };
}

// Objetos vêm de outro realm: comparar pela forma JSON.
const plano = (x) => JSON.parse(JSON.stringify(x));

// D92-C: testes de fluxo que não tratam acontecimentos do mundo os bloqueiam marcando as oito famílias como recentes.
const FAMILIAS = ["imprensa", "partido", "territorio", "relacoes", "conjuntura", "oportunidade", "vidaPublica", "eleitoral"];
function mundoQuieto(e) { FAMILIAS.forEach((f) => { if (!e.eventosRecentes[f]) e.eventosRecentes[f] = { ano: e.tempo.ano, janela: e.tempo.janela }; }); return e; }

module.exports = { carregarMotor, plano, mundoQuieto };
