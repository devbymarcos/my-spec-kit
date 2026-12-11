import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { codexAdapter } from '../../src/adapters/codex.js';
import { resolveAgents } from '../../src/adapters/registry.js';
import { buildCatalog } from '../../src/engine/catalog.js';
import { normalizeEol } from '../../src/engine/hash.js';
import { CORE_DIR } from '../../src/paths.js';

const skills = readdirSync(join(CORE_DIR, 'skills'));
const readCore = (path: string) => normalizeEol(readFileSync(join(CORE_DIR, path), 'utf8'));

/** Lê a skill renderizada para o Codex. */
function parseCodexSkill(content: string): { name: string; description: string; body: string } {
  const match = /^---\nname:\s*(.+)\ndescription:\s*(".*")\n---\n\n([\s\S]*)$/.exec(content);
  if (!match) throw new Error(`skill fora do formato esperado:\n${content}`);
  return { name: match[1]!, description: JSON.parse(match[2]!) as string, body: match[3]! };
}

/** Menções a comandos no formato do Claude Code (`/spec-new`, `/git`), sem contar caminhos. */
const SLASH_COMMAND = /(?<![\w./])\/(spec-[a-z]+|git)(?![\w-])/;

describe('codexAdapter', () => {
  it('installs skills under .agents/skills/ and the block in AGENTS.md', () => {
    expect(codexAdapter.skillTarget('spec-new', 'SKILL.md')).toBe('.agents/skills/spec-new/SKILL.md');
    expect(codexAdapter.instructionsFile).toBe('AGENTS.md');
    expect(codexAdapter.specs).toBe(true);
    expect(codexAdapter.steeringHint).toBe('rode $spec-steering');
  });

  it.each(skills)('renders skill %s with name, description and the $ usage hint', (skill) => {
    const source = readCore(`skills/${skill}/SKILL.md`);
    const { name, description, body } = parseCodexSkill(codexAdapter.renderSkill(skill, source));

    expect(name).toBe(skill);
    expect(description).toContain(`Uso: $${skill} `);
    expect(body).not.toMatch(/^---/);
    expect(body).not.toContain('$ARGUMENTS');
    expect(body).toContain(`texto que acompanha \`$${skill}\` na mensagem da pessoa`);
    expect(body).not.toMatch(SLASH_COMMAND);
  });

  it.each(skills)('keeps paths intact in skill %s', (skill) => {
    const source = readCore(`skills/${skill}/SKILL.md`);
    const rendered = codexAdapter.renderSkill(skill, source);
    // Tokens com `/` que não começam por `/` (ex.: `specs/_templates/design.md`, `.git/`).
    const paths = source.match(/[\w.-]+\/[\w./*<>{}|-]*/g) ?? [];

    for (const path of paths) expect(rendered).toContain(path);
  });

  it('converts command mentions without touching paths', () => {
    const rendered = codexAdapter.renderSkill(
      'demo',
      '---\nname: demo\ndescription: Demo.\n---\n\nEntrada: $ARGUMENTS\n\nRode `/spec-new` e depois /git. Veja `specs/_templates/`, `.git/config` e docs/spec-new/x.md.\n',
    );
    expect(rendered).toContain('Rode `$spec-new` e depois $git.');
    expect(rendered).toContain('`specs/_templates/`, `.git/config` e docs/spec-new/x.md');
    expect(rendered).toContain('Entrada: o texto que acompanha `$demo` na mensagem da pessoa (pode estar vazio).');
  });

  it('fails when $ARGUMENTS appears where the adapter does not expect it', () => {
    expect(() => codexAdapter.renderSkill('demo', '---\nname: demo\ndescription: Demo.\n---\n\nUse $ARGUMENTS aqui.\n')).toThrow(
      /\$ARGUMENTS/,
    );
  });

  it('adds agents/openai.yaml disabling implicit invocation', () => {
    const extras = codexAdapter.extraSkillFiles?.('spec-new') ?? [];
    expect(extras).toHaveLength(1);
    expect(extras[0]!.file).toBe('agents/openai.yaml');
    expect(extras[0]!.content).toContain('policy:\n  allow_implicit_invocation: false\n');
  });

  it('lists the steering files instead of importing them and adapts the questions rule', () => {
    const block = codexAdapter.renderInstructions(readCore('instructions/sdd.md'));

    expect(block).not.toContain('AskUserQuestion');
    expect(block).not.toMatch(/@docs\//);
    expect(block).not.toContain('carregado junto com este arquivo');
    expect(block).toContain('Leia estes arquivos no início de cada tarefa');
    expect(block).toContain('`docs/steering/product.md`');
    expect(block).toContain('`docs/steering/tech.md`');
    expect(block).toContain('`docs/steering/structure.md`');
    expect(block).toContain('ferramenta de perguntas do Codex, se houver uma disponível');
    expect(block).toContain('`$spec-new` → `$spec-design` → `$spec-tasks` → `$spec-implement`');
    expect(block).toContain('`$git`');
    expect(block).not.toMatch(SLASH_COMMAND);
    expect(block).toContain('`docs/steering/style.md`');
  });

  it('adds openai.yaml to the catalog as a managed file', async () => {
    const catalog = await buildCatalog(CORE_DIR, 'api', [codexAdapter]);
    const yaml = catalog.find((e) => e.target === '.agents/skills/spec-new/agents/openai.yaml');

    expect(yaml).toMatchObject({ kind: 'managed', source: 'skills/spec-new/SKILL.md' });
    expect(catalog.some((e) => e.target === '.agents/skills/spec-style/agents/openai.yaml')).toBe(false);
  });
});

describe('resolveAgents with codex', () => {
  const ids = (value: string | undefined, installed: string[] = [], replace = false) =>
    resolveAgents(value, installed, { replace }).map((a) => a.id);

  it('rejects codex together with antigravity', () => {
    expect(() => ids('codex,antigravity')).toThrow(/mesmos arquivos/);
    expect(() => ids('codex', ['antigravity'])).toThrow(/--agent codex --replace-agents/);
  });

  it('allows replacing antigravity with codex', () => {
    expect(ids('codex', ['claude', 'antigravity'], true)).toEqual(['codex']);
  });

  it('expands all with a single agent of the shared .agents/ folder', () => {
    expect(ids('all')).toEqual(['claude', 'gemini', 'antigravity']);
    expect(ids('all', ['codex'])).toEqual(['codex', 'claude', 'gemini']);
    expect(ids('all', ['antigravity'])).toEqual(['antigravity', 'claude', 'gemini']);
    expect(ids('all', ['codex'], true)).toEqual(['claude', 'gemini', 'antigravity']);
  });
});
