import { describe, it, expect, mock } from "bun:test";

let releasesJson: unknown = [];
mock.module("./fetch-retry", () => ({
    fetchWithRetry: async (_url: string): Promise<Response> =>
        ({ json: async () => releasesJson, headers: new Headers() }) as Response,
}));

import { fetchReleases } from "./fetch-releases";

describe("fetchReleases", () => {
    it("returns published releases without the v prefix", async () => {
        releasesJson = [
            { tag_name: "v0.8.0", published_at: "2026-01-02T00:00:00Z", draft: false },
            { tag_name: "v0.9.0", published_at: "", draft: true },
        ];
        expect(await fetchReleases()).toEqual([{ version: "0.8.0", date: "2026-01-02T00:00:00Z" }]);
    });

    it("throws when GitHub returns no releases", async () => {
        releasesJson = [];
        await expect(fetchReleases()).rejects.toThrow("no published Zeal releases");
    });

    it("throws when every release is a draft", async () => {
        releasesJson = [{ tag_name: "v0.9.0", published_at: "", draft: true }];
        await expect(fetchReleases()).rejects.toThrow("no published Zeal releases");
    });
});
