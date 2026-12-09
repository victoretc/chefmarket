import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

export class PriceBar {
	readonly root = this.page.locator('[data-cy="price-bar"]');
	readonly menuTypeButton = this.root.getByRole("button", {
		name: "Оригинальное",
	});
	readonly dishesSelect = this.root.locator('[data-cy="select-dishes"]');
	readonly dishesSelectValue = this.dishesSelect.locator(
		".multiselect__single",
	);
	readonly portionsSelect = this.root.locator('[data-cy="select-persons"]');
	readonly portionsSelectValue = this.portionsSelect.locator(
		".multiselect__single",
	);
	readonly totalPrice = this.root.locator(".total-price__price");
	readonly dishesMultiselect = this.dishesSelect.locator(".multiselect");
	readonly portionsMultiselect = this.portionsSelect.locator(".multiselect");
	readonly dishesOptions = this.dishesSelect.locator(".multiselect__option");
	readonly portionsOptions = this.portionsSelect.locator(
		".multiselect__option",
	);
	readonly changeCompositionButton = this.root.locator(
		'[data-cy="button-change-order"] button:visible',
	);
	readonly checkoutButton = this.root.locator(
		'[data-cy="button-checkout"] button',
	);

	constructor(public readonly page: Page) {}

	async expectVisible() {
		await test.step("Проверить отображение панели заказа меню", async () => {
			await expect(this.root).toBeVisible();
			await expect(this.dishesSelect).toBeVisible();
			await expect(this.portionsSelect).toBeVisible();
			await expect(this.totalPrice).toBeVisible();
			await expect(this.checkoutButton).toBeVisible();
		});
	}

	async totalPriceValue(): Promise<string> {
		return await test.step("Считать итоговую стоимость заказа", async () => {
			return (await this.totalPrice.innerText()).trim();
		});
	}

	async totalPriceNumber(): Promise<number> {
		return await test.step("Считать итоговую стоимость в рублях", async () => {
			const value = (await this.totalPrice.innerText()).replace(/[^\d]/g, "");
			return Number(value);
		});
	}

	async expectMenuType(label: string) {
		await test.step(`Проверить тип меню "${label}"`, async () => {
			await expect(this.menuTypeButton).toHaveText(label);
		});
	}

	async expectDishesOptionsEqual(labels: string[]) {
		await test.step('Проверить варианты в поле "Дни"', async () => {
			await this.openSelect(this.dishesSelect);
			expect(await this.readVisibleOptions(this.dishesSelect)).toEqual(labels);
			await this.closeSelect(this.dishesSelect);
		});
	}

	async expectPortionsOptionsEqual(labels: string[]) {
		await test.step('Проверить варианты в поле "Порции"', async () => {
			await this.openSelect(this.portionsSelect);
			expect(await this.readVisibleOptions(this.portionsSelect)).toEqual(
				labels,
			);
			await this.closeSelect(this.portionsSelect);
		});
	}

	async expectTotalPrice(price: string) {
		await test.step(`Проверить итоговую стоимость "${price}"`, async () => {
			await expect(this.totalPrice).toHaveText(price);
		});
	}

	async expectTotalPriceHidden() {
		await test.step("Проверить, что итоговая стоимость не отображается", async () => {
			await expect(this.totalPrice).toHaveCount(0);
		});
	}

	async expectTotalPriceChanged(previousPrice: string) {
		await test.step("Проверить, что итоговая стоимость изменилась", async () => {
			await expect(this.totalPrice).not.toHaveText(previousPrice);
		});
	}

	async expectCheckoutPriceMatchesTotal() {
		await test.step('Проверить, что цена в кнопке "В корзину" совпадает с итоговой', async () => {
			const total = (await this.totalPrice.innerText()).trim();
			await expect(this.checkoutButton).toContainText(total);
		});
	}

	async expectCheckoutAvailable() {
		await test.step('Проверить, что кнопка "В корзину" доступна', async () => {
			await expect(this.checkoutButton).toBeEnabled();
		});
	}

	async expectCheckoutUnavailable() {
		await test.step('Проверить, что кнопка "В корзину" недоступна', async () => {
			await expect(this.checkoutButton).toBeDisabled();
		});
	}

	async expectCompositionControlsUnavailable() {
		await test.step("Проверить, что выбор количества блюд и порций недоступен", async () => {
			await expect(this.dishesMultiselect).toHaveClass(/multiselect--disabled/);
			await expect(this.portionsMultiselect).toHaveClass(
				/multiselect--disabled/,
			);
		});
	}

	async expectCompositionControlsAvailable() {
		await test.step("Проверить, что выбор количества блюд и порций доступен", async () => {
			await expect(this.dishesMultiselect).not.toHaveClass(
				/multiselect--disabled/,
			);
			await expect(this.portionsMultiselect).not.toHaveClass(
				/multiselect--disabled/,
			);
		});
	}

	async expectCheckoutHasNoPrice() {
		await test.step('Проверить, что в кнопке "В корзину" нет цены', async () => {
			await expect(this.checkoutButton).not.toContainText("₽");
		});
	}

	async expectDishesCountValue(count: string) {
		await test.step(`Проверить значение "${count}" в поле "Дни"`, async () => {
			await expect(this.dishesSelectValue).toHaveText(count);
		});
	}

	async expectPortionsCountValue(portions: string) {
		await test.step(`Проверить значение "${portions}" в поле "Порции"`, async () => {
			await expect(this.portionsSelectValue).toHaveText(portions);
		});
	}

	async selectDishesCount(count: string) {
		await test.step(`Выбрать "${count}" в поле "Дни"`, async () => {
			await this.dishesSelect.click();
			await this.dishesSelect
				.locator(".multiselect__option")
				.filter({ hasText: count })
				.first()
				.click();
			await expect(this.dishesSelectValue).toHaveText(count);
		});
	}

	async selectPortionsCount(portions: string) {
		await test.step(`Выбрать "${portions}" в поле "Порции"`, async () => {
			await this.portionsSelect.click();
			await this.portionsSelect
				.locator(".multiselect__option")
				.filter({ hasText: portions })
				.first()
				.click();
			await expect(this.portionsSelectValue).toHaveText(portions);
		});
	}

	async changeComposition() {
		await test.step('Нажать "Изменить состав"', async () => {
			await this.changeCompositionButton.click();
		});
	}

	async addToCart() {
		await test.step('Нажать "В корзину"', async () => {
			await this.checkoutButton.click();
		});
	}

	private async openSelect(select: Locator) {
		const multiselect = select.locator(".multiselect");
		const isActive = await multiselect.evaluate((element) =>
			element.classList.contains("multiselect--active"),
		);
		if (!isActive) await multiselect.click();
	}

	private async closeSelect(select: Locator) {
		const multiselect = select.locator(".multiselect");
		const isActive = await multiselect.evaluate((element) =>
			element.classList.contains("multiselect--active"),
		);
		if (isActive) await multiselect.click();
	}

	private async readVisibleOptions(select: Locator): Promise<string[]> {
		return await select
			.locator(".multiselect__option")
			.evaluateAll((elements) =>
				elements
					.filter((element) => {
						const item = element.closest("li");
						return !item || getComputedStyle(item).display !== "none";
					})
					.map((element) => (element.textContent ?? "").trim()),
			);
	}
}
