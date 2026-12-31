import { describe, expect, it } from "vitest";
import { buildSnapshot, FIELD_RULE, type HostProfile } from "./adapter/index.ts";
import { buildViewModel } from "./core/index.ts";
import { buildRow, DEFAULT_ROW_THEME } from "./renderer/index.ts";
import { createStatusline } from "./createStatusline.ts";

const piProfile = {
  name: "pi",
  rules: {
    directory: FIELD_RULE.REQUIRED,
    branch: FIELD_RULE.OPTIONAL,
    model: FIELD_RULE.OPTIONAL,
    usages: FIELD_RULE.REQUIRED,
    cost: FIELD_RULE.OPTIONAL,
    context: FIELD_RULE.OPTIONAL,
    rateLimits: FIELD_RULE.NOT_ALLOWED,
    autoCompaction: FIELD_RULE.REQUIRED
  }
} as const satisfies HostProfile;

const record = {
  directory: "/Users/me/llm-artifacts",
  branch: "main",
  model: "sonnet-5-5",
  usages: [{ input: 10, output: 5, cacheRead: 0, cacheWrite: 0 }],
  context: { contextWindow: 82_000, tokens: 43_000 },
  autoCompaction: true
};

describe("createStatusline", () => {
  it("builds the row of a record by the snapshot, the pipeline and the row, in that order", () => {
    const statusline = createStatusline(piProfile, DEFAULT_ROW_THEME);

    expect(statusline(record)).toEqual(
      buildRow(buildViewModel(buildSnapshot(piProfile, record)), DEFAULT_ROW_THEME)
    );
  });

  it("puts the folder on the left and the compaction icon on the right", () => {
    const row = createStatusline(piProfile, DEFAULT_ROW_THEME)(record);

    expect(row.left[0]?.spans[0]?.text).toBe("llm-artifacts");
    expect(row.right.at(-1)?.spans[0]?.text).toBe("▶");
  });

  it("builds one row for each record it is given", () => {
    const statusline = createStatusline(piProfile, DEFAULT_ROW_THEME);

    expect(statusline({ ...record, autoCompaction: false }).right.at(-1)?.spans[0]?.text).toBe("⏸");
    expect(statusline(record).right.at(-1)?.spans[0]?.text).toBe("▶");
  });

  it("takes the record type from the profile", () => {
    const statusline = createStatusline(piProfile, DEFAULT_ROW_THEME);

    expect(() => {
      statusline({
        directory: "/",
        usages: [],
        autoCompaction: true,
        // @ts-expect-error Pi gives no rate limits
        rateLimits: []
      });
    }).toThrow("pi does not allow rateLimits");
  });
});
