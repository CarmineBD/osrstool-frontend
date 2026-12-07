const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1_000;
const CONCURRENCY = 2;

function toPositiveNumber(value) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

async function fetchMethodPage(endpoint, page) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let response;
    try {
      response = await fetch(`${endpoint}&page=${page}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    } catch (error) {
      if (attempt === MAX_ATTEMPTS) throw error;
    }

    if (response?.ok) {
      const payload = await response.json();
      const data = payload?.data;
      const meta = payload?.meta ?? data?.meta ?? {};
      const total = toPositiveNumber(data?.total ?? meta.total);
      const perPage = toPositiveNumber(
        data?.perPage ?? data?.pageSize ?? meta.perPage ?? meta.pageSize,
      );
      if (!Array.isArray(data?.methods) || total === undefined || perPage === undefined) {
        throw new Error(`SEO catalog response for page ${page} has an unexpected format.`);
      }
      return { methods: data.methods, total, perPage };
    }

    if (response && (response.status < 500 && response.status !== 429 || attempt === MAX_ATTEMPTS)) {
      throw new Error(`SEO catalog request failed for page ${page}: HTTP ${response.status}`);
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
  }
}

export async function fetchAllMethodRows(endpoint) {
  const firstPage = await fetchMethodPage(endpoint, 1);
  const totalPages = Math.ceil(firstPage.total / firstPage.perPage);
  const pages = [firstPage];
  for (let page = 2; page <= totalPages; page += CONCURRENCY) {
    const batch = Array.from(
      { length: Math.min(CONCURRENCY, totalPages - page + 1) },
      (_, index) => fetchMethodPage(endpoint, page + index),
    );
    pages.push(...(await Promise.all(batch)));
  }
  return pages.flatMap((page) => page.methods);
}
