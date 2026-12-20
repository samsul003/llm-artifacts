export type SkillCommand = {
  name: string;
  description?: string;
  source: string;
  sourceInfo: { path: string; origin: string; baseDir?: string };
};
