# Specs: Spec-Driven Development

Toda funcionalidade nasce como uma spec antes de virar código. A spec é a fonte da verdade: se o código e a spec divergirem, um dos dois está errado e precisa ser corrigido.

## Fluxo

Cada feature passa por quatro fases, sempre nesta ordem. Uma fase só começa depois que a anterior foi **revisada e aprovada** por uma pessoa.

| Fase | Arquivo | Pergunta que responde | Comando |
| --- | --- | --- | --- |
| 1. Requisitos | `requirements.md` | **O quê** e **por quê**? | `/spec-new <nome-da-feature> [descrição]` ou `/spec-new #<nº-da-issue>` |
| 2. Design | `design.md` | **Como** vamos construir? | `/spec-design <nome-da-feature>` |
| 3. Tarefas | `tasks.md` | **Em que passos**? | `/spec-tasks <nome-da-feature>` |
| 4. Implementação | código | Executar todas as tarefas aprovadas, em sequência | `/spec-implement <nome-da-feature> [nº-da-tarefa]` |

Para aprovar uma fase, mude o **Status** do arquivo para `aprovado` (ou peça ao agente).

Antes da primeira spec, preencha o steering com `/spec-steering [contexto]`: ele parte do contexto que você passar (texto livre ou caminhos de arquivos), lê o código, se o projeto já existir, e pergunta só o que faltar.

Em projetos front e fullstack, os padrões visuais (cores, tipografia, modo escuro…) são opcionais. Quando quiser defini-los, use `/spec-style`, que cria `docs/steering/style.md`. Se o arquivo existir, design e implementação passam a segui-lo.

## Estrutura

```
specs/
├── _templates/              # modelos, não editar por feature
│   ├── requirements.md
│   ├── design.md
│   └── tasks.md
├── _concluidas/             # specs entregues (opcional, só consulta)
│   └── 001-nome-da-feature/
├── _descontinuadas/         # specs que não serão mais seguidas (opcional, só consulta)
│   └── 002-nome-da-feature/
└── 003-nome-da-feature/     # uma pasta por feature, numerada
    ├── requirements.md
    ├── design.md
    └── tasks.md
```

- Pastas numeradas (`001-`, `002-`…) em kebab-case. Uma spec criada a partir de uma issue usa o número da issue (`#42` → `042-`); as demais usam o maior número existente mais um, contando também as arquivadas em `_concluidas/` e `_descontinuadas/`. Se o projeto trabalha com issues, comece toda spec por uma issue, para os números não colidirem.
- O campo **Status** no topo de cada arquivo indica a fase: `rascunho` → `aprovado` → `implementado`.
- O contexto global (produto, stack, estrutura e comandos de verificação) fica em [docs/steering/](../docs/steering/) e vale para todas as specs.
- As specs são versionadas: a pasta vai no commit e no PR junto com o código.

## Specs arquivadas

Para manter em `specs/` só o que está em andamento, uma spec pode ser arquivada. É opcional e feito pela pessoa, ou pelo agente a pedido dela:

| Pasta | Para quê | Quando |
| --- | --- | --- |
| `specs/_concluidas/` | Specs entregues | Os três arquivos em `implementado` e o PR já integrado |
| `specs/_descontinuadas/` | Specs que não serão mais seguidas | Em qualquer fase, por decisão da pessoa |

- Ao descontinuar, mantenha o **Status** como está (ele mostra até onde a spec chegou) e acrescente no cabeçalho do `requirements.md` a linha `- **Descontinuada:** <data> — <motivo>`. Se outra spec a substituir, cite-a no motivo.
- Se parte da spec descontinuada já virou código, diga no motivo o que ficou. Mover a pasta não desfaz código: manter ou remover o que ficou é uma decisão à parte.
- Mova a pasta inteira, sem mudar o número nem o nome (ex.: `git mv specs/001-nome-da-feature specs/_concluidas/001-nome-da-feature`; crie a pasta de destino antes, se não existir). Ajuste os links relativos, dentro dela e para ela, que a mudança quebrar.
- O número continua ocupado: `/spec-new` não o reutiliza.
- A spec arquivada é só consulta: `/spec-design`, `/spec-tasks` e `/spec-implement` param se ela for indicada. Para mudar o que uma concluída entregou, crie uma spec nova. Para reabrir uma spec, mova a pasta de volta para `specs/` e, se era descontinuada, tire a linha **Descontinuada** e revise os requisitos antes de seguir.

## Regras

1. Sem spec aprovada, sem código de feature (correções triviais e ajustes de infraestrutura estão dispensados).
2. Requisitos usam o formato EARS (`QUANDO … ENTÃO o sistema DEVE …`) para serem testáveis.
3. Toda tarefa em `tasks.md` referencia os requisitos que atende (ex.: `_Requisitos: 1.2, 2.1_`).
4. Regra de negócio existente só muda se um critério de aceite aprovado disser isso explicitamente. As regras atuais das áreas tocadas ficam em **Comportamento existente preservado** e ganham teste de regressão.
5. Mudou o entendimento durante a implementação? Atualize a spec primeiro, depois o código.
6. Teste que falha se corrige no código, nunca no teste. Um teste que protege regra de negócio só muda com um critério de aceite aprovado que mude a regra, ou com autorização expressa da pessoa.
