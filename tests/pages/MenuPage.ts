import { expect, test } from "@playwright/test";
import { DeliverySlider } from "../components/DeliverySlider";
import { DishCard } from "../components/DishCard";
import { Header } from "../components/Header";
import { IncreaseDishesModal } from "../components/IncreaseDishesModal";
import { Navigation } from "../components/Navigation";
import { PriceBar } from "../components/PriceBar";
import type { DishCardData } from "../data/menu.schema";
import { BasePage } from "./BasePage";

export class MenuPage extends BasePage {
	readonly header = new Header(this.page);
	readonly navigation = new Navigation(this.page);
	readonly priceBar = new PriceBar(this.page);
	readonly deliverySlider = new DeliverySlider(this.page);
	readonly increaseModal = new IncreaseDishesModal(this.page);
	readonly dishCards = this.page.locator(
		'[data-cy="dishes-filtered"] .dish-preview',
	);
	readonly selectedDishCards = this.page.locator(".dish-preview.selected");
	readonly availableDishCards = this.dishCards.filter({
		has: this.page.locator('[data-cy="button-select-dish"]'),
	});
	readonly unselectedDishCards = this.dishCards.filter({
		has: this.page.locator('[data-cy="button-try-add"]'),
	});

	async open() {
		await test.step('Перейти на страницу "/5dinners-original"', async () => {
			await this.page.goto("/5dinners-original", {
				waitUntil: "domcontentloaded",
			});
		});
	}

	async reload() {
		await test.step("Перезагрузить страницу меню", async () => {
			await this.page.reload({ waitUntil: "domcontentloaded" });
		});
	}

	readonly dishCard = (title: string): DishCard =>
		new DishCard(this.dishCards.filter({ hasText: title }));

	readonly dishCardByIndex = (index: number): DishCard =>
		new DishCard(this.dishCards.nth(index));

	readonly selectedDishCardByIndex = (index: number): DishCard =>
		new DishCard(this.selectedDishCards.nth(index));

	readonly availableDishCardByIndex = (index: number): DishCard =>
		new DishCard(this.availableDishCards.nth(index));

	readonly unselectedDishCardByIndex = (index: number): DishCard =>
		new DishCard(this.unselectedDishCards.nth(index));

	async expectVisible() {
		await test.step("Проверить отображение страницы меню", async () => {
			await expect(this.priceBar.root).toBeVisible();
			await expect(this.priceBar.menuTypeButton).toBeVisible();
			await expect(this.dishCards.first()).toBeVisible();
		});
	}

	async expectDishesCount(count: number) {
		await test.step(`Проверить количество блюд в меню: ${count}`, async () => {
			await expect(this.dishCards).toHaveCount(count);
		});
	}

	async expectDishes(dishes: DishCardData[]) {
		await test.step(`Проверить состав меню: ${dishes.length} блюд`, async () => {
			await expect(this.dishCards).toHaveCount(dishes.length);
			for (const [index, dish] of dishes.entries()) {
				await this.dishCardByIndex(index).expectMatches(dish);
			}
		});
	}

	async expectSelectedDishesCount(count: number) {
		await test.step(`Проверить количество блюд в составе: ${count}`, async () => {
			await expect(this.selectedDishCards).toHaveCount(count);
		});
	}

	async selectedDishesCount(): Promise<number> {
		return await test.step("Считать количество блюд в составе", async () => {
			return await this.selectedDishCards.count();
		});
	}

	async expectFirstDishesSelected(count: number) {
		await test.step(`Проверить, что в составе первые ${count} блюд`, async () => {
			await expect(this.selectedDishCards).toHaveCount(count);
			await this.dishCardByIndex(count - 1).expectInComposition();
			await this.dishCardByIndex(count).expectNotInComposition();
		});
	}

	async expectSelectedPortions(portions: string) {
		await test.step(`Проверить количество порций в составе: "${portions}"`, async () => {
			const texts = (
				await this.selectedDishCards
					.locator(".info-text--portions")
					.allInnerTexts()
			)
				.map((text) => text.replace(/\s+/g, " ").trim())
				.filter((text) => /^\d+ порци/.test(text));
			expect(texts.length).toBeGreaterThan(0);
			expect(new Set(texts)).toEqual(new Set([portions]));
		});
	}

	async expectSelectedPremiumCount(count: number) {
		await test.step("Проверить количество премиальных блюд в составе", async () => {
			await expect(
				this.selectedDishCards.locator(".dish-info__premium"),
			).toHaveCount(count);
		});
	}

	async selectedPortionsCount(): Promise<number> {
		return await test.step("Считать количество порций в составе", async () => {
			const texts = await this.selectedDishCards
				.locator(".info-text--portions")
				.allInnerTexts();
			const portions = texts
				.map((text) => text.replace(/\s+/g, " ").trim())
				.filter((text) => /^\d+ порци/.test(text));
			return portions.length;
		});
	}

	async removeAllDishes() {
		await test.step("Убрать все блюда из состава", async () => {
			for (let guard = 0; guard < 20; guard++) {
				const count = await this.selectedDishCards.count();
				if (count === 0) return;
				await this.selectedDishCards
					.first()
					.locator(
						".dish-selected:not(.dish-selected--compact) .dish-selected--button-remove",
					)
					.click();
			}
		});
	}

	async expectSelectedIndexes(indexes: number[]) {
		await test.step(`Проверить состав блюд: ${indexes.map((index) => index + 1).join(", ")}`, async () => {
			const count = await this.dishCards.count();
			const selected: number[] = [];
			for (let index = 0; index < count; index++) {
				const className = await this.dishCards.nth(index).getAttribute("class");
				if (className?.includes("selected")) selected.push(index);
			}
			expect(selected).toEqual(indexes);
		});
	}
}
