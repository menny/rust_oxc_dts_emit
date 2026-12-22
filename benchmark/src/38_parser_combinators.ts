// Functional parser combinator types for lightweight grammars.
export interface ParserInput {
  readonly source: string;
  readonly offset: number;
}

export type ParseSuccess<T> = {
  readonly ok: true;
  readonly value: T;
  readonly rest: ParserInput;
};

export type ParseFailure = {
  readonly ok: false;
  readonly expected: string;
  readonly offset: number;
};

export type ParseOutput<T> = ParseSuccess<T> | ParseFailure;
export type ParserFn<T> = (input: ParserInput) => ParseOutput<T>;

export function literal(text: string): ParserFn<string> {
  return (input: ParserInput): ParseOutput<string> => {
    if (input.source.startsWith(text, input.offset)) {
      return {
        ok: true,
        value: text,
        rest: { source: input.source, offset: input.offset + text.length },
      };
    }
    return { ok: false, expected: JSON.stringify(text), offset: input.offset };
  };
}

export function mapParser<A, B>(parser: ParserFn<A>, fn: (value: A) => B): ParserFn<B> {
  return (input: ParserInput): ParseOutput<B> => {
    const out = parser(input);
    return out.ok ? { ok: true, value: fn(out.value), rest: out.rest } : out;
  };
}

export function choice<T>(...parsers: ParserFn<T>[]): ParserFn<T> {
  return (input: ParserInput): ParseOutput<T> => {
    let lastFailure: ParseFailure = { ok: false, expected: "any", offset: input.offset };
    for (const parser of parsers) {
      const out = parser(input);
      if (out.ok) {
        return out;
      }
      lastFailure = out;
    }
    return lastFailure;
  };
}
