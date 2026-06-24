window.PhoneApp = window.PhoneApp || {};

PhoneApp.storage = {
  loadHistory() {
    try {
      const data = JSON.parse(localStorage.getItem(PhoneApp.config.storageKey) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  saveHistory(history) {
    history.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    localStorage.setItem(PhoneApp.config.storageKey, JSON.stringify(history.slice(0, 40)));
  }
};
