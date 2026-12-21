/**
 * ==========================================================================
 * CONTROLE GLOBAL DE VAGAS — BALLET PTC 2027 (Google Apps Script)
 * ==========================================================================
 *
 * Para sincronizar o limite de 10 vagas por turma entre TODOS os celulares:
 *
 * 1. Abra a Planilha Google vinculada às respostas do Google Forms de Nova Matrícula.
 * 2. Vá em Extensões -> Apps Script.
 * 3. Apague o conteúdo inicial e cole TODO este código.
 * 4. Ajuste ABA_RESPOSTAS, COLUNA_TURMA e COLUNA_STATUS caso sua planilha tenha
 *    nomes de colunas diferentes (padrão: procura automaticamente pelo título).
 * 5. Clique em Implantar -> Nova implantação -> Tipo: "App da Web".
 *    - Executar como: Eu (sua conta Google)
 *    - Quem pode acessar: Qualquer pessoa
 * 6. Copie a URL gerada (termina em /exec) e cole em js/config.js no campo:
 *    APPS_SCRIPT_VAGAS_URL: "https://script.google.com/macros/s/SEU_ID/exec"
 *
 * Privacidade: este endpoint retorna APENAS a contagem numérica por turma
 * (ex.: { "baby-class": 4, "infantil-1": 10 }). Nenhum dado pessoal é exposto.
 */

const ABA_RESPOSTAS = ""; // Deixe "" para usar automaticamente a primeira aba da planilha.
const TURMA_IDS = ["baby-class", "infantil-1", "infantil-2", "juvenil"];
const LIMITE_POR_TURMA = 10;

function doGet() {
  const counts = {};
  TURMA_IDS.forEach(function (id) {
    counts[id] = 0;
  });

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ABA_RESPOSTAS ? ss.getSheetByName(ABA_RESPOSTAS) : ss.getSheets()[0];
    if (sheet && sheet.getLastRow() > 1) {
      const values = sheet.getDataRange().getValues();
      const headers = values[0].map(function (h) {
        return String(h || "").toLowerCase();
      });

      // Localiza automaticamente as colunas de Turma e Status da Vaga
      let turmaCol = headers.findIndex(function (h) { return h.indexOf("turma") !== -1; });
      let statusCol = headers.findIndex(function (h) { return h.indexOf("status") !== -1 || h.indexOf("vaga") !== -1; });

      for (let r = 1; r < values.length; r++) {
        const row = values[r];
        const statusText = statusCol >= 0 ? String(row[statusCol] || "").toUpperCase() : "";

        // Não contabiliza linhas explicitamente marcadas como canceladas ou desistência
        if (statusText.indexOf("CANCELAD") !== -1 || statusText.indexOf("DESIST") !== -1) {
          continue;
        }
        // Não contabiliza lista de espera na contagem de vagas ocupadas
        if (statusText.indexOf("LISTA DE ESPERA") !== -1) {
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
