import { test } from "../../fixtures/base";

test.describe("Главная", () => {
	test("Переход в меню из шапки сайта", { tag: "@smoke" }, async ({
		homePage,
		menuPage,
	}) => {
		await homePage.open();
		await homePage.expectVisible();

		await homePage.openMenu();
		await menuPage.navigation.expectUrl("/5dinners-original");
		await menuPage.expectVisible();
	});
});
