/**
 * Lógica pura do servidor (sem SpreadsheetApp). Testada em tests/testes.html.
 * No Apps Script: arquivo "Logica".
 */
var L = (function () {
  var QUEM_VALIDOS = ["Vinicius", "Aline", "Daniel", "Cris", "Bia", "Valen"];
  var STATUS_VALIDOS = ["aberta", "feita"];

  function texto(v) { return v === null || v === undefined ? "" : String(v).trim(); }

  function linhaParaObjeto(cabecalho, linha) {
    var obj = {};
    for (var i = 0; i < cabecalho.length; i++) obj[texto(cabecalho[i])] = texto(linha[i]);
    return obj;
  }

  function linhaVazia(linha) {
    for (var i = 0; i < linha.length; i++) if (texto(linha[i]) !== "") return false;
    return true;
  }

  function linhasParaObjetos(valores) {
    if (!valores || valores.length < 2) return [];
    var cab = valores[0], out = [];
    for (var i = 1; i < valores.length; i++) {
      if (!linhaVazia(valores[i])) out.push(linhaParaObjeto(cab, valores[i]));
    }
    return out;
  }

  function doisDigitos(n) { return (n < 10 ? "0" : "") + n; }

  function normalizarData(v) {
    var s = texto(v), m;
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1] + "-" + m[2] + "-" + m[3];
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) {
      return m[3] + "-" + doisDigitos(+m[2]) + "-" + doisDigitos(+m[1]);
    }
    return "";
  }

  function lerConfig(valores) {
    var cfg = {};
    linhasParaObjetos(valores).forEach(function (l) { if (l.chave) cfg[l.chave] = l.valor; });
    return cfg;
  }

  function lerMarcos(txt) {
    return texto(txt).split("|").map(function (par) {
      var i = par.indexOf(";");
      if (i < 0) return null;
      var data = normalizarData(par.slice(0, i));
      var t = texto(par.slice(i + 1));
      return data && t ? { data: data, texto: t } : null;
    }).filter(Boolean).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
  }

  // Uma linha por link: "texto | https://..."; só https vira link
  function lerLinks(txt) {
    return texto(txt).split(/\n/).map(function (l) {
      var i = l.indexOf("|");
      if (i < 0) return null;
      var t = texto(l.slice(0, i)), u = texto(l.slice(i + 1));
      return t && /^https:\/\/\S+$/.test(u) ? { texto: t, url: u } : null;
    }).filter(Boolean);
  }

  // Aba blocos: uma linha por bloco do detalhe do dia (data, ordem, hora, fim, tipo, titulo, texto, link)
  var TIPOS_BLOCO = ["logistica", "atracao", "show", "refeicao", "pausa", "compras", "planob", "info"];
  function lerBlocos(valores) {
    var porData = {};
    linhasParaObjetos(valores).forEach(function (b) {
      var data = normalizarData(b.data), titulo = texto(b.titulo);
      if (!data || !titulo) return;
      var hora = /^\d{2}:\d{2}$/.test(texto(b.hora)) ? texto(b.hora) : "";
      var fim = /^\d{2}:\d{2}$/.test(texto(b.fim)) ? texto(b.fim) : "";
      var link = /^https:\/\/\S+$/.test(texto(b.link)) ? texto(b.link) : "";
      (porData[data] = porData[data] || []).push({
        ordem: +b.ordem || 999, hora: hora, fim: fim, tipo: TIPOS_BLOCO.indexOf(b.tipo) >= 0 ? b.tipo : "info",
        titulo: titulo, texto: texto(b.texto), link: link
      });
    });
    Object.keys(porData).forEach(function (d) {
      porData[d].sort(function (a, b) { return a.ordem - b.ordem; });
      porData[d].forEach(function (b) { delete b.ordem; });
    });
    return porData;
  }

  function montarPublico(abas, agoraIso) {
    var cfg = lerConfig(abas.config);
    var blocos = lerBlocos(abas.blocos);
    var roteiro = linhasParaObjetos(abas.roteiro).map(function (d) {
      return {
        data: normalizarData(d.data), titulo: d.titulo, tipo: d.tipo || "livre",
        horarios: d.horarios, notas: d.notas, restaurante: d.restaurante, links: lerLinks(d.links),
        blocos: blocos[normalizarData(d.data)] || []
      };
    }).filter(function (d) { return d.data && d.titulo; })
      .sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; });

    var pendencias = linhasParaObjetos(abas.pendencias).filter(function (p) {
      return p.id && p.item;
    }).map(function (p) {
      return {
        id: p.id, item: p.item, responsavel: p.responsavel, prazo: normalizarData(p.prazo),
        status: p.status === "feita" ? "feita" : "aberta", feita_por: p.feita_por, feita_em: p.feita_em
      };
    });

    return {
      ok: true, atualizadoEm: agoraIso,
      inicio: normalizarData(cfg.inicio), fim: normalizarData(cfg.fim),
      roteiro: roteiro, pendencias: pendencias, marcos: lerMarcos(cfg.marcos)
    };
  }

  function codigoConfere(esperado, recebido) {
    var e = texto(esperado).toLowerCase(), r = texto(recebido).toLowerCase();
    return e !== "" && e === r;
  }

  var ACOES_PESSOAIS = ["item_marcar", "item_novo", "item_apagar", "nota_salvar"];
  var LIMITES = { texto: 200, categoria: 40, nota: 5000 };

  function montarGrupo(abas) {
    var reservas = linhasParaObjetos(abas.reservas).filter(function (r) { return r.titulo; })
      .sort(function (a, b) { return (+a.ordem || 999) - (+b.ordem || 999); });
    var contatos = [];
    linhasParaObjetos(abas.config).forEach(function (l) {
      if (l.chave.indexOf("contato_") === 0 && l.valor) {
        contatos.push({ nome: l.chave.slice(8).replace(/_/g, " "), valor: l.valor });
      }
    });
    return { reservas: reservas, contatos: contatos };
  }

  function montarPrivado(abas, codigo) {
    var cfg = lerConfig(abas.config);
    if (!codigoConfere(cfg.codigo_grupo, codigo)) return { ok: false, erro: "codigo" };
    var g = montarGrupo(abas);
    return { ok: true, reservas: g.reservas, contatos: g.contatos };
  }

  function lerPessoas(valores) {
    return linhasParaObjetos(valores).filter(function (p) { return p.pessoa; }).map(function (p) {
      return { pessoa: p.pessoa, codigo: p.codigo, ve: texto(p.ve).split(",").map(texto).filter(Boolean) };
    });
  }

  function pessoaDoCodigo(pessoas, codigo) {
    for (var i = 0; i < pessoas.length; i++) if (codigoConfere(pessoas[i].codigo, codigo)) return pessoas[i];
    return null;
  }

  // Contra chute em massa: depois de LIMITE_FALHAS códigos errados numa janela de
  // JANELA_FALHAS_MIN minutos, o servidor recusa qualquer código até a janela vencer.
  var LIMITE_FALHAS = 10, JANELA_FALHAS_MIN = 30, JANELA_MS = JANELA_FALHAS_MIN * 60000;

  function lerFalhas(txt) {
    try {
      var e = JSON.parse(txt);
      return e && typeof e.inicio === "number" && typeof e.falhas === "number" ? { inicio: e.inicio, falhas: e.falhas } : null;
    } catch (x) { return null; }
  }

  function registrarFalha(estado, agora) {
    if (!estado || agora - estado.inicio >= JANELA_MS) return { inicio: agora, falhas: 1 };
    return { inicio: estado.inicio, falhas: estado.falhas + 1 };
  }

  function bloqueado(estado, agora) {
    return !!estado && agora - estado.inicio < JANELA_MS && estado.falhas >= LIMITE_FALHAS;
  }

  function minutosParaLiberar(estado, agora) {
    return Math.max(1, Math.ceil((estado.inicio + JANELA_MS - agora) / 60000));
  }

  // Código que abre alguma coisa (grupo ou pessoal). O site tenta a área pessoal antes da
  // do grupo, então o código do grupo recusado na pessoal não é erro de digitação.
  function codigoValido(abas, codigo) {
    return codigoConfere(lerConfig(abas.config).codigo_grupo, codigo) || !!pessoaDoCodigo(lerPessoas(abas.pessoas || []), codigo);
  }

  function marcadoComoFeito(v) { return ["sim", "x", "true", "1", "feito"].indexOf(texto(v).toLowerCase()) >= 0; }

  function itensDe(valores, pessoa) {
    return linhasParaObjetos(valores).filter(function (i) { return i.id && i.texto && i.pessoa === pessoa; })
      .map(function (i) {
        return { id: i.id, categoria: i.categoria || "Outros", texto: i.texto, feito: marcadoComoFeito(i.feito), ordem: +i.ordem || 0 };
      }).sort(function (a, b) { return a.ordem - b.ordem; });
  }

  function notaDe(valores, pessoa) {
    var n = linhasParaObjetos(valores).filter(function (l) { return l.pessoa === pessoa; })[0];
    return { texto: n ? n.texto : "", salvo_em: n ? n.salvo_em : "" };
  }

  function montarPessoal(abas, codigo) {
    var pessoas = lerPessoas(abas.pessoas);
    var eu = pessoaDoCodigo(pessoas, codigo);
    if (!eu) return { ok: false, erro: "codigo" };
    var nomes = pessoas.map(function (p) { return p.pessoa; });
    var visiveis = [eu.pessoa];
    eu.ve.forEach(function (n) { if (nomes.indexOf(n) >= 0 && visiveis.indexOf(n) < 0) visiveis.push(n); });
    var g = montarGrupo(abas);
    return {
      ok: true, eu: eu.pessoa, reservas: g.reservas, contatos: g.contatos,
      areas: visiveis.map(function (n) {
        return { pessoa: n, editavel: n === eu.pessoa, itens: itensDe(abas.itens, n), nota: notaDe(abas.notas, n) };
      })
    };
  }

  function validarGravacao(pessoas, itensLinhas, corpo) {
    var c = corpo || {};
    var eu = pessoaDoCodigo(pessoas, c.codigo);
    if (!eu) return { ok: false, erro: "codigo" };
    if (ACOES_PESSOAIS.indexOf(c.acao) < 0) return { ok: false, erro: "acao" };
    if (c.acao === "nota_salvar") {
      var nota = c.texto === undefined || c.texto === null ? "" : String(c.texto);
      if (nota.length > LIMITES.nota) return { ok: false, erro: "tamanho" };
      return { ok: true, pessoa: eu.pessoa, texto: nota };
    }
    if (c.acao === "item_novo") {
      var t = texto(c.texto), cat = texto(c.categoria) || "Outros";
      if (!t || t.length > LIMITES.texto || cat.length > LIMITES.categoria) return { ok: false, erro: "tamanho" };
      return { ok: true, pessoa: eu.pessoa, texto: t, categoria: cat };
    }
    var id = texto(c.id);
    if (!id) return { ok: false, erro: "id" };
    for (var i = 0; i < itensLinhas.length; i++) {
      if (itensLinhas[i].id === id) {
        if (itensLinhas[i].pessoa !== eu.pessoa) return { ok: false, erro: "permissao" };
        return { ok: true, pessoa: eu.pessoa, indice: i, feito: c.feito === true };
      }
    }
    return { ok: false, erro: "id" };
  }

  // setValues interpreta "=", "+", "-" e "@" no início como fórmula mesmo com formato texto
  function protegerTexto(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }

  function proximaOrdem(itensLinhas, pessoa) {
    var max = 0;
    itensLinhas.forEach(function (i) { if (i.pessoa === pessoa && +i.ordem > max) max = +i.ordem; });
    return max + 1;
  }

  function validarMarcacao(pendencias, id, status, quem) {
    if (STATUS_VALIDOS.indexOf(status) < 0) return { ok: false, erro: "status" };
    if (QUEM_VALIDOS.indexOf(quem) < 0) return { ok: false, erro: "quem" };
    var alvo = texto(id);
    if (!alvo) return { ok: false, erro: "id" };
    for (var i = 0; i < pendencias.length; i++) {
      if (pendencias[i].id === alvo) return { ok: true, indice: i };
    }
    return { ok: false, erro: "id" };
  }

  return {
    QUEM_VALIDOS: QUEM_VALIDOS,
    linhaParaObjeto: linhaParaObjeto, linhasParaObjetos: linhasParaObjetos,
    normalizarData: normalizarData, montarPublico: montarPublico, lerLinks: lerLinks, lerBlocos: lerBlocos,
    montarPrivado: montarPrivado, validarMarcacao: validarMarcacao,
    lerPessoas: lerPessoas, montarPessoal: montarPessoal, validarGravacao: validarGravacao, proximaOrdem: proximaOrdem, protegerTexto: protegerTexto,
    LIMITE_FALHAS: LIMITE_FALHAS, JANELA_FALHAS_MIN: JANELA_FALHAS_MIN,
    lerFalhas: lerFalhas, registrarFalha: registrarFalha, bloqueado: bloqueado, minutosParaLiberar: minutosParaLiberar, codigoValido: codigoValido
  };
})();
