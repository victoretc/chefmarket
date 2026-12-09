import { test as base } from "@playwright/test";

type Api = Record<string, never>;

export const test = base.extend<{ api: Api }>({
	api: async ({ playwright }, use) => {
		const apiRequest = await playwright.request.newContext({
			baseURL: process.env.API_BASE_URL,
		});
		await use({});
		await apiRequest.dispose();
	},
});
