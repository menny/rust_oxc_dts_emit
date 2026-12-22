// Currency codes, fixed-precision money arithmetic, and formatting.
export type CurrencyCode = "USD" | "EUR" | "GBP" | "JPY" | "CHF" | "CAD";

export interface MoneyFormatOptions {
  readonly locale?: string;
  readonly showCode?: boolean;
}

export class Money {
  public readonly minorUnits: bigint;
  public readonly currency: CurrencyCode;

  private constructor(minorUnits: bigint, currency: CurrencyCode) {
    this.minorUnits = minorUnits;
    this.currency = currency;
  }

  public static ofMinor(amount: bigint, currency: CurrencyCode): Money {
    return new Money(amount, currency);
  }

  public add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minorUnits + other.minorUnits, this.currency);
  }

  public subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minorUnits - other.minorUnits, this.currency);
  }

  public multiply(factor: bigint): Money {
    return new Money(this.minorUnits * factor, this.currency);
  }

  public format(options: MoneyFormatOptions = {}): string {
    const amount = Number(this.minorUnits) / 100;
    const base = amount.toFixed(this.currency === "JPY" ? 0 : 2);
    return options.showCode ? `${base} ${this.currency}` : base;
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(`Currency mismatch: ${this.currency} vs ${other.currency}`);
    }
  }
}

export function sumMoney(items: readonly Money[], currency: CurrencyCode): Money {
  return items.reduce((acc, item) => acc.add(item), Money.ofMinor(0n, currency));
}
