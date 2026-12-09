import { test } from "../../../fixtures/base";
import { menuWeeksData, weekByKey } from "../../data/menu-weeks";

const lastWeekIndex = menuWeeksData.weeks.length - 1;

test.describe("Выбор недели — состав заказа", () => {
	test("Количество блюд сохраняется при переключении недели", {
		tag: "@smoke",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.expectSelectedDishesCount(3);

		await menuPage.deliverySlider.showWeek(lastWeekIndex);
		await menuPage.priceBar.expectDishesCountValue("3 блюда");
		await menuPage.expectSelectedDishesCount(3);
	});

	test("Количество порций сохраняется при переключении недели", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("4 порции");
		await menuPage.deliverySlider.showWeek(lastWeekIndex);

		await menuPage.priceBar.expectPortionsCountValue("4 порции");
		await menuPage.selectedDishCardByIndex(0).expectPortions("4 порции");
	});

	test("Выбранные блюда сбрасываются на блюда открытой недели", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const defaults = await menuPage.selectedDishesCount();

		await menuPage.selectedDishCardByIndex(0).decrease();
		await menuPage.expectSelectedDishesCount(defaults - 1);

		await menuPage.deliverySlider.showWeek(lastWeekIndex);
		await menuPage.deliverySlider.showWeek(1);

		await menuPage.expectSelectedDishesCount(defaults);
		await menuPage.dishCardByIndex(0).expectInComposition();
	});

	test("Цена не зависит от недели при одинаковом составе", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		const currentPrice = await menuPage.priceBar.totalPriceValue();

		await menuPage.deliverySlider.showWeek(lastWeekIndex);
		await menuPage.priceBar.expectTotalPrice(currentPrice);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("После перезагрузки открывается текущая неделя, состав сохраняется", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		const current = weekByKey("current");

		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		const price = await menuPage.priceBar.totalPriceValue();

		await menuPage.deliverySlider.showWeek(lastWeekIndex);
		await menuPage.reload();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.expectWeek(current);
		await menuPage.priceBar.expectDishesCountValue("3 блюда");
		await menuPage.priceBar.expectTotalPrice(price);
	});
});
