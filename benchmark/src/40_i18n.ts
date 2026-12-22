// Internationalization catalog entries, plural rules, and formatters.
export type LocaleCode = "en-US" | "en-GB" | "de-DE" | "fr-FR" | "es-ES" | "ja-JP";
export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

export type TranslationValue = string | Partial<Record<PluralCategory, string>>;

export interface MessageCatalog {
  readonly locale: LocaleCode;
  readonly messages: Readonly<Record<string, TranslationValue>>;
}

export interface FormatParams {
  readonly [key: string]: string | number;
}

function interpolate(template: string, params?: FormatParams): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(params[key] ?? `{${key}}`));
}

export class Translator {
  private readonly catalog: MessageCatalog;

  constructor(catalog: MessageCatalog) {
    this.catalog = catalog;
  }

  public get locale(): LocaleCode {
    return this.catalog.locale;
  }

  public t(key: string, params?: FormatParams): string {
    const entry = this.catalog.messages[key];
    if (typeof entry === "string") {
      return interpolate(entry, params);
    }
    return key;
  }

  public plural(key: string, count: number, params?: FormatParams): string {
    const entry = this.catalog.messages[key];
    if (typeof entry === "object" && entry !== null) {
      const category: PluralCategory = count === 0 ? "zero" : count === 1 ? "one" : "other";
      const template = entry[category] ?? entry.other ?? key;
      return interpolate(template, { ...params, count });
    }
    return key;
  }
}
