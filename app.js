// Smart Invoice Generator — Day 4
// Client list: save repeat clients once, pick one to fill the
// "Bill to" fields (name, email, address). Saved invoices can be
// loaded back from the list below (added Day 2).

const DRAFT_KEY = "sig-draft-v1";
const SAVED_KEY = "sig-invoices-v1";
const COUNTER_KEY = "sig-invoice-counter-v1";
const CLIENTS_KEY = "sig-clients-v1";

let items = [
  { desc: "Website design", qty: 1, price: 250 },
  { desc: "Monthly maintenance", qty: 1, price: 50 },
];

const $ = (id) => document.getElementById(id);
const money = (n) => "$" + (Number(n) || 0).toFixed(2);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toISODate = (d) => d.toISOString().slice(0, 10);
const prettyDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

// --- Invoice numbers: INV-2026-001, auto-increments on every save ---
function nextInvoiceNumber() {
  const year = new Date().getFullYear();
  const last = Number(localStorage.getItem(COUNTER_KEY) || 0);
  return `INV-${year}-${String(last + 1).padStart(3, "0")}`;
}
function bumpInvoiceCounter() {
  localStorage.setItem(COUNTER_KEY, String(Number(localStorage.getItem(COUNTER_KEY) || 0) + 1));
}

// --- Totals: tax % on subtotal, discount either % or fixed amount ---
function calcTotals() {
  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const tax = subtotal * ((Number($("taxRate").value) || 0) / 100);
  const dVal = Number($("discount").value) || 0;
  const discount = $("discountType").value === "percent" ? (subtotal * dVal) / 100 : dVal;
  const total = Math.max(0, subtotal + tax - discount);
  return { subtotal, tax, discount, total };
}

function renderItems() {
  const body = $("itemsBody");
  body.innerHTML = "";
  items.forEach((it, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input value="${esc(it.desc)}" data-i="${i}" data-f="desc" placeholder="Service / product"></td>
      <td><input type="number" min="0" value="${it.qty}" data-i="${i}" data-f="qty"></td>
      <td><input type="number" min="0" step="0.01" value="${it.price}" data-i="${i}" data-f="price"></td>
      <td>${money(it.qty * it.price)}</td>
      <td><button data-del="${i}" aria-label="Remove item">✕</button></td>`;
    body.appendChild(tr);
  });
  body.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", () => {
      const i = Number(inp.dataset.i);
      items[i][inp.dataset.f] = inp.dataset.f === "desc" ? inp.value : Number(inp.value) || 0;
      renderPreview();
    });
  });
  body.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      items.splice(Number(btn.dataset.del), 1);
      renderItems();
      renderPreview();
    });
  });
}

function renderPreview() {
  const { subtotal, tax, discount, total } = calcTotals();

  $("subtotal").textContent = money(subtotal);
  $("taxAmount").textContent = money(tax);
  $("discountAmount").textContent = money(discount);
  $("grandTotal").textContent = money(total);

  $("pvBiz").textContent = $("bizName").value || "Your Business";
  $("pvBizMeta").textContent = [$("bizEmail").value, $("bizAddress").value].filter(Boolean).join(" · ");
  $("pvNo").textContent = $("invNo").value || "";
  $("pvDate").textContent = $("invDate").value ? "Date: " + prettyDate($("invDate").value) : "";
  $("pvDue").textContent = $("dueDate").value ? "Due: " + prettyDate($("dueDate").value) : "";
  // Bill-to block: client name on its own line, email + address below it.
  // (Guarded so a half-updated page still renders.)
  const pvName = $("pvClientName"), pvMeta = $("pvClientMeta");
  if (pvName) pvName.textContent = $("clientName").value || "—";
  if (pvMeta) pvMeta.textContent = [$("clientEmail").value, $("clientAddress").value].filter(Boolean).join(" · ");
  $("pvSubtotal").textContent = money(subtotal);
  $("pvTax").textContent = money(tax);
  $("pvDiscount").textContent = money(discount);
  $("pvTotal").textContent = money(total);
  $("pvItems").innerHTML = items
    .map((it) => `<tr><td>${esc(it.desc) || "—"}</td><td>${it.qty}</td><td>${money(it.price)}</td><td>${money(it.qty * it.price)}</td></tr>`)
    .join("");

  // Keep the amounts column in the editor in sync without rebuilding inputs.
  document.querySelectorAll("#itemsBody tr").forEach((tr, i) => {
    if (items[i]) tr.children[3].textContent = money(items[i].qty * items[i].price);
  });

  saveDraft();
}

// --- Draft: whatever is typed is restored when the page is reopened ---
function collectForm() {
  return {
    bizName: $("bizName").value,
    bizEmail: $("bizEmail").value,
    bizAddress: $("bizAddress").value,
    clientName: $("clientName").value,
    clientEmail: $("clientEmail").value,
    clientAddress: $("clientAddress").value,
    invNo: $("invNo").value,
    invDate: $("invDate").value,
    dueDate: $("dueDate").value,
    taxRate: $("taxRate").value,
    discountType: $("discountType").value,
    discount: $("discount").value,
    items,
  };
}
function applyForm(data) {
  $("bizName").value = data.bizName || "";
  $("bizEmail").value = data.bizEmail || "";
  $("bizAddress").value = data.bizAddress || "";
  $("clientName").value = data.clientName || "";
  $("clientEmail").value = data.clientEmail || "";
  $("clientAddress").value = data.clientAddress || "";
  $("invNo").value = data.invNo || nextInvoiceNumber();
  $("invDate").value = data.invDate || toISODate(new Date());
  $("dueDate").value = data.dueDate || "";
  $("taxRate").value = data.taxRate ?? 0;
  $("discountType").value = data.discountType || "fixed";
  $("discount").value = data.discount ?? 0;
  items = Array.isArray(data.items) && data.items.length ? data.items : items;
}
function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(collectForm()));
  } catch (_) { /* storage full or blocked — app still works */ }
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

// --- Clients: saved once, picked to fill the "Bill to" fields ---
function getClients() {
  try {
    return JSON.parse(localStorage.getItem(CLIENTS_KEY) || "[]");
  } catch (_) {
    return [];
  }
}
function fillClient(c) {
  if (!c) return;
  $("clientName").value = c.name || "";
  $("clientEmail").value = c.email || "";
  $("clientAddress").value = c.address || "";
  renderPreview();
}
function renderClients() {
  const clients = getClients();
  $("clientsEmpty").style.display = clients.length ? "none" : "";
  $("clientsList").innerHTML = clients
    .map(
      (c, i) => `<li>
        <span><strong>${esc(c.name)}</strong>${c.email ? " · " + esc(c.email) : ""}${c.address ? " · " + esc(c.address) : ""}</span>
        <span class="saved-actions">
          <button data-use="${i}">Use</button>
          <button data-del-client="${i}">Delete</button>
        </span>
      </li>`
    )
    .join("");
  $("clientsList").querySelectorAll("[data-use]").forEach((btn) => {
    btn.addEventListener("click", () => fillClient(clients[Number(btn.dataset.use)]));
  });
  $("clientsList").querySelectorAll("[data-del-client]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const list = getClients();
      list.splice(Number(btn.dataset.delClient), 1);
      localStorage.setItem(CLIENTS_KEY, JSON.stringify(list));
      renderClients();
    });
  });

  // Keep the "Saved client" dropdown in the Bill to card in sync.
  const sel = $("clientSelect");
  const current = sel.value;
  sel.innerHTML =
    `<option value="">Choose a saved client…</option>` +
    clients.map((c, i) => `<option value="${i}">${esc(c.name)}</option>`).join("");
  sel.value = clients[current] ? current : "";
}
$("addClientBtn").addEventListener("click", () => {
  const name = $("newClientName").value.trim();
  if (!name) {
    $("newClientName").focus();
    return;
  }
  const record = {
    name,
    email: $("newClientEmail").value.trim(),
    address: $("newClientAddress").value.trim(),
  };
  const clients = getClients();
  const existing = clients.findIndex((c) => c.name.toLowerCase() === name.toLowerCase());
  if (existing >= 0) clients[existing] = record; // same name: update instead of duplicating
  else clients.push(record);
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  $("newClientName").value = "";
  $("newClientEmail").value = "";
  $("newClientAddress").value = "";
  renderClients();
});
$("clientSelect").addEventListener("change", () => {
  const i = $("clientSelect").value;
  if (i !== "") fillClient(getClients()[Number(i)]);
});

// --- Saved invoices: list, load back, delete ---
function getSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
  } catch (_) {
    return [];
  }
}
function renderSaved() {
  const saved = getSaved();
  $("savedEmpty").style.display = saved.length ? "none" : "";
  $("savedList").innerHTML = saved
    .map(
      (inv, i) => `<li>
        <span><strong>${esc(inv.invNo)}</strong> · ${esc(inv.clientName || "No client")} · ${money(inv.total)} · ${prettyDate(inv.invDate)}</span>
        <span class="saved-actions">
          <button data-load="${i}">Load</button>
          <button data-delete="${i}">Delete</button>
        </span>
      </li>`
    )
    .join("");
  $("savedList").querySelectorAll("[data-load]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyForm(saved[Number(btn.dataset.load)]);
      renderItems();
      renderPreview();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  $("savedList").querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const list = getSaved();
      list.splice(Number(btn.dataset.delete), 1);
      localStorage.setItem(SAVED_KEY, JSON.stringify(list));
      renderSaved();
    });
  });
}

$("addItemBtn").addEventListener("click", () => {
  items.push({ desc: "", qty: 1, price: 0 });
  renderItems();
  renderPreview();
});

$("saveBtn").addEventListener("click", () => {
  const { total } = calcTotals();
  const saved = getSaved();
  saved.unshift({ ...collectForm(), total, savedAt: new Date().toISOString() });
  localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  bumpInvoiceCounter();
  $("invNo").value = nextInvoiceNumber(); // next invoice starts with a fresh number
  renderSaved();
  renderPreview();
  const note = $("saveNote");
  note.textContent = "Saved ✓";
  setTimeout(() => (note.textContent = ""), 2500);
});

// --- Start: restore the draft, or fresh defaults (today, due in 14 days) ---
const draft = loadDraft();
if (draft) {
  applyForm(draft);
} else {
  const due = new Date();
  due.setDate(due.getDate() + 14);
  $("invNo").value = nextInvoiceNumber();
  $("invDate").valueAsDate = new Date();
  $("dueDate").value = toISODate(due);
}
renderItems();
renderPreview();
renderSaved();
renderClients();
