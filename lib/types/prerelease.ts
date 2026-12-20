/** The four parts of a prerelease version: `<base>-<branch>.<timestamp>.g<sha>`. */
export type PrereleaseVersionParts = {
  base: string;
  branch: string;
  timestamp: string;
  sha: string;
};
