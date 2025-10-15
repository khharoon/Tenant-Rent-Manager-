// Storage keys
const TENANTS_KEY = "tenants";
const RENTS_KEY = "rents";

// Helpers
const getTenants = () => JSON.parse(localStorage.getItem(TENANTS_KEY) || "[]");
const saveTenants = (t) => localStorage.setItem(TENANTS_KEY, JSON.stringify(t));
const getRents = () => JSON.parse(localStorage.getItem(RENTS_KEY) || "[]");
const saveRents = (r) => localStorage.setItem(RENTS_KEY, JSON.stringify(r));

const tenantSection = document.getElementById("tenantSection");
const rentSection = document.getElementById("rentSection");
const viewSection = document.getElementById("viewSection");

const tenantTab = document.getElementById("tenantTab");
const rentTab = document.getElementById("rentTab");
const viewTab = document.getElementById("viewTab");

const tenantForm = document.getElementById("tenantForm");
const tenantTableBody = document.querySelector("#tenantTable tbody");

const rentForm = document.getElementById("rentForm");
const tenantSelect = document.getElementById("tenantSelect");

const tenantViewSelect = document.getElementById("tenantViewSelect");
const rentTableBody = document.querySelector("#rentTable tbody");

const totalsWrap = document.getElementById("totalsWrap");
const prevTotalPaidEl = document.getElementById("prevTotalPaid");
const prevTotalUnpaidEl = document.getElementById("prevTotalUnpaid");
const overallTotalEl = document.getElementById("overallTotal");
const refreshViewBtn = document.getElementById("refreshView");

// ---- Tabs ----
function showSection(sec) {
  [tenantSection, rentSection, viewSection].forEach(s => s.classList.remove("active"));
  sec.classList.add("active");

  [tenantTab, rentTab, viewTab].forEach(b => b.classList.remove("active"));
  if (sec === tenantSection) tenantTab.classList.add("active");
  if (sec === rentSection) rentTab.classList.add("active");
  if (sec === viewSection) viewTab.classList.add("active");

  updateTenantDropdowns();
}

tenantTab.onclick = () => showSection(tenantSection);
rentTab.onclick = () => showSection(rentSection);
viewTab.onclick = () => showSection(viewSection);

// ---- Add Tenant ----
tenantForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("tenantName").value.trim();
  const room = document.getElementById("roomNo").value.trim();
  const meter = document.getElementById("meterNo").value.trim();

  if (!name || !room) return alert("Please fill tenant name and room!");

  const tenants = getTenants();
  tenants.push({ id: Date.now(), name, room, meter });
  saveTenants(tenants);
  tenantForm.reset();
  renderTenants();
  updateTenantDropdowns();
  alert("Tenant added successfully!");
});

function renderTenants() {
  const tenants = getTenants();
  tenantTableBody.innerHTML = tenants.map(t => `
    <tr>
      <td>${escapeHtml(t.name)}</td>
      <td>${escapeHtml(t.room)}</td>
      <td>${escapeHtml(t.meter || "")}</td>
      <td><button class="delete-btn" onclick="deleteTenant(${t.id})">Delete</button></td>
    </tr>
  `).join("");
}

function deleteTenant(id) {
  if (!confirm("Delete this tenant?")) return;
  saveTenants(getTenants().filter(t => t.id !== id));
  renderTenants();
  updateTenantDropdowns();
}

// ---- Add Rent ----
rentForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const tenantId = parseInt(tenantSelect.value);
  const month = document.getElementById("rentMonth").value;
  const amount = Number(document.getElementById("rentAmount").value);
  const status = document.getElementById("rentStatus").value;

  if (!tenantId || !month || !amount) return alert("Please fill all rent fields!");

  const rents = getRents();
  const exists = rents.some(r => r.tenantId === tenantId && r.month === month);
  if (exists) return alert("This month's rent already exists!");

  rents.push({ id: Date.now(), tenantId, month, amount, status });
  saveRents(rents);
  rentForm.reset();
  alert("Rent record added successfully!");
});

// ---- View Rents ----
tenantViewSelect.addEventListener("change", renderTenantRents);
refreshViewBtn.addEventListener("click", renderTenantRents);

function renderTenantRents() {
  const tenantId = parseInt(tenantViewSelect.value);
  if (!tenantId) {
    rentTableBody.innerHTML = "";
    totalsWrap.style.display = "none";
    return;
  }

  const rents = getRents().filter(r => r.tenantId === tenantId).sort((a, b) => b.month.localeCompare(a.month));
  if (!rents.length) {
    rentTableBody.innerHTML = "<tr><td colspan='4'>No rent records</td></tr>";
    totalsWrap.style.display = "none";
    return;
  }

  rentTableBody.innerHTML = rents.map(r => `
    <tr>
      <td>${r.month}</td>
      <td>₨ ${r.amount.toLocaleString()}</td>
      <td>${r.status}</td>
      <td><button class="delete-btn" onclick="deleteRent(${r.id})">Delete</button></td>
    </tr>
  `).join("");

  const paid = rents.filter(r => r.status === "Paid").reduce((s, r) => s + r.amount, 0);
  const unpaid = rents.filter(r => r.status !== "Paid").reduce((s, r) => s + r.amount, 0);

  prevTotalPaidEl.textContent = "₨ " + paid.toLocaleString();
  prevTotalUnpaidEl.textContent = "₨ " + unpaid.toLocaleString();
  overallTotalEl.textContent = "₨ " + (paid + unpaid).toLocaleString();
  totalsWrap.style.display = "flex";
}

function deleteRent(id) {
  if (!confirm("Delete this rent record?")) return;
  saveRents(getRents().filter(r => r.id !== id));
  renderTenantRents();
}

// ---- Helpers ----
function escapeHtml(s) {
  if (!s) return "";
  return s.replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function updateTenantDropdowns() {
  const tenants = getTenants();
  const options = tenants.map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join("");
  tenantSelect.innerHTML = options || `<option value="">No tenants</option>`;
  tenantViewSelect.innerHTML = `<option value="">Select Tenant</option>${options}`;
}

// ---- Init ----
renderTenants();
updateTenantDropdowns();
