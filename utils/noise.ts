import type { BrowserContext } from "@playwright/test";

const NOISE_PATTERNS = [
	/(^|\.)mindbox\.ru/,
	/popmechanic/,
	/mc\.yandex\.ru/,
	/googletagmanager\.com/,
	/translate\.google/,
];

const HEAVY_RESOURCE_TYPES = ["font", "media", "image"];

export const blockNoise = async (context: BrowserContext) => {
	await context.route("**/*", (route) => {
		const request = route.request();
		const url = request.url();
		if (NOISE_PATTERNS.some((pattern) => pattern.test(url))) {
			return route.abort();
		}
		if (HEAVY_RESOURCE_TYPES.includes(request.resourceType())) {
			return route.abort();
		}
		return route.continue();
	});
};
