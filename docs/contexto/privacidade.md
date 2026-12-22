# Privacidade, acessibilidade e conformidade (seção 12)

> Parte do `CLAUDE.md` do Pinny, separada para economizar tokens. Leia quando: toda funcionalidade nova que coleta dado, pede permissão, usa SDK ou mexe em acessibilidade; antes de publicar.

> **O app não será publicado nas lojas** (decisão do autor, 2026-12-22). O que é só de loja (link público, rótulos de privacidade, classificação etária, descrição) fica como referência, sem tarefa aberta. As regras dentro do app continuam valendo.

## 12. Regras de privacidade, acessibilidade e conformidade

Esta seção adapta ao app uma checklist de 20 pontos de conformidade. Como o projeto é um **app mobile publicado no Brasil**, a referência principal é a **LGPD** (Lei Geral de Proteção de Dados), além das regras da **App Store** e da **Google Play**.

Cada regra indica se vale **agora (v1)**, **quando acontecer** (só se a condição surgir) ou se **não se aplica** ao app.

> Este conteúdo é uma orientação técnica de produto, não aconselhamento jurídico. Antes de publicar nas lojas, revise os textos legais com cuidado.

### Princípio geral: privacidade por padrão

O app deve ser **local-first**: os dados do usuário (quadros, cards, fotos) ficam **no próprio aparelho** por padrão. Qualquer dado que saia do celular precisa de um motivo claro, aviso ao usuário e registro neste arquivo.

---

### Documentos legais

**1. Política de privacidade** — ✅ v1

- Obrigatória para publicar nas duas lojas, ainda mais porque o app acessa microfone, câmera, galeria, calendário e notificações.
- Deve explicar, em linguagem simples e amigável: quais dados são coletados, por quê, onde ficam, com quem são compartilhados (ex.: serviço de IA de voz), por quanto tempo e como apagá-los.
- Precisa estar acessível **dentro do app** (em Configurações) e por um link público (exigido no cadastro das lojas).

**2. Termos de uso** — ✅ v1

- Regras de uso do app, limitações de responsabilidade e, principalmente, o aviso de que a **IA pode interpretar a fala errado** e que o usuário deve conferir o card antes de confirmar.
- Acessível em Configurações.

**Status (etapa 12, 2026-12-21):**
- Os textos da política e dos termos (chaves `settings.privacy` e `settings.terms` do i18n, em `src/i18n/pt-BR.ts`) são **rascunho do Claude**. O autor revisa antes de publicar.
- O e-mail de contato está só em `src/constants/appInfo.ts` e pode ser trocado ali.
- A política precisa também de um link público para as lojas.

**3. Política de reembolso** — ⏳ quando acontecer

- Só será necessária se o app tiver compras ou assinaturas.
- Nesse caso, reembolsos seguem as regras da App Store e da Google Play, e o app deve explicar isso claramente.

**4. Política de cookies** — 🚫 não se aplica ao app

- Apps nativos não usam cookies. Só passa a valer se houver um **site ou landing page** do app com analytics. Nesse caso, o site precisa da política.

---

### Consentimento e coleta de dados

**5. Banner de consentimento de cookies** — 🔁 adaptado para mobile

- O equivalente mobile é o **pedido de permissão de rastreamento**.
- Se algum dia houver analytics ou SDK que rastreie o usuário, no iOS é obrigatório o pedido de **App Tracking Transparency (ATT)**, e na LGPD o consentimento deve ser livre e opcional.
- Na v1, o ideal é **não rastrear** o usuário, e assim não precisar de nada disso.

**6. Consentimento nos formulários e permissões** — ✅ v1 (muito importante)

- Peça cada permissão **só no momento em que ela for necessária** (*just-in-time*), nunca tudo na abertura do app:
  - **Microfone e reconhecimento de voz:** ao tocar no botão de voz pela primeira vez.
  - **Câmera / galeria:** ao adicionar a primeira foto em um card.
  - **Calendário:** ao ativar o toggle de sincronização.
  - **Notificações:** ao criar o primeiro card com lembrete.
- Antes do pedido do sistema, mostre uma **tela curta e amigável explicando o porquê** da permissão.
- Se o usuário negar, o app **continua funcionando** sem aquela função e explica como reativar nas configurações do celular. Nunca bloqueie o app por uma permissão negada.
- Os textos de permissão (`NSMicrophoneUsageDescription`, `NSCameraUsageDescription`, `NSCalendarsUsageDescription` etc. no iOS) devem ser claros, específicos e em português.
- Sincronização com o calendário e envio de voz para IA começam **desligados** e só funcionam após ação do usuário.
- **Permissões nativas (etapa 12, 2026-12-21):** as descrições do `app.json` foram revisadas e já estão em português. A do calendário ganhou a menção ao iCloud; para ela chegar ao Info.plist, rode `npx expo prebuild`. A folha de permissão do calendário (2026-12-22) segue o mesmo texto: não diz mais que nada sai do celular, porque o iCloud pode sincronizar o calendário "Pinny". O `NSLocalNetworkUsageDescription`, em inglês, é só do dev client.

**7. Sem dados desnecessários** — ✅ v1

- Colete apenas o mínimo necessário para cada função.
- A v1 **não precisa de conta, e-mail ou login**. Não peça.
- **Exceção decidida em 2026-10-28, implementada na etapa 12 (2026-12-21):** na primeira abertura, o app pede um **nome ou apelido** para a saudação. Ele fica **só no aparelho**, guardado em `preferences` com a chave `userName`, nunca sai dele, e entra em "Apagar todos os meus dados". Citar esse dado na política de privacidade.
- Áudio de voz: envie para processamento apenas o necessário e **não guarde a gravação** depois que o card for criado.
- Fotos anexadas ficam no armazenamento local do app. Remova metadados sensíveis (ex.: localização GPS do EXIF) quando possível.
- Leia do calendário do celular apenas o necessário para a sincronização.

**8. Auditar SDKs de terceiros** — ✅ v1

- Mantenha nesta seção uma lista de **toda biblioteca ou serviço externo que acesse dados do usuário** (IA de voz, reconhecimento de fala, analytics, crash reporting etc.), com: o que coleta, para onde envia e por quê.
- Prefira bibliotecas sem coleta de dados. Antes de adicionar uma dependência nova, verifique se ela envia dados para fora.
- Essa lista é a base para preencher os **"Rótulos de privacidade" da App Store** e a seção **"Segurança dos dados" da Google Play**, que precisam ser fiéis ao que o app realmente faz.
- Desde iOS 17, inclua o **Privacy Manifest** (`PrivacyInfo.xcprivacy`) e confira se as bibliotecas usadas também têm o seu.

| SDK / serviço | Dados acessados | Enviado para | Motivo |
|---|---|---|---|
| `expo-sqlite` + `drizzle-orm` | Quadros, cartões, etiquetas, checklist e registros de anexos | Nada sai do aparelho (banco local `pinny.db`) | Persistência local-first |
| `expo-crypto` | Nenhum dado do usuário (só gera IDs aleatórios) | — | IDs únicos |
| `lucide-react-native`, `react-native-svg`, `expo-glass-effect`, `expo-haptics`, `@expo/ui`, `nativewind`, `zod`, `drizzle-zod` | Nenhum | — | Interface e validação |
| `expo-sensors` (acelerômetro) e o módulo local `shake-to-undo` | Movimento do aparelho, só para detectar o chacoalhar, e a opção "Agitar para Desfazer" do iOS | Nada sai do aparelho; nada é gravado | Desfazer ao chacoalhar |
| `expo-image-picker` | Câmera (com permissão, pedida no primeiro uso) e as fotos que o usuário escolhe na galeria (sem permissão: PHPicker) | Nada sai do aparelho | Anexar fotos aos cartões |
| `expo-notifications` | Título do cartão, prazo e nome do quadro, só para montar o lembrete; permissão de notificações (pedida na primeira vez que um prazo é salvo com lembrete) | Nada sai do aparelho: só notificações locais, sem push (`enableRemoteNotifications: false`) | Lembretes dos cartões |
| Módulo local `live-activity` (ActivityKit) e a extensão `PinnyLiveActivity` (WidgetKit) | Título do cartão, prazo, nome da coluna e andamento do checklist do cartão com prazo próximo, só para mostrar na tela bloqueada e na Dynamic Island | Nada sai do aparelho: sem push (não usa `pushType`) e sem servidor, o que também não pede permissão do app (o usuário pode desligar as Atividades ao Vivo nos Ajustes do iPhone). O título fica visível na tela bloqueada, como o das notificações. "Apagar todos os meus dados" encerra a Live Activity | Cartão com prazo próximo na tela bloqueada |
| `expo-calendar` | Escreve os prazos num calendário "Pinny" do iPhone e, só com "Mostrar eventos do celular" ligado, lê os eventos dos calendários que o usuário escolher para mostrar na Agenda (permissão pedida ao ligar uma das duas opções) | Nada sai do aparelho: os eventos lidos não são guardados; o calendário "Pinny" fica no próprio aparelho (o iCloud do usuário pode sincronizá-lo, como qualquer calendário dele) | Sincronização com a agenda do celular e eventos do celular na Agenda |
| `expo-image-manipulator`, `expo-file-system` | As fotos escolhidas: regravadas sem EXIF (sem localização), reduzidas e guardadas na pasta do app | Nada sai do aparelho | Anexos e miniaturas |
| `expo-speech-recognition` | Microfone (permissão pedida na primeira vez que a tela de voz abre), só enquanto o usuário fala um cartão | Nada sai do aparelho: o reconhecimento roda no iPhone (`requiresOnDeviceRecognition`), o áudio não é gravado e a transcrição só vira a prévia do cartão | Criar o cartão falando |
| Foundation Models da Apple (módulo local `apple-intelligence`) | A frase transcrita e os nomes das colunas do quadro, só para montar a prévia do cartão | Nada sai do aparelho: o modelo roda no iPhone (Apple Intelligence), sem nuvem; nada é guardado | Preencher o cartão falado |

---

### Design honesto

**9. Sem dark patterns** — ✅ v1

- Combina com o tom amigável do app. É proibido:
  - Pedidos de permissão ou avaliação insistentes ou enganosos.
  - Botões de "recusar" escondidos, apagados ou com texto que culpe o usuário ("Não, prefiro ficar desorganizado").
  - Notificações manipuladoras para forçar o uso.
  - Dificultar apagar dados ou desativar funções.
- Ações destrutivas (excluir coluna, quadro ou pasta) pedem confirmação clara e, sempre que possível, permitem desfazer (ver shake to undo).

**10. Sem taxas escondidas** — ⏳ quando acontecer

- Se houver monetização, o preço e o que está incluso devem aparecer **antes** da compra.
- Atenção especial à **IA de voz**: se ela gerar custo e for limitada ou paga, isso deve ficar claro desde o início, nunca revelado depois.

**11. Sem avaliações falsas** — ✅ v1

- Nada de depoimentos inventados na página da loja, no site ou no portfólio.
- Pedidos de avaliação devem usar a API oficial (`SKStoreReviewController` no iOS e In-App Review no Android), no máximo de vez em quando, e nunca oferecer recompensa em troca de nota.

**12. Sem afirmações sem comprovação** — ✅ v1

- Na descrição da loja, no README e no portfólio, não prometa o que o app não faz.
- Exemplos a evitar: "100% seguro", "a IA nunca erra", "seus dados nunca saem do celular" (falso se o áudio vai para um serviço externo).
- Descreva os recursos de forma precisa.

---

### Acessibilidade

O diferencial do app é o arraste de cards, que por natureza **não é acessível** para quem usa leitor de tela ou tem dificuldade motora. Por isso, acessibilidade é prioridade, não detalhe.

**13. Texto alternativo** — ✅ v1

- Todo elemento interativo e toda imagem relevante precisam de `accessibilityLabel` (e, quando útil, `accessibilityHint` e `accessibilityRole`).
- Cards devem ser lidos de forma completa. Exemplo: "Card Estudar para a prova, prioridade alta, prazo amanhã às 14h, 2 de 5 subtarefas concluídas".
- Fotos anexadas: permitir uma legenda ou usar um rótulo descritivo.
- Ilustrações puramente decorativas devem ser ocultadas do leitor de tela.

**14. Contraste de cores** — ✅ v1 (risco alto com a paleta pastel)

- Siga o **WCAG 2.1 AA**: contraste mínimo de **4.5:1** para texto normal e **3:1** para texto grande, ícones e bordas importantes.
- Use tons escuros para textos sobre fundos pastéis.
- Etiquetas coloridas, prioridades e estados de prazo **não podem depender só de cor**. Sempre combine com texto, ícone ou forma (ex.: prazo vencido tem ícone e texto, não só uma borda colorida).
- Verifique o contraste dos tokens de cor assim que forem definidos.

**15. Navegação acessível** — 🔁 adaptado para mobile

- No mobile, o equivalente da navegação por teclado é o suporte a **VoiceOver (iOS) e TalkBack (Android)**, além de teclados externos e controle por botão.
- **Obrigatório:** toda ação feita por gesto precisa de uma alternativa sem gesto:
  - Arrastar card → ação **"Mover para..."** (escolher coluna e posição) no menu do card e como `accessibilityActions`.
  - Reordenar colunas → opções "Mover para a esquerda / direita".
  - Seleção em lote → modo de seleção acessível por botões.
  - Shake to undo → botão ou aviso com **"Desfazer"** visível (ex.: snackbar). O gesto de chacoalhar deve poder ser desativado.
- Ordem de foco lógica, áreas de toque de no mínimo **44×44pt (iOS) / 48×48dp (Android)**.
- Respeitar o **tamanho de fonte do sistema** (Dynamic Type) sem quebrar o layout.
- Respeitar a opção **"Reduzir movimento"**: suavizar ou desligar animações não essenciais, como inclinação de cards e ondas sonoras.

---

### Transparência e públicos específicos

**16. Dados do responsável pelo app** — ✅ v1

- Na loja e dentro do app (tela "Sobre", em Configurações): nome do desenvolvedor, e-mail de contato para suporte e privacidade, e versão do app.
- A LGPD exige um canal para o titular exercer seus direitos. Esse e-mail cumpre esse papel.

**17. Consentimento de idade para dados de crianças** — ✅ v1 (cuidado com o estilo fofo)

- O visual fofo e pastel pode atrair crianças, mas o app é voltado a **público geral**, não infantil.
- Defina a **classificação etária** corretamente nas lojas e **não** cadastre o app como infantil (isso traz regras bem mais rígidas).
- Pela LGPD, dados de crianças exigem consentimento de um dos pais. Como a v1 não coleta dados pessoais em servidor, o risco é baixo. Mas, se o app passar a ter contas ou enviar dados, avalie um aviso de idade.
- O pet/mascote (futuro) reforça esse ponto. Revise esta regra quando ele entrar.

**18. Link de descadastro em e-mails** — ⏳ quando acontecer

- A v1 não envia e-mails.
- Equivalente atual: **notificações**. O usuário deve conseguir desativar lembretes e qualquer tipo de notificação facilmente, nas Configurações do app.
- Se no futuro houver e-mails (ex.: newsletter), todos precisam de link de descadastro de um clique.

**19. Licença de fontes e imagens** — ✅ v1

- A Nunito (fonte do app) é distribuída pela licença **SIL Open Font License**, que permite uso em apps. Mantenha o arquivo de licença junto à fonte no projeto.
- Ícones, ilustrações dos estados vazios e templates: use apenas material próprio, gerado com direitos claros ou com licença que permita uso comercial. Registre a origem de cada pacote.
- Ilustrações geradas por IA (incluindo pelo Figma): confira os termos de uso da ferramenta.
- **Fotos de exemplo** em `mobile/Pinny/assets/images/samples/` (`desk-proposal.jpg`, `desk-references.jpg`): vêm do Figma do projeto, geradas pela IA do Figma. Uso só na galeria de desenvolvimento; **não podem ir para a versão publicada** sem conferir os termos da ferramenta.
- Crie uma tela de **"Licenças de código aberto"** em Configurações listando as bibliotecas usadas.

**20. Pedido de exclusão de dados** — ✅ v1

- Em Configurações, opção **"Apagar todos os meus dados"**, com confirmação clara, que remove quadros, cards, fotos, histórico e preferências.
- Ao desativar a sincronização com o calendário, oferecer remover os eventos que o app criou.
- Se no futuro houver contas: a App Store exige **exclusão de conta dentro do app**, e a Google Play exige também um **link externo** para pedir a exclusão. A LGPD garante ao usuário o direito de pedir a exclusão dos seus dados.
- Opcional e bem-visto: **exportar os dados** (ex.: JSON) antes de apagar, atendendo ao direito de portabilidade da LGPD.

---

### Resumo: o que entra nas telas por causa desta seção

- **Configurações** ganha: Política de privacidade, Termos de uso, Sobre (contato e versão), Licenças de código aberto, Notificações (desativar), Desfazer ao chacoalhar (desativar), Exportar dados e Apagar todos os meus dados.
- **Telas de explicação de permissão** antes de microfone, câmera/galeria, calendário e notificações.
- **Menu do card** com a ação "Mover para...".
- **Snackbar de "Desfazer"** após ações importantes.

### Checklist antes de publicar

- [ ] Política de privacidade e termos de uso publicados e linkados no app e nas lojas
- [ ] Rótulos de privacidade (App Store), Segurança dos dados (Google Play) e Privacy Manifest preenchidos de acordo com a tabela de SDKs
- [ ] Todas as permissões pedidas no momento certo, com explicação, e o app funciona se forem negadas
- [ ] Contraste AA conferido em todos os tokens de cor
- [ ] Fluxos principais testados com VoiceOver e TalkBack, incluindo "Mover para..."
- [ ] Fonte grande do sistema e "Reduzir movimento" testados
- [ ] Classificação etária definida
- [ ] Licenças de fontes, ícones e ilustrações registradas
- [x] "Apagar todos os meus dados" funcionando
- [ ] Descrição da loja revisada, sem promessas exageradas
