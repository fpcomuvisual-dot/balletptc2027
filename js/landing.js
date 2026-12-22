/* ==========================================================================
   LANDING PAGE — Galeria com Fallback Editorial, Lightbox e Vagas ao Vivo
   ========================================================================== */

(function () {
  const cfg = window.BALLET_CONFIG;
  const esc = window.BalletForms.escapeHtml;

  function initGallery() {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;

    let items = Array.from(grid.querySelectorAll(".gallery-item"));

    // Caso o HTML não tenha fotos diretas, monta diretamente a partir de config.js (sem placeholder).
    if (items.length === 0 && cfg.galeria && cfg.galeria.length) {
      cfg.galeria.forEach(function (item) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-item" + (item.panoramica ? " wide" : item.destaque ? " tall" : "");
        btn.dataset.src = item.arquivo;
        btn.dataset.caption = item.titulo + " — " + item.legenda;
        btn.setAttribute("aria-label", "Abrir foto: " + item.titulo);
        btn.innerHTML =
          "<img src='" + esc(item.arquivo) + "' alt='" + esc(item.titulo + " — " + item.legenda) + "' loading='eager'>" +
          "<div class='gallery-caption'><strong>" + esc(item.titulo) + "</strong><br>" + esc(item.legenda) + "</div>";
        grid.appendChild(btn);
      });
      items = Array.from(grid.querySelectorAll(".gallery-item"));
    }

    const galleryList = items.map(function (btn) {
      const img = btn.querySelector("img");
      return {
        src: btn.dataset.src || (img ? img.getAttribute("src") : ""),
        caption: btn.dataset.caption || (img ? img.getAttribute("alt") : "")
      };
    }).filter(function (item) { return !!item.src; });

    items.forEach(function (btn) {
      const img = btn.querySelector("img");
      const src = btn.dataset.src || (img ? img.getAttribute("src") : "");
      const caption = btn.dataset.caption || (img ? img.getAttribute("alt") : "");
      if (!src) return;
      btn.addEventListener("click", function () {
        openLightbox(src, caption, galleryList);
      });
    });
  }

  let currentList = [];
  let currentIndex = 0;

  function openLightbox(src, caption, list) {
    const lb = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    if (!lb || !img || !cap) return;

    currentList = list && list.length ? list : [{ src: src, caption: caption }];
    currentIndex = Math.max(0, currentList.findIndex(function (i) { return i.src === src; }));

    img.src = currentList[currentIndex].src;
    cap.textContent = currentList[currentIndex].caption;
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const lb = document.getElementById("lightbox");
    if (!lb) return;
    lb.classList.remove("open");
    document.body.style.overflow = "";
  }

  function shiftLightbox(delta) {
    if (!currentList.length) return;
    currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
    document.getElementById("lightbox-img").src = currentList[currentIndex].src;
    document.getElementById("lightbox-caption").textContent = currentList[currentIndex].caption;
  }

  function bindLightboxEvents() {
    const lb = document.getElementById("lightbox");
    if (!lb) return;
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    document.getElementById("lightbox-prev").addEventListener("click", function () { shiftLightbox(-1); });
    document.getElementById("lightbox-next").addEventListener("click", function () { shiftLightbox(1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") shiftLightbox(-1);
      if (e.key === "ArrowRight") shiftLightbox(1);
    });
  }

  async function renderClasses() {
    const grid = document.getElementById("classes-grid");
    if (!grid) return;

    const result = await window.BalletVagas.getCounts();
    const counts = result.counts;
    const totalOcupadas = { sum: 0 };

    grid.innerHTML = "";
    cfg.turmas.forEach(function (turma) {
      const card = document.createElement("article");
      card.className = "class-card";

      if (turma.somenteRematricula) {
        card.innerHTML =
          "<div class='class-card-top'>" +
            "<div>" +
              "<div class='class-age'>" + esc(turma.faixaEtaria) + "</div>" +
              "<h3>" + esc(turma.nome) + "</h3>" +
            "</div>" +
            "<span class='badge badge-gold'>Só Rematrícula</span>" +
          "</div>" +

          "<div class='class-schedule'>🕒 " + esc(turma.horario) + "</div>" +
          "<p class='class-desc'>" + esc(turma.descricao) + "</p>" +
          "<p class='class-note'><strong>Turma fechada:</strong> " + esc(turma.observacao || "Exclusiva para alunas em rematrícula.") + "</p>" +

          "<div class='class-card-foot'>" +
            "<a href='rematricula.html' class='btn btn-gold btn-sm'>Ir para Rematrícula</a>" +
          "</div>";

        grid.appendChild(card);
        return;
      }

      const ocupadas = counts[turma.id] || 0;
      const st = window.BalletVagas.getTurmaStatus(turma, ocupadas);
      totalOcupadas.sum += Math.min(ocupadas, turma.limiteVagas);

      const btnClass = st.lotada ? "btn-waitlist" : "btn-primary";
      const btnText = st.lotada ? "Entrar na Lista de Espera" : "Matricular nesta turma";
      const noteHtml = turma.turmaNovaProcura
        ? "<p class='class-note'><strong>Turma nova:</strong> " + esc(turma.observacao || "Será aberta conforme a procura.") + "</p>"
        : "";

      card.innerHTML =
        "<div class='class-card-top'>" +
          "<div>" +
            "<div class='class-age'>" + esc(turma.faixaEtaria) + "</div>" +
            "<h3>" + esc(turma.nome) + "</h3>" +
          "</div>" +
          "<span class='badge " + (turma.turmaNovaProcura && !st.lotada ? "badge-gold" : st.badgeClass) + "'>" +
            esc(turma.turmaNovaProcura && !st.lotada ? "Nova · Conforme procura" : st.shortLabel) +
          "</span>" +
        "</div>" +

        "<div class='class-schedule'>🕒 " + esc(turma.horario) + "</div>" +
        "<p class='class-desc'>" + esc(turma.descricao) + "</p>" +
        noteHtml +

        "<div class='spots-wrap'>" +
          "<div class='spots-label'>" +
            "<span>" + esc(st.label) + "</span>" +
            "<span>" + st.displayUsed + "/" + st.limite + " vagas</span>" +
          "</div>" +
          "<div class='spots-bar'>" +
            "<div class='spots-fill " + st.level + "' style='width:" + st.pct + "%'></div>" +
          "</div>" +
        "</div>" +

        "<div class='class-card-foot'>" +
          "<a href='matricula.html?turma=" + encodeURIComponent(turma.id) + "' class='btn " + btnClass + " btn-sm'>" +
            btnText +
          "</a>" +
        "</div>";

      grid.appendChild(card);
    });

    const summaryEl = document.getElementById("hero-spots-summary");
    if (summaryEl) {
      const totalVagas = cfg.turmas
        .filter(function (t) { return !t.somenteRematricula; })
        .reduce(function (acc, t) { return acc + t.limiteVagas; }, 0);
      const disp = Math.max(0, totalVagas - totalOcupadas.sum);
      summaryEl.textContent = disp + " / " + totalVagas;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.BalletForms.renderDemoBannerIfNeeded("landing");
    initGallery();
    bindLightboxEvents();
    renderClasses();
  });
})();
