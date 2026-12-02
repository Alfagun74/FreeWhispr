/**
 * FreeWhispr has no cloud sync, so a local write never has anything to queue.
 */
export function syncAfterLocalWrite(_kind?: string, _id?: unknown): void {}
