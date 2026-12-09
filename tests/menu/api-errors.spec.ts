import { test } from "../../fixtures/base";
import { weekByKey } from "../data/menu-weeks";

test.describe("Меню — недоступный API", () => {
	test("Недоступен upsale API: меню и панель заказа работают", {
		tag: "@regression",
	}, async ({ menuPage, mock }) => {
		test.info().annotations.push({
			type: "consoleErrorExceptions",
			description: JSON.stringify([
				"Failed to load resource: the server responded with a status of 500",
			]),
		});

		await mock.route({
			url: "/api/v1/menus/",
			method: "GET",
			body: null,
			status: 500,
		});

		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.expectDishesCount(15);
		await menuPage.priceBar.expectCheckoutAvailable();

		await menuPage.priceBar.selectDishesCount("3 блюда");

		await menuPage.expectSelectedDishesCount(3);
	});

	test("Недоступен API геолокации: регион и меню отображаются", {
		tag: "@regression",
	}, async ({ menuPage, mock }) => {
		test.info().annotations.push({
			type: "consoleErrorExceptions",
			description: JSON.stringify([
				"Failed to load resource: the server responded with a status of 500",
			]),
		});

		await mock.route({
			url: "/api/v1/geolocation/",
			method: "GET",
			body: null,
			status: 500,
		});

		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.header.expectVisible();
		await menuPage.navigation.expectUrl("/5dinners-original");
	});

	test("Страница блюда открывается при недоступном API данных", {
		tag: "@regression",
	}, async ({ menuPage, dishPage, mock }) => {
		test.info().annotations.push({
			type: "consoleErrorExceptions",
			description: JSON.stringify([
				"Failed to load resource: the server responded with a status of 500",
			]),
		});

		await mock.route({
			url: "/api/v1/cooks",
			method: "GET",
			body: null,
			status: 500,
		});

		await menuPage.open();
		await menuPage.expectVisible();
		await menuPage.dishCard(weekByKey("current").dishes[0].title).open();

		await dishPage.expectOpened(weekByKey("current").dishes[0].title);
		await dishPage.expectIngredients();
	});
});
