import { parseSkill, replaceOnce } from './text.js';
import type { AgentAdapter } from './types.js';

// No Codex, a pessoa chama uma skill com `$nome`, e o modelo só vê a mensagem dela: não existe
// `$ARGUMENTS`. A invocação implícita é desligada por skill em `agents/openai.yaml`, para
// manter o portão humano de cada fase (`disable-model-invocation`).
export const codexAdapter: AgentAdapter = {
  id: 'codex',
  displayName: 'Codex',
  instructionsFile: 'AGENTS.md',
  instructionsSource: 'instructions/sdd.md',
  specs: true,
  steeringHint: 'rode $spec-steering',
  skillTarget: (name, file) => `.agents/skills/${name}/${file}`,
  renderSkill: toSkill,
  extraSkillFiles: () => [{ file: 'agents/openai.yaml', content: OPENAI_YAML }],
  renderInstructions: toInstructions,
};

const OPENAI_YAML = `# Gerado pelo my-spec-kit: a skill só roda quando a pessoa a chama com $nome.
policy:
  allow_implicit_invocation: false
`;

/** Converte as menções a comandos (`/spec-new`, `/git`) para a invocação do Codex (`$spec-new`, `$git`). */
function toCodexCommands(text: string): string {
  // Não casa caminhos: `specs/`, `docs/steering/`, `.git/` etc.
  return text.replace(/(?<![\w./])\/(spec-[a-z]+|git)(?![\w-])/g, (_m, name: string) => `$${name}`);
}

/** Converte o `SKILL.md` para o formato de skill do Codex (só `name` e `description` no frontmatter). */
function toSkill(name: string, content: string): string {
  const { fields, body } = parseSkill(name, content);
  const hint = fields.get('argument-hint');
  const desc = fields.get('description') ?? name;
  const description = hint ? `${desc} Uso: $${name} ${hint}` : desc;

  const input = `texto que acompanha \`$${name}\` na mensagem da pessoa`;
  const converted = toCodexCommands(body)
    .replace(/^Entrada: \$ARGUMENTS$/m, () => `Entrada: o ${input} (pode estar vazio).`)
    .replace(/ da spec indicada: \$ARGUMENTS$/m, () => ` da spec indicada no ${input}.`);
  if (converted.includes('$ARGUMENTS')) throw new Error(`Skill "${name}" usa $ARGUMENTS num trecho não previsto.`);

  return `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n\n${converted}`;
}

/** Converte o bloco de instruções: o `AGENTS.md` não importa arquivos e o Codex não tem `AskUserQuestion`. */
function toInstructions(content: string): string {
  let text = replaceOnce(
    content,
    'Contexto global do projeto (steering), carregado junto com este arquivo:',
    'Contexto global do projeto (steering). Leia estes arquivos no início de cada tarefa, antes de planejar ou alterar código:',
  );
  text = text.replace(/(?<=\s)@([\w./-]+\.md)/g, (_m, path: string) => `\`${path}\``);
  text = replaceOnce(
    text,
    'use a ferramenta de perguntas do agente (no Claude Code, `AskUserQuestion`), em vez de uma lista numerada para ela responder por texto:',
    'use a ferramenta de perguntas do Codex, se houver uma disponível na sessão. Se não houver, escreva as perguntas numeradas, com as opções de cada uma identificadas por letra (a recomendada primeiro), e aceite a resposta pelo número e pela letra ou em texto livre:',
  );
  text = replaceOnce(
    text,
    '- não crie a opção "Outro": a ferramenta já oferece um campo livre para respostas diferentes;',
    '- não crie a opção "Outro": a pessoa sempre pode responder livremente, com ou sem a ferramenta;',
  );
  return toCodexCommands(text);
}
