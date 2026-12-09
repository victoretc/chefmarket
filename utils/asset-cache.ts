import type { BrowserContext } from "@playwright/test";

type CachedAsset = {
	status: number;
	body: Buffer;
	headers: Record<string, string>;
};

const CACHEABLE_RESOURCE_TYPES = ["script", "stylesheet"];
const STRIPPED_HEADERS = ["content-encoding", "content-length"];

const assetCache = new Map<string, CachedAsset>();

const isCacheable = (url: string, resourceType: string) =>
	!process.env.DISABLE_ASSET_CACHE &&
	url.includes("/_nuxt/") &&
	CACHEABLE_RESOURCE_TYPES.includes(resourceType);

const withoutStrippedHeaders = (headers: Record<string, string>) =>
	Object.fromEntries(
		Object.entries(headers).filter(
			([name]) => !STRIPPED_HEADERS.includes(name),
		),
	);

export const cacheAssets = async (context: BrowserContext) => {
	await context.route("**/_nuxt/**", async (route) => {
		const request = route.request();
		if (!isCacheable(request.url(), request.resourceType())) {
			return route.fallback();
		}

		const cached = assetCache.get(request.url());
		if (cached) {
			return route.fulfill({
				status: cached.status,
				headers: withoutStrippedHeaders(cached.headers),
				body: cached.body,
			});
		}

		try {
			const response = await route.fetch({ timeout: 5000 });
			const body = await response.body();
			if (response.status() === 200) {
				assetCache.set(request.url(), {
					status: response.status(),
					headers: response.headers(),
					body,
				});
			}
			await route.fulfill({ response, body });
		} catch {
			await route.fallback();
		}
	});
};
