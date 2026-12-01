'use client';
/** Internal pieces the headless form hooks share. Not exported from `@arki/auth/react`. */
import { useCallback, useEffect, useState } from 'react';
/** Cooldown before a mailed link can be sent again, mirroring the design prototype. */
const RESEND_COOLDOWN_SECONDS = 30;
/**
 * The resend cooldown of a "check your inbox" view: counts `resendIn` down by one each second
 * while `shown`, until it reaches 0 or the link was sent again.
 */
export function useResendCountdown(shown) {
    const [resendIn, setResendIn] = useState(0);
    const [resent, setResent] = useState(false);
    useEffect(() => {
        if (!shown || resent || resendIn <= 0)
            return;
        const timer = setTimeout(() => setResendIn(seconds => seconds - 1), 1000);
        return () => clearTimeout(timer);
    }, [shown, resent, resendIn]);
    return {
        resendIn,
        resent,
        /** A link was just sent: start the full cooldown. */
        start: () => {
            setResent(false);
            setResendIn(RESEND_COOLDOWN_SECONDS);
        },
        /** The link was sent again: show the confirmation instead of the action. */
        markResent: () => setResent(true),
        /** Back to the form: no cooldown, no confirmation. */
        clear: () => {
            setResent(false);
            setResendIn(0);
        },
    };
}
/**
 * A callback ref that focuses its element when it mounts. Give it to the heading of a view that
 * replaces the form, so a screen reader announces the change.
 */
export function useFocusOnMount() {
    return useCallback((node) => node?.focus(), []);
}
/** The text for an error a handler threw: its own message, else the generic text. */
export function thrownMessage(error, fallback) {
    return error instanceof Error && error.message ? error.message : fallback;
}
/** `template` with every `{key}` replaced by its value. */
export function fill(template, values) {
    return template.replaceAll(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}
//# sourceMappingURL=form-helpers.js.map