import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

export class Footer {
	readonly aboutBlock = this.page.locator('[data-cy="footer-about"]');
	readonly guaranteesBlock = this.page.locator('[data-cy="footer-guarantees"]');
	readonly clientsBlock = this.page.locator('[data-cy="footer-clients"]');
	readonly shortBlock = this.page.locator(".footer-apps-promote");
	readonly deliveryLink = this.aboutBlock.getByRole("link", {
		name: "Доставка",
		exact: true,
	});
	readonly howItWorksLink = this.aboutBlock.getByRole("link", {
		name: "Как это работает?",
	});
	readonly sitemapLink = this.shortBlock.getByRole("link", {
		name: "Карта сайта",
	});

	constructor(public readonly page: Page) {}

	async expectVisible() {
		await test.step("Проверить блоки футера", async () => {
			await expect(this.aboutBlock).toBeVisible();
			await expect(this.guaranteesBlock).toBeVisible();
			await expect(this.clientsBlock).toBeVisible();
			await expect(this.shortBlock).toBeVisible();
		});
	}

	async expectLinks() {
		await test.step("Проверить ссылки футера", async () => {
			await expect(this.deliveryLink).toHaveAttribute("href", "/delivery");
			await expect(this.howItWorksLink).toHaveAttribute(
				"href",
				"/how-it-works",
			);
			await expect(this.sitemapLink).toHaveAttribute("href", "/sitemap");
		});
	}

	async openDelivery() {
		await test.step('Перейти в раздел "Доставка"', async () => {
			await this.deliveryLink.click();
		});
	}
}
