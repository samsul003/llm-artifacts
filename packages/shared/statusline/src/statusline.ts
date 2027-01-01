import { buildSnapshot, type HostRecord } from "./adapter/index.ts";
import { buildViewModel } from "./core/index.ts";
import { buildRow, DEFAULT_ROW_THEME, paintRow, type HostPainter } from "./renderer/index.ts";

/**
 * The Facade of the package: one interface over the adapter, core and renderer layers, which it runs in order.
 * @param record What a harness read from its host.
 * @param painter The painter of the host for one render, because a host gets its width or its components with each render.
 * @returns What the painter makes of the row.
 */
export function statusline<Output>(record: HostRecord, painter: HostPainter<Output>): Output {
  const snapshot = buildSnapshot(record);
  const view = buildViewModel(snapshot);

  return paintRow(buildRow(view, DEFAULT_ROW_THEME), { painter, theme: DEFAULT_ROW_THEME });
}
