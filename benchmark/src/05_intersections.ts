// Intersection types, mixins, and composed entity definitions.
export interface WithId {
  readonly id: string;
}

export interface WithTimestamps {
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface WithSoftDelete {
  readonly deletedAt: Date | null;
}

export interface WithMetadata {
  readonly metadata: Readonly<Record<string, string>>;
}

export type BaseEntity = WithId & WithTimestamps;
export type AuditableEntity = BaseEntity & WithSoftDelete & WithMetadata;

export type Constructor<T = object> = new (...args: any[]) => T;

export interface Disposable {
  dispose(): void;
}

export interface Identifiable {
  readonly id: string;
}

export type Merge<A, B> = Omit<A, keyof B> & B;

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

type InternalStamp = { version: number };

function stampEntity<T extends object>(entity: T) {
  return { ...entity, version: 1 } as T & InternalStamp;
}

export function attachMetadata<T extends BaseEntity>(
  entity: T,
  metadata: Record<string, string>,
): T & WithMetadata {
  const stamped = stampEntity(entity);
  return { ...stamped, metadata };
}

export function isSoftDeleted(entity: WithSoftDelete): boolean {
  return entity.deletedAt !== null;
}
