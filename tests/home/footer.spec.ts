import { test } from "../../fixtures/base";

test.describe("Футер сайта", () => {
	test("Блоки ссылок отображаются", { tag: "@regression" }, async ({
		homePage,
		footer,
	}) => {
		await homePage.open();

		await footer.expectVisible();
		await footer.expectLinks();
	});

	test("Переход в раздел «Доставка»", { tag: "@regression" }, async ({
		homePage,
		footer,
	}) => {
		await homePage.open();
		await footer.openDelivery();
		await homePage.navigation.expectUrl("/delivery");
	});
});
