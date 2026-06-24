window.PhoneApp = window.PhoneApp || {};

PhoneApp.render = {
  products(elements, products) {
    elements.count.textContent = products.length ? `${products.length} sản phẩm` : "Không có kết quả";

    if (!products.length) {
      elements.results.innerHTML = '<div class="state warning">Backend không trả về sản phẩm phù hợp.</div>';
      return;
    }

    elements.results.innerHTML = '<div class="product-list"></div>';
    const list = elements.results.querySelector(".product-list");

    products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "product";
      card.innerHTML = `
        <div>
          <h4>${escapeHtml(product.name)}</h4>
          ${product.url && product.url !== "#" ? `<a href="${escapeAttr(product.url)}" target="_blank" rel="noopener noreferrer">Xem sản phẩm</a>` : ""}
        </div>
        <div class="price">${escapeHtml(formatPrice(product.current_price))}</div>
      `;
      list.append(card);
    });
  },

  history(elements, history, activeId, onSelect, onDelete) {
    if (!history.length) {
      elements.history.innerHTML = '<div class="history-empty">Chưa có tìm kiếm.</div>';
      return;
    }

    elements.history.innerHTML = "";
    history.forEach((item) => {
      const row = document.createElement("div");
      row.className = `history-item${item.id === activeId ? " active" : ""}`;
      row.role = "button";
      row.tabIndex = 0;
      row.innerHTML = `
        <div>
          <div class="history-title">${escapeHtml(shortTitle(item.query))}</div>
          <div class="history-meta">${formatTime(item.updatedAt)}</div>
        </div>
        <button class="delete-btn" type="button" title="Xóa tìm kiếm">×</button>
      `;

      row.addEventListener("click", () => onSelect(item.id));
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(item.id);
        }
      });
      row.querySelector(".delete-btn").addEventListener("click", (event) => {
        event.stopPropagation();
        onDelete(item.id);
      });

      elements.history.append(row);
    });
  },

  empty(elements) {
    elements.count.textContent = "Chưa có kết quả";
    elements.results.innerHTML = '<div class="state">Nhập mô tả để xem danh sách điện thoại phù hợp.</div>';
  },

  loading(elements) {
    elements.count.textContent = "Đang xử lý";
    elements.results.innerHTML = '<div class="state">Đang tìm sản phẩm phù hợp...</div>';
  },

  error(elements, message) {
    elements.count.textContent = "Lỗi";
    elements.results.innerHTML = `<div class="state error">Không lấy được danh sách sản phẩm. ${escapeHtml(message || "")}</div>`;
  },

  hint(elements, message, isError = false) {
    elements.hint.textContent = message;
    elements.hint.classList.toggle("error", isError);
  },

  status(elements, message, isError = false) {
    elements.status.textContent = message;
    elements.status.style.color = isError ? "var(--danger)" : "var(--muted)";
  }
};

function formatPrice(value) {
  if (!Number.isFinite(value) || value < 0) return "Chưa có giá";
  return `${new Intl.NumberFormat("vi-VN").format(value)} VND`;
}

function shortTitle(value) {
  const title = String(value || "").replace(/\s+/g, " ").trim();
  return title.length > 54 ? `${title.slice(0, 51)}...` : title || "Tìm kiếm mới";
}

function formatTime(value) {
  return value
    ? new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(value))
    : "vừa xong";
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}
