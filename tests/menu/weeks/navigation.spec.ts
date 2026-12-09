import { test } from "../../../fixtures/base";
import { menuWeeksData, weekByKey } from "../../data/menu-weeks";

const firstWeekIndex = 0;
const lastWeekIndex = menuWeeksData.weeks.length - 1;

test.describe("Выбор недели — календарь", () => {
	test("По умолчанию открыта текущая неделя", { tag: "@smoke" }, async ({
		menuPage,
	}) => {
		const current = weekByKey("current");

		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.expectWeek(current);
		await menuPage.dishCardByIndex(0).expectTitle(current.dishes[0].title);
	});

	test("Первая неделя — назад недоступно, вперёд доступно", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.showWeek(firstWeekIndex);
		await menuPage.deliverySlider.expectPreviousUnavailable();
		await menuPage.deliverySlider.expectNextAvailable();
	});

	test("Последняя неделя — вперёд недоступно, назад доступно", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.showWeek(lastWeekIndex);
		await menuPage.deliverySlider.expectNextUnavailable();
		await menuPage.deliverySlider.expectPreviousAvailable();
	});

	test("Текущая неделя — обе стрелки доступны", { tag: "@regression" }, async ({
		menuPage,
	}) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.expectPreviousAvailable();
		await menuPage.deliverySlider.expectNextAvailable();
	});

	test("Переключение назад возвращает предыдущие недели", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.showWeek(lastWeekIndex);
		await menuPage.deliverySlider.expectWeek(
			menuWeeksData.weeks[lastWeekIndex],
		);

		await menuPage.deliverySlider.showWeek(1);
		await menuPage.deliverySlider.expectWeek(menuWeeksData.weeks[1]);
		await menuPage
			.dishCardByIndex(0)
			.expectTitle(menuWeeksData.weeks[1].dishes[0].title);

		await menuPage.deliverySlider.showWeek(firstWeekIndex);
		await menuPage.deliverySlider.expectWeek(menuWeeksData.weeks[0]);
		await menuPage
			.dishCardByIndex(0)
			.expectTitle(menuWeeksData.weeks[0].dishes[0].title);
	});

	test("Клик по недоступной стрелке не меняет неделю", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.showWeek(firstWeekIndex);
		await menuPage.deliverySlider.expectPreviousUnavailable();
		const activeWeek = await menuPage.deliverySlider.activeWeekLabel();

		await menuPage.deliverySlider.clickUnavailablePreviousWeek();
		await menuPage.deliverySlider.expectActiveWeekLabel(activeWeek);
	});

	test("Два переключения вперёд подряд ведут на последнюю неделю", {
		tag: "@regression",
	}, async ({ menuPage }) => {
		await menuPage.open();
		await menuPage.expectVisible();

		await menuPage.deliverySlider.showWeek(firstWeekIndex);
		await menuPage.deliverySlider.showNextWeek();
		await menuPage.deliverySlider.showNextWeek();

		await menuPage.deliverySlider.expectWeek(
			menuWeeksData.weeks[lastWeekIndex],
		);
		await menuPage.deliverySlider.expectSingleActiveWeek();
	});
});
