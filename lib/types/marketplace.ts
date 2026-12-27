/** One plugin in `marketplace.json`. A string `source` is a folder path, an object pins a git ref. */
export type MarketplacePlugin = {
  name: string;
  source: string | object;
};
