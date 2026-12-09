import { test } from "../../../fixtures/base";

const combinations = [
	{ dishes: "3 блюда", dishesCount: 3, portions: "1 порция" },
	{ dishes: "3 блюда", dishesCount: 3, portions: "4 порции" },
	{ dishes: "5 блюд", dishesCount: 5, portions: "4 порции" },
	{ dishes: "9 блюд", dishesCount: 9, portions: "2 порции" },
	{ dishes: "9 блюд", dishesCount: 9, portions: "4 порции" },
];

test.describe("Фильтры меню — количество блюд и порций", () => {
	combinations.forEach(({ dishes, dishesCount, portions }) => {
		test(`${dishes} и ${portions}`, { tag: "@regression" }, async ({
			menuPage,
		}) => {
			await menuPage.open();
			await menuPage.expectVisible();

			await menuPage.priceBar.selectDishesCount(dishes);
			await menuPage.priceBar.selectPortionsCount(portions);

			await menuPage.expectFirstDishesSelected(dishesCount);
			await menuPage.expectSelectedPortions(portions);
			await menuPage.priceBar.expectPortionsCountValue(portions);
			await menuPage.priceBar.expectCheckoutAvailable();
			await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
		});
	});
});
