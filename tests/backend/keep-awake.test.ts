import { describe, expect, it, vi } from "vitest";
import type { PluginContext } from "@termix-ssh/plugin-sdk/backend";
import { keepAwake } from "../../src/backend/keep-awake.js";

describe("keepAwake", () => {
  it("tells Termix when the plugin has work", () => {
    const calls: Array<[string, boolean]> = [];
    const schedule = {
      keepAwake: vi.fn(function (
        this: unknown,
        reason: string,
        awake: boolean,
      ) {
        expect(this).toBe(schedule);
        calls.push([reason, awake]);
      }),
    };
    const ctx = { schedule } as unknown as PluginContext;
    keepAwake(ctx, "watches", true);
    keepAwake(ctx, "watches", false);
    expect(calls).toEqual([
      ["watches", true],
      ["watches", false],
    ]);
  });

  it("does nothing on a Termix without it", () => {
    const ctx = { schedule: {} } as unknown as PluginContext;
    expect(() => keepAwake(ctx, "watches", true)).not.toThrow();
  });
});

describe("manifest schedules", () => {
  it("never wakes a stopped process just to clean up memory", async () => {
    const { default: manifest } = await import("../../manifest.json", {
      with: { type: "json" },
    });
    const cleanup = manifest.sandbox.schedules.find(
      (s: { id: string }) => s.id === "failure-cleanup",
    );
    // Core's default idle time is 10 minutes; a job that long wakes the plugin.
    expect(cleanup?.every).toBeLessThan(10 * 60_000);
  });
});
