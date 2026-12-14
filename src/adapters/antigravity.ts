import { AGENTS_FILE, agentsSkillTarget, renderAgentsInstructions, renderAgentsSkill } from './agents-dir.js';
import type { AgentAdapter } from './types.js';

export const antigravityAdapter: AgentAdapter = {
  id: 'antigravity',
  displayName: 'Antigravity',
  instructionsFile: AGENTS_FILE,
  instructionsSource: 'instructions/sdd.md',
  specs: true,
  steeringHint: 'rode /spec-steering',
  skillTarget: agentsSkillTarget,
  renderSkill: renderAgentsSkill,
  renderInstructions: renderAgentsInstructions,
};
