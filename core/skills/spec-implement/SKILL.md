---
name: spec-implement
description: Implementa todas as tarefas pendentes (ou só a tarefa indicada) de uma spec aprovada (fase 4).
argument-hint: <nome-ou-numero-da-feature> [numero-da-tarefa]
disable-model-invocation: true
---

Implemente as tarefas da spec indicada: $ARGUMENTS

1. Localize a pasta em `specs/` e confira também `specs/_concluidas/` (entregues) e `specs/_descontinuadas/` (abandonadas), se existirem.
   - Se a spec só existir em uma dessas duas pastas, pare: não a altere, não a mova nem crie outra no lugar. Ela só é reaberta se a pessoa pedir para mover a pasta de volta para `specs/`.
     - Em `specs/_concluidas/`: avise que ela está concluída. Para mudar o que ela entregou, o caminho é uma spec nova com `/spec-new`.
     - Em `specs/_descontinuadas/`: avise que ela foi descontinuada e diga o motivo registrado no `requirements.md`.
   - Se a entrada corresponder a mais de uma pasta, pergunte qual é (pergunta interativa).
   - Leia `requirements.md`, `design.md` e `tasks.md`. Se `tasks.md` não estiver `aprovado`, pare e peça aprovação.
2. Defina o escopo:
   - se um número de tarefa foi informado, implemente **apenas essa tarefa**;
   - se não, implemente **todas as tarefas não marcadas**, em ordem, uma após a outra, até a última (incluindo a verificação final). A aprovação de `tasks.md` já autoriza a execução do plano inteiro: não pare entre tarefas para pedir aprovação nem para perguntar se deve continuar.
3. Para cada tarefa do escopo:
   1. Siga o arquivo de instruções do projeto e `docs/steering/` (incluindo `style.md`, se existir). É proibido alterar comportamento existente que não esteja em um critério de aceite (validação, cálculo, status, permissão, mensagem, formato de resposta).
   2. Rode os comandos de `docs/steering/tech.md` › Comandos de verificação. Se a seção separar os comandos **por tarefa** dos da **verificação final**, rode os por tarefa (só na área que a tarefa tocou; a suíte completa do lado afetado se ela mexeu em peça compartilhada) e, na tarefa de verificação final, **todos** os da verificação final. Sem essa separação, rode todos a cada tarefa. Só marque `[x]` em `tasks.md` se todos passarem, e então siga para a próxima tarefa. Se a seção ainda não estiver preenchida, pare e pergunte os comandos (pergunta interativa, sugerindo os que existem no projeto, como scripts e CI).
   3. Se um teste falhar, corrija o **código**, nunca o teste. É proibido, sem autorização expressa da pessoa para aquele teste, apagar, comentar, pular (ex.: `skip`, `todo`, `ignore`), afrouxar a asserção (ex.: trocar valor exato por "qualquer", conferir menos campos, aumentar a tolerância), trocar o valor esperado pelo que o código devolve agora ou simular (mock) a parte que falha. Só um critério de aceite aprovado que mude a regra explicitamente permite atualizar o teste dela, citando o critério. Se o teste parecer errado (não bate com a regra ou com a spec), pare e explique antes de mexer nele.
4. Interrompa a sequência **somente** se:
   - a spec estiver errada ou incompleta: pare, explique a divergência e proponha a alteração na spec antes de seguir;
   - um comando de verificação falhar e a correção não estiver ao alcance da tarefa (ex.: exige mudar a spec, código fora do escopo ou um teste que protege regra de negócio): mostre o que falhou, a saída e o motivo provável;
   - surgir uma dúvida de regra de negócio que a spec não responde (pergunta interativa, nunca suposição).
   Ao interromper, diga quais tarefas foram concluídas, qual parou e por quê. Resolvido o motivo, continue da tarefa em que parou.
5. Quando todas as tarefas estiverem concluídas, atualize o Status dos três arquivos para `implementado`.
6. Termine com um resumo do que foi feito em cada tarefa e como verificar (teste ou `docs/steering/tech.md` › Verificação manual). Se todas as tarefas estiverem concluídas, lembre da revisão humana do PR. Não faça commit sem pedido explícito.
