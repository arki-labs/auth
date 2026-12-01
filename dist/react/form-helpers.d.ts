import type { AuthDefinition } from '../definition.js';
import type { AuthClient } from './client.js';
/**
 * Type-only: names the engine client so its generic methods can be instantiated (`ReturnType` of
 * an uninstantiated generic method is `any`, which would check nothing). Never read at runtime.
 */
export declare const engineClient: AuthClient<AuthDefinition>;
/**
 * The resend cooldown of a "check your inbox" view: counts `resendIn` down by one each second
 * while `shown`, until it reaches 0 or the link was sent again.
 */
export declare function useResendCountdown(shown: boolean): {
    resendIn: number;
    resent: boolean;
    /** A link was just sent: start the full cooldown. */
    start: () => void;
    /** The link was sent again: show the confirmation instead of the action. */
    markResent: () => void;
    /** Back to the form: no cooldown, no confirmation. */
    clear: () => void;
};
/**
 * A callback ref that focuses its element when it mounts. Give it to the heading of a view that
 * replaces the form, so a screen reader announces the change.
 */
export declare function useFocusOnMount(): (node: HTMLElement | null) => void | undefined;
/** The text for an error a handler threw: its own message, else the generic text. */
export declare function thrownMessage(error: unknown, fallback: string): string;
/** `template` with every `{key}` replaced by its value. */
export declare function fill(template: string, values: Readonly<Record<string, string | number>>): string;
//# sourceMappingURL=form-helpers.d.ts.map