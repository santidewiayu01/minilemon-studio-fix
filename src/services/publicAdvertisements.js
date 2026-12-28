const SUPPORTED_PLACEMENTS = new Set([
  "comic_hero",
  "comic_middle",
  "comic_footer",
]);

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

const getImageUrl = (imageUrl, apiOrigin) => {
  if (typeof imageUrl !== "string" || !imageUrl.trim()) {
    throw new Error("Public advertisement is missing image_url.");
  }

  let url;
  try {
    url = new URL(imageUrl, `${apiOrigin}/`);
  } catch {
    throw new Error("Public advertisement has an invalid image_url.");
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error(
      "Public advertisement image_url must use HTTP or HTTPS without embedded credentials."
    );
  }

  return url.href;
};

const getDestinationUrl = (destinationUrl) => {
  if (typeof destinationUrl !== "string" || !destinationUrl.trim()) {
    return null;
  }

  try {
    const url = new URL(destinationUrl);
    if (url.protocol !== "https:" || url.username || url.password) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
};

const normalizeAdvertisement = (advertisement, apiOrigin) => {
  if (!advertisement || typeof advertisement !== "object") {
    throw new Error("Public advertisements response contains an invalid item.");
  }

  if (!SUPPORTED_PLACEMENTS.has(advertisement.placement)) {
    return null;
  }

  if (
    (typeof advertisement.id !== "number" &&
      typeof advertisement.id !== "string") ||
    typeof advertisement.title !== "string" ||
    !advertisement.title.trim()
  ) {
    throw new Error("Public advertisement response is missing required fields.");
  }

  if (
    advertisement.description !== null &&
    typeof advertisement.description !== "string"
  ) {
    throw new Error("Public advertisement has an invalid description.");
  }

  return {
    id: advertisement.id,
    title: advertisement.title,
    description: advertisement.description ?? "",
    imageUrl: getImageUrl(advertisement.image_url, apiOrigin),
    destinationUrl: getDestinationUrl(advertisement.destination_url),
    placement: advertisement.placement,
  };
};

export const fetchPublicAdvertisements = async (signal) => {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl.href.replace(/\/+$/, "")}/ads`;
  const response = await fetch(endpoint, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Public advertisements request failed (${response.status}).`);
  }

  const payload = await response.json();
  if (!payload || !Array.isArray(payload.data)) {
    throw new Error("Public advertisements response must contain a data array.");
  }

  return payload.data
    .map((advertisement) =>
      normalizeAdvertisement(advertisement, baseUrl.origin)
    )
    .filter(Boolean);
};
