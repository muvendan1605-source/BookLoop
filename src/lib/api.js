// ---------------------------------------------------------------------------
// Real Django REST API Client Layer
// ---------------------------------------------------------------------------

import { CATEGORIES } from "./categories";

const BASE_URL = "http://localhost:8000";

const KEYS = {
  token: "bl_token_v2",
  refresh: "bl_refresh_token_v2",
  session: "bl_session_v2"
};

// Clean up mock tokens if present from previous local storage runs
try {
  const token = localStorage.getItem(KEYS.token);
  if (token && token.includes("demo-signature")) {
    localStorage.removeItem(KEYS.token);
    localStorage.removeItem(KEYS.refresh);
    localStorage.removeItem(KEYS.session);
  }
} catch (e) {}

// Convert Base64 Data URL to a real File object for multipart upload
function dataURLtoFile(dataurl, filename) {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

// Global API Request Helper
async function apiFetch(path, options = {}) {
  const headers = options.headers || {};
  const token = localStorage.getItem(KEYS.token);
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Handle auto JSON stringify unless body is FormData
  let body = options.body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers,
    body
  });

  if (!response.ok) {
    if (response.status === 401) {
      logout();
    }
    let errorDetail = "An unexpected error occurred.";
    try {
      const errorData = await response.json();
      errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(errorDetail || `Request failed with status ${response.status}`);
  }

  // Standard REST APIs return 204 No Content for successful deletes/updates
  if (response.status === 244) return null;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return await response.json();
  }
  return null;
}

// Transform backend book structure to match frontend conventions
function mapBook(b) {
  if (!b) return null;
  return {
    ...b,
    id: b.id,
    category: b.category_name || "Fiction", // Expects string name for UI matching
    categoryId: b.category, // Relational integer ID
    sellerId: b.seller,
    sellerName: b.seller_name || "Muvendan",
    image: b.image ? (b.image.startsWith("http") ? b.image : `${BASE_URL}${b.image}`) : "",
    createdAt: b.created_at || new Date().toISOString()
  };
}

// Transform backend user structure to match frontend conventions
function mapUser(u) {
  if (!u) return null;
  if (typeof u === "string") {
    return { name: u, username: u, joined: new Date().toISOString() };
  }
  return {
    ...u,
    name: u.username || u.name || "Muvendan",
    joined: u.created_at || u.joined || new Date().toISOString()
  };
}

export function initStore() {
  // Mock store initializer - no longer required for live API database.
}

// ---- Auth -----------------------------------------------------------------

export async function register(data) {
  const payload = {
    username: data.name || data.username,
    email: data.email,
    password: data.password,
    phone: data.phone || "",
    location: data.location || ""
  };
  
  const res = await apiFetch("/api/auth/register/", {
    method: "POST",
    body: payload
  });

  // SimpleJWT backend returns { access, refresh, user }
  localStorage.setItem(KEYS.token, res.access);
  localStorage.setItem(KEYS.refresh, res.refresh);
  const mappedUser = mapUser(res.user);
  localStorage.setItem(KEYS.session, JSON.stringify(mappedUser));

  return {
    user: mappedUser,
    token: res.access
  };
}

export async function login(email, password) {
  const res = await apiFetch("/api/auth/login/", {
    method: "POST",
    body: { email, password }
  });

  // Get user details after successful login
  localStorage.setItem(KEYS.token, res.access);
  localStorage.setItem(KEYS.refresh, res.refresh);

  const profile = await apiFetch("/api/auth/profile/", {
    method: "GET"
  });

  const mappedProfile = mapUser(profile);
  localStorage.setItem(KEYS.session, JSON.stringify(mappedProfile));

  return {
    user: mappedProfile,
    token: res.access
  };
}

export function logout() {
  localStorage.removeItem(KEYS.token);
  localStorage.removeItem(KEYS.refresh);
  localStorage.removeItem(KEYS.session);
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(KEYS.session);
    return raw ? mapUser(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export async function updateProfile(userId, patch) {
  const res = await apiFetch("/api/auth/profile/", {
    method: "PATCH",
    body: patch
  });
  
  const mappedProfile = mapUser(res);
  localStorage.setItem(KEYS.session, JSON.stringify(mappedProfile));
  return mappedProfile;
}

// ---- Books ----------------------------------------------------------------

export async function getBooks() {
  const res = await apiFetch("/api/books/", {
    method: "GET"
  });
  // DRF PageNumberPagination returns { count, next, previous, results: [...] } or direct list
  const booksList = Array.isArray(res) ? res : (res.results || []);
  return booksList.map(mapBook);
}

export async function getBook(id) {
  const res = await apiFetch(`/api/books/${id}/`, {
    method: "GET"
  });
  return mapBook(res);
}

export async function createBook(book) {
  const catObj = CATEGORIES.find(c => c.name === book.category);
  const categoryId = catObj ? catObj.id : 1;

  const formData = new FormData();
  formData.append("title", book.title);
  formData.append("author", book.author);
  formData.append("category", categoryId);
  formData.append("condition", book.condition);
  formData.append("price", String(book.price));
  formData.append("description", book.description);
  formData.append("location", book.location);
  formData.append("contact", book.contact);

  if (book.image && book.image.startsWith("data:image/")) {
    const file = dataURLtoFile(book.image, "cover.jpg");
    formData.append("image", file);
  }

  const res = await apiFetch("/api/books/", {
    method: "POST",
    body: formData
  });

  return mapBook(res);
}

export async function updateBook(id, patch) {
  const catObj = CATEGORIES.find(c => c.name === patch.category);
  const categoryId = catObj ? catObj.id : 1;

  const formData = new FormData();
  formData.append("title", patch.title);
  formData.append("author", patch.author);
  if (categoryId) {
    formData.append("category", categoryId);
  }
  formData.append("condition", patch.condition);
  formData.append("price", String(patch.price));
  formData.append("description", patch.description);
  formData.append("location", patch.location);
  formData.append("contact", patch.contact);

  // If a new image was uploaded (base64 dataurl)
  if (patch.image && patch.image.startsWith("data:image/")) {
    const file = dataURLtoFile(patch.image, "cover.jpg");
    formData.append("image", file);
  }

  const res = await apiFetch(`/api/books/${id}/`, {
    method: "PATCH",
    body: formData
  });

  return mapBook(res);
}

export async function deleteBook(id) {
  await apiFetch(`/api/books/${id}/`, {
    method: "DELETE"
  });
}

// ---- Wishlist -------------------------------------------------------------

export async function getWishlist(userId) {
  const res = await apiFetch("/api/wishlist/", {
    method: "GET"
  });
  // Map wishlisted items to books
  const items = Array.isArray(res) ? res : (res.results || []);
  return items.map(item => item.book); // Return list of book IDs
}

export async function toggleWishlist(userId, bookId) {
  const res = await apiFetch("/api/wishlist/toggle/", {
    method: "POST",
    body: { book: bookId }
  });
  // Returns { in_wishlist: boolean }
  return res;
}

// ---- Requests / Orders ----------------------------------------------------

export async function getRequests() {
  const res = await apiFetch("/api/requests/", {
    method: "GET"
  });
  const requestsList = Array.isArray(res) ? res : (res.results || []);
  return requestsList.map(r => ({
    ...r,
    buyerId: r.buyer,
    sellerId: r.seller,
    bookTitle: r.book_detail?.title || "Unknown Book",
    bookImage: r.book_detail?.image ? (r.book_detail.image.startsWith("http") ? r.book_detail.image : `${BASE_URL}${r.book_detail.image}`) : "",
    price: r.book_detail?.price || 0,
    bookId: r.book,
    buyerName: r.buyer_name || "Anonymous",
    sellerName: r.seller_name || "Anonymous",
    createdAt: r.created_at || new Date().toISOString()
  }));
}

export async function createRequest(req) {
  const res = await apiFetch("/api/requests/", {
    method: "POST",
    body: {
      book: req.bookId,
      message: req.message || ""
    }
  });
  return {
    ...res,
    buyerId: res.buyer,
    sellerId: res.seller,
    bookTitle: res.book_detail?.title || "Unknown Book",
    bookImage: res.book_detail?.image ? (res.book_detail.image.startsWith("http") ? res.book_detail.image : `${BASE_URL}${res.book_detail.image}`) : "",
    price: res.book_detail?.price || 0,
    bookId: res.book,
    buyerName: res.buyer_name || "Anonymous",
    sellerName: res.seller_name || "Anonymous",
    createdAt: res.created_at || new Date().toISOString()
  };
}

export async function updateRequestStatus(id, status) {
  await apiFetch(`/api/requests/${id}/status/`, {
    method: "PATCH",
    body: { status }
  });
}
