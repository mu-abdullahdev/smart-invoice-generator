// Smart Invoice Generator — Day 1
// Business + client details, items, live totals, invoice preview.

let items = [
  { desc: "Website design", qty: 1, price: 250 },
  { desc: "Monthly maintenance", qty: 1, price: 50 },
];

const $ = (id) => document.getElementById(id);
const money = (n) => "$" + (Number(n) || 0).toFixed(2);

function renderItems() {
  const body = $("itemsBody");
  body.innerHTML = "";
  items.forEach((it, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input value="${it.desc}" data-i="${i}" data-f="desc" placeholder="Service / product"></td>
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
  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const tax = subtotal * ((Number($("taxRate").value) || 0) / 100);
  const discount = Number($("discount").value) || 0;
  const total = Math.max(0, subtotal + tax - discount);

  $("subtotal").textContent = money(subtotal);
  $("taxAmount").textContent = money(tax);
  $("discountAmount").textContent = money(discount);
  $("grandTotal").textContent = money(total);

  $("pvBiz").textContent = $("bizName").value || "Your Business";
  $("pvBizMeta").textContent = [$("bizEmail").value, $("bizAddress").value].filter(Boolean).join(" · ");
  $("pvNo").textContent = $("invNo").value || "";
  $("pvDate").textContent = $("invDate").value || "";
  $("pvClient").textContent = [$("clientName").value, $("clientEmail").value].filter(Boolean).join(" · ") || "—";
  $("pvTotal").textContent = money(total);
  $("pvItems").innerHTML = items
    .map((it) => `<tr><td>${it.desc || "—"}</td><td>${it.qty}</td><td>${money(it.price)}</td><td>${money(it.qty * it.price)}</td></tr>`)
    .join("");

  // Keep the amounts column in the editor in sync without rebuilding inputs.
  document.querySelectorAll("#itemsBody tr").forEach((tr, i) => {
    if (items[i]) tr.children[3].textContent = money(items[i].qty * items[i].price);
  });
}

document.getElementById("addItemBtn").addEventListener("click", () => {
  items.push({ desc: "", qty: 1, price: 0 });
  renderItems();
  renderPreview();
});

$("invDate").valueAsDate = new Date();
renderItems();
renderPreview();
