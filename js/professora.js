/* ==========================================================================
   PAINEL DA PROFESSORA — BALLET PTC 2027
   Visual, mobile-first, protegido por senha no Google Apps Script.
   ========================================================================== */

(function () {
  const cfg = window.BALLET_CONFIG;
  const esc = window.BalletForms.escapeHtml;
  const API_URL = (cfg.APPS_SCRIPT_VAGAS_URL || "").trim();
  const STORAGE_KEY = "ballet_ptc_prof_pin";

  let currentPin = "";
  let dashboardData = null;
  let activeFilter = "todas";
  let activeTurmaId = "";
  let activeIdade = "";
  let searchQuery = "";
  let activeStudent = null;

  function extractAgeNumber(idadeStr) {
    const m = String(idadeStr || "").match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
  }

  function matchesAgeFilter(idadeStr, filterVal) {
    if (!filterVal) return true;
    const age = extractAgeNumber(idadeStr);
    if (age === null) return false;
    if (filterVal === "15+") return age >= 15;
    if (filterVal.indexOf("-") !== -1) {
      const parts = filterVal.split("-");
      return age >= parseInt(parts[0], 10) && age <= parseInt(parts[1], 10);
    }
    return age === parseInt(filterVal, 10);
  }

  function populateTurmaFilterSelect() {
    const sel = document.getElementById("dash-turma-select");
    if (!sel) return;
    sel.innerHTML = "<option value=''>Todas as turmas</option>";
    (cfg.turmas || []).forEach(function (t) {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.nome + " (" + t.faixaEtaria + ")";
      sel.appendChild(opt);
    });
  }

  function syncFilterUI() {
    const turmaSel = document.getElementById("dash-turma-select");
    const idadeSel = document.getElementById("dash-idade-select");
    const searchEl = document.getElementById("dash-search");
    const clearBtn = document.getElementById("btn-clear-filters");
    if (turmaSel && turmaSel.value !== activeTurmaId) turmaSel.value = activeTurmaId;
    if (idadeSel && idadeSel.value !== activeIdade) idadeSel.value = activeIdade;
    if (searchEl && searchEl.value !== searchQuery) searchEl.value = searchQuery;

    const hasAny = !!(activeTurmaId || activeIdade || searchQuery.trim() || activeFilter !== "todas");
    if (clearBtn) clearBtn.style.display = hasAny ? "inline-flex" : "none";
  }

  function clearAllFilters() {
    activeTurmaId = "";
    activeIdade = "";
    searchQuery = "";
    activeFilter = "todas";
    document.querySelectorAll(".dash-tab").forEach(function (t) {
      t.classList.toggle("active", t.dataset.filter === "todas");
    });
    syncFilterUI();
    if (dashboardData) {
      renderTurmas(dashboardData);
      renderStudents();
    }
  }

  function showToast(msg, isError) {
    const el = document.getElementById("dash-toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "dash-toast show no-print" + (isError ? " is-error" : "");
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.classList.remove("show");
    }, 3200);
  }

  function getSavedPin() {
    try {
      return localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function savePin(pin, remember) {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      if (remember) localStorage.setItem(STORAGE_KEY, pin);
      else sessionStorage.setItem(STORAGE_KEY, pin);
    } catch (e) {}
  }

  function clearSavedPin() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function getTurmaInfo(turmaId) {
    return (cfg.turmas || []).find(function (t) { return t.id === turmaId; }) || null;
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "B";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function buildWhatsAppLink(rec) {
    const phone = String(rec.whatsappDigits || "").replace(/\D/g, "");
    if (!phone) return "";
    const turmaNome = (getTurmaInfo(rec.turmaId) || {}).nome || rec.turmaTexto || "Ballet PTC 2027";
    let msg = "Olá! Aqui é do *Ballet PTC 2027*, falando sobre a inscrição de *" + rec.nomeAluno + "* (" + turmaNome + ").";
    if (rec.status === "espera") {
      msg = "Olá! Aqui é do *Ballet PTC 2027*. Passando para conversar sobre a vaga na Lista de Espera de *" + rec.nomeAluno + "* na turma *" + turmaNome + "*.";
    }
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(msg);
  }

  function getStatusMeta(rec) {
    if (rec.status === "desistencia") return { label: "Desistência", cls: "badge-muted" };
    if (rec.status === "espera") return { label: "Lista de Espera", cls: "badge-full" };
    if (rec.status === "rematricula") return { label: "Rematrícula", cls: "badge-gold" };
    if (rec.status === "turma_nova") return { label: "Pré-reserva (Turma Nova)", cls: "badge-warn" };
    return { label: "Matrícula Confirmada", cls: "badge-ok" };
  }

  async function fetchDashboard(pin) {
    const url = API_URL + "?action=dashboard&pin=" + encodeURIComponent(pin) + "&t=" + Date.now();
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) throw new Error("Erro ao conectar com a planilha (" + res.status + ").");
    return res.json();
  }

  async function updateRecordStatus(rec, novoStatus) {
    const url =
      API_URL +
      "?action=atualizarStatus" +
      "&pin=" + encodeURIComponent(currentPin) +
      "&sheet=" + encodeURIComponent(rec.sheetName) +
      "&row=" + encodeURIComponent(rec.rowNumber) +
      "&novoStatus=" + encodeURIComponent(novoStatus) +
      "&t=" + Date.now();
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) throw new Error("Falha ao atualizar status.");
    return res.json();
  }

  function renderKPIs(data) {
    const r = data.resumo || {};
    document.getElementById("kpi-ativas").textContent = r.totalAtivas || 0;
    document.getElementById("kpi-rematriculas").textContent = r.totalRematriculas || 0;
    document.getElementById("kpi-matriculas").textContent = r.totalMatriculas || 0;
    const totalVagasAbertas = (cfg.turmas || [])
      .filter(function (t) { return !t.somenteRematricula; })
      .reduce(function (acc, t) { return acc + (t.limiteVagas || 0); }, 0);
    const matSub = document.getElementById("kpi-matriculas-sub");
    if (matSub) matSub.textContent = "Vagas ocupadas (/" + totalVagasAbertas + ")";
    document.getElementById("kpi-espera").textContent = r.totalEspera || 0;
    document.getElementById("dash-updated").textContent = "Atualizado em " + (data.atualizadoEm || "agora");

    const sheetLink = document.getElementById("btn-open-sheet");
    if (sheetLink && data.spreadsheetUrl) {
      sheetLink.href = data.spreadsheetUrl;
    }

    const healthBar = document.getElementById("health-shortcut");
    const healthCount = document.getElementById("kpi-saude");
    if (r.totalAlertasSaude > 0) {
      healthCount.textContent = r.totalAlertasSaude;
      healthBar.style.display = "block";
    } else {
      healthBar.style.display = "none";
    }
  }

  function renderTurmas(data) {
    const grid = document.getElementById("dash-turmas");
    if (!grid) return;
    const porTurma = data.porTurma || {};

    grid.innerHTML = (cfg.turmas || []).map(function (t) {
      const stats = porTurma[t.id] || { novas: 0, rematriculas: 0, espera: 0, saude: 0 };
      const isSelected = activeTurmaId === t.id;
      const ocupadas = stats.novas;
      const limite = t.limiteVagas || 10;
      const pct = t.somenteRematricula ? 100 : Math.min(100, Math.round((ocupadas / limite) * 100));
      const fillClass = t.somenteRematricula ? "gold" : (ocupadas >= limite ? "full" : (limite - ocupadas <= 3 ? "warn" : "ok"));

      const topBadge = t.somenteRematricula
        ? "<span class='badge badge-gold'>Só Rematrícula</span>"
        : (ocupadas >= limite
          ? "<span class='badge badge-full'>Lotada</span>"
          : (t.turmaNovaProcura
            ? "<span class='badge badge-gold'>Nova</span>"
            : "<span class='badge badge-ok'>" + (limite - ocupadas) + " vagas</span>"));

      const barHtml = t.somenteRematricula
        ? "<div class='dash-turma-bar-label'><span>Turma fechada · Ponta</span><span>" + stats.rematriculas + " rematr.</span></div>"
        : "<div class='dash-turma-bar-label'><span>Matrículas novas</span><span><strong>" + Math.min(ocupadas, limite) + "/" + limite + "</strong></span></div>" +
          "<div class='spots-bar'><div class='spots-fill " + fillClass + "' style='width:" + pct + "%'></div></div>";

      return (
        "<button type='button' class='dash-turma-card" + (isSelected ? " selected" : "") + "' data-turma-id='" + esc(t.id) + "'>" +
          "<div class='dash-turma-top'>" +
            "<div>" +
              "<span class='dash-turma-age'>" + esc(t.faixaEtaria) + "</span>" +
              "<h3>" + esc(t.nome) + "</h3>" +
            "</div>" +
            topBadge +
          "</div>" +
          "<div class='dash-turma-time'>🕒 " + esc(t.horario) + "</div>" +
          barHtml +
          "<div class='dash-turma-chips'>" +
            "<span>" + stats.rematriculas + " rematr.</span>" +
            (!t.somenteRematricula ? "<span>" + stats.novas + " novas</span>" : "") +
            (stats.espera > 0 ? "<span class='chip-red'>" + stats.espera + " espera</span>" : "") +
            (stats.saude > 0 ? "<span class='chip-amber'>🩺 " + stats.saude + "</span>" : "") +
          "</div>" +
        "</button>"
      );
    }).join("");

    grid.querySelectorAll(".dash-turma-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const tid = btn.dataset.turmaId;
        activeTurmaId = activeTurmaId === tid ? "" : tid;
        syncFilterUI();
        renderTurmas(dashboardData);
        renderStudents();
        if (activeTurmaId) {
          const sec = document.getElementById("dash-alunos-section");
          if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function getFilteredStudents() {
    if (!dashboardData || !dashboardData.registros) return [];
    const q = searchQuery.trim().toLowerCase();

    return dashboardData.registros.filter(function (rec) {
      if (activeTurmaId && rec.turmaId !== activeTurmaId) return false;
      if (activeIdade && !matchesAgeFilter(rec.idade, activeIdade)) return false;

      if (activeFilter === "todas") {
        if (rec.status === "desistencia") return false;
      } else if (activeFilter === "matricula") {
        if (rec.origem !== "matricula" || rec.status === "espera" || rec.status === "desistencia") return false;
      } else if (activeFilter === "rematricula") {
        if (rec.origem !== "rematricula" || rec.status === "desistencia") return false;
      } else if (activeFilter === "espera") {
        if (rec.status !== "espera") return false;
      } else if (activeFilter === "saude") {
        if (!rec.temAlertaSaude || rec.status === "desistencia") return false;
      } else if (activeFilter === "desistencia") {
        if (rec.status !== "desistencia") return false;
      }

      if (q) {
        const turmaNome = (getTurmaInfo(rec.turmaId) || {}).nome || "";
        const hay = [
          rec.nomeAluno, rec.idade, turmaNome, rec.turmaTexto,
          rec.protocolo, rec.responsavelPrincipal, rec.maeEDados, rec.paiEDados
        ].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderStudents() {
    syncFilterUI();
    const list = getFilteredStudents();
    const activeParts = [];
    if (activeTurmaId) {
      const t = getTurmaInfo(activeTurmaId);
      activeParts.push("Turma: " + (t ? t.nome : activeTurmaId));
    }
    if (activeIdade) {
      activeParts.push("Idade: " + (activeIdade === "15+" ? "15+" : activeIdade) + " anos");
    }
    if (searchQuery.trim()) {
      activeParts.push("Busca: \"" + searchQuery.trim() + "\"");
    }

    const chipBox = document.getElementById("active-turma-chip");
    if (activeParts.length) {
      chipBox.style.display = "inline-flex";
      chipBox.innerHTML =
        "<button type='button' class='active-filter-chip' id='btn-clear-turma'>" +
          esc(activeParts.join(" · ")) + " ×" +
        "</button>";
      document.getElementById("btn-clear-turma").addEventListener("click", clearAllFilters);
    } else {
      chipBox.style.display = "none";
      chipBox.innerHTML = "";
    }

    const statusBar = document.getElementById("dash-filter-status");
    if (statusBar) {
      if (activeParts.length || activeFilter !== "todas") {
        statusBar.style.display = "flex";
        statusBar.innerHTML =
          "<span><strong>" + list.length + "</strong> aluna(s) encontrada(s)" +
          (activeParts.length ? " — " + esc(activeParts.join(" · ")) : "") + "</span>" +
          "<a href='#dash-alunos-section' class='jump-link'>Ver lista ↓</a>";
      } else {
        statusBar.style.display = "none";
        statusBar.innerHTML = "";
      }
    }

    const countEl = document.getElementById("dash-count-info");
    const grid = document.getElementById("dash-alunos");

    countEl.textContent = list.length === 1
      ? "Mostrando 1 aluna"
      : "Mostrando " + list.length + " alunas";

    if (!list.length) {
      const emptyMsg = (dashboardData && dashboardData.registros.length === 0)
        ? "Nenhuma inscrição recebida ainda. Assim que a primeira aluna se inscrever pelo site, ela aparecerá aqui automaticamente!"
        : "Nenhuma aluna encontrada com esse filtro.";
      grid.innerHTML = "<div class='dash-empty'><div style='font-size:2rem;margin-bottom:8px;'>🩰</div><p>" + emptyMsg + "</p></div>";
      return;
    }

    grid.innerHTML = list.map(function (rec) {
      const st = getStatusMeta(rec);
      const turmaNome = (getTurmaInfo(rec.turmaId) || {}).nome || rec.turmaTexto || "Turma não informada";
      const wa = buildWhatsAppLink(rec);

      const healthTags = rec.temAlertaSaude
        ? "<div class='health-tags'>" +
            rec.alertasTags.map(function (tag) {
              return "<span class='health-pill'>🩺 " + esc(tag) + "</span>";
            }).join("") +
          "</div>"
        : "";

      const avatarClass = rec.status === "espera" ? "is-wait" : (rec.origem === "rematricula" ? "is-gold" : "");

      return (
        "<article class='student-card" + (rec.temAlertaSaude ? " has-health" : "") + "'>" +
          "<div class='student-top'>" +
            "<div class='avatar-circle " + avatarClass + "'>" + esc(getInitials(rec.nomeAluno)) + "</div>" +
            "<div class='student-info'>" +
              "<h4>" + esc(rec.nomeAluno) + "</h4>" +
              "<p>" + esc(rec.idade || "—") + " · " + esc(turmaNome) + "</p>" +
            "</div>" +
          "</div>" +

          "<div class='student-badges'>" +
            "<span class='badge " + st.cls + "'>" + esc(st.label) + "</span>" +
            (rec.protocolo ? "<span class='proto-pill'>" + esc(rec.protocolo) + "</span>" : "") +
          "</div>" +

          healthTags +

          "<div class='student-actions'>" +
            "<button type='button' class='btn btn-secondary btn-sm' data-open-uid='" + esc(rec.uid) + "'>Ver Ficha</button>" +
            (wa
              ? "<a href='" + wa + "' target='_blank' rel='noopener' class='btn btn-whatsapp btn-sm'>WhatsApp</a>"
              : "<span class='btn btn-ghost btn-sm' style='opacity:0.5;cursor:default;'>Sem tel.</span>") +
          "</div>" +
        "</article>"
      );
    }).join("");

    grid.querySelectorAll("[data-open-uid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const uid = btn.dataset.openUid;
        const found = (dashboardData.registros || []).find(function (r) { return r.uid === uid; });
        if (found) openModal(found);
      });
    });
  }

  function renderDetailsBlock(title, rows) {
    const validRows = rows.filter(function (r) { return r[1]; });
    if (!validRows.length) return "";
    return (
      "<div class='modal-section'>" +
        "<h4>" + esc(title) + "</h4>" +
        "<div class='modal-grid'>" +
          validRows.map(function (r) {
            return "<div class='modal-field" + (r[2] ? " full" : "") + "'><span>" + esc(r[0]) + "</span><strong>" + esc(r[1]) + "</strong></div>";
          }).join("") +
        "</div>" +
      "</div>"
    );
  }

  function openModal(rec) {
    activeStudent = rec;
    const modal = document.getElementById("student-modal");
    const st = getStatusMeta(rec);
    const turmaNome = (getTurmaInfo(rec.turmaId) || {}).nome || rec.turmaTexto;

    document.getElementById("modal-kicker").textContent = (rec.origem === "rematricula" ? "Rematrícula" : "Nova Matrícula") + " · " + (rec.protocolo || "");
    document.getElementById("modal-title").textContent = rec.nomeAluno;

    const healthBanner = rec.temAlertaSaude
      ? "<div class='alert alert-error' style='margin-bottom:16px;'><div><strong>🩺 Atenção de Saúde / Anamnese</strong>" + esc(rec.alertasTags.join(" · ")) + "</div></div>"
      : "<div class='alert alert-ok' style='margin-bottom:16px;'><div><strong>✓ Sem alertas de saúde destacados</strong>Confira os detalhes abaixo.</div></div>";

    const identRows = [
      ["Status", st.label],
      ["Turma 2027", turmaNome],
      ["Nascimento", rec.dataNascimento],
      ["Idade", rec.idade],
      ["Sexo", rec.sexo],
      ["CPF do(a) Aluno(a)", rec.cpfAluno],
      ["Endereço", rec.endereco, true],
      ["Turma Anterior", rec.turmaAnterior],
      ["Tempo de Ballet", rec.tempoBallet],
      ["Histórico no Ballet", rec.historicoBallet, true],
      ["Data de Envio", rec.dataEnvio]
    ];

    const contactRows = rec.origem === "rematricula"
      ? [
          ["Responsável Principal", rec.responsavelPrincipal, true],
          ["Contato Secundário", rec.contatoSecundario, true],
          ["E-mail", rec.emailResponsavel, true]
        ]
      : [
          ["Dados da Mãe", rec.maeEDados, true],
          ["Dados do Pai", rec.paiEDados, true],
          ["E-mail / Título PTC", rec.emailResponsavel, true]
        ];

    const anamRows = rec.origem === "rematricula"
      ? [["Atualização de Saúde", rec.anamnese.atualizacaoSaude, true]]
      : [
          ["1 e 2 · Identificação e Histórico", rec.anamnese.historico, true],
          ["3 · Problemas Diagnosticados", rec.anamnese.diagnosticos, true],
          ["4 · Sintomas", rec.anamnese.sintomas, true],
          ["5 a 10 · Alergias, Lesões, Restrições e Objetivos", rec.anamnese.restricoesObjetivos, true]
        ];

    const termosRows = [
      ["Aceite dos Termos", rec.aceiteTermos, true],
      ["Assinatura Digital", rec.assinaturaStatus, true]
    ];

    document.getElementById("modal-body").innerHTML =
      healthBanner +
      renderDetailsBlock("Identificação e Turma", identRows) +
      renderDetailsBlock("Contatos da Família", contactRows) +
      renderDetailsBlock("Ficha de Saúde / Anamnese", anamRows) +
      renderDetailsBlock("Termos e Assinatura", termosRows);

    const wa = buildWhatsAppLink(rec);
    const actionsEl = document.getElementById("modal-actions");
    const buttons = [];

    if (wa) {
      buttons.push("<a href='" + wa + "' target='_blank' rel='noopener' class='btn btn-whatsapp'>Chamar no WhatsApp</a>");
    }
    if (rec.status === "espera") {
      buttons.push("<button type='button' class='btn btn-primary' data-change-status='MATRÍCULA CONFIRMADA'>Promover para Matrícula</button>");
    }
    if (rec.status === "desistencia") {
      const reactivate = rec.origem === "rematricula" ? "REMATRÍCULA" : "MATRÍCULA CONFIRMADA";
      buttons.push("<button type='button' class='btn btn-primary' data-change-status='" + reactivate + "'>Reativar Inscrição</button>");
    } else {
      buttons.push("<button type='button' class='btn btn-ghost' data-change-status='DESISTÊNCIA'>Marcar Desistência</button>");
    }

    actionsEl.innerHTML = buttons.join("");
    actionsEl.querySelectorAll("[data-change-status]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const novo = btn.dataset.changeStatus;
        if (novo === "DESISTÊNCIA" && !confirm("Marcar " + rec.nomeAluno + " como DESISTÊNCIA? Isso libera a vaga da turma.")) return;
        btn.disabled = true;
        btn.textContent = "Salvando...";
        try {
          const resp = await updateRecordStatus(rec, novo);
          if (!resp.ok) throw new Error(resp.error || "Erro ao salvar.");
          showToast(resp.mensagem || "Status atualizado!");
          closeModal();
          await loadDashboard(currentPin);
        } catch (err) {
          showToast(err.message || "Erro ao atualizar status.", true);
          btn.disabled = false;
        }
      });
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const modal = document.getElementById("student-modal");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeStudent = null;
  }

  function printAttendanceSheet() {
    if (!dashboardData) return;
    const list = getFilteredStudents().filter(function (r) { return r.status !== "desistencia"; });
    const turmaInfo = activeTurmaId ? getTurmaInfo(activeTurmaId) : null;
    const tituloBase = turmaInfo ? turmaInfo.nome + " (" + turmaInfo.horario + ")" : "Todas as Turmas — Ballet PTC 2027";
    const titulo = activeIdade
      ? tituloBase + " · Idade: " + (activeIdade === "15+" ? "15+" : activeIdade) + " anos"
      : tituloBase;
    const rowsHtml = list.map(function (r, idx) {
      const tel = r.whatsappDigits ? r.whatsappDigits.replace(/^55/, "") : "—";
      const tipo = r.status === "espera" ? "Espera" : (r.origem === "rematricula" ? "Rematr." : "Nova");
      const saude = r.temAlertaSaude ? r.alertasTags.join(", ") : "OK";
      return (
        "<tr>" +
          "<td>" + (idx + 1) + "</td>" +
          "<td><strong>" + esc(r.nomeAluno) + "</strong></td>" +
          "<td>" + esc(r.idade || "—") + "</td>" +
          "<td>" + esc(tipo) + "</td>" +
          "<td>" + esc(tel) + "</td>" +
          "<td>" + esc(saude) + "</td>" +
          "<td class='presenca-cells'>☐ ☐ ☐ ☐</td>" +
        "</tr>"
      );
    }).join("");

    document.getElementById("print-sheet").innerHTML =
      "<div class='print-head'>" +
        "<img src='assets/logo/logo-ptc.png' alt='Logo PTC'>" +
        "<div>" +
          "<div class='print-kicker'>PARAGUAÇU TÊNIS CLUBE · BALLET PTC 2027</div>" +
          "<h2>Lista de Chamada — " + esc(titulo) + "</h2>" +
          "<p>Emitida em " + esc(window.BalletForms.getTimestampBR(new Date())) + " · Total: " + list.length + " aluna(s)</p>" +
        "</div>" +
      "</div>" +
      "<table class='print-table'>" +
        "<thead><tr><th>#</th><th>Aluna</th><th>Idade</th><th>Tipo</th><th>WhatsApp</th><th>Saúde</th><th>Presença</th></tr></thead>" +
        "<tbody>" + (rowsHtml || "<tr><td colspan='7'>Nenhuma aluna nesta seleção.</td></tr>") + "</tbody>" +
      "</table>";

    window.print();
  }

  async function loadDashboard(pin) {
    const refreshBtn = document.getElementById("btn-refresh");
    if (refreshBtn) { refreshBtn.disabled = true; refreshBtn.textContent = "Atualizando..."; }
    try {
      const data = await fetchDashboard(pin);
      if (!data || !data.ok) {
        clearSavedPin();
        return { ok: false, error: (data && data.error) || "Senha incorreta." };
      }
      currentPin = pin;
      dashboardData = data;
      document.getElementById("login-screen").style.display = "none";
      document.getElementById("dashboard-screen").style.display = "block";
      document.getElementById("btn-logout-top").style.display = "inline-flex";
      renderKPIs(data);
      renderTurmas(data);
      renderStudents();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || "Falha ao carregar dados." };
    } finally {
      if (refreshBtn) { refreshBtn.disabled = false; refreshBtn.textContent = "🔄 Atualizar"; }
    }
  }

  function logout() {
    clearSavedPin();
    currentPin = "";
    dashboardData = null;
    document.getElementById("dashboard-screen").style.display = "none";
    document.getElementById("btn-logout-top").style.display = "none";
    document.getElementById("login-screen").style.display = "flex";
    document.getElementById("pin-input").value = "";
  }

  document.addEventListener("DOMContentLoaded", function () {
    const pinInput = document.getElementById("pin-input");
    const loginErr = document.getElementById("login-error");
    const btnLogin = document.getElementById("btn-login");

    document.getElementById("toggle-pin").addEventListener("click", function () {
      pinInput.type = pinInput.type === "password" ? "text" : "password";
    });

    document.getElementById("login-form").addEventListener("submit", async function (e) {
      e.preventDefault();
      const pin = pinInput.value.trim();
      if (!pin) {
        loginErr.textContent = "Digite a senha de acesso.";
        loginErr.style.display = "flex";
        return;
      }
      loginErr.style.display = "none";
      btnLogin.disabled = true;
      btnLogin.textContent = "Entrando...";
      const res = await loadDashboard(pin);
      btnLogin.disabled = false;
      btnLogin.textContent = "Entrar no Painel";
      if (res.ok) {
        savePin(pin, document.getElementById("remember-pin").checked);
      } else {
        loginErr.textContent = res.error;
        loginErr.style.display = "flex";
      }
    });

    document.getElementById("btn-logout-top").addEventListener("click", logout);
    document.getElementById("btn-refresh").addEventListener("click", async function () {
      const res = await loadDashboard(currentPin);
      if (res.ok) showToast("Dados atualizados!");
      else showToast(res.error, true);
    });
    document.getElementById("btn-print-list").addEventListener("click", printAttendanceSheet);

    document.getElementById("btn-filter-health").addEventListener("click", function () {
      activeFilter = "saude";
      document.querySelectorAll(".dash-tab").forEach(function (t) {
        t.classList.toggle("active", t.dataset.filter === "saude");
      });
      renderStudents();
      document.getElementById("dash-alunos").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    populateTurmaFilterSelect();

    document.getElementById("dash-search").addEventListener("input", function (e) {
      searchQuery = e.target.value || "";
      renderStudents();
    });

    document.getElementById("dash-turma-select").addEventListener("change", function (e) {
      activeTurmaId = e.target.value || "";
      if (dashboardData) {
        renderTurmas(dashboardData);
        renderStudents();
      }
    });

    document.getElementById("dash-idade-select").addEventListener("change", function (e) {
      activeIdade = e.target.value || "";
      if (dashboardData) renderStudents();
    });

    document.getElementById("btn-clear-filters").addEventListener("click", clearAllFilters);

    const toggleTurmasBtn = document.getElementById("btn-toggle-turmas");
    if (toggleTurmasBtn) {
      toggleTurmasBtn.addEventListener("click", function () {
        const grid = document.getElementById("dash-turmas");
        const hidden = grid.style.display === "none";
        grid.style.display = hidden ? "grid" : "none";
        toggleTurmasBtn.textContent = hidden ? "Ocultar mapa" : "Mostrar mapa";
      });
    }

    document.querySelectorAll(".dash-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeFilter = tab.dataset.filter;
        document.querySelectorAll(".dash-tab").forEach(function (t) {
          t.classList.toggle("active", t === tab);
        });
        renderStudents();
      });
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("student-modal").addEventListener("click", function (e) {
      if (e.target.id === "student-modal") closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && activeStudent) closeModal();
    });

    // Auto-login se senha já estiver salva neste aparelho
    const saved = getSavedPin();
    if (saved) {
      loadDashboard(saved).then(function (res) {
        if (!res.ok) {
          loginErr.textContent = res.error;
          loginErr.style.display = "flex";
        }
      });
    }
  });
})();
