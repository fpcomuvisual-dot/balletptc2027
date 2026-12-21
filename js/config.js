/* ==========================================================================
   CONFIGURAÇÃO CENTRAL — BALLET PTC 2027
   Edite este arquivo para atualizar horários, WhatsApp, fotos e links do
   Google Forms / Google Apps Script.
   ========================================================================== */

window.BALLET_CONFIG = {
  clube: "Paraguaçu Tênis Clube",
  sigla: "PTC",
  projeto: "Ballet PTC",
  ano: 2027,
  cidade: "Paraguaçu Paulista",
  estado: "SP",
  professora: "Professora de Ballet — PTC",

  // WhatsApp para envio opcional do comprovante (somente números, com DDI 55 + DDD).
  // Exemplo: "5518999999999". Se deixar vazio, o botão abre o WhatsApp para escolher o contato.
  whatsapp: "",

  // ------------------------------------------------------------------------
  // TURMAS 2027 — Cada turma tem limite máximo de 10 vagas para novas matrículas.
  // Quando atingir 10/10, novas inscrições entram automaticamente na LISTA DE ESPERA.
  // ------------------------------------------------------------------------
  turmas: [
    {
      id: "baby-class",
      nome: "Baby Class",
      faixaEtaria: "3 a 5 anos",
      horario: "Terça e Quinta · 18h00 às 18h45",
      descricao: "Primeiro contato com o ballet de forma lúdica, desenvolvendo coordenação motora, ritmo, equilíbrio e expressão.",
      limiteVagas: 10
    },
    {
      id: "infantil-1",
      nome: "Ballet Infantil I",
      faixaEtaria: "6 a 8 anos",
      horario: "Terça e Quinta · 18h50 às 19h40",
      descricao: "Base clássica infantil com foco em postura, musicalidade, disciplina leve e preparação para coreografias em grupo.",
      limiteVagas: 10
    },
    {
      id: "infantil-2",
      nome: "Ballet Infantil II",
      faixaEtaria: "9 a 11 anos",
      horario: "Segunda e Quarta · 18h00 às 19h00",
      descricao: "Evolução técnica de barra e centro, flexibilidade, alinhamento corporal e repertório de palco.",
      limiteVagas: 10
    },
    {
      id: "juvenil",
      nome: "Ballet Juvenil",
      faixaEtaria: "A partir de 12 anos",
      horario: "Segunda e Quarta · 19h05 às 20h15",
      descricao: "Aperfeiçoamento técnico clássico, resistência, expressividade artística e preparação para o espetáculo anual.",
      limiteVagas: 10
    }
  ],

  // ------------------------------------------------------------------------
  // FOTOS DO ÚLTIMO ESPETÁCULO
  // Coloque suas fotos em: assets/fotos-espetaculo/
  // ------------------------------------------------------------------------
  fotoHero: {
    arquivo: "assets/fotos-espetaculo/hero.jpg",
    titulo: "Ballet PTC · Último Espetáculo",
    legenda: "Professora e Alunas · Paraguaçu Tênis Clube"
  },

  galeria: [
    {
      arquivo: "assets/fotos-espetaculo/foto-01.jpg",
      titulo: "Fadinhas no Jardim",
      legenda: "Encanto e leveza em cada passo no palco",
      panoramica: false
    },
    {
      arquivo: "assets/fotos-espetaculo/foto-02.jpg",
      titulo: "Coreografia no Vilarejo",
      legenda: "Energia, alegria e trabalho em equipe",
      panoramica: false
    },
    {
      arquivo: "assets/fotos-espetaculo/foto-03.jpg",
      titulo: "Professora e Elenco Principal",
      legenda: "Dedicação construída em cada ensaio",
      panoramica: false
    },
    {
      arquivo: "assets/fotos-espetaculo/foto-04.jpg",
      titulo: "Grande Final · Elenco Completo",
      legenda: "Encerramento aplaudido pelas famílias do Paraguaçu Tênis Clube",
      panoramica: true
    }
  ],

  // ------------------------------------------------------------------------
  // INTEGRAÇÃO COM GOOGLE APPS SCRIPT (OPCIONAL, RECOMENDADO)
  // URL do Web App criado a partir de google-apps-script/controle-vagas.gs
  // Retorna apenas a contagem anônima por turma (ex.: {"baby-class": 4}).
  // Deixe "" para usar o Modo Demonstração (contagem local no navegador).
  // ------------------------------------------------------------------------
  APPS_SCRIPT_VAGAS_URL: "",

  // ------------------------------------------------------------------------
  // INTEGRAÇÃO COM GOOGLE FORMS (REMATRÍCULA E NOVA MATRÍCULA)
  // Enquanto actionUrl estiver vazio (""), o site funciona em Modo Demonstração
  // para você testar tudo e gerar comprovantes normalmente.
  // Veja o passo a passo completo no arquivo README.md.
  // ------------------------------------------------------------------------
  GOOGLE_FORMS: {
    rematricula: {
      actionUrl: "", // Ex.: "https://docs.google.com/forms/d/e/SEU_ID/formResponse"
      entries: {
        protocolo: "",
        dataEnvio: "",
        turmaAnterior: "",
        tempoBallet: "",
        turma2027: "",
        nomeAluno: "",
        dataNascimento: "",
        idade: "",
        cpfAluno: "",
        endereco: "",
        responsavelPrincipal: "",
        contatoSecundario: "",
        atualizacaoSaude: "",
        aceiteTermos: "",
        assinaturaStatus: ""
      }
    },
    matricula: {
      actionUrl: "", // Ex.: "https://docs.google.com/forms/d/e/SEU_ID/formResponse"
      entries: {
        protocolo: "",
        statusVaga: "", // "MATRÍCULA CONFIRMADA" ou "LISTA DE ESPERA"
        dataEnvio: "",
        turma: "",
        nomeAluno: "",
        sexo: "",
        dataNascimento: "",
        idade: "",
        cpfAluno: "",
        endereco: "",
        historicoBallet: "",
        maeEDados: "",
        paiEDados: "",
        emailResponsavel: "",
        anamneseHistorico: "",
        anamneseDiagnosticos: "",
        anamneseSintomas: "",
        anamneseRestricoesObjetivos: "",
        aceiteTermos: "",
        assinaturaStatus: ""
      }
    }
  }
};
