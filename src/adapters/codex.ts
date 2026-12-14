import { AGENTS_FILE, agentsSkillTarget, renderAgentsInstructions, renderAgentsSkill } from './agents-dir.js';
import type { AgentAdapter } from './types.js';

// No Codex, a pessoa chama uma skill com `$nome`. A invocação implícita é desligada por skill em
// `agents/openai.yaml`, para manter o portão humano de cada fase (`disable-model-invocation`).
export const codexAdapter: AgentAdapter = {
  id: 'codex',
  displayName: 'Codex',
  instructionsFile: AGENTS_FILE,
  instructionsSource: 'instructions/sdd.md',
  specs: true,
  steeringHint: 'rode $spec-steering',
  skillTarget: agentsSkillTarget,
  renderSkill: renderAgentsSkill,
  extraSkillFiles: () => [{ file: 'agents/openai.yaml', content: OPENAI_YAML }],
  renderInstructions: renderAgentsInstructions,
};

const OPENAI_YAML = `# Gerado pelo my-spec-kit: a skill só roda quando a pessoa a chama com $nome.
policy:
  allow_implicit_invocation: false
`;
