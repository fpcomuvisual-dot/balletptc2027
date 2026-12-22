/* ==========================================================================
   LÓGICA DA PÁGINA DE REMATRÍCULA 2027
   Fluxo enxuto em 3 etapas para alunas que já participam do Ballet PTC.
   ========================================================================== */

(function () {
  const cfg = window.BALLET_CONFIG;
  const F = window.BalletForms;
  let sigPad = null;
  let assinaturaEditadaManual = false;

  function populateTurmaSelects() {
    const selAnterior = document.getElementById("rm-turma-anterior");
    const sel2027 = document.getElementById("rm-turma-2027");
    if (!sel2027) return;

    cfg.turmas.forEach(function (t) {
      const tag = t.somenteRematricula
        ? " [Turma fechada · Ponta]"
        : t.turmaNovaProcura
          ? " [Turma nova · conforme procura]"
          : "";

      if (selAnterior) {
        const optA = document.createElement("option");
        optA.value = t.nome;
        optA.textContent = t.nome + " (" + t.faixaEtaria + ")" + (t.somenteRematricula ? " [Ponta]" : "");
        selAnterior.appendChild(optA);
      }

      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.nome + " — " + t.faixaEtaria + " (" + t.horario + ")" + tag;
      sel2027.appendChild(opt);
    });
  }

  function updateLegalPreview() {
    const resp = (document.getElementById("rm-assinatura-nome").value || "").trim()
      || (document.getElementById("rm-resp-nome").value || "").trim()
      || "[Nome do Responsável]";
    const aluna = (document.getElementById("rm-aluno-nome").value || "").trim() || "[Nome do(a) Aluno(a)]";
    const cpf = (document.getElementById("rm-aluno-cpf").value || "").trim() || "[CPF do(a) Aluno(a)]";

    document.getElementById("preview-resp-nome").textContent = resp;
    document.getElementById("preview-aluno-nome").textContent = aluna;
    document.getElementById("preview-aluno-cpf").textContent = cpf;
  }

  function bindConditionalHealth() {
    const box = document.getElementById("rm-saude-box");
    document.querySelectorAll("input[name='rm_saude_alterada']").forEach(function (radio) {
      radio.addEventListener("change", function () {
        box.classList.toggle("open", radio.value === "Sim" && radio.checked);
      });
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const formEl = document.getElementById("rematricula-form");
    if (!F.validateForm(formEl)) return;

    const submitBtn = document.getElementById("btn-submit");
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando rematrícula...";

    const turmaId = document.getElementById("rm-turma-2027").value;
    const turmaObj = window.BalletVagas.getTurmaById(turmaId) || {
      nome: turmaId,
      horario: "A confirmar"
    };

    const saudeAlterada = document.querySelector("input[name='rm_saude_alterada']:checked")?.value || "Não";
    const saudeResumoTexto = saudeAlterada === "Sim"
      ? [
          "ALTEROU SAÚDE: Sim",
          "Convênio: " + (document.getElementById("rm-convenio").value || "—"),
          "Alergias: " + (document.getElementById("rm-alergias").value || "—"),
          "Medicamentos: " + (document.getElementById("rm-medicamentos").value || "—"),
          "Restrições/Lesões: " + (document.getElementById("rm-restricoes").value || "—"),
          "Obs.: " + (document.getElementById("rm-saude-obs").value || "—")
        ].join(" | ")
      : "Sem alterações de saúde em relação ao ano anterior.";

    const protocolo = F.generateProtocol("RM");
    const now = new Date();
    const dataHora = F.getTimestampBR(now);
    const cidadeData = cfg.cidade + ", " + F.getDateExtenso(now);

    const nomeAluno = document.getElementById("rm-aluno-nome").value.trim();
    const dataNasc = document.getElementById("rm-aluno-nasc").value.trim();
    const idade = document.getElementById("rm-aluno-idade").value.trim();
    const cpfAluno = document.getElementById("rm-aluno-cpf").value.trim();
    const endereco = [
      document.getElementById("rm-end-rua").value.trim(),
      "nº " + document.getElementById("rm-end-num").value.trim()
    ].join(", ") + " — " + document.getElementById("rm-end-bairro").value.trim() + ", " + cfg.cidade + "/" + cfg.estado;
    const respNome = document.getElementById("rm-assinatura-nome").value.trim()
      || document.getElementById("rm-resp-nome").value.trim();
    const respWhats = document.getElementById("rm-resp-whatsapp").value.trim();
    const respEmail = document.getElementById("rm-resp-email").value.trim();
    const contato2Nome = document.getElementById("rm-contato2-nome").value.trim();
    const contato2Tel = document.getElementById("rm-contato2-tel").value.trim();

    const payload = {
      protocolo: protocolo,
      dataEnvio: dataHora,
      turmaAnterior: document.getElementById("rm-turma-anterior").value,
      tempoBallet: document.getElementById("rm-tempo-ballet").value.trim(),
      turma2027: turmaObj.nome + " (" + turmaObj.horario + ")",
      nomeAluno: nomeAluno,
      dataNascimento: dataNasc,
      idade: idade + " anos",
      cpfAluno: cpfAluno,
      endereco: endereco,
      responsavelPrincipal: document.getElementById("rm-resp-nome").value.trim() + " | Whats: " + respWhats + " | Email: " + respEmail,
      contatoSecundario: contato2Nome || contato2Tel ? contato2Nome + " | " + contato2Tel : "Não informado",
      atualizacaoSaude: saudeResumoTexto,
      aceiteTermos: "SIM — Disposições Gerais + Uso de Imagem (" + respNome + ")",
      assinaturaStatus: sigPad && sigPad.hasSignature() ? "Assinatura digital coletada" : "Aceite eletrônico sem traço"
    };

    const result = await F.submitToGoogleForm(cfg.GOOGLE_FORMS.rematricula, payload);

    window.BalletComprovante.render("comprovante-container", {
      statusKey: "ok",
      titulo: "Comprovante de Rematrícula",
      statusLabel: "✓ Rematrícula registrada com sucesso",
      protocolo: protocolo,
      dataHora: dataHora,
      nomeAluno: nomeAluno,
      nascimentoIdade: dataNasc + " (" + idade + " anos)",
      cpfAluno: cpfAluno,
      turmaNome: turmaObj.nome,
      turmaHorario: turmaObj.horario,
      responsavel: respNome,
      whatsapp: respWhats,
      email: respEmail,
      saudeResumo: saudeAlterada === "Sim" ? "Saúde atualizada" : "Saúde mantida",
      cidadeData: cidadeData,
      assinaturaDataUrl: sigPad ? sigPad.toDataURL() : "",
      modoDemo: result.mode === "demo"
    });

    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }

  document.addEventListener("DOMContentLoaded", function () {
    F.renderDemoBannerIfNeeded("rematricula");
    populateTurmaSelects();
    F.bindMasks(document);
    F.bindAutoAge("rm-aluno-nasc", "rm-aluno-idade");
    bindConditionalHealth();

    sigPad = F.createSignaturePad("rm-sig-canvas", "rm-sig-clear");
    document.getElementById("rm-date-line").textContent = cfg.cidade + ", " + F.getDateExtenso(new Date());

    const formEl = document.getElementById("rematricula-form");
    F.bindLiveErrorClear(formEl);

    const respInput = document.getElementById("rm-resp-nome");
    const assInput = document.getElementById("rm-assinatura-nome");
    if (assInput) {
      assInput.addEventListener("input", function () {
        assinaturaEditadaManual = assInput.value.trim().length > 0;
        updateLegalPreview();
      });
    }
    if (respInput && assInput) {
      respInput.addEventListener("input", function () {
        if (!assinaturaEditadaManual) {
          assInput.value = respInput.value;
        }
        updateLegalPreview();
      });
    }

    ["rm-aluno-nome", "rm-aluno-cpf"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", updateLegalPreview);
    });

    formEl.addEventListener("submit", handleSubmit);
    updateLegalPreview();
  });
})();
