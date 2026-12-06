import type { RELEASE_TYPE } from "../constants/release.ts";

export type ReleaseType = (typeof RELEASE_TYPE)[keyof typeof RELEASE_TYPE];
