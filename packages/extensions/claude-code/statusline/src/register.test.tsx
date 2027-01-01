import { expect, test } from "claude-code/testing";
// A test file may import only "claude-code", so these repeat the level colors of the core
const LEVEL_COLOR = {
  HIGH: "#ffd75f",
  CRITICAL: "#ff8700"
} as const;

const STATUS_LINE = {
  plugin: "cc-statusline",
  surface: "terminal",
  component: "StatusLine",
  props: { columns: 100 }
} as const;

const USAGE = {
  context: { tokens: 43_000, window: 81_920 },
  rateLimits: [
    { kind: "five_hour", percentUsed: 80 },
    { kind: "seven_day", percentUsed: 74.9 }
  ]
};

test("draws the folder, the model and the context usage", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: { ...USAGE, rateLimits: [] } }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /llm-artifacts/ }))?.text).toBe("llm-artifacts");
  expect((await ui.find({ type: "Text", text: /claude-fable-5-1/ }))?.text).toBe(
    "claude-fable-5-1"
  );
  expect((await ui.find({ type: "Text", text: /43k/ }))?.text).toBe("43k/82k ◑52.5%");
  await ui.unmount();
});

test("draws the estimated session cost", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: { ...USAGE, cost: { usd: 0.424 } } }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /\$/ }))?.text).toBe("~$0.42");
  await ui.unmount();
});

test("draws no cost when the engine gives none", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: USAGE }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect(await ui.find({ type: "Text", text: /\$/ })).toBe(undefined);
  await ui.unmount();
});

test("draws the cost when the cost is 0, since only Pi reports 0 for no price", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: { ...USAGE, cost: { usd: 0 } } }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /\$/ }))?.text).toBe("~$0.00");
  await ui.unmount();
});

test("colors a rate limit by its level on the shared scale", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: USAGE }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /^80%$/ }))?.props.color).toBe(LEVEL_COLOR.CRITICAL);
  expect((await ui.find({ type: "Text", text: /^75%$/ }))?.props.color).toBe(LEVEL_COLOR.HIGH);
  await ui.unmount();
});

test("draws no rate limit whose kind has no label", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({
    value: { ...USAGE, rateLimits: [{ kind: "monthly", percentUsed: 90 }] }
  }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect(await ui.find({ type: "Text", text: /^90%$/ })).toBe(undefined);
  await ui.unmount();
});

test("draws the unknown icon while the token count is missing", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({
    value: { ...USAGE, context: { window: 81_920 }, rateLimits: [] }
  }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /∅/ }))?.text).toBe("∅/82k");
  await ui.unmount();
});

test("draws the rate limit label in the default text color, like the tokens", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: USAGE }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /5h:/ }))?.props.color).toBe(undefined);
  await ui.unmount();
});

test("draws the folder and the model in their own hex colors", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: { ...USAGE, rateLimits: [] } }));

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /llm-artifacts/ }))?.props.color).toBe("#afafff");
  expect((await ui.find({ type: "Text", text: /claude-fable-5-1/ }))?.props.color).toBe("#87d7ff");
  await ui.unmount();
});

test("draws the two sides in one box of the full width, the right side on the right edge", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: { ...USAGE, rateLimits: [] } }));

  const ui = await $.ui.mount(STATUS_LINE);
  const box = await ui.find({ type: "Box" });

  expect(box?.props.width).toBe(100);
  expect(box?.props.justifyContent).toBe("space-between");
  await ui.unmount();
});

test("adds up the tokens of every model request", async ($, on) => {
  on("session.cwd", () => ({ value: "/Users/me/llm-artifacts" }));
  on("session.model", () => ({ value: "claude-fable-5-1" }));
  on("session.usage", () => ({ value: { ...USAGE, rateLimits: [] } }));
  on("turn.step", async function* () {
    return {
      turnId: "t",
      index: 0,
      answer: "",
      toolUses: [],
      stopReason: "end_turn",
      usage: {
        input_tokens: 1_000,
        output_tokens: 500,
        cache_read_input_tokens: 2_000,
        cache_creation_input_tokens: 0
      }
    };
  });

  const step = { turnId: "t", index: 0, model: "claude-fable-5-1", messageCount: 1 };

  for (let i = 0; i < 2; i++) {
    const stream = $.turn.step(step);

    // A stream runs only while it is read
    for await (const _chunk of stream);
  }

  const ui = await $.ui.mount(STATUS_LINE);

  expect((await ui.find({ type: "Text", text: /↑/ }))?.text).toBe("↑2.0k ↓1.0k");
  expect((await ui.find({ type: "Text", text: /♻/ }))?.text).toBe("♻4.0k ✔66.7%");
  expect((await ui.find({ type: "Text", text: /♻/ }))?.props.dimColor).toBe(true);
  await ui.unmount();
});
