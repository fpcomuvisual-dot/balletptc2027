/* ==========================================================================
   LANDING PAGE — Galeria com Fallback Editorial, Lightbox e Vagas ao Vivo
   ========================================================================== */

(function () {
  const cfg = window.BALLET_CONFIG;
  const esc = window.BalletForms.escapeHtml;

  const BALLET_SVG =
    "<svg viewBox='0 0 80 80' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'>" +
      "<circle cx='40' cy='40' r='36' stroke='currentColor' stroke-opacity='0.38' stroke-width='1.2'/>" +
      "<path d='M39 17c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6 2.7-6 6-6Z' stroke='currentColor' stroke-width='1.7'/>" +
      "<path d='M22 33c7-2 12-1 17 2 5-3 11-5 19-4' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'/>" +
      "<path d='M39 35v10l-14 8h28l-14-8' stroke='currentColor' stroke-width='1.7' stroke-linejoin='round'/>" +
      "<path d='M33 53l-3 13M45 53l6 11' stroke='currentColor' stroke-width='1.7' stroke-linecap='round'/>" +
    "</svg>";

  function makeFallbackHTML(titulo, legenda, filename, variantClass) {
    return (
      "<div class='photo-fallback " + (variantClass || "") + "'>" +
        BALLET_SVG +
        "<div class='fb-title'>" + esc(titulo) + "</div>" +
        "<div class='fb-sub'>" + esc(legenda) + "</div>" +
        "<div class='fb-file'>Salvar em: " + esc(filename) + "</div>" +
      "</div>"
    );
  }

  function initHeroPhoto() {
    const frame = document.getElementById("hero-photo-frame");
    if (!frame || !cfg.fotoHero) return;

    const img = new Image();
    img.alt = cfg.fotoHero.titulo;
    img.loading = "eager";

    frame.innerHTML = makeFallbackHTML(
      cfg.fotoHero.titulo,
      cfg.fotoHero.legenda,
      cfg.fotoHero.arquivo,
      ""
    );

    img.addEventListener("load", function () {
      frame.innerHTML = "";
      frame.appendChild(img);
    });
    img.src = cfg.fotoHero.arquivo;
  }

  function initGallery() {
    const grid = document.getElementById("gallery-grid");
    if (!grid || !cfg.galeria) return;

    const loadedImages = [];

    cfg.galeria.forEach(function (item, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item" + (item.panoramica ? " wide" : item.destaque ? " tall" : "");
      btn.setAttribute("aria-label", "Abrir foto: " + item.titulo);

      const variant = "variant-" + ((idx % 4) + 1);
      btn.innerHTML =
        makeFallbackHTML(item.titulo, item.legenda, item.arquivo, variant) +
        "<div class='gallery-caption'>" + esc(item.titulo) + "</div>";

      const img = new Image();
      img.alt = item.titulo + " — " + item.legenda;
      img.loading = "eager";
      img.decoding = "async";

      img.addEventListener("load", function () {
        btn.innerHTML = "";
        btn.appendChild(img);
        const cap = document.createElement("div");
        cap.className = "gallery-caption";
        cap.innerHTML = "<strong>" + esc(item.titulo) + "</strong><br>" + esc(item.legenda);
        btn.appendChild(cap);
        loadedImages.push({ src: item.arquivo, caption: item.titulo + " — " + item.legenda });
        btn.dataset.lightboxReady = "1";
      });

      img.src = item.arquivo;

      btn.addEventListener("click", function () {
        if (btn.dataset.lightboxReady === "1") {
          openLightbox(item.arquivo, item.titulo + " — " + item.legenda, loadedImages);
        }
      });

      grid.appendChild(btn);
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
      const ocupadas = counts[turma.id] || 0;
      const st = window.BalletVagas.getTurmaStatus(turma, ocupadas);
      totalOcupadas.sum += Math.min(ocupadas, turma.limiteVagas);

      const card = document.createElement("article");
      card.className = "class-card";

      const btnClass = st.lotada ? "btn-waitlist" : "btn-primary";
      const btnText = st.lotada ? "Entrar na Lista de Espera" : "Matricular nesta turma";

      card.innerHTML =
        "<div class='class-card-top'>" +
          "<div>" +
            "<div class='class-age'>" + esc(turma.faixaEtaria) + "</div>" +
            "<h3>" + esc(turma.nome) + "</h3>" +
          "</div>" +
          "<span class='badge " + st.badgeClass + "'>" + esc(st.shortLabel) + "</span>" +
        "</div>" +

        "<div class='class-schedule'>🕒 " + esc(turma.horario) + "</div>" +
        "<p class='class-desc'>" + esc(turma.descricao) + "</p>" +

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
      const totalVagas = cfg.turmas.reduce(function (acc, t) { return acc + t.limiteVagas; }, 0);
      const disp = Math.max(0, totalVagas - totalOcupadas.sum);
      summaryEl.textContent = disp + " / " + totalVagas;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.BalletForms.renderDemoBannerIfNeeded("landing");
    initHeroPhoto();
    initGallery();
    bindLightboxEvents();
    renderClasses();
  });
})();
