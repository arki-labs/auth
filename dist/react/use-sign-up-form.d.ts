import type { FormEvent } from 'react';
import type { SignUpHandlers } from './account-handlers.js';
declare const DEFAULT_SIGN_UP_LOCALIZATION: {
    title: string;
    /** Optional sub-title under the title. */
    description: string;
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    /** `{min}` is replaced with the shortest password allowed. */
    passwordHint: string;
    submitAction: string;
    /** Shown when the account is made and the email must be verified before signing in. */
    doneTitle: string;
    /** `{email}` is replaced with the address the verify link went to. */
    doneDescription: string;
    nameRequired: string;
    emailRequired: string;
    /** `{min}` is replaced with the shortest password allowed. */
    passwordTooShort: string;
    emailTakenError: string;
    notInvitedError: string;
    weakPasswordError: string;
    rateLimitedError: string;
    genericError: string;
};
/** The texts of the sign-up form. Every key has a plain-English default; pass only the ones you change. */
export type SignUpLocalization = typeof DEFAULT_SIGN_UP_LOCALIZATION;
/** What `useSignUpForm` reads: the handlers, and optional texts and password length. */
export type SignUpFormOptions = {
    handlers: SignUpHandlers;
    localization?: Partial<SignUpLocalization>;
    /** The shortest password the form accepts before calling the server. Default 8, the server's own. */
    minPasswordLength?: number;
};
/**
 * Every piece of state and every action of a sign-up form, without markup. Draw your own form from
 * it; it keeps the rules: the checks before the server is called, the text and field of each
 * refusal, and the focus move to the "check your inbox" view.
 *
 * Give `ids.*` to the inputs and labels, put `error` next to the `errorField` input (with
 * `aria-invalid`), and give `doneHeadingRef` to the heading of the done view.
 */
export declare function useSignUpForm({ handlers, localization, minPasswordLength }: SignUpFormOptions): {
    /** The text, with the app's overrides merged over the defaults. */
    localization: {
        title: string;
        description: string;
        name: string;
        namePlaceholder: string;
        email: string;
        emailPlaceholder: string;
        password: string;
        passwordPlaceholder: string;
        passwordHint: string;
        submitAction: string;
        doneTitle: string;
        doneDescription: string;
        nameRequired: string;
        emailRequired: string;
        passwordTooShort: string;
        emailTakenError: string;
        notInvitedError: string;
        weakPasswordError: string;
        rateLimitedError: string;
        genericError: string;
    };
    name: string;
    setName: import("react").Dispatch<import("react").SetStateAction<string>>;
    email: string;
    setEmail: import("react").Dispatch<import("react").SetStateAction<string>>;
    password: string;
    setPassword: import("react").Dispatch<import("react").SetStateAction<string>>;
    /** `'done'`: the account is made; show the "check your inbox" view. */
    status: "done" | "idle" | "submitting";
    /** A submit is running: disable the controls. */
    busy: boolean;
    /** The text to show for the last failure, or `null`. */
    error: string | null;
    /** The input the error belongs to (show it there, set `aria-invalid`), or `null` for a form-wide error. */
    errorField: "email" | "name" | "password" | null;
    ids: {
        readonly name: 'sign-up-name';
        readonly email: 'sign-up-email';
        readonly password: 'sign-up-password';
    };
    minPasswordLength: number;
    /** The password meets `minPasswordLength`: a skin can tick its hint. */
    passwordLongEnough: boolean;
    doneHeadingRef: (node: HTMLElement | null) => void | undefined;
    /** Form submit handler: checks the fields, then makes the account. */
    submit: (event: FormEvent) => Promise<void>;
};
/** What `useSignUpForm` returns, for skins split into several components. */
export type SignUpFormState = ReturnType<typeof useSignUpForm>;
export {};
//# sourceMappingURL=use-sign-up-form.d.ts.map