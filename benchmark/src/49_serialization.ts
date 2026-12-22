// Binary codec interfaces, endianness flags, and default export example.
export type Endianness = "little" | "big";

export interface Encoder<T> {
  encode(value: T): Uint8Array;
}

export interface Decoder<T> {
  decode(bytes: Uint8Array, offset?: number): { readonly value: T; readonly nextOffset: number };
}

export interface Codec<T> extends Encoder<T>, Decoder<T> {
  readonly name: string;
}

export default class Utf8TextCodec implements Codec<string> {
  public readonly name: string = "utf8";
  private readonly encoder: TextEncoder = new TextEncoder();
  private readonly decoder: TextDecoder = new TextDecoder("utf-8", { fatal: true });

  public encode(value: string): Uint8Array {
    return this.encoder.encode(value);
  }

  public decode(bytes: Uint8Array, offset: number = 0): { readonly value: string; readonly nextOffset: number } {
    const slice = bytes.subarray(offset);
    return { value: this.decoder.decode(slice), nextOffset: bytes.length };
  }
}
