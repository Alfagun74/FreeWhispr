/**
 * FreeWhispr keeps no selection-context plumbing for a chat assistant. The
 * dictation path normalizes this value before a recording; there is nothing to
 * normalize now.
 */
export function normalizeAgentSelectionContext<T>(value: T): T {
  return value;
}
