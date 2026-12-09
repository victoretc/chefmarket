import { test } from "../../fixtures/base";

test.describe("Шапка сайта", () => {
	test("Ссылки разделов и телефон ведут на нужные адреса", {
		tag: "@regression",
	}, async ({ homePage }) => {
		await homePage.open();
		await homePage.header.expectVisible();

		await homePage.header.expectNavigationLinks();
		await homePage.header.expectPhone();
	});

	test("Переход в раздел «Как это работает»", { tag: "@regression" }, async ({
		homePage,
	}) => {
		await homePage.open();
		await homePage.header.openHowItWorks();
		await homePage.navigation.expectUrl("/how-it-works");
	});
});
