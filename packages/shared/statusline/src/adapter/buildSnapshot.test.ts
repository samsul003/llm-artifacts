import { describe, expect, expectTypeOf, it } from "vitest";
import { CONTEXT_SNAPSHOT_KIND } from "../core/index.ts";
import { buildSnapshot } from "./buildSnapshot.ts";
import { FIELD_RULE } from "./constants.ts";
import type { HostProfile, HostRecord } from "./types.ts";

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

const claudeCodeProfile = {
  name: "claude-code",
  rules: {
    directory: FIELD_RULE.REQUIRED,
    branch: FIELD_RULE.NOT_ALLOWED,
    model: FIELD_RULE.REQUIRED,
    usages: FIELD_RULE.REQUIRED,
    cost: FIELD_RULE.OPTIONAL,
    context: FIELD_RULE.REQUIRED,
    rateLimits: FIELD_RULE.REQUIRED,
    autoCompaction: FIELD_RULE.NOT_ALLOWED
  }
} as const satisfies HostProfile;

describe("buildSnapshot", () => {
  it("fills the defaults of what a host leaves out", () => {
    expect(
      buildSnapshot(piProfile, { directory: "/work", usages: [], autoCompaction: true })
    ).toEqual({
      directory: "/work",
      branch: null,
      model: null,
      cost: null,
      autoCompaction: true,
      usages: [],
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNAVAILABLE },
      rateLimits: []
    });
  });

  it("passes on every value that the host gives", () => {
    const usages = [{ input: 1, output: 2, cacheRead: 3, cacheWrite: 4 }];

    expect(
      buildSnapshot(piProfile, {
        directory: "/work",
        branch: "main",
        model: "claude-sonnet-5-5",
        usages,
        cost: 0.5,
        context: { contextWindow: 100, tokens: 10 },
        autoCompaction: false
      })
    ).toEqual({
      directory: "/work",
      branch: "main",
      model: "claude-sonnet-5-5",
      cost: 0.5,
      autoCompaction: false,
      usages,
      context: { kind: CONTEXT_SNAPSHOT_KIND.KNOWN, contextWindow: 100, tokens: 10 },
      rateLimits: []
    });
  });

  it("builds the snapshot of a host with rate limits and no branch or auto-compaction", () => {
    expect(
      buildSnapshot(claudeCodeProfile, {
        directory: "/work",
        model: "claude-sonnet-5-5",
        usages: [],
        context: { contextWindow: 1_000_000 },
        rateLimits: [{ label: "5h", percentUsed: 14 }]
      })
    ).toEqual({
      directory: "/work",
      branch: null,
      model: "claude-sonnet-5-5",
      cost: null,
      autoCompaction: null,
      usages: [],
      context: { kind: CONTEXT_SNAPSHOT_KIND.UNKNOWN, contextWindow: 1_000_000 },
      rateLimits: [{ label: "5h", percentUsed: 14 }]
    });
  });

  it("throws when a record breaks the rules of its profile, for a caller that is not type-checked", () => {
    const missingDirectory = { usages: [], autoCompaction: true } as unknown as HostRecord<
      typeof piProfile
    >;
    const notAllowed = {
      directory: "/work",
      usages: [],
      autoCompaction: true,
      rateLimits: []
    } as unknown as HostRecord<typeof piProfile>;

    expect(() => buildSnapshot(piProfile, missingDirectory)).toThrow("pi requires directory");
    expect(() => buildSnapshot(piProfile, notAllowed)).toThrow("pi does not allow rateLimits");
  });
});

describe("HostRecord", () => {
  it("requires the required fields and allows the optional ones", () => {
    expectTypeOf<HostRecord<typeof piProfile>>().toHaveProperty("directory");
    expectTypeOf<HostRecord<typeof piProfile>["branch"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<HostRecord<typeof piProfile>["autoCompaction"]>().toEqualTypeOf<boolean>();
  });

  it("leaves out a field that is not allowed", () => {
    expectTypeOf<HostRecord<typeof piProfile>>().not.toHaveProperty("rateLimits");
    expectTypeOf<HostRecord<typeof claudeCodeProfile>>().not.toHaveProperty("branch");
    expectTypeOf<HostRecord<typeof claudeCodeProfile>>().not.toHaveProperty("autoCompaction");
  });

  it("rejects a field that is not allowed when a harness builds the record", () => {
    expect(() => {
      buildSnapshot(piProfile, {
        directory: "/",
        usages: [],
        autoCompaction: true,
        // @ts-expect-error Pi gives no rate limits
        rateLimits: []
      });
    }).toThrow("pi does not allow rateLimits");
  });
});
