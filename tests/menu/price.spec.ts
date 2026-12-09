import { test } from "../../fixtures/base";

test.describe("Меню — состав заказа", () => {
	test("Стоимость заказа совпадает в панели и в кнопке «В корзину»", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.priceBar.expectVisible();
		await menuPage.priceBar.expectCheckoutPriceMatchesTotal();
	});
});
