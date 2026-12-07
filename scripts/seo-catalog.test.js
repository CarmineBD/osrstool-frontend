import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAllMethodRows } from "./seo-catalog.mjs";

const endpoint = "https://example.test/methods/search?variants=all&perPage=100";

function response(page, total = 3, perPage = 1) {
  return {
    ok: true,
    json: async () => ({ data: { methods: [{ page }], total, perPage } }),
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("SEO catalog fetching", () => {
  it("collects all pages using the pagination returned by the backend", async () => {
    const fetchMock = vi.fn(async (url) => response(Number(new URL(url).searchParams.get("page"))));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchAllMethodRows(endpoint)).resolves.toEqual([
      { page: 1 }, { page: 2 }, { page: 3 },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("retries a temporary 502 and still fails for a persistent one", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 502 })
      .mockResolvedValueOnce(response(1, 1, 1));
    vi.stubGlobal("fetch", fetchMock);
    const successfulFetch = fetchAllMethodRows(endpoint);
    await vi.runAllTimersAsync();
    await expect(successfulFetch).resolves.toEqual([{ page: 1 }]);

    fetchMock.mockResolvedValue({ ok: false, status: 502 });
    const failedFetch = fetchAllMethodRows(endpoint);
    const assertion = expect(failedFetch).rejects.toThrow("page 1: HTTP 502");
    await vi.runAllTimersAsync();
    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });
});
