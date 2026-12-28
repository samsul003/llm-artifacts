// Hand-written subset of the Claude Code plugin API. It can drift from the engine.

declare const h: (
  tag: unknown,
  props: Record<string, unknown> | null | undefined,
  ...children: unknown[]
) => object | null | undefined;

declare const Fragment: (props: { children?: unknown }) => object;

declare namespace JSX {
  type Element = object;
  type ElementType = (props: never) => object | null | undefined;
  interface IntrinsicElements {}
  interface ElementChildrenAttribute {
    children: unknown;
  }
  interface IntrinsicAttributes {
    key?: string;
  }
}

declare module "claude-code" {
  export interface PluginState {}

  export type Atom<T> = { readonly initial: T };

  export type RenderNode = object;

  type BoxProps = {
    width?: number;
    justifyContent?: string;
    gap?: number;
    children?: unknown;
  };

  type TextProps = {
    color?: string;
    dimColor?: boolean;
    children?: unknown;
  };

  type RateLimit = { kind: string; percentUsed: number };

  export type Dollar = {
    session: {
      usage(): Promise<{
        context: { tokens?: number; window: number };
        rateLimits: RateLimit[];
        cost?: { usd: number };
      }>;
      cwd(): Promise<string>;
      model(): Promise<string>;
    };
    ui: {
      resolve(e: RenderInput): {
        Box: (props: BoxProps) => RenderNode;
        Text: (props: TextProps) => RenderNode;
      };
    };
  };

  export type TurnStepInput = Record<string, unknown>;

  export type TurnStepResult = {
    usage?: {
      input_tokens: number;
      output_tokens: number;
      cache_read_input_tokens: number;
      cache_creation_input_tokens: number;
    };
  };

  export type RenderInput = { props: { columns: number } };

  type TurnStepStream = AsyncGenerator<unknown, TurnStepResult, undefined>;

  export type On = {
    (
      pattern: "turn.step",
      hook: (
        $: Dollar,
        e: TurnStepInput,
        next: (e: TurnStepInput) => TurnStepStream
      ) => TurnStepStream
    ): void;
    (
      pattern: "ui.render",
      matcher: { component: "StatusLine" },
      hook: (
        $: Dollar,
        e: RenderInput,
        next: (e: RenderInput) => Promise<RenderNode>
      ) => Promise<RenderNode>
    ): void;
  };

  export type Register = (on: On, options?: Record<string, unknown>) => unknown;

  export function atom<
    P extends keyof PluginState & string,
    K extends keyof PluginState[P] & string
  >(ref: { plugin: P; key: K }, initial: PluginState[P][K]): Atom<PluginState[P][K]>;

  export function read<T>($: Dollar, source: Atom<T>): Promise<T>;

  export function update<T>($: Dollar, target: Atom<T>, change: (value: T) => T): Promise<T>;
}

declare module "claude-code/testing" {
  type FoundNode = { text?: string; props: Record<string, unknown> };

  type MountedUi = {
    find(query: { type: string; text?: RegExp }): Promise<FoundNode | undefined>;
    unmount(): Promise<void>;
  };

  type TestDollar = {
    ui: { mount(target: object): Promise<MountedUi> };
    turn: { step(input: object): AsyncIterable<unknown> };
  };

  type TestOn = (event: string, hook: (...args: never[]) => unknown) => void;

  export function test(name: string, run: ($: TestDollar, on: TestOn) => Promise<void>): void;

  export function expect(actual: unknown): { toBe(expected: unknown): void };
}
