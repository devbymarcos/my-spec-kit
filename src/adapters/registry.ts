import { UserError } from '../errors.js';
import { antigravityAdapter } from './antigravity.js';
import { claudeAdapter } from './claude.js';
import { codexAdapter } from './codex.js';
import { geminiAdapter } from './gemini.js';
import type { AgentAdapter } from './types.js';

export const ADAPTERS: readonly AgentAdapter[] = [claudeAdapter, geminiAdapter, antigravityAdapter, codexAdapter];

/** Agente instalado quando o projeto ainda não tem kit e `--agent` não foi informado. */
export const DEFAULT_AGENT = claudeAdapter.id;

/**
 * Agentes que instalam nos mesmos caminhos (`.agents/skills/` e `AGENTS.md`) com conteúdo diferente:
 * só um de cada grupo pode estar no projeto. Em `all`, entra o já instalado ou, se nenhum, o primeiro.
 */
const EXCLUSIVE_GROUPS: readonly (readonly string[])[] = [[antigravityAdapter.id, codexAdapter.id]];

export interface ResolveAgentsOptions {
  /** Se verdadeiro, substitui os agentes instalados em vez de somar aos existentes. */
  replace?: boolean;
}

/**
 * Resolve o valor de `--agent` (`claude`, `gemini`, `antigravity`, `codex`, lista separada por vírgula ou `all`).
 * Por padrão, os agentes já instalados são mantidos; com `replace: true`, apenas os solicitados são usados.
 */
export function resolveAgents(
  value: string | undefined,
  installed: readonly string[] = [],
  options: ResolveAgentsOptions = {},
): AgentAdapter[] {
  const kept = options.replace ? [] : installed;
  const requested =
    value === 'all'
      ? allAgents(kept)
      : value !== undefined
        ? value.split(',').map((id) => id.trim()).filter(Boolean)
        : installed.length > 0
          ? []
          : [DEFAULT_AGENT];

  const ids = options.replace && requested.length > 0 ? new Set(requested) : new Set([...installed, ...requested]);
  const adapters = [...ids].map((id) => {
    const adapter = findAdapter(id);
    if (!adapter) {
      const available = ADAPTERS.map((a) => a.id).join(', ');
      throw new UserError(
        `O agente "${id}" ainda não é suportado nesta versão. Disponíveis: ${available} (ou "all").`,
      );
    }
    return adapter;
  });

  for (const group of EXCLUSIVE_GROUPS) {
    const clash = adapters.filter((a) => group.includes(a.id));
    if (clash.length < 2) continue;
    const names = clash.map((a) => a.displayName).join(' e ');
    const current = options.replace ? undefined : clash.find((a) => installed.includes(a.id));
    const other = clash.find((a) => a !== current);
    const hint =
      current && other
        ? ` Para trocar ${current.displayName} por ${other.displayName}, use --agent ${other.id} --replace-agents (com os outros agentes que quiser manter na lista).`
        : ' Escolha um deles em --agent.';
    throw new UserError(
      `${names} usam os mesmos arquivos (.agents/skills/ e AGENTS.md) e não podem ser instalados juntos.${hint}`,
    );
  }

  return adapters;
}

/** Todos os agentes, com um só de cada grupo exclusivo: o já instalado ou, se nenhum, o primeiro do grupo. */
function allAgents(installed: readonly string[]): string[] {
  const excluded = new Set<string>();
  for (const group of EXCLUSIVE_GROUPS) {
    const chosen = group.find((id) => installed.includes(id)) ?? group[0];
    for (const id of group) if (id !== chosen) excluded.add(id);
  }
  return ADAPTERS.map((a) => a.id).filter((id) => !excluded.has(id));
}

export function findAdapter(id: string): AgentAdapter | undefined {
  return ADAPTERS.find((a) => a.id === id);
}
