/**
 * [INPUT]: NumericInputConstraints（min / max / emptyFallback）、用户输入草稿字符串与 URLSearchParams 查询参数
 * [OUTPUT]: 导出 formatNumericValue、resolveEmptyFallback、clampNumericValue、applyNumericDraftChange、commitNumericDraft、parseQueryNumber 纯函数与类型
 * [POS]: src/lib 的受控数字输入与查询参数纯辅助模块，供 NumericInput、计算器 URL 水合与 Node 离线单测共用，零 React/DOM 依赖
 * [PROTOCOL]: 变更时更新此头部，并同步更新 src/lib/CLAUDE.md
 */

export interface NumericInputConstraints {
  min?: number;
  max?: number;
  emptyFallback?: number;
}

export interface NumericDraftChange {
  accept: boolean;
  draft: string;
  emittedValue: number | null;
  isIntermediate: boolean;
}

export interface NumericCommitResult {
  value: number;
  draft: string;
}

function normalizeZero(n: number): number {
  return Object.is(n, -0) ? 0 : n;
}

export function isIntermediateNumericDraft(draft: string): boolean {
  const trimmed = draft.trim();
  return trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === "-.";
}

export function formatNumericValue(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return String(normalizeZero(value));
}

export function resolveEmptyFallback(constraints: NumericInputConstraints = {}): number {
  const { emptyFallback, min } = constraints;
  if (emptyFallback !== undefined && Number.isFinite(emptyFallback)) {
    return normalizeZero(emptyFallback);
  }
  return min !== undefined && min >= 0 ? 0 : 0;
}

export function clampNumericValue(value: number, min?: number, max?: number): number {
  let clamped = Number.isFinite(value) ? value : 0;
  if (min !== undefined && Number.isFinite(min) && clamped < min) {
    clamped = min;
  }
  if (max !== undefined && Number.isFinite(max) && clamped > max) {
    clamped = max;
  }
  return normalizeZero(clamped);
}

export function applyNumericDraftChange(
  rawInput: string,
  constraints: NumericInputConstraints = {}
): NumericDraftChange {
  const trimmed = rawInput.trim();
  const allowsNegative =
    constraints.min === undefined || !Number.isFinite(constraints.min) || constraints.min < 0;
  const pattern = allowsNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;

  if (!pattern.test(trimmed)) {
    return { accept: false, draft: "", emittedValue: null, isIntermediate: false };
  }

  if (isIntermediateNumericDraft(trimmed)) {
    return {
      accept: true,
      draft: trimmed,
      emittedValue: resolveEmptyFallback(constraints),
      isIntermediate: true,
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { accept: false, draft: "", emittedValue: null, isIntermediate: false };
  }

  return {
    accept: true,
    draft: trimmed,
    emittedValue: normalizeZero(parsed),
    isIntermediate: false,
  };
}

export function commitNumericDraft(
  draft: string,
  constraints: NumericInputConstraints = {}
): NumericCommitResult {
  const trimmed = draft.trim();
  const rawValue = isIntermediateNumericDraft(trimmed)
    ? resolveEmptyFallback(constraints)
    : Number(trimmed);
  const safeBase = Number.isFinite(rawValue) ? rawValue : resolveEmptyFallback(constraints);
  const committed = clampNumericValue(safeBase, constraints.min, constraints.max);

  return {
    value: committed,
    draft: formatNumericValue(committed),
  };
}

export function parseQueryNumber(
  params: Pick<URLSearchParams, "get">,
  key: string
): number | null {
  const raw = params.get(key);
  if (raw === null) return null;
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? normalizeZero(parsed) : null;
}
