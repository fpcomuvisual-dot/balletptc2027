/* ==========================================================================
   UTILITÁRIOS COMPARTILHADOS DE FORMULÁRIOS
   Máscaras (CPF, Telefone), Validação, Idade Automática, Stepper,
   Assinatura Digital em Canvas, Protocolo e Envio para Google Forms.
   ========================================================================== */

(function () {
  const MESES = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
  ];

  // --- Formatação e Máscaras ---
  function onlyDigits(str) {
    return (str || "").replace(/\D/g, "");
  }

  function formatCPF(value) {
    const d = onlyDigits(value).slice(0, 11);
    return d
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  function isValidCPF(value) {
    const cpf = onlyDigits(value);
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf.charAt(i), 10) * (10 - i);
    }
    let rev = 11 - (sum % 11);
    if (rev >= 10) rev = 0;
    if (rev !== parseInt(cpf.charAt(9), 10)) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf.charAt(i), 10) * (11 - i);
    }
    rev = 11 - (sum % 11);
    if (rev >= 10) rev = 0;
    return rev === parseInt(cpf.charAt(10), 10);
  }

  function formatPhone(value) {
    const d = onlyDigits(value).slice(0, 11);
    if (d.length <= 10) {
      return d
        .replace(/^(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d)/, "$1-$2");
    }
    return d
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2");
  }

  function formatDateInput(value) {
    const d = onlyDigits(value).slice(0, 8);
    if (d.length <= 2) return d;
    if (d.length <= 4) return d.slice(0, 2) + "/" + d.slice(2);
    return d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4);
  }

  function parseDateBR(str) {
    if (!str) return null;
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(str).trim());
    if (!m) return null;
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10);
    const year = parseInt(m[3], 10);
    const maxYear = new Date().getFullYear() + 1;
    if (year < 1920 || year > maxYear || month < 1 || month > 12 || day < 1 || day > 31) {
      return null;
    }
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function isValidDateBR(str, allowFuture) {
    const date = parseDateBR(str);
    if (!date) return false;
    if (!allowFuture) {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (date.getTime() > today.getTime()) return false;
    }
    return true;
  }

  function formatWeight(value) {
    let v = String(value || "").replace(/\./g, ",").replace(/[^0-9,]/g, "");
    const parts = v.split(",");
    if (parts.length > 2) {
      v = parts[0] + "," + parts.slice(1).join("");
    }
    const split = v.split(",");
    if (split.length === 2) {
      v = split[0].slice(0, 3) + "," + split[1].slice(0, 1);
    } else {
      v = split[0].slice(0, 3);
    }
    return v;
  }

  function formatName(value) {
    return String(value || "").replace(/[0-9]/g, "");
  }

  function formatDateBR(dateStr) {
    if (!dateStr) return "";
    const str = String(dateStr).trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return str;
    const parts = str.split("-");
    if (parts.length !== 3) return str;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function getDateExtenso(dateObj) {
    const d = dateObj || new Date();
    const dia = String(d.getDate()).padStart(2, "0");
    const mes = MESES[d.getMonth()];
    const ano = d.getFullYear();
    return dia + " de " + mes + " de " + ano;
  }

  function getTimestampBR(dateObj) {
    const d = dateObj || new Date();
    const dia = String(d.getDate()).padStart(2, "0");
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const ano = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return dia + "/" + mes + "/" + ano + " às " + hh + ":" + mm;
  }

  function calculateAge(dateStr) {
    if (!dateStr) return "";
    const str = String(dateStr).trim();
    let birth = null;
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
      if (!isValidDateBR(str, false)) return "";
      birth = parseDateBR(str);
    } else {
      const parts = str.split("-");
      if (parts.length !== 3) return "";
      birth = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    if (!birth || Number.isNaN(birth.getTime())) return "";
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age >= 0 && age <= 120 ? String(age) : "";
  }

  function generateProtocol(prefix) {
    const ano = (window.BALLET_CONFIG && window.BALLET_CONFIG.ano) || 2027;
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return "PTC-" + ano + "-" + prefix + "-" + code;
  }

  // --- Aplicação automática de máscaras ---
  function bindMasks(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-mask='cpf']").forEach(function (el) {
      el.addEventListener("input", function () {
        el.value = formatCPF(el.value);
      });
    });
    scope.querySelectorAll("[data-mask='phone']").forEach(function (el) {
      el.addEventListener("input", function () {
        el.value = formatPhone(el.value);
      });
    });
    scope.querySelectorAll("[data-mask='date']").forEach(function (el) {
      el.addEventListener("input", function () {
        el.value = formatDateInput(el.value);
      });
    });
    scope.querySelectorAll("[data-mask='integer']").forEach(function (el) {
      el.addEventListener("input", function () {
        const max = parseInt(el.getAttribute("maxlength"), 10);
        const clean = onlyDigits(el.value);
        el.value = Number.isFinite(max) && max > 0 ? clean.slice(0, max) : clean;
      });
    });
    scope.querySelectorAll("[data-mask='weight']").forEach(function (el) {
      el.addEventListener("input", function () {
        el.value = formatWeight(el.value);
      });
    });
    scope.querySelectorAll("[data-mask='name']").forEach(function (el) {
      el.addEventListener("input", function () {
        el.value = formatName(el.value);
      });
    });
  }

  function bindAutoAge(dobId, ageId) {
    const dob = document.getElementById(dobId);
    const age = document.getElementById(ageId);
    if (!dob || !age) return;
    function syncAge() {
      const val = (dob.value || "").trim();
      if (val.length === 10 || /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        const calc = calculateAge(val);
        age.value = calc !== "" ? calc : "";
      }
    }
    dob.addEventListener("input", syncAge);
    dob.addEventListener("change", syncAge);
  }

  // --- Validação de etapa ---
  function clearErrors(container) {
    container.querySelectorAll(".field.has-error").forEach(function (f) {
      f.classList.remove("has-error");
    });
    container.querySelectorAll(".is-invalid").forEach(function (el) {
      el.classList.remove("is-invalid");
    });
  }

  function setFieldError(input, message) {
    input.classList.add("is-invalid");
    const field = input.closest(".field");
    if (field) {
      field.classList.add("has-error");
      const err = field.querySelector(".field-error");
      if (err && message) err.textContent = message;
    }
  }

  function validateStep(stepEl) {
    clearErrors(stepEl);
    let firstInvalid = null;
    let errorCount = 0;
    const countedRadioGroups = {};

    function markInvalid(el, msg) {
      errorCount += 1;
      setFieldError(el, msg);
      if (!firstInvalid) firstInvalid = el;
    }

    const fields = stepEl.querySelectorAll(
      "[required], [data-mask='date'], [data-mask='cpf'], [data-mask='phone'], [type='email'], [data-validate='fullname'], [data-min], [data-max]"
    );

    fields.forEach(function (el) {
      // Ignora campos dentro de caixas condicionais ocultas
      const hiddenParent = el.closest(".conditional-box");
      if (hiddenParent && !hiddenParent.classList.contains("open")) return;

      const isReq = el.hasAttribute("required");

      if (el.type === "checkbox") {
        if (isReq && !el.checked) {
          markInvalid(el, "Marque esta opção para continuar.");
        }
        return;
      }

      if (el.type === "radio") {
        if (isReq && !countedRadioGroups[el.name]) {
          countedRadioGroups[el.name] = true;
          const group = stepEl.querySelectorAll("input[name='" + el.name + "']");
          const anyChecked = Array.from(group).some(function (r) { return r.checked; });
          if (!anyChecked) {
            markInvalid(el, "Selecione uma opção obrigatória.");
          }
        }
        return;
      }

      const val = (el.value || "").trim();
      if (!val) {
        if (isReq) {
          markInvalid(el, el.tagName === "SELECT" ? "Selecione uma opção." : "Preencha este campo obrigatório.");
        }
        return;
      }

      if (el.dataset.validate === "fullname") {
        const words = val.split(/\s+/).filter(function (w) { return w.length >= 2; });
        if (words.length < 2) {
          markInvalid(el, "Informe nome e sobrenome.");
          return;
        }
      }

      if (el.dataset.mask === "date" && !isValidDateBR(val, false)) {
        markInvalid(el, "Informe uma data válida no formato DD/MM/AAAA (ex: 22/09/2018).");
        return;
      }

      if (el.dataset.mask === "cpf" && !isValidCPF(val)) {
        markInvalid(el, "Informe um CPF válido (11 dígitos).");
        return;
      }

      if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        markInvalid(el, "Informe um e-mail válido (ex: nome@email.com).");
        return;
      }

      if (el.dataset.mask === "phone") {
        const digits = onlyDigits(val).length;
        if (digits < 10 || digits > 11) {
          markInvalid(el, "Informe DDD + número completo (10 ou 11 dígitos).");
          return;
        }
      }

      if (el.dataset.min !== undefined || el.dataset.max !== undefined) {
        const num = parseFloat(val.replace(",", "."));
        const min = el.dataset.min !== undefined ? parseFloat(el.dataset.min) : -Infinity;
        const max = el.dataset.max !== undefined ? parseFloat(el.dataset.max) : Infinity;
        if (Number.isNaN(num) || num < min || num > max) {
          markInvalid(el, "Informe um valor entre " + String(min).replace(".", ",") + " e " + String(max).replace(".", ",") + ".");
          return;
        }
      }
    });

    const summaryEl = stepEl.querySelector("#form-error-summary") || document.getElementById("form-error-summary");
    if (errorCount > 0) {
      if (summaryEl) {
        summaryEl.innerHTML =
          "<div><strong>Faltam informações obrigatórias</strong>" +
          "Encontramos " + errorCount + " campo(s) pendente(s) ou com erro (destacados em vermelho acima). " +
          "Confira e clique em <strong>Fazer Inscrição</strong> novamente.</div>";
        summaryEl.style.display = "flex";
      }
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof firstInvalid.focus === "function") {
          setTimeout(function () { firstInvalid.focus({ preventScroll: true }); }, 250);
        }
      }
      return false;
    }

    if (summaryEl) {
      summaryEl.style.display = "none";
      summaryEl.innerHTML = "";
    }
    return true;
  }

  function bindLiveErrorClear(formEl) {
    if (!formEl) return;
    function clearTarget(e) {
      const target = e.target;
      if (!target) return;
      if (target.classList && target.classList.contains("is-invalid")) {
        target.classList.remove("is-invalid");
      }
      const field = target.closest && target.closest(".field");
      if (field && field.classList.contains("has-error")) {
        field.classList.remove("has-error");
      }
      const remaining = formEl.querySelectorAll(".field.has-error").length;
      if (remaining === 0) {
        const summaryEl = formEl.querySelector("#form-error-summary") || document.getElementById("form-error-summary");
        if (summaryEl) {
          summaryEl.style.display = "none";
          summaryEl.innerHTML = "";
        }
      }
    }
    formEl.addEventListener("input", clearTarget);
    formEl.addEventListener("change", clearTarget);
  }

  // --- Widget de Assinatura Digital em Canvas ---
  function createSignaturePad(canvasId, clearBtnId) {
    const canvas = document.getElementById(canvasId);
    const clearBtn = document.getElementById(clearBtnId);
    if (!canvas) {
      return { hasSignature: function () { return false; }, toDataURL: function () { return ""; }, clear: function () {} };
    }

    const ctx = canvas.getContext("2d");
    let drawing = false;
    let signed = false;
    let lastPos = { x: 0, y: 0 };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const prev = signed ? canvas.toDataURL() : null;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#231B20";

      // linha guia suave
      ctx.save();
      ctx.strokeStyle = "#E8DDD4";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, rect.height - 28);
      ctx.lineTo(rect.width - 20, rect.height - 28);
      ctx.stroke();
      ctx.restore();

      if (prev) {
        const img = new Image();
        img.onload = function () {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = prev;
      }
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function start(e) {
      e.preventDefault();
      drawing = true;
      lastPos = getPos(e);
    }

    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      const pos = getPos(e);
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastPos = pos;
      signed = true;
    }

    function end() {
      drawing = false;
    }

    function clear() {
      signed = false;
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width || canvas.width, rect.height || canvas.height);
      resize();
    }

    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", end);
    window.addEventListener("resize", resize);

    if (clearBtn) {
      clearBtn.addEventListener("click", clear);
    }

    setTimeout(resize, 60);

    return {
      refresh: resize,
      clear: clear,
      hasSignature: function () { return signed; },
      toDataURL: function () { return signed ? canvas.toDataURL("image/png") : ""; }
    };
  }

  // --- Envio silencioso para Google Forms ---
  async function submitToGoogleForm(formConfig, payload) {
    const actionUrl = formConfig && formConfig.actionUrl ? formConfig.actionUrl.trim() : "";
    if (!actionUrl) {
      return { sent: false, mode: "demo" };
    }

    const entries = formConfig.entries || {};
    const formData = new URLSearchParams();
    let mappedCount = 0;

    Object.keys(entries).forEach(function (key) {
      const entryId = (entries[key] || "").trim();
      if (!entryId) return;
      const val = payload[key];
      if (val !== undefined && val !== null) {
        formData.append(entryId, String(val));
        mappedCount++;
      }
    });

    if (mappedCount === 0) {
      return { sent: false, mode: "demo" };
    }

    try {
      await fetch(actionUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: formData.toString()
      });
      return { sent: true, mode: "google_forms" };
    } catch (e) {
      return { sent: false, mode: "error", error: e };
    }
  }

  // --- Barra discreta de Modo Demonstração ---
  function renderDemoBannerIfNeeded(formType) {
    const el = document.getElementById("demo-banner");
    if (!el) return;
    const cfg = window.BALLET_CONFIG || {};
    const forms = cfg.GOOGLE_FORMS || {};
    const needsBanner =
      formType === "landing"
        ? !forms.matricula.actionUrl && !forms.rematricula.actionUrl
        : !(forms[formType] && forms[formType].actionUrl);

    if (!needsBanner) {
      el.style.display = "none";
      return;
    }

    el.innerHTML =
      "<strong>Modo Demonstração ativo:</strong> o site já controla vagas localmente e gera comprovantes reais. " +
      "Para gravar no Google Forms, cole os links em <code>js/config.js</code> (veja o README)." +
      "<button type='button' id='btn-reset-demo'>Zerar testes de vagas</button>";
    el.style.display = "block";

    const btn = document.getElementById("btn-reset-demo");
    if (btn && window.BalletVagas) {
      btn.addEventListener("click", function () {
        if (confirm("Deseja zerar o contador local de testes das turmas (0/10)?")) {
          window.BalletVagas.resetDemoCounts();
          window.location.reload();
        }
      });
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  window.BalletForms = {
    onlyDigits: onlyDigits,
    formatCPF: formatCPF,
    isValidCPF: isValidCPF,
    formatPhone: formatPhone,
    formatDateInput: formatDateInput,
    parseDateBR: parseDateBR,
    isValidDateBR: isValidDateBR,
    formatWeight: formatWeight,
    formatName: formatName,
    formatDateBR: formatDateBR,
    getDateExtenso: getDateExtenso,
    getTimestampBR: getTimestampBR,
    calculateAge: calculateAge,
    generateProtocol: generateProtocol,
    bindMasks: bindMasks,
    bindAutoAge: bindAutoAge,
    validateStep: validateStep,
    validateForm: validateStep,
    bindLiveErrorClear: bindLiveErrorClear,
    createSignaturePad: createSignaturePad,
    submitToGoogleForm: submitToGoogleForm,
    renderDemoBannerIfNeeded: renderDemoBannerIfNeeded,
    escapeHtml: escapeHtml
  };
})();
