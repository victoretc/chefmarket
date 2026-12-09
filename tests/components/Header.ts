import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

export class Header {
	readonly nav = this.page.locator("nav");
	readonly logo = this.page.locator('[data-cy="logo"]');
	readonly menuLink = this.nav.getByRole("link", { name: "Меню", exact: true });
	readonly howItWorksLink = this.nav.getByRole("link", {
		name: "Как это работает",
	});
	readonly blogLink = this.nav.getByRole("link", { name: "Блог о вкусном" });
	readonly loginButton = this.page.locator('[data-cy="login-button"]');
	readonly citySelector = this.page.locator('[data-cy="city-name-header"]');
	readonly phoneLink = this.page.locator('[data-cy="phone"]');

	constructor(public readonly page: Page) {}

	async expectVisible() {
		await test.step("Проверить отображение шапки сайта", async () => {
			await expect(this.logo).toBeVisible();
			await expect(this.menuLink).toBeVisible();
			await expect(this.loginButton).toBeVisible();
		});
	}

	async expectNavigationLinks() {
		await test.step("Проверить ссылки разделов в шапке сайта", async () => {
			await expect(this.menuLink).toHaveAttribute("href", "/menus");
			await expect(this.howItWorksLink).toHaveAttribute(
				"href",
				"/how-it-works",
			);
			await expect(this.blogLink).toHaveAttribute("href", /\/blog\//);
		});
	}

	async expectPhone() {
		await test.step("Проверить телефон в шапке сайта", async () => {
			await expect(this.phoneLink).toHaveAttribute("href", /^tel:\+7/);
		});
	}

	async openHowItWorks() {
		await test.step('Нажать "Как это работает"', async () => {
			await this.howItWorksLink.click();
		});
	}

	async openMenu() {
		await test.step('Нажать "Меню" в шапке сайта', async () => {
			await this.menuLink.click();
		});
	}

	async expectCity(city: string) {
		await test.step(`Проверить отображение региона "${city}"`, async () => {
			await expect(this.citySelector).toContainText(city);
		});
	}
}
