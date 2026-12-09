import { test } from "../../../fixtures/base";
import { defaultDishesCount } from "../../data/menu-filters.data";

test.describe("Фильтры меню — правка состава", () => {
	test("Удаление блюда освобождает место в составе", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const countBefore = await menuPage.selectedDishesCount();

		await menuPage.selectedDishCardByIndex(0).decrease();

		await menuPage.expectSelectedDishesCount(countBefore - 1);
		await menuPage.availableDishCardByIndex(0).expectAvailableToAdd();
	});

	test("Удаление всех блюд отключает оформление заказа", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.removeAllDishes();

		await menuPage.expectSelectedDishesCount(0);
		await menuPage.priceBar.expectCheckoutUnavailable();
	});

	test("«Изменить состав» при пустом составе возвращает блюда недели", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const defaults = await menuPage.selectedDishesCount();

		await menuPage.removeAllDishes();
		await menuPage.expectSelectedDishesCount(0);

		await menuPage.priceBar.changeComposition();

		await menuPage.expectSelectedDishesCount(defaults);
		await menuPage.priceBar.expectCheckoutAvailable();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test.fixme("При пустом составе стоимость не отображается", async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.removeAllDishes();

		await menuPage.priceBar.expectTotalPriceHidden();
	});

	test.fixme("«Изменить состав» при полном составе не очищает блюда", async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.changeComposition();

		await menuPage.expectSelectedDishesCount(defaultDishesCount);
	});
});
