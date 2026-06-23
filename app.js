const STORAGE_KEY = "inventory-manager-v2";

const seedItems = [];

const els = {
  form: document.getElementById("itemForm"),
  saleForm: document.getElementById("saleForm"),
  nameInput: document.getElementById("nameInput"),
  priceInput: document.getElementById("priceInput"),
  stockInput: document.getElementById("stockInput"),
  saleNameInput: document.getElementById("saleNameInput"),
  saleQtyInput: document.getElementById("saleQtyInput"),
  searchInput: document.getElementById("searchInput"),
  searchResults: document.getElementById("searchResults"),
  inventoryList: document.getElementById("inventoryList"),
  itemCount: document.getElementById("itemCount"),
  lowStockCount: document.getElementById("lowStockCount"),
  soldCount: document.getElementById("soldCount")
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return { items: seedItems, salesTotal: 0 };
  }

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return { items: parsed, salesTotal: 0 };
    }
    if (parsed && Array.isArray(parsed.items)) {
      return {
        items: parsed.items.length ? parsed.items : seedItems,
        salesTotal: Number(parsed.salesTotal) || 0
      };
    }
  } catch {
    // If saved data is broken, fall back to default items.
  }

  return { items: seedItems, salesTotal: 0 };
}

let state = loadState();
let inventory = state.items;
let salesTotal = state.salesTotal;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: inventory, salesTotal }));
}

function normalize(text) {
  return String(text).trim().toLowerCase();
}

function stockStatus(stock) {
  if (stock <= 0) return { label: "Out of stock", className: "empty" };
  if (stock <= 10) return { label: "Low stock", className: "low" };
  return { label: "In stock", className: "ok" };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderItemCard(item) {
  const status = stockStatus(item.stock);
  return `
    <article class="item-card">
      <div class="item-top">
        <div>
          <h3 class="item-name">${escapeHtml(item.name)}</h3>
          <div class="item-meta">
            <span>Price: Rs. ${Number(item.price).toFixed(2)}</span>
            <span>Stock: ${item.stock}</span>
          </div>
        </div>
        <span class="badge ${status.className}">${status.label}</span>
      </div>
    </article>
  `;
}

function renderItemCardWithActions(item) {
  const status = stockStatus(item.stock);
  return `
    <article class="item-card">
      <div class="item-top">
        <div>
          <h3 class="item-name">${escapeHtml(item.name)}</h3>
          <div class="item-meta">
            <span>Price: Rs. ${Number(item.price).toFixed(2)}</span>
            <span>Stock: ${item.stock}</span>
          </div>
        </div>
        <span class="badge ${status.className}">${status.label}</span>
      </div>
      <div class="actions">
        <button class="ghost-btn" data-action="stock-down" data-name="${escapeHtml(item.name)}">-1 Stock</button>
        <button class="ghost-btn" data-action="stock-up" data-name="${escapeHtml(item.name)}">+1 Stock</button>
        <button class="ghost-btn" data-action="remove" data-name="${escapeHtml(item.name)}">Remove</button>
      </div>
    </article>
  `;
}

function render() {
  saveState();

  const searchTerm = normalize(els.searchInput.value);
  const filtered = searchTerm
    ? inventory.filter((item) => normalize(item.name).includes(searchTerm))
    : inventory;

  els.itemCount.textContent = inventory.length;
  els.lowStockCount.textContent = inventory.filter((item) => item.stock <= 10).length;
  els.soldCount.textContent = salesTotal;

  els.searchResults.innerHTML = filtered.length
    ? filtered.map(renderItemCard).join("")
    : `<div class="item-card">No items match your search.</div>`;

  els.inventoryList.innerHTML = inventory
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(renderItemCardWithActions)
    .join("");
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = els.nameInput.value.trim();
  const price = Number(els.priceInput.value);
  const stock = Number(els.stockInput.value);

  const existing = inventory.find((item) => normalize(item.name) === normalize(name));
  if (existing) {
    existing.price = price;
    existing.stock = stock;
  } else {
    inventory.push({ name, price, stock });
  }

  els.form.reset();
  els.nameInput.focus();
  render();
});

els.saleForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = els.saleNameInput.value.trim();
  const quantity = Number(els.saleQtyInput.value);

  if (!name || quantity <= 0) {
    return;
  }

  const item = inventory.find((entry) => normalize(entry.name) === normalize(name));
  if (!item) {
    alert("Item not found. Please check the name and try again.");
    return;
  }

  if (item.stock < quantity) {
    alert(`Only ${item.stock} item(s) left in stock.`);
    return;
  }

  item.stock -= quantity;
  salesTotal += quantity;
  els.saleForm.reset();
  els.saleNameInput.focus();
  render();
});

els.searchInput.addEventListener("input", render);

els.inventoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const name = button.dataset.name;
  const item = inventory.find((entry) => entry.name === name);
  if (!item) return;

  if (button.dataset.action === "stock-up") {
    item.stock += 1;
  } else if (button.dataset.action === "stock-down") {
    item.stock = Math.max(0, item.stock - 1);
  } else if (button.dataset.action === "remove") {
    inventory = inventory.filter((entry) => entry.name !== name);
  }

  render();
});

render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {
      // If the browser blocks it, the app still works normally.
    });
  });
}
