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
  // TURMAS 2027 — Limite de vagas definido individualmente por turma:
  // Baby Manhã (10), Baby 1 Tarde (10), Baby 2 Tarde (5),
  // Prep 1 Iniciante (5), Prep 1 Avançado (5), Prep 1 Manhã nova (15).
  // Total: 50 vagas abertas para novas matrículas.
  // "somenteRematricula: true" -> aparece somente na página de Rematrícula.
  // "turmaNovaProcura: true"   -> exibe aviso de abertura conforme a procura.
  // ------------------------------------------------------------------------
  turmas: [
    {
      id: "baby-manha",
      nome: "Baby Class — Manhã",
      faixaEtaria: "3 a 6 anos",
      horario: "Terça e Quinta · 10h00 às 10h50",
      descricao: "Período manhã. Primeiro contato com o ballet de forma lúdica, desenvolvendo coordenação, ritmo e expressão.",
      limiteVagas: 10,
      somenteRematricula: false,
      turmaNovaProcura: false
    },
    {
      id: "baby-1-tarde",
      nome: "Baby Class 1 — Tarde",
      faixaEtaria: "3 a 4 anos",
      horario: "Quarta e Sexta · 18h20 às 19h10",
      descricao: "Período tarde. Turma voltada para os primeiros passos, musicalidade e equilíbrio de forma leve e divertida.",
      limiteVagas: 10,
      somenteRematricula: false,
      turmaNovaProcura: false
    },
    {
      id: "baby-2-tarde",
      nome: "Baby Class 2 — Tarde",
      faixaEtaria: "5 a 6 anos",
      horario: "Terça e Quinta · 18h20 às 19h10",
      descricao: "Período tarde. Evolução da base infantil, postura, lateralidade e preparação para coreografias em grupo.",
      limiteVagas: 5,
      somenteRematricula: false,
      turmaNovaProcura: false
    },
    {
      id: "prep-1-iniciante",
      nome: "Preparatório 1 Iniciante — Tarde",
      faixaEtaria: "7 a 9 anos",
      horario: "Quarta e Sexta · 19h10 às 20h00",
      descricao: "Período tarde. Técnica clássica inicial com foco em alinhamento corporal, ritmo e repertório de palco.",
      limiteVagas: 5,
      somenteRematricula: false,
      turmaNovaProcura: false
    },
    {
      id: "prep-1-avancado",
      nome: "Preparatório 1 Avançado — Tarde",
      faixaEtaria: "10 a 14 anos",
      horario: "Terça e Quinta · 19h10 às 20h00",
      descricao: "Período tarde. Aperfeiçoamento de barra e centro, flexibilidade, resistência e expressividade artística.",
      limiteVagas: 5,
      somenteRematricula: false,
      turmaNovaProcura: false
    },
    {
      id: "prep-1-manha",
      nome: "Preparatório 1 — Manhã",
      faixaEtaria: "7 a 10 anos",
      horario: "Terça e Quinta · 09h10 às 10h00",
      descricao: "Período manhã. Formação clássica com foco em postura, musicalidade e coordenação motora.",
      limiteVagas: 15,
      somenteRematricula: false,
      turmaNovaProcura: true,
      observacao: "Turma nova — será aberta conforme a procura."
    },
    {
      id: "prep-2-ponta",
      nome: "Preparatório 2 — Iniciação de Ponta",
      faixaEtaria: "10 a 14 anos",
      horario: "Terça, Quarta e Quinta · Período Tarde",
      descricao: "Turma fechada para iniciação de ponta. Acompanhamento técnico intensivo em três dias semanais.",
      limiteVagas: 0,
      somenteRematricula: true,
      turmaNovaProcura: false,
      observacao: "Turma fechada para iniciação de ponta — exclusiva para rematrícula."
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
