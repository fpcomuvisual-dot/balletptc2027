/**
 * ==========================================================================
 * GERADOR AUTOMÁTICO — GOOGLE FORMS + PLANILHA + CONTROLE DE VAGAS (10/TURMA)
 * BALLET PTC 2027 · Paraguaçu Tênis Clube
 * ==========================================================================
 *
 * COMO USAR (leva ~30 segundos):
 * 1. Acesse https://script.google.com e clique em "Novo projeto".
 * 2. Apague tudo que estiver lá e cole TODO este arquivo.
 * 3. Salve (Ctrl+S).
 * 4. No topo, garanta que a função selecionada é "criarFormulariosBalletPTC2027"
 *    e clique em "Executar" (aceite as permissões da sua conta Google).
 * 5. No painel "Registro de execução" abaixo, copie o bloco GOOGLE_FORMS: { ... }
 *    que o script gerou pronto com todos os códigos entry.XXXX e cole em js/config.js
 *    (ou mande aqui no chat que eu já atualizo o config.js e subo no GitHub!).
 *
 * OPCIONAL — LIMITE GLOBAL DE 10/10 VAGAS ENTRE TODOS OS CELULARES:
 * 6. No mesmo projeto, clique em "Implantar" -> "Nova implantação".
 *    - Tipo: "App da Web"
 *    - Executar como: Eu (sua conta Google)
 *    - Quem pode acessar: Qualquer pessoa
 * 7. Copie a URL gerada (termina em /exec) e cole em APPS_SCRIPT_VAGAS_URL no js/config.js.
 */

const TURMA_IDS = ["baby-class", "infantil-1", "infantil-2", "juvenil"];
const LIMITE_POR_TURMA = 10;

function criarFormulariosBalletPTC2027() {
  // 1. Cria a Planilha Google única para receber as respostas dos 2 formulários
  const ss = SpreadsheetApp.create("Respostas Ballet PTC 2027");
  PropertiesService.getScriptProperties().setProperty("SPREADSHEET_ID", ss.getId());

  // 2. Cria o Google Form de REMATRÍCULA 2027 (15 campos)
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

  // 3. Cria o Google Form de NOVA MATRÍCULA 2027 (20 campos)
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

  // 4. Exibe links e o bloco pronto para colar em js/config.js
  const blocoConfig = {
    rematricula: configRematricula,
    matricula: configMatricula
  };

  Logger.log("=============================================================");
  Logger.log("TUDO CRIADO COM SUCESSO! — BALLET PTC 2027");
  Logger.log("=============================================================");
  Logger.log("Planilha Google (respostas): " + ss.getUrl());
  Logger.log("Editar Form Rematrícula:     " + formRematricula.getEditUrl());
  Logger.log("Editar Form Nova Matrícula:  " + formMatricula.getEditUrl());
  Logger.log("");
  Logger.log("COPIE O BLOCO ABAIXO PARA js/config.js (ou cole no chat):");
  Logger.log("GOOGLE_FORMS: " + JSON.stringify(blocoConfig, null, 2));
  Logger.log("=============================================================");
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

  return {
    actionUrl: actionUrl,
    entries: entries
  };
}

/**
 * Endpoint Web App (GET) para contagem anônima global de vagas por turma.
 * Retorna APENAS números ({ ok, limitePorTurma, contagem }), sem dados pessoais.
 */
function doGet() {
  const counts = {};
  TURMA_IDS.forEach(function (id) {
    counts[id] = 0;
  });

  try {
    const ssId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
    const ss = ssId ? SpreadsheetApp.openById(ssId) : SpreadsheetApp.getActiveSpreadsheet();
    const sheets = ss.getSheets();

    // Encontra automaticamente a aba do formulário de Nova Matrícula
    let targetSheet = null;
    for (let i = 0; i < sheets.length; i++) {
      const sh = sheets[i];
      if (sh.getLastRow() < 1) continue;
      const firstRow = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
        .map(function (h) { return String(h || "").toLowerCase(); });
      const hasTurma = firstRow.some(function (h) { return h.indexOf("turma") !== -1; });
      const hasStatus = firstRow.some(function (h) { return h.indexOf("status da vaga") !== -1; });
      if (hasTurma && hasStatus) {
        targetSheet = sh;
        break;
      }
    }

    if (targetSheet && targetSheet.getLastRow() > 1) {
      const values = targetSheet.getDataRange().getValues();
      const headers = values[0].map(function (h) { return String(h || "").toLowerCase(); });
      const turmaCol = headers.findIndex(function (h) { return h.indexOf("turma") !== -1; });
      const statusCol = headers.findIndex(function (h) { return h.indexOf("status") !== -1 || h.indexOf("vaga") !== -1; });

      for (let r = 1; r < values.length; r++) {
        const row = values[r];
        const statusText = statusCol >= 0 ? String(row[statusCol] || "").toUpperCase() : "";

        if (
          statusText.indexOf("CANCELAD") !== -1 ||
          statusText.indexOf("DESIST") !== -1 ||
          statusText.indexOf("LISTA DE ESPERA") !== -1
        ) {
          continue;
        }

        const turmaText = turmaCol >= 0 ? String(row[turmaCol] || "").toLowerCase() : row.join(" ").toLowerCase();

        TURMA_IDS.forEach(function (id) {
          if (
            turmaText.indexOf("[" + id + "]") !== -1 ||
            turmaText.indexOf(id) !== -1 ||
            (id === "baby-class" && turmaText.indexOf("baby") !== -1) ||
            (id === "infantil-1" && (turmaText.indexOf("infantil i") !== -1 && turmaText.indexOf("infantil ii") === -1)) ||
            (id === "infantil-2" && turmaText.indexOf("infantil ii") !== -1) ||
            (id === "juvenil" && turmaText.indexOf("juvenil") !== -1)
          ) {
            counts[id] += 1;
          }
        });
      }
    }
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err), contagem: counts }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, limitePorTurma: LIMITE_POR_TURMA, contagem: counts }))
    .setMimeType(ContentService.MimeType.JSON);
}
