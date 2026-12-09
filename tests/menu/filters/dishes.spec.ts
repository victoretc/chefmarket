import { expect, test } from "../../../fixtures/base";
import { premiumDishesInFirst } from "../../data/menu-filters.data";
import { menuWeeksData } from "../../data/menu-weeks";

test.describe("Фильтры меню — количество блюд", () => {
	test("Минимум — три блюда", { tag: "@smoke" }, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.expectFirstDishesSelected(3);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Максимум — девять блюд", { tag: "@smoke" }, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("9 блюд");
		await menuPage.expectFirstDishesSelected(9);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Уменьшение количества снимает лишние блюда", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("5 блюд");
		await menuPage.expectFirstDishesSelected(5);

		await menuPage.priceBar.selectDishesCount("4 блюда");
		await menuPage.expectFirstDishesSelected(4);

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.expectFirstDishesSelected(3);
	});

	test("Увеличение количества добавляет следующие блюда", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.expectFirstDishesSelected(3);

		await menuPage.priceBar.selectDishesCount("4 блюда");
		await menuPage.expectFirstDishesSelected(4);

		await menuPage.priceBar.selectDishesCount("5 блюд");
		await menuPage.expectFirstDishesSelected(5);
	});

	test("Повторный выбор текущего значения не меняет заказ", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const priceBefore = await menuPage.priceBar.totalPriceValue();

		await menuPage.priceBar.selectDishesCount("5 блюд");

		await menuPage.expectFirstDishesSelected(5);
		await menuPage.priceBar.expectTotalPrice(priceBefore);
	});

	test("Все блюда меню остаются в списке при любом количестве", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.expectDishesCount(15);

		await menuPage.priceBar.selectDishesCount("9 блюд");
		await menuPage.expectDishesCount(15);
	});

	test("Количество порций сохраняется при смене количества блюд", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectPortionsCount("4 порции");
		await menuPage.priceBar.selectDishesCount("3 блюда");

		await menuPage.priceBar.expectPortionsCountValue("4 порции");
		await menuPage.expectFirstDishesSelected(3);
	});

	test("Премиальные блюда входят в состав и учитываются в цене", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("9 блюд");

		await menuPage.expectSelectedPremiumCount(premiumDishesInFirst(9));
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Цена растёт с увеличением количества блюд", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("3 блюда");
		const priceForThree = await menuPage.priceBar.totalPriceNumber();

		await menuPage.priceBar.selectDishesCount("9 блюд");
		const priceForNine = await menuPage.priceBar.totalPriceNumber();

		expect(priceForNine).toBeGreaterThan(priceForThree);
	});

	test("Быстрое переключение количества не ломает заказ", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.selectDishesCount("9 блюд");
		await menuPage.priceBar.selectDishesCount("3 блюда");
		await menuPage.priceBar.selectDishesCount("9 блюд");

		await menuPage.expectFirstDishesSelected(9);
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
		await menuPage.deliverySlider.expectWeek(menuWeeksData.weeks[1]);
	});
});
