import type { BrowserContext } from "@playwright/test";

type CachedAsset = {
	status: number;
	body: Buffer;
	headers: Record<string, string>;
};

export type AssetCacheStats = {
	hits: number;
	misses: number;
	failed: number;
	servedBytes: number;
	fetchedBytes: number;
};

const CACHEABLE_RESOURCE_TYPES = ["script", "stylesheet"];
const STRIPPED_HEADERS = ["content-encoding", "content-length"];

const assetCache = new Map<string, CachedAsset>();

export const createAssetCacheStats = (): AssetCacheStats => ({
	hits: 0,
	misses: 0,
	failed: 0,
	servedBytes: 0,
	fetchedBytes: 0,
});

export const isAssetCacheEnabled = () => !process.env.DISABLE_ASSET_CACHE;

const isCacheable = (url: string, resourceType: string) =>
	isAssetCacheEnabled() &&
	url.includes("/_nuxt/") &&
	CACHEABLE_RESOURCE_TYPES.includes(resourceType);

const withoutStrippedHeaders = (headers: Record<string, string>) =>
	Object.fromEntries(
		Object.entries(headers).filter(
			([name]) => !STRIPPED_HEADERS.includes(name),
		),
	);

export const cacheAssets = async (
	context: BrowserContext,
	stats: AssetCacheStats = createAssetCacheStats(),
): Promise<AssetCacheStats> => {
	await context.route("**/_nuxt/**", async (route) => {
		const request = route.request();
		if (!isCacheable(request.url(), request.resourceType())) {
			return route.fallback();
		}

		const cached = assetCache.get(request.url());
		if (cached) {
			stats.hits += 1;
			stats.servedBytes += cached.body.length;
			return route.fulfill({
				status: cached.status,
				headers: withoutStrippedHeaders(cached.headers),
				body: cached.body,
			});
		}

		stats.misses += 1;
		try {
			const response = await route.fetch({ timeout: 5000 });
			const body = await response.body();
			stats.fetchedBytes += body.length;
			if (response.status() === 200) {
				assetCache.set(request.url(), {
					status: response.status(),
					headers: response.headers(),
					body,
				});
			}
			await route.fulfill({ response, body });
		} catch {
			stats.failed += 1;
			await route.fallback();
		}
	});

	return stats;
};
