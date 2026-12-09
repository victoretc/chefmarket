import { test } from "../../../fixtures/base";
import { weekByKey } from "../../data/menu-weeks";

const pastWeekIndex = 0;
const currentWeekIndex = 1;

test.describe("Распроданная неделя", () => {
	test("Состав пуст, цена скрыта, оформление недоступно", {
		tag: "@smoke",
	}, async ({ menuPage }) => {
		const past = weekByKey("past");

		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.deliverySlider.showWeek(pastWeekIndex);
		await menuPage.deliverySlider.expectWeek(past);

		await menuPage.expectSelectedDishesCount(0);
		await menuPage.priceBar.expectTotalPriceHidden();
		await menuPage.priceBar.expectCheckoutUnavailable();
	});

	test("Выбор количества блюд и порций недоступен", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.deliverySlider.showWeek(pastWeekIndex);

		await menuPage.priceBar.expectCompositionControlsUnavailable();
		await menuPage.priceBar.expectCheckoutUnavailable();
	});

	test("Возврат на текущую неделю включает цену и оформление", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		const current = weekByKey("current");

		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.deliverySlider.showWeek(pastWeekIndex);
		await menuPage.priceBar.expectCheckoutUnavailable();

		await menuPage.deliverySlider.showWeek(currentWeekIndex);
		await menuPage.deliverySlider.expectWeek(current);

		await menuPage.priceBar.expectCompositionControlsAvailable();
		await menuPage.priceBar.expectCheckoutAvailable();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test.fixme("Блюдо нельзя добавить в состав распроданной недели", async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.deliverySlider.showWeek(pastWeekIndex);

		await menuPage.availableDishCardByIndex(0).add();
		await menuPage.expectSelectedDishesCount(0);
	});

	test.fixme("В кнопке оформления нет цены другой недели", async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.deliverySlider.showWeek(currentWeekIndex);
		await menuPage.deliverySlider.showWeek(pastWeekIndex);

		await menuPage.priceBar.expectCheckoutHasNoPrice();
	});
});
