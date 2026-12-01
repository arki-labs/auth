import type { FormEvent } from 'react';
import type { PasswordResetHandlers } from './account-handlers.js';
declare const DEFAULT_RESET_PASSWORD_LOCALIZATION: {
    title: string;
    description: string;
    password: string;
    passwordPlaceholder: string;
    confirm: string;
    confirmPlaceholder: string;
    /** `{min}` is replaced with the shortest password allowed. */
    passwordHint: string;
    submitAction: string;
    doneTitle: string;
    doneDescription: string;
    /** Shown instead of the form when the page has no token in its URL. */
    linkIncompleteTitle: string;
    linkIncompleteDescription: string;
    /** `{min}` is replaced with the shortest password allowed. */
    passwordTooShort: string;
    passwordsDiffer: string;
    invalidTokenError: string;
    weakPasswordError: string;
    rateLimitedError: string;
    genericError: string;
};
/** The texts of the reset-password form. Pass only the ones you change. */
export type ResetPasswordLocalization = typeof DEFAULT_RESET_PASSWORD_LOCALIZATION;
/** What `useResetPasswordForm` reads: the handlers, the token from the page URL, optional texts and length. */
export type ResetPasswordFormOptions = {
    handlers: PasswordResetHandlers;
    /** The `token` search param of the page the mailed link landed on; `undefined` when it is missing. */
    token: string | undefined;
    localization?: Partial<ResetPasswordLocalization>;
    /** The shortest password the form accepts before calling the server. Default 8, the server's own. */
    minPasswordLength?: number;
};
/**
 * Every piece of state and every action of the "choose a new password" form the reset link opens,
 * without markup. It keeps the rules: length and match checks before the server is called, the
 * text and field of each refusal, and the focus move to the done view (give it `doneHeadingRef`).
 * When `tokenMissing` is true, show the "link is incomplete" texts instead of the form.
 */
export declare function useResetPasswordForm({ handlers, token, localization, minPasswordLength, }: ResetPasswordFormOptions): {
    /** The text, with the app's overrides merged over the defaults. */
    localization: {
        title: string;
        description: string;
        password: string;
        passwordPlaceholder: string;
        confirm: string;
        confirmPlaceholder: string;
        passwordHint: string;
        submitAction: string;
        doneTitle: string;
        doneDescription: string;
        linkIncompleteTitle: string;
        linkIncompleteDescription: string;
        passwordTooShort: string;
        passwordsDiffer: string;
        invalidTokenError: string;
        weakPasswordError: string;
        rateLimitedError: string;
        genericError: string;
    };
    password: string;
    setPassword: import("react").Dispatch<import("react").SetStateAction<string>>;
    confirm: string;
    setConfirm: import("react").Dispatch<import("react").SetStateAction<string>>;
    /** `'done'`: the password is changed; show the done view with a link to sign in. */
    status: "done" | "idle" | "submitting";
    /** A submit is running: disable the controls. */
    busy: boolean;
    /** The text to show for the last failure, or `null`. */
    error: string | null;
    /** The input the error belongs to (show it there, set `aria-invalid`), or `null` for a form-wide error. */
    errorField: "confirm" | "password" | null;
    ids: {
        readonly password: 'reset-password-new';
        readonly confirm: 'reset-password-confirm';
    };
    minPasswordLength: number;
    passwordLongEnough: boolean;
    passwordsMatch: boolean;
    /** The page URL has no token: show the "link is incomplete" texts instead of the form. */
    tokenMissing: boolean;
    doneHeadingRef: (node: HTMLElement | null) => void | undefined;
    /** Form submit handler: checks length and match, then sets the password. */
    submit: (event: FormEvent) => Promise<void>;
};
/** What `useResetPasswordForm` returns, for skins split into several components. */
export type ResetPasswordFormState = ReturnType<typeof useResetPasswordForm>;
export {};
//# sourceMappingURL=use-reset-password-form.d.ts.map