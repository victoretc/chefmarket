import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { MenuWeekData } from "../data/menu.schema";

export class DeliverySlider {
	readonly root = this.page.locator(".slider-section-menu");
	readonly slides = this.root.locator(".menu-dates");
	readonly swiperSlides = this.root.locator(".swiper-slide");
	readonly activeSwiperSlide = this.root.locator(".swiper-slide-active");
	readonly activeSlide = this.root.locator(".swiper-slide-active .menu-dates");
	readonly activeSlideTitle = this.activeSlide.locator(".menu-dates-title");
	readonly activeSlideText = this.activeSlide.locator(".menu-dates-text");
	readonly previousButton = this.root.locator('[data-cy="control-menu-prev"]');
	readonly nextButton = this.root.locator('[data-cy="control-menu-next"]');

	constructor(public readonly page: Page) {}

	async expectVisible() {
		await test.step("Проверить отображение календаря доставок", async () => {
			await expect(this.root).toBeVisible();
			await expect(this.activeSlideTitle).toBeVisible();
			await expect(this.previousButton).toBeVisible();
			await expect(this.nextButton).toBeVisible();
		});
	}

	async expectSingleActiveWeek() {
		await test.step("Проверить, что активна ровно одна неделя доставки", async () => {
			await expect(this.activeSwiperSlide).toHaveCount(1);
			await expect(this.activeSlideTitle).toBeVisible();
		});
	}

	async expectEveryWeekHasTerms() {
		await test.step("Проверить, что у каждой недели указаны даты и условия доставки", async () => {
			const count = await this.slides.count();
			expect(count).toBeGreaterThan(1);
			for (let index = 0; index < count; index++) {
				await expect(
					this.slides.nth(index).locator(".menu-dates-title"),
				).toHaveText(/\S/);
				await expect(
					this.slides.nth(index).locator(".menu-dates-text"),
				).toHaveText(/\S/);
			}
		});
	}

	async expectWeek(week: MenuWeekData) {
		await test.step(`Проверить неделю "${week.title}"`, async () => {
			await expect(this.activeSwiperSlide).toHaveAttribute(
				"aria-label",
				week.ariaLabel,
			);
			await expect(this.activeSlideTitle).toHaveText(week.title);
			await expect(this.activeSlideText).toHaveText(week.note);
		});
	}

	async expectPreviousAvailable() {
		await test.step('Проверить, что кнопка "назад" доступна', async () => {
			await expect(this.previousButton).toHaveAttribute(
				"aria-disabled",
				"false",
			);
		});
	}

	async expectPreviousUnavailable() {
		await test.step('Проверить, что кнопка "назад" недоступна', async () => {
			await expect(this.previousButton).toHaveAttribute(
				"aria-disabled",
				"true",
			);
		});
	}

	async expectNextAvailable() {
		await test.step('Проверить, что кнопка "вперёд" доступна', async () => {
			await expect(this.nextButton).toHaveAttribute("aria-disabled", "false");
		});
	}

	async expectNextUnavailable() {
		await test.step('Проверить, что кнопка "вперёд" недоступна', async () => {
			await expect(this.nextButton).toHaveAttribute("aria-disabled", "true");
		});
	}

	async expectActiveWeekIndex(index: number) {
		await test.step(`Проверить, что активна неделя №${index + 1}`, async () => {
			await expect(this.swiperSlides.nth(index)).toHaveClass(
				/swiper-slide-active/,
			);
		});
	}

	async expectActiveWeekLabel(label: string) {
		await test.step(`Проверить, что активна неделя "${label}"`, async () => {
			await expect(this.activeSwiperSlide).toHaveAttribute("aria-label", label);
		});
	}

	async activeWeekIndex(): Promise<number> {
		return await test.step("Считать номер активной недели", async () => {
			return await this.findActiveIndex();
		});
	}

	async activeWeekLabel(): Promise<string> {
		return await test.step("Считать номер активной недели в календаре", async () => {
			return (await this.activeSwiperSlide.getAttribute("aria-label")) ?? "";
		});
	}

	async showWeek(index: number) {
		await test.step(`Открыть неделю №${index + 1}`, async () => {
			await expect(this.activeSwiperSlide).toHaveCount(1);
			for (let guard = 0; guard < 10; guard++) {
				const current = await this.findActiveIndex();
				if (current === index) return;
				const direction = current < index ? 1 : -1;
				await (direction === 1 ? this.nextButton : this.previousButton).click();
				await expect(this.swiperSlides.nth(current)).not.toHaveClass(
					/swiper-slide-active/,
				);
			}
			await expect(this.swiperSlides.nth(index)).toHaveClass(
				/swiper-slide-active/,
			);
		});
	}

	async activeWeekTitle(): Promise<string> {
		return await test.step("Считать активную неделю доставки", async () => {
			return (await this.activeSlideTitle.innerText()).trim();
		});
	}

	async expectActiveWeek(dates: string) {
		await test.step(`Проверить отображение недели "${dates}"`, async () => {
			await expect(this.activeSlideTitle).toContainText(dates);
		});
	}

	async expectActiveWeekChanged(previousWeek: string) {
		await test.step("Проверить, что активная неделя изменилась", async () => {
			await expect(this.activeSlideTitle).not.toHaveText(previousWeek);
		});
	}

	async expectActiveWeekTerms() {
		await test.step("Проверить, что у активной недели указаны условия доставки", async () => {
			await expect(this.activeSlideText).toHaveText(/\S/);
		});
	}

	async showNextWeek() {
		await test.step("Показать следующую неделю доставки", async () => {
			await this.nextButton.click();
		});
	}

	async showPreviousWeek() {
		await test.step("Показать предыдущую неделю доставки", async () => {
			await this.previousButton.click();
		});
	}

	async clickUnavailablePreviousWeek() {
		await test.step("Кликнуть по недоступной стрелке назад", async () => {
			await this.previousButton.dispatchEvent("click");
		});
	}

	private async findActiveIndex(): Promise<number> {
		const count = await this.swiperSlides.count();
		for (let index = 0; index < count; index++) {
			const className = await this.swiperSlides
				.nth(index)
				.getAttribute("class");
			if (className?.includes("swiper-slide-active")) return index;
		}
		return -1;
	}
}
