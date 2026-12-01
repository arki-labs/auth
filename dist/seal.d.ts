/**
 * A sealed value that does not open: it was changed after sealing, cut short, sealed for another
 * key pair, or written in a format this version does not read. The user cannot fix it; an operator
 * must check that the private key matches the public key that sealed the value.
 * @fix Give `unsealToken` the private key from the same `createSealKeys()` pair as the sealing public key. A value that was changed cannot be recovered: have the user connect the provider again.
 * @verify bun run test -- src/seal.test.ts
 */
export declare const SealUnopenable: import("@arki/failure").FailureDefinition<"auth.seal_unopenable", undefined>;
/**
 * A new X25519 key pair for sealing, as base64url text that fits in an env var. Give `publicKey`
 * to every process that stores tokens and `privateKey` only to the process that uses them.
 */
export declare function createSealKeys(): Promise<{
    readonly publicKey: string;
    readonly privateKey: string;
}>;
/** `true` when `value` was written by `sealToken` (it starts with `sealed:`), of any format version. */
export declare function isSealed(value: string): boolean;
/**
 * Seals `value` with `publicKey`. Every call gives a different text, even for the same value. A
 * value that is already sealed comes back unchanged, so sealing twice never locks it twice.
 * Throws `ARKI_AUTH_E011` when `publicKey` does not parse.
 */
export declare function sealToken(value: string, publicKey: string): Promise<string>;
/**
 * Opens a value `sealToken` wrote, with the private key of the same pair.
 *
 * - A value without the `sealed:` prefix comes back unchanged: rows written before sealing was
 *   turned on keep working, and are sealed on their next write.
 * - A sealed value that does not open (changed, cut short, sealed for another key, an unknown
 *   format version) returns the `SealUnopenable` failure (`auth.seal_unopenable`); check with
 *   `SealUnopenable.is(result)`.
 * - Throws `ARKI_AUTH_E011` when `privateKey` does not parse: that is configuration, not data.
 */
export declare function unsealToken(value: string, privateKey: string): Promise<string | import("@arki/failure").Failure<"auth.seal_unopenable", undefined>>;
//# sourceMappingURL=seal.d.ts.map