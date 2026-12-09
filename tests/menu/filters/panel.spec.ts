import { test } from "../../../fixtures/base";
import {
	defaultDishesCount,
	defaultDishesLabel,
	defaultPortionsLabel,
	dishesOptions,
	portionsOptions,
} from "../../data/menu-filters.data";

test.describe("Фильтры меню — панель заказа", () => {
	test("Панель отображается под календарём недель", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectVisible();
		await menuPage.deliverySlider.expectSingleActiveWeek();
	});

	test("Тип меню указан как «Оригинальное»", { tag: "@regression" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectMenuType("Оригинальное");
	});

	test("Список вариантов в поле «Дни»", { tag: "@regression" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectDishesOptionsEqual(dishesOptions);
	});

	test("Список вариантов в поле «Порции»", { tag: "@regression" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectPortionsOptionsEqual(portionsOptions);
	});

	test("Значения по умолчанию для нового заказа", { tag: "@smoke" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectDishesCountValue(defaultDishesLabel);
		await menuPage.priceBar.expectPortionsCountValue(defaultPortionsLabel);
		await menuPage.expectSelectedDishesCount(defaultDishesCount);
		await menuPage.priceBar.expectCheckoutAvailable();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});

	test("Повторное открытие списка блюд не дублирует варианты", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectDishesOptionsEqual(dishesOptions);
		await menuPage.priceBar.expectDishesOptionsEqual(dishesOptions);
	});
});
