# Ballet PTC 2027 — Landing Page + Rematrícula + Matrícula (10 vagas/turma)

Site moderno, leve e 100% gratuito (pronto para **GitHub Pages**) para o **Ballet PTC 2027** (Paraguaçu Tênis Clube — Paraguaçu Paulista/SP).

## O que está incluído

- **`index.html`** — Landing page editorial com foto de destaque, galeria do último espetáculo (com lightbox), cards das 4 turmas com contador de vagas `/10`, Disposições Gerais e acesso separado para **Rematrícula** e **Nova Matrícula**.
- **`rematricula.html`** — Página dedicada de **Rematrícula 2027** em 3 etapas enxutas + geração de **Comprovante de Rematrícula**.
- **`matricula.html`** — Página dedicada de **Nova Matrícula 2027** em 4 etapas completas (Ficha de Inscrição + todos os 10 itens da **Anamnese** + **Termo de Autorização de Uso de Imagem** com CPF e assinatura na tela) + **limite de 10 vagas por turma** com transição automática para **Lista de Espera**.
- **Comprovante Oficial (`js/comprovante.js`)** — Gera protocolo único (`PTC-2027-RM-XXXX`, `PTC-2027-MT-XXXX`, `PTC-2027-LE-XXXX`), permite **Imprimir / Salvar PDF (A4)**, **Baixar em PNG (1080×1520)** e **Enviar no WhatsApp**.
- **`google-apps-script/controle-vagas.gs`** — Script opcional (gratuito) que lê apenas a contagem por turma da planilha do Google Forms para sincronizar o limite de 10/10 entre todos os celulares.

---

## 1. Como colocar as fotos do último espetáculo

Salve suas fotos dentro da pasta:

```text
assets/fotos-espetaculo/
```

Use exatamente estes nomes (JPG, ideal até 1 MB cada):
- `hero.jpg` (capa principal do site)
- `foto-01.jpg` até `foto-06.jpg` (galeria)

Se quiser usar outros nomes ou quantidade de fotos, edite `fotoHero` e `galeria` em **`js/config.js`**.

---

## 2. Como configurar as turmas e WhatsApp

Abra **`js/config.js`** e ajuste:
- `whatsapp`: número da professora com DDI + DDD (ex.: `"5518999999999"`).
- `turmas`: nomes, faixas etárias, dias/horários e `limiteVagas` (já configurado em `10` para todas).

---

## 3. Como conectar aos 2 Google Forms (grátis)

> **Jeito automático em 30 segundos *(recomendado)*:** abra https://script.google.com, crie um novo projeto, cole o arquivo **`google-apps-script/criar-forms-automatico.gs`**, salve e execute **`criarFormulariosBalletPTC2027`**. Ele cria sozinho a Planilha Google + os 2 Google Forms com todas as perguntas e imprime no log o bloco `GOOGLE_FORMS: { ... }` pronto (com todos os `entry.XXXX`) para colar em `js/config.js`. Implantando o mesmo projeto como *App da Web* (`doGet()`), ele também ativa automaticamente o limite global `10/10` entre todos os celulares!

Enquanto `actionUrl` estiver vazio em `js/config.js`, o site funciona em **Modo Demonstração** (permite testar o formulário, o limite de 10 vagas e a geração do comprovante normalmente).

### A) Crie o Google Form de **Rematrícula** com estas perguntas (todas do tipo *Resposta curta* ou *Parágrafo*):
1. Protocolo
2. Data de Envio
3. Turma Anterior
4. Tempo de Ballet
5. Turma 2027
6. Nome do(a) Aluno(a)
7. Data de Nascimento
8. Idade
9. CPF do(a) Aluno(a)
10. Endereço
11. Responsável Principal e Contatos
12. Contato Secundário
13. Atualização de Saúde
14. Aceite dos Termos (Disposições + Imagem)
15. Status da Assinatura Digital

### B) Crie o Google Form de **Nova Matrícula** com estas perguntas (todas do tipo *Resposta curta* ou *Parágrafo*):
1. Protocolo
2. Status da Vaga *(receberá `MATRÍCULA CONFIRMADA` ou `LISTA DE ESPERA`)*
3. Data de Envio
4. Turma 2027 *(receberá `[baby-class]`, `[infantil-1]`, `[infantil-2]` ou `[juvenil]`)*
5. Nome do(a) Aluno(a)
6. Sexo
7. Data de Nascimento
8. Idade
9. CPF do(a) Aluno(a)
10. Endereço
11. Histórico no Ballet
12. Dados da Mãe
13. Dados do Pai
14. E-mail Principal / Título PTC
15. Anamnese — Identificação e Histórico
16. Anamnese — Problemas Diagnosticados
17. Anamnese — Sintomas
18. Anamnese — Alergias, Lesões, Restrições e Objetivos
19. Aceite dos Termos (Disposições + Imagem)
20. Status da Assinatura Digital

### C) Pegue a URL `formResponse` e os códigos `entry.XXXX`
1. No Google Forms, clique nos 3 pontinhos (`⋮`) → **Gerar link preenchido previamente**.
2. Preencha qualquer texto curto em cada pergunta e clique em **Gerar link** → **Copiar link**.
3. No link copiado:
   - Troque `/viewform?...` por `/formResponse` → esse é o `actionUrl`.
   - Cada parâmetro `entry.123456789=...` é o código da respectiva pergunta → cole em `entries` dentro de **`js/config.js`**.
4. Importante: nas configurações do Google Forms, desative **"Exigir login"** e **"Limitar a 1 resposta"** para que o envio funcione direto pela landing page.

---

## 4. Como ativar o limite global de 10/10 vagas entre todos os celulares

1. No Google Form de **Nova Matrícula**, clique em **Respostas → Vincular ao Planilhas Google**.
2. Na planilha aberta, clique em **Extensões → Apps Script**.
3. Cole o conteúdo do arquivo **`google-apps-script/controle-vagas.gs`**.
4. Clique em **Implantar → Nova implantação → App da Web**:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
5. Copie a URL gerada (termina em `/exec`) e cole em **`APPS_SCRIPT_VAGAS_URL`** no arquivo **`js/config.js`**.

> O endpoint devolve somente o número de inscritos por turma (`{"baby-class": 4, ...}`), sem expor nenhum dado pessoal.

---

## 5. Como publicar no GitHub Pages (grátis)

1. Crie um repositório público no GitHub (ex.: `ballet-ptc-2027`).
2. Envie todos os arquivos desta pasta (`ballet-ptc-2027/`) para a branch `main`.
3. No repositório, vá em **Settings → Pages**.
4. Em **Source**, escolha **Deploy from a branch** → Branch `main` → pasta `/ (root)` → **Save**.
5. Em 1–2 minutos seu site estará online em `https://SEU-USUARIO.github.io/ballet-ptc-2027/`.
