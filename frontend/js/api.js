window.PhoneApp = window.PhoneApp || {};

PhoneApp.api = {
  async search(apiUrl, query) {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Response không phải là mảng sản phẩm");
    }

    return data.map((item) => ({
      name: String(item?.name || "Sản phẩm không có tên"),
      url: String(item?.url || "#"),
      current_price: Number(item?.current_price)
    }));
  }
};
