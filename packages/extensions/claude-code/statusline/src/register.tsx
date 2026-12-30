import { read, update } from "claude-code";
import type { Register } from "claude-code";
import {
  calculateSessionTokenUsage,
  CONTEXT_USAGE_LEVEL_COLOR,
  CURRENCY,
  formatCacheUsage,
  formatContextUsage,
  formatCost,
  formatTokenUsage,
  getContextUsageLevel,
  getContextUsagePercent,
  getFolderName,
  STATUSLINE_COLOR
} from "../../../../../lib/statusline/index.ts";
import {
  RATE_LIMIT_COLOR,
  RATE_LIMIT_LABEL,
  RATE_LIMIT_WARNING_PERCENT
} from "./constants/index.ts";
import { totalsAtom } from "./state/totalsAtom.ts";

/** The text color of a rate limit: the warning color from 75% of the limit. */
function getRateLimitColor(percentUsed: number): string {
  return percentUsed >= RATE_LIMIT_WARNING_PERCENT
    ? RATE_LIMIT_COLOR.WARNING
    : RATE_LIMIT_COLOR.NORMAL;
}

/**
 * Adds up the tokens of every model request and draws them in the status line.
 * The engine requires `register` to be a function declaration.
 */
export function register(on: Parameters<Register>[0]): void {
  // turn.step streams, so the hook is an async generator that forwards the chunks
  on("turn.step", async function* ($, e, next) {
    const result = yield* next(e);
    const { usage } = result;

    // A step can end without a usage record
    if (!usage) return result;

    const {
      input_tokens: input,
      output_tokens: output,
      cache_read_input_tokens: cacheRead,
      cache_creation_input_tokens: cacheWrite
    } = usage;

    await update($, totalsAtom, total =>
      calculateSessionTokenUsage({ total, usage: { input, output, cacheRead, cacheWrite } })
    );

    return result;
  });

  // Drawing a tree here replaces the output of the user's status line command
  on("ui.render", { component: "StatusLine" }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e);
    const { columns } = e.props;
    const [totals, session, cwd, model] = await Promise.all([
      read($, totalsAtom),
      $.session.usage(),
      $.session.cwd(),
      $.session.model()
    ]);
    const {
      context: { tokens, window: contextWindow },
      rateLimits,
      cost
    } = session;
    const costText = formatCost({ amount: cost?.usd, currency: CURRENCY.USD });

    const context = { tokens, contextWindow };
    const contextLevel = getContextUsageLevel(getContextUsagePercent(context));
    const limits = rateLimits.filter(({ kind }) => kind in RATE_LIMIT_LABEL);

    return (
      <Box width={columns} justifyContent="space-between">
        <Box gap={1}>
          <Text color={STATUSLINE_COLOR.FOLDER}>{getFolderName(cwd)}</Text>
          <Text color={STATUSLINE_COLOR.MODEL}>{model}</Text>
        </Box>
        <Box gap={1}>
          <Text>{formatTokenUsage(totals)}</Text>
          <Text dimColor>{formatCacheUsage(totals)}</Text>
          {costText && <Text>{costText}</Text>}
          <Text color={CONTEXT_USAGE_LEVEL_COLOR[contextLevel]}>{formatContextUsage(context)}</Text>
          {limits.map(({ kind, percentUsed }) => (
            <Text key={kind}>
              {RATE_LIMIT_LABEL[kind]}:
              <Text color={getRateLimitColor(percentUsed)}>{Math.round(percentUsed)}%</Text>
            </Text>
          ))}
        </Box>
      </Box>
    );
  });
}
