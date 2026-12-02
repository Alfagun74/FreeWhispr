/**
 * FreeWhispr never syncs anything anywhere. The dictation path used to poke a
 * sync service after saving a row; these calls stay as no-ops so the dictation
 * flow is untouched.
 */
export const syncService = {
  debouncedPush(_kind, _id) {},
  requestSyncAll(_reason) {},
  startAutoSync() {},
  stopAutoSync() {},
  isEnabled() {
    return false;
  },
};

export default syncService;
