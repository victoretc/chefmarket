import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { Header } from "../components/Header";

export class DishPage {
	readonly header = new Header(this.page);
	readonly title = this.page.locator("h1 .dish__title");
	readonly dayLabel = this.page.locator(".dish-day");
	readonly backLink = this.page.getByRole("link", { name: /Назад в меню/i });
	readonly tabs = this.page.locator('[data-cy="tabs-dragscroll"]');
	readonly ingredients = this.page.locator("#we-will-bring .ingredient-tile");
	readonly nutrition = this.page.locator(".energy-value");

	constructor(public readonly page: Page) {}

	readonly tab = (name: string) => this.tabs.locator(`[data-cy="${name}"]`);

	async open(path: string) {
		await test.step(`Перейти на страницу "${path}"`, async () => {
			await this.page.goto(path, { waitUntil: "domcontentloaded" });
		});
	}

	async expectOpened(title: string) {
		await test.step(`Проверить страницу блюда "${title}"`, async () => {
			await expect(this.title).toHaveText(title);
			await expect(this.tabs).toBeVisible();
		});
	}

	async expectMenuContext() {
		await test.step("Проверить контекст меню на странице блюда", async () => {
			await expect(this.dayLabel).toHaveText(/Блюдо \d+/);
			await expect(this.backLink).toBeVisible();
		});
	}

	async expectNutrition() {
		await test.step("Проверить пищевую ценность блюда", async () => {
			await expect(this.nutrition).toHaveText(/На 100 г блюда:.+кКал.+БЖУ/);
		});
	}

	async expectIngredients() {
		await test.step("Проверить список ингредиентов", async () => {
			await expect(this.ingredients.first()).toBeVisible();
		});
	}

	async openTab(name: string) {
		await test.step(`Открыть вкладку "${name}"`, async () => {
			await this.tab(name).click();
		});
	}

	async expectActiveTab(name: string) {
		await test.step(`Проверить активную вкладку "${name}"`, async () => {
			await expect(this.tab(name)).toHaveClass(/is-active/);
		});
	}

	async expectIngredientsHidden() {
		await test.step("Проверить, что ингредиенты скрыты", async () => {
			await expect(this.ingredients.first()).toBeHidden();
		});
	}

	async backToMenu() {
		await test.step('Нажать "Назад в меню"', async () => {
			await this.backLink.click();
		});
	}
}
