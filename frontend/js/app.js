window.PhoneApp = window.PhoneApp || {};

(function initApp() {
  const elements = {
    form: document.getElementById("form"),
    query: document.getElementById("query"),
    submit: document.getElementById("submitBtn"),
    clearInput: document.getElementById("clearInputBtn"),
    newSearch: document.getElementById("newBtn"),
    clearHistory: document.getElementById("clearHistoryBtn"),
    history: document.getElementById("history"),
    results: document.getElementById("results"),
    count: document.getElementById("count"),
    hint: document.getElementById("hint"),
    status: document.getElementById("status")
  };

  let history = PhoneApp.storage.loadHistory();
  let activeId = history[0]?.id || null;
  let isLoading = false;

  renderHistory();
  renderActive();
  bindEvents();

  function bindEvents() {
    elements.form.addEventListener("submit", (event) => {
      event.preventDefault();
      search(elements.query.value);
    });

    elements.query.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        elements.form.requestSubmit();
      }
    });

    elements.clearInput.addEventListener("click", () => {
      elements.query.value = "";
      PhoneApp.render.hint(elements, "Đã xóa nội dung nhập.");
      elements.query.focus();
    });

    elements.newSearch.addEventListener("click", () => {
      activeId = null;
      elements.query.value = "";
      PhoneApp.render.empty(elements);
      renderHistory();
      PhoneApp.render.hint(elements, "Nhập nhu cầu mới để bắt đầu.");
      elements.query.focus();
    });

    elements.clearHistory.addEventListener("click", () => {
      if (!history.length) return;
      if (!confirm("Xóa toàn bộ lịch sử tìm kiếm?")) return;
      history = [];
      activeId = null;
      saveHistory();
      renderHistory();
      PhoneApp.render.empty(elements);
      elements.query.value = "";
    });
  }

  async function search(rawQuery) {
    const query = rawQuery.trim();
    if (!query || isLoading) {
      PhoneApp.render.hint(elements, "Bạn cần nhập mô tả nhu cầu trước khi tìm.", true);
      return;
    }

    const item = upsert({
      id: activeId || makeId(),
      query,
      products: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      error: ""
    });

    activeId = item.id;
    setLoading(true);
    PhoneApp.render.loading(elements);
    renderHistory();
    PhoneApp.render.status(elements, "Backend: đang gọi API");

    try {
      item.products = await PhoneApp.api.search(PhoneApp.config.defaultApiUrl, query);
      item.error = "";
      item.updatedAt = Date.now();
      saveHistory();
      renderHistory();
      PhoneApp.render.products(elements, item.products);
      PhoneApp.render.hint(elements, "Đã nhận danh sách sản phẩm từ backend.");
      PhoneApp.render.status(elements, "Backend: kết nối thành công");
    } catch (error) {
      item.products = [];
      item.error = error.message;
      item.updatedAt = Date.now();
      saveHistory();
      renderHistory();
      PhoneApp.render.error(elements, error.message);
      PhoneApp.render.hint(elements, `Lỗi gửi request: ${error.message}`, true);
      PhoneApp.render.status(elements, "Backend: lỗi kết nối", true);
    } finally {
      setLoading(false);
    }
  }

  function renderActive() {
    const item = history.find((entry) => entry.id === activeId);
    if (!item) {
      PhoneApp.render.empty(elements);
      return;
    }

    elements.query.value = item.query;
    item.error
      ? PhoneApp.render.error(elements, item.error)
      : PhoneApp.render.products(elements, item.products || []);
  }

  function renderHistory() {
    PhoneApp.render.history(elements, history, activeId, selectItem, deleteItem);
  }

  function selectItem(id) {
    activeId = id;
    renderHistory();
    renderActive();
  }

  function deleteItem(id) {
    history = history.filter((item) => item.id !== id);
    if (activeId === id) activeId = history[0]?.id || null;
    saveHistory();
    renderHistory();
    renderActive();
  }

  function upsert(item) {
    const existing = history.find((entry) => entry.id === item.id);
    if (existing) {
      Object.assign(existing, item, { createdAt: existing.createdAt || item.createdAt });
      return existing;
    }

    history.unshift(item);
    saveHistory();
    return item;
  }

  function saveHistory() {
    PhoneApp.storage.saveHistory(history);
  }

  function setLoading(value) {
    isLoading = value;
    elements.submit.disabled = value;
    elements.query.disabled = value;
  }

  function makeId() {
    return window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  }
})();
