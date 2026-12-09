import { test } from "../../fixtures/base";

test.describe("Меню — карточка блюда", () => {
	test("Карточка содержит название, день готовки, теги и характеристики", {
		tag: "@smoke",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();
		const dish = menuPage.dishCardByIndex(0);

		await dish.expectVisible();
		await dish.expectTitleFilled();
		await dish.expectCookingDay();
		await dish.expectHasTags();
		await dish.expectStats(["мин", "г", "порции"]);
	});

	test("Открытие страницы блюда по названию", { tag: "@smoke" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.dishCardByIndex(0).open();
		await menuPage.navigation.expectUrlMatches(
			/\/5dinners-original\/constructed\//,
		);
	});
});
