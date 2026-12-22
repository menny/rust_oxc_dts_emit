// Generic repository interfaces, pagination cursors, and unit of work.
export interface Entity {
  readonly id: string;
}

export interface PageRequest {
  readonly limit: number;
  readonly cursor?: string | null;
}

export interface PageResult<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly totalEstimate?: number;
}

export interface Repository<T extends Entity, TFilter = Partial<T>> {
  findById(id: string): Promise<T | null>;
  findMany(filter: TFilter, page: PageRequest): Promise<PageResult<T>>;
  save(entity: T): Promise<T>;
  deleteById(id: string): Promise<boolean>;
}

export interface UnitOfWork {
  begin(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

export class InMemoryRepository<T extends Entity> implements Repository<T> {
  private readonly records: Map<string, T> = new Map();

  public async findById(id: string): Promise<T | null> {
    return this.records.get(id) ?? null;
  }

  public async findMany(_filter: Partial<T>, page: PageRequest): Promise<PageResult<T>> {
    const all = [...this.records.values()];
    const slice = all.slice(0, page.limit);
    return {
      items: slice,
      nextCursor: all.length > page.limit ? String(page.limit) : null,
      totalEstimate: all.length,
    };
  }

  public async save(entity: T): Promise<T> {
    this.records.set(entity.id, entity);
    return entity;
  }

  public async deleteById(id: string): Promise<boolean> {
    return this.records.delete(id);
  }
}
