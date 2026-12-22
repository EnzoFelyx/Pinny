# Roadmap depois da v1 (seção 10)

> Parte do `CLAUDE.md` do Pinny, separada para economizar tokens. Leia quando: ao pensar em algo fora da v1.

## 10. Roadmap (depois da v1)

Funcionalidades já desejadas, mas fora da primeira versão:

- **Pet/mascote fofo** (animal ou robô) que reage às interações do usuário. Ele pode ter o mesmo nome do app.
- **Tema claro/escuro.**
- **Cores e tema personalizáveis**, incluindo cor por coluna.
- **Virtualização do quadro** (adiada em 2026-11-03): montar só os cartões visíveis de cada coluna (mais uma margem), usando as posições absolutas e as alturas que o arraste já calcula, e só as colunas perto da tela (com um espaço do mesmo tamanho no lugar das outras). Alternativa mais simples: paginar a montagem (ex.: 30 cartões por vez, mais ao rolar). Os dados continuam carregados inteiros; só a montagem é limitada. Cuidados: o cartão segurado nunca é desmontado durante o arraste, e o VoiceOver só enxerga o que está montado.
- **Reordenar quadros na tela da pasta** (tirado da etapa 8 em 2026-12-01, decisão do autor): ficaria redundante. O "Fixar na Início" já escolhe os quadros da prévia da Início, e a busca por nome resolve achar um quadro na pasta. O arraste já aparece no quadro kanban, e segurar um quadro abre o menu de contexto, o que entraria em conflito com o gesto.
- **Widget de tela inicial** (pequeno e médio), mostrando os próximos cartões (tirado da etapa 13 em 2026-12-21, decisão do autor): falta a tela no Figma.
- **Android:** o desenvolvimento volta quando o autor pedir.
- **Publicação nas lojas:** fora dos planos (decisão do autor, 2026-12-22). Se mudar, ver o "Checklist antes de publicar" em `docs/contexto/privacidade.md`.
