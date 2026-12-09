import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { Header } from "../components/Header";

export class MobileMenuPage {
	readonly header = new Header(this.page);
	readonly bottomNav = this.page.locator('[data-cy="bottom-mobile-nav"]');
	readonly bottomNavItems = this.bottomNav.locator(".bottom-link");
	readonly burgerButton = this.page.locator('[data-cy="button-burger"]');
	readonly checkoutButton = this.page.locator(
		'[data-cy="button-checkout"] button',
	);
	readonly changeCompositionButton = this.page.locator(
		'[data-cy="button-change-order"] button:visible',
	);
	readonly weekPicker = this.page.locator('[data-cy="week-picker"]');
	readonly weekDialog = this.page.locator("#mobileWeekChange");
	readonly weekDialogOptions = this.weekDialog.locator(".date-wrapper");
	readonly activeWeekOption = this.weekDialog.locator(
		".date-wrapper .menu-date__title.active",
	);
	readonly dishCards = this.page.locator(
		'[data-cy="dishes-filtered"] .dish-preview',
	);
	readonly siteMenu = this.page.locator(".header-modals");
	readonly orderSummary = this.page
		.locator(".quantity-adjuster__select")
		.first();
	readonly compositionEditorButton = this.page.getByRole("button", {
		name: "Выбрать за меня",
	});

	constructor(public readonly page: Page) {}

	readonly bottomNavItem = (name: string) =>
		this.bottomNav.locator(`[data-cy="${name}"]`);

	async open() {
		await test.step('Перейти на страницу "/5dinners-original"', async () => {
			await this.page.goto("/5dinners-original", {
				waitUntil: "domcontentloaded",
			});
		});
	}

	async expectVisible() {
		await test.step("Проверить отображение мобильного меню", async () => {
			await expect(this.checkoutButton).toBeVisible();
			await expect(this.dishCards.first()).toBeVisible();
			await expect(this.bottomNav).toBeVisible();
		});
	}

	async expectOrderSummary(dishes: string, portions: string) {
		await test.step(`Проверить состав заказа: "${dishes}, ${portions}"`, async () => {
			await expect(this.orderSummary).toHaveText(`${dishes}, ${portions}`);
		});
	}

	async expectCheckoutWithPrice() {
		await test.step('Проверить цену и кнопку "В корзину"', async () => {
			await expect(this.checkoutButton).toHaveText(/₽\s*\|\s*В КОРЗИНУ/i);
		});
	}

	async expectBottomNavigation() {
		await test.step("Проверить нижнюю навигацию из пяти разделов", async () => {
			await expect(this.bottomNavItems).toHaveCount(5);
		});
	}

	async expectActiveBottomNavItem(name: string) {
		await test.step(`Проверить активный раздел "${name}"`, async () => {
			await expect(this.bottomNavItem(name)).toHaveClass(/active-link/);
		});
	}

	async openBurger() {
		await test.step('Нажать "Бургер-Меню"', async () => {
			await this.burgerButton.click();
		});
	}

	async expectSiteMenu() {
		await test.step("Проверить меню сайта", async () => {
			await expect(
				this.siteMenu.getByText("Ваш регион доставки:"),
			).toBeVisible();
			await expect(this.siteMenu.getByText("Язык:")).toBeVisible();
			await expect(this.siteMenu.getByText("О компании")).toBeVisible();
			await expect(this.siteMenu.getByText("Клиентам")).toBeVisible();
		});
	}

	async weekLabel(): Promise<string> {
		return await test.step("Считать даты активной недели", async () => {
			return (await this.weekPicker.innerText()).replace(/\s+/g, " ").trim();
		});
	}

	async expectWeekLabelChanged(previous: string) {
		await test.step("Проверить, что неделя сменилась", async () => {
			await expect(this.weekPicker).not.toHaveText(previous);
		});
	}

	async showNextWeek() {
		await test.step("Показать следующую неделю доставки", async () => {
			await this.openWeekPicker();

			const nextOption = this.weekDialogOptions.nth(
				(await this.activeWeekIndex()) + 1,
			);
			await expect(nextOption).toBeVisible();
			await nextOption.click();

			await expect(this.weekDialog).toBeHidden();
		});
	}

	async openWeekPicker() {
		await test.step("Открыть выбор недели", async () => {
			await this.weekPicker.click();
			await expect(this.weekDialog).toBeVisible();
			await expect(this.activeWeekOption).toBeVisible();
		});
	}

	async activeWeekIndex(): Promise<number> {
		return this.weekDialogOptions.evaluateAll((options) =>
			options.findIndex((option) =>
				option.querySelector(".menu-date__title.active"),
			),
		);
	}

	async openCompositionEditor() {
		await test.step('Нажать "Изменить состав"', async () => {
			await this.changeCompositionButton.click();
		});
	}

	async expectCompositionEditor() {
		await test.step("Проверить режим выбора блюд", async () => {
			await expect(this.compositionEditorButton).toBeVisible();
		});
	}
}
