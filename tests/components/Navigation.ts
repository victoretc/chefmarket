import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

export class Navigation {
	constructor(public readonly page: Page) {}

	async expectUrl(path: string) {
		await test.step(`Проверить переход на страницу "${path}"`, async () => {
			await expect(this.page).toHaveURL(path);
		});
	}

	async expectUrlMatches(pattern: RegExp) {
		await test.step("Проверить адрес открытой страницы", async () => {
			await expect(this.page).toHaveURL(pattern);
		});
	}
}
