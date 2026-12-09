import type { Locator } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { DishCardData } from "../data/menu.schema";

export class DishCard {
	readonly title = this.root.locator(".dish__title");
	readonly titleLink = this.root.locator(".dish-info__title a");
	readonly previewLink = this.root.locator("a.img-wrapper");
	readonly image = this.root.locator("a.img-wrapper img");
	readonly tags = this.root.locator(".dish-tags-content");
	readonly cookingDay = this.root.locator(".cooking-day__text");
	readonly spicyIcon = this.root.locator(".cooking-day__spicy .spicy_icon");
	readonly stats = this.root.locator(".stat .text");
	readonly newLabel = this.root.locator(".label-new");
	readonly top100Label = this.root.locator(".label-top100");
	readonly premiumBlock = this.root.locator(".dish-info__premium");
	readonly premiumLabel = this.root.locator(".dish-info__premium--top");
	readonly premiumPrice = this.root.locator(".dish-info__premium--bot");
	readonly addButton = this.root.locator('[data-cy="button-select-dish"]');
	readonly addIconButton = this.root.locator('[data-cy="button-try-add"]');
	readonly addIconDisabled = this.root.locator(
		'[data-cy="button-try-add"] .icon-disabled',
	);
	readonly counter = this.root.locator(
		".dish-selected:not(.dish-selected--compact)",
	);
	readonly increaseButton = this.counter.locator(".dish-selected--button-add");
	readonly decreaseButton = this.counter.locator(
		".dish-selected--button-remove",
	);
	readonly inCartLabel = this.counter.locator(".info-text--in-bin");
	readonly portionsText = this.counter.locator(".info-text--portions").first();

	constructor(public readonly root: Locator) {}

	async expectVisible() {
		await test.step("Проверить отображение блюда", async () => {
			await expect(this.root).toBeVisible();
			await expect(this.title).toBeVisible();
		});
	}

	async expectMatches(dish: DishCardData) {
		await test.step(`Проверить карточку блюда "${dish.title}"`, async () => {
			await expect(this.title).toHaveText(dish.title);
			await expect(this.titleLink).toHaveAttribute("href", dish.url);
			await expect(this.image).toHaveAttribute("src", dish.image);
			await expect(this.tags).toHaveText([dish.cuisine, ...dish.tags]);
			await expect(this.cookingDay).toHaveText(dish.cookingDay);
			await expect(this.stats).toHaveText([
				dish.difficulty,
				dish.cookingTime,
				dish.weight,
				dish.portions,
			]);
			await expect(this.spicyIcon).toHaveCount(dish.spicy ? 1 : 0);
			await expect(this.newLabel).toHaveCount(dish.isNew ? 1 : 0);
			await expect(this.premiumBlock).toHaveCount(dish.premium ? 1 : 0);

			if (dish.top100 === null) {
				await expect(this.top100Label).toHaveCount(0);
			} else {
				await expect(this.top100Label).toHaveAttribute("title", dish.top100);
			}

			if (dish.premium !== null && dish.premiumSurcharge !== null) {
				await expect(this.premiumLabel).toHaveText(dish.premium);
				await expect(this.premiumPrice).toHaveText(dish.premiumSurcharge);
			}
		});
	}

	async expectTitle(title: string) {
		await test.step(`Проверить название блюда "${title}"`, async () => {
			await expect(this.title).toHaveText(title);
		});
	}

	async expectTitleFilled() {
		await test.step("Проверить, что у блюда указано название", async () => {
			await expect(this.title).toHaveText(/\S/);
		});
	}

	async expectCookingDay() {
		await test.step("Проверить день приготовления блюда", async () => {
			await expect(this.cookingDay).toHaveText(/Готовить на/);
		});
	}

	async expectHasTags() {
		await test.step("Проверить наличие тегов у блюда", async () => {
			await expect(this.tags.first()).toBeVisible();
		});
	}

	async expectTags(tags: string[]) {
		await test.step(`Проверить теги блюда: ${tags.join(", ")}`, async () => {
			for (const tag of tags) {
				await expect(this.tags.filter({ hasText: tag })).toHaveCount(1);
			}
		});
	}

	async expectStats(stats: string[]) {
		await test.step(`Проверить характеристики блюда: ${stats.join(", ")}`, async () => {
			for (const stat of stats) {
				await expect(
					this.stats.filter({ hasText: new RegExp(`^\\d+\\s*${stat}$`) }),
				).toHaveCount(1);
			}
		});
	}

	async expectPortions(portions: string) {
		await test.step(`Проверить количество порций "${portions}"`, async () => {
			await expect(this.stats.filter({ hasText: portions })).toHaveCount(1);
			await expect(this.portionsText).toHaveText(portions);
		});
	}

	async expectInCart(portions: string) {
		await test.step("Проверить, что блюдо в корзине", async () => {
			await expect(this.inCartLabel).toBeVisible();
			await expect(this.portionsText).toHaveText(portions);
		});
	}

	async expectNotInCart() {
		await test.step("Проверить, что блюдо не в корзине", async () => {
			await expect(this.inCartLabel).toBeHidden();
		});
	}

	async expectInComposition() {
		await test.step("Проверить, что блюдо входит в состав меню", async () => {
			await expect(this.root).toHaveClass(/selected/);
			await expect(this.inCartLabel).toBeVisible();
		});
	}

	async expectNotInComposition() {
		await test.step("Проверить, что блюдо не входит в состав меню", async () => {
			await expect(this.root).not.toHaveClass(/selected/);
		});
	}

	async expectAddUnavailable() {
		await test.step("Проверить, что блюдо нельзя добавить сверх состава", async () => {
			await expect(this.addIconButton).toBeVisible();
			await expect(this.addIconDisabled).toBeVisible();
		});
	}

	async expectAvailableToAdd() {
		await test.step("Проверить, что блюдо можно добавить в состав", async () => {
			await expect(this.addButton).toBeVisible();
		});
	}

	async expectPremium() {
		await test.step("Проверить, что блюдо премиальное", async () => {
			await expect(this.premiumLabel).toHaveText("ПРЕМИУМ");
			await expect(this.premiumPrice).toHaveText(/^\+\d+\s₽\sза порцию$/);
		});
	}

	async expectNewLabel() {
		await test.step('Проверить метку "Впервые в меню"', async () => {
			await expect(this.newLabel).toBeVisible();
		});
	}

	async expectTop100Label() {
		await test.step("Проверить метку блюда из топ-100", async () => {
			await expect(this.top100Label).toBeVisible();
		});
	}

	async open() {
		await test.step("Открыть страницу блюда", async () => {
			await this.titleLink.click();
		});
	}

	async add() {
		await test.step("Добавить блюдо в состав", async () => {
			await this.addButton.click();
		});
	}

	async doubleAdd() {
		await test.step("Дважды нажать добавление блюда", async () => {
			await this.addButton.dblclick();
		});
	}

	async requestAdd() {
		await test.step("Нажать добавление блюда сверх состава", async () => {
			await this.addIconButton.click();
		});
	}

	async increase() {
		await test.step("Увеличить количество порций блюда", async () => {
			await this.increaseButton.click();
		});
	}

	async decrease() {
		await test.step("Убрать блюдо из состава", async () => {
			await this.decreaseButton.click();
		});
	}
}
