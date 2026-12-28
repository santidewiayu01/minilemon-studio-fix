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

const getErrorMessage = (payload, status) => {
  const validationMessages = Object.values(payload?.errors ?? {})
    .flat()
    .filter((message) => typeof message === "string");

  if (validationMessages.length) return validationMessages[0];
  if (status === 429) {
    return "Terlalu banyak pesan dikirim dalam waktu singkat. Silakan coba lagi nanti.";
  }

  return payload?.message ?? "Pesan gagal dikirim. Silakan coba lagi.";
};

export const submitContactMessage = async (message) => {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl.href.replace(/\/+$/, "")}/contact-messages`;
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Tidak dapat terhubung ke server. Silakan coba lagi.");
    }
    throw error;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    if (response.ok) {
      throw new Error("Respons server tidak dapat dibaca. Silakan coba lagi.");
    }
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(payload, response.status));
  }

  if (!payload?.data || !Number.isInteger(payload.data.id)) {
    throw new Error("Respons server tidak valid. Silakan hubungi admin.");
  }

  return payload.data;
};
