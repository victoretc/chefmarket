import { test } from "../../fixtures/base";
import { weekByKey } from "../data/menu-weeks";

const dish = weekByKey("current").dishes[0];

test.describe("Страница блюда", () => {
	test("Открывается из меню и показывает название, контекст и пищевую ценность", {
		tag: "@regression",
	}, async ({ menuPage, dishPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.dishCard(dish.title).open();

		await dishPage.expectOpened(dish.title);
		await dishPage.expectMenuContext();
		await dishPage.expectNutrition();
		await dishPage.expectIngredients();
	});

	test("Вкладки «Мы привезем» и «Должно быть дома» переключают содержимое", {
		tag: "@regression",
	}, async ({ menuPage, dishPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.dishCard(dish.title).open();
		await dishPage.expectOpened(dish.title);

		await dishPage.openTab("Должно быть дома");

		await dishPage.expectActiveTab("Должно быть дома");
		await dishPage.expectIngredientsHidden();

		await dishPage.openTab("Мы привезем");

		await dishPage.expectActiveTab("Мы привезем");
		await dishPage.expectIngredients();
	});

	test("«Назад в меню» возвращает в меню", { tag: "@regression" }, async ({
		menuPage,
		dishPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.dishCard(dish.title).open();
		await dishPage.expectOpened(dish.title);

		await dishPage.backToMenu();

		await menuPage.navigation.expectUrlMatches(/\/5dinners-original(\?|$)/);
		await menuPage.expectVisible();
	});
});
