// Authentication credentials, roles, and RBAC policy evaluation.
export type RoleId = "viewer" | "editor" | "moderator" | "admin" | "owner";

export interface Permission {
  readonly resource: string;
  readonly action: "read" | "create" | "update" | "delete" | "manage";
}

export interface Principal {
  readonly userId: string;
  readonly tenantId: string;
  readonly roles: readonly RoleId[];
  readonly claims: Readonly<Record<string, string | boolean>>;
}

export interface PolicyRule {
  readonly id: string;
  readonly effect: "allow" | "deny";
  readonly roles: readonly RoleId[];
  readonly permissions: readonly Permission[];
}

export interface AccessDecision {
  readonly allowed: boolean;
  readonly matchedRuleId: string | null;
  readonly reason: string;
}

const roleWeights: Record<RoleId, number> = {
  viewer: 1,
  editor: 2,
  moderator: 3,
  admin: 4,
  owner: 5,
};

function matchesPermission(rulePerm: Permission, requested: Permission): boolean {
  const resourceMatch = rulePerm.resource === "*" || rulePerm.resource === requested.resource;
  const actionMatch = rulePerm.action === "manage" || rulePerm.action === requested.action;
  return resourceMatch && actionMatch;
}

export function evaluatePolicy(
  principal: Principal,
  requested: Permission,
  rules: readonly PolicyRule[],
): AccessDecision {
  for (const rule of rules) {
    const hasRole = rule.roles.some((r) => principal.roles.includes(r));
    if (hasRole && rule.permissions.some((p) => matchesPermission(p, requested))) {
      return {
        allowed: rule.effect === "allow",
        matchedRuleId: rule.id,
        reason: `Matched rule ${rule.id}`,
      };
    }
  }
  return { allowed: false, matchedRuleId: null, reason: "No matching rule" };
}

export function highestRole(roles: readonly RoleId[]): RoleId | null {
  if (roles.length === 0) {
    return null;
  }
  return [...roles].sort((a, b) => roleWeights[b] - roleWeights[a])[0];
}
