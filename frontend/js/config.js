window.PhoneApp = window.PhoneApp || {};

PhoneApp.config = {
  defaultApiUrl: window.location.port === "8000"
    ? `${window.location.origin}/api/search`
    : "http://127.0.0.1:8000/api/search",
  storageKey: "phone-recommendation-history-v2"
};
