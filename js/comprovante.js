/* ==========================================================================
   GERADOR DE COMPROVANTE (TELA + PDF/IMPRESSÃO + PNG ALTA RESOLUÇÃO + WHATSAPP)
   Funciona para: Rematrícula, Nova Matrícula e Lista de Espera.
   ========================================================================== */

(function () {
  const esc = function (s) {
    return window.BalletForms.escapeHtml(s);
  };

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function downloadReceiptPNG(data) {
    const W = 1080;
    const H = 1520;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Aguarda fontes carregarem se disponíveis
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }

    const isWaitlist = data.statusKey === "waitlist";

    // Fundo creme
    ctx.fillStyle = "#FBF8F4";
    ctx.fillRect(0, 0, W, H);

    // Cartão principal branco
    roundRect(ctx, 56, 56, W - 112, H - 112, 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#D6C6B9";
    ctx.stroke();

    // Cabeçalho escuro
    ctx.save();
    roundRect(ctx, 56, 56, W - 112, 265, 28);
    ctx.clip();
    const grad = ctx.createLinearGradient(56, 56, W - 56, 321);
    if (isWaitlist) {
      grad.addColorStop(0, "#4F0E22");
      grad.addColorStop(1, "#7F1D3A");
    } else {
      grad.addColorStop(0, "#231B20");
      grad.addColorStop(1, "#442934");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(56, 56, W - 112, 265);
    ctx.restore();

    // Faixa dourada inferior do cabeçalho
    ctx.fillStyle = "#C5A065";
    ctx.fillRect(56, 315, W - 112, 8);

    // Logo oficial do PTC em destaque no cabeçalho
    let textStartX = 104;
    const logoLoaded = await new Promise(function (resolve) {
      const img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = "assets/logo/logo-ptc.png";
    });
    if (logoLoaded) {
      roundRect(ctx, 96, 118, 126, 126, 18);
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.fill();
      const pad = 12;
      const ratio = Math.min((126 - pad * 2) / logoLoaded.width, (126 - pad * 2) / logoLoaded.height);
      const dw = logoLoaded.width * ratio;
      const dh = logoLoaded.height * ratio;
      ctx.drawImage(logoLoaded, 96 + (126 - dw) / 2, 118 + (126 - dh) / 2, dw, dh);
      textStartX = 244;
    }

    // Título do clube e comprovante
    ctx.fillStyle = "#E8C98F";
    ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("PARAGUAÇU TÊNIS CLUBE · BALLET PTC 2027", textStartX, 146);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 42px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(data.titulo, textStartX, 198);

    ctx.fillStyle = "#EADFD7";
    ctx.font = "500 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Registrado em " + data.dataHora, textStartX, 236);

    // Caixa do Protocolo
    roundRect(ctx, 706, 206, 270, 82, 14);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.stroke();

    ctx.fillStyle = "#E8DDD4";
    ctx.font = "700 15px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("PROTOCOLO OFICIAL", 954, 228);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 26px Consolas, monospace";
    ctx.fillText(data.protocolo, 954, 262);
    ctx.textAlign = "left";

    // Faixa de Status
    roundRect(ctx, 104, 366, W - 208, 72, 14);
    ctx.fillStyle = isWaitlist ? "#FFE4E6" : "#E8F5EE";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isWaitlist ? "#F9BDC3" : "#BDE2CC";
    ctx.stroke();

    ctx.fillStyle = isWaitlist ? "#9F1239" : "#1F6E4A";
    ctx.font = "700 23px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(data.statusLabel, 132, 411);

    // Campos de Resumo
    const leftX = 104;
    const rightX = 560;
    const colW = 415;
    const fullW = W - 208;
    let y = 492;

    function drawField(label, value, x, curY, maxW) {
      ctx.fillStyle = "#8C7E87";
      ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(label.toUpperCase(), x, curY);
      ctx.fillStyle = "#231B20";
      ctx.font = "600 24px 'Plus Jakarta Sans', sans-serif";
      return wrapCanvasText(ctx, value || "—", x, curY + 32, maxW, 30);
    }

    const r1a = drawField("Aluno(a)", data.nomeAluno, leftX, y, fullW);
    y = Math.max(r1a, y + 66) + 20;

    const r2a = drawField("Data de Nascimento / Idade", data.nascimentoIdade, leftX, y, colW);
    const r2b = drawField("CPF do(a) Aluno(a)", data.cpfAluno, rightX, y, colW);
    y = Math.max(r2a, r2b) + 24;

    const r3a = drawField("Turma 2027", data.turmaNome, leftX, y, colW);
    const r3b = drawField("Dias e Horário", data.turmaHorario, rightX, y, colW);
    y = Math.max(r3a, r3b) + 24;

    const r4a = drawField("Responsável", data.responsavel, leftX, y, colW);
    const r4b = drawField("WhatsApp / Celular", data.whatsapp, rightX, y, colW);
    y = Math.max(r4a, r4b) + 24;

    const r5 = drawField("E-mail de Contato", data.email, leftX, y, fullW);
    y = r5 + 28;

    // Linha tracejada
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = "#D6C6B9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leftX, y);
    ctx.lineTo(W - 104, y);
    ctx.stroke();
    ctx.restore();
    y += 40;

    // Confirmações legais
    ctx.fillStyle = "#8C7E87";
    ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("CONFIRMAÇÕES DIGITAIS", leftX, y);
    y += 28;

    const checks = [
      "✓  Disposições Gerais — Aceito pelo responsável",
      "✓  Termo de Autorização de Uso de Imagem — Autorizado",
      "✓  " + (data.saudeResumo || "Ficha de saúde registrada")
    ];
    checks.forEach(function (item) {
      roundRect(ctx, leftX, y, fullW, 48, 12);
      ctx.fillStyle = "#F9F4EE";
      ctx.fill();
      ctx.strokeStyle = "#E8DDD4";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#1F6E4A";
      ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(item, leftX + 20, y + 31);
      y += 60;
    });

    // Área de Assinatura e Data
    y = Math.max(y + 42, 1185);
    ctx.fillStyle = "#665861";
    ctx.font = "italic 28px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(data.cidadeData, leftX, y + 70);

    if (data.assinaturaDataUrl) {
      await new Promise(function (resolve) {
        const img = new Image();
        img.onload = function () {
          ctx.drawImage(img, 610, y - 24, 340, 108);
          resolve();
        };
        img.onerror = resolve;
        img.src = data.assinaturaDataUrl;
      });
    }

    ctx.strokeStyle = "#665861";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(590, y + 88);
    ctx.lineTo(974, y + 88);
    ctx.stroke();

    ctx.fillStyle = "#665861";
    ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(data.responsavel || "Assinatura do Responsável", 782, y + 116);
    ctx.textAlign = "left";

    // Rodapé do comprovante
    ctx.fillStyle = "#8C7E87";
    ctx.font = "400 17px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    wrapCanvasText(
      ctx,
      isWaitlist
        ? "Este comprovante registra sua posição na Lista de Espera. Assim que surgir vaga, a professora entrará em contato pelo WhatsApp informado."
        : "Guarde este comprovante ou envie pelo WhatsApp para a professora. Paraguaçu Tênis Clube — Ballet PTC 2027.",
      W / 2,
      1385,
      fullW,
      25
    );
    ctx.textAlign = "left";

    // Dispara download
    const safeName = (data.protocolo || "comprovante").replace(/[^A-Za-z0-9_-]/g, "");
    const link = document.createElement("a");
    link.download = "Comprovante-" + safeName + ".png";
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function buildWhatsAppUrl(data) {
    const cfg = window.BALLET_CONFIG || {};
    const phone = window.BalletForms.onlyDigits(cfg.whatsapp || "");
    const lines = [
      "Olá! Acabei de enviar o cadastro no *Ballet PTC 2027*.",
      "",
      "*" + data.titulo + "*",
      "Protocolo: *" + data.protocolo + "*",
      "Status: " + data.statusLabel,
      "Aluno(a): " + data.nomeAluno,
      "Turma: " + data.turmaNome + " (" + data.turmaHorario + ")",
      "Responsável: " + data.responsavel,
      "WhatsApp: " + data.whatsapp
    ];
    const text = encodeURIComponent(lines.join("\n"));
    return phone ? "https://wa.me/" + phone + "?text=" + text : "https://wa.me/?text=" + text;
  }

  function renderComprovante(containerId, data) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const isWaitlist = data.statusKey === "waitlist";
    const statusClass = isWaitlist ? "waitlist" : "ok";
    const topClass = isWaitlist ? "receipt-top is-waitlist" : "receipt-top";

    const demoNote = data.modoDemo
      ? "<div class='alert alert-info no-print' style='max-width:780px;margin:0 auto 18px;'>" +
        "<div><strong>Modo Demonstração</strong>Este comprovante foi gerado normalmente para visualização. " +
        "Conecte a URL do Google Forms em <code>js/config.js</code> para gravar os envios automaticamente na planilha.</div></div>"
      : "";

    const sigHtml = data.assinaturaDataUrl
      ? "<img src='" + data.assinaturaDataUrl + "' alt='Assinatura digital do responsável'>"
      : "<div style='height:54px;display:flex;align-items:flex-end;justify-content:center;color:#8C7E87;font-size:12px;font-style:italic;'>Aceite eletrônico registrado</div>";

    const noteText = isWaitlist
      ? "Seu cadastro foi registrado na <strong>Lista de Espera</strong> desta turma (limite de vagas da turma atingido). Assim que surgir disponibilidade ou nova turma, a professora entrará em contato pelo WhatsApp informado."
      : "Guarde este comprovante (em PDF ou imagem). Caso prefira, clique em <strong>Enviar no WhatsApp</strong> para compartilhar seu protocolo com a professora.";

    container.innerHTML =
      demoNote +
      "<div class='receipt' id='receipt-card'>" +
        "<div class='" + topClass + "'>" +
          "<div class='receipt-head-brand'>" +
            "<img src='assets/logo/logo-ptc.png' alt='Logo PTC' class='receipt-logo'>" +
            "<div>" +
              "<div class='receipt-club'>Paraguaçu Tênis Clube · Ballet PTC 2027</div>" +
              "<h2 class='receipt-title'>" + esc(data.titulo) + "</h2>" +
              "<p style='font-size:13px;color:#EADFD7;margin-top:4px;'>Registrado em " + esc(data.dataHora) + "</p>" +
            "</div>" +
          "</div>" +
          "<div class='receipt-protocol-box'>" +
            "<span>Protocolo Oficial</span>" +
            "<strong>" + esc(data.protocolo) + "</strong>" +
          "</div>" +
        "</div>" +

        "<div class='receipt-body'>" +
          "<div class='receipt-status-banner " + statusClass + "'>" +
            "<span>" + esc(data.statusLabel) + "</span>" +
            "<span>Ano letivo 2027</span>" +
          "</div>" +

          "<div class='receipt-grid'>" +
            "<div class='receipt-field full'><span>Aluno(a)</span><strong>" + esc(data.nomeAluno) + "</strong></div>" +
            "<div class='receipt-field'><span>Data de Nascimento / Idade</span><strong>" + esc(data.nascimentoIdade) + "</strong></div>" +
            "<div class='receipt-field'><span>CPF do(a) Aluno(a)</span><strong>" + esc(data.cpfAluno) + "</strong></div>" +
            "<div class='receipt-field'><span>Turma 2027</span><strong>" + esc(data.turmaNome) + "</strong></div>" +
            "<div class='receipt-field'><span>Dias e Horário</span><strong>" + esc(data.turmaHorario) + "</strong></div>" +
            "<div class='receipt-field'><span>Responsável</span><strong>" + esc(data.responsavel) + "</strong></div>" +
            "<div class='receipt-field'><span>WhatsApp / Celular</span><strong>" + esc(data.whatsapp) + "</strong></div>" +
            "<div class='receipt-field full'><span>E-mail de Contato</span><strong>" + esc(data.email) + "</strong></div>" +
          "</div>" +

          "<div class='receipt-checks'>" +
            "<span class='badge badge-ok'>✓ Disposições Gerais aceitas</span>" +
            "<span class='badge badge-ok'>✓ Uso de Imagem autorizado</span>" +
            "<span class='badge badge-gold'>" + esc(data.saudeResumo || "Ficha de saúde registrada") + "</span>" +
          "</div>" +

          "<div class='receipt-sig-area'>" +
            "<div style='font-family:var(--font-display);font-size:1.18rem;font-style:italic;color:var(--ink-muted);'>" +
              esc(data.cidadeData) +
            "</div>" +
            "<div class='receipt-sig-box'>" +
              sigHtml +
              "<div class='receipt-sig-line'>" + esc(data.responsavel) + " · Assinatura do Responsável</div>" +
            "</div>" +
          "</div>" +

          "<p class='receipt-note'>" + noteText + "</p>" +
        "</div>" +
      "</div>" +

      "<div class='comprovante-actions no-print'>" +
        "<button type='button' class='btn btn-primary' id='btn-print-receipt'>Imprimir / Salvar PDF</button>" +
        "<button type='button' class='btn btn-gold' id='btn-download-png'>Baixar Comprovante (PNG)</button>" +
        "<a class='btn btn-whatsapp' target='_blank' rel='noopener' href='" + buildWhatsAppUrl(data) + "'>Enviar no WhatsApp</a>" +
        "<a class='btn btn-secondary' href='index.html'>Voltar ao Início</a>" +
      "</div>";

    container.classList.add("visible");

    const formWrapper = document.getElementById("form-wrapper");
    const stepper = document.getElementById("stepper");
    if (formWrapper) formWrapper.style.display = "none";
    if (stepper) stepper.style.display = "none";

    document.getElementById("btn-print-receipt").addEventListener("click", function () {
      window.print();
    });

    const pngBtn = document.getElementById("btn-download-png");
    pngBtn.addEventListener("click", async function () {
      const originalText = pngBtn.textContent;
      pngBtn.disabled = true;
      pngBtn.textContent = "Gerando imagem...";
      try {
        await downloadReceiptPNG(data);
      } finally {
        pngBtn.disabled = false;
        pngBtn.textContent = originalText;
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.BalletComprovante = {
    render: renderComprovante,
    downloadPNG: downloadReceiptPNG
  };
})();
