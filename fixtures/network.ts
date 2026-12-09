import { test as base } from "@playwright/test";
import { cacheAssets } from "../utils/asset-cache";
import { blockNoise } from "../utils/noise";

export const test = base.extend({
	context: async ({ context }, use) => {
		// await blockNoise(context);
		await cacheAssets(context);
		await use(context);
	},
});
