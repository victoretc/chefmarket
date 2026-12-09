import { expect, test } from "../../../fixtures/base";
import { defaultDishesCount } from "../../data/menu-filters.data";

test.describe("Фильтры меню — количество порций", () => {
	test("Четыре порции применяются ко всем блюдам состава", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const dishesBefore = await menuPage.selectedDishesCount();
		const priceBefore = await menuPage.priceBar.totalPriceValue();

		await menuPage.priceBar.selectPortionsCount("4 порции");

		await menuPage.expectSelectedDishesCount(dishesBefore);
		await menuPage.expectSelectedPortions("4 порции");
		await menuPage.priceBar.expectTotalPriceChanged(priceBefore);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Одна порция сокращает состав до трёх блюд", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("1 порция");

		await menuPage.priceBar.expectDishesCountValue("3 блюда");
		await menuPage.expectFirstDishesSelected(3);
		await menuPage.expectSelectedPortions("1 порция");
		await menuPage.priceBar.expectCheckoutAvailable();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test.fixme("Одна порция дешевле двух порций", async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("1 порция");
		const priceForOne = await menuPage.priceBar.totalPriceNumber();

		await menuPage.priceBar.selectPortionsCount("2 порции");
		const priceForTwo = await menuPage.priceBar.totalPriceNumber();

		expect(priceForOne).toBeLessThan(priceForTwo);
	});

	test("Четыре порции дороже двух", { tag: "@regression" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("2 порции");
		const priceForTwo = await menuPage.priceBar.totalPriceNumber();

		await menuPage.priceBar.selectPortionsCount("4 порции");
		const priceForFour = await menuPage.priceBar.totalPriceNumber();

		expect(priceForFour).toBeGreaterThan(priceForTwo);
	});

	test("Смена порций не меняет количество блюд в составе", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("4 порции");
		await menuPage.expectFirstDishesSelected(defaultDishesCount);
	});

	test("Повторный выбор текущего количества порций не меняет заказ", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const priceBefore = await menuPage.priceBar.totalPriceValue();

		await menuPage.priceBar.selectPortionsCount("2 порции");

		await menuPage.priceBar.expectPortionsCountValue("2 порции");
		await menuPage.priceBar.expectTotalPrice(priceBefore);
	});
});
