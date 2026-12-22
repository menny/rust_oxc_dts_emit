// Minimal SQL query builder types and statement compiler.
export type SqlValue = string | number | boolean | null;
export type SortDirection = "ASC" | "DESC";
export type CompareOp = "=" | "!=" | "<" | "<=" | ">" | ">=" | "LIKE" | "IN";

export interface WhereClause {
  readonly column: string;
  readonly operator: CompareOp;
  readonly value: SqlValue | readonly SqlValue[];
}

export interface CompiledQuery {
  readonly text: string;
  readonly params: readonly SqlValue[];
}

export class SelectQueryBuilder {
  private readonly table: string;
  private columns: string[] = ["*"];
  private readonly whereClauses: WhereClause[] = [];
  private orderByClause?: { column: string; direction: SortDirection };
  private limitValue?: number;

  constructor(table: string) {
    this.table = table;
  }

  public select(...columns: string[]): this {
    this.columns = columns.length > 0 ? columns : ["*"];
    return this;
  }

  public where(column: string, operator: CompareOp, value: SqlValue): this {
    this.whereClauses.push({ column, operator, value });
    return this;
  }

  public orderBy(column: string, direction: SortDirection = "ASC"): this {
    this.orderByClause = { column, direction };
    return this;
  }

  public limit(count: number): this {
    this.limitValue = count;
    return this;
  }

  public compile(): CompiledQuery {
    const params: SqlValue[] = [];
    const parts: string[] = [`SELECT ${this.columns.join(", ")} FROM ${this.table}`];
    if (this.whereClauses.length > 0) {
      const conds = this.whereClauses.map((clause) => {
        params.push(clause.value as SqlValue);
        return `${clause.column} ${clause.operator} $${params.length}`;
      });
      parts.push(`WHERE ${conds.join(" AND ")}`);
    }
    if (this.orderByClause) {
      parts.push(`ORDER BY ${this.orderByClause.column} ${this.orderByClause.direction}`);
    }
    if (this.limitValue !== undefined) {
      parts.push(`LIMIT ${this.limitValue}`);
    }
    return { text: parts.join(" "), params };
  }
}
