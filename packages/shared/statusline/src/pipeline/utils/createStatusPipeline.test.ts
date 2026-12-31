import { describe, expect, it } from "vitest";
import type { Facts, Stats, StatusDisplay } from "../types.ts";
import { createStatusPipeline } from "./createStatusPipeline.ts";

describe("createStatusPipeline", () => {
  it("runs the stages in order, each on the result of the one before", () => {
    const calls: string[] = [];
    const facts = { directory: "/a/b" } as Facts;
    const stats = { folder: "b" } as Stats;
    const display = { folder: "b" } as StatusDisplay;

    const run = createStatusPipeline({
      derive(input) {
        calls.push("derive");
        expect(input).toBe(facts);

        return stats;
      },
      format(input) {
        calls.push("format");
        expect(input).toBe(stats);

        return display;
      }
    });

    expect(run(facts)).toBe(display);
    expect(calls).toEqual(["derive", "format"]);
  });

  it("runs the stages again on every call", () => {
    let count = 0;
    const run = createStatusPipeline({
      derive: () => ({}) as Stats,
      format() {
        count += 1;

        return {} as StatusDisplay;
      }
    });

    run({} as Facts);
    run({} as Facts);

    expect(count).toBe(2);
  });
});
