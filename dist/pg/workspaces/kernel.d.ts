import type { SQL } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import type { RowScope, Scope, WorkspaceContext, WorkspaceRole } from '../../workspaces.js';
import { AccessDenied, ResourceMissing } from '../../boundary-failures.js';
/**
 * The workspace scoping kernel (D-WS-002). Two responsibilities:
 *
 * 1. READ — {@link workspaceReadFilter} builds the single 3-level visibility
 *    predicate every scoped query must AND into its WHERE, so the tenant
 *    predicate is defined in exactly one place and can't drift per query.
 *    {@link workspaceReadersOf} is the same rule turned around, from a row to
 *    the people who can see it; both build on one description of the levels.
 * 2. WRITE — {@link resolveWriteScope} is the gate every create/move passes
 *    through: it validates the actor's rights at the *target* scope and returns
 *    the scope columns to persist (or throws). {@link reassignScope} sequences a
 *    scope move + its registered cascade.
 *
 * The kernel owns the DECISION (predicate + gating + cascade orchestration); the
 * caller owns the typed EXECUTION (it runs the actual Drizzle update with its own
 * app-typed db handle), so this shared package stays free of db-generic coupling.
 */
/**
 * Registration for one workspace-scopable table (D-WS-005/007/009). The app
 * calls {@link registerWorkspaceResource} once per table; the kernel reads this
 * to build read predicates, gate writes, and run reassignment cascades.
 */
export type WorkspaceResourceConfig = {
    table: PgTable;
    /** Primary-key column — used by {@link reassignScope} to target a row. */
    idColumn: PgColumn;
    /** Existing actor/creator column (kept on every row). */
    userColumn: PgColumn;
    /** Nullable `organization_id` column. */
    orgColumn: PgColumn;
    /** Nullable `team_id` column. Omit for resources that are org-only. */
    teamColumn?: PgColumn;
    /** Minimum role to create/move an ORG-WIDE row. Defaults to `'member'`. */
    shareRole?: WorkspaceRole;
    /**
     * Cascade run inside the same transaction after a row's scope changes
     * (D-WS-009). For example, an app can re-scope the rows that belong to the
     * moved row in the same transaction.
     */
    onReassign?: (ctx: WorkspaceContext, rowId: string, target: Scope) => Promise<void>;
};
/**
 * Register a workspace-scopable table (D-WS-005/007/009). Idempotent — calling
 * again with the same table overwrites the prior config.
 */
export declare function registerWorkspaceResource(config: WorkspaceResourceConfig): void;
/** Look up a registered resource, throwing if the table was never registered. */
export declare function getWorkspaceResource(table: PgTable): WorkspaceResourceConfig;
/** Test/bootstrap helper — clears the registry. */
export declare function resetWorkspaceRegistry(): void;
/**
 * Build the 3-level visibility predicate for `ctx` (D-WS-007):
 *
 *   personal  : organization_id IS NULL AND user_id = :me
 *   org-wide  : organization_id = :activeOrg AND team_id IS NULL
 *   team      : organization_id = :activeOrg AND team_id IN :myTeams
 *
 * Branches that don't apply to the current context (no active org, no team
 * memberships, or a resource with no team column) are omitted. Org-only
 * resources collapse "org-wide" to `organization_id = :activeOrg`.
 *
 * AND this into every scoped read's WHERE. Never dedups across scope (D-WS-006);
 * callers that cluster must include (organization_id, team_id) in their key.
 */
export declare function workspaceReadFilter(config: WorkspaceResourceConfig, ctx: WorkspaceContext): SQL;
/**
 * The same visibility rule as {@link workspaceReadFilter}, turned around: from each row of a
 * registered resource to the people who can see it. For work with no session that needs every
 * reader of each row (a job that scores or notifies per person), or one person's rows in every
 * organization they belong to.
 *
 * The kernel does not know the app's tables, so `membership` passes the workspace tables
 * (`createWorkspaceTables` makes them): `Member` (`userId`, `organizationId`), `Team` (`id`,
 * `organizationId`) and `TeamMember` (`userId`, `teamId`).
 *
 * A query uses the pieces together: LEFT JOIN `members` ON `joinOn` (one row per member of the
 * row's organization; none for a personal row), select `readerId` (the joined member, or the
 * row's owner on a personal row), and AND `visible` into the WHERE: it keeps the members who may
 * see the row under the three levels. For one person's rows, also AND `eq(readerId, theirId)`.
 *
 * @example
 * const readers = workspaceReadersOf(getWorkspaceResource(notes), { Member, Team, TeamMember });
 * const pairs = await db
 *   .select({ noteId: notes.id, readerId: readers.readerId })
 *   .from(notes)
 *   .leftJoin(readers.members, readers.joinOn)
 *   .where(readers.visible);
 */
export declare function workspaceReadersOf<TMembership extends {
    readonly Member: PgTable & {
        readonly userId: PgColumn;
        readonly organizationId: PgColumn;
    };
    readonly Team: PgTable & {
        readonly id: PgColumn;
        readonly organizationId: PgColumn;
    };
    readonly TeamMember: PgTable & {
        readonly userId: PgColumn;
        readonly teamId: PgColumn;
    };
}>(config: WorkspaceResourceConfig, membership: TMembership): {
    members: PgTable<import("drizzle-orm/pg-core").TableConfig> & {
        readonly userId: PgColumn;
        readonly organizationId: PgColumn;
    };
    joinOn: SQL<unknown>;
    /** The joined member on a shared row; the row's owner on a personal row (no member joins it). */
    readerId: SQL<string>;
    visible: SQL<unknown>;
};
/**
 * Validate a write at `target` scope and return the scope columns to persist
 * (D-WS-005/007/009). Returns {@link AccessDenied} (403) when the actor lacks
 * rights at the target scope; the reason goes to the DEBUG log, never to the caller.
 * A scope of an illegal shape, or a resource without a team column asked for a team
 * scope, is a bug in the caller and still throws {@link WorkspaceScopeError}.
 * This is the single gate for every shared create and every scope move.
 *
 * - personal: always allowed (the row's `user_id` is the actor).
 * - org-wide: requires `target.org === activeOrg` AND role ≥ `shareRole`.
 * - team:     requires the resource has a team column, `target.org === activeOrg`,
 *             AND the actor is a member of `target.team`.
 */
export declare function resolveWriteScope(config: WorkspaceResourceConfig, target: Scope, ctx: WorkspaceContext): Scope | ReturnType<typeof AccessDenied>;
/**
 * `true` when `ctx` can see a row stored at `row` — the same three branches as
 * {@link workspaceReadFilter}, evaluated in memory for one row:
 *
 * - personal: the row's owner is the actor.
 * - org-wide: the row sits in the active organization.
 * - team:     the row sits in the active organization AND the actor is on its team.
 */
export declare function canSeeRow(config: WorkspaceResourceConfig, row: RowScope, ctx: WorkspaceContext): boolean;
/**
 * Move an existing row to `target` scope (D-WS-009). Returns {@link ResourceMissing} when the
 * actor cannot see the row where it is now (a hidden row looks exactly like a missing one) and
 * {@link AccessDenied} when the actor may not write at `target`. Validates rights at the
 * target via {@link resolveWriteScope}, applies the caller's typed update with
 * the resolved scope, then runs the registered `onReassign` cascade — all
 * intended to run inside one transaction the caller controls.
 *
 * `current` is the row's owner and scope as stored now, read by the caller from
 * the db. The actor must be able to see the row where it is before moving it.
 * Without that check, anyone who learns a row id could pull another user's,
 * team's, or organization's row into a scope they can read. It is required, and
 * a missing value is refused at runtime too (fail closed for untyped callers).
 *
 * The caller supplies `applyUpdate` (it owns the app-typed Drizzle handle and
 * runs `db.update(table).set(...).where(eq(idColumn, rowId))`), so the kernel
 * never touches a concrete db type.
 */
export declare function reassignScope(opts: {
    config: WorkspaceResourceConfig;
    rowId: string;
    target: Scope;
    ctx: WorkspaceContext;
    current: RowScope;
    applyUpdate: (resolved: Scope) => Promise<void>;
}): Promise<Scope | ReturnType<typeof AccessDenied> | ReturnType<typeof ResourceMissing>>;
//# sourceMappingURL=kernel.d.ts.map