const ADMIN_ABILITY = "advertisements.viewAny";

export class AdminApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.errors = errors;
  }
}

const getApiBaseUrl = () => {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configuredUrl) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  let baseUrl;
  try {
    baseUrl = new URL(configuredUrl);
  } catch {
    throw new Error("VITE_API_BASE_URL must be an absolute URL.");
  }

  if (
    !["http:", "https:"].includes(baseUrl.protocol) ||
    baseUrl.username ||
    baseUrl.password
  ) {
    throw new Error(
      "VITE_API_BASE_URL must use HTTP or HTTPS without embedded credentials."
    );
  }

  return baseUrl;
};

const getApiUrl = (path) =>
  `${getApiBaseUrl().href.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

const getXsrfCookie = () => {
  const prefix = "XSRF-TOKEN=";
  const cookie = document.cookie
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix));

  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
};

const ensureXsrfToken = async () => {
  let token = getXsrfCookie();
  if (token) return token;

  const apiBase = getApiBaseUrl();
  const csrfUrl = new URL("/sanctum/csrf-cookie", apiBase.origin);
  const response = await fetch(csrfUrl, {
    headers: { Accept: "application/json" },
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new AdminApiError(
      `Could not initialize the admin session (${response.status}).`,
      response.status
    );
  }

  token = getXsrfCookie();
  if (!token) {
    throw new Error(
      "Sanctum did not set an XSRF cookie. Check the frontend origin, CORS, and Sanctum stateful domains."
    );
  }

  return token;
};

const adminRequest = async (path, options = {}) => {
  const method = options.method ?? "GET";
  const headers = new Headers({ Accept: "application/json" });
  let body;

  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  if (!["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) {
    headers.set("X-XSRF-TOKEN", await ensureXsrfToken());
  }

  const response = await fetch(getApiUrl(path), {
    method,
    headers,
    body,
    credentials: "include",
    cache: "no-store",
    signal: options.signal,
  });

  const payload =
    response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new AdminApiError(
      payload?.message ?? `Admin API request failed (${response.status}).`,
      response.status,
      payload?.errors ?? {}
    );
  }

  return payload;
};

const requireResource = (payload, label) => {
  if (!payload || !payload.data || typeof payload.data !== "object") {
    throw new Error(`Admin API returned an invalid ${label} response.`);
  }

  return payload.data;
};

export const getCurrentAdmin = async (signal) => {
  const payload = await adminRequest("auth/me", { signal });
  const admin = requireResource(payload, "session");
  if (!Array.isArray(admin.abilities)) {
    throw new Error("Admin session response is missing abilities.");
  }

  return admin;
};

export const loginAdmin = async ({ email, password }) => {
  const payload = await adminRequest("auth/login", {
    method: "POST",
    body: { email, password },
  });
  return requireResource(payload, "login");
};

export const logoutAdmin = () =>
  adminRequest("auth/logout", { method: "POST" });

export const getAdminAdvertisements = async (filters, signal) => {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      query.set(key, String(value));
    }
  });

  const suffix = query.size ? `?${query.toString()}` : "";
  const payload = await adminRequest(
    `admin/advertisements${suffix}`,
    { signal }
  );
  if (!payload || !Array.isArray(payload.data) || !payload.meta) {
    throw new Error("Admin API returned an invalid advertisement list.");
  }

  return payload;
};

export const createAdvertisement = async (advertisement) => {
  const payload = await adminRequest("admin/advertisements", {
    method: "POST",
    body: advertisement,
  });
  return requireResource(payload, "advertisement");
};

export const updateAdvertisement = async (id, advertisement) => {
  const payload = await adminRequest(`admin/advertisements/${id}`, {
    method: "PATCH",
    body: advertisement,
  });
  return requireResource(payload, "advertisement");
};

export const uploadAdvertisementImage = async (id, image) => {
  const formData = new FormData();
  formData.append("image", image);
  const payload = await adminRequest(
    `admin/advertisements/${id}/image`,
    { method: "POST", body: formData }
  );
  return requireResource(payload, "advertisement");
};

export const removeAdvertisementImage = async (id) => {
  const payload = await adminRequest(
    `admin/advertisements/${id}/image`,
    { method: "DELETE" }
  );
  return requireResource(payload, "advertisement");
};

export const updateAdvertisementStatus = async (id, status) => {
  const payload = await adminRequest(
    `admin/advertisements/${id}/status`,
    { method: "PATCH", body: { status } }
  );
  return requireResource(payload, "advertisement");
};

export const deleteAdvertisement = (id) =>
  adminRequest(`admin/advertisements/${id}`, { method: "DELETE" });

export const getAdminContactMessages = async (filters = {}, signal) => {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      query.set(key, String(value));
    }
  });

  const suffix = query.size ? `?${query.toString()}` : "";
  const payload = await adminRequest(
    `admin/contact-messages${suffix}`,
    { signal }
  );
  if (!payload || !Array.isArray(payload.data) || !payload.meta) {
    throw new Error("Admin API returned an invalid contact message list.");
  }

  return payload;
};

export const getAdminContactMessage = async (id, signal) => {
  const payload = await adminRequest(`admin/contact-messages/${id}`, {
    signal,
  });
  return requireResource(payload, "contact message");
};

export const getAdminUnreadContactMessageCount = async (signal) => {
  const payload = await adminRequest(
    "admin/contact-messages/unread-count",
    { signal }
  );
  const data = requireResource(payload, "unread contact message count");
  if (!Number.isInteger(data.unread_count) || data.unread_count < 0) {
    throw new Error("Admin API returned an invalid unread contact message count.");
  }

  return data.unread_count;
};

export const deleteAdminContactMessage = (id) =>
  adminRequest(`admin/contact-messages/${id}`, { method: "DELETE" });

export const hasAdvertisementAccess = (admin) =>
  admin?.abilities?.includes(ADMIN_ABILITY) ?? false;

export const getAdminErrorMessage = (error) => {
  if (error instanceof AdminApiError) {
    const validationMessages = Object.values(error.errors)
      .flat()
      .filter((message) => typeof message === "string");

    return validationMessages.length
      ? `${error.message} ${validationMessages.join(" ")}`
      : error.message;
  }

  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan yang tidak diketahui.";
};
