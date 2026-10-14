// src/hooks/recapTriggerFlag.js
// Module-level flag — component remount/unmount'tan etkilenmez.
// AuthContext ↔ useQuarterlyRecapCheck require cycle'ını önlemek için ayrı dosyada.

let _recapTriggeredThisSession = false;

export const isRecapTriggered = () => _recapTriggeredThisSession;

export const markRecapTriggered = () => {
  _recapTriggeredThisSession = true;
};

// Session sıfırlama (logout sonrası vs.)
export const resetRecapTriggerFlag = () => {
  _recapTriggeredThisSession = false;
};
