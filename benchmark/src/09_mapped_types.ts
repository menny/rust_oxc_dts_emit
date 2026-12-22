// Mapped types, key remapping, and property modifier helpers.
export type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

export type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends object
      ? DeepReadonly<T[K]>
      : T[K];
};

export type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

export type Setters<T> = {
  [K in keyof T as `set${Capitalize<string & K>}`]: (value: T[K]) => void;
};

export type NullableFields<T> = {
  [K in keyof T]: T[K] | null;
};

export type PickByValue<T, V> = {
  [K in keyof T as T[K] extends V ? K : never]: T[K];
};

export interface UserProfile {
  readonly id: string;
  readonly name: string;
  readonly age: number;
  readonly active: boolean;
}

export type UserStringFields = PickByValue<UserProfile, string>;
export type UserGetters = Getters<UserProfile>;

type InternalDraft = Mutable<UserProfile>;

function cloneDraft(profile: UserProfile): InternalDraft {
  return { ...profile };
}

export function renameProfile(profile: UserProfile, name: string): UserProfile {
  const draft = cloneDraft(profile);
  draft.name = name;
  return draft;
}
