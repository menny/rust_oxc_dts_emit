// Cryptographic envelope metadata and signing provider contracts.
export type HashAlgorithm = "SHA-256" | "SHA-384" | "SHA-512";
export type SigningAlgorithm = "Ed25519" | "ECDSA-P256" | "RSA-PSS-2048";

export interface KeyDescriptor {
  readonly keyId: string;
  readonly algorithm: SigningAlgorithm;
  readonly createdAt: Date;
  readonly expiresAt: Date | null;
}

export interface SignatureEnvelope {
  readonly keyId: string;
  readonly algorithm: SigningAlgorithm;
  readonly payloadHash: string;
  readonly signatureBase64: string;
}

export interface Signer {
  readonly descriptor: KeyDescriptor;
  sign(payload: Uint8Array): Promise<SignatureEnvelope>;
}

export interface Verifier {
  verify(payload: Uint8Array, envelope: SignatureEnvelope): Promise<boolean>;
}

export function isKeyExpired(descriptor: KeyDescriptor, now: Date = new Date()): boolean {
  return descriptor.expiresAt !== null && descriptor.expiresAt.getTime() <= now.getTime();
}
