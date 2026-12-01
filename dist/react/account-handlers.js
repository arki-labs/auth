import { PasswordResetRefused, SignUpRefused } from '../boundary-failures.js';
/** The engine codes of a password it refuses (`PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG`). */
const isPasswordCode = (code) => code === 'PASSWORD_TOO_SHORT' || code === 'PASSWORD_TOO_LONG';
/** The reason a sign-up error means, from its HTTP status and code (seen on the real engine). */
function signUpReason(error) {
    if (error.status === 429)
        return 'rateLimited';
    // `beforeUserCreate` threw `AuthError(AUTH_ERROR_CODES.forbidden)`: the code reaches the client as is.
    if (error.status === 403)
        return 'notInvited';
    if (error.status === 422 && error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL')
        return 'emailTaken';
    if (isPasswordCode(error.code))
        return 'weakPassword';
    return 'unknown';
}
/** The reason a reset error means, from its HTTP status and code (seen on the real engine). */
function passwordResetReason(error) {
    if (error.status === 429)
        return 'rateLimited';
    if (error.code === 'INVALID_TOKEN')
        return 'invalidToken';
    if (isPasswordCode(error.code))
        return 'weakPassword';
    return 'unknown';
}
/** `undefined` when the reset call succeeded, else the refusal for its error. */
function passwordResetRefusalOf(result) {
    return result.error ? PasswordResetRefused({ reason: passwordResetReason(result.error) }) : undefined;
}
/**
 * Wires the auth client to {@link SignUpHandlers}. Pass the result as `handlers` to `useSignUpForm`.
 *
 * With `verifyEmail: 'require'` (the default) an email that already has an account answers like a
 * new one, so the form cannot be used to learn who has an account; `emailTaken` only comes back
 * when the app lets users in before they verify.
 */
export function createSignUpHandlers(authClient, { redirectTo, onSignedUp }) {
    const signedUp = onSignedUp ?? (() => window.location.assign(redirectTo));
    return {
        onSignUp: async ({ name, email, password }) => {
            const result = await authClient.signUp.email({ name, email, password, callbackURL: redirectTo });
            if (result.error)
                return SignUpRefused({ reason: signUpReason(result.error) });
            // A token means the engine signed the user in; without one the verify mail comes first.
            if (result.data?.token)
                signedUp();
            return;
        },
    };
}
/**
 * Wires the auth client to {@link PasswordResetHandlers}. Pass the result as `handlers` to
 * `useForgotPasswordForm` and `useResetPasswordForm`.
 */
export function createPasswordResetHandlers(authClient, { resetTo }) {
    return {
        onRequestReset: async (email) => passwordResetRefusalOf(await authClient.requestPasswordReset({ email, redirectTo: resetTo })),
        onReset: async (newPassword, token) => passwordResetRefusalOf(await authClient.resetPassword({ newPassword, token })),
    };
}
//# sourceMappingURL=account-handlers.js.map