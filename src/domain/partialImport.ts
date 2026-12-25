import { PRIVATE_GROSS_NET_KIND } from './grossNet/types';
import { parseBirthDate } from './birthDate';
import { isValidIsoCountry } from './countryPeriods';
import { AGE_BRACKETS, type AgeBracket, type IsoCountry } from './types';
import { canonicalizeV2Payload, validateAndUpgradeScenarioPayload, validateV2ScenarioPayload } from './v2Migration';
import {
  MAX_CHILDREN,
  MAX_PARENTS,
  MAX_SPOUSALS,
  type ChildPayoutMode,
  type SpousalSupportInput,
  type SpousalSupportMode,
  type V2ChildEntry,
  type V2ExtraParent,
  type V2ScenarioPayload,
} from './v2Types';
import type { ValidationIssue } from './validation';

export interface PartialParentPatch {
  netAnnual?: number;
  pct?: number;
}

export interface PartialChildPatch {
  id?: string;
  ageBracket?: AgeBracket;
  birth?: string;
  careShareA?: number;
  payoutMode?: ChildPayoutMode;
  parentShares?: Record<string, number>;
  parentPcts?: Record<string, number>;
  specialNeedsAnnual?: number;
  c?: IsoCountry;
}

export interface V2PartialImportPayload {
  v: 2;
  partial: true;
  year?: number;
  parents?: Record<string, PartialParentPatch>;
  children?: PartialChildPatch[];
  spousals?: SpousalSupportInput[];
}

export type PartialOrFullImportResult =
  | { ok: true; kind: 'full'; payload: V2ScenarioPayload; migratedFromV1?: boolean }
  | { ok: true; kind: 'partial'; partial: V2PartialImportPayload }
  | { ok: false; issues: ValidationIssue[] };

const ROOT_ALLOWED_KEYS = new Set(['v', 'partial', 'year', 'parents', 'children', 'spousals']);
const PARENT_PATCH_KEYS = new Set(['netAnnual', 'pct']);
const CHILD_PATCH_KEYS = new Set([
  'id',
  'ageBracket',
  'birth',
  'careShareA',
  'payoutMode',
  'parentShares',
  'parentPcts',
  'specialNeedsAnnual',
  'c',
]);
const SPOUSAL_ALLOWED_KEYS = new Set([
  'enabled',
  'mode',
  'parentIds',
  'manualAnnual',
  'manualPayer',
  'diffPct',
]);
const PARENT_ID_RE = /^parent_[a-z]$/;
const CHILD_ID_RE = /^[a-zA-Z0-9_-]{1,32}$/;
const MIN_YEAR = 1900;
const MAX_YEAR = 2200;
const MAX_NET_ANNUAL = 1e12;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function checkAllowedKeys(
  obj: Record<string, unknown>,
  allowed: ReadonlySet<string>,
  prefix: string,
  issues: ValidationIssue[],
): void {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      const path = prefix ? `${prefix}.${key}` : key;
      issues.push({
        path,
        code: 'unexpected_key',
        message: `Unexpected property "${path}" is not allowed (no real names, IBAN, lang, or region).`,
      });
    }
  }
}

function compareNatural(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Strips an optional outer Markdown code fence (` ```json ... ``` ` or ` ``` ... ``` `)
 * commonly emitted by LLM chat interfaces.
 */
export function stripJsonCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return match ? match[1].trim() : trimmed;
}

export function validatePartialImportPayload(
  input: unknown,
): { ok: true; partial: V2PartialImportPayload } | { ok: false; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return {
      ok: false,
      issues: [{ path: '', code: 'invalid_type', message: 'Partial import must be a JSON object.' }],
    };
  }

  if (input.kind === PRIVATE_GROSS_NET_KIND) {
    return {
      ok: false,
      issues: [
        {
          path: 'kind',
          code: 'private_gross_net_payload',
          message: 'Private parent Gross-to-Net export (localOnly) cannot be imported as a shared scenario.',
        },
      ],
    };
  }

  checkAllowedKeys(input, ROOT_ALLOWED_KEYS, '', issues);

  if (input.v !== 2) {
    issues.push({ path: 'v', code: 'invalid_version', message: 'Partial import "v" must be 2.' });
  }
  if (input.partial !== true) {
    issues.push({
      path: 'partial',
      code: 'invalid_type',
      message: 'Partial import flag "partial" must be true.',
    });
  }

  const out: V2PartialImportPayload = { v: 2, partial: true };
  let hasContent = false;

  if (input.year !== undefined) {
    if (!isFiniteNumber(input.year) || !Number.isInteger(input.year) || input.year < MIN_YEAR || input.year > MAX_YEAR) {
      issues.push({
        path: 'year',
        code: 'invalid_year',
        message: `year must be an integer between ${MIN_YEAR} and ${MAX_YEAR}.`,
      });
    } else {
      out.year = input.year;
      hasContent = true;
    }
  }

  if (input.parents !== undefined) {
    if (!isPlainObject(input.parents)) {
      issues.push({ path: 'parents', code: 'invalid_type', message: 'parents must be an object keyed by parent ID.' });
    } else {
      const parentEntries = Object.entries(input.parents);
      if (parentEntries.length > MAX_PARENTS) {
        issues.push({ path: 'parents', code: 'too_many_parents', message: `At most ${MAX_PARENTS} parents are allowed.` });
      }
      const parentsOut: Record<string, PartialParentPatch> = {};
      for (const [pid, rawPatch] of parentEntries) {
        const path = `parents.${pid}`;
        if (!PARENT_ID_RE.test(pid)) {
          issues.push({
            path,
            code: 'invalid_id',
            message: `Parent key "${pid}" must be pseudonymized (parent_a..parent_f).`,
          });
          continue;
        }
        if (!isPlainObject(rawPatch)) {
          issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
          continue;
        }
        checkAllowedKeys(rawPatch, PARENT_PATCH_KEYS, path, issues);
        const patch: PartialParentPatch = {};
        if (rawPatch.netAnnual !== undefined) {
          if (!isFiniteNumber(rawPatch.netAnnual) || rawPatch.netAnnual < 0 || rawPatch.netAnnual > MAX_NET_ANNUAL) {
            issues.push({
              path: `${path}.netAnnual`,
              code: 'invalid_number',
              message: `${path}.netAnnual must be a finite number >= 0.`,
            });
          } else {
            patch.netAnnual = rawPatch.netAnnual;
          }
        }
        if (rawPatch.pct !== undefined) {
          if (!isFiniteNumber(rawPatch.pct) || rawPatch.pct < 0 || rawPatch.pct > 100) {
            issues.push({
              path: `${path}.pct`,
              code: 'invalid_number',
              message: `${path}.pct must be a finite number between 0 and 100.`,
            });
          } else {
            patch.pct = rawPatch.pct;
          }
        }
        if (Object.keys(patch).length > 0) {
          parentsOut[pid] = patch;
          hasContent = true;
        }
      }
      if (Object.keys(parentsOut).length > 0) {
        out.parents = parentsOut;
      }
    }
  }

  if (input.children !== undefined) {
    if (!Array.isArray(input.children)) {
      issues.push({ path: 'children', code: 'invalid_type', message: 'children must be an array.' });
    } else if (input.children.length > MAX_CHILDREN) {
      issues.push({
        path: 'children',
        code: 'too_many_children',
        message: `At most ${MAX_CHILDREN} children are allowed.`,
      });
    } else {
      const childrenOut: PartialChildPatch[] = [];
      for (let i = 0; i < input.children.length; i++) {
        const rawChild = input.children[i];
        const path = `children[${i}]`;
        if (!isPlainObject(rawChild)) {
          issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
          continue;
        }
        checkAllowedKeys(rawChild, CHILD_PATCH_KEYS, path, issues);
        const patch: PartialChildPatch = {};

        if (rawChild.id !== undefined) {
          if (typeof rawChild.id !== 'string' || !CHILD_ID_RE.test(rawChild.id)) {
            issues.push({ path: `${path}.id`, code: 'invalid_id', message: `${path}.id must be a pseudonymized identifier.` });
          } else {
            patch.id = rawChild.id;
          }
        }
        if (rawChild.ageBracket !== undefined) {
          if (typeof rawChild.ageBracket !== 'string' || !(AGE_BRACKETS as readonly string[]).includes(rawChild.ageBracket)) {
            issues.push({
              path: `${path}.ageBracket`,
              code: 'invalid_age_bracket',
              message: `${path}.ageBracket must be one of ${AGE_BRACKETS.join(', ')}.`,
            });
          } else {
            patch.ageBracket = rawChild.ageBracket as AgeBracket;
          }
        }
        if (rawChild.birth !== undefined) {
          if (typeof rawChild.birth !== 'string' || parseBirthDate(rawChild.birth) === null) {
            issues.push({
              path: `${path}.birth`,
              code: 'invalid_birth_date',
              message: `${path}.birth must be a valid YYYY, YYYY-MM, or YYYY-MM-DD date.`,
            });
          } else {
            patch.birth = rawChild.birth.trim();
          }
        }
        if (rawChild.careShareA !== undefined) {
          if (!isFiniteNumber(rawChild.careShareA) || rawChild.careShareA < 0 || rawChild.careShareA > 1) {
            issues.push({
              path: `${path}.careShareA`,
              code: 'invalid_number',
              message: `${path}.careShareA must be between 0 and 1.`,
            });
          } else {
            patch.careShareA = rawChild.careShareA;
          }
        }
        if (rawChild.payoutMode !== undefined) {
          if (rawChild.payoutMode !== 'between_parents' && rawChild.payoutMode !== 'direct_to_child') {
            issues.push({
              path: `${path}.payoutMode`,
              code: 'invalid_payout_mode',
              message: `${path}.payoutMode must be "between_parents" or "direct_to_child".`,
            });
          } else {
            patch.payoutMode = rawChild.payoutMode;
          }
        }
        if (rawChild.parentShares !== undefined) {
          if (!isPlainObject(rawChild.parentShares)) {
            issues.push({ path: `${path}.parentShares`, code: 'invalid_type', message: `${path}.parentShares must be an object.` });
          } else {
            const ps: Record<string, number> = {};
            let sum = 0;
            let ok = true;
            for (const [k, v] of Object.entries(rawChild.parentShares)) {
              if (!PARENT_ID_RE.test(k) || !isFiniteNumber(v) || v < 0 || v > 1) {
                issues.push({ path: `${path}.parentShares.${k}`, code: 'invalid_number', message: `Invalid parent share for "${k}".` });
                ok = false;
              } else {
                ps[k] = v;
                sum += v;
              }
            }
            if (ok && (Object.keys(ps).length < 2 || sum < 0.999 || sum > 1.001)) {
              issues.push({ path: `${path}.parentShares`, code: 'invalid_share_sum', message: `${path}.parentShares must have >= 2 parents summing to 1.` });
            } else if (ok) {
              patch.parentShares = ps;
            }
          }
        }
        if (rawChild.parentPcts !== undefined) {
          if (!isPlainObject(rawChild.parentPcts)) {
            issues.push({ path: `${path}.parentPcts`, code: 'invalid_type', message: `${path}.parentPcts must be an object.` });
          } else {
            const pp: Record<string, number> = {};
            for (const [k, v] of Object.entries(rawChild.parentPcts)) {
              if (!PARENT_ID_RE.test(k) || !isFiniteNumber(v) || v < 0 || v > 100) {
                issues.push({ path: `${path}.parentPcts.${k}`, code: 'invalid_number', message: `Invalid pct for "${k}".` });
              } else {
                pp[k] = v;
              }
            }
            if (Object.keys(pp).length > 0) patch.parentPcts = pp;
          }
        }
        if (rawChild.specialNeedsAnnual !== undefined) {
          if (!isFiniteNumber(rawChild.specialNeedsAnnual) || rawChild.specialNeedsAnnual < 0 || rawChild.specialNeedsAnnual > 1e12) {
            issues.push({
              path: `${path}.specialNeedsAnnual`,
              code: 'invalid_number',
              message: `${path}.specialNeedsAnnual must be a finite number >= 0.`,
            });
          } else {
            patch.specialNeedsAnnual = rawChild.specialNeedsAnnual;
          }
        }
        if (rawChild.c !== undefined) {
          if (!isValidIsoCountry(rawChild.c)) {
            issues.push({ path: `${path}.c`, code: 'invalid_country', message: `${path}.c must be an uppercase ISO-2 country code.` });
          } else {
            patch.c = rawChild.c;
          }
        }
        childrenOut.push(patch);
        hasContent = true;
      }
      if (childrenOut.length > 0) {
        out.children = childrenOut;
      }
    }
  }

  if (input.spousals !== undefined) {
    if (!Array.isArray(input.spousals)) {
      issues.push({ path: 'spousals', code: 'invalid_type', message: 'spousals must be an array.' });
    } else if (input.spousals.length > MAX_SPOUSALS) {
      issues.push({ path: 'spousals', code: 'too_many_spousals', message: `At most ${MAX_SPOUSALS} spousal claims are allowed.` });
    } else {
      const spousalsOut: SpousalSupportInput[] = [];
      for (let i = 0; i < input.spousals.length; i++) {
        const s = input.spousals[i];
        const path = `spousals[${i}]`;
        if (!isPlainObject(s)) {
          issues.push({ path, code: 'invalid_type', message: `${path} must be an object.` });
          continue;
        }
        checkAllowedKeys(s, SPOUSAL_ALLOWED_KEYS, path, issues);
        if (typeof s.enabled !== 'boolean') {
          issues.push({ path: `${path}.enabled`, code: 'invalid_type', message: `${path}.enabled must be a boolean.` });
          continue;
        }
        if (s.mode !== 'manual' && s.mode !== 'income_diff_pct') {
          issues.push({ path: `${path}.mode`, code: 'invalid_spousal_mode', message: `${path}.mode must be "manual" or "income_diff_pct".` });
          continue;
        }
        const entry: SpousalSupportInput = {
          enabled: s.enabled,
          mode: s.mode as SpousalSupportMode,
        };
        if (s.parentIds !== undefined) {
          if (
            !Array.isArray(s.parentIds) ||
            s.parentIds.length !== 2 ||
            typeof s.parentIds[0] !== 'string' ||
            typeof s.parentIds[1] !== 'string' ||
            !PARENT_ID_RE.test(s.parentIds[0]) ||
            !PARENT_ID_RE.test(s.parentIds[1]) ||
            s.parentIds[0] === s.parentIds[1]
          ) {
            issues.push({ path: `${path}.parentIds`, code: 'invalid_party_pair', message: `${path}.parentIds must contain 2 distinct parent IDs.` });
          } else {
            const sorted = [...s.parentIds].sort(compareNatural);
            if (!(sorted[0] === 'parent_a' && sorted[1] === 'parent_b')) {
              entry.parentIds = [sorted[0], sorted[1]];
            }
          }
        }
        if (s.mode === 'manual') {
          if (!isFiniteNumber(s.manualAnnual) || s.manualAnnual < 0 || s.manualAnnual > MAX_NET_ANNUAL) {
            issues.push({ path: `${path}.manualAnnual`, code: 'invalid_number', message: `${path}.manualAnnual must be >= 0.` });
          } else {
            entry.manualAnnual = s.manualAnnual;
          }
          if (typeof s.manualPayer !== 'string' || !PARENT_ID_RE.test(s.manualPayer)) {
            issues.push({ path: `${path}.manualPayer`, code: 'invalid_party', message: `${path}.manualPayer must be a parent ID.` });
          } else {
            entry.manualPayer = s.manualPayer;
          }
        } else {
          if (!isFiniteNumber(s.diffPct) || s.diffPct < 0 || s.diffPct > 100) {
            issues.push({ path: `${path}.diffPct`, code: 'invalid_number', message: `${path}.diffPct must be between 0 and 100.` });
          } else {
            entry.diffPct = s.diffPct;
          }
        }
        spousalsOut.push(entry);
        hasContent = true;
      }
      if (spousalsOut.length > 0) {
        out.spousals = spousalsOut;
      }
    }
  }

  if (!hasContent && issues.length === 0) {
    issues.push({
      path: '',
      code: 'empty_partial',
      message: 'Partial import must include at least one of: year, parents, children, or spousals.',
    });
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }
  return { ok: true, partial: out };
}

/**
 * Merges a validated partial import patch into the current V2 scenario payload
 * and re-validates the final result through `validateV2ScenarioPayload`.
 */
export function mergePartialImport(
  current: V2ScenarioPayload,
  partial: V2PartialImportPayload,
): { ok: true; payload: V2ScenarioPayload } | { ok: false; issues: ValidationIssue[] } {
  const nextParents = {
    a: { ...current.parents.a },
    b: { ...current.parents.b },
  };
  const nextExtraParents: V2ExtraParent[] = (current.extraParents ?? []).map((p) => ({ ...p }));

  if (partial.parents) {
    for (const [pid, patch] of Object.entries(partial.parents)) {
      if (pid === 'parent_a') {
        if (patch.netAnnual !== undefined) nextParents.a.netAnnual = patch.netAnnual;
        if (patch.pct !== undefined) nextParents.a.pct = patch.pct;
      } else if (pid === 'parent_b') {
        if (patch.netAnnual !== undefined) nextParents.b.netAnnual = patch.netAnnual;
        if (patch.pct !== undefined) nextParents.b.pct = patch.pct;
      } else {
        const existing = nextExtraParents.find((p) => p.id === pid);
        if (existing) {
          if (patch.netAnnual !== undefined) existing.netAnnual = patch.netAnnual;
          if (patch.pct !== undefined) existing.pct = patch.pct;
        } else {
          nextExtraParents.push({
            id: pid,
            netAnnual: patch.netAnnual ?? 0,
            pct: patch.pct ?? 0,
          });
        }
      }
    }
    nextExtraParents.sort((a, b) => compareNatural(a.id, b.id));
  }

  let nextChild: V2ScenarioPayload['child'] = {
    ...current.child,
    ...(current.child.parentShares ? { parentShares: { ...current.child.parentShares } } : {}),
    ...(current.child.parentPcts ? { parentPcts: { ...current.child.parentPcts } } : {}),
  };
  const nextExtraChildren: V2ChildEntry[] = (current.children ?? []).map((c) => ({
    ...c,
    ...(c.parentShares ? { parentShares: { ...c.parentShares } } : {}),
    ...(c.parentPcts ? { parentPcts: { ...c.parentPcts } } : {}),
  }));

  if (partial.children) {
    const usedIds = new Set<string>([nextChild.id, ...nextExtraChildren.map((c) => c.id)]);
    const nextAutoId = (): string => {
      for (let i = 1; i <= MAX_CHILDREN + 10; i++) {
        const candidate = `child_${i}`;
        if (!usedIds.has(candidate)) {
          usedIds.add(candidate);
          return candidate;
        }
      }
      return `child_${Date.now()}`;
    };

    for (const patch of partial.children) {
      const targetId = patch.id ?? nextAutoId();
      const applyChildPatch = <T extends V2ChildEntry>(target: T): T => {
        const updated: V2ChildEntry = { ...target };
        if (patch.birth !== undefined) {
          updated.birth = patch.birth;
          delete updated.ageBracket;
        } else if (patch.ageBracket !== undefined) {
          updated.ageBracket = patch.ageBracket;
          delete updated.birth;
        }
        if (patch.careShareA !== undefined) updated.careShareA = patch.careShareA;
        if (patch.payoutMode !== undefined) {
          if (patch.payoutMode === 'direct_to_child') updated.payoutMode = 'direct_to_child';
          else delete updated.payoutMode;
        }
        if (patch.parentShares !== undefined) updated.parentShares = { ...patch.parentShares };
        if (patch.parentPcts !== undefined) {
          updated.parentPcts = { ...(updated.parentPcts ?? {}), ...patch.parentPcts };
        }
        if (patch.specialNeedsAnnual !== undefined) {
          if (patch.specialNeedsAnnual > 0) updated.specialNeedsAnnual = patch.specialNeedsAnnual;
          else delete updated.specialNeedsAnnual;
        }
        if (patch.c !== undefined) updated.c = patch.c;
        return updated as T;
      };

      if (targetId === nextChild.id) {
        nextChild = applyChildPatch(nextChild);
      } else {
        const idx = nextExtraChildren.findIndex((c) => c.id === targetId);
        if (idx >= 0) {
          nextExtraChildren[idx] = applyChildPatch(nextExtraChildren[idx]);
        } else {
          usedIds.add(targetId);
          nextExtraChildren.push(
            applyChildPatch({
              id: targetId,
              careShareA: 0.5,
              pctA: 0,
              pctB: 0,
            }),
          );
        }
      }
    }
  }

  let nextSpousals: SpousalSupportInput[] = [
    current.spousal,
    ...(current.extraSpousals ?? []),
  ].filter((s): s is SpousalSupportInput => Boolean(s?.enabled));

  if (partial.spousals) {
    for (const incoming of partial.spousals) {
      if (!incoming.enabled) continue;
      const key = (incoming.parentIds ?? ['parent_a', 'parent_b']).join('|');
      const idx = nextSpousals.findIndex(
        (s) => (s.parentIds ?? ['parent_a', 'parent_b']).join('|') === key,
      );
      if (idx >= 0) {
        nextSpousals[idx] = { ...incoming };
      } else {
        nextSpousals.push({ ...incoming });
      }
    }
  }

  const candidate: V2ScenarioPayload = canonicalizeV2Payload({
    v: 2,
    modelId: current.modelId,
    year: partial.year ?? current.year,
    child: nextChild,
    ...(nextExtraChildren.length > 0 ? { children: nextExtraChildren } : {}),
    parents: nextParents,
    ...(nextExtraParents.length > 0 ? { extraParents: nextExtraParents } : {}),
    ...(nextSpousals[0] ? { spousal: nextSpousals[0] } : {}),
    ...(nextSpousals.length > 1 ? { extraSpousals: nextSpousals.slice(1) } : {}),
  });

  const validated = validateV2ScenarioPayload(candidate);
  if (!validated.ok) return validated;
  return { ok: true, payload: validated.payload };
}

/**
 * Parses raw JSON text (optionally wrapped in Markdown code fences) and validates
 * it either as a partial import (`partial: true`) or as a full V1/V2 scenario payload.
 */
export function importScenarioOrPartialJson(rawJson: string): PartialOrFullImportResult {
  const cleaned = stripJsonCodeFences(rawJson);
  if (cleaned.length === 0) {
    return {
      ok: false,
      issues: [{ path: '', code: 'empty_json', message: 'JSON input is empty.' }],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return {
      ok: false,
      issues: [
        {
          path: '',
          code: 'parse_error',
          message: err instanceof Error ? err.message : 'Invalid JSON syntax.',
        },
      ],
    };
  }

  if (isPlainObject(parsed) && parsed.kind === PRIVATE_GROSS_NET_KIND) {
    return {
      ok: false,
      issues: [
        {
          path: 'kind',
          code: 'private_gross_net_payload',
          message: 'Private parent Gross-to-Net export (localOnly) cannot be imported as a shared scenario.',
        },
      ],
    };
  }

  if (isPlainObject(parsed) && parsed.partial === true) {
    const partialRes = validatePartialImportPayload(parsed);
    if (!partialRes.ok) return partialRes;
    return { ok: true, kind: 'partial', partial: partialRes.partial };
  }

  const fullRes = validateAndUpgradeScenarioPayload(parsed);
  if (!fullRes.ok) return fullRes;
  return {
    ok: true,
    kind: 'full',
    payload: fullRes.payload,
    ...(fullRes.migratedFromV1 ? { migratedFromV1: true } : {}),
  };
}
