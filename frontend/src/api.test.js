import { afterEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "./api";

describe("api request errors", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("turns a timeout into a status 0 error", async () => {
        const timeout = Object.assign(new Error("timeout"), { name: "TimeoutError" });
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(timeout));

        await expect(apiGet("/api/x/")).rejects.toMatchObject({ status: 0, timedOut: true });
    });

    it("turns a network failure into a status 0 error", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

        await expect(apiGet("/api/x/")).rejects.toMatchObject({ status: 0, timedOut: false });
    });

    it("still returns the server's error data for failed responses", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                status: 400,
                json: async () => ({ email: ["Bad email"] }),
            })
        );

        await expect(apiGet("/api/x/")).rejects.toMatchObject({
            status: 400,
            data: { email: ["Bad email"] },
        });
    });
});