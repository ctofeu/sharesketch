import { COUNTRY_MANIFESTS, getManifestByModelId } from '../countryRegistry';

export type RulesetModelDepth =
  | 'statutory_table'
  | 'guideline_formula'
  | 'proportional_heuristic';

export interface TableSourceMeta {
  readonly legalBasis: string;
  readonly sourceUrl: string;
  readonly status: 'official_table' | 'orientation_estimate';
  readonly modelDepth: RulesetModelDepth;
  readonly asOf: string;
}

export const GITHUB_BLOB_BASE = 'https://github.com/ctofeu/sharesketch/blob/main/';

export const RULESET_TABLE_FILES: Readonly<Record<string, string>> = Object.fromEntries([
  ['at_stub', 'src/domain/rulesets/tables/atTables.ts'],
  ...COUNTRY_MANIFESTS.map((entry) => [entry.modelId, entry.tableFile]),
]);

export const GROSS_NET_TABLES_GITHUB_URL =
  `${GITHUB_BLOB_BASE}src/domain/grossNet/tables.ts`;

export function getRulesetTableGitHubUrl(modelId: string): string {
  const rel =
    RULESET_TABLE_FILES[modelId] ??
    getManifestByModelId(modelId)?.tableFile ??
    'src/domain/engine.ts';
  return `${GITHUB_BLOB_BASE}${rel}`;
}
