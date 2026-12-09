import { test } from "../../fixtures/base";

test.describe("Мобильное меню", () => {
	test("Панель заказа показывает состав, цену и оформление", {
		tag: ["@mobile", "@smoke"],
	}, async ({ mobileMenuPage }) => {
		await mobileMenuPage.open();
		await mobileMenuPage.expectVisible();

		await mobileMenuPage.expectOrderSummary("5 блюд", "2 порции");
		await mobileMenuPage.expectCheckoutWithPrice();
	});

	test("Нижняя навигация содержит пять разделов", {
		tag: ["@mobile", "@regression"],
	}, async ({ mobileMenuPage }) => {
		await mobileMenuPage.open();
		await mobileMenuPage.expectVisible();

		await mobileMenuPage.expectBottomNavigation();
		await mobileMenuPage.expectActiveBottomNavItem("Меню");
	});

	test("Бургер открывает меню сайта", {
		tag: ["@mobile", "@regression"],
	}, async ({ mobileMenuPage }) => {
		await mobileMenuPage.open();
		await mobileMenuPage.expectVisible();

		await mobileMenuPage.openBurger();

		await mobileMenuPage.expectSiteMenu();
	});

	test("Переключение недели меняет даты доставки", {
		tag: ["@mobile", "@regression"],
	}, async ({ mobileMenuPage }) => {
		await mobileMenuPage.open();
		await mobileMenuPage.expectVisible();
		const currentWeek = await mobileMenuPage.weekLabel();

		await mobileMenuPage.showNextWeek();

		await mobileMenuPage.expectWeekLabelChanged(currentWeek);
	});

	test("«Изменить состав» открывает выбор блюд", {
		tag: ["@mobile", "@regression"],
	}, async ({ mobileMenuPage }) => {
		await mobileMenuPage.open();
		await mobileMenuPage.expectVisible();

		await mobileMenuPage.openCompositionEditor();

		await mobileMenuPage.expectCompositionEditor();
	});
});
