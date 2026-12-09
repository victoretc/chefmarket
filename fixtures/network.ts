import path from "node:path";
import { test as base } from "@playwright/test";
import nunjucks from "nunjucks";
import {
	type AssetCacheStats,
	cacheAssets,
	createAssetCacheStats,
	isAssetCacheEnabled,
} from "../utils/asset-cache";

const nunjucksEnv = new nunjucks.Environment(
	new nunjucks.FileSystemLoader(path.join(__dirname, "templates")),
);

const toKilobytes = (bytes: number) => Math.round(bytes / 1024);

const renderCacheReport = (stats: AssetCacheStats) => {
	const total = stats.hits + stats.misses;
	const hitRate = total === 0 ? 0 : Math.round((stats.hits / total) * 100);

	return nunjucksEnv.render("asset_cache_report.html", {
		enabled: isAssetCacheEnabled(),
		hits: stats.hits,
		misses: stats.misses,
		failed: stats.failed,
		hit_rate: hitRate,
		served_kb: toKilobytes(stats.servedBytes),
		fetched_kb: toKilobytes(stats.fetchedBytes),
		generation_time: new Date().toLocaleString("ru-RU", {
			timeZone: "Europe/Moscow",
		}),
	});
};

export const test = base.extend<{ assetCacheStats: AssetCacheStats }>({
	assetCacheStats: async ({}, use, testInfo) => {
		const stats = createAssetCacheStats();
		await use(stats);
		await testInfo.attach("asset_cache_report", {
			body: renderCacheReport(stats),
			contentType: "text/html",
		});
	},
	context: async ({ context, assetCacheStats }, use) => {
		await cacheAssets(context, assetCacheStats);
		await use(context);
	},
});
