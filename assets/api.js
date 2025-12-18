/**
 * YUBA Warehouse API Client
 * Testing purposes only - DO NOT deploy
 *
 * This file matches the actual backend routes in src/routes/
 */

const CONFIG = {
  BASE_URL: "https://yubawh-api.vercel.app",
  TOKEN_KEY: "yuba_admin_token",
};

// ============================================
// TOKEN MANAGEMENT
// ============================================

function getToken() {
  return localStorage.getItem(CONFIG.TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(CONFIG.TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(CONFIG.TOKEN_KEY);
}

function isAuthenticated() {
  return !!getToken();
}

// ============================================
// FETCH WRAPPER
// ============================================

async function apiRequest(endpoint, options = {}) {
  const url = CONFIG.BASE_URL + endpoint;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Add auth token if needed
  if (options.auth !== false && getToken()) {
    headers["Authorization"] = "Bearer " + getToken();
  }

  const config = {
    method: options.method || "GET",
    headers,
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
    console.log("[API Request]", options.method || "GET", endpoint);
    console.log("[Request Body]", options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    console.log("[API Response]", response.status, data);

    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch (error) {
    console.error("[API Error]", error);
    return {
      ok: false,
      status: 0,
      data: { success: false, message: error.message },
    };
  }
}

// ============================================
// CLIENT API (PUBLIC ENDPOINTS)
// Routes: /products, /product-types, /categories, /requests, /preorders, /tracking, /chat, /kurs
// ============================================

const ClientAPI = {
  // ----------------------------------------
  // Products - GET /products/*
  // ----------------------------------------
  getProducts: () => apiRequest("/products", { auth: false }),
  getProduct: (id) => apiRequest("/products/" + id, { auth: false }),
  getProductsByCategory: (categoryId) =>
    apiRequest("/products/category/" + categoryId, { auth: false }),
  getProductsByType: (productTypeId) =>
    apiRequest("/products/type/" + productTypeId, { auth: false }),
  getProductsByStatus: (status) =>
    apiRequest("/products/status/" + status, { auth: false }),

  // ----------------------------------------
  // Product Types - GET /product-types/*
  // ----------------------------------------
  getProductTypes: () => apiRequest("/product-types", { auth: false }),
  getProductType: (id) => apiRequest("/product-types/" + id, { auth: false }),

  // ----------------------------------------
  // Categories - GET /categories
  // ----------------------------------------
  getCategories: () => apiRequest("/categories", { auth: false }),

  // ----------------------------------------
  // Jastip Request - POST /requests
  // Schema: createJastipRequestSchema
  // Required: customer_name, customer_phone, item_name, item_description, item_image
  // Optional: customer_email, id_line, quantity (default 1), budget_maksimal, notes
  // ----------------------------------------
  submitRequest: (data) =>
    apiRequest("/requests", {
      method: "POST",
      body: data,
      auth: false,
    }),

  // ----------------------------------------
  // Preorder - POST /preorders
  // Schema: createPreorderSchema
  // Required: customer_name, customer_phone, product_id
  // Optional: customer_email, id_line, quantity (default 1), notes
  // ----------------------------------------
  submitPreorder: (data) =>
    apiRequest("/preorders", {
      method: "POST",
      body: data,
      auth: false,
    }),

  // ----------------------------------------
  // Tracking - GET /tracking/*
  // ----------------------------------------
  trackOrder: (trackingCode) =>
    apiRequest("/tracking/" + trackingCode, { auth: false }),
  trackJastip: (trackingCode) =>
    apiRequest("/tracking/jastip/" + trackingCode, { auth: false }),
  trackPreorder: (trackingCode) =>
    apiRequest("/tracking/preorder/" + trackingCode, { auth: false }),

  // ----------------------------------------
  // Chat - POST /chat/ask
  // Schema: chatMessageSchema
  // Required: message (max 1000 chars)
  // ----------------------------------------
  askChatbot: (message) =>
    apiRequest("/chat/ask", {
      method: "POST",
      body: { message },
      auth: false,
    }),

  // ----------------------------------------
  // Upload item image - POST /upload/item-image
  // Public endpoint for customer uploads (no auth required)
  // ----------------------------------------
  uploadItemImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const url = CONFIG.BASE_URL + "/upload/item-image";

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      return { ok: response.ok, status: response.status, data };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        data: { success: false, message: error.message },
      };
    }
  },

  // ----------------------------------------
  // Kurs - GET /kurs/*
  // ----------------------------------------
  getKurs: () => apiRequest("/kurs", { auth: false }),
  getCurrentKurs: () => apiRequest("/kurs/current", { auth: false }),
  getKursByType: (type) => apiRequest("/kurs/" + type, { auth: false }),

  // ----------------------------------------
  // Calculator 1: Jastip Item Price Estimator
  // POST /kurs/calculate/jastip
  // Required: harga_won (price in won), berat_gram (weight in grams)
  // Converts won to IDR using kurs yuba + adds weight fee (170 IDR per gram)
  // ----------------------------------------
  calculateJastip: (data) =>
    apiRequest("/kurs/calculate/jastip", {
      method: "POST",
      body: data,
      auth: false,
    }),

  // ----------------------------------------
  // Calculator 2: Won Converter (IDR to Won)
  // POST /kurs/convert/won
  // Required: amount_idr (amount in IDR)
  // Returns how much won user receives for their IDR
  // ----------------------------------------
  convertToWon: (data) =>
    apiRequest("/kurs/convert/won", {
      method: "POST",
      body: data,
      auth: false,
    }),

  // ----------------------------------------
  // Legacy Calculator - POST /kurs/calculate
  // Schema: calculatorInputSchema
  // Required: harga_won (number, positive)
  // Optional: kurs_type ("yuba" or "barang", default "yuba")
  // ----------------------------------------
  calculate: (data) =>
    apiRequest("/kurs/calculate", {
      method: "POST",
      body: data,
      auth: false,
    }),
};

// ============================================
// ADMIN API (PROTECTED ENDPOINTS)
// All routes under /admin/*
// ============================================

const AdminAPI = {
  // ----------------------------------------
  // Auth - /admin/login, /admin/setup, /admin/me
  // ----------------------------------------
  login: (username, password) =>
    apiRequest("/admin/login", {
      method: "POST",
      body: { username, password },
      auth: false,
    }),

  setup: (username, password) =>
    apiRequest("/admin/setup", {
      method: "POST",
      body: { username, password },
      auth: false,
    }),

  getMe: () => apiRequest("/admin/me"),

  // ----------------------------------------
  // Categories - /admin/categories
  // Schema: createCategorySchema
  // Required: name
  // Optional: description
  // ----------------------------------------
  getCategories: () => apiRequest("/categories", { auth: false }), // Uses public route

  createCategory: (data) =>
    apiRequest("/admin/categories", {
      method: "POST",
      body: data,
    }),

  updateCategory: (id, data) =>
    apiRequest("/admin/categories/" + id, {
      method: "PUT",
      body: data,
    }),

  deleteCategory: (id) =>
    apiRequest("/admin/categories/" + id, {
      method: "DELETE",
    }),

  // ----------------------------------------
  // Product Types - /admin/product-types
  // Schema: createProductTypeSchema
  // Required: name
  // ----------------------------------------
  getProductTypes: () => apiRequest("/product-types", { auth: false }), // Uses public route

  createProductType: (data) =>
    apiRequest("/admin/product-types", {
      method: "POST",
      body: data,
    }),

  updateProductType: (id, data) =>
    apiRequest("/admin/product-types/" + id, {
      method: "PUT",
      body: data,
    }),

  deleteProductType: (id) =>
    apiRequest("/admin/product-types/" + id, {
      method: "DELETE",
    }),

  // ----------------------------------------
  // Products - /admin/products
  // Schema: createProductSchema
  // Required: name, description, images (array of URLs), price, status
  // Optional: category_id, product_type_id, shopee_url
  // Status: "available" | "preorder" | "unavailable"
  // ----------------------------------------
  getProducts: () => apiRequest("/products", { auth: false }), // Uses public route

  createProduct: (data) =>
    apiRequest("/admin/products", {
      method: "POST",
      body: data,
    }),

  updateProduct: (id, data) =>
    apiRequest("/admin/products/" + id, {
      method: "PUT",
      body: data,
    }),

  deleteProduct: (id) =>
    apiRequest("/admin/products/" + id, {
      method: "DELETE",
    }),

  // ----------------------------------------
  // Requests - /admin/requests
  // ----------------------------------------
  getRequests: () => apiRequest("/admin/requests"),
  getRequest: (id) => apiRequest("/admin/requests/" + id),

  // Schema: updateRequestStatusSchema
  // Required: status ("NEW"|"WAREHOUSE_KOREA"|"WAREHOUSE_INDONESIA"|"SEDANG_DIPROSES"|"TERKIRIM")
  // Optional: final_price (required when status="WAREHOUSE_KOREA"), modal_jastip, notes
  updateRequestStatus: (id, data) =>
    apiRequest("/admin/requests/" + id + "/status", {
      method: "PUT",
      body: data,
    }),

  deleteRequest: (id) =>
    apiRequest("/admin/requests/" + id, {
      method: "DELETE",
    }),

  // ----------------------------------------
  // Preorders - /admin/preorders
  // ----------------------------------------
  getPreorders: () => apiRequest("/admin/preorders"),
  getPreorder: (id) => apiRequest("/admin/preorders/" + id),
  getPreordersByStatus: (status) =>
    apiRequest("/admin/preorders/status/" + status),
  getPreordersByProduct: (productId) =>
    apiRequest("/admin/preorders/product/" + productId),

  // Schema: updatePreorderStatusSchema
  // Required: status ("NEW"|"WAREHOUSE_KOREA"|"WAREHOUSE_INDONESIA"|"SEDANG_DIPROSES"|"TERKIRIM")
  // Optional: final_price (required when status="WAREHOUSE_KOREA"), modal_jastip, notes
  updatePreorderStatus: (id, data) =>
    apiRequest("/admin/preorders/" + id + "/status", {
      method: "PUT",
      body: data,
    }),

  deletePreorder: (id) =>
    apiRequest("/admin/preorders/" + id, {
      method: "DELETE",
    }),

  // ----------------------------------------
  // Sales - /admin/sales
  // Schema: createSaleSchema (discriminated union by source_income)
  //
  // For "jastip": { source_income, request_id, omset, modal, notes?, sale_date? }
  // For "penjualan_produk": { source_income, preorder_id, omset, modal, notes?, sale_date? }
  // For "ecommerce": { source_income, item_name, quantity, price, omset, modal, notes?, sale_date? }
  // For "tf_won": { source_income, omset, modal, notes?, sale_date? }
  // For "co_web": { source_income, omset, modal, notes?, sale_date? }
  // ----------------------------------------
  getSales: () => apiRequest("/admin/sales"),
  getSale: (id) => apiRequest("/admin/sales/" + id),

  createSale: (data) =>
    apiRequest("/admin/sales", {
      method: "POST",
      body: data,
    }),

  updateSale: (id, data) =>
    apiRequest("/admin/sales/" + id, {
      method: "PUT",
      body: data,
    }),

  deleteSale: (id) =>
    apiRequest("/admin/sales/" + id, {
      method: "DELETE",
    }),

  // ----------------------------------------
  // Reports - /admin/reports/*
  // ----------------------------------------
  getSalesReport: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.start_date) queryParams.append("start_date", params.start_date);
    if (params.end_date) queryParams.append("end_date", params.end_date);
    if (params.source_income)
      queryParams.append("source_income", params.source_income);
    const query = queryParams.toString();
    return apiRequest("/admin/reports/sales" + (query ? "?" + query : ""));
  },

  getTopSellingItems: (limit) =>
    apiRequest(
      "/admin/reports/products/top" + (limit ? "?limit=" + limit : "")
    ),

  getRevenueReport: () => apiRequest("/admin/reports/revenue"),

  // ----------------------------------------
  // Kurs Settings - PUT /admin/kurs/:type
  // Schema: updateKursSchema
  // Required: value (number, positive)
  // Type: "yuba" or "barang"
  // ----------------------------------------
  updateKurs: (type, value) =>
    apiRequest("/admin/kurs/" + type, {
      method: "PUT",
      body: { value },
    }),

  // ----------------------------------------
  // Upload - POST /admin/upload/product-image
  // Expects: multipart/form-data with file
  // ----------------------------------------
  uploadProductImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const url = CONFIG.BASE_URL + "/admin/upload/product-image";
    const headers = {};
    if (getToken()) {
      headers["Authorization"] = "Bearer " + getToken();
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers,
        body: formData,
      });
      const data = await response.json();
      return { ok: response.ok, status: response.status, data };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        data: { success: false, message: error.message },
      };
    }
  },
};

// ============================================
// CONSTANTS
// ============================================

// Source Income Options (for sales dropdowns)
const SOURCE_INCOME_OPTIONS = [
  { value: "jastip", label: "Jastip" },
  { value: "ecommerce", label: "E-Commerce (Shopee)" },
  { value: "tf_won", label: "TF Won" },
  { value: "co_web", label: "CO Web" },
  { value: "penjualan_produk", label: "Penjualan Produk" },
];

// Request/Preorder Status Options
const STATUS_OPTIONS = [
  { value: "NEW", label: "New" },
  { value: "WAREHOUSE_KOREA", label: "Warehouse Korea" },
  { value: "WAREHOUSE_INDONESIA", label: "Warehouse Indonesia" },
  { value: "SEDANG_DIPROSES", label: "Sedang Diproses" },
  { value: "TERKIRIM", label: "Terkirim" },
];

// Product Status Options
const PRODUCT_STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "preorder", label: "Preorder" },
  { value: "unavailable", label: "Unavailable" },
];

// Kurs Type Options
const KURS_TYPE_OPTIONS = [
  { value: "yuba", label: "Kurs Yuba" },
  { value: "barang", label: "Kurs Barang" },
];

// ============================================
// EXPORT TO WINDOW
// ============================================

window.CONFIG = CONFIG;
window.getToken = getToken;
window.setToken = setToken;
window.clearToken = clearToken;
window.isAuthenticated = isAuthenticated;
window.apiRequest = apiRequest;
window.ClientAPI = ClientAPI;
window.AdminAPI = AdminAPI;
window.SOURCE_INCOME_OPTIONS = SOURCE_INCOME_OPTIONS;
window.STATUS_OPTIONS = STATUS_OPTIONS;
window.PRODUCT_STATUS_OPTIONS = PRODUCT_STATUS_OPTIONS;
window.KURS_TYPE_OPTIONS = KURS_TYPE_OPTIONS;
