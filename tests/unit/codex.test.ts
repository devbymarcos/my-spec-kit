import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { antigravityAdapter } from '../../src/adapters/antigravity.js';
import { codexAdapter } from '../../src/adapters/codex.js';
import { ADAPTERS, resolveAgents } from '../../src/adapters/registry.js';
import { buildCatalog } from '../../src/engine/catalog.js';
import { normalizeEol } from '../../src/engine/hash.js';
import { CORE_DIR } from '../../src/paths.js';

const skills = readdirSync(join(CORE_DIR, 'skills'));
const readCore = (path: string) => normalizeEol(readFileSync(join(CORE_DIR, path), 'utf8'));

describe('codexAdapter', () => {
  it('installs skills under .agents/skills/ and the block in AGENTS.md', () => {
    expect(codexAdapter.skillTarget('spec-new', 'SKILL.md')).toBe('.agents/skills/spec-new/SKILL.md');
    expect(codexAdapter.instructionsFile).toBe('AGENTS.md');
    expect(codexAdapter.steeringHint).toBe('rode $spec-steering');
  });

  it.each(skills)('renders skill %s with both invocation forms and no $ARGUMENTS', (skill) => {
    const rendered = codexAdapter.renderSkill(skill, readCore(`skills/${skill}/SKILL.md`));

    expect(rendered).toMatch(new RegExp(`^---\\nname: ${skill}\\ndescription: ".*"\\n---\\n\\n`));
    expect(rendered).toContain(`Uso: /${skill} `);
    expect(rendered).toContain(`(no Codex, $${skill})`);
    expect(rendered).not.toContain('$ARGUMENTS');
    expect(rendered).toContain(`chamada desta skill (\`/${skill}\` ou \`$${skill}\`)`);
  });

  it('fails when $ARGUMENTS appears where the adapter does not expect it', () => {
    expect(() => codexAdapter.renderSkill('demo', '---\nname: demo\ndescription: Demo.\n---\n\nUse $ARGUMENTS aqui.\n')).toThrow(
      /\$ARGUMENTS/,
    );
  });

  it('tells Codex how to read the steering, call commands and ask questions', () => {
    const block = codexAdapter.renderInstructions(readCore('instructions/sdd.md'));

    expect(block).toContain('leia-os no início de cada tarefa');
    expect(block).toContain('(docs/steering/tech.md)');
    expect(block).toContain('No Codex, os comandos são chamados com `$`');
    expect(block).toContain('escreva as perguntas numeradas');
    expect(block).not.toContain('AskUserQuestion');
  });

  it('adds openai.yaml to the catalog as a managed file', async () => {
    const catalog = await buildCatalog(CORE_DIR, 'api', [codexAdapter]);
    const yaml = catalog.find((e) => e.target === '.agents/skills/spec-new/agents/openai.yaml');

    expect(yaml).toMatchObject({ kind: 'managed', source: 'skills/spec-new/SKILL.md' });
    expect(yaml!.content).toContain('policy:\n  allow_implicit_invocation: false\n');
    expect(catalog.some((e) => e.target === '.agents/skills/spec-style/agents/openai.yaml')).toBe(false);
  });
});

describe('agents in the same project', () => {
  it('accepts every agent together', () => {
    const ids = (value: string, installed: string[] = []) => resolveAgents(value, installed).map((a) => a.id);

    expect(ids('claude,codex,antigravity')).toEqual(['claude', 'codex', 'antigravity']);
    expect(ids('codex', ['claude', 'antigravity'])).toEqual(['claude', 'antigravity', 'codex']);
    expect(ids('all')).toEqual(['claude', 'gemini', 'antigravity', 'codex']);
  });

  it('builds the same catalog regardless of the order of the agents', async () => {
    const catalog = await buildCatalog(CORE_DIR, 'fullstack', ADAPTERS);
    expect(await buildCatalog(CORE_DIR, 'fullstack', [...ADAPTERS].reverse())).toEqual(catalog);
  });

  it('fails when two agents render different content for the same file', async () => {
    const other = { ...antigravityAdapter, id: 'other', renderInstructions: () => 'outro\n' };
    await expect(buildCatalog(CORE_DIR, 'api', [codexAdapter, other])).rejects.toThrow(/AGENTS\.md/);
  });
});
