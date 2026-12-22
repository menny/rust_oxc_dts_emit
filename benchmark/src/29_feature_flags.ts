// Feature flag definitions, rollout percentages, and targeting rules.
export type FlagValue = boolean | string | number;

export interface TargetingCondition {
  readonly attribute: string;
  readonly operator: "eq" | "neq" | "in" | "contains";
  readonly value: string | readonly string[];
}

export interface FlagRule<T extends FlagValue> {
  readonly id: string;
  readonly conditions: readonly TargetingCondition[];
  readonly serve: T;
  readonly rolloutPercent?: number;
}

export interface FeatureFlag<T extends FlagValue> {
  readonly key: string;
  readonly defaultValue: T;
  readonly enabled: boolean;
  readonly rules: readonly FlagRule<T>[];
}

export interface EvaluationContext {
  readonly userId: string;
  readonly attributes: Readonly<Record<string, string>>;
}

function hashBucket(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 100;
  }
  return Math.abs(hash);
}

export function evaluateFlag<T extends FlagValue>(
  flag: FeatureFlag<T>,
  ctx: EvaluationContext,
): T {
  if (!flag.enabled) {
    return flag.defaultValue;
  }
  for (const rule of flag.rules) {
    const matches = rule.conditions.every((cond) => {
      const actual = ctx.attributes[cond.attribute];
      if (actual === undefined) {
        return false;
      }
      if (cond.operator === "eq") return actual === cond.value;
      if (cond.operator === "neq") return actual !== cond.value;
      if (cond.operator === "in" && Array.isArray(cond.value)) return cond.value.includes(actual);
      if (cond.operator === "contains" && typeof cond.value === "string") {
        return actual.includes(cond.value);
      }
      return false;
    });
    if (matches) {
      const pct = rule.rolloutPercent ?? 100;
      if (hashBucket(`${flag.key}:${ctx.userId}`) < pct) {
        return rule.serve;
      }
    }
  }
  return flag.defaultValue;
}
