/* ==========================================================================
   LÓGICA DA PÁGINA DE NOVA MATRÍCULA 2027
   4 etapas cobrindo integralmente as 3 fichas anexas:
   - Ficha de Inscrição
   - Anamnese Ballet (todos os 10 itens, 12 diagnósticos e 11 sintomas)
   - Termo de Autorização de Uso de Imagem + Disposições Gerais
   + Controle automático do limite de 10 vagas por turma (Lista de Espera).
   ========================================================================== */

(function () {
  const cfg = window.BALLET_CONFIG;
  const F = window.BalletForms;
  const esc = F.escapeHtml;

  const DIAGNOSTICOS = [
    "Diabetes",
    "Problema ocular",
    "Hipertensão",
    "Asma",
    "Problema neurológico",
    "Obesidade",
    "Problema de ouvido",
    "Refluxo",
    "Anemia",
    "Doença respiratória",
    "Transtorno do Déficit de Atenção com Hiperatividade (TDAH)",
    "Transtorno do Espectro Autista (TEA)"
  ];

  const SINTOMAS = [
    "Convulsão",
    "Diarreia",
    "Dificuldade de respirar",
    "Dor abdominal",
    "Dor nas costas",
    "Dor no peito",
    "Dores articulares",
    "Falta de ar",
    "Febre",
    "Tontura",
    "Tosse"
  ];

  let countsCache = {};
  let countsSource = "local";
  let selectedTurmaId = "";
  let sigPad = null;
  let assinaturaEditadaManual = false;

  function buildDiagnosticsGrid() {
    const grid = document.getElementById("diag-grid");
    if (!grid) return;
    grid.innerHTML = DIAGNOSTICOS.map(function (item) {
      return (
        "<label class='chip-option'>" +
          "<input type='checkbox' name='mt_diag' value='" + esc(item) + "'>" +
          "<span>" + esc(item) + "</span>" +
        "</label>"
      );
    }).join("");
  }

  function buildSymptomsTable() {
    const table = document.getElementById("symptoms-table");
    if (!table) return;
    table.innerHTML = SINTOMAS.map(function (item, idx) {
      const name = "mt_sintoma_" + idx;
      return (
        "<div class='symptom-row' data-sintoma-label='" + esc(item) + "'>" +
          "<div class='symptom-name'>" + esc(item) + "</div>" +
          "<div class='symptom-choices'>" +
            "<label><input type='radio' name='" + name + "' value='Sempre'><span>Sempre</span></label>" +
            "<label><input type='radio' name='" + name + "' value='Às vezes'><span>Às vezes</span></label>" +
            "<label><input type='radio' name='" + name + "' value='Nunca' checked><span>Nunca</span></label>" +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function getSelectedTurmaStatus() {
    const turma = window.BalletVagas.getTurmaById(selectedTurmaId);
    if (!turma) return null;
    const ocupadas = countsCache[turma.id] || 0;
    return {
      turma: turma,
      status: window.BalletVagas.getTurmaStatus(turma, ocupadas)
    };
  }

  function updateWaitlistUI() {
    const banner = document.getElementById("waitlist-banner");
    const novaBanner = document.getElementById("turma-nova-banner");
    const submitBtn = document.getElementById("btn-submit");
    const info = getSelectedTurmaStatus();

    if (!info) {
      banner.style.display = "none";
      if (novaBanner) novaBanner.style.display = "none";
      return;
    }

    if (novaBanner) {
      if (info.turma.turmaNovaProcura) {
        novaBanner.style.display = "flex";
        novaBanner.innerHTML =
          "<div>" +
            "<strong>Turma nova em formação (abertura conforme a procura)</strong>" +
            "A turma <strong>" + esc(info.turma.nome) + "</strong> (" + esc(info.turma.horario) + ") será aberta conforme a procura. " +
            "Seu cadastro garante prioridade na abertura da turma." +
          "</div>";
      } else {
        novaBanner.style.display = "none";
      }
    }

    if (info.status.lotada) {
      banner.style.display = "flex";
      banner.innerHTML =
        "<div>" +
          "<strong>Turma " + esc(info.turma.nome) + " atingiu o limite de " + info.status.limite + "/" + info.status.limite + " vagas</strong>" +
          "Você pode concluir normalmente este cadastro: ele será registrado na <strong>Lista de Espera</strong> " +
          "e você receberá um <strong>Comprovante de Lista de Espera</strong> oficial." +
        "</div>";
      submitBtn.className = "btn btn-waitlist btn-lg btn-submit-full";
      submitBtn.textContent = "Fazer Inscrição (Lista de Espera)";
    } else {
      banner.style.display = "none";
      submitBtn.className = "btn btn-primary btn-lg btn-submit-full";
      submitBtn.textContent = "Fazer Inscrição";
    }
  }

  async function initTurmaSelector() {
    const container = document.getElementById("turma-selector");
    if (!container) return;

    const turmasMatricula = cfg.turmas.filter(function (t) { return !t.somenteRematricula; });
    const params = new URLSearchParams(window.location.search);
    const paramTurma = params.get("turma");

    const result = await window.BalletVagas.getCounts();
    countsCache = result.counts;
    countsSource = result.source;

    const turmaParamValida = turmasMatricula.find(function (t) { return t.id === paramTurma; });
    selectedTurmaId = turmaParamValida ? turmaParamValida.id : turmasMatricula[0].id;

    container.innerHTML = "";
    turmasMatricula.forEach(function (turma) {
      const st = window.BalletVagas.getTurmaStatus(turma, countsCache[turma.id] || 0);
      const isSelected = turma.id === selectedTurmaId;

      const label = document.createElement("label");
      label.className =
        "turma-option" +
        (isSelected ? " selected" : "") +
        (st.lotada ? " is-full" : "");
      label.dataset.turmaId = turma.id;

      const novaTag = turma.turmaNovaProcura
        ? "<div class='turma-option-meta' style='color:#7A5C29;font-weight:600;'>★ Turma nova · abertura conforme procura</div>"
        : "";

      label.innerHTML =
        "<input type='radio' name='mt_turma' value='" + esc(turma.id) + "'" + (isSelected ? " checked" : "") + " required>" +
        "<div class='turma-option-head'>" +
          "<span class='turma-option-name'>" + esc(turma.nome) + "</span>" +
          "<span class='badge " + st.badgeClass + "'>" + st.displayUsed + "/" + st.limite + "</span>" +
        "</div>" +
        "<div class='turma-option-meta'>" + esc(turma.faixaEtaria) + " · " + esc(turma.horario) + "</div>" +
        novaTag +
        "<div class='turma-option-meta' style='font-weight:600;color:" +
          (st.lotada ? "var(--full-text)" : st.level === "warn" ? "var(--warn-text)" : "var(--ok-text)") +
        ";'>" + esc(st.label) + "</div>";

      label.addEventListener("click", function () {
        selectedTurmaId = turma.id;
        container.querySelectorAll(".turma-option").forEach(function (el) {
          el.classList.toggle("selected", el.dataset.turmaId === turma.id);
        });
        updateWaitlistUI();
      });

      container.appendChild(label);
    });

    updateWaitlistUI();
  }

  function bindConditionalRadio(radioName, boxId, showValue) {
    const box = document.getElementById(boxId);
    if (!box) return;
    document.querySelectorAll("input[name='" + radioName + "']").forEach(function (radio) {
      radio.addEventListener("change", function () {
        box.classList.toggle("open", radio.value === showValue && radio.checked);
      });
    });
  }

  function updateLegalPreview() {
    const resp = (document.getElementById("mt-assinatura-nome").value || "").trim()
      || (document.getElementById("mt-mae-nome").value || "").trim()
      || (document.getElementById("mt-pai-nome").value || "").trim()
      || "[Nome do Responsável]";
    const aluna = (document.getElementById("mt-aluno-nome").value || "").trim() || "[Nome do(a) Aluno(a)]";
    const cpf = (document.getElementById("mt-aluno-cpf").value || "").trim() || "[CPF do(a) Aluno(a)]";

    document.getElementById("preview-resp-nome").textContent = resp;
    document.getElementById("preview-aluno-nome").textContent = aluna;
    document.getElementById("preview-aluno-cpf").textContent = cpf;
  }

  function getRadioVal(name) {
    const checked = document.querySelector("input[name='" + name + "']:checked");
    return checked ? checked.value : "Não";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const formEl = document.getElementById("matricula-form");
    if (!F.validateForm(formEl)) return;

    const submitBtn = document.getElementById("btn-submit");
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Verificando vagas e enviando...";

    // Reconsulta vagas no envio para reduzir risco de corrida entre dois celulares
    const latest = await window.BalletVagas.getCounts();
    countsCache = latest.counts;
    countsSource = latest.source;

    const info = getSelectedTurmaStatus();
    const turmaObj = info ? info.turma : cfg.turmas[0];
    const ocupadasAntes = countsCache[turmaObj.id] || 0;
    const isWaitlist = ocupadasAntes >= turmaObj.limiteVagas;

    const protocolo = F.generateProtocol(isWaitlist ? "LE" : "MT");
    const now = new Date();
    const dataHora = F.getTimestampBR(now);
    const cidadeData = cfg.cidade + ", " + F.getDateExtenso(now);

    const statusVagaTexto = isWaitlist
      ? "LISTA DE ESPERA"
      : turmaObj.turmaNovaProcura
        ? "MATRÍCULA (TURMA NOVA - PROCURA)"
        : "MATRÍCULA CONFIRMADA";
    const vagaNumero = ocupadasAntes + 1;

    // Coleta de dados gerais
    const nomeAluno = document.getElementById("mt-aluno-nome").value.trim();
    const sexo = getRadioVal("mt_sexo");
    const dataNasc = document.getElementById("mt-aluno-nasc").value.trim();
    const idade = document.getElementById("mt-aluno-idade").value.trim();
    const cpfAluno = document.getElementById("mt-aluno-cpf").value.trim();
    const endereco = [
      document.getElementById("mt-end-rua").value.trim(),
      "nº " + document.getElementById("mt-end-num").value.trim()
    ].join(", ") + " — " + document.getElementById("mt-end-bairro").value.trim() + ", " + cfg.cidade + "/" + cfg.estado;

    const jaParticipou = getRadioVal("mt_ja_ballet");
    const historicoBallet = jaParticipou === "Sim"
      ? "Sim | Turma: " + (document.getElementById("mt-ballet-turma").value || "—") +
        " | Tempo: " + (document.getElementById("mt-ballet-tempo").value || "—")
      : "Não";

    const maeNome = document.getElementById("mt-mae-nome").value.trim();
    const maeTel = document.getElementById("mt-mae-tel").value.trim();
    const maeCel = document.getElementById("mt-mae-cel").value.trim();
    const maeEmail = document.getElementById("mt-mae-email").value.trim();
    const paiNome = document.getElementById("mt-pai-nome").value.trim();
    const paiCel = document.getElementById("mt-pai-cel").value.trim();
    const paiEmail = document.getElementById("mt-pai-email").value.trim();
    const emailResp = document.getElementById("mt-resp-email").value.trim();
    const tituloPtc = document.getElementById("mt-titulo-ptc").value.trim();

    const respAssinatura = document.getElementById("mt-assinatura-nome").value.trim() || maeNome || paiNome;

    // Coleta completa da Anamnese (10 seções)
    const temConvenio = getRadioVal("mt_convenio");
    const convenioQual = temConvenio === "Sim" ? document.getElementById("mt-convenio-qual").value.trim() : "Não";
    const cirurgia = getRadioVal("mt_cirurgia");
    const cirurgiaQual = cirurgia === "Sim" ? document.getElementById("mt-cirurgia-qual").value.trim() : "Não";

    const anamneseHistorico = [
      "Convênio: " + convenioQual,
      "Obs. ident.: " + (document.getElementById("mt-saude-obs").value.trim() || "—"),
      "Última aval. médica: " + (F.formatDateBR(document.getElementById("mt-aval-medica").value) || "—"),
      "Peso: " + (document.getElementById("mt-peso").value.trim() || "—") + " kg",
      "Estatura: " + (document.getElementById("mt-estatura").value.trim() || "—") + " cm",
      "Cirurgia: " + cirurgiaQual,
      "Vacinas: " + (document.getElementById("mt-vacinas").value.trim() || "—"),
      "Medicamentos: " + (document.getElementById("mt-medicamentos").value.trim() || "—")
    ].join(" | ");

    const diagMarcados = Array.from(document.querySelectorAll("input[name='mt_diag']:checked")).map(function (c) {
      return c.value;
    });
    const diagOutros = document.getElementById("mt-diag-outros").value.trim();
    if (diagOutros) diagMarcados.push("Outros: " + diagOutros);
    const anamneseDiagnosticos = diagMarcados.length ? diagMarcados.join(", ") : "Nenhum problema diagnosticado informado";

    const sintomasLista = Array.from(document.querySelectorAll(".symptom-row")).map(function (row) {
      const label = row.dataset.sintomaLabel;
      const checked = row.querySelector("input[type='radio']:checked");
      return label + ": " + (checked ? checked.value : "Nunca");
    });
    const anamneseSintomas = sintomasLista.join(" | ");

    const alergia = getRadioVal("mt_alergia");
    const lesao = getRadioVal("mt_lesao");
    const restricao = getRadioVal("mt_restricao");
    const ativAtual = getRadioVal("mt_atividade");

    const anamneseRestricoesObjetivos = [
      "Alergia: " + (alergia === "Sim" ? document.getElementById("mt-alergia-qual").value.trim() : "Não"),
      "Acidente/Lesão: " + (lesao === "Sim" ? document.getElementById("mt-lesao-qual").value.trim() : "Não"),
      "Restrição física: " + (restricao === "Sim" ? document.getElementById("mt-restricao-qual").value.trim() : "Não"),
      "Ativ. física atual: " + (ativAtual === "Sim"
        ? (document.getElementById("mt-ativ-qual").value.trim() || "Sim") +
          " (Freq.: " + (document.getElementById("mt-ativ-freq").value.trim() || "—") +
          ", Duração: " + (document.getElementById("mt-ativ-duracao").value.trim() || "—") + ")"
        : "Não"),
      "Comportamento e objetivos: " + (document.getElementById("mt-comportamento").value.trim() || "—"),
      "Informações adicionais: " + (document.getElementById("mt-info-extra").value.trim() || "—")
    ].join(" | ");

    const payload = {
      protocolo: protocolo,
      statusVaga: statusVagaTexto,
      dataEnvio: dataHora,
      turma: turmaObj.nome + " [" + turmaObj.id + "] — " + turmaObj.horario,
      nomeAluno: nomeAluno,
      sexo: sexo,
      dataNascimento: dataNasc,
      idade: idade + " anos",
      cpfAluno: cpfAluno,
      endereco: endereco,
      historicoBallet: historicoBallet,
      maeEDados: maeNome + " | Tel: " + (maeTel || "—") + " | Cel: " + maeCel + " | E-mail: " + (maeEmail || "—"),
      paiEDados: paiNome ? paiNome + " | Cel: " + (paiCel || "—") + " | E-mail: " + (paiEmail || "—") : "Não informado",
      emailResponsavel: emailResp + (tituloPtc ? " | Título PTC: " + tituloPtc : ""),
      anamneseHistorico: anamneseHistorico,
      anamneseDiagnosticos: anamneseDiagnosticos,
      anamneseSintomas: anamneseSintomas,
      anamneseRestricoesObjetivos: anamneseRestricoesObjetivos,
      aceiteTermos: "SIM — Disposições Gerais + Uso de Imagem (" + respAssinatura + ")",
      assinaturaStatus: sigPad && sigPad.hasSignature() ? "Assinatura digital coletada" : "Aceite eletrônico sem traço"
    };

    const result = await F.submitToGoogleForm(cfg.GOOGLE_FORMS.matricula, payload);

    // Atualiza contador local se não estiver usando Apps Script global (para testar limite 10/10 imediatamente)
    if (countsSource === "local" && !isWaitlist) {
      window.BalletVagas.incrementLocalCount(turmaObj.id);
    }

    const saudeResumo = (diagMarcados.length > 0 || alergia === "Sim" || restricao === "Sim")
      ? "Anamnese com alertas preenchida"
      : "Anamnese completa registrada";

    window.BalletComprovante.render("comprovante-container", {
      statusKey: isWaitlist ? "waitlist" : "ok",
      titulo: isWaitlist ? "Comprovante de Lista de Espera" : "Comprovante de Matrícula",
      statusLabel: isWaitlist
        ? "⏳ Turma lotada (" + turmaObj.limiteVagas + "/" + turmaObj.limiteVagas + ") — Lista de Espera"
        : turmaObj.turmaNovaProcura
          ? "✓ Pré-reserva registrada (#" + Math.min(vagaNumero, turmaObj.limiteVagas) + " de " + turmaObj.limiteVagas + ") · Abertura conforme procura"
          : "✓ Vaga reservada (#" + Math.min(vagaNumero, turmaObj.limiteVagas) + " de " + turmaObj.limiteVagas + ")",
      protocolo: protocolo,
      dataHora: dataHora,
      nomeAluno: nomeAluno,
      nascimentoIdade: dataNasc + " (" + idade + " anos)",
      cpfAluno: cpfAluno,
      turmaNome: turmaObj.nome,
      turmaHorario: turmaObj.horario,
      responsavel: respAssinatura,
      whatsapp: maeCel || paiCel,
      email: emailResp,
      saudeResumo: saudeResumo,
      cidadeData: cidadeData,
      assinaturaDataUrl: sigPad ? sigPad.toDataURL() : "",
      modoDemo: result.mode === "demo"
    });

    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }

  document.addEventListener("DOMContentLoaded", function () {
    F.renderDemoBannerIfNeeded("matricula");
    buildDiagnosticsGrid();
    buildSymptomsTable();
    initTurmaSelector();

    F.bindMasks(document);
    F.bindAutoAge("mt-aluno-nasc", "mt-aluno-idade");

    bindConditionalRadio("mt_ja_ballet", "box-ballet-hist", "Sim");
    bindConditionalRadio("mt_convenio", "box-convenio", "Sim");
    bindConditionalRadio("mt_cirurgia", "box-cirurgia", "Sim");
    bindConditionalRadio("mt_alergia", "box-alergia", "Sim");
    bindConditionalRadio("mt_lesao", "box-lesao", "Sim");
    bindConditionalRadio("mt_restricao", "box-restricao", "Sim");
    bindConditionalRadio("mt_atividade", "box-atividade", "Sim");

    sigPad = F.createSignaturePad("mt-sig-canvas", "mt-sig-clear");
    document.getElementById("mt-date-line").textContent = cfg.cidade + ", " + F.getDateExtenso(new Date());

    const formEl = document.getElementById("matricula-form");
    F.bindLiveErrorClear(formEl);

    const maeInput = document.getElementById("mt-mae-nome");
    const paiInput = document.getElementById("mt-pai-nome");
    const assInput = document.getElementById("mt-assinatura-nome");
    function syncAssinatura() {
      if (!assinaturaEditadaManual && assInput) {
        assInput.value = (maeInput && maeInput.value.trim()) || (paiInput && paiInput.value.trim()) || "";
      }
      updateLegalPreview();
    }
    if (assInput) {
      assInput.addEventListener("input", function () {
        assinaturaEditadaManual = assInput.value.trim().length > 0;
        updateLegalPreview();
      });
    }
    if (maeInput) maeInput.addEventListener("input", syncAssinatura);
    if (paiInput) paiInput.addEventListener("input", syncAssinatura);

    ["mt-aluno-nome", "mt-aluno-cpf"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", updateLegalPreview);
    });

    // Sincroniza e-mail principal com o e-mail da mãe caso esteja vazio
    const maeEmail = document.getElementById("mt-mae-email");
    const respEmail = document.getElementById("mt-resp-email");
    if (maeEmail && respEmail) {
      maeEmail.addEventListener("blur", function () {
        if (!respEmail.value.trim() && maeEmail.value.trim()) {
          respEmail.value = maeEmail.value.trim();
        }
      });
    }

    formEl.addEventListener("submit", handleSubmit);
    updateLegalPreview();
  });
})();
