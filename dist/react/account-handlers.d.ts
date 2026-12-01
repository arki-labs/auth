/**
 * Handler factories for the sign-up and password-reset forms: they wire the engine client to the
 * handlers `useSignUpForm`, `useForgotPasswordForm` and `useResetPasswordForm` call, and turn the
 * engine's errors into returned refusals with a reason.
 */
import type { engineClient } from './form-helpers.js';
import { PasswordResetRefused, SignUpRefused } from '../boundary-failures.js';
/** A refused sign-up, returned by a handler. The form shows the text for its `data.reason`. */
export type SignUpRefusal = ReturnType<typeof SignUpRefused>;
/** A refused reset request or reset, returned by a handler. The form shows the text for its `data.reason`. */
export type PasswordResetRefusal = ReturnType<typeof PasswordResetRefused>;
/** The async action `useSignUpForm` calls (wired to the auth client by `createSignUpHandlers`). */
export type SignUpHandlers = {
    /**
     * Make the account. When the engine signs the new user in, the handler navigates on (the
     * promise may never settle). When the email must be verified first, it resolves and the form
     * shows its "check your inbox" view.
     */
    onSignUp: (input: {
        name: string;
        email: string;
        password: string;
    }) => Promise<void | SignUpRefusal>;
};
/** The async actions the forgot-password and reset-password forms call (`createPasswordResetHandlers`). */
export type PasswordResetHandlers = {
    /** Mail a reset link to `email`. An unknown email resolves the same way, so nobody learns who has an account. */
    onRequestReset: (email: string) => Promise<void | PasswordResetRefusal>;
    /** Set `newPassword` with the `token` from the mailed link. Ends every session of the user. */
    onReset: (newPassword: string, token: string) => Promise<void | PasswordResetRefusal>;
};
/**
 * The `error` of an engine call, taken from the client `createAuthClient` returns, so it cannot
 * drift from it: `null` on success, else `status` (the HTTP status) and `code` (the engine's error
 * code, such as `INVALID_TOKEN`). The server's `message` is not read.
 */
type EngineError = Awaited<ReturnType<typeof engineClient.resetPassword<{
    throw: false;
}>>>['error'];
/** The part of a sign-up result the adapter reads: the session token is `null` when verification comes first. */
type EngineSignUpResult = {
    readonly data: {
        readonly token: NonNullable<Awaited<ReturnType<typeof engineClient.signUp.email<{
            throw: false;
        }>>>['data']>['token'];
    } | null;
    readonly error: EngineError;
};
/** The part of a reset call result the adapter reads. */
type EngineResult = {
    readonly error: EngineError;
};
/**
 * Structural subset of the engine client `createSignUpHandlers` needs. Method syntax keeps the
 * parameter check bivariant, so the app's concrete client stays assignable without a cast.
 */
export type SignUpCapableAuthClient = {
    signUp: {
        email(params: {
            name: string;
            email: string;
            password: string;
            callbackURL?: string;
        }): Promise<EngineSignUpResult>;
    };
};
/** Structural subset of the engine client `createPasswordResetHandlers` needs. */
export type PasswordResetCapableAuthClient = {
    requestPasswordReset(params: {
        email: string;
        redirectTo?: string;
    }): Promise<EngineResult>;
    resetPassword(params: {
        newPassword: string;
        token?: string;
    }): Promise<EngineResult>;
};
export type SignUpHandlerOptions = {
    /** Where to send the user after a sign-up that signed them in. Also the verify link's landing page. */
    redirectTo: string;
    /**
     * Called after a sign-up that signed the user in. Defaults to a full-document navigation to
     * `redirectTo`, so the SSR session cookie is picked up. Not called when the email must be
     * verified first (`verifyEmail: 'require'`): there is no session yet.
     */
    onSignedUp?: () => void;
};
export type PasswordResetHandlerOptions = {
    /** The app page the mailed link lands on, such as `/reset-password`. The engine adds `?token=…`. */
    resetTo: string;
};
/**
 * Wires the auth client to {@link SignUpHandlers}. Pass the result as `handlers` to `useSignUpForm`.
 *
 * With `verifyEmail: 'require'` (the default) an email that already has an account answers like a
 * new one, so the form cannot be used to learn who has an account; `emailTaken` only comes back
 * when the app lets users in before they verify.
 */
export declare function createSignUpHandlers(authClient: SignUpCapableAuthClient, { redirectTo, onSignedUp }: SignUpHandlerOptions): SignUpHandlers;
/**
 * Wires the auth client to {@link PasswordResetHandlers}. Pass the result as `handlers` to
 * `useForgotPasswordForm` and `useResetPasswordForm`.
 */
export declare function createPasswordResetHandlers(authClient: PasswordResetCapableAuthClient, { resetTo }: PasswordResetHandlerOptions): PasswordResetHandlers;
export {};
//# sourceMappingURL=account-handlers.d.ts.map