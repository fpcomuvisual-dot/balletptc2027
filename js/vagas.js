/* ==========================================================================
   CONTROLE DE VAGAS (LIMITE DE 10 POR TURMA + LISTA DE ESPERA)
   Suporta contagem global via Google Apps Script (APPS_SCRIPT_VAGAS_URL)
   ou modo demonstração local via localStorage para testar o limite 10/10.
   ========================================================================== */

(function () {
  const STORAGE_KEY = "ballet_ptc_2027_vagas_demo";
  const cfg = window.BALLET_CONFIG;

  function getDefaultCounts() {
    const counts = {};
    (cfg.turmas || []).forEach(function (t) {
      counts[t.id] = 0;
    });
    return counts;
  }

  function readLocalCounts() {
    const base = getDefaultCounts();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      Object.keys(base).forEach(function (id) {
        const val = parseInt(parsed[id], 10);
        base[id] = Number.isFinite(val) && val >= 0 ? val : 0;
      });
    } catch (e) {
      // ignora erro de localStorage restrito
    }
    return base;
  }

  function saveLocalCounts(counts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
    } catch (e) {
      // ignora erro de localStorage restrito
    }
  }

  async function fetchGlobalCounts() {
    const url = (cfg.APPS_SCRIPT_VAGAS_URL || "").trim();
    if (!url) return null;

    const controller = new AbortController();
    const timer = setTimeout(function () {
      controller.abort();
    }, 6500);

    try {
      const sep = url.indexOf("?") === -1 ? "?" : "&";
      const res = await fetch(url + sep + "t=" + Date.now(), {
        method: "GET",
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const normalized = getDefaultCounts();
      const source = data && data.contagem ? data.contagem : data;
      Object.keys(normalized).forEach(function (id) {
        const val = parseInt(source && source[id], 10);
        normalized[id] = Number.isFinite(val) && val >= 0 ? val : 0;
      });
      return normalized;
    } catch (e) {
      clearTimeout(timer);
      return null;
    }
  }

  async function getCounts() {
    const remote = await fetchGlobalCounts();
    if (remote) {
      return { counts: remote, source: "global" };
    }
    return { counts: readLocalCounts(), source: "local" };
  }

  function getTurmaById(turmaId) {
    return (cfg.turmas || []).find(function (t) {
      return t.id === turmaId;
    }) || null;
  }

  function getTurmaStatus(turma, ocupadas) {
    const limite = turma && turma.limiteVagas ? turma.limiteVagas : 10;
    const used = Math.max(0, parseInt(ocupadas, 10) || 0);
    const displayUsed = Math.min(used, limite);
    const restantes = Math.max(0, limite - used);
    const pct = Math.min(100, Math.round((used / limite) * 100));

    if (used >= limite) {
      return {
        lotada: true,
        limite: limite,
        ocupadas: used,
        displayUsed: limite,
        restantes: 0,
        pct: 100,
        level: "full",
        badgeClass: "badge-full",
        label: "Lotada (" + limite + "/" + limite + ") · Lista de Espera",
        shortLabel: "Lista de Espera"
      };
    }

    const warnThreshold = limite <= 5 ? 2 : 3;
    if (restantes <= warnThreshold) {
      return {
        lotada: false,
        limite: limite,
        ocupadas: used,
        displayUsed: displayUsed,
        restantes: restantes,
        pct: pct,
        level: "warn",
        badgeClass: "badge-warn",
        label: restantes === 1 ? "Última vaga disponível" : "Últimas " + restantes + " vagas",
        shortLabel: restantes + " restante(s)"
      };
    }

    return {
      lotada: false,
      limite: limite,
      ocupadas: used,
      displayUsed: displayUsed,
      restantes: restantes,
      pct: pct,
      level: "ok",
      badgeClass: "badge-ok",
      label: restantes + " vagas disponíveis",
      shortLabel: restantes + " vagas"
    };
  }

  function incrementLocalCount(turmaId) {
    const counts = readLocalCounts();
    if (Object.prototype.hasOwnProperty.call(counts, turmaId)) {
      counts[turmaId] += 1;
      saveLocalCounts(counts);
    }
    return counts[turmaId] || 0;
  }

  function resetDemoCounts() {
    saveLocalCounts(getDefaultCounts());
  }

  window.BalletVagas = {
    getCounts: getCounts,
    getTurmaById: getTurmaById,
    getTurmaStatus: getTurmaStatus,
    incrementLocalCount: incrementLocalCount,
    resetDemoCounts: resetDemoCounts,
    readLocalCounts: readLocalCounts
  };
})();
