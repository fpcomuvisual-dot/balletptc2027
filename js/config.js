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
  // INTEGRAÇÃO COM GOOGLE APPS SCRIPT (LIMITE GLOBAL DE 10 VAGAS / TURMA)
  // ------------------------------------------------------------------------
  APPS_SCRIPT_VAGAS_URL: "https://script.google.com/macros/s/AKfycbyXT1wDBg6P6bDp6UvMcMPl6xirFjgWhuplTW856o4fxuchJhcXKaf1_YHnVXwcFnIK/exec",

  // ------------------------------------------------------------------------
  // INTEGRAÇÃO COM GOOGLE FORMS (REMATRÍCULA E NOVA MATRÍCULA)
  // Conectado à planilha "Respostas Ballet PTC 2027".
  // ------------------------------------------------------------------------
  GOOGLE_FORMS: {
    rematricula: {
      actionUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeFl-cfDSmwXXzJwCRK5mMPCvVCo0rbyle9YyDVPXWV2wEmHA/formResponse",
      entries: {
        protocolo: "entry.357303275",
        dataEnvio: "entry.1748910145",
        turmaAnterior: "entry.1075271940",
        tempoBallet: "entry.2134884881",
        turma2027: "entry.1389961794",
        nomeAluno: "entry.873572119",
        dataNascimento: "entry.1176759570",
        idade: "entry.580842270",
        cpfAluno: "entry.1322838384",
        endereco: "entry.423158651",
        responsavelPrincipal: "entry.850546854",
        contatoSecundario: "entry.505325727",
        atualizacaoSaude: "entry.418264627",
        aceiteTermos: "entry.1853220556",
        assinaturaStatus: "entry.1040336070"
      }
    },
    matricula: {
      actionUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdfZiya0bShemOkC1tvQvfuG_IitYOm0kW87DU26a5Mm7r2zg/formResponse",
      entries: {
        protocolo: "entry.19222501",
        statusVaga: "entry.461161",
        dataEnvio: "entry.1686489181",
        turma: "entry.192129361",
        nomeAluno: "entry.2115775062",
        sexo: "entry.202428850",
        dataNascimento: "entry.2097905231",
        idade: "entry.27351195",
        cpfAluno: "entry.1424675035",
        endereco: "entry.913822401",
        historicoBallet: "entry.768277518",
        maeEDados: "entry.134429960",
        paiEDados: "entry.1843484607",
        emailResponsavel: "entry.1692384818",
        anamneseHistorico: "entry.1622679432",
        anamneseDiagnosticos: "entry.1819054514",
        anamneseSintomas: "entry.1033369322",
        anamneseRestricoesObjetivos: "entry.603753887",
        aceiteTermos: "entry.1080708493",
        assinaturaStatus: "entry.73127364"
      }
    }
  }
};
