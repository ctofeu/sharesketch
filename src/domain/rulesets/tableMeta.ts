import { getManifestByModelId } from '../countryRegistry';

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

export const RULESET_TABLE_FILES: Readonly<Record<string, string>> = {
  at_v1: 'src/domain/rulesets/tables/atTables.ts',
  at_stub: 'src/domain/rulesets/tables/atTables.ts',
  de_v1: 'src/domain/rulesets/tables/deTables.ts',
  ch_v1: 'src/domain/rulesets/tables/chTables.ts',
  li_v1: 'src/domain/rulesets/tables/liTables.ts',
  lu_v1: 'src/domain/rulesets/tables/luTables.ts',
  be_v1: 'src/domain/rulesets/tables/beTables.ts',
  it_v1: 'src/domain/rulesets/tables/itTables.ts',
  fr_v1: 'src/domain/rulesets/tables/frTables.ts',
  nl_v1: 'src/domain/rulesets/tables/nlTables.ts',
  ie_v1: 'src/domain/rulesets/tables/ieTables.ts',
  mt_v1: 'src/domain/rulesets/tables/mtTables.ts',
  uk_v1: 'src/domain/rulesets/tables/ukTables.ts',
  us_v1: 'src/domain/rulesets/tables/usTables.ts',
  ca_v1: 'src/domain/rulesets/tables/caTables.ts',
  au_v1: 'src/domain/rulesets/tables/auTables.ts',
  es_v1: 'src/domain/rulesets/tables/esTables.ts',
  nz_v1: 'src/domain/rulesets/tables/nzTables.ts',
  dk_v1: 'src/domain/rulesets/tables/dkTables.ts',
  se_v1: 'src/domain/rulesets/tables/seTables.ts',
  no_v1: 'src/domain/rulesets/tables/noTables.ts',
  fi_v1: 'src/domain/rulesets/tables/fiTables.ts',
  is_v1: 'src/domain/rulesets/tables/isTables.ts',
  hr_v1: 'src/domain/rulesets/tables/hrTables.ts',
  ba_v1: 'src/domain/rulesets/tables/baTables.ts',
  rs_v1: 'src/domain/rulesets/tables/rsTables.ts',
  me_v1: 'src/domain/rulesets/tables/meTables.ts',
  si_v1: 'src/domain/rulesets/tables/siTables.ts',
};

export const GROSS_NET_TABLES_GITHUB_URL =
  `${GITHUB_BLOB_BASE}src/domain/grossNet/tables.ts`;

export function getRulesetTableGitHubUrl(modelId: string): string {
  const rel =
    RULESET_TABLE_FILES[modelId] ??
    getManifestByModelId(modelId)?.tableFile ??
    'src/domain/engine.ts';
  return `${GITHUB_BLOB_BASE}${rel}`;
}
