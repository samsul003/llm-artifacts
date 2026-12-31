import { buildSnapshot, type HostProfile, type HostRecord } from "./adapter/index.ts";
import { buildViewModel } from "./core/index.ts";
import { buildRow, type RowTheme, type StatuslineRow } from "./renderer/index.ts";

/**
 * The Facade of the package: one interface over the adapter, core and renderer layers, which it runs in order.
 * @param profile The host type, which fixes the record the returned function takes.
 * @param theme The look of the row.
 * @returns A function that builds the row of one record. It throws when the record breaks the rules of the profile.
 */
export function createStatusline<Profile extends HostProfile>(
  profile: Profile,
  theme: RowTheme
): (record: HostRecord<Profile>) => StatuslineRow {
  return record => {
    const snapshot = buildSnapshot(profile, record);
    const view = buildViewModel(snapshot);

    return buildRow(view, theme);
  };
}
