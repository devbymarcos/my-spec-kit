## Spec-Driven Development

Contexto global do projeto (steering), carregado junto com este arquivo:
- Produto: @docs/steering/product.md
- Stack, padrões de código e comandos de verificação: @docs/steering/tech.md
- Estrutura do projeto: @docs/steering/structure.md

O steering pode ter sido escrito antes do kit, com outros títulos ou outra organização: procure cada informação pelo conteúdo, não pelo título da seção. Outros arquivos de `docs/steering/` também são regras do projeto: leia os que tratam da área de cada tarefa.

Funcionalidades seguem o fluxo de specs: `requirements.md` → `design.md` → `tasks.md` → implementação, com aprovação entre cada fase (Status `rascunho` → `aprovado` → `implementado`). As specs ficam versionadas em `specs/NNN-<feature>/`, com modelos em `specs/_templates/`; as concluídas podem ser arquivadas em `specs/_concluidas/NNN-<feature>/`, e as que não serão mais seguidas, em `specs/_descontinuadas/NNN-<feature>/`. As duas pastas são só consulta: não retome nem altere uma spec arquivada, e não reutilize o número dela. Spec descontinuada não é fonte da verdade: não implemente nem use como regra o que ela descreve. Este arquivo e o `docs/steering/` funcionam como a constituição do projeto: todo `design.md` deve passar pelo checklist deles.
- Comandos: `/spec-new` → `/spec-design` → `/spec-tasks` → `/spec-implement` (após a aprovação do `tasks.md`, executa todas as tarefas pendentes em sequência; com um número, só aquela)
- Commit e push: `/git` segue as regras de branch e commit deste arquivo (ou do histórico, se não houver) e só executa depois da confirmação
- **Nunca faça commit na branch principal** (ex.: `main`, `master`). Se estiver nela, crie antes uma branch para a feature (com autorização). Só faça commit na principal se este arquivo permitir explicitamente.
- **Commit e push só salvam o trabalho:** não rode testes, build nem lint antes de cada commit ou push. Hooks do repositório continuam valendo. Os comandos de `docs/steering/tech.md` › Comandos de verificação rodam ao fim de cada tarefa do `tasks.md` (se a seção separar os comandos por tarefa, só esses, na área tocada) e, todos, na tarefa de verificação final, antes do PR.
- **Teste que falha se corrige no código, nunca no teste.** Teste de acordo com a regra de negócio não é apagado, comentado, pulado, afrouxado nem tem o valor esperado trocado sem autorização expressa da pessoa para aquele teste. A exceção é um critério de aceite aprovado que mude a regra explicitamente. Se o teste parecer errado, pare e explique a divergência antes de mexer nele.
- Steering: `/spec-steering [product|tech|structure] [contexto]` cria ou atualiza `docs/steering/` a partir do contexto dado, do código e de perguntas sobre o que faltar
- Padrões visuais (opcional, só em front e fullstack): se existir `docs/steering/style.md`, siga-o em qualquer mudança visual.
- Guia: `specs/README.md`
- Requisitos sempre em EARS. Dúvidas de regra de negócio são perguntadas, nunca assumidas.
- **Aprovações são interativas.** Toda aprovação de transição de fase (`requirements` → `design` → `tasks` → `implement`) deve ser solicitada com a ferramenta de perguntas do agente, oferecendo a opção recomendada de aprovar e seguir automaticamente para a próxima etapa (ex.: `(Recomendado) Aprovar e avançar para /spec-design`). Quando a pessoa escolher a opção de aprovação, altere o Status do arquivo para `aprovado` e execute a etapa seguinte imediatamente, sem exigir confirmação extra por texto.
- **Tarefas aprovadas são executadas por inteiro.** A aprovação do `tasks.md` autoriza todas as tarefas: implemente uma após a outra, até a verificação final, sem pedir aprovação nem perguntar se deve continuar entre elas. Só interrompa por divergência na spec, falha de verificação que a tarefa não consegue resolver ou dúvida de regra de negócio.
- **Perguntas são interativas.** Sempre que precisar perguntar algo à pessoa, use a ferramenta de perguntas do agente (no Claude Code, `AskUserQuestion`), em vez de uma lista numerada para ela responder por texto:
  - até 4 perguntas por vez, cada uma com um título curto e de 2 a 4 opções de resposta;
  - as opções são sugestões concretas, tiradas do contexto, do código ou de práticas usuais, cada uma com uma descrição curta do que implica; a recomendada vem primeiro, com "(Recomendado)" no rótulo;
  - não crie a opção "Outro": a ferramenta já oferece um campo livre para respostas diferentes;
  - use seleção múltipla quando as opções não se excluem (ex.: quais módulos existem);
  - só pergunte por texto quando não houver sugestão razoável (ex.: descrever o produto com as próprias palavras).
- **Regras de negócio existentes não podem ser alteradas** sem um critério de aceite aprovado que diga isso explicitamente.
- Se existir uma spec para a tarefa atual, ela é a fonte da verdade. Divergências entre código e spec devem ser apontadas ao usuário antes de implementar.