import { test } from "../../../fixtures/base";
import { defaultDishesCount } from "../../data/menu-filters.data";

test.describe("Фильтры меню — добавление блюд", () => {
	test("При полном составе добавление предлагает увеличить количество", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.unselectedDishCardByIndex(0).requestAdd();

		await menuPage.increaseModal.expectVisible();
		await menuPage.increaseModal.expectIncreaseOffer();
	});

	test("«Отменить» закрывает окно и не меняет состав", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.unselectedDishCardByIndex(0).requestAdd();
		await menuPage.increaseModal.expectVisible();
		await menuPage.increaseModal.cancel();
		await menuPage.increaseModal.expectHidden();

		await menuPage.expectSelectedDishesCount(defaultDishesCount);
		await menuPage.priceBar.expectDishesCountValue("5 блюд");
	});

	test("Крестик закрывает окно и не меняет состав", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.unselectedDishCardByIndex(0).requestAdd();
		await menuPage.increaseModal.expectVisible();
		await menuPage.increaseModal.close();
		await menuPage.increaseModal.expectHidden();

		await menuPage.expectSelectedDishesCount(defaultDishesCount);
	});

	test("«Увеличить» добавляет блюдо и повышает цену", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const priceBefore = await menuPage.priceBar.totalPriceValue();

		await menuPage.unselectedDishCardByIndex(0).requestAdd();
		await menuPage.increaseModal.increase();

		await menuPage.increaseModal.expectHidden();
		await menuPage.expectFirstDishesSelected(defaultDishesCount + 1);
		await menuPage.priceBar.expectDishesCountValue("6 блюд");
		await menuPage.priceBar.expectTotalPriceChanged(priceBefore);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Добавление сверх максимума девяти блюд невозможно", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("9 блюд");
		const priceBefore = await menuPage.priceBar.totalPriceValue();

		await menuPage.unselectedDishCardByIndex(0).requestAdd();
		await menuPage.increaseModal.expectVisible();
		await menuPage.increaseModal.increase();

		await menuPage.increaseModal.expectHidden();
		await menuPage.priceBar.expectDishesCountValue("9 блюд");
		await menuPage.expectSelectedDishesCount(9);
		await menuPage.priceBar.expectTotalPrice(priceBefore);
	});

	test("Увеличение от минимального состава даёт четыре блюда", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.unselectedDishCardByIndex(0).requestAdd();
		await menuPage.increaseModal.increase();

		await menuPage.expectFirstDishesSelected(4);
		await menuPage.priceBar.expectDishesCountValue("4 блюда");
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("При неполном составе блюдо добавляется без окна", {
		tag: "@smoke",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.selectedDishCardByIndex(0).decrease();
		await menuPage.expectSelectedDishesCount(defaultDishesCount - 1);

		await menuPage.availableDishCardByIndex(0).add();

		await menuPage.expectFirstDishesSelected(defaultDishesCount);
		await menuPage.increaseModal.expectHidden();
		await menuPage.priceBar.expectCheckoutAvailable();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Добавление конкретного блюда заменяет удалённое", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		const priceBefore = await menuPage.priceBar.totalPriceValue();
		await menuPage.selectedDishCardByIndex(0).decrease();
		await menuPage.dishCardByIndex(10).add();

		await menuPage.expectSelectedIndexes([1, 2, 10]);
		await menuPage.priceBar.expectTotalPriceChanged(priceBefore);
		await menuPage.priceBar.expectCheckoutAvailable();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Смена количества блюд сбрасывает ручной выбор", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.selectedDishCardByIndex(0).decrease();
		await menuPage.dishCardByIndex(10).add();
		await menuPage.expectSelectedIndexes([1, 2, 10]);

		await menuPage.priceBar.selectDishesCount("5 блюд");
		await menuPage.expectSelectedIndexes([0, 1, 2, 3, 4]);

		await menuPage.priceBar.selectDishesCount("4 блюда");
		await menuPage.expectSelectedIndexes([0, 1, 2, 3]);
	});

	test("Состав меньше выбранного количества блокирует оформление", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.selectedDishCardByIndex(0).decrease();

		await menuPage.expectSelectedDishesCount(2);
		await menuPage.priceBar.expectCheckoutUnavailable();

		await menuPage.availableDishCardByIndex(0).add();

		await menuPage.expectSelectedDishesCount(3);
		await menuPage.priceBar.expectCheckoutAvailable();
	});

	test("Двойной клик добавления не добавляет два блюда", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.selectedDishCardByIndex(0).decrease();
		await menuPage.availableDishCardByIndex(0).doubleAdd();

		await menuPage.expectSelectedDishesCount(defaultDishesCount);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Порции сохраняются при добавлении через окно", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("4 порции");
		await menuPage.unselectedDishCardByIndex(0).requestAdd();
		await menuPage.increaseModal.increase();

		await menuPage.expectSelectedDishesCount(defaultDishesCount + 1);
		await menuPage.expectSelectedPortions("4 порции");
		await menuPage
			.dishCardByIndex(defaultDishesCount)
			.expectPortions("4 порции");
		await menuPage.increaseModal.expectHidden();
	});
});
