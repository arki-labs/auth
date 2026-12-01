import type { FormEvent } from 'react';
import type { PasswordResetHandlers } from './account-handlers.js';
declare const DEFAULT_FORGOT_PASSWORD_LOCALIZATION: {
    title: string;
    description: string;
    email: string;
    emailPlaceholder: string;
    emailRequired: string;
    submitAction: string;
    sentTitle: string;
    /** `{email}` is replaced with the address typed. It never says whether that address has an account. */
    sentDescription: string;
    /** Lead-in before the resend countdown or action, e.g. "Didn't get it?". */
    resendPrompt: string;
    /** `{seconds}` is replaced with the remaining cooldown. */
    resendCountdown: string;
    resendAction: string;
    resentConfirmation: string;
    changeEmailPrompt: string;
    changeEmailAction: string;
    rateLimitedError: string;
    genericError: string;
};
/** The texts of the forgot-password form. Pass only the ones you change. */
export type ForgotPasswordLocalization = typeof DEFAULT_FORGOT_PASSWORD_LOCALIZATION;
/** What `useForgotPasswordForm` reads: the handlers and optional texts. */
export type ForgotPasswordFormOptions = {
    handlers: PasswordResetHandlers;
    localization?: Partial<ForgotPasswordLocalization>;
};
/**
 * Every piece of state and every action of a "forgot your password?" form, without markup. It
 * keeps the rules: the email check, the same answer for every address, the resend cooldown and the
 * focus move to the "check your inbox" view (give it `sentHeadingRef`).
 */
export declare function useForgotPasswordForm({ handlers, localization }: ForgotPasswordFormOptions): {
    /** The text, with the app's overrides merged over the defaults. */
    localization: {
        title: string;
        description: string;
        email: string;
        emailPlaceholder: string;
        emailRequired: string;
        submitAction: string;
        sentTitle: string;
        sentDescription: string;
        resendPrompt: string;
        resendCountdown: string;
        resendAction: string;
        resentConfirmation: string;
        changeEmailPrompt: string;
        changeEmailAction: string;
        rateLimitedError: string;
        genericError: string;
    };
    email: string;
    setEmail: import("react").Dispatch<import("react").SetStateAction<string>>;
    /** `'sent'`: show the "check your inbox" view. */
    status: "idle" | "sent" | "submitting";
    /** A submit is running: disable the controls. */
    busy: boolean;
    /** The text to show for the last failure, or `null`. */
    error: string | null;
    ids: {
        readonly email: 'forgot-password-email';
    };
    /** Form submit handler: checks the email, then asks for the link. */
    submit: (event: FormEvent) => Promise<void>;
    /** Seconds left before a resend is allowed; `0` shows the resend action. */
    resendIn: number;
    /** The link was sent again: show the confirmation instead of the resend action. */
    resent: boolean;
    resend: () => Promise<void>;
    changeEmail: () => void;
    sentHeadingRef: (node: HTMLElement | null) => void | undefined;
};
/** What `useForgotPasswordForm` returns, for skins split into several components. */
export type ForgotPasswordFormState = ReturnType<typeof useForgotPasswordForm>;
export {};
//# sourceMappingURL=use-forgot-password-form.d.ts.map