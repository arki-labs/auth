import type { FormEvent } from 'react';
import type { SignInRefused } from '../boundary-failures.js';
import type { AuthDefinition, SocialMethod } from '../definition.js';
/** Async actions the form delegates to (wired per-app to the auth client). */
export type SignInHandlers = {
    /** Send a magic sign-in link to `email`. Resolves on send. */
    onMagicLink: (email: string) => Promise<void | SignInRefusal>;
    /**
     * Sign in with email + password. On success the handler is responsible for
     * navigating (it typically never resolves because the page redirects).
     */
    onPasswordSignIn: (email: string, password: string) => Promise<void | SignInRefusal>;
    /** Start an OAuth flow. The browser is redirected to the provider. */
    onSocialSignIn: (provider: SocialMethod) => Promise<void | SignInRefusal> | void;
};
/** A refused sign-in, returned by a handler. The form shows the text for its `data.reason`. */
export type SignInRefusal = ReturnType<typeof SignInRefused>;
export type SignInLocalization = {
    title: string;
    /** Optional sub-title under the title. */
    description: string;
    email: string;
    emailPlaceholder: string;
    emailRequired: string;
    password: string;
    passwordPlaceholder: string;
    magicLinkAction: string;
    passwordAction: string;
    usePasswordToggle: string;
    useMagicLinkToggle: string;
    /** Prefix for social buttons, e.g. "Sign in with" + "Google". */
    signInWith: string;
    orContinueWith: string;
    forgotPassword: string;
    magicLinkSentTitle: string;
    /** `{email}` is replaced (and emphasised) with the address linked to. */
    magicLinkSentDescription: string;
    /** Lead-in before the resend countdown / link, e.g. "Didn't get it?". */
    magicLinkResendPrompt: string;
    /** `{seconds}` is replaced with the remaining cooldown, e.g. "Resend in {seconds}s". */
    magicLinkResendCountdown: string;
    /** Resend action shown once the cooldown elapses. */
    magicLinkResendAction: string;
    /** Confirmation after a successful resend. */
    magicLinkResentConfirmation: string;
    /** Lead-in before the change-email action, e.g. "Wrong email?". */
    changeEmailPrompt: string;
    /** Action that returns to the form to edit the email. */
    changeEmailAction: string;
    genericError: string;
    /** Shown when the email or password is wrong. */
    credentialsError: string;
    /** Shown when the account's email is not verified yet. */
    unverifiedError: string;
    /** Shown when too many attempts were made. */
    rateLimitedError: string;
};
type Mode = 'magic-link' | 'password';
type Status = 'idle' | 'submitting' | 'social' | 'sent';
/** What the form renders from: the app's auth definition (the same object the server boots from). */
export type SignInFormSource = {
    definition: AuthDefinition;
};
/** What `useSignInForm` reads: the definition, the handlers, and optional text and opening mode. */
export type SignInFormOptions = SignInFormSource & {
    handlers: SignInHandlers;
    localization?: Partial<SignInLocalization>;
    /** Which mode to open in. Clamped to an available mode. */
    initialMode?: Mode;
};
/**
 * Every piece of state and every action of the sign-in form, without markup. `SignInForm` is one
 * skin over it; an app draws its own form from the same object and keeps the same rules: the
 * modes the definition allows, refusal texts by reason, the resend cooldown, focus moves.
 *
 * Give `ids.email` / `ids.password` to the inputs and their labels, and `sentHeadingRef` to the
 * heading of the "check your inbox" view so focus moves there (the change is announced).
 */
export declare function useSignInForm({ definition, handlers, localization, initialMode }: SignInFormOptions): {
    /** The text, with the app's overrides merged over the defaults. */
    localization: {
        title: string;
        description: string;
        email: string;
        emailPlaceholder: string;
        emailRequired: string;
        password: string;
        passwordPlaceholder: string;
        magicLinkAction: string;
        passwordAction: string;
        usePasswordToggle: string;
        useMagicLinkToggle: string;
        signInWith: string;
        orContinueWith: string;
        forgotPassword: string;
        magicLinkSentTitle: string;
        magicLinkSentDescription: string;
        magicLinkResendPrompt: string;
        magicLinkResendCountdown: string;
        magicLinkResendAction: string;
        magicLinkResentConfirmation: string;
        changeEmailPrompt: string;
        changeEmailAction: string;
        genericError: string;
        credentialsError: string;
        unverifiedError: string;
        rateLimitedError: string;
    };
    /** What the definition turns on: `magicLink`, `password`, the `social` providers in order. */
    methods: import("./capabilities.js").AuthCapabilities<AuthDefinition>;
    mode: Mode;
    /** Both magic link and password are on, so a mode toggle is worth showing. */
    canSwitchMode: boolean;
    /** The password field is in use (password mode, and passwords are on). */
    passwordOpen: boolean;
    /** An email method is on, so the email form is worth showing. */
    hasEmailAuth: boolean;
    /** The label of the submit button for the current mode. */
    submitLabel: string;
    email: string;
    setEmail: import("react").Dispatch<import("react").SetStateAction<string>>;
    password: string;
    setPassword: import("react").Dispatch<import("react").SetStateAction<string>>;
    status: Status;
    /** A submit or a social sign-in is running: disable the controls. */
    busy: boolean;
    /** The text to show for the last failure, or `null`. */
    error: string | null;
    /** The provider whose sign-in is running, or `null`. */
    socialPending: "apple" | "facebook" | "github" | "google" | "microsoft" | null;
    /** Seconds left before a resend is allowed; `0` shows the resend action. */
    resendIn: number;
    /** The link was sent again: show the confirmation instead of the resend action. */
    resent: boolean;
    ids: {
        readonly email: 'sign-in-email';
        readonly password: 'sign-in-password';
    };
    sentHeadingRef: (node: HTMLElement | null) => void | undefined;
    /** Form submit handler: sends the magic link or signs in with the password. */
    submit: (event: FormEvent) => Promise<void>;
    switchMode: (next: Mode) => void;
    resend: () => Promise<void>;
    changeEmail: () => void;
    signInWithSocial: (provider: SocialMethod) => Promise<void>;
};
/** What `useSignInForm` returns, for skins split into several components. */
export type SignInFormState = ReturnType<typeof useSignInForm>;
export {};
//# sourceMappingURL=use-sign-in-form.d.ts.map