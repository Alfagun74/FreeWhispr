/**
 * FreeWhispr has no server-pushed model retirements. The registry refresh path
 * still reports one when it sees it; here the announcement is a no-op.
 */
export function recordRetiredModelSwitch(_value: unknown): void {}

export function queueRetiredModelSwitch(_value: unknown): void {}
