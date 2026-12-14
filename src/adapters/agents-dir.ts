import { parseSkill, replaceOnce } from './text.js';

// Antigravity e Codex leem os mesmos arquivos (`.agents/skills/` e `AGENTS.md`). Para os dois
// poderem estar no mesmo projeto, o conteúdo é um só, escrito para servir a ambos.

export const AGENTS_FILE = 'AGENTS.md';

export function agentsSkillTarget(name: string, file: string): string {
  return `.agents/skills/${name}/${file}`;
}

/** Converte o `SKILL.md` para o formato de Agent Skills (só `name` e `description` no frontmatter). */
export function renderAgentsSkill(name: string, content: string): string {
  const { fields, body } = parseSkill(name, content);
  const hint = fields.get('argument-hint');
  const desc = fields.get('description') ?? name;
  const description = hint ? `${desc} Uso: /${name} ${hint} (no Codex, $${name}).` : desc;

  // O Codex não substitui `$ARGUMENTS`: o modelo só vê a mensagem da pessoa.
  const input = `texto que acompanha a chamada desta skill (\`/${name}\` ou \`$${name}\`) na mensagem da pessoa`;
  const converted = body
    .replace(/^Entrada: \$ARGUMENTS$/m, () => `Entrada: o ${input} (pode estar vazio).`)
    .replace(/ da spec indicada: \$ARGUMENTS$/m, () => ` da spec indicada no ${input}.`);
  if (converted.includes('$ARGUMENTS')) throw new Error(`Skill "${name}" usa $ARGUMENTS num trecho não previsto.`);

  return `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n\n${converted}`;
}

/** Converte o bloco de instruções do `AGENTS.md`, com as diferenças entre os agentes ditas no texto. */
export function renderAgentsInstructions(content: string): string {
  // O Antigravity importa `@[nome](caminho)`; o Codex não importa nada, então o texto manda ler.
  let text = replaceOnce(
    content,
    'Contexto global do projeto (steering), carregado junto com este arquivo:',
    'Contexto global do projeto (steering). Se o conteúdo destes arquivos não tiver sido carregado junto com este, leia-os no início de cada tarefa, antes de planejar ou alterar código:',
  );
  text = text.replace(/(?<=\s)@([\w./-]+\.md)/g, (_m, path: string) => `@[${path.split('/').pop()}](${path})`);
  text = replaceOnce(
    text,
    '- Commit e push: `/git`',
    '- No Codex, os comandos são chamados com `$` em vez de `/` (ex.: `$spec-new`): use essa forma ao citá-los para a pessoa.\n' +
      '- Os comandos são skills em `.agents/skills/<nome>/SKILL.md`. Quando a pessoa aprovar o avanço para outra etapa, leia o arquivo da skill dessa etapa e siga-o. Nunca inicie uma etapa sem a chamada ou a aprovação da pessoa.\n' +
      '- Commit e push: `/git`',
  );
  text = replaceOnce(
    text,
    'use a ferramenta de perguntas do agente (no Claude Code, `AskUserQuestion`), em vez de uma lista numerada para ela responder por texto:',
    'use a ferramenta de perguntas do agente (no Antigravity, `ask_question`), em vez de uma lista numerada para ela responder por texto. Só se não houver essa ferramenta na sessão (pode acontecer no Codex), escreva as perguntas numeradas, com as opções identificadas por letra, e aceite a resposta pelo número e pela letra ou em texto livre. Vale também para as aprovações:',
  );
  return replaceOnce(
    text,
    '- não crie a opção "Outro": a ferramenta já oferece um campo livre para respostas diferentes;',
    '- não crie a opção "Outro": a pessoa sempre pode responder livremente, com ou sem a ferramenta;',
  );
}
