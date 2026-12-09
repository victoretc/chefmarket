import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

export class IncreaseDishesModal {
	readonly root = this.page.getByRole("dialog");
	readonly text = this.root.locator(".txt");
	readonly cancelButton = this.root.getByRole("button", { name: "Отменить" });
	readonly increaseButton = this.root.getByRole("button", {
		name: "Увеличить",
	});
	readonly closeButton = this.root.getByRole("button", {
		name: "Закрыть окно",
	});

	constructor(public readonly page: Page) {}

	async expectVisible() {
		await test.step("Проверить отображение окна увеличения состава", async () => {
			await expect(this.root).toBeVisible();
			await expect(this.cancelButton).toBeVisible();
			await expect(this.increaseButton).toBeVisible();
		});
	}

	async expectHidden() {
		await test.step("Проверить, что окно увеличения состава закрыто", async () => {
			await expect(this.root).toBeHidden();
		});
	}

	async expectIncreaseOffer() {
		await test.step("Проверить предложение увеличить количество блюд", async () => {
			await expect(this.text).toContainText(
				"откажитесь от одного уже выбранного",
			);
			await expect(this.text).toContainText(
				"увеличьте количество блюд в заказе",
			);
		});
	}

	async increase() {
		await test.step('Нажать "Увеличить"', async () => {
			await this.increaseButton.click();
		});
	}

	async cancel() {
		await test.step('Нажать "Отменить"', async () => {
			await this.cancelButton.click();
		});
	}

	async close() {
		await test.step("Закрыть окно увеличения состава", async () => {
			await this.closeButton.click();
		});
	}
}
