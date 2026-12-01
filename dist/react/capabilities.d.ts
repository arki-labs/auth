/**
 * What a definition turns on, as plain flags for UI: which buttons and modes to render. Read from
 * the same definition the server boots from, so the UI never shows a method the server refuses.
 */
import type { AuthDefinition, SocialMethod, SocialMethodsOf } from '../definition.js';
export type AuthCapabilities<D extends AuthDefinition = AuthDefinition> = {
    /** Every enabled method, as declared. */
    readonly methods: D['methods'];
    /**
     * The enabled social providers, in declaration order. From the server (`auth.capabilities`) it
     * leaves out the ones its runtime turned off with `providers.<name>: null`; from the client
     * (`authClient.capabilities`) it lists every declared one, since the browser cannot see the
     * server's runtime.
     */
    readonly social: readonly SocialMethodsOf<D>[];
    readonly password: boolean;
    readonly magicLink: boolean;
    /** `authClient.signIn.passkey()` and the `authClient.passkey` API are there. */
    readonly passkey: boolean;
    readonly workspaces: boolean;
};
/** Reads the capabilities of a definition, without the social providers listed in `off`. */
export declare function authCapabilities<D extends AuthDefinition>(definition: D, off?: readonly SocialMethod[]): AuthCapabilities<D>;
//# sourceMappingURL=capabilities.d.ts.map