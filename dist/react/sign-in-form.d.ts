import type { ReactNode } from 'react';
import type { SocialMethod } from '../definition.js';
import type { engineClient } from './form-helpers.js';
import type { SignInFormOptions, SignInHandlers } from './use-sign-in-form.js';
export type { SignInFormSource, SignInHandlers, SignInLocalization, SignInRefusal } from './use-sign-in-form.js';
export type SignInFormProps = SignInFormOptions & {
    /** Route for the "Forgot password?" link. Hidden when omitted. */
    forgotPasswordTo?: string;
    /** Replaces the default title/description header entirely. */
    header?: ReactNode;
    /** Rendered below the card body (e.g. a "Sign up" link). */
    footer?: ReactNode;
    className?: string;
};
export declare function SignInForm({ forgotPasswordTo, header, footer, className, ...options }: SignInFormProps): import("react").JSX.Element;
/**
 * The `error` of an engine sign-in call, taken from the client `createAuthClient` returns, so it
 * cannot drift from it: `null` on success, else `status` (the HTTP status) and `code` (the
 * engine's error code, such as `EMAIL_NOT_VERIFIED`). The server's `message` is not read.
 */
type EngineSignInError = Awaited<ReturnType<typeof engineClient.signIn.email<{
    throw: false;
}>>>['error'];
/** The part of a sign-in call result the adapter reads. */
type AuthClientResult = {
    readonly error: EngineSignInError;
};
/**
 * Structural subset of a better-auth client the adapter needs. Methods use
 * method syntax (not arrow properties) so parameter checking is bivariant —
 * an app's concrete client (with a narrower `provider` union and extra
 * optional args) stays assignable without `any` or unsafe casts.
 */
export type SignInCapableAuthClient = {
    signIn: {
        email(params: {
            email: string;
            password: string;
            callbackURL?: string;
        }): Promise<AuthClientResult>;
        /** Absent when the definition does not enable magic links. */
        magicLink?(params: {
            email: string;
            callbackURL?: string;
            errorCallbackURL?: string;
        }): Promise<AuthClientResult>;
        social(params: {
            provider: SocialMethod;
            callbackURL?: string;
            errorCallbackURL?: string;
        }): Promise<AuthClientResult>;
    };
};
export type SignInHandlerOptions = {
    /** Where to send the user after a successful sign-in. */
    redirectTo: string;
    /**
     * Called after a successful password sign-in. Defaults to a full-document
     * navigation to `redirectTo` so the SSR session cookie is picked up.
     */
    onSignedIn?: () => void;
    /**
     * Where a magic link or a social sign-in that fails lands, such as the app's sign-in page.
     * The engine adds `?error=…` (an expired or used link, a cancelled provider). Without it the
     * engine's own error page shows.
     */
    errorTo?: string;
};
/**
 * Wires a better-auth client to {@link SignInHandlers}. Pass the result as
 * the `handlers` prop of {@link SignInForm}.
 */
export declare function createSignInHandlers(authClient: SignInCapableAuthClient, { redirectTo, onSignedIn, errorTo }: SignInHandlerOptions): SignInHandlers;
//# sourceMappingURL=sign-in-form.d.ts.map