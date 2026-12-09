import { expect, test } from "@playwright/test";
import { Header } from "../components/Header";
import { Navigation } from "../components/Navigation";
import { BasePage } from "./BasePage";

export class HomePage extends BasePage {
	readonly header = new Header(this.page);
	readonly navigation = new Navigation(this.page);
	readonly mainBanner = this.page.locator('[data-cy="main-banner"]');
	readonly heroHeading = this.page.getByRole("heading", { level: 1 });

	async open() {
		await test.step('Перейти на страницу "/"', async () => {
			await this.page.goto("/", { waitUntil: "domcontentloaded" });
		});
	}

	async openMenu() {
		await this.header.openMenu();
	}

	async expectVisible() {
		await test.step("Проверить отображение главной страницы", async () => {
			await expect(this.heroHeading).toBeVisible();
			await expect(this.mainBanner).toBeVisible();
			await expect(this.header.menuLink).toBeVisible();
		});
	}
}
