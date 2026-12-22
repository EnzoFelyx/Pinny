# Etapa 13: Live Activity

> Descrita a partir de uma captura do Figma enviada pelo autor em 2026-12-21 (frame "Atividade ao vivo · Tela bloqueada"), porque o `megabrain run` não acessa o Figma. Leia quando: etapa 13. Imagem: `docs/contexto/etapa-13/01-atividade-tela-bloqueada.png`.

**Escopo (decisão do autor, 2026-12-21):** só a Live Activity, só no iPhone, em Swift próprio. Sem widget na tela de início.

## Tela bloqueada

Só o cartão do meio é do Pinny. Relógio, data, clima, fundo colorido, lanterna e câmera são do iPhone: não desenhe.

De cima para baixo, num cartão `surface` com cantos bem arredondados:
1. À esquerda, ícone de camadas e o nome "Pinny" em `primary` (o Figma mostra "miolo", ignore). À direita, uma pílula `butter` com relógio e "Faltam 19 min".
2. Título do cartão em ExtraBold, `textPrimary`: "Enviar proposta para a Marina".
3. À esquerda, "Hoje, 10:00 · Em andamento" (prazo e coluna) em `textSecondary`. À direita, "2 de 3" (checklist) em ExtraBold, `primary`.
4. Barra de progresso do checklist: `primary` sobre `border`.

As medidas não foram lidas do Figma: siga a proporção da imagem e as margens padrão do iOS.

## O que o Figma não cobre

- **Sem checklist:** esconder "2 de 3" e a barra.
- **Título longo:** até 2 linhas, com reticências.
- **Prazo vencido:** pílula `peach` com "Atrasado".
- **Dynamic Island:** o iOS exige uma versão nos iPhones que têm a cápsula. Fazer a mínima: ícone do Pinny de um lado e o tempo do outro; aberta, título e prazo.
- **Tempo restante:** usar o contador nativo do SwiftUI, sem o app precisar atualizar a cada minuto.

## Conferir antes de implementar

- As regras atuais do ActivityKit para iniciar com o app fechado e a duração máxima. O Pinny não tem servidor nem push, então a Live Activity pode depender de o app ter sido aberto antes do prazo. Se for assim, explique no resumo da etapa.
- Se a fonte Nunito funciona na extensão. Se não, usar a fonte do sistema arredondada.

## Conferido na implementação

Respostas dos pontos acima, registradas em 2026-12-22 (detalhes em `docs/decisoes/live-activity.md`):

- **Início só em primeiro plano:** o ActivityKit só inicia a Live Activity com o app em primeiro plano. Sem push, ela aparece quando o app foi aberto, ou voltou ao primeiro plano, com o prazo já nas próximas 24 h. Não inicia sozinha com o app fechado.
- **Duração:** 8 h ativa, mais até 4 h na tela bloqueada depois de encerrar.
- **Fonte:** a Nunito vai embutida na extensão (`UIAppFonts`), com fallback para a fonte do sistema.
