/**
 * Lógica pura do site (sem DOM, sem rede). Testada em tests/testes.html.
 * Datas sempre como texto AAAA-MM-DD; aritmética em UTC para não sofrer com fuso.
 */
var S = (function () {
  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var DIA_MS = 86400000;

  function paraUtc(iso) {
    var p = iso.split("-");
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }

  function diasAte(deIso, ateIso) {
    return Math.round((paraUtc(ateIso) - paraUtc(deIso)) / DIA_MS);
  }

  function estadoViagem(hojeIso, inicio, fim) {
    if (hojeIso < inicio) return "antes";
    if (hojeIso > fim) return "depois";
    return "durante";
  }

  function diaDaViagem(hojeIso, inicio) { return diasAte(inicio, hojeIso) + 1; }

  function somarDias(iso, n) {
    return new Date(paraUtc(iso) + n * DIA_MS).toISOString().slice(0, 10);
  }

  function ordenarPendencias(lista) {
    var abertas = [], feitas = [];
    lista.forEach(function (p) { (p.status === "feita" ? feitas : abertas).push(p); });
    abertas.sort(function (a, b) {
      if (!a.prazo && !b.prazo) return 0;
      if (!a.prazo) return 1;
      if (!b.prazo) return -1;
      return a.prazo < b.prazo ? -1 : a.prazo > b.prazo ? 1 : 0;
    });
    feitas.sort(function (a, b) { return (b.feita_em || "") < (a.feita_em || "") ? -1 : 1; });
    return { abertas: abertas, feitas: feitas };
  }

  function proximoMarco(marcos, hojeIso) {
    var futuros = marcos.filter(function (m) { return m.data >= hojeIso; })
      .sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return futuros.length ? futuros[0] : null;
  }

  var FAMILIA = { Vinicius: "Vinicius", Aline: "Vinicius", Daniel: "Daniel", Cris: "Daniel", Bia: "Daniel", Valen: "Daniel" };

  function familiaDe(quem) { return FAMILIA[quem] || ""; }

  // Pendências da família de quem (responsável = chefe da família ou Ambos); sem quem, todas
  function filtrarPendencias(lista, quem) {
    var f = familiaDe(quem);
    if (!f) return lista.slice();
    return lista.filter(function (p) { return p.responsavel === f || p.responsavel === "Ambos"; });
  }

  // Data mais próxima entre marcos e prazos de pendências abertas
  function proximaData(marcos, pendencias, hojeIso) {
    var cands = marcos.filter(function (m) { return m.data >= hojeIso; })
      .map(function (m) { return { data: m.data, texto: m.texto, pendencia: false }; })
      .concat(pendencias.filter(function (p) { return p.status !== "feita" && p.prazo && p.prazo >= hojeIso; })
        .map(function (p) { return { data: p.prazo, texto: separarHistorico(p.item).item, pendencia: true }; }));
    cands.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; });
    return cands.length ? cands[0] : null;
  }

  function formatarData(iso) {
    if (!iso) return "";
    var d = new Date(paraUtc(iso));
    var p = iso.split("-");
    return DIAS[d.getUTCDay()] + ", " + p[2] + "/" + p[1];
  }

  function hojeIso(agora, fuso) {
    // en-CA formata como AAAA-MM-DD
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit"
    }).format(agora);
  }

  function agruparItens(itens) {
    var grupos = [], porNome = {};
    (itens || []).slice().sort(function (a, b) { return a.ordem - b.ordem; }).forEach(function (i) {
      var g = porNome[i.categoria];
      if (!g) { g = porNome[i.categoria] = { categoria: i.categoria, itens: [], feitos: 0 }; grupos.push(g); }
      g.itens.push(i);
      if (i.feito) g.feitos++;
    });
    return grupos;
  }

  // ---------- Aba Celular ----------
  function pessoaCelular(celular, pessoaId) {
    return (celular.pessoas || []).filter(function (p) { return p.id === pessoaId; })[0] || null;
  }

  // Seções da lista de uma pessoa: grupos na ordem de celular.grupos, só os que têm itens.
  function secoesCelular(celular, pessoaId, sistema, feitos) {
    var p = pessoaCelular(celular, pessoaId);
    if (!p) return [];
    var feito = {};
    (feitos || []).forEach(function (id) { feito[id] = true; });
    var porGrupo = {};
    p.tarefas.forEach(function (id) {
      var t = celular.tarefas[id];
      if (!t) return;
      (porGrupo[t.grupo] = porGrupo[t.grupo] || []).push({
        id: id, titulo: t.titulo, prazo: t.prazo || "",
        passos: (Array.isArray(t.passos) ? t.passos : (t.passos || {})[sistema] || []).slice(),
        imagens: (t.imagens || []).filter(function (i) { return !i.sistema || i.sistema === sistema; }),
        links: (t.links || []).filter(function (l) { return !l.sistema || l.sistema === sistema; }),
        depois: t.depois || "", botao: t.botao || "",
        feito: !!feito[id], bloqueado: !!(t.dependeDe && !feito[t.dependeDe])
      });
    });
    return celular.grupos.filter(function (g) { return porGrupo[g[0]]; })
      .map(function (g) { return { id: g[0], titulo: g[1], itens: porGrupo[g[0]] }; });
  }

  // Marcações salvas no aparelho; sem nada válido salvo, começa pelas tarefas já feitas da pessoa.
  function feitosIniciais(celular, pessoaId, salvo) {
    if (Array.isArray(salvo)) return salvo.slice();
    var p = pessoaCelular(celular, pessoaId);
    return p ? (p.feitas || []).slice() : [];
  }

  // Telefones do grupo vindos da Restrita (config contato_celular_<Nome>), sem a própria pessoa.
  function contatosGrupo(contatos, eu) {
    var euMin = String(eu || "").toLowerCase();
    return (contatos || []).filter(function (c) { return /^celular /.test(c.nome || ""); })
      .map(function (c) { return { nome: c.nome.slice(8).trim(), tel: "+" + String(c.valor || "").replace(/\D/g, "") }; })
      .filter(function (c) { return c.tel.length >= 13 && c.nome.toLowerCase() !== euMin; })
      .sort(function (a, b) { return a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0; });
  }

  // "#celular-daniel" abre direto a lista do Daniel (link para mandar a cada pessoa).
  function pessoaDaRota(hash, ids) {
    var m = String(hash || "").match(/^#celular-([a-z]+)$/);
    return m && ids.indexOf(m[1]) >= 0 ? m[1] : null;
  }

  function quandoFalta(n) { return n === 0 ? "hoje" : n === 1 ? "amanhã" : "em " + n + " dias"; }

  // Notas longas viram frases curtas para ler de pé no parque. Abreviação ("Jr. Day") não quebra.
  var ABREVIACOES = ["Jr", "Sr", "Sra", "Dr", "Dra", "St", "Mt", "Mr", "Mrs", "vs", "ex", "aprox", "obs"];
  function frases(texto) {
    var out = [];
    String(texto || "").split("\n").forEach(function (linha) {
      var re = /[.!?]\s+(?=[A-ZÀ-Ý0-9"“(])/g, m, ini = 0;
      while ((m = re.exec(linha))) {
        var palavra = (linha.slice(ini, m.index).match(/(\S+)$/) || ["", ""])[1].replace(/^\(/, "");
        if (m[0].charAt(0) === "." && ABREVIACOES.indexOf(palavra) >= 0) continue;
        out.push(linha.slice(ini, m.index + 1).trim());
        ini = m.index + m[0].length;
      }
      var resto = linha.slice(ini).trim();
      if (resto) out.push(resto);
    });
    return out.filter(Boolean);
  }

  // "Checado 04/12: ..." e parecidos no texto da pendência são andamento, não a tarefa.
  var MARCA_HISTORICO = /\s+(?=(?:Atualiza(?:ção|do|da)|Checad[oa]|Conferid[oa]|Feit[oa](?: em parte)?|Resposta|Decidid[oa]) \d{1,2}\/\d{1,2}:)/;
  function separarHistorico(texto) {
    var partes = String(texto || "").trim().split(MARCA_HISTORICO);
    return { item: partes[0], historico: partes.slice(1) };
  }

  function siteDoLink(url) {
    var m = String(url || "").match(/^https?:\/\/(?:www\.)?([^\/?#:]+)/i);
    return m ? m[1].toLowerCase() : "";
  }

  // Semanas do preparo que já acabaram vão para "já passaram"; se todas acabaram, mostra todas.
  function dividirSemanas(semanas, hojeIso) {
    var passadas = [], restantes = [];
    semanas.forEach(function (w, i) { (diasAte(w[0], hojeIso) >= 7 ? passadas : restantes).push(i); });
    return restantes.length ? { passadas: passadas, restantes: restantes } : { passadas: [], restantes: passadas };
  }

  // Resposta "bloqueado" do Apps Script: muitos códigos errados seguidos.
  function textoTravado(minutos) {
    var quanto = minutos === 1 ? "1 minuto" : minutos > 1 ? minutos + " minutos" : "alguns minutos";
    return "Muitas tentativas com código errado. Por segurança, a área restrita volta a abrir em " + quanto + ".";
  }

  function vcf(lista) {
    return (lista || []).map(function (c) {
      return ["BEGIN:VCARD", "VERSION:3.0", "FN:" + c.nome, "N:;" + c.nome + ";;;", "TEL;TYPE=CELL:" + c.tel, "END:VCARD"].join("\r\n") + "\r\n";
    }).join("");
  }

  return {
    textoTravado: textoTravado, quandoFalta: quandoFalta, frases: frases, separarHistorico: separarHistorico, siteDoLink: siteDoLink, dividirSemanas: dividirSemanas, secoesCelular: secoesCelular, feitosIniciais: feitosIniciais, contatosGrupo: contatosGrupo, vcf: vcf, pessoaDaRota: pessoaDaRota,
    diasAte: diasAte, estadoViagem: estadoViagem, diaDaViagem: diaDaViagem,
    somarDias: somarDias, ordenarPendencias: ordenarPendencias,
    proximoMarco: proximoMarco, formatarData: formatarData, hojeIso: hojeIso,
    agruparItens: agruparItens, familiaDe: familiaDe, filtrarPendencias: filtrarPendencias, proximaData: proximaData
  };
})();
