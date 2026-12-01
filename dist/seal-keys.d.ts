import { z } from '@arki/contracts';
/** base64url without padding, as `createSealKeys` writes it. */
export declare function toBase64url(bytes: Uint8Array): string;
/** The bytes of base64url text. The caller's schema has already checked the alphabet. */
export declare function fromBase64url(text: string): Uint8Array<ArrayBuffer>;
declare const keySchemas: {
    public: z.ZodPipe<z.ZodString, z.ZodTransform<Uint8Array<ArrayBuffer>, string>>;
    private: z.ZodPipe<z.ZodString, z.ZodTransform<Uint8Array<ArrayBuffer>, string>>;
};
/**
 * The bytes of a seal key, or `ARKI_AUTH_E011`. A key that does not parse is a configuration fault
 * (a truncated env value, the two keys swapped), never input to recover from, so it throws.
 */
export declare function sealKeyBytes(kind: keyof typeof keySchemas, text: unknown): Uint8Array<ArrayBuffer>;
export {};
//# sourceMappingURL=seal-keys.d.ts.map