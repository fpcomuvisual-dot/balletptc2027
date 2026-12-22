/**
 * ==========================================================================
 * GERADOR AUTOMÁTICO + API DO DASHBOARD + CONTROLE DE VAGAS (10/TURMA)
 * BALLET PTC 2027 · Paraguaçu Tênis Clube
 * ==========================================================================
 *
 * ATENÇÃO:
 * - Os 2 Google Forms e a Planilha já foram criados!
 * - NÃO execute criarFormulariosBalletPTC2027() novamente (para não duplicar).
 * - Ao atualizar doGet(e), basta salvar (Ctrl+S) e implantar "Nova versão".
 *
 * ENDPOINTS:
 * 1) GET /exec                                           -> contagem anônima pública por turma
 * 2) GET /exec?action=dashboard&pin=ptc2027              -> dados completos para professora.html
 * 3) GET /exec?action=atualizarStatus&pin=ptc2027&...    -> promover da espera / marcar desistência
 */

const DASHBOARD_PIN = "ptc2027";
const LIMITE_POR_TURMA = 10;

const TURMA_IDS = [
  "baby-manha",
  "baby-1-tarde",
  "baby-2-tarde",
  "prep-1-iniciante",
  "prep-1-avancado",
  "prep-1-manha"
];

const ALL_TURMA_IDS = [
  "baby-manha",
  "baby-1-tarde",
  "baby-2-tarde",
  "prep-1-iniciante",
  "prep-1-avancado",
  "prep-1-manha",
  "prep-2-ponta"
];

function criarFormulariosBalletPTC2027() {
  const ss = SpreadsheetApp.create("Respostas Ballet PTC 2027");
  PropertiesService.getScriptProperties().setProperty("SPREADSHEET_ID", ss.getId());

  const camposRematricula = [
    { key: "protocolo", title: "Protocolo", tipo: "short" },
    { key: "dataEnvio", title: "Data de Envio", tipo: "short" },
    { key: "turmaAnterior", title: "Turma Anterior", tipo: "short" },
    { key: "tempoBallet", title: "Tempo de Ballet", tipo: "short" },
    { key: "turma2027", title: "Turma 2027", tipo: "short" },
    { key: "nomeAluno", title: "Nome do(a) Aluno(a)", tipo: "short" },
    { key: "dataNascimento", title: "Data de Nascimento", tipo: "short" },
    { key: "idade", title: "Idade", tipo: "short" },
    { key: "cpfAluno", title: "CPF do(a) Aluno(a)", tipo: "short" },
    { key: "endereco", title: "Endereço", tipo: "short" },
    { key: "responsavelPrincipal", title: "Responsável Principal e Contatos", tipo: "short" },
    { key: "contatoSecundario", title: "Contato Secundário", tipo: "short" },
    { key: "atualizacaoSaude", title: "Atualização de Saúde", tipo: "paragraph" },
    { key: "aceiteTermos", title: "Aceite dos Termos (Disposições + Imagem)", tipo: "short" },
    { key: "assinaturaStatus", title: "Status da Assinatura Digital", tipo: "short" }
  ];

  const formRematricula = criarFormPublico(
    "Rematrícula — Ballet PTC 2027",
    "Respostas recebidas pela landing page de Rematrícula do Ballet PTC 2027.",
    ss.getId()
  );
  const itensRematricula = adicionarCampos(formRematricula, camposRematricula);
  const configRematricula = extrairConfiguracao(formRematricula, itensRematricula);

  const camposMatricula = [
    { key: "protocolo", title: "Protocolo", tipo: "short" },
    { key: "statusVaga", title: "Status da Vaga", tipo: "short" },
    { key: "dataEnvio", title: "Data de Envio", tipo: "short" },
    { key: "turma", title: "Turma 2027", tipo: "short" },
    { key: "nomeAluno", title: "Nome do(a) Aluno(a)", tipo: "short" },
    { key: "sexo", title: "Sexo", tipo: "short" },
    { key: "dataNascimento", title: "Data de Nascimento", tipo: "short" },
    { key: "idade", title: "Idade", tipo: "short" },
    { key: "cpfAluno", title: "CPF do(a) Aluno(a)", tipo: "short" },
    { key: "endereco", title: "Endereço", tipo: "short" },
    { key: "historicoBallet", title: "Histórico no Ballet", tipo: "short" },
    { key: "maeEDados", title: "Dados da Mãe", tipo: "short" },
    { key: "paiEDados", title: "Dados do Pai", tipo: "short" },
    { key: "emailResponsavel", title: "E-mail Principal / Título PTC", tipo: "short" },
    { key: "anamneseHistorico", title: "Anamnese — Identificação e Histórico", tipo: "paragraph" },
    { key: "anamneseDiagnosticos", title: "Anamnese — Problemas Diagnosticados", tipo: "paragraph" },
    { key: "anamneseSintomas", title: "Anamnese — Sintomas", tipo: "paragraph" },
    { key: "anamneseRestricoesObjetivos", title: "Anamnese — Alergias, Lesões, Restrições e Objetivos", tipo: "paragraph" },
    { key: "aceiteTermos", title: "Aceite dos Termos (Disposições + Imagem)", tipo: "short" },
    { key: "assinaturaStatus", title: "Status da Assinatura Digital", tipo: "short" }
  ];

  const formMatricula = criarFormPublico(
    "Nova Matrícula — Ballet PTC 2027",
    "Respostas recebidas pela landing page de Nova Matrícula (10 vagas/turma + Lista de Espera) do Ballet PTC 2027.",
    ss.getId()
  );
  const itensMatricula = adicionarCampos(formMatricula, camposMatricula);
  const configMatricula = extrairConfiguracao(formMatricula, itensMatricula);

  const blocoConfig = {
    rematricula: configRematricula,
    matricula: configMatricula
  };

  Logger.log("Planilha Google (respostas): " + ss.getUrl());
  Logger.log("Editar Form Rematrícula:     " + formRematricula.getEditUrl());
  Logger.log("Editar Form Nova Matrícula:  " + formMatricula.getEditUrl());
  Logger.log("GOOGLE_FORMS: " + JSON.stringify(blocoConfig, null, 2));
}

function criarFormPublico(titulo, descricao, spreadsheetId) {
  const form = FormApp.create(titulo);
  form.setDescription(descricao);
  form.setAcceptingResponses(true);
  try { form.setRequireLogin(false); } catch (e) {}
  try { form.setLimitOneResponsePerUser(false); } catch (e) {}
  try { form.setCollectEmail(false); } catch (e) {}
  form.setDestination(FormApp.DestinationType.SPREADSHEET, spreadsheetId);
  return form;
}

function adicionarCampos(form, campos) {
  return campos.map(function (c) {
    const item = c.tipo === "paragraph"
      ? form.addParagraphTextItem()
      : form.addTextItem();
    item.setTitle(c.title).setRequired(false);
    return { key: c.key, item: item };
  });
}

function extrairConfiguracao(form, itens) {
  const formResponse = form.createResponse();
  itens.forEach(function (obj) {
    formResponse.withItemResponse(obj.item.createResponse("KEY__" + obj.key));
  });

  const prefilledUrl = decodeURIComponent(formResponse.toPrefilledUrl());
  const entries = {};
  itens.forEach(function (obj) {
    entries[obj.key] = "";
  });

  const regex = /(entry\.\d+)=KEY__([A-Za-z0-9_]+)/g;
  let match;
  while ((match = regex.exec(prefilledUrl)) !== null) {
    entries[match[2]] = match[1];
  }

  const publishedUrl = form.getPublishedUrl();
  const actionUrl = publishedUrl.replace(/\/viewform.*$/, "/formResponse");
  return { actionUrl: actionUrl, entries: entries };
}

/* ==========================================================================
   HELPERS DO DASHBOARD & API
   ========================================================================== */

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSpreadsheet() {
  const ssId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  return ssId ? SpreadsheetApp.openById(ssId) : SpreadsheetApp.getActiveSpreadsheet();
}

function findHeaderCol(headers, terms) {
  for (let i = 0; i < headers.length; i++) {
    const h = headers[i];
    for (let t = 0; t < terms.length; t++) {
      if (h.indexOf(terms[t]) !== -1) return i;
    }
  }
  return -1;
}

function detectTurmaId(turmaText) {
  const t = String(turmaText || "").toLowerCase();
  for (let i = 0; i < ALL_TURMA_IDS.length; i++) {
    const id = ALL_TURMA_IDS[i];
    if (t.indexOf("[" + id + "]") !== -1 || t.indexOf(id) !== -1) return id;
  }
  if (t.indexOf("preparatório 2") !== -1 || t.indexOf("preparatorio 2") !== -1 || t.indexOf("ponta") !== -1) return "prep-2-ponta";
  if (t.indexOf("preparatório 1") !== -1 || t.indexOf("preparatorio 1") !== -1) {
    if (t.indexOf("manhã") !== -1 || t.indexOf("manha") !== -1 || t.indexOf("09h") !== -1) return "prep-1-manha";
    if (t.indexOf("avançado") !== -1 || t.indexOf("avancado") !== -1) return "prep-1-avancado";
    return "prep-1-iniciante";
  }
  if (t.indexOf("baby") !== -1) {
    if (t.indexOf("manhã") !== -1 || t.indexOf("manha") !== -1 || t.indexOf("10h") !== -1) return "baby-manha";
    if (t.indexOf("2") !== -1) return "baby-2-tarde";
    return "baby-1-tarde";
  }
  return "";
}

function extractPhoneDigits(text) {
  const str = String(text || "");
  const m = str.match(/\(?\d{2}\)?\s*9?\d{4}[-\s]?\d{4}/);
  if (!m) return "";
  let d = m[0].replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) d = "55" + d;
  return d;
}

function analyzeHealth(anamnese, origem) {
  const tags = [];
  if (origem === "rematricula") {
    const att = String(anamnese.atualizacaoSaude || "").trim();
    if (att && att.toUpperCase().indexOf("ALTEROU SAÚDE: SIM") !== -1) {
      tags.push("Saúde atualizada");
      if (/alergias:\s*(?!—|não|nao|nenhum)\S/i.test(att)) tags.push("Alergia");
      if (/restrições\/lesões:\s*(?!—|não|nao|nenhum)\S/i.test(att)) tags.push("Restrição/Lesão");
      if (/medicamentos:\s*(?!—|não|nao|nenhum)\S/i.test(att)) tags.push("Medicamento");
    }
    return { temAlertaSaude: tags.length > 0, alertasTags: tags };
  }

  const diag = String(anamnese.diagnosticos || "").trim();
  if (diag && diag.toLowerCase().indexOf("nenhum problema") === -1) {
    diag.split(",").forEach(function (part) {
      const clean = part.trim();
      if (clean) tags.push(clean.length > 26 ? clean.slice(0, 24) + "…" : clean);
    });
  }

  const rest = String(anamnese.restricoesObjetivos || "");
  if (/alergia:\s*(?!não|nao|—)\S/i.test(rest)) tags.push("Alergia");
  if (/acidente\/lesão:\s*(?!não|nao|—)\S/i.test(rest)) tags.push("Lesão");
  if (/restrição física:\s*(?!não|nao|—)\S/i.test(rest)) tags.push("Restrição física");

  const hist = String(anamnese.historico || "");
  if (/cirurgia:\s*(?!não|nao|—)\S/i.test(hist)) tags.push("Cirurgia");
  if (/medicamentos:\s*(?!—|nenhum|não|nao)\S/i.test(hist)) tags.push("Medicamento");

  const sint = String(anamnese.sintomas || "");
  if (/:\s*(sempre|às vezes)/i.test(sint)) tags.push("Sintomas relatados");

  // Limita a 4 tags únicas para o card ficar limpo
  const unique = [];
  tags.forEach(function (t) {
    if (unique.indexOf(t) === -1) unique.push(t);
  });
  return { temAlertaSaude: unique.length > 0, alertasTags: unique.slice(0, 5) };
}

function normalizeEmailFromText(emailCol, maeCol) {
  const e = String(emailCol || "").split("|")[0].trim();
  if (e && e.indexOf("@") !== -1) return e;
  const m = String(maeCol || "").match(/[^\s|]+@[^\s|]+\.[^\s|]+/);
  return m ? m[0] : "";
}

function buildPublicCounts(ss) {
  const counts = {};
  TURMA_IDS.forEach(function (id) { counts[id] = 0; });

  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    const sh = sheets[i];
    if (sh.getLastRow() < 2) continue;
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(function (h) { return String(h || "").toLowerCase(); });
    const turmaCol = findHeaderCol(headers, ["turma 2027", "turma"]);
    const statusCol = findHeaderCol(headers, ["status da vaga"]);
    if (turmaCol < 0 || statusCol < 0) continue;

    const values = sh.getDataRange().getValues();
    for (let r = 1; r < values.length; r++) {
      const statusText = String(values[r][statusCol] || "").toUpperCase();
      if (
        statusText.indexOf("CANCELAD") !== -1 ||
        statusText.indexOf("DESIST") !== -1 ||
        statusText.indexOf("LISTA DE ESPERA") !== -1
      ) {
        continue;
      }
      const tid = detectTurmaId(values[r][turmaCol]);
      if (tid && counts[tid] !== undefined) counts[tid] += 1;
    }
    break;
  }
  return counts;
}

function buildDashboardData(ss) {
  const registros = [];
  const contagem = {};
  const porTurma = {};

  TURMA_IDS.forEach(function (id) { contagem[id] = 0; });
  ALL_TURMA_IDS.forEach(function (id) {
    porTurma[id] = { novas: 0, rematriculas: 0, espera: 0, desistencias: 0, saude: 0 };
  });

  const sheets = ss.getSheets();
  sheets.forEach(function (sh) {
    if (sh.getLastRow() < 2) return;
    const values = sh.getDataRange().getValues();
    const headers = values[0].map(function (h) { return String(h || "").toLowerCase(); });

    const isMatricula = findHeaderCol(headers, ["status da vaga"]) >= 0;
    const isRematricula = !isMatricula && (
      findHeaderCol(headers, ["turma anterior"]) >= 0 ||
      findHeaderCol(headers, ["atualização de saúde", "atualizacao de saude"]) >= 0
    );

    if (!isMatricula && !isRematricula) return;

    const col = function (terms) { return findHeaderCol(headers, terms); };
    const val = function (row, idx) { return idx >= 0 && row[idx] !== undefined && row[idx] !== null ? String(row[idx]).trim() : ""; };

    const cProt = col(["protocolo"]);
    const cStatus = col(["status da vaga"]);
    const cData = col(["data de envio"]);
    const cTurma = col(["turma 2027", "turma"]);
    const cTurmaAnt = col(["turma anterior"]);
    const cTempo = col(["tempo de ballet"]);
    const cNome = col(["nome do(a) aluno(a)", "nome do aluno"]);
    const cSexo = col(["sexo"]);
    const cNasc = col(["data de nascimento"]);
    const cIdade = col(["idade"]);
    const cCpf = col(["cpf"]);
    const cEnd = col(["endereço", "endereco"]);
    const cHistBallet = col(["histórico no ballet", "historico no ballet"]);
    const cMae = col(["dados da mãe", "dados da mae"]);
    const cPai = col(["dados do pai"]);
    const cResp = col(["responsável principal", "responsavel principal"]);
    const cCont2 = col(["contato secundário", "contato secundario"]);
    const cEmail = col(["e-mail principal", "email principal"]);
    const cAnamHist = col(["anamnese — identificação", "identificação e histórico"]);
    const cAnamDiag = col(["problemas diagnosticados"]);
    const cAnamSint = col(["sintomas"]);
    const cAnamRest = col(["alergias, lesões", "restrições e objetivos"]);
    const cSaudeAtt = col(["atualização de saúde", "atualizacao de saude"]);
    const cAceite = col(["aceite dos termos"]);
    const cAss = col(["assinatura digital"]);
    const sheetName = sh.getName();

    for (let r = 1; r < values.length; r++) {
      const row = values[r];
      const nomeAluno = val(row, cNome);
      if (!nomeAluno) continue;

      const turmaTexto = val(row, cTurma);
      const turmaId = detectTurmaId(turmaTexto);
      const aceiteTermos = val(row, cAceite);

      let status = isRematricula ? "rematricula" : "confirmada";
      let statusTexto = isRematricula ? "REMATRÍCULA" : (val(row, cStatus) || "MATRÍCULA CONFIRMADA");
      const upperStatus = (isRematricula ? statusTexto + " " + aceiteTermos : statusTexto).toUpperCase();

      if (upperStatus.indexOf("CANCELAD") !== -1 || upperStatus.indexOf("DESIST") !== -1) {
        status = "desistencia";
        statusTexto = "DESISTÊNCIA";
      } else if (isMatricula && upperStatus.indexOf("LISTA DE ESPERA") !== -1) {
        status = "espera";
        statusTexto = "LISTA DE ESPERA";
      } else if (isMatricula && upperStatus.indexOf("TURMA NOVA") !== -1) {
        status = "turma_nova";
      }

      const anamnese = isRematricula
        ? { atualizacaoSaude: val(row, cSaudeAtt) }
        : {
            historico: val(row, cAnamHist),
            diagnosticos: val(row, cAnamDiag),
            sintomas: val(row, cAnamSint),
            restricoesObjetivos: val(row, cAnamRest)
          };

      const health = analyzeHealth(anamnese, isRematricula ? "rematricula" : "matricula");
      const respPrincipal = isRematricula ? val(row, cResp) : val(row, cMae);
      const whatsappDigits = extractPhoneDigits(respPrincipal) || extractPhoneDigits(val(row, cPai));
      const emailResp = isRematricula
        ? normalizeEmailFromText("", respPrincipal)
        : normalizeEmailFromText(val(row, cEmail), val(row, cMae));

      const rec = {
        uid: sheetName + ":" + (r + 1),
        sheetName: sheetName,
        rowNumber: r + 1,
        origem: isRematricula ? "rematricula" : "matricula",
        status: status,
        statusTexto: statusTexto,
        protocolo: val(row, cProt),
        dataEnvio: val(row, cData),
        turmaId: turmaId,
        turmaTexto: turmaTexto,
        turmaAnterior: val(row, cTurmaAnt),
        tempoBallet: val(row, cTempo),
        nomeAluno: nomeAluno,
        sexo: val(row, cSexo),
        dataNascimento: val(row, cNasc),
        idade: val(row, cIdade),
        cpfAluno: val(row, cCpf),
        endereco: val(row, cEnd),
        historicoBallet: val(row, cHistBallet),
        maeEDados: val(row, cMae),
        paiEDados: val(row, cPai),
        responsavelPrincipal: respPrincipal,
        contatoSecundario: val(row, cCont2),
        emailResponsavel: emailResp,
        whatsappDigits: whatsappDigits,
        anamnese: anamnese,
        temAlertaSaude: health.temAlertaSaude,
        alertasTags: health.alertasTags,
        aceiteTermos: aceiteTermos,
        assinaturaStatus: val(row, cAss)
      };

      registros.push(rec);

      if (turmaId && porTurma[turmaId]) {
        if (status === "desistencia") {
          porTurma[turmaId].desistencias += 1;
        } else if (status === "espera") {
          porTurma[turmaId].espera += 1;
        } else if (isRematricula) {
          porTurma[turmaId].rematriculas += 1;
        } else {
          porTurma[turmaId].novas += 1;
          if (contagem[turmaId] !== undefined) contagem[turmaId] += 1;
        }
        if (health.temAlertaSaude && status !== "desistencia") {
          porTurma[turmaId].saude += 1;
        }
      }
    }
  });

  registros.sort(function (a, b) {
    return a.nomeAluno.localeCompare(b.nomeAluno, "pt-BR");
  });

  let totalMatriculas = 0, totalRematriculas = 0, totalEspera = 0, totalDesistencias = 0, totalAlertasSaude = 0;
  registros.forEach(function (rec) {
    if (rec.status === "desistencia") { totalDesistencias += 1; return; }
    if (rec.status === "espera") totalEspera += 1;
    else if (rec.origem === "rematricula") totalRematriculas += 1;
    else totalMatriculas += 1;
    if (rec.temAlertaSaude) totalAlertasSaude += 1;
  });

  return {
    ok: true,
    limitePorTurma: LIMITE_POR_TURMA,
    atualizadoEm: Utilities.formatDate(new Date(), "America/Sao_Paulo", "dd/MM/yyyy 'às' HH:mm"),
    spreadsheetUrl: ss.getUrl(),
    contagem: contagem,
    porTurma: porTurma,
    resumo: {
      totalAtivas: totalMatriculas + totalRematriculas,
      totalMatriculas: totalMatriculas,
      totalRematriculas: totalRematriculas,
      totalEspera: totalEspera,
      totalDesistencias: totalDesistencias,
      totalAlertasSaude: totalAlertasSaude
    },
    registros: registros
  };
}

function handleAtualizarStatus(ss, params) {
  const sheetName = String(params.sheet || "");
  const rowNumber = parseInt(params.row, 10);
  const novoStatus = String(params.novoStatus || "").trim().toUpperCase();
  const allowed = ["MATRÍCULA CONFIRMADA", "LISTA DE ESPERA", "DESISTÊNCIA", "REMATRÍCULA"];

  if (!sheetName || !rowNumber || rowNumber < 2 || allowed.indexOf(novoStatus) === -1) {
    return { ok: false, error: "Parâmetros inválidos para atualização." };
  }

  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || rowNumber > sheet.getLastRow()) {
    return { ok: false, error: "Registro não encontrado na planilha." };
  }

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
    .map(function (h) { return String(h || "").toLowerCase(); });
  const statusCol = findHeaderCol(headers, ["status da vaga"]);

  if (statusCol >= 0) {
    sheet.getRange(rowNumber, statusCol + 1).setValue(novoStatus);
  } else {
    // Rematrícula não possui coluna "Status da Vaga": registra/remove tag [DESISTÊNCIA] em "Aceite dos Termos"
    const aceiteCol = findHeaderCol(headers, ["aceite dos termos"]);
    if (aceiteCol < 0) return { ok: false, error: "Coluna de status não localizada." };
    const current = String(sheet.getRange(rowNumber, aceiteCol + 1).getValue() || "").replace(/\s*\[DESISTÊNCIA\]/g, "").trim();
    const updated = novoStatus === "DESISTÊNCIA" ? current + " [DESISTÊNCIA]" : current;
    sheet.getRange(rowNumber, aceiteCol + 1).setValue(updated);
  }

  return { ok: true, mensagem: "Status atualizado para " + novoStatus + "." };
}

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || "").trim();

  try {
    const ss = getSpreadsheet();

    if (action === "dashboard") {
      if (String(params.pin || "") !== DASHBOARD_PIN) {
        return jsonResponse({ ok: false, error: "Senha incorreta. Tente novamente." });
      }
      return jsonResponse(buildDashboardData(ss));
    }

    if (action === "atualizarStatus") {
      if (String(params.pin || "") !== DASHBOARD_PIN) {
        return jsonResponse({ ok: false, error: "Senha incorreta." });
      }
      return jsonResponse(handleAtualizarStatus(ss, params));
    }

    // Chamada pública padrão (landing page e nova matrícula) — apenas contagens anônimas
    return jsonResponse({
      ok: true,
      limitePorTurma: LIMITE_POR_TURMA,
      contagem: buildPublicCounts(ss)
    });
  } catch (err) {
    const fallback = {};
    TURMA_IDS.forEach(function (id) { fallback[id] = 0; });
    return jsonResponse({ ok: false, error: String(err), contagem: fallback });
  }
}
