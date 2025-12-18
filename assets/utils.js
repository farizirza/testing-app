/**
 * YUBA Warehouse Testing Utils
 * Testing purposes only - DO NOT deploy
 */

// ============================================
// UI HELPERS
// ============================================

function showLoading(containerId) {
  const el = document.getElementById(containerId);
  if (el) {
    el.innerHTML = '<div class="loading">Loading...</div>';
  }
}

function displayResponse(containerId, response) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const statusClass = response.ok ? "success" : "error";
  el.innerHTML = `
    <div class="response-box ${statusClass}">
      <div class="response-status">Status: ${response.status} ${
    response.ok ? "✓" : "✗"
  }</div>
      <pre class="response-json">${JSON.stringify(response.data, null, 2)}</pre>
    </div>
  `;
}

function showToast(message, type = "info") {
  // Remove existing toast
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function requireAuth() {
  if (!isAuthenticated()) {
    showToast("Please login first", "error");
    setTimeout(() => {
      window.location.href = window.location.pathname.includes("/admin/")
        ? "login.html"
        : "../admin/login.html";
    }, 1000);
    return false;
  }
  return true;
}

// ============================================
// FORMATTERS
// ============================================

function formatDate(dateStr) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleString("id-ID", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCurrency(amount) {
  if (amount === null || amount === undefined) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function createStatusBadge(status) {
  const statusColors = {
    // New request statuses
    NEW: "badge-new",
    WAREHOUSE_KOREA: "badge-reviewing",
    WAREHOUSE_INDONESIA: "badge-waiting",
    SEDANG_DIPROSES: "badge-processing",
    TERKIRIM: "badge-completed",
    // Legacy statuses (for backward compatibility)
    REVIEWING: "badge-reviewing",
    WAITING_PAYMENT: "badge-waiting",
    APPROVED: "badge-approved",
    PROCESSING: "badge-processing",
    COMPLETED: "badge-completed",
    DECLINED: "badge-declined",
    // Product statuses
    available: "badge-available",
    preorder: "badge-preorder",
    unavailable: "badge-declined",
  };
  const colorClass = statusColors[status] || "badge-default";
  return '<span class="badge ' + colorClass + '">' + status + "</span>";
}

// ============================================
// TABLE BUILDER
// ============================================

function createTable(headers, rows) {
  if (!rows || rows.length === 0) {
    return '<p class="text-muted">No data found</p>';
  }

  let html = '<table class="data-table"><thead><tr>';
  headers.forEach((h) => (html += "<th>" + h + "</th>"));
  html += "</tr></thead><tbody>";

  rows.forEach((row) => {
    html += "<tr>";
    row.forEach(
      (cell) =>
        (html +=
          "<td>" + (cell !== null && cell !== undefined ? cell : "-") + "</td>")
    );
    html += "</tr>";
  });

  html += "</tbody></table>";
  return html;
}

// ============================================
// FORM HELPERS
// ============================================

function getFormData(formId) {
  const form = document.getElementById(formId);
  if (!form) return null;

  const formData = new FormData(form);
  const data = {};

  for (const [key, value] of formData.entries()) {
    // Handle number fields
    const input = form.querySelector('[name="' + key + '"]');
    if (input && input.type === "number") {
      data[key] = value ? parseFloat(value) : undefined;
    } else {
      data[key] = value || undefined;
    }
  }

  // Remove undefined values
  Object.keys(data).forEach((key) => {
    if (data[key] === undefined || data[key] === "") {
      delete data[key];
    }
  });

  return data;
}

function clearForm(formId) {
  const form = document.getElementById(formId);
  if (form) form.reset();
}

// Export to window
window.showLoading = showLoading;
window.displayResponse = displayResponse;
window.showToast = showToast;
window.requireAuth = requireAuth;
window.formatDate = formatDate;
window.formatCurrency = formatCurrency;
window.createStatusBadge = createStatusBadge;
window.createTable = createTable;
window.getFormData = getFormData;
window.clearForm = clearForm;
