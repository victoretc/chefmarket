import { test } from "../../fixtures/base";

test.describe("Меню — доставка", () => {
	test("Календарь показывает несколько недель с условиями доставки", {
		tag: "@smoke",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.expectVisible();
		await menuPage.deliverySlider.expectEveryWeekHasTerms();
	});

	test("Активна ровно одна неделя доставки", { tag: "@regression" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.expectSingleActiveWeek();
		await menuPage.deliverySlider.expectActiveWeekTerms();
	});
});
