'use client';
import { useState } from 'react';
import { isFailure } from '@arki/failure';
import { authCapabilities } from './capabilities.js';
import { thrownMessage, useFocusOnMount, useResendCountdown } from './form-helpers.js';
const DEFAULT_LOCALIZATION = {
    title: 'Sign in',
    description: '',
    email: 'Email',
    emailPlaceholder: 'you@example.com',
    emailRequired: 'Enter your email address.',
    password: 'Password',
    passwordPlaceholder: '••••••••',
    magicLinkAction: 'Send sign-in link',
    passwordAction: 'Sign in',
    usePasswordToggle: 'Sign in with password',
    useMagicLinkToggle: 'Sign in with magic link',
    signInWith: 'Sign in with',
    orContinueWith: 'or continue with',
    forgotPassword: 'Forgot password?',
    magicLinkSentTitle: 'Check your inbox',
    magicLinkSentDescription: 'We sent a sign-in link to {email}.',
    magicLinkResendPrompt: "Didn't get it?",
    magicLinkResendCountdown: 'Resend in {seconds}s',
    magicLinkResendAction: 'Resend link',
    magicLinkResentConfirmation: 'Sent again — give it a minute to arrive.',
    changeEmailPrompt: 'Wrong email?',
    changeEmailAction: 'Change it',
    genericError: 'Something went wrong. Please try again.',
    credentialsError: 'Check your details and try again.',
    unverifiedError: 'Verify your email address first. Check your inbox for the link.',
    rateLimitedError: 'Too many attempts. Wait a moment and try again.',
};
/** The ids of the email and password inputs. Give them to your inputs and labels. */
const FIELD_IDS = { email: 'sign-in-email', password: 'sign-in-password' };
/**
 * Every piece of state and every action of the sign-in form, without markup. `SignInForm` is one
 * skin over it; an app draws its own form from the same object and keeps the same rules: the
 * modes the definition allows, refusal texts by reason, the resend cooldown, focus moves.
 *
 * Give `ids.email` / `ids.password` to the inputs and their labels, and `sentHeadingRef` to the
 * heading of the "check your inbox" view so focus moves there (the change is announced).
 */
export function useSignInForm({ definition, handlers, localization, initialMode }) {
    const l = { ...DEFAULT_LOCALIZATION, ...localization };
    const methods = authCapabilities(definition);
    const canMagicLink = methods.magicLink;
    const canPassword = methods.password;
    const defaultMode = (initialMode && (initialMode === 'password' ? canPassword : canMagicLink) ? initialMode : undefined) ??
        (canMagicLink ? 'magic-link' : 'password');
    const [mode, setMode] = useState(defaultMode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [status, setStatus] = useState('idle');
    const [error, setError] = useState(null);
    const [socialPending, setSocialPending] = useState(null);
    const countdown = useResendCountdown(status === 'sent');
    const busy = status === 'submitting' || status === 'social';
    const resolveErrorMessage = (err) => thrownMessage(err, l.genericError);
    /** The text for a refusal a handler returned: by its reason, never the server's own words. */
    function refusalMessage(refusal) {
        const messages = {
            credentials: l.credentialsError,
            unverified: l.unverifiedError,
            rateLimited: l.rateLimitedError,
            unknown: l.genericError,
        };
        return messages[refusal.data.reason];
    }
    // The heading only mounts in the "sent" view, so focusing it on mount announces the change.
    const sentHeadingRef = useFocusOnMount();
    function switchMode(next) {
        if (busy)
            return;
        setError(null);
        setMode(next);
        if (next === 'password') {
            requestAnimationFrame(() => document.querySelector(`#${FIELD_IDS.password}`)?.focus());
        }
    }
    async function submit(event) {
        event.preventDefault();
        if (busy)
            return;
        setError(null);
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            setError(l.emailRequired);
            return;
        }
        try {
            setStatus('submitting');
            if (mode === 'password' && canPassword) {
                const refused = await handlers.onPasswordSignIn(trimmedEmail, password);
                if (isFailure(refused)) {
                    setError(refusalMessage(refused));
                    setStatus('idle');
                }
                // On success the handler navigates away; keep the button busy.
                return;
            }
            const refused = await handlers.onMagicLink(trimmedEmail);
            if (isFailure(refused)) {
                setError(refusalMessage(refused));
                setStatus('idle');
                return;
            }
            countdown.start();
            setStatus('sent');
        }
        catch (error_) {
            setError(resolveErrorMessage(error_));
            setStatus('idle');
        }
    }
    async function signInWithSocial(provider) {
        if (busy)
            return;
        setError(null);
        try {
            setStatus('social');
            setSocialPending(provider);
            const refused = await handlers.onSocialSignIn(provider);
            if (isFailure(refused)) {
                setError(refusalMessage(refused));
                setStatus('idle');
                setSocialPending(null);
            }
        }
        catch (error_) {
            setError(resolveErrorMessage(error_));
            setStatus('idle');
            setSocialPending(null);
        }
    }
    /** Leaves the "sent" view for the form, keeping the typed email. */
    function changeEmail() {
        setStatus('idle');
        setError(null);
        setPassword('');
        countdown.clear();
    }
    async function resend() {
        try {
            const refused = await handlers.onMagicLink(email.trim());
            if (isFailure(refused)) {
                setError(refusalMessage(refused));
                return;
            }
            countdown.markResent();
        }
        catch (error_) {
            setError(resolveErrorMessage(error_));
        }
    }
    return {
        /** The text, with the app's overrides merged over the defaults. */
        localization: l,
        /** What the definition turns on: `magicLink`, `password`, the `social` providers in order. */
        methods,
        mode,
        /** Both magic link and password are on, so a mode toggle is worth showing. */
        canSwitchMode: canMagicLink && canPassword,
        /** The password field is in use (password mode, and passwords are on). */
        passwordOpen: mode === 'password' && canPassword,
        /** An email method is on, so the email form is worth showing. */
        hasEmailAuth: canMagicLink || canPassword,
        /** The label of the submit button for the current mode. */
        submitLabel: mode === 'password' ? l.passwordAction : l.magicLinkAction,
        email,
        setEmail,
        password,
        setPassword,
        status,
        /** A submit or a social sign-in is running: disable the controls. */
        busy,
        /** The text to show for the last failure, or `null`. */
        error,
        /** The provider whose sign-in is running, or `null`. */
        socialPending,
        /** Seconds left before a resend is allowed; `0` shows the resend action. */
        resendIn: countdown.resendIn,
        /** The link was sent again: show the confirmation instead of the resend action. */
        resent: countdown.resent,
        ids: FIELD_IDS,
        sentHeadingRef,
        /** Form submit handler: sends the magic link or signs in with the password. */
        submit,
        switchMode,
        resend,
        changeEmail,
        signInWithSocial,
    };
}
//# sourceMappingURL=use-sign-in-form.js.map